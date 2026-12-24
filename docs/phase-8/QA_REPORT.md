# QA Report – DNA LAB: The Superhuman Experiment

**Phase:** 8 – Quality Assurance and Pilot  
**Date:** 2026-12-24  
**Build Under Test:** `src/` (1.3 MB, 65 files)

---

## 1. Automated Verification Matrix

| Test Area | Method | Result |
|---|---|---|
| All 10 scenes & sequential step routing | `scripts/qa_suite.mjs` | **Passed** |
| All quiz answer combinations (Quiz A & D) | `scripts/qa_suite.mjs` | **Passed** (3 options each, 1 correct, VO feedback verified) |
| Repeated animal selection (all 5 species) | `scripts/qa_suite.mjs` | **Passed** (Set idempotency & assets verified) |
| Audio & caption manifest synchronisation | `scripts/qa_suite.mjs` | **Passed** (33 VO clips, `durationMs > 0`, speakers valid) |
| Offline-only operation (zero external URLs) | Phase 6 scan + `qa_suite.mjs` | **Passed** |
| Session reset & replay | `scripts/qa_suite.mjs` | **Passed** (soft replay + full reset verified) |
| Touch debouncing (`350 ms` cooldown) | `scripts/qa_suite.mjs` | **Passed** |
| Educational accuracy & verbatim banner | `scripts/qa_suite.mjs` + Phase 1 checklist | **Passed** |
| SVG XML & JS syntax | `xml.etree.ElementTree` + `node --check` | **Passed** |

## 2. Areas Not Tested in This Environment
- **55-inch Android Hardware & WebView:** Not tested (no Android device, SDK, or emulator available).
- **Long-Duration Soak Test & Live Audio Output:** Not run on physical hardware.
- **Multi-Age Human Pilot:** No external test participants available in this session.
