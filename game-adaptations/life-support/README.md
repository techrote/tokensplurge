# Life Support — Rescue 038 campaign checkpoint

Bounded static HTML adaptation of the public source at `techrote/tokensplurge`, path `salvage/038-life-support.html`, based on commit `d7517dc9c84d32c85428fe9568a53c6fb9f38da8`, original blob `798d9fbba070c0e92db6b0437eb20bd4ffdf2f6b`.

Open `index.html` directly in a modern browser. No server, network requests, installs, dependencies, or game API calls. This extends the existing repaired prototype: same initial tutorial layout, dead outer edges, fixed **16×12 grid**, Conway **B3/S23**, 250ms generations, 3×3 Cull and 2×2 Seed. The former single 65-second rescue is now a three-board campaign with 16/10/10-second goals.

## Campaign and rules

| Board | Puzzle | Safe population | Continuous hold | Oxygen |
|---|---|---|---|---|
| 1. Drift rescue | Original cull-then-seed tutorial; catch the moving drift | 10–15 | 16s | 2 |
| 2. Room to breathe | One seed: separated bay versus overcrowded bay | exactly 12 | 10s | 1 |
| 3. Shared airlock | Cull then seed at the same center; reversing order erases the repair | exactly 12 | 10s | 2 |

Every board begins in **planning mode**. Preview freely, then Start. Each valid intervention costs one oxygen, including an empty/redundant Cull. Seed is legal only at an amber anchor; an invalid seed costs nothing. Oxygen never regenerates. The displayed budget is the maximum number of actions, not a reserve required at victory.

Population is sampled every four generations (one simulated second). Safe samples advance stability; an unsafe sample resets stability to zero. Six consecutive unsafe samples lose. Goals are now **continuous**, rather than the prototype's cumulative stable time. The HUD shows population, oxygen, stable goal, unsafe countdown, generation, selected coordinates, footprint and immediate affected-cell count. Preview predicts the immediate intervention, not future Life generations.

Pause freezes generations, both goal counters, partial-tick remainder, oxygen and interventions. Selection/tool changes still work. Hidden tabs and window blur pause automatically; returning requires explicit Resume. A frame gap over 1000ms (or a backwards clock) pauses without catch-up. Resize is presentation-only. Restart resets the current board into planning; Next unlocks only on a win. The final win offers Replay Campaign. No persistence.

## Controls

- **Arrows / WASD:** move the white cursor and focus its grid cell.
- **Z / X:** select Seed / Cull and focus the grid.
- **Space on grid/body:** apply once; held-key repeats are ignored. On a focused control, Space/Enter retains that button's native activation.
- **P:** Start / Pause / Resume and focus the grid. **R:** restart current board. **N:** next board from a win panel.
- **Touch/mouse:** select tool, tap a cell to **preview only**, then press **Apply**. There is deliberately no oxygen spend on a cell tap. Four direction buttons give precise cursor movement on small screens. Start, pause, restart, next and campaign replay all have buttons.
- **Tab / Shift+Tab / Enter:** standard button navigation; the grid has one tab stop. End panels focus their primary action and trap Tab; the background is inert.

Seed previews show mint `+` outlines; Cull shows pink `×` outlines. Invalid seeds have amber hatching and disabled Apply. Amber dashed rings identify each bay's top-left anchor. Numerical coordinates and impact text supplement color. Cell DOM nodes persist through generations and resize to preserve focus. Portrait uses a stacked layout; landscape at widths ≥640px uses two columns. Short screens can scroll rather than clipping controls. The board stays 16×12 in either orientation.

## Exact winning routes

All coordinates below are **1-based column/row**, counted from the top-left. Each route begins on a fresh board. For the canonical replay, actions happen in listed order at simulated time 0, before the first generation. This is a reproducible simulation schedule, not a claim that human inputs take zero wall-clock time. Start planning does not advance time.

1. **Drift rescue:** cursor starts **C8 R6**, Cull selected. Start, promptly Apply Cull. Select Seed, move to **C5 R10**, Apply. Keyboard: `P`, `X`, `Space`, `Z`, Left ×3, Down ×4, `Space`. For breathing room, pause after the cull, aim while paused, then Resume and Apply. Canonical result: three stable blocks, population 12, oxygen 0, win at generation 64 / **16s**. A second replay culls at **0.5s**, seeds at **2.5s**, and wins at **18s**, population 12. Delaying the first cull too far can miss the drifting pattern; the supplied envelope is not a forever-safe location.
2. **Room to breathe:** choose Seed at the separated bay **C8 R8**, then Start and Apply. Keyboard from initial C5 R2: `Z`, Right ×3, Down ×6, `P`, `Space`. Three stable blocks, population 12, oxygen 0, win at generation 40 / **10s**. The crowded **C5 R2** bay is a real trap: seed it and the upper habitat dies, leaving population 4 and a loss at **6s**.
3. **Shared airlock:** cursor begins **C8 R6**. Start, Apply Cull; select Seed, Apply at **the same C8 R6**. Keyboard: `P`, `X`, `Space`, `Z`, `Space`. Three stable blocks, population 12, oxygen 0, win at generation 40 / **10s**. The Cull envelope catches either phase of the blinker. **Seed then Cull at that same location** leaves population 8, oxygen 0, and loses at **6s**. Unlike the tutorial's separated actions, order is essential here.

After each win use Next / `N`; each next board waits in planning. Retry / `R` stays on the current board. Use Replay Campaign on the final panel to return to board 1.

## Deterministic verification

Run from this folder with the already installed Node runtime:

```powershell
node replay.js
node --check game.js
node --check app.js
```

`replay.js` requires the **actual `game.js` used by the page**; there is no duplicate simulation. It also executes the actual `game.js` and `app.js` in Node VM contexts with a minimal DOM/event fixture, driving key and click handlers through the game engine. No packages or server are needed. Reviewed independently with Node v24.21.0: 168 passing assertions.

Canonical outcomes asserted by replay:

| Board | Route (actions at t=0) | Result | Simulated seconds / gen | Final population | O₂ |
|---|---|---|---|---|---|
| 1 | Cull C8 R6 → Seed C5 R10 | WIN | 16 / 64 | 12 | 0 |
| 1 | Start, no actions | LOSS | 9 / 36 | 9 | 2 |
| 1 | Wrong Cull C3 R3 → Seed C5 R10 | LOSS | 15 / 60 | 0 | 0 |
| 2 | Seed C8 R8 | WIN | 10 / 40 | 12 | 0 |
| 2 | Start, no actions | LOSS | 6 / 24 | 8 | 1 |
| 2 | Wrong Seed C5 R2 | LOSS | 6 / 24 | 4 | 0 |
| 3 | Cull C8 R6 → Seed C8 R6 | WIN | 10 / 40 | 12 | 0 |
| 3 | Start, no actions | LOSS | 6 / 24 | 11 | 2 |
| 3 | Wrong Seed C8 R6 → Cull C8 R6 | LOSS | 6 / 24 | 8 | 0 |

The tutorial's idle loss is caused by the drifting pattern interacting with the lower habitat, not simply exiting the edge as the older README inferred. These values come from executing the rules, not a visual guess.

Replay additionally asserts:
- Every board's planning/pause/hidden state blocks time and actions; partial ticks survive pause; return does not auto-resume; long gaps do not fast-forward.
- Every board's resize preserves complete simulation state, invalid seeds are free, cursor/edge footprints stay in bounds, restart restores fresh state, and advance is win-gated.
- Terminal states cannot overrun or accept actions; oxygen exhaustion cannot mutate the board; unsafe time resets continuous stability.
- Known blinker rotation, repair in both phases, and equal outcomes with 50ms versus 250ms frame partitions.
- Actual UI keyboard versus click routes, tap-to-preview without spending, four-cell seed footprint, cell identity across resize, end-panel focus/inert state, advance, restart, paused Apply and visibility wiring.

## Browser playtest

Run `node browser-qa.cjs index.html` from this directory on Windows with Chrome installed at its standard Program Files location. The test opens an isolated temporary headless profile and blocks page network requests. It dispatches native keyboard and emulated touch events; a controlled 250 ms clock makes routes reproducible without waiting wall-clock seconds.

Verified on Chrome 159: at 1280 × 800 (keyboard), 390 × 844 and 667 × 375 (emulated touch), all three intended wins and all three idle losses, retry, next and campaign replay, pause and rotation without state change. At 320 × 568, verified touch Start and Apply with no horizontal overflow. No page exceptions or HTTP requests. The Node replay separately covers wrong-action losses and fixed-grid/timing controls. Physical touch, notch handling and screen-reader announcements remain unverified.
