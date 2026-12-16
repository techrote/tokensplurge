'use strict';
const assert = require('assert');
const P = require('../engine.js');
const base = (extra = {}) => Object.assign({ width: 960, height: 600, fuel: 100, maxSpeed: 24, maxAngle: .22,
  ship: { x: 100, y: 300, vx: 0, vy: 0, angle: 0 }, port: { x: 800, y: 300, vx: 0, vy: 0, angle: 0, r: 18 }, debris: [] }, extra);
function trace(course, input, seconds) { let s = P.create(course); for (let i = 0; i < seconds * 120 && s.phase === 'play'; i++) P.step(s, input, 1 / 120); return s; }

// Fixed-tick trace is reproducible bit-for-bit and stays within all public numeric bounds.
const a = trace(base(), { thrust: 1, turn: .25, strafe: 0, brake: false }, 3);
const b = trace(base(), { thrust: 1, turn: .25, strafe: 0, brake: false }, 3);
assert.deepStrictEqual(a, b); assert(a.fuel >= 0 && a.fuel <= 100); assert(Math.hypot(a.ship.vx, a.ship.vy) <= 420); assert(Math.abs(a.ship.omega) <= 5.5);

// A crossing of a 4-unit debris circle in one long caller tick cannot tunnel through it.
let s = P.create(base({ ship: { x: 100, y: 300, vx: 400, vy: 0, angle: 0 }, debris: [{ x: 150, y: 300, vx: 0, vy: 0, r: 4 }] }));
P.step(s, {}, .25); assert.equal(s.phase, 'loss'); assert.equal(s.reason, 'debris-impact'); assert(s.ship.vx < 0, 'impact impulse reverses normal velocity');

// Wall bounce preserves tangential momentum and applies only configured normal restitution.
s = P.create(base({ ship: { x: 10, y: 200, vx: -100, vy: 37, angle: 0 } })); P.step(s, {}, 1 / 60);
assert(Math.abs(s.ship.vy - 37) < 1e-10); assert(s.ship.vx > 71.9 && s.ship.vx < 72.1);

// Dock outcome uses relative velocity and the documented port forward heading.
s = P.create(base({ ship: { x: 100, y: 300, vx: 10, vy: 0, angle: .1 }, port: { x: 125, y: 300, vx: 10, vy: 0, angle: 0, r: 18 } }));
P.step(s, {}, 1 / 120); assert.equal(s.phase, 'win'); assert.equal(s.reason, 'docked');
s = P.create(base({ ship: { x: 100, y: 300, vx: 60, vy: 0, angle: 0 }, port: { x: 125, y: 300, vx: 0, vy: 0, angle: 0, r: 18 } }));
P.step(s, {}, 1 / 120); assert.equal(s.phase, 'loss'); assert.equal(s.reason, 'dock-too-fast');
console.log('engine traces: deterministic, swept impact, wall impulse, dock outcomes OK');
