# Assumptions and Open Questions

## Approved Assumptions
- Development and local browser QA run on macOS (`arm64`) using Google Chrome (`1920 × 1080` touch emulation) until target Android hardware is available.
- No corporate branding or personal visitor data collection will be included.

## Open Questions
1. **Frontend Stack (D-001):** Preference between Vanilla HTML5/CSS/JS (Option A) and Vite + React (Option B)?
2. **Android Deployment (D-002):** Custom Android WebView APK or existing Android Kiosk Browser?
3. **Target Hardware:** Android version, display model, SoC, RAM, GPU, storage, and kiosk permissions remain unknown.
4. **Asset Production (Phases 4–5):** How will 3D cartoon visuals and Indian-accented English voice-over files be sourced or generated?
5. **Inactivity Timeout:** Preferred idle timeout duration before auto-resetting to the Attract Screen (e.g., 45s or 60s)?
