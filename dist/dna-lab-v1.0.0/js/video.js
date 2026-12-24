/**
 * Single-layer offline <video> controller for 1920x1080 H.264 MP4 playback.
 * Includes deterministic safety timeouts so timelines never hang.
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
 * Attempts to play a local MP4 video; never hangs if playback stalls or is missing.
 */
export function playSceneVideo(videoSrc, { loop = false, durationMs = 6000 } = {}) {
  playbackAborted = false;
  if (!activeVideoEl || !videoSrc) {
    showPlaceholderLabel(videoSrc);
    return waitPlaceholder(durationMs, loop);
  }

  return new Promise((resolve) => {
    let settled = false;
    let safetyTimer = null;

    const cleanup = () => {
      if (safetyTimer) clearTimeout(safetyTimer);
      activeVideoEl.removeEventListener('canplay', onCanPlay);
      activeVideoEl.removeEventListener('ended', onEnded);
      activeVideoEl.removeEventListener('error', onError);
    };

    const finish = (result) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const onCanPlay = () => {
      if (playbackAborted) return finish('aborted');
      activeBadgeEl?.classList.add('hidden');
      activeVideoEl.classList.remove('hidden');
      activeVideoEl.play().catch(() => {});
      if (loop) finish('video');
    };

    const onEnded = () => finish('video');

    const onError = () => {
      activeVideoEl.classList.add('hidden');
      showPlaceholderLabel(videoSrc);
      waitPlaceholder(durationMs, loop).then(finish);
    };

    if (!loop) {
      safetyTimer = setTimeout(() => finish('timeout'), durationMs + 1500);
    }

    activeVideoEl.loop = loop;
    activeVideoEl.muted = true;
    activeVideoEl.playsInline = true;
    activeVideoEl.addEventListener('canplay', onCanPlay, { once: true });
    activeVideoEl.addEventListener('ended', onEnded, { once: true });
    activeVideoEl.addEventListener('error', onError, { once: true });
    activeVideoEl.src = videoSrc;
    activeVideoEl.load();
  });
}

function showPlaceholderLabel(videoSrc) {
  if (!activeBadgeEl) return;
  const name = videoSrc ? videoSrc.split('/').pop() : 'animation';
  activeBadgeEl.textContent = `PLACEHOLDER ANIMATION (${name})`;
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
