# Agentic guidance: small interactive projects

Reference for an agent building, tuning and documenting a small interactive project (game, simulation, animated piece) from a user's feedback. Project-agnostic.

## 1. Working loop

1. Restate the request in your own words and name the reading you chose. If a term has two meanings in the domain, say which one you used.
2. Fix bugs first (state shown wrongly), then rules, then feel (numbers), then new features.
3. Make the smallest change that covers the request. One concept per change.
4. Verify headlessly (see section 4).
5. Update the overview doc in the same change (section 5).
6. Report what is verified, what is not, and each choice you made.
7. Commit or push only when asked.

## 2. Reading feedback

- Classify each item: **bug** (something shows or behaves wrongly), **rule** (a mechanic changes), **feel** (a number is off), **scope** (a new feature).
- Work out the goal behind the request. "Sticks to the line" means "I want air time". Ask what the player should be able to do, not only what is wrong.
- Terms can mean different things. "Gravity" may mean its direction, not its strength. Pick the reading that fits the rest of the request, state it, and move on.
- If you misread, correct the model in one line and change the code. Do not defend the first reading.
- If a reading is uncertain and cheap to change, implement it, state it, and make it a named constant.

## 3. Design principles for feel

- **Displayed state equals simulated state.** A gauge, sprite or HUD that lags or freezes at a stale value is the first thing a user notices.
- **Direct input over latches.** A held input gives proportional control. Latches and timed auto-actions take control away.
- **Limited resources in discrete steps.** Sections read at a glance. Define exactly when the resource refills.
- **Consequences show up in the medium.** A hit should visibly change what it hits.
- **Spawn transient events off screen.** On-screen pops look artificial.
- **One rule for every actor.** Apply the same physics to everything, with a documented scale factor, not special cases.
- **Guard settings that can collapse together.** Keep presets distinct and ordered.
- **Ease toward targets.** Use short time constants instead of snapping.
- **Bounded randomness where perception matters.** A small, capped variance (for example ±10%) keeps the world imperfect without becoming unfair.
- **Collect tuning numbers in one block,** each with a comment on its effect.
- **First-guess numbers are wrong.** Plan a feel pass and say which numbers were guesses.

## 4. Verification

- Syntax-check every inline script (for example, parse it with `new Function`).
- Build a headless harness: stub the DOM, canvas and storage; expose the game's hooks; step with a fixed `dt`; assert each rule.
- Cover every rule the feedback touched, plus a random-input stress run asserting the state stays finite.
- Loosen assertions that test implementation noise. Keep assertions that test rules.
- Browser checks may be blocked (for example, a local server the preview cannot reach). Say so. Never report feel or balance as checked when it was not.

## 5. Documentation

Keep one overview doc per project, updated with each change:

- Purpose and origin
- Controls (table)
- Rules: movement, resources, world, scoring
- Verification: what the tests cover
- Known limits and next steps (mark guessed numbers)

## 6. Git and reporting

- Commit only when asked. Use the configured author identity and the attribution trailer the environment specifies.
- Report: what changed, what is verified, what is not, and the interpretations you chose.

## 7. Per-change checklist

- [ ] Interpretation of each term stated
- [ ] Bugs fixed before features
- [ ] New numbers named and commented
- [ ] Syntax and behaviour tests run; results reported
- [ ] Stress run checks finite state
- [ ] Overview doc updated
- [ ] Unverified feel and balance listed
