# Architecture – DNA LAB: The Superhuman Experiment

## 1. Approved Frontend Stack (`D-001`)
- **Vanilla HTML5 + CSS3 + ES Modules JavaScript** (zero third-party runtime dependencies, offline-first).
- Entry point: `src/index.html`

## 2. Module Structure (`src/`)
- `src/index.html`: Fixed `1920 × 1080` stage, Top Utility Bar, Main Scene Stage, Caption & Action Bar, Inactivity Warning Modal, Restart Confirmation Modal, and Error Recovery Banner.
- `src/styles/main.css`: Kiosk touch hygiene (`user-select: none`, `touch-action: manipulation`), responsive `transform: scale()` viewport fitting, palette variables, and `≥ 88 px` / `≥ 110 px` touch targets.
- `src/data/content.json`: Local JSON data for all 10 scenes, quiz options/feedback, and 5 animal cards.
- `src/js/state.js`: Session state (`sceneIndex`, `captionsEnabled`, `muted`, `visitedAnimals`, `quizAnswers`), zero-PII reset functions, and `350 ms` tap debouncing.
- `src/js/audio.js`: Offline audio manager with mute toggle, audio stop-on-reset, and Web Audio API placeholder UI tones.
- `src/js/inactivity.js`: `45 s` idle warning + `15 s` countdown = `60 s` full session reset (paused during Attract Screen and active story playback).
- `src/js/app.js`: Viewport scaler, JSON loader, 10-scene router, caption/utility bar controller, and global error/rejection recovery.

## 3. Android Deployment Options (`D-002` — Pending)
- **Option A:** Custom Android WebView Wrapper APK.
- **Option B:** Static offline bundle hosted in an existing Android Kiosk Browser.
