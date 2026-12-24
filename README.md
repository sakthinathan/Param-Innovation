# DNA LAB – The Superhuman Experiment

> **"WHAT IF WE COULD BORROW NATURE'S SUPERPOWERS?"**

An interactive, offline-first, touchscreen science exhibition experience designed for a **55-inch `1920 × 1080` landscape Android display**. Visitors join **Professor WATTSON** and his floating robot assistant **B.I.T. (Biological Intelligence Technician)** through a continuous, animated 10-scene adventure exploring DNA, animal adaptations, human innovation, vaccine science, and responsible ethics.

---

## Features

- **Cinematic 10-Scene Experience:**
  1. Attract Screen (`TAP TO START`)
  2. Scientist Introduction
  3. Human & Bird DNA Synthesizer Experiment (pre-question video + confetti comedy)
  4. DNA Prediction Question (in-scene transparent Laboratory Glass overlay)
  5. Multi-Gene Scientific Explanation
  6. Holographic Animal Superpower Gallery (**Eagle, Cheetah, Dolphin, Gecko, Bat**)
  7. Human Intelligence & Collaboration
  8. Vaccine & Medical Research Explanation
  9. Responsible Science Challenge (in-scene Ethics Console warning)
  10. Final Celebration & Replay (`"THE GREATEST SUPERPOWER IS KNOWLEDGE. USE IT WISELY."`)
- **Zero-`CONTINUE` Flow + Optional Skip:** Scenes advance automatically when video and narration complete, with an optional **`NEXT ⏭`** button if a visitor wants to skip ahead.
- **Natural Indian English Voice-Over & Captions:** 33 offline `.wav` voice-over clips, background music loops, sound effects, and default-ON high-contrast English captions (`CC` toggle).
- **AI Animal Superpower Transformation Booth (Scene 6 Add-on):**
  - Optional **`🦸 UNLOCK YOUR ANIMAL SUPERPOWER`** experience in Scene 6.
  - Supports **Mode A (Local Offline Canvas Compositing)** by default and **Mode B (Optional AI Backend Proxy)** with an explicit Guardian Consent gate.
  - Privacy-first: no automatic camera activation, no face database/biometrics, and captured images are wiped from memory on exit or reset.
- **Kiosk Resilience:** `350 ms` touch debouncing, `45 s` inactivity warning + `15 s` auto-reset (`60 s` total), and global error recovery.

---

## Repository Structure

```text
dna-lab/
├── src/                        # Application source (HTML5, CSS3, ES Modules JS)
│   ├── index.html
│   ├── manifest.webmanifest
│   ├── data/                   # content.json, audio_manifest.json, superpower-config.json
│   ├── js/                     # app.js, audio.js, video.js, timeline.js, overlays.js,
│   │                           # state.js, inactivity.js, superpower-booth.js,
│   │                           # camera-controller.js, image-transformer.js, transformation-ui.js
│   ├── styles/                 # main.css, animations.css, superpower-booth.css
│   └── assets/                 # Original SVGs (characters, env, props, animals), MP4 videos, WAV audio
├── dist/dna-lab-v1.0.0/        # Clean production web bundle ready for kiosk deployment
├── android-wrapper/            # Android WebView Kiosk wrapper template (WebViewAssetLoader + Camera)
├── backend/server.mjs          # Optional zero-dependency Node.js AI transformation proxy (Mode B)
├── scripts/                    # qa_suite.mjs, generate_audio.py, render_videos.m
└── docs/                       # Phase specifications, storyboards, QA reports, operator & install guides
```

---

## Running Locally

Serve the production bundle (or `src/`) over a local HTTP server (required for ES Modules and `fetch()`):

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/dna-lab-v1.0.0
```

Then open **http://127.0.0.1:8080/** in Chrome/Edge/Safari at `1920 × 1080` landscape.

### Optional: Mode B AI Portrait Backend

By default, the Superpower Booth runs 100% offline using **Mode A** (`aiBackendUrl: ""` in `src/data/superpower-config.json`). To enable **Mode B**:

```bash
AI_IMAGE_ENDPOINT=https://your-endpoint AI_IMAGE_API_KEY=your-key node backend/server.mjs
```

Set `aiBackendUrl` in `src/data/superpower-config.json` to `http://127.0.0.1:8787/api/transform`.

---

## Verification & QA

Run the automated regression and offline-integrity suite:

```bash
node scripts/qa_suite.mjs
```

---

## Android Kiosk Deployment

See [docs/phase-7/INSTALLATION_GUIDE.md](docs/phase-7/INSTALLATION_GUIDE.md) and [docs/phase-9/OPERATOR_AND_TROUBLESHOOTING_GUIDE.md](docs/phase-9/OPERATOR_AND_TROUBLESHOOTING_GUIDE.md) for deployment via an existing Android Kiosk Browser or compiling `android-wrapper/`.
