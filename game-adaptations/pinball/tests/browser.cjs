const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
for (const name of ['index.html', 'app.js', 'style.css', 'README.md']) {
  if (!fs.existsSync(path.join(root, name))) throw new Error(`Missing ${name}`);
}
const html = read('index.html');
for (const token of ['engine.js', 'courses.js', 'app.js', 'id="table"', 'id="primary"']) {
  if (!html.includes(token)) throw new Error(`index.html missing ${token}`);
}
const app = read('app.js');
for (const token of ['GamePhysics', 'GameCourses', 'physics.step', '1/120', 'clearInput', 'ctx.moveTo(w.ax,w.ay);ctx.lineTo(w.bx,w.by)']) {
  if (!app.includes(token)) throw new Error(`app.js missing integration token ${token}`);
}
console.log('Static browser contract checks passed.');
