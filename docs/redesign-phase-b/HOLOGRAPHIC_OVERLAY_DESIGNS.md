# In-Scene Holographic Question Overlay Designs
**Design Principle:** Zero full-screen quiz forms. Questions and answer cards float naturally inside the `1920 × 1080` lab while WATTSON, B.I.T., and the environment remain visible.

---

## 1. Style A – Transparent Laboratory Glass (Scene 4: DNA Prediction)
- **Position:** Translucent frosted-glass panel (`x: 420–1500, y: 120–760`) projected between WATTSON (left) and B.I.T. (right).
- **Visuals:** `backdrop-filter: blur(10px)`, `rgba(12, 18, 48, 0.58)` fill, glowing electric-blue edge highlights, subtle corner reticles.
- **Answer Cards:** 3 floating holographic cards (`min-height: 108 px`) arranged cleanly inside the lower glass zone so characters stay unobstructed.

## 2. Style B – Holographic Specimen Ring (Scene 6: Animal Gallery)
- **Position:** 5 floating translucent specimen pods arranged in an arc across the lab (`y: 220–720`).
- **Detail State:** Selected specimen scales smoothly to centre-left while B.I.T./WATTSON react on the right; auto-returns when narration ends.

## 3. Style C – Laboratory Warning Hologram (Scene 9: Responsible Science)
- **Position:** Projected from the central lab console (`x: 420–1500, y: 120–760`) with amber/yellow comic-book alert accents and pulsing scanlines.
- **Answer Cards:** 3 floating holographic cards; selecting an option triggers immediate character reaction + ethics explanation + automatic continuation to Scene 10.
