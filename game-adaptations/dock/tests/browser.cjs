/* Lightweight offline smoke test: node tests/browser.cjs */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const html = read('index.html');
for (const token of ['engine.js', 'courses.js', 'app.js', 'id="game"', 'id="action"', 'data-control="thrust"']) {
  if (!html.includes(token)) throw new Error(`index.html missing ${token}`);
}
for (const file of ['app.js', 'style.css']) if (!fs.existsSync(path.join(root, file))) throw new Error(`missing ${file}`);
const app = read('app.js');
for (const token of ['actionArmed', "action.addEventListener('pointerdown'", 'event.detail === 0', 'clearInputs()', 'failureText(reason)']) {
  if (!app.includes(token)) throw new Error(`app.js missing terminal-touch safeguard: ${token}`);
}
if (html.includes('SHIFT <b>STRAFE</b>')) throw new Error('controls advertise unimplemented Shift strafe');
if (!html.includes('max-height:450px') || !html.includes('.game-shell{min-height:100dvh}')) throw new Error('short landscape touch layout safeguard missing');
console.log('Dock browser shell: OK');
