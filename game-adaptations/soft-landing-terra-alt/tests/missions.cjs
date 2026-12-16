'use strict';

const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const missions = require('../missions.js');

const required = ['id', 'name', 'guide', 'w', 'h', 'gravity', 'thrust', 'fuel', 'ship', 'terrain', 'pad', 'safe'];
assert.equal(missions.length, 3, 'exactly three contracts');
assert.deepEqual(missions.map(m => m.id), ['arrival', 'crosswind', 'needle']);
assert.deepEqual(missions.map(m => m.pad), [
  { left: 390, right: 570, y: 520 },
  { left: 300, right: 410, y: 530 },
  { left: 730, right: 800, y: 510 }
]);

for (const mission of missions) {
  for (const key of required) assert.ok(key in mission, `${mission.id} has ${key}`);
  assert.equal(mission.w, 960); assert.equal(mission.h, 640);
  assert.ok(mission.gravity > 0 && mission.thrust > mission.gravity);
  assert.ok(mission.fuel > 0 && mission.terrain.length >= 4);
  assert.deepEqual(Object.keys(mission.ship).sort(), ['angle', 'vx', 'vy', 'x', 'y']);
  assert.deepEqual(Object.keys(mission.safe).sort(), ['angle', 'vx', 'vy']);
  assert.ok(mission.safe.vx > 0 && mission.safe.vy > 0 && mission.safe.angle > 0);
  assert.ok(mission.pad.left < mission.pad.right);
  assert.ok(mission.ship.x >= 0 && mission.ship.x <= mission.w && mission.ship.y >= 0 && mission.ship.y < mission.h);
  for (let i = 1; i < mission.terrain.length; i++) assert.ok(mission.terrain[i - 1].x < mission.terrain[i].x, `${mission.id} terrain sorted`);
  const left = mission.terrain.find(point => point.x === mission.pad.left);
  const right = mission.terrain.find(point => point.x === mission.pad.right);
  assert.deepEqual(left, { x: mission.pad.left, y: mission.pad.y }, `${mission.id} left pad anchor`);
  assert.deepEqual(right, { x: mission.pad.right, y: mission.pad.y }, `${mission.id} right pad anchor`);
}

// Confirm plain-script file:// use creates the promised global, independently
// of CommonJS loading used by this test runner.
const source = fs.readFileSync(path.join(__dirname, '..', 'missions.js'), 'utf8');
const browser = { globalThis: {} };
vm.runInNewContext(source, browser);
assert.equal(browser.globalThis.LanderMissions.length, 3);
assert.equal(browser.globalThis.LanderMissions[2].pad.right, 800);

console.log('missions.cjs: 3 deterministic BRIEF contracts verified');
