# Defect Register & Known Limitations

## 1. Defect Register

| ID | Phase Found | Description | Resolution | Status |
|---|---|---|---|---|
| DEF-001 | Phase 3 | `lastTapTimestamp = 0` in `state.js` blocked the very first tap when `performance.now() < 350`. | Updated initial value to `-Infinity`. Verified in `test_phase3.mjs` & `qa_suite.mjs`. | **Closed** |
| DEF-002 | Phase 5 | `say -v Rishi` produced 0-byte audio inside sandboxed shell. | Executed `generate_audio.py` outside sandbox (`BypassSandbox`) and verified all 42 `.m4a` files have non-zero size and `durationMs > 0`. | **Closed** |

## 2. Known Limitations
1. **Android Hardware Unverified:** Target 55-inch Android display specifications (Android version, SoC, RAM, GPU, WebView version) are unknown, and no APK has been compiled or tested on physical hardware.
2. **Human Pilot Pending:** Multi-age visitor usability testing and exhibition-hall audio volume calibration must be performed on-site before public opening.
3. **Browser Autoplay Policy:** On desktop/mobile browsers, background music on the Attract Screen starts after the visitor's first tap if the browser blocks unmuted autoplay before gesture.
