'use strict';

const assert = require('assert');
const courses = require('../courses.js');
const key = (p) => `${p.x},${p.y}`;

assert(Array.isArray(courses) && courses.length >= 3, 'need an ordered course progression');
assert.strictEqual(globalThis.GameCourses, courses, 'browser export should match CommonJS export');
assert.strictEqual(new Set(courses.map(c => c.id)).size, courses.length, 'course ids must be unique');

for (const course of courses) {
  const { width, height, spawn, drainY, walls, bumpers, flippers, targets } = course;
  assert.strictEqual(width, 480, `${course.id}: fixed table width`);
  assert.strictEqual(height, 720, `${course.id}: fixed table height`);
  assert(course.balls > 0 && course.goalScore > 0, `${course.id}: positive win economy`);
  assert(course.objective && course.teaching, `${course.id}: player-facing guidance`);
  assert(spawn.x > 404 && spawn.x < 462 && spawn.y > 36 && spawn.y < drainY, `${course.id}: spawn is in shooter lane`);
  assert(walls.length >= 12 && bumpers.length >= 3 && targets.length >= 3, `${course.id}: sufficient authored fixtures`);
  const targetIds = new Set(targets.map(t => t.id));
  assert.strictEqual(targetIds.size, targets.length, `${course.id}: target ids must be unique`);

  for (const wall of walls) {
    for (const point of [{ x: wall.ax, y: wall.ay }, { x: wall.bx, y: wall.by }]) {
      assert(point.x >= 0 && point.x <= width && point.y >= 0 && point.y <= height, `${course.id}: wall endpoint in bounds`);
    }
    assert.notStrictEqual(key({ x: wall.ax, y: wall.ay }), key({ x: wall.bx, y: wall.by }), `${course.id}: nonzero wall`);
  }
  for (const fixture of bumpers.concat(targets)) {
    assert(fixture.r > 0 && fixture.points > 0, `${course.id}: positive fixture values`);
    assert(fixture.x - fixture.r >= 18 && fixture.x + fixture.r <= width - 18, `${course.id}: fixture clears side rails`);
    assert(fixture.y - fixture.r >= 36 && fixture.y + fixture.r < drainY, `${course.id}: fixture clears top/drain`);
  }
  assert.strictEqual(flippers.length, 2, `${course.id}: two flippers`);
  assert.deepStrictEqual(flippers.map(f => f.id).sort(), ['left', 'right'], `${course.id}: named controls`);
  for (const flipper of flippers) {
    assert(flipper.length >= 50 && flipper.length <= 90, `${course.id}: playable flipper length`);
    assert(flipper.y < drainY && flipper.active !== flipper.rest, `${course.id}: moving flipper`);
  }
  const [left,right]=flippers; if (right.x+Math.cos(right.rest)*right.length-(left.x+Math.cos(left.rest)*left.length) <= 14) throw Error(course.id+ ": resting tips block the ball");
  // The outer bottom rails intentionally leave the center open for drains.
  assert(walls.some(w => w.ax === 18 && w.ay === 650 && w.bx === 142 && w.by === 684), `${course.id}: left drain guide`);
  assert(walls.some(w => w.ax === 462 && w.ay === 650 && w.bx === 338 && w.by === 684), `${course.id}: right drain guide`);
}

console.log(`courses: ${courses.length} layouts passed structural geometry checks`);
