# Interaction Flow, Transitions & State Diagrams
**Project:** DNA LAB – The Superhuman Experiment

---

## 1. End-to-End Experience Flow

```mermaid
flowchart LR
    S1["1. Attract Screen"] -->|Tap Anywhere / Start| S2["2. Scientist Intro (28s)"]
    S2 -->|Auto / Skip| S3["3. DNA Experiment (30s)"]
    S3 -->|Auto / Skip| S4["4. Prediction Quiz (Feature A)"]
    S4 -->|Answer + Continue| S5["5. Scientific Explanation (27s)"]
    S5 -->|Auto / Skip| S6["6. Animal Gallery (Feature B)"]
    S6 <-->|Tap Animal / Back| S6D["6b. Animal Detail"]
    S6 -->|Continue| S7["7. Human Intelligence"]
    S7 -->|Continue| S8["8. Vaccine Research (Feature C)"]
    S8 -->|Continue| S9["9. Responsible Science (Feature D)"]
    S9 -->|Answer + Continue| S10["10. Final Message & Replay (Feature E)"]
    S10 -->|Play Again / Auto-Reset| S1
```

---

## 2. Screen Transition Specification

| Transition | Animation | Duration | Audio Cue |
|---|---|---|---|
| Attract → Scene 2 | Electric-blue radial iris zoom | `400ms` ease-out | `sfx_tap_ui` + `sfx_holo_hum` |
| Story → Story (S2→S3) | Comic horizontal slide-left | `350ms` cubic-bezier | `sfx_back_whoosh` |
| Story → Quiz (S3→S4, S8→S9) | Backdrop dim + card scale-up (`0.92→1.0`) | `300ms` ease-out | `sfx_card_select` |
| Gallery Grid ↔ Animal Detail | Card expand / collapse fade | `280ms` ease-in-out | `sfx_card_select` / `sfx_back_whoosh` |
| Quiz → Final Message (S9→S10) | Golden/blue confetti burst + banner reveal | `450ms` | `sfx_confetti_pop` |
| Any → Attract (Reset / Timeout) | Smooth cross-fade to dark-navy then Attract | `500ms` | Stops all active VO/SFX |

---

## 3. Interactive State Diagrams

### 3.1 Quiz State Machine (Scenes 4 & 9)
```mermaid
stateDiagram-v2
    [*] --> PromptPlaying: Enter Quiz Scene
    PromptPlaying --> AwaitingInput: Prompt VO finishes (or user taps early)
    AwaitingInput --> FeedbackPlaying: User taps Option 1, 2, or 3
    FeedbackPlaying --> ReadyToContinue: Feedback VO finishes (Continue enabled immediately after 350ms debounce)
    ReadyToContinue --> [*]: User taps Continue
```

### 3.2 Inactivity & Session Reset State Machine
```mermaid
stateDiagram-v2
    [*] --> IdleAttract: App Boot / Reset
    IdleAttract --> ActiveSession: Visitor taps Start
    ActiveSession --> ActiveSession: Any touch event or active VO/animation playing (resets idle timer)
    ActiveSession --> InactivityWarning: 45s with no touch AND no active VO playback
    InactivityWarning --> ActiveSession: Visitor taps "I'm still here!" (or anywhere)
    InactivityWarning --> IdleAttract: 15s countdown expires (Total 60s idle) -> Reset all state
```

---

## 4. Inactivity, Replay & Session Reset Rules

1. **Inactivity Timer:**
   - Timer is **paused** while a story animation/VO is actively playing; it starts counting once a screen is waiting for visitor input.
   - At **45 seconds** of no touch input, a non-intrusive modal appears: *"Still exploring? Tap anywhere to continue."* with a `15s` countdown bar.
   - If no tap occurs within `15s` (total `60s`), the app cleanly resets to **Scene 1 (Attract Screen)**.
2. **Replay & Home Restart:**
   - Tapping **PLAY AGAIN** on Scene 10 or the **Home/Restart** icon in the Top Utility Bar (with a quick 1-tap confirmation on mid-session screens so visitors don't reset accidentally) stops all audio, clears quiz selections and visited-animal badges, and returns to Scene 1 (or restarts Scene 2 from Play Again).
3. **Zero PII:** No names, photos, scores, or analytics are stored across sessions.
