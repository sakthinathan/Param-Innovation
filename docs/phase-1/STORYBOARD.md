# Scene-by-Scene Storyboard – DNA LAB: The Superhuman Experiment

**Target Canvas:** 1920 × 1080 (16:9 Landscape)  
**Central Animated Story:** 85 seconds (Scenes 2 + 3 + 5)  
**Target Total Experience:** ~3 minutes 30 seconds (including interactive choices)

---

## Pacing & Duration Breakdown

| Scene | Title | Type | Target Duration |
|---|---|---|---|
| 1 | Attract Screen | Idle Loop | Loops until tap |
| 2 | Scientist Introduction | Animated Story (Part 1) | 28s |
| 3 | Human & Bird DNA Experiment | Animated Story (Part 2) | 30s |
| 4 | Visitor Prediction Question (Feature A) | Interactive Quiz | ~20–25s |
| 5 | Scientific Explanation | Animated Story (Part 3) | 27s |
| 6 | Animal Superpower Gallery (Feature B) | Interactive Gallery (5 animals) | ~45–60s |
| 7 | Human Intelligence Discovery | Animated + Tap Continue | ~20s |
| 8 | Vaccine & Medical Research | Animated + Tap Continue | ~25s |
| 9 | Responsible Science Challenge (Feature D) | Interactive Quiz | ~20–25s |
| 10 | Final Message & Replay (Feature E) | Celebration + Reset | ~15–20s |
| **Total** | **Central Story: 85s** | **Full Visitor Session** | **~3 min 30 sec** |

---

## Scene Specifications

### Scene 1: Attract Screen
- **Composition:** Full lab backdrop; glowing electric-blue DNA helix in center-right; WATTSON (left) & B.I.T. (right) in idle loop; comic-book title banner top-left; pulsing yellow/orange **TAP TO START** button bottom-center.
- **Transition Out:** Electric-blue iris/zoom wipe (`400ms`) + energetic chime SFX.
- **Music:** `bgm_attract_loop` (upbeat, low-volume friendly synth-orchestral).

### Scene 2: Scientist Introduction (28s)
- **Composition:** Medium-wide lab shot. WATTSON center-left; B.I.T. hovering center-right; central Holo-DNA Sequencer behind them.
- **Key Beats:**
  - `0:00–0:07`: WATTSON greets visitors (`celebrate_wave`), B.I.T. hovers in (`hover_idle`).
  - `0:07–0:14`: B.I.T. addresses visitor (`address_visitor`), side-eyes WATTSON (`skeptical_stare`).
  - `0:14–0:22`: Holo-DNA zooms forward showing glowing base-pair rungs (`excited_explain`).
  - `0:22–0:28`: WATTSON pulls down goggles (`goggles_experiment`); camera pushes in slightly.
- **SFX:** `sfx_holo_hum`, `sfx_goggles_snap`.
- **Transition Out:** Quick comic slide-left (`350ms`) to the Super-Synthesizer console.

### Scene 3: Human & Bird DNA Experiment (30s)
- **Composition:** Super-Synthesizer glass chamber center; WATTSON at orange launch button (left); B.I.T. hovering with warning beacon (right).
- **Key Beats:**
  - `0:00–0:07`: B.I.T. warns WATTSON; yellow warning light flashes.
  - `0:07–0:14`: WATTSON slams big orange button; two glowing flasks (blue/yellow) pour into chamber.
  - `0:14–0:23`: Chamber shakes, comic *POP!*, harmless confetti + soap bubbles + paper airplane land on WATTSON (`confetti_shock`); B.I.T. does `facepalm_bot`.
  - `0:23–0:30`: B.I.T. delivers signature line to camera (`address_visitor`).
- **SFX:** `sfx_button_slam`, `sfx_machine_whir`, `sfx_confetti_pop`, `sfx_sad_trombone_tiny`.
- **Transition Out:** B.I.T. projects holographic quiz overlay (`300ms` fade-in).

### Scene 4: Visitor Prediction Question (Feature A)
- **Composition:** Dimmed lab background; comic-book quiz card centered with 3 large touch buttons (`min-height: 110px`), question header, and B.I.T. floating top-right.
- **Interaction:** Visitor taps 1 of 3 options -> immediate visual highlight (green/electric-blue for correct, friendly amber for misconception) + VO feedback + **CONTINUE** button.
- **Transition Out:** Wipe right (`350ms`) to clean DNA lab.

### Scene 5: Scientific Explanation (27s)
- **Composition:** Clean lab; B.I.T. sweeps away confetti with `scan_beam`; central Holo-DNA expands into a 4-node network diagram (Bones, Muscles, Feathers, Nerves/Brain).
- **Key Beats:**
  - `0:00–0:09`: B.I.T. debunks "soup recipe" DNA myth.
  - `0:09–0:19`: WATTSON points to multi-gene network (`thoughtful_teach`).
  - `0:19–0:27`: B.I.T. summarises complex traits & species evolution (`happy_sparkle`).
- **SFX:** `sfx_scan_sweep`, `sfx_node_chime`.
- **Transition Out:** Cross-dissolve (`400ms`) to Animal Bio-Scanner Wall.

### Scene 6: Animal Superpower Gallery (Feature B)
- **Composition:** 5 large comic-book animal cards arranged in a balanced 3+2 or 5-column horizontal grid (Eagle, Cheetah, Dolphin, Gecko, Bat), plus a **CONTINUE** button once at least 1 animal is explored (or always available with clear label).
- **Detail View:** Tapping an animal expands its card into a split view: animated animal illustration (left), scientific explanation + WATTSON/B.I.T. reaction (right), **BACK TO GALLERY** and **CONTINUE** buttons (bottom).
- **SFX:** `sfx_card_select`, `sfx_back_whoosh`, per-animal subtle ambient cue.

### Scene 7: Human Intelligence Discovery
- **Composition:** Holo-stage transforms into human innovation icons (microscope, telescope, airplane, teamwork). Core educational message banner displayed cleanly.
- **Interaction:** Plays VO + caption (~18s), then highlights **CONTINUE** button (also tappable anytime after initial beat).

### Scene 8: Vaccine & Medical Research Explanation
- **Composition:** Clean medical-science corner of the lab: microscope, virus blueprint hologram, and friendly shield-shaped immune cells learning the blueprint.
- **Interaction:** Plays VO + caption (~22s) explaining genetic blueprints in vaccines without conflating with hybrids; **CONTINUE** button advances to Scene 9.

### Scene 9: Responsible Science Challenge (Feature D)
- **Composition:** "Ethics Console" purple-and-yellow quiz card with 3 large touch options.
- **Interaction:** Visitor selects an answer -> immediate feedback VO + explanation of safety, evidence, unintended consequences, and ethical oversight -> **SEE FINAL MESSAGE** button.

### Scene 10: Final Message & Replay (Feature E)
- **Composition:** Full celebratory lab; golden & electric-blue confetti shower; bold centre banner: **"THE GREATEST SUPERPOWER IS KNOWLEDGE. USE IT WISELY."**
- **Audio:** `bgm_finale_triumph`, `sfx_confetti_pop`, final funny exchange between WATTSON & B.I.T.
- **Controls:** Large **PLAY AGAIN** button resets all session state and returns to Scene 1/2.
