# Beam Path

Open `index.html` directly in a browser. No server, installation, or Internet connection is needed.

Steer the cyan beam through every yellow receiver. Point or tap to flip a mirror; on keyboard, select with the arrows and flip with Space or Enter. Clear three boards to finish the run. **Restart** resets the current board; **Replay** returns to board one. Use **Next** after clearing a board. **Undo ↶**, Z, Ctrl/Cmd+Z or Backspace reverses the last turn, including a winning turn; history ends at restart/replay/advance. **Pause** (also Escape) disables board controls until deliberately resumed. Reduced motion only removes cosmetic toast fading; it never pauses gameplay.

## What changed

The S046 original generates boards and cycles a grid cell through two mirror faces and empty. This adaptation keeps fixed two-face mirrors, makes the beam path and receiver state explicit, and provides a finite three-puzzle run with manual progression and touch controls. Boards start unsolved; all have a verified intended solution. The second also permits orientations on mirrors downstream of the last required receiver.

## Source and verification

- Original: `salvage/046-beam-path.html`, commit `d7517dc9c84d32c85428fe9568a53c6fb9f38da8`, Git blob `d780b0d94f498f8dea87ceb91acc63160d488c11`. Only the adaptation was edited.
- `kit.js` began as a local copy of `salvage/kit.js`, Git blob `7dc66be6dab54eeb13c6d79d6bf68af7d6f9140b`. It is now adapted locally for event-driven board rendering; the shared original is untouched.
- In the browser console, `BeamPathTest.verify()` checks each starting and intended state, enumerates valid solutions, and checks cycle detection and board reset. All five summary booleans should be true.
- Offline Chrome on Windows: original boots; adaptation completed all three boards by keyboard at 950x700 and by emulated touch at 390x640 and 667x375. Tested current-board restart, disabled early Next, pause plus R on board two, advance, replay, and resizing. No page exceptions or outbound page requests during the corrected run.
- Touch was emulated, not tested on physical hardware. No other browsers or difficulty/duration claims are implied.

## Event-driven checkpoint (baseline `7a2669d`)

Board painting is coalesced into one requested frame after state/input changes, with explicit redraw on resize/show. There is no idle board animation loop. A separate 100 ms cosmetic timer updates the DOM clock/toasts and stops while paused or hidden. PNG collection flushes any pending board change, then composites the current toasts without repainting the board for cosmetic updates.

At 667×375, the same dependency-free mock reproduces **120 idle callbacks: 120 board draws / 11,400 fillRects before; 0 / 0 after**. The three original boards and solutions are unchanged; minimum winning turns are **2 / 3 / 5** (board two does not require its four-flip golden route).

See [TESTING.md](TESTING.md) for reproducible commands, verified coverage and gaps.
