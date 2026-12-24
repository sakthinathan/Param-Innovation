/**
 * Offline local audio manager for VO sequences, BGM loops, and SFX.
 */

let manifest = null;
let currentVoice = null;
let currentBgm = null;
let currentBgmKey = null;
let sequenceCancelled = false;
let isMuted = false;

export async function loadAudioManifest() {
  try {
    const res = await fetch('data/audio_manifest.json');
    if (res.ok) {
      manifest = await res.json();
    }
  } catch {
    manifest = null;
  }
  return manifest;
}

export function setMuted(muted) {
  isMuted = Boolean(muted);
  if (currentVoice) currentVoice.muted = isMuted;
  if (currentBgm) currentBgm.muted = isMuted;
}

export function stopVoice() {
  sequenceCancelled = true;
  if (currentVoice) {
    currentVoice.pause();
    currentVoice.removeAttribute('src');
    currentVoice.load();
    currentVoice = null;
  }
}

export function stopAllAudio() {
  stopVoice();
  if (currentBgm) {
    currentBgm.pause();
    currentBgm.currentTime = 0;
    currentBgm = null;
    currentBgmKey = null;
  }
}

export function playBgm(key) {
  if (!manifest?.bgm?.[key] || currentBgmKey === key) return;
  if (currentBgm) {
    currentBgm.pause();
    currentBgm = null;
  }
  currentBgmKey = key;
  const audio = new Audio(manifest.bgm[key]);
  audio.loop = true;
  audio.volume = 0.25;
  audio.muted = isMuted;
  currentBgm = audio;
  audio.play().catch(() => {});
}

export function playSfx(key) {
  if (isMuted || !manifest?.sfx?.[key]) return;
  const audio = new Audio(manifest.sfx[key]);
  audio.volume = 0.7;
  audio.play().catch(() => {});
}

export function playUiTone(type = 'tap') {
  const map = {
    tap: 'sfx_tap',
    correct: 'sfx_correct',
    nudge: 'sfx_nudge',
    celebrate: 'sfx_confetti',
    scan: 'sfx_scan',
    whoosh: 'sfx_whoosh',
  };
  playSfx(map[type] || 'sfx_tap');
}

/**
 * Plays a sequence of VO clips with synced caption & animation callbacks.
 * @param {Array<{voId: string, onStart?: Function}>} steps
 * @param {Function} onCaption (speaker, text) => void
 * @param {Function} onComplete () => void
 */
export async function playVoiceSequence(steps, onCaption, onComplete) {
  stopVoice();
  sequenceCancelled = false;

  if (currentBgm) currentBgm.volume = 0.12;

  for (const step of steps) {
    if (sequenceCancelled) return;
    const entry = manifest?.vo?.[step.voId];
    if (entry) {
      onCaption?.(entry.speaker, entry.text);
      step.onStart?.(entry);
      await playSingleClip(entry.src, entry.durationMs);
    }
  }

  if (!sequenceCancelled) {
    if (currentBgm) currentBgm.volume = 0.25;
    onComplete?.();
  }
}

function playSingleClip(src, fallbackMs = 3000) {
  return new Promise((resolve) => {
    if (sequenceCancelled) return resolve();

    const audio = new Audio(src);
    audio.muted = isMuted;
    audio.volume = 1.0;
    currentVoice = audio;

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(safetyTimer);
      resolve();
    };

    const safetyTimer = setTimeout(finish, fallbackMs + 400);
    audio.addEventListener('ended', finish, { once: true });
    audio.addEventListener('error', finish, { once: true });
    audio.play().catch(() => {
      // If autoplay is blocked before first gesture, wait fallbackMs so captions still pace cleanly.
    });
  });
}
