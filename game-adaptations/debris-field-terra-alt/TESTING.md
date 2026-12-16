# Review checkpoint

Independent team-of-three adaptation of [S032 Debris Field](https://github.com/techrote/tokensplurge/blob/d7517dc9c84d32c85428fe9568a53c6fb9f38da8/salvage/032-debris-field.html), source blob `8f42472e3fde64161b75af2332976d0d59f65eb0`. Open `index.html` directly, then select Enter Sector and fire at the opening rock. The solo adaptation is independent and not included here.

## Verified
- Real offline Chrome 159 on Windows: start, fire once and see 350 points, retry and see zero at 1100×760 keyboard and 390×700 / 667×375 emulated touch. Native input events, a controlled fixed clock, no page exceptions or HTTP requests.
- Independent steering/leading inputs, without altering engine or state, cleared the three authored sectors in 558, 1048 and 1709 ticks; idle controls did not clear any over those same horizons. Always-on thrust yielded out-of-hull loss in all three.
- Node: engine tests, 41 deterministic mission checks, and integration source plus opening shot witness pass. `tests/browser.cjs` is a Node integration check, not a real browser test by itself.
- Not verified: full campaign in a real-time browser, physical touchscreen, or the solo/team preference. This is a comparison draft, not a release.