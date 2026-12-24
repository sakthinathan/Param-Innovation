/**
 * Inactivity monitor:
 * - Paused on Attract Screen and while story playback is active.
 * - After 45s idle on an interactive screen, shows 15s countdown modal.
 * - At 60s total idle, triggers full session reset.
 */

const IDLE_WARNING_MS = 45000;
const COUNTDOWN_SECONDS = 15;

let idleTimer = null;
let countdownInterval = null;
let remainingSeconds = COUNTDOWN_SECONDS;
let isPaused = true;
let onResetCallback = null;

const modal = () => document.getElementById('inactivity-modal');
const secondsEl = () => document.getElementById('idle-seconds');
const fillEl = () => document.getElementById('idle-countdown-fill');

export function initInactivityMonitor(onReset) {
  onResetCallback = onReset;
  const stayBtn = document.getElementById('btn-stay');
  const modalEl = modal();

  const handleResume = () => {
    hideWarning();
    touchActivity();
  };

  stayBtn?.addEventListener('click', handleResume);
  modalEl?.addEventListener('click', handleResume);
  window.addEventListener('pointerdown', touchActivity, { passive: true });
}

export function setInactivityPaused(paused) {
  isPaused = Boolean(paused);
  if (isPaused) {
    clearTimers();
    hideWarning();
  } else {
    touchActivity();
  }
}

export function touchActivity() {
  if (isPaused) return;
  clearTimers();
  idleTimer = setTimeout(showWarning, IDLE_WARNING_MS);
}

function showWarning() {
  if (isPaused) return;
  remainingSeconds = COUNTDOWN_SECONDS;
  updateCountdownUI();
  modal()?.classList.remove('hidden');

  countdownInterval = setInterval(() => {
    remainingSeconds -= 1;
    updateCountdownUI();
    if (remainingSeconds <= 0) {
      clearTimers();
      hideWarning();
      onResetCallback?.();
    }
  }, 1000);
}

function hideWarning() {
  modal()?.classList.add('hidden');
}

function updateCountdownUI() {
  const sec = secondsEl();
  const fill = fillEl();
  if (sec) sec.textContent = `Resetting in ${remainingSeconds}s`;
  if (fill) fill.style.width = `${(remainingSeconds / COUNTDOWN_SECONDS) * 100}%`;
}

function clearTimers() {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
}
