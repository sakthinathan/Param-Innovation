# Accessibility & UX Review Checklist
**Project:** DNA LAB – The Superhuman Experiment

## 1. Accessibility Requirements (All Age Groups, Exhibition Hall)
1. **Readable Captions Always Available:**
   - Captions are **ON by default** (essential for noisy exhibition halls and deaf/hard-of-hearing visitors), with a clear `CC` toggle in the Top Utility Bar.
   - Minimum `32–34 px` sans-serif font on a `rgba(10, 14, 38, 0.90)` high-contrast backdrop (WCAG AAA contrast ≥ 7:1).
2. **Colour-Blind Safe Feedback:**
   - Quiz answers and status badges never rely on colour alone: correct answers also show a **✓** icon and label; misconception feedback uses an info icon and clear text.
3. **Multi-Age Reachability (55-inch Mounted Display):**
   - Primary buttons, quiz options, and animal cards are placed in the lower/middle zones (`y: 260–1050 px`) so both children (~1.1 m tall) and adults can tap comfortably.
4. **Kiosk Touch Hygiene:**
   - Disable browser text selection (`user-select: none`), long-press context menus, pinch-to-zoom, and pull-to-refresh.
   - `350ms` tap debounce prevents double-advancing scenes.
5. **Simple, Clear Language:**
   - Short sentences, active voice, friendly tone, and immediate visual reinforcement.

## 2. Phase 2 UX Review Checklist

| # | Check | Status |
|---|---|---|
| 1 | All 10 screens designed for `1920 × 1080` landscape | Verified in `SCREEN_DESIGNS_1920x1080.md` |
| 2 | Touch targets ≥ `88×88 px` (utility) and ≥ `110 px` height (primary CTAs/quizzes) with ≥ `24 px` spacing | Verified |
| 3 | Attract screen supports tap-anywhere + clear CTA | Verified |
| 4 | Quiz A & Quiz D include non-punitive, encouraging feedback states | Verified |
| 5 | Animal gallery supports exploring any/all 5 animals with Back & Continue | Verified |
| 6 | Inactivity auto-reset (45s warning + 15s countdown = 60s total) defined | Verified in `INTERACTION_FLOW_AND_STATES.md` |
| 7 | Replay & mid-session Home reset defined without losing accidental taps | Verified |
| 8 | Captions ON by default, colour-blind safe icons, no PII | Verified |
