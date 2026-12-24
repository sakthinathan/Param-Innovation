# Hardware Compatibility Report – DNA LAB: The Superhuman Experiment

**Date:** 2026-12-24  
**Android Hardware Status:** **NOT TESTED ON TARGET HARDWARE** (Target device specifications, Android version, WebView Chromium version, RAM, GPU, and storage remain unknown; no JDK, Android SDK, `adb`, or Android emulator is installed on the development host).

---

## 1. Observed Host & Target Status

| Item | Status |
|---|---|
| Target Display (Confirmed) | 55-inch, 1920 × 1080, Landscape, Touchscreen-only |
| Target Android Version / SoC / RAM / GPU | **Unknown** (not supplied) |
| Development Host Android Tooling | **Not installed** (`adb`, `gradle`, JDK, Android SDK absent) |
| Android Compatibility Claim | **Unverified** until tested on actual target hardware or an identical Android WebView environment |

## 2. Compatibility Design Measures Implemented (Code-Level)
- **Zero External Network Calls:** `AndroidManifest.xml` requests **no `INTERNET` permission**.
- **WebView ES Modules Support:** `MainActivity.kt` uses `androidx.webkit.WebViewAssetLoader` (`https://appassets.androidplatform.net/assets/www/index.html`) so ES Modules and `fetch('data/content.json')` work cleanly offline without `file://` CORS blocks.
- **Media Codec Choice:** AAC `.m4a` audio + SVG vector visuals + CSS animations (avoids heavy 1080p video decoding or VP9/AV1 codec gaps on older signage SoCs).
- **Kiosk Controls:** `sensorLandscape` orientation lock, `FLAG_KEEP_SCREEN_ON`, immersive sticky fullscreen, disabled pinch-zoom, and disabled hardware back button.
