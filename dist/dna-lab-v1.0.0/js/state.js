/**
 * Centralised session state for DNA LAB.
 * Zero personal visitor information (PII) is stored.
 */

export const INITIAL_STATE = () => ({
  sceneIndex: 0,
  captionsEnabled: true,
  muted: false,
  selectedAnimalId: null,
  visitedAnimals: new Set(),
  quizAnswers: {},
  isTransitioning: false,
});

let state = INITIAL_STATE();
let lastTapTimestamp = -Infinity;
const DEBOUNCE_MS = 350;

export function getState() {
  return state;
}

export function resetState() {
  const { captionsEnabled, muted } = state;
  state = INITIAL_STATE();
  state.captionsEnabled = captionsEnabled;
  state.muted = muted;
  return state;
}

export function resetFullVisitorSession() {
  state = INITIAL_STATE();
  return state;
}

/**
 * Prevents accidental double-taps on a 55-inch touchscreen.
 */
export function canAcceptTap() {
  const now = performance.now();
  if (state.isTransitioning || now - lastTapTimestamp < DEBOUNCE_MS) {
    return false;
  }
  lastTapTimestamp = now;
  return true;
}
