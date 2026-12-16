/* Lightweight offline smoke check for the file:// app shell. Run: node tests/browser.cjs */
const fs=require('fs'), path=require('path'), root=path.join(__dirname,'..');
for(const file of ['index.html','app.js','style.css']) if(!fs.existsSync(path.join(root,file))) throw Error(file+' missing');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'), js=fs.readFileSync(path.join(root,'app.js'),'utf8');
for(const text of ['engine.js','missions.js','style.css','game','retry','touch-controls']) if(!html.includes(text)) throw Error('shell missing '+text);
for(const text of ['LanderSim.create','LanderSim.tick','1/120','pointerdown',"addEventListener('blur'",'START FLIGHT','NEXT ROUTE','PRACTICE']) if(!js.includes(text)) throw Error('app missing '+text);
if((js.match(/out\.innerHTML/g)||[]).length!==2) throw Error('terminal markup must be built only by terminal transitions');
console.log('browser.cjs: offline entry, start gate, touch/desktop input, and fixed-step contract references verified');
