# Android Installation & Deployment Guide

## Option A: Existing Android Kiosk Browser (No APK Build Required)
1. Copy the entire `src/` directory onto the Android display's local storage (e.g., `/sdcard/dna-lab/`).
2. Point the kiosk browser at a local static server serving `/sdcard/dna-lab/index.html` (recommended for ES Modules & `fetch()`).
3. Lock the kiosk browser to **Landscape**, **Fullscreen**, and disable pinch-to-zoom and system navigation bars.

## Option B: Custom Android WebView APK (`android-wrapper/`)
1. On a workstation with **Android Studio / JDK + Android SDK**, create/open an Android project using:
   - `android-wrapper/app/src/main/AndroidManifest.xml`
   - `android-wrapper/app/src/main/java/com/dnalab/kiosk/MainActivity.kt`
2. Add the `androidx.webkit:webkit` dependency in `app/build.gradle(.kts)`.
3. Copy the contents of `src/` into `app/src/main/assets/www/`.
4. Build the signed release APK and install via `adb install` onto the target 55-inch Android display.
5. Verify touchscreen input, audio volume, fullscreen immersion, and landscape lock on the actual display.
