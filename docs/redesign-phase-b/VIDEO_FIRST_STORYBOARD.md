# Video-First Storyboard & Character Animation Requirements
**Target Format:** `1920 × 1080`, Landscape, H.264 `.mp4`, Offline Local Assets

---

## 1. Scene-by-Scene Video-First Sequence

### Scene 1: Attract Loop (`vid_s1_attract.mp4`, ~10s seamless loop)
- **Visual:** Camera slowly orbits the futuristic purple/navy DNA Lab; electric-blue DNA helix rotates; WATTSON adjusts goggles; B.I.T. scans the helix.
- **Overlay:** Floating comic title + tagline + pulsing **TAP TO START**.

### Scene 2: Scientist Intro (`vid_s2_intro.mp4`, ~22s)
- **A. Cinematic Animation + B. Dialogue:** WATTSON welcomes visitors (`celebrate_wave`), B.I.T. hovers in (`skeptical_stare`), Holo-DNA zooms in to show base pairs, WATTSON pulls goggles down (`goggles_experiment`).
- **G. Auto-Continue:** Advances smoothly into Scene 3.

### Scene 3 -> 4: Human & Bird DNA Experiment -> Lab Glass Question (`vid_s3_experiment.mp4`, ~8–10s pre-question)
- **A. Cinematic Animation:** WATTSON slams the orange Super-Synthesizer button; human & bird DNA holograms swirl; rotating strands glow; lab lights flash; machine shakes -> harmless confetti & paper airplane pop!
- **B. Dialogue:** B.I.T. warns against "kitchen blender" genetics and delivers signature line.
- **C. Question Emergence:** Transparent **Laboratory Glass** slides/projects beside WATTSON with `"Can human and bird DNA create a flying human?"` + 3 holographic answer cards.
- **D. Interaction -> E. Animated Feedback -> F. Explanation -> G. Auto-Continue:** Visitor taps an option -> WATTSON/B.I.T. react -> brief animated visual showing DNA is not a soup recipe -> auto-advances to Scene 5.

### Scene 5: DNA Explanation (`vid_s5_explanation.mp4`, ~24s)
- **Visual:** Cinematic zoom through genes -> interconnected biological systems (hollow bones, chest muscles, feathers, lungs, brain/nerves) showing the complexity of flight visually.
- **Auto-Continue:** Lab transforms into holographic specimen projection stage (Scene 6).

### Scene 6: Animal Superpower Gallery (`vid_s6_transform.mp4` + 5 specimen clips)
- **Visual:** Lab console projects 5 floating holographic animal specimens (Eagle, Cheetah, Dolphin, Gecko, Bat) around the room.
- **Interaction:** Tapping any specimen plays its mini-animation (`vid_s6_<animal>.mp4`), scientific narration, WATTSON's reaction, and a concise 1-line caption, then auto-returns to the specimen ring.
- **Auto-Continue:** Transitions automatically to Scene 7 when all 5 are explored or after the exploration window.

### Scene 7: Human Intelligence (`vid_s7_intelligence.mp4`, ~18s)
- **Visual:** Seamless morph from animal adaptations (eagle eye -> telescope/microscope, dolphin sonar -> radar, bird wing -> aircraft) to human collaboration & innovation.
- **Auto-Continue:** Transitions smoothly into the Medical Lab wing (Scene 8).

### Scene 8: Vaccine & Medical Research (`vid_s8_vaccine.mp4`, ~22s)
- **Visual:** Clean medical lab sequence: microscope -> virus blueprint -> safe practice instruction -> shield-shaped immune cells training. Clearly contrasts medical vaccine training with fictional hybrid creation.
- **Auto-Continue:** Holographic warning emerges (Scene 9).

### Scene 9: Responsible Science (`vid_s9_ethics.mp4` + Lab Warning Hologram)
- **C. Question Emergence:** Lab console projects a glowing purple/yellow holographic warning: `"Should scientists create anything they have the technology to create?"`
- **D. Interaction -> E/F. Feedback & Discussion -> G. Auto-Continue:** Visitor taps an answer -> WATTSON & B.I.T. react and discuss safety, research evidence, unintended consequences, and ethical responsibility -> auto-advances to Scene 10.

### Scene 10: Final Celebration (`vid_s10_final.mp4`, ~16s)
- **Visual:** Confetti shower, bold banner **"THE GREATEST SUPERPOWER IS KNOWLEDGE. USE IT WISELY."**, WATTSON's toast-buttering rocket gag & B.I.T.'s fire extinguisher line, followed by **PLAY AGAIN**.

---

## 2. Character Animation Requirements
- **Idle Alive State:** During every interactive pause (Scenes 4, 6, 9), WATTSON and B.I.T. must remain visible and animated (`idle_confident` / `hover_idle`)—never frozen.
- **Reaction States:** Distinct `happy_sparkle` / `celebrate_wave` for correct answers and `skeptical_stare` / `thoughtful_teach` for misconceptions.
