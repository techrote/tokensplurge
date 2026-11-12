# ENERGYRIDER — Development Overview

ENERGYRIDER is a web game adapted from the SALVAGE artwork S007 *Liquid Retention*. It blends a side-scrolling shooter with Line Rider-style riding on a liquid surface.

Play it by opening `index.html` in a browser. It mounts on the shared SALVAGE shell at `../../salvage/kit.js`, so the shell's pause, reseed and PNG collect controls work as they do for the artwork.

## Origin: the SALVAGE series

Before the game, the work was an animated art series in `salvage/`:

- **S001–S135** are standalone or shell-mounted pieces. Each has a mouse-reactive layer and a keyboard "game layer", and a clear rule for what the viewer is trying to do.
- **`salvage/kit.js`** is the shared shell. It provides the canvas, the `K` helpers (`rand`, `hash`, `noise`, `clamp`, `lerp`, `pointer`, `keys`, `note`), pause, reseed and collect controls, and visit counting in `localStorage`.
- **`salvage/index.html`** lists the works, with a filter, a random button and `#NNN` deep links. **`salvage/README.md`** documents the series and how to add a work.
- Two phases of development were reviewed: the first pass built the series and fixed rendering and input bugs (for example, the S010 unbound `this`, the S100 apostrophe that broke the script, and the S091 ring arcs). The second pass added S128–S135 and smoke-tested each one in the browser.

S007 was chosen as the first game because its mechanics were already there: a tilted tank, a damped wave solver, a retention bracket and a drifting memory.

## ENERGYRIDER design

**Core loop.** You ride a liquid surface that is always rippling, with occasional swells that throw up crests. You collect five memories floating above it, stomp or shoot drones, and reach the gate at the far end. The gate only opens once every memory is retained. Each tank is longer and has more drones than the last.

**Controls**

| Input | Effect |
|---|---|
| A / D | On the ground, run. In the air, turn the body and keep your momentum. |
| W or Space | Jump off the surface along its normal. Hold to thrust along the body's up axis. Thrust ramps up along a power curve. |
| Shift | Glide: halves gravity and run speed while held. |
| F | Fire toward the mouse pointer. Holding fire overheats after a burst of shots. |
| S (in the air) | Triples gravity while held. |
| Keys tab | Rebind every action in the options panel. Two slots per action. |
| F | Fire. |
| ← / → (also ↑ / ↓), Q / E | Tilt gravity. |
| 1 / 2 / 3 | Read a stored tilt preset. |
| Shift + 1 / 2 / 3 | Store the current tilt in that preset, within the preset limits below. |
| Pointer drag | Grab a point on the liquid surface and pull it. |

**Presets.** Preset 2 is limited to ±20° of vertical. Preset 1 always sits at least 10° left of 2, and preset 3 at least 10° right of 2. Defaults are −25°, 0°, +25°. Storing a value outside these limits clamps it, and the outer presets move if 2 moves.

**Fuel rules.** Fuel is five bars, 2.4 s of thrust each, so 12 s in total. Thrust and fuel burn follow the key while held. Fuel refills at 1.8 bars per second only while you are in contact with the liquid. A stomp adds one bar; if you are under one bar, it sets fuel to two.

**Movement rules.** Takeoff is an impulse of 260 along the surface normal. On the ground the body turns to the surface normal. In the air, A and D set a turn rate and the body keeps the angle it reaches, capped at 60°. Thrust pushes along the body's up axis, so the way you are turned is the way you fly. Horizontal momentum is never changed by A or D in the air, so gravity and thrust are the only things that bend your path, as in a lunar lander. Speed is capped, not steered. You only stick while the surface is pushing back.

**Liquid rules.** The lowest surface sits at 95% of the screen height. The average level is 66%. Ripples arrive in small grouped bursts. Swells only start off screen. A drone crash presses the liquid down with the crash impact. An enemy shot that lands makes a smaller splash.

**Stomp rule.** Landing on a drone from above stomps it. It loses control, spinning and arcing away from you, then crashes into the liquid and presses it down. You bounce up after the stomp and gain fuel.

**Drone rule.** A drone that is due to fire waits, armed, until you come within range. Its orange ring shows the shot charging. The ring disappears when the shot is fired.

**Gravity rules.** Tilt changes the direction of gravity. The player feels gravity at half the room's tilt, in the air and on the ground. The liquid's level tilts toward the low side of the room, and waves slosh around that level. The actual tilt random-walks within ±10% of the set tilt, so the physics never quite matches the gauge.

**HUD.** Fuel (five bars) and HP are drawn under the player, so they follow you.

**Options.** The Options button sits beside Pause and Reseed. The panel has tabs for Movement, Thrust, Fire, Health & drones, Liquid, Waves, Tilt, Look and Keys. Every number can be typed in or dragged. Changes apply at once and are saved in this browser. Copy tab, Copy all, Paste and Apply text move settings as readable JSON, so setting sets can be shared and edited. Defaults restores the current tab.

**Fire and heat.** Shots aim at the pointer and recoil the player. Each shot adds one unit of heat. Heat drains one unit every 0.5 s. Five shots in a burst overheat the gun for 6 s. Below the low-health threshold, overheat is off and holding fire keeps shooting.

**Health.** Five hearts. At one heart, a smoke trail shows, movement and thrust are multiplied by -0.5 (reversed), and fire never overheats. Drones that crash can drop a healing pickup that floats on the liquid.

**Look.** Speed streaks run along the gravity direction. Weather particles form a short band above the waves and move almost with the world (parallax 0.97), so horizontal speed is easy to judge. The gravity dial and objective sit under the health bar.

## Verification

- **Syntax:** the inline script parses with `new Function`.
- **Playtesting:** the owner plays each build in a browser and gives feedback by eye. Feel and balance are judged that way.
- **Headless behaviour test:** 44 checks drive the game's hooks directly with stubbed DOM and canvas. They cover resting on the surface, running, jetpack sections, fuel regen rules, S, Ctrl and Ctrl+S gravity multipliers, tilt keys and presets (including the preset limits), takeoff impulse, stomping and sinking, pointer drag, ripples and gravity pooling, memory pickup, gate clear, death and retry, and a two-minute random-input stress run that checks state stays finite.
- **Not yet verified:** rendering and feel in a real browser. The Browser pane could not reach the local server during development, so the look of the surface, drones and HUD and the balance of jetpack and gravity are untested by eye.

## Known limits and next steps

- **Balance:** every tunable is in the Options menu, so tuning is by feel. The defaults are first guesses.
- **Browser check:** open the game in a real browser and play one full tank.
- **Ctrl+W:** the browser may intercept it while Ctrl is held.
- **Scoring:** the score is memories (500 each), drones (200 each) and a gate bonus (1000 × stage). There is no high score store yet.
- **Series:** S128–S135 are not yet listed in `salvage/index.html`.
