/**
 * Single-layer offline <video> controller for 1920x1080 H.264 MP4 playback.
 * Falls back to a clearly labelled placeholder animation layer when MP4s are not yet present.
 */

let activeVideoEl = null;
let activeBadgeEl = null;
let playbackAborted = false;

export function initVideoController() {
  activeVideoEl = document.getElementById('scene-video');
  activeBadgeEl = document.getElementById('placeholder-video-badge');
}

export function stopVideo() {
  playbackAborted = true;
  if (activeVideoEl) {
    activeVideoEl.pause();
    activeVideoEl.removeAttribute('src');
    activeVideoEl.load();
    activeVideoEl.classList.add('hidden');
  }
  activeBadgeEl?.classList.add('hidden');
}

/**
 * Attempts to play a local MP4 video; if missing, shows clearly labelled placeholder state.
 * @param {string|undefined} videoSrc
 * @param {{ loop?: boolean, durationMs?: number }} opts
 * @returns {Promise<'video'|'placeholder'|'aborted'>}
 */
export function playSceneVideo(videoSrc, { loop = false, durationMs = 5000 } = {}) {
  playbackAborted = false;
  if (!activeVideoEl || !videoSrc) {
    showPlaceholderLabel(videoSrc);
    return waitPlaceholder(durationMs, loop);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    activeVideoEl.loop = loop;
    activeVideoEl.muted = true; // Audio is driven by synced audio.js VO/BGM
    activeVideoEl.playsInline = true;
    activeVideoEl.src = videoSrc;

    const onCanPlay = () => {
      if (playbackAborted) return finish('aborted');
      activeBadgeEl?.classList.add('hidden');
      activeVideoEl.classList.remove('hidden');
      activeVideoEl.play().catch(() => {
        showPlaceholderLabel(videoSrc);
        waitPlaceholder(durationMs, loop).then(finish);
      });
      if (loop) finish('video');
    };

    const onEnded = () => finish('video');

    const onError = () => {
      activeVideoEl.classList.add('hidden');
      showPlaceholderLabel(videoSrc);
      waitPlaceholder(durationMs, loop).then(finish);
    };

    activeVideoEl.addEventListener('canplay', onCanPlay, { once: true });
    activeVideoEl.addEventListener('ended', onEnded, { once: true });
    activeVideoEl.addEventListener('error', onError, { once: true });
  });
}

function showPlaceholderLabel(videoSrc) {
  if (!activeBadgeEl) return;
  const name = videoSrc ? videoSrc.split('/').pop() : 'animation';
  activeBadgeEl.textContent = `PLACEHOLDER ANIMATION (${name} — MP4 pending Phase D)`;
  activeBadgeEl.classList.remove('hidden');
}

function waitPlaceholder(durationMs, loop) {
  if (loop) return Promise.resolve('placeholder');
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(playbackAborted ? 'aborted' : 'placeholder');
    }, durationMs);
  });
}
