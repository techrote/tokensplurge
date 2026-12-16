# Neon Relay Pinball

Three offline tables: Orbit Primer, Crossfire Switchyard, Vault After Dark. Open `index.html`, choose **Start**, then **Space / Launch**. Use left and right arrows or **A/D** (or touch flippers). Build the target score before draining three balls. A light swipe on the table nudges; repeated nudge can tilt.

Source: [TokenSplurge S048](https://github.com/techrote/tokensplurge/blob/d7517dc9c84d32c85428fe9568a53c6fb9f38da8/salvage/048-pinball.html), original Git blob `fc456d9cf6ae1bb45a7c7f8091faccc1800f2543`. This is the team adaptation, not the independent solo attempt.

## What changed in review

The first candidate got stuck in the launcher lane with 0 points and all balls after 10,000 ticks. Raising speed alone only reached the old blocking rail. The tested correction moves the rail exit down, adds a return ramp across the top, increases launch speed, and opens a real gap between the resting flippers. Node campaign replays use the exact authored tables: no flippers lose on all three (1050 / 0 / 750 points); deliberately timed inputs win on all three (1500 / 2325 / 3800).

Run `node tests/campaign.cjs` plus the engine, courses, and static browser-shell tests. In real Windows Chrome 159, isolated with page network blocked and a controlled clock, verified first actual launch, three no-flipper drains, and Retry at desktop 1100×760, touch-emulated 390×700 and 667×375. Node campaign wins do not establish all three tables played by hand in a real-time browser. Physical touch and other browsers are untested.