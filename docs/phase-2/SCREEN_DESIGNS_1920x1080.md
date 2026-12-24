# Screen Designs & 1920 × 1080 Landscape Layout
**Project:** DNA LAB – The Superhuman Experiment  
**Target Display:** 55-inch, 1920 × 1080 (16:9 Landscape), Touchscreen-only

---

## 1. Global 1920 × 1080 Layout Grid & Ergonomic Zones

Because a 55-inch mounted touchscreen is used by both children and adults, all primary interactive controls are placed in the **lower-middle and bottom ergonomic reach zone (`y: 500–1040 px`)**, while status/branding stays in the top zone.

| Zone | Coordinates (`x, y, w, h`) | Purpose |
|---|---|---|
| **Safe Margin** | `48 px` outer padding on all edges | Prevents accidental edge-swipe OS triggers and bezel clipping. |
| **Top Utility Bar** | `48, 28, 1824, 72` | Scene progress indicator (10 dots/steps), **Captions Toggle (CC)**, **Audio Mute/Unmute**, and **Restart (Home)** icon. |
| **Main Stage Canvas** | `48, 112, 1824, 740` | Character animations, Holo-DNA visuals, Quiz cards, Animal Gallery grid, or Split Detail view. |
| **Caption & Action Bar** | `48, 868, 1824, 184` | Readable English captions (`y: 868–956`) + primary navigation buttons (`CONTINUE`, `BACK`, `PLAY AGAIN`) at `y: 964–1052`. |

---

## 2. Touch Target & Feedback Standards

- **Primary CTA / Quiz Options:** Minimum `110 px` height, `360–960 px` width, `24 px` minimum gap between targets.
- **Utility Icons (CC / Mute / Home):** `88 × 88 px` touch target (even if icon glyph is `40 × 40 px`).
- **Tactile Visual Feedback:**
  - *Pressed state:* `scale(0.96)` + bright yellow/electric-blue border glow (`100ms`).
  - *Debouncing:* `350ms` tap-lock after a primary action to prevent accidental double-taps from advancing two scenes.
  - *Disabled / Pending state:* Reduced opacity (`0.45`) with subtle pulse once active.

---

## 3. Screen-by-Screen Specifications

### Screen 1: Attract Screen
- **Layout:** Full-bleed `1920 × 1080` lab scene (Top Utility Bar hidden except optional Audio icon).
- **Content:**
  - Top-left comic badge: **DNA LAB – THE SUPERHUMAN EXPERIMENT**
  - Sub-headline: *WHAT IF WE COULD BORROW NATURE'S SUPERPOWERS?*
  - Centre-right: Animated rotating electric-blue DNA helix + WATTSON & B.I.T. idle loop.
  - Bottom-centre (`y: 840–980`): Large pulsing yellow/orange button (`520 × 124 px`): **TAP TO START**.
- **Full-screen tap option:** Tapping anywhere on the Attract Screen (or the CTA button) starts Scene 2.

### Screens 2, 3, & 5: Animated Story Scenes
- **Layout:** Main Stage displays full-width animated characters & lab props.
- **Captions:** High-contrast dark-navy translucent pill (`rgba(10, 14, 38, 0.88)`) with `34 px` bold white/yellow text, speaker tag (`WATTSON:` in yellow, `B.I.T.:` in electric blue).
- **Controls:** Auto-advances at end of dialogue/animation, plus a subtle **SKIP / NEXT** button (`220 × 88 px`) in bottom-right after `3s` in case a visitor wants to pace faster.

### Screen 4: DNA Prediction Quiz (Feature A)
- **Layout:**
  - Header (`y: 130`): **"Can human and bird DNA create a flying human?"** (`46 px` bold).
  - Left/Centre (`x: 120–1220, y: 260–780`): 3 stacked large option cards (`1100 × 140 px`, `28 px` gap):
    1. *Humans automatically grow wings.*
    2. *Humans automatically grow feathers.*
    3. *DNA combination alone cannot create a flying human.*
  - Right (`x: 1280–1820`): B.I.T. hovering in `skeptical_stare` / reaction state.
- **Feedback State:**
  - Tapping an option locks the 3 cards, highlights the chosen card + reveals the scientifically accurate answer in green/electric-blue, plays B.I.T./WATTSON feedback VO + caption, and enables **CONTINUE** (`320 × 96 px`) in bottom-right.

### Screen 6: Animal Superpower Gallery (Feature B)
- **Gallery Grid View:**
  - Header: **"Explore Nature's Specialised Superpowers — Tap an Animal!"**
  - 5 large cards (`320 × 440 px` each in a balanced single row or 3+2 grid) with custom animal art, name, and superpower tag: **Eagle**, **Cheetah**, **Dolphin**, **Gecko**, **Bat**.
  - Visited cards show a bright yellow **"EXPLORED ✓"** badge.
  - Bottom-right: **CONTINUE** button (available anytime, highlighted once ≥1 animal is viewed).
- **Animal Detail View (Overlay / Sub-screen):**
  - Left (`x: 80–900`): Animated animal illustration + superpower title.
  - Right (`x: 940–1840`): Clear 2–3 line scientific explanation + WATTSON's humorous reaction card.
  - Bottom Bar: **← BACK TO GALLERY** (`340 × 96 px`, bottom-left) and **CONTINUE →** (`320 × 96 px`, bottom-right).

### Screen 7: Human Intelligence Discovery
- **Layout:** Split stage — animated human innovation icons (microscope, telescope, aircraft, teamwork) on left/centre; highlighted Core Message card on right:
  *"Human intelligence, curiosity and collaboration allow us to understand nature, develop technologies and improve lives."*
- **Controls:** **CONTINUE** button enabled bottom-right.

### Screen 8: Vaccine & Medical Research Explanation
- **Layout:** Clean medical-science lab stage showing 3 visual steps: `1. Read Virus Code` → `2. Safe Genetic Blueprint` → `3. Immune System Trained`.
- **Callout Badge:** Clear science-fact pill: *"Vaccines train your immune system—they do NOT change your DNA or create hybrids."*
- **Controls:** **CONTINUE** button enabled bottom-right.

### Screen 9: Responsible Science Challenge (Feature D)
- **Layout:** Purple-and-yellow "Ethics Console" quiz card:
  - Question: **"Should scientists create anything they have the technology to create?"**
  - 3 large option cards (`1100 × 130 px`):
    1. *Yes, if we can build it, we should.*
    2. *No — science must always consider safety, evidence, and ethics.*
    3. *Only if it looks cool in a lab.*
- **Feedback State:** Highlights Option 2, explains safety, research evidence, unintended consequences, and ethical responsibility, and enables **SEE FINAL MESSAGE**.

### Screen 10: Final Message & Replay (Feature E)
- **Layout:** Celebratory confetti canvas; WATTSON & B.I.T. cheering; bold centre banner:
  **"THE GREATEST SUPERPOWER IS KNOWLEDGE. USE IT WISELY."**
- **Controls:** Large pulsing **PLAY AGAIN** button (`420 × 112 px`) bottom-centre.
