# Performance & Optimisation Report – DNA LAB: The Superhuman Experiment

**Date:** 2026-12-24

## 1. Measured Bundle Footprint
- **Total `src/` Size:** **1.3 MB** (`du -sh src/`)
- **Total File Count:** **65 files** (`find src/ -type f | wc -l`)
  - `13` SVG visual assets (scalable to 1920 × 1080 with minimal memory)
  - `42` AAC `.m4a` audio clips (33 VO, 3 BGM, 6 SFX)
  - `10` HTML/CSS/JS/JSON/Manifest files

## 2. Memory & Playback Optimisations Implemented
- **Audio Element Cleanup (`src/js/audio.js`):** `stopVoice()` pauses active `<audio>`, removes `src`, and calls `load()` to release decoded audio buffers between scenes and resets.
- **SVG Cache (`src/js/app.js`):** `svgCache` stores fetched SVG markup in memory once per character file (`char_wattson.svg`, `char_bit.svg`) instead of re-fetching on every scene transition.
- **GPU-Friendly Stage Scaling (`src/js/app.js`):** Uses a single CSS `transform: scale(...)` on `#stage` (`1920 × 1080`) rather than re-layouting DOM nodes on resize.
- **Confetti DOM Cleanup (`src/js/app.js`):** Confetti burst layers are automatically removed from the DOM after `3200 ms`.

## 3. Pending Hardware Benchmarks
- Frame rate (FPS), WebView heap usage over multi-hour runs, and touch latency on the 55-inch Android display must be measured during on-device testing when target hardware is available.
