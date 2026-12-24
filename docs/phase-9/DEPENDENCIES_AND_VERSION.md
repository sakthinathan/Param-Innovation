# Dependencies & Version Record – DNA LAB (`v1.0.0`)

- **Final Application Version:** `1.0.0` (2026-12-24)
- **Production Bundle:** `dist/dna-lab-v1.0.0/` (`1.3 MB`, `65` files)
- **Source Code:** `src/`

## Runtime Dependencies (Exhibition Operation)
- **None (Zero external runtime dependencies).**
- Runs 100% offline using standard browser APIs (HTML5, CSS3, ES2020 Modules, HTMLAudioElement, Fullscreen API).

## Development & Asset Generation Tools (Not Shipped in Runtime)
- **Node.js `v24.14.0`** — Syntax checking & QA scripts (`scripts/qa_suite.mjs`).
- **Python `3.15.3`** — JSON validation & offline audio generation (`scripts/generate_audio.py`).
- **macOS `say` (`Rishi en_IN`) + `afconvert`** — Used during Phase 5 to generate offline `.m4a` voice-over assets.
- **Android WebView Wrapper (`android-wrapper/`):** Requires Android SDK + `androidx.webkit:webkit` when compiled into an APK on an Android build workstation.
