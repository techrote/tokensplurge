/* Isolated no-network check: node tests/browser.cjs */
const fs = require('fs'), assert = require('assert');
const Sim = require('../engine.js'), sectors = require('../missions.js');
for (const file of ['index.html', 'app.js', 'style.css']) assert(fs.existsSync(file), `${file} missing`);
const html = fs.readFileSync('index.html', 'utf8'), app = fs.readFileSync('app.js', 'utf8');
assert(html.includes('engine.js') && html.includes('missions.js'), 'engine scripts must remain plain-script dependencies');
assert(app.includes('DebrisSim.create') && app.includes('DebrisSim.tick'), 'app must bind simulation contract');
assert(app.includes('1 / 120'), 'app must tick at the contract timestep');
assert(app.includes('getCoalescedEvents') && app.includes('lostpointercapture'), 'pointer capture and coalesced input required');
assert(app.includes('clearInputs') && app.includes('visibilitychange'), 'input must be cleared on interruption');
assert(app.includes('sectorIndex + 1') && app.includes("kind === 'win'"), 'win must progress to the next sector');
assert(!/https?:\/\//.test(html + app), 'page must not use network references');
assert(/@media\(max-width:680px\)/.test(fs.readFileSync('style.css', 'utf8')), 'portrait layout required');

const first = sectors[0];
assert.deepStrictEqual(Object.keys(first).sort(), ['guide', 'h', 'id', 'lives', 'name', 'objective', 'rocks', 'ship', 'w'], 'sector contract changed');
let state = Sim.create(first);
assert.strictEqual(state.phase, 'play');
for (let i = 0; i < 150; i++) Sim.tick(state, { fire: i === 0 }, Sim.STEP);
assert(state.score > 0 && state.rocks.length === 2, 'one first shot must visibly split the opening rock');
console.log('browser integration assertions passed (isolated / no network)');
