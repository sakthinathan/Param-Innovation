/**
 * Offline local audio manager using a single unlocked Web Audio API AudioContext.
 * Decodes local .m4a assets into AudioBuffers so VO, BGM, and SFX play reliably
 * across async scene transitions without browser autoplay-policy blocks.
 */

let manifest = null;
let audioCtx = null;
let voiceGain = null;
let bgmGain = null;
let sfxGain = null;

let currentVoiceSource = null;
let currentBgmSource = null;
let currentBgmKey = null;
let sequenceCancelled = false;
let isMuted = false;

const bufferCache = new Map();

function ensureAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
    voiceGain = audioCtx.createGain();
    bgmGain = audioCtx.createGain();
    sfxGain = audioCtx.createGain();

    voiceGain.gain.value = isMuted ? 0 : 1.0;
    bgmGain.gain.value = isMuted ? 0 : 0.25;
    sfxGain.gain.value = isMuted ? 0 : 0.7;

    voiceGain.connect(audioCtx.destination);
    bgmGain.connect(audioCtx.destination);
    sfxGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

async function loadAudioBuffer(src) {
  if (bufferCache.has(src)) return bufferCache.get(src);
  const ctx = ensureAudioContext();
  if (!ctx) return null;
  const res = await fetch(src);
  if (!res.ok) throw new Error(`Audio fetch failed: ${src}`);
  const arr = await res.arrayBuffer();
  const decoded = await ctx.decodeAudioData(arr);
  bufferCache.set(src, decoded);
  return decoded;
}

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
 * Must be called synchronously inside the first tap/click handler.
 */
export function unlockAudio() {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.02);
  } catch {
    // Ignore
  }
}

export function setMuted(muted) {
  isMuted = Boolean(muted);
  if (voiceGain) voiceGain.gain.value = isMuted ? 0 : 1.0;
  if (bgmGain) bgmGain.gain.value = isMuted ? 0 : 0.25;
  if (sfxGain) sfxGain.gain.value = isMuted ? 0 : 0.7;
}

export function stopVoice() {
  sequenceCancelled = true;
  if (currentVoiceSource) {
    try {
      currentVoiceSource.onended = null;
      currentVoiceSource.stop();
      currentVoiceSource.disconnect();
    } catch {
      // Ignore already stopped
    }
    currentVoiceSource = null;
  }
}

export function stopAllAudio() {
  stopVoice();
  if (currentBgmSource) {
    try {
      currentBgmSource.stop();
      currentBgmSource.disconnect();
    } catch {
      // Ignore
    }
    currentBgmSource = null;
  }
  currentBgmKey = null;
}

export async function playBgm(key) {
  const src = manifest?.bgm?.[key];
  if (!src || currentBgmKey === key) return;
  currentBgmKey = key;

  if (currentBgmSource) {
    try {
      currentBgmSource.stop();
      currentBgmSource.disconnect();
    } catch {
      // Ignore
    }
    currentBgmSource = null;
  }

  try {
    const buf = await loadAudioBuffer(src);
    if (!buf || currentBgmKey !== key) return;
    const ctx = ensureAudioContext();
    const source = ctx.createBufferSource();
    source.buffer = buf;
    source.loop = true;
    source.connect(bgmGain);
    source.start(0);
    currentBgmSource = source;
  } catch {
    // Non-fatal if BGM decode fails before gesture
  }
}

export async function playSfx(key) {
  const src = manifest?.sfx?.[key];
  if (isMuted || !src) return;
  try {
    const buf = await loadAudioBuffer(src);
    if (!buf) return;
    const ctx = ensureAudioContext();
    const source = ctx.createBufferSource();
    source.buffer = buf;
    source.connect(sfxGain);
    source.start(0);
  } catch {
    // Non-fatal
  }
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

  if (bgmGain && !isMuted) bgmGain.gain.value = 0.12;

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
    if (bgmGain && !isMuted) bgmGain.gain.value = 0.25;
    onComplete?.();
  }
}

function playSingleClip(src, fallbackMs = 3000) {
  return new Promise(async (resolve) => {
    if (sequenceCancelled) return resolve();

    let settled = false;
    let safetyTimer = null;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (safetyTimer) clearTimeout(safetyTimer);
      resolve();
    };

    safetyTimer = setTimeout(finish, fallbackMs + 800);

    try {
      const buf = await loadAudioBuffer(src);
      if (!buf || sequenceCancelled) return finish();
      const ctx = ensureAudioContext();
      const source = ctx.createBufferSource();
      source.buffer = buf;
      source.connect(voiceGain);
      source.onended = finish;
      currentVoiceSource = source;
      source.start(0);
    } catch {
      // Safety timer will resolve at fallbackMs + 800
    }
  });
}
