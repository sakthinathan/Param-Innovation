/**
 * Offline local audio manager for VO sequences, BGM loops, and SFX.
 * Uses reusable <audio> elements unlocked on first user gesture for reliable playback.
 */

let manifest = null;
const voiceEl = new Audio();
const bgmEl = new Audio();
const sfxEl = new Audio();
bgmEl.loop = true;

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

/**
 * Must be called synchronously inside the first tap/click handler
 * to unlock HTMLAudioElement playback for subsequent async scenes.
 */
export function unlockAudio() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      const ctx = new Ctx();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.02);
    }
  } catch {
    // Ignore if WebAudio unavailable
  }

  for (const el of [voiceEl, bgmEl, sfxEl]) {
    if (!el.src) {
      el.muted = true;
      el.play().then(() => el.pause()).catch(() => {});
      el.muted = isMuted;
    }
  }
}

export function setMuted(muted) {
  isMuted = Boolean(muted);
  voiceEl.muted = isMuted;
  bgmEl.muted = isMuted;
  sfxEl.muted = isMuted;
}

export function stopVoice() {
  sequenceCancelled = true;
  voiceEl.pause();
  voiceEl.removeAttribute('src');
  voiceEl.load();
}

export function stopAllAudio() {
  stopVoice();
  bgmEl.pause();
  bgmEl.removeAttribute('src');
  bgmEl.load();
  currentBgmKey = null;
}

export function playBgm(key) {
  if (!manifest?.bgm?.[key] || currentBgmKey === key) return;
  currentBgmKey = key;
  bgmEl.pause();
  bgmEl.src = manifest.bgm[key];
  bgmEl.volume = 0.25;
  bgmEl.muted = isMuted;
  bgmEl.load();
  bgmEl.play().catch(() => {});
}

export function playSfx(key) {
  if (isMuted || !manifest?.sfx?.[key]) return;
  sfxEl.pause();
  sfxEl.src = manifest.sfx[key];
  sfxEl.volume = 0.7;
  sfxEl.muted = isMuted;
  sfxEl.load();
  sfxEl.play().catch(() => {});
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

export async function playVoiceSequence(steps, onCaption, onComplete) {
  stopVoice();
  sequenceCancelled = false;

  bgmEl.volume = 0.12;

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
    bgmEl.volume = 0.25;
    onComplete?.();
  }
}

function playSingleClip(src, fallbackMs = 3000) {
  return new Promise((resolve) => {
    if (sequenceCancelled) return resolve();

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(safetyTimer);
      voiceEl.removeEventListener('ended', finish);
      voiceEl.removeEventListener('error', finish);
      resolve();
    };

    const safetyTimer = setTimeout(finish, fallbackMs + 600);
    voiceEl.addEventListener('ended', finish, { once: true });
    voiceEl.addEventListener('error', finish, { once: true });

    voiceEl.muted = isMuted;
    voiceEl.volume = 1.0;
    voiceEl.src = src;
    voiceEl.load();
    voiceEl.play().catch(() => {
      // Safety timer will still advance captions cleanly if play() is blocked
    });
  });
}
