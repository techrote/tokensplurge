# Fourfold arcade · December 16
Five self-contained HTML playtests. Download an index.html and open it directly; no server, packages, browser storage, or network needed.

| Folder | Original seed | Controls |
|---|---|---|
| slingshot | salvage/039-slingshot.html | Drag away from the shot, release; R restarts |
| marble-maze | salvage/081-marble-maze.html | Arrows/WASD tilt; Space brakes |
| cut-the-cord | salvage/088-cut-the-cord.html | Space or playfield tap cuts; R restarts |
| light-cycles | salvage/074-light-cycles.html | Arrows/WASD or swipe; R restarts; eight selectable arenas |
| light-cycles-hex | Separate authored adaptation of the square build | Q/E or Left/Right turn 60 degrees, swipe chooses heading, R restarts, Space pauses; five selectable arenas |

The four original examples were copied from d7517dc9c84d32c85428fe9568a53c6fb9f38da8 into four isolated three-Terra efforts, then assembled and reviewed. Slingshot and Cut the Cord in this folder are identical to the previously delivered playable builds. Marble now forces hidden overlays off the layout and hit-test tree even when their normal display is grid. The square-grid and axial hex-grid implementations are independent. No other adaptations or original examples were edited.

## Verification
- Isolated Chromium: Slingshot drag, first win and Next; Marble actual Start (computed display none), first win and Next (overlay hidden again); Cord cut and R restart; square-cycle steering, collision and retry, plus all eight spawn configs and final-map steering/restart; Hex 60-degree Q/E, five-map selector, pause/resume, end and retry on the last map.
- Not a complete campaign playthrough or physical touch-device qualification.

## Flight pinball variants

- [Portrait v2](../flight-pinball-portrait/index.html): plunger, gravity, collision scoring and stronger W/Q/E ship controls.
- [Widebody](../flight-pinball-widebody/index.html): three 900×600 tables, two banks and bonus balls that never consume a ship life.

Both are exact standalone files delivered in chat. Earlier incomplete Flight drafts are not the playable pinball variants. Chrome and engine smoke covered controls and initial behaviors, not full campaign completion.
