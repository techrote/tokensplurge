'use strict';

const assert = require('assert');
const sectors = require('../missions.js');

assert.strictEqual(sectors.length, 3, 'exactly three authored encounters');
assert.deepStrictEqual(sectors.map(s => s.id), ['first-split', 'well-corridor', 'crossfire-pocket']);

for (const sector of sectors) {
  assert.ok(sector.name && sector.guide && sector.objective, `${sector.id} has player-facing copy`);
  assert.ok(Number.isFinite(sector.w) && Number.isFinite(sector.h) && sector.w > 0 && sector.h > 0);
  assert.ok(sector.lives >= 1, `${sector.id} is playable`);
  assert.ok(sector.ship.x >= 0 && sector.ship.x <= sector.w && sector.ship.y >= 0 && sector.ship.y <= sector.h);
  assert.ok(/zero rocks/i.test(sector.objective), `${sector.id} declares the win geometry`);
  for (const rock of sector.rocks) {
    assert.ok(Object.keys(rock).every(key => ['x', 'y', 'vx', 'vy', 'r', 'spin'].includes(key)), `${sector.id} fixture has no generated fields`);
    assert.ok(rock.x > rock.r && rock.x < sector.w - rock.r && rock.y > rock.r && rock.y < sector.h - rock.r, `${sector.id} rock is inside bounds`);
    assert.ok(Math.hypot(rock.x - sector.ship.x, rock.y - sector.ship.y) > rock.r + 80, `${sector.id} has a safe spawn`);
  }
}

assert.deepStrictEqual(sectors[0].rocks[0], { x: 648, y: 270, vx: -14, vy: 0, r: 42, spin: 0.18 });
assert.ok(/\(480,270\)/.test(sectors[1].guide), 'well lesson has an exact visible anchor');
assert.ok(sectors[2].rocks.length > sectors[1].rocks.length, 'final encounter is livelier than the lesson');

console.log('missions.cjs: 41 deterministic fixture checks passed');
