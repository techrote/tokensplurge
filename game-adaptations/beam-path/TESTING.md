# Tested checkpoint — Beam Path #50

Baseline: clean `7a2669d`. Changes and test files are confined to this game folder. No installs, server, external requests, game APIs, shared-file edits or Git writes are needed.

## Reproduce

From this folder, using installed Node and Chrome:

```text
node tests/check.cjs
node tests/browser.cjs
git diff --check
```

`check.cjs` reads the exact baseline with `git show` and executes both versions in the same mocked DOM/canvas/rAF environment. `browser.cjs` launches installed Chrome through a debugging **pipe**, opens the game via `file://`, and blocks HTTP(S)/WebSocket page requests. Override `CHROME_PATH` for a different installed Chrome path. Its profile and PNG artifacts stay in the locally ignored `tests/.chrome-profile/` and `tests/artifacts/` directories.

## Verified

- **Idle:** at 667×375, 120 supplied idle callbacks produce baseline **120 board draws / 11,400 fillRects**, versus **0 / 0** after. No board rAF remains queued. Real Chrome also runs 120 idle rAF callbacks per scenario with zero board draws/fillRects while the cosmetic clock runs.
- **Puzzles:** exhaustive orientation enumeration retains all solutions (counts 1/4/1), initial unsolved states, golden solutions, loop detection and restart/load checks. Minimum flips **2/3/5**. Playthrough mirror indices (zero-based): `[0,1]`, `[0,1,2]`, `[0,1,2,3,6]`. Board two's other two mirrors keep their starting faces on the three-flip route.
- **Six scenarios:** 950×700 desktop, 390×640 portrait, 667×375 landscape; each with reduced motion initially on and off. All three boards completed at their minima, using native Chrome keyboard input on desktop and emulated touch on both mobile shapes. DPR 1.5 exports decoded at 1425×1050, 585×960 and 1001×563. Orientation-size swaps also tested at DPR 1.
- **Controls:** selection, rotation, disabled early Next, advance, current-board restart, replay, touch Undo, Z/Ctrl+Z, Backspace (mock), undo of winning turns and return to completion. History resets on restart/replay/advance; inspection preserves existing history/state. Mock checks repeated keydown, irrelevant keys and pointer hover do not repaint.
- **Pause:** blocks mirror/selection/restart/replay/undo and shell Reseed; persists through both preference changes and hide/show. Reduced motion starts playable and never changes deliberate pause state. Escape repeat cannot repeatedly toggle pause.
- **Rendering/lifecycle:** input invalidations coalesce; resize redraws and preserves faces/turns. Hide cancels the pending frame and cosmetic interval; show redraws even while paused. Cosmetic toast expiry produces zero board draws. Visibility is covered by mocked hidden state and synthetic browser visibility events (see gap below).
- **PNG:** native `toBlob('image/png')`, PNG signature, decoded dimensions and filename checked. Export immediately after a winning-turn undo flushes pending state. Blob bytes saved as artifacts; download anchor activation is intercepted by the test.
- **Visuals:** inspected desktop completion, portrait initial and landscape initial screenshots. Existing grid, beam, mirrors, receiver colors, scanlines and completion banner retained. DOM Undo stays within the viewport, and footer/button bounds are asserted. Layouts/target sets/solution data are unchanged.
- Chrome **159.0.8154.59** on Windows: no page exceptions or HTTP(S) requests in the successful browser run. `git diff --check` passes.

## Gaps / limits

- No physical touchscreen, Safari, Firefox or OS-level download-dialog verification. PNG encoding/decoding and download metadata are tested, rather than an actual user download destination.
- Real background-tab/minimize recovery is not claimed. Headless lifecycle freezing did not reliably resume animation callbacks and that experimental run timed out; the reproducible suite instead exercises the visibility handler with synthetic events plus the deterministic mock. Ordinary resize, preference changes and inputs use native browser/CDP events.
- Screenshots were visually inspected, not compared pixel-for-pixel. Toasts are now DOM cosmetics and are composited separately for PNG export; they retain position/text/fade timing, with steady opacity under reduced motion. The inherited portrait source-label clipping and dense short-landscape canvas labels were not redesigned.
- No power/battery or wall-clock performance claim: instrumentation measures board drawing work, not browser compositor work. The intentionally separate cosmetic DOM timer still runs at 10 Hz while visible and unpaused.
