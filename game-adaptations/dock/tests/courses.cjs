'use strict';
const assert = require('assert');
const path = require('path');
const courses = require('../courses.js');
const finite = value => assert(Number.isFinite(value), `expected finite number, got ${value}`);
const distanceToSegment = (p, a, b) => {
  const dx = b.x - a.x, dy = b.y - a.y, lengthSq = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSq));
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
};
assert(Array.isArray(courses) && courses.length === 3, 'exactly three ordered missions are required');
const ids = new Set();
for (const course of courses) {
  assert(!ids.has(course.id), `duplicate id: ${course.id}`); ids.add(course.id);
  assert(typeof course.title === 'string' && typeof course.objective === 'string' && typeof course.hint === 'string');
  assert.equal(course.width, 960); assert.equal(course.height, 600);
  for (const body of [course.ship, course.port, ...course.debris]) {
    for (const field of ['x', 'y', 'vx', 'vy']) finite(body[field]);
    assert(body.x >= 0 && body.x <= course.width && body.y >= 0 && body.y <= course.height, `${course.id}: body out of bounds`);
  }
  finite(course.ship.angle); finite(course.port.angle); finite(course.port.r);
  assert(course.port.r >= 20 && course.port.r <= 40, `${course.id}: practical capture radius required`);
  finite(course.fuel); finite(course.maxSpeed); finite(course.maxAngle);
  assert(course.fuel > 0 && course.maxSpeed > 0 && course.maxAngle > 0, `${course.id}: positive limits required`);
  for (const debris of course.debris) {
    assert(distanceToSegment(debris, course.ship, course.port) > debris.r + 36, `${course.id}: debris blocks direct approach`);
    assert.equal(debris.vx, course.port.vx, `${course.id}: debris must not sweep across the lane`);
    assert.equal(debris.vy, course.port.vy, `${course.id}: debris must not sweep across the lane`);
  }
}
const enginePath = path.join(__dirname, '..', 'engine.js');
try {
  const physics = require(enginePath), api = physics.GamePhysics || physics;
  if (api && typeof api.create === 'function' && typeof api.step === 'function') {
    const state = api.create(courses[0]);
    api.step(state, { turn: 0, thrust: 0, strafe: 0, brake: false }, 1 / 120);
    assert(state.ship && state.port, 'engine state must preserve ship and port');
    // A real closed-loop RCS replay, rather than a fabricated state mutation.
    // The target is the speed from constant counter-thrust stopping distance.
    for (let tick = 0; tick < 3000 && state.phase === 'play'; tick++) {
      const clearance = state.port.x - state.ship.x - state.port.r - state.ship.r;
      const relativeX = state.ship.vx - state.port.vx;
      const targetSpeed = Math.min(105, Math.sqrt(Math.max(0, 2 * 92 * clearance)));
      api.step(state, {
        turn: 0,
        thrust: relativeX < targetSpeed ? 1 : -1,
        strafe: 0,
        brake: false
      }, 1 / 120);
    }
    assert.equal(state.phase, 'win', `course 1 replay failed: ${state.reason || 'timed out'}`);
    console.log('Engine smoke and course 1 replay passed.');
  }
} catch (error) { if (error.code !== 'MODULE_NOT_FOUND') throw error; }
console.log('Course fixtures passed.');
