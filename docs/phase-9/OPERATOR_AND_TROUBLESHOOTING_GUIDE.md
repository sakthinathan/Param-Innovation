# Operator & Troubleshooting Guide – DNA LAB (`v1.0.0`)

## 1. Daily Exhibition Operation
- **Startup:** Power on the 55-inch Android display; launch the DNA LAB Kiosk app (or Kiosk Browser pointed at `dist/dna-lab-v1.0.0/index.html`).
- **Idle State:** The screen displays the Attract Screen (*"DNA LAB – THE SUPERHUMAN EXPERIMENT"*). Visitors tap anywhere or **TAP TO START** to begin.
- **Session Reset:**
  - Visitors can tap **PLAY AGAIN** at Scene 10, or tap the top-right **↺** Restart button at any time.
  - If a visitor walks away mid-session, a warning appears after **45 seconds** of inactivity and automatically resets to the Attract Screen after **60 seconds** total.
- **Captions & Audio:** Captions (`CC`) are **ON by default**; audio mute (`🔊`/`🔇`) and `CC` can be toggled in the top-right utility bar.

## 2. Troubleshooting

| Symptom | Cause | Action |
|---|---|---|
| No audio on Attract Screen | Browser autoplay policy before first tap | Tap **TAP TO START**; VO & BGM begin on Scene 2. Check display speaker volume and top-right mute icon (`🔊`). |
| Red "Unable to load offline content" banner | Opened via `file://` directly where CORS blocks `fetch()` | Serve via `WebViewAssetLoader` (APK) or a local static HTTP server in Kiosk Browser. |
| Screen stuck mid-session | Temporary idle or touch lock | Wait `60s` for auto-reset, or tap top-right **↺** -> **RESTART**. |
| Display not in fullscreen / landscape | Kiosk launcher settings overridden | Re-enable Landscape lock & Fullscreen in Android Kiosk settings or relaunch APK. |
