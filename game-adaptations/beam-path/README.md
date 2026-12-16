# Beam Path

Open `index.html` directly in a browser. No server, installation, or Internet connection is needed.

Steer the cyan beam through every yellow receiver. Point or tap to flip a mirror; on keyboard, select with the arrows and flip with Space or Enter. Clear three boards to finish the run. **Restart** resets the current board; **Replay** returns to board one. Use **Next** after clearing a board. The inherited shell's Pause disables board controls until resumed.

## What changed

The S046 original generates boards and cycles a grid cell through two mirror faces and empty. This adaptation keeps fixed two-face mirrors, makes the beam path and receiver state explicit, and provides a finite three-puzzle run with manual progression and touch controls. Boards start unsolved; all have a verified intended solution. The second also permits orientations on mirrors downstream of the last required receiver.

## Source and verification

- Original: `salvage/046-beam-path.html`, commit `d7517dc9c84d32c85428fe9568a53c6fb9f38da8`, Git blob `d780b0d94f498f8dea87ceb91acc63160d488c11`. Only the adaptation was edited.
- `kit.js` is a byte-for-byte local copy of `salvage/kit.js`, Git blob `7dc66be6dab54eeb13c6d79d6bf68af7d6f9140b`.
- In the browser console, `BeamPathTest.verify()` checks each starting and intended state, enumerates valid solutions, and checks cycle detection and board reset. All five summary booleans should be true.
- Offline Chrome on Windows: original boots; adaptation completed all three boards by keyboard at 950x700 and by emulated touch at 390x640 and 667x375. Tested current-board restart, disabled early Next, pause plus R on board two, advance, replay, and resizing. No page exceptions or outbound page requests during the corrected run.
- Touch was emulated, not tested on physical hardware. No other browsers or difficulty/duration claims are implied.
