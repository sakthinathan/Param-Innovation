# Updated Cinematic Flow & Automatic Progression Rules
**Project:** DNA LAB – The Superhuman Experiment (Cinematic Redesign)

## 1. Seamless Continuous Flow (Zero `CONTINUE` Buttons)

```mermaid
flowchart LR
    S1["1. Attract Video Loop"] -->|Tap Anywhere / Start| S2["2. Lab Intro Video + VO (Auto)"]
    S2 -->|Auto on VO/Video End| S3["3. DNA Synthesizer Experiment (5-10s Video)"]
    S3 -->|Question Emerges on Lab Glass| S4["4. Prediction Overlay (In-Scene)"]
    S4 -->|Tap Option -> Reaction + Feedback -> Auto| S5["5. Multi-Gene Explanation Video (Auto)"]
    S5 -->|Lab Transformation| S6["6. Holographic Animal Gallery"]
    S6 -->|Tap Animal -> Anim + VO + Auto-Return| S6
    S6 -->|All Explored or Gallery Timer| S7["7. Human Intelligence Video (Auto)"]
    S7 -->|Auto| S8["8. Vaccine Medical Lab Video (Auto)"]
    S8 -->|Warning Emerges| S9["9. Responsible Science Hologram"]
    S9 -->|Tap Option -> Reaction + Discussion -> Auto| S10["10. Final Celebration + Humorous Ending"]
    S10 -->|Play Again / 20s Auto-Reset| S1
```

## 2. Automatic Progression Rules

| Scene | Progression Trigger | Manual Button? |
|---|---|---|
| 1. Attract | Visitor taps anywhere / **TAP TO START** (also unlocks Android WebView audio) | Yes (`TAP TO START`) |
| 2. Scientist Intro | Auto-advances `500 ms` after video + VO sequence finishes | **None** |
| 3. DNA Experiment | Auto-transitions to Question Emergence on Lab Glass when 5–10s experiment beat ends | **None** |
| 4. Prediction Question | Pauses for visitor tap; after tap -> plays character reaction + explanation -> auto-advances `600 ms` after VO ends | **None** (only 3 answer cards) |
| 5. DNA Explanation | Auto-advances `500 ms` after multi-system video + VO finishes | **None** |
| 6. Animal Gallery | Tapping an animal plays its animation + narration + reaction, then auto-returns to gallery. Gallery auto-advances to Scene 7 once **all 5 animals** are explored OR after a **35 s** idle-in-gallery window (reset on each animal tap). | **None** |
| 7. Human Intelligence | Auto-advances `500 ms` after video + VO finishes | **None** |
| 8. Vaccine Research | Auto-advances `500 ms` after medical lab video + VO finishes | **None** |
| 9. Responsible Science | Pauses for visitor tap; after tap -> plays reaction + ethics discussion -> auto-advances `600 ms` after VO ends | **None** (only 3 answer cards) |
| 10. Final Scene | Plays celebration + humorous ending -> displays **PLAY AGAIN** and auto-resets to Scene 1 after `20 s` | Yes (`PLAY AGAIN`) |

## 3. Unanswered Question & Inactivity Fallback
- While waiting on Scene 4 or Scene 9, WATTSON and B.I.T. remain animated in idle loops and a subtle holographic pulse invites interaction.
- If no tap occurs for **45 s**, a non-blocking prompt (*"Tap an answer to continue the experiment!"*) appears with a **15 s** countdown; at **60 s**, the session resets cleanly to Scene 1.
