const assert = require('assert');
const Sim = require('../engine.js');
const STEP = Sim.STEP;

function sector(overrides = {}) {
  return Object.assign({ w: 400, h: 300, ship: { x: 100, y: 150, angle: 0 }, rocks: [{ x: 300, y: 250, vx: 0, vy: 0, r: 12 }], lives: 2, seed: 7 }, overrides);
}
function ticks(state, input, count) {
  for (let i = 0; i < count; i++) Sim.tick(state, input || {}, STEP);
  return state;
}

// Positive and negative motion witnesses.
let state = Sim.create(sector());
ticks(state, { thrust: 1 }, 12);
assert(state.ship.vx > 0, 'positive thrust accelerates a right-facing ship');
state = Sim.create(sector());
ticks(state, { thrust: 0 }, 12);
assert.strictEqual(state.ship.vx, 0, 'no thrust does not accelerate the ship');

// Positive and negative gravity witnesses: same well, opposite strengths.
state = Sim.create(sector({ rocks: [{ x: 200, y: 150, vx: 0, vy: 0, r: 12 }] }));
ticks(state, { well: { x: 300, y: 150, strength: 1 } }, 12);
assert(state.rocks[0].vx > 0, 'positive well attracts a rock');
state = Sim.create(sector({ rocks: [{ x: 200, y: 150, vx: 0, vy: 0, r: 12 }] }));
ticks(state, { well: { x: 300, y: 150, strength: -1 } }, 12);
assert(state.rocks[0].vx < 0, 'negative well repels a rock');

// Positive and negative firing witnesses.
state = Sim.create(sector({ rocks: [{ x: 160, y: 150, vx: 0, vy: 0, r: 12 }] }));
ticks(state, { fire: true }, 30);
assert.strictEqual(state.phase, 'win', 'a forward shot clears a small rock');
assert(state.score > 0, 'a hit awards score');
state = Sim.create(sector({ rocks: [{ x: 100, y: 260, vx: 0, vy: 0, r: 12 }] }));
ticks(state, { fire: true }, 30);
assert.strictEqual(state.rocks.length, 1, 'a shot that misses leaves the rock intact');

// Wrap and collision/lives witnesses.
state = Sim.create(sector({ ship: { x: 399, y: 150, angle: 0 } }));
state.ship.vx = 240;
ticks(state, {}, 2);
assert(state.ship.x < 10, 'ship wraps at the horizontal edge');
state = Sim.create(sector({ rocks: [{ x: 100, y: 150, vx: 0, vy: 0, r: 12 }], lives: 2 }));
Sim.tick(state, {}, STEP);
assert.strictEqual(state.lives, 1, 'ship collision removes one life');
assert(state.ship.invulnerable > 0, 'surviving collision provides respawn protection');
state = Sim.create(sector({ rocks: [{ x: 100, y: 150, vx: 0, vy: 0, r: 12 }], lives: 1 }));
Sim.tick(state, {}, STEP);
assert.strictEqual(state.phase, 'loss', 'last life collision enters loss phase');

// dt is accumulated into fixed substeps rather than simulated as a variable step.
const once = Sim.create(sector());
const split = Sim.create(sector());
Sim.tick(once, { thrust: 1 }, STEP * 2);
Sim.tick(split, { thrust: 1 }, STEP);
Sim.tick(split, { thrust: 1 }, STEP);
assert.strictEqual(once.ship.x, split.ship.x, 'two-step dt matches two fixed ticks');
assert.strictEqual(once.ship.vx, split.ship.vx, 'fixed-step velocity is deterministic');

console.log('engine.cjs: all assertions passed');
