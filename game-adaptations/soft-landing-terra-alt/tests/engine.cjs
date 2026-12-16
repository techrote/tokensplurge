'use strict';

const assert = require('node:assert/strict');
const Sim = require('../engine.js');

const baseMission = () => ({
  id: 'witness', name: 'Witness', guide: '', w: 200, h: 160,
  gravity: 0, thrust: 60, fuel: 10,
  ship: { x: 100, y: 99.97, vx: 0, vy: 5, angle: 0 },
  terrain: [{ x: 0, y: 100 }, { x: 70, y: 100 }, { x: 130, y: 100 }, { x: 200, y: 100 }],
  pad: { left: 70, right: 130, y: 100 },
  safe: { vx: 10, vy: 10, angle: 0.2 }
});

function step(state, input) { return Sim.tick(state, input || { steer: 0, burn: 0 }, Sim.STEP); }

// Matched witnesses: identical contact position/world, only one unsafe metric changes.
let positive = Sim.create(baseMission());
step(positive);
assert.equal(positive.phase, 'landed');
assert.equal(positive.reason, 'soft-landing');
assert.equal(positive.ship.y, 100);

let fastMission = baseMission(); fastMission.ship.vy = 15;
let tooFast = Sim.create(fastMission); step(tooFast);
assert.equal(tooFast.phase, 'crashed');
assert.equal(tooFast.reason, 'too-fast');

let tiltedMission = baseMission(); tiltedMission.ship.angle = 0.3;
let tilted = Sim.create(tiltedMission); step(tilted);
assert.equal(tilted.phase, 'crashed');
assert.equal(tilted.reason, 'too-tilted');

let driftMission = baseMission(); driftMission.ship.vx = 12;
let drift = Sim.create(driftMission); step(drift);
assert.equal(drift.phase, 'crashed');
assert.equal(drift.reason, 'too-much-drift');

let missMission = baseMission(); missMission.ship.x = 50;
let miss = Sim.create(missMission); step(miss);
assert.equal(miss.phase, 'crashed');
assert.equal(miss.reason, 'missed-pad');

let thrustMission = baseMission(); thrustMission.ship.y = 50; thrustMission.ship.vy = 0;
let thrust = Sim.create(thrustMission); step(thrust, { steer: 0, burn: 1 });
assert(thrust.ship.vy < 0, 'upright thrust must accelerate upward');
assert(thrust.remainingFuel < thrustMission.fuel, 'thrust must consume fuel');

assert.throws(() => Sim.tick(Sim.create(baseMission()), {}, 1 / 60), /fixed 1\/120/);
assert.equal(globalThis.LanderSim, Sim, 'plain script API is global');
console.log('engine witnesses: 7 passed');
