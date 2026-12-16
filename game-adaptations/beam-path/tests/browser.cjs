// Installed Chrome, file:// pages and a debugging PIPE only. No server, packages or network.
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(__dirname,'artifacts');fs.mkdirSync(out,{recursive:true});
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const child=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--disable-default-apps','--no-proxy-server','--remote-debugging-pipe',`--user-data-dir=${path.join(__dirname,'.chrome-profile')}`,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let serial=0,buffer='',session;const pending=new Map(),errors=[],network=[];
child.stdio[4].on('data',data=>{buffer+=data.toString();let end;while((end=buffer.indexOf('\0'))>=0){const message=JSON.parse(buffer.slice(0,end));buffer=buffer.slice(end+1);if(message.id){const p=pending.get(message.id);pending.delete(message.id);if(message.error)p.reject(new Error(JSON.stringify(message.error)));else p.resolve(message.result)}else if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails);else if(message.method==='Network.requestWillBeSent'&&/^https?:/.test(message.params.request.url))network.push(message.params.request.url)}});
function send(method,params={},sessionId=session){return new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});child.stdio[3].write(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})})+'\0')})}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value}
const settle=()=>evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
const state=()=>evaluate('BeamPathTest.state()');
async function key(code,modifiers=0){await evaluate('document.activeElement.blur()');const key=code==='Space'?' ':code.startsWith('Key')?code.slice(3).toLowerCase():code;await send('Input.dispatchKeyEvent',{type:'keyDown',code,key,modifiers});await send('Input.dispatchKeyEvent',{type:'keyUp',code,key,modifiers});await settle()}
async function tap(x,y){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await settle()}
async function button(id){const r=await evaluate(`(()=>{const r=document.getElementById('${id}').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);await tap(r.x,r.y)}
const mirrors=[[[2,2],[4,2]],[[1,1],[4,1],[4,5],[2,5],[2,3]],[[1,1],[4,1],[4,3],[5,3],[5,6],[2,6],[2,4]]],routes=[[0,1],[0,1,2],[0,1,2,3,6]];
async function mirror(i){const s=await state(),[r,c]=mirrors[s.board][i];await tap(s.ox+(c+.5)*s.cell,s.oy+(r+.5)*s.cell)}
async function screenshot(name){const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(s.data,'base64'))}
const watchdog=setTimeout(()=>{child.kill();console.error('Browser test timeout');process.exitCode=1},90000);
(async()=>{
 const version=await send('Browser.getVersion');console.log(version.product);
 const target=await send('Target.createTarget',{url:'about:blank'});session=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['http://*','https://*','ws://*','wss://*']});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`
  window.__counts={draws:0,fills:0};window.__visibility=[];document.addEventListener('visibilitychange',()=>__visibility.push(document.hidden));let wrapped;
  Object.defineProperty(window,'Salvage',{get:()=>wrapped,set:fn=>{wrapped=art=>{const draw=art.draw;art.draw=(...a)=>{__counts.draws++;return draw(...a)};window.__K=fn(art);return __K}}});
  const fill=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas.id==='surface')__counts.fills++;return fill.apply(this,a)};
  const blob=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(fn,...args){return blob.call(this,b=>{window.__export=b;fn(b)},...args)};
  HTMLAnchorElement.prototype.click=function(){window.__download={name:this.download,url:this.href}};
 `});
 for(const [width,height] of [[950,700],[390,640],[667,375]])for(const reduced of [false,true]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1.5,mobile:width!==950});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true});
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
  await send('Page.navigate',{url:pathToFileURL(path.join(root,'index.html')).href});
  // Runtime evaluation waits for this page's load, without polling or external requests.
  await evaluate(`new Promise(resolve=>{if(document.readyState==='complete')resolve();else addEventListener('load',()=>resolve(),{once:true})})`);await settle();
  assert.equal(await evaluate('__K.paused'),false);
  const v=await evaluate('BeamPathTest.verify()');assert.deepEqual(v.details.map(x=>x.minimumTurns),[2,3,5]);await settle();
  const bounds=await evaluate(`(()=>{const s=BeamPathTest.state(),footer=document.querySelector('footer').getBoundingClientRect();return {bottom:s.oy+s.cell*5+48,footer:footer.top,buttons:[...document.querySelectorAll('nav button')].map(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})}})()`);
  assert.ok(bounds.bottom<=bounds.footer,JSON.stringify(bounds));assert.ok(bounds.buttons.every(Boolean));
  await screenshot(`${width}x${height}${reduced?'-reduced':''}-initial`);
  await mirror(0);await button('undo');assert.equal((await state()).turns,0);
  await key('Space');await key('KeyZ',2);assert.equal((await state()).turns,0);
  await key('Space');await button('pause');const frozen=await state();
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'no-preference':'reduce'}]});
  // Synthetic visibility: headless lifecycle freeze does not reliably restore rAF.
  await evaluate(`Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden`);await settle();
  assert.deepEqual(await evaluate('__visibility'),[true,false]);
  for(const code of ['KeyR','KeyF','KeyZ','ArrowRight','Space'])await key(code);
  await mirror(1);await button('undo');await button('reset');assert.deepEqual(await state(),frozen);assert.equal(await evaluate('__K.paused'),true);
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
  await button('pause');await key('KeyR');assert.equal((await state()).turns,0);
  // Idle animation callbacks AND cosmetic timer/toast updates leave the board untouched.
  await evaluate('__counts={draws:0,fills:0}');
  await evaluate('new Promise(resolve=>{let n=0;function idle(){if(++n===120)resolve();else requestAnimationFrame(idle)}requestAnimationFrame(idle)})');
  assert.deepEqual(await evaluate('__counts'),{draws:0,fills:0});
  for(let n=0;n<3;n++){
   const start=await state(),cols=[7,8,7][n],rows=[5,6,6][n];
   await tap(start.ox+start.cell*cols/2,start.oy+start.cell*rows+28);assert.equal((await state()).turns,0);
   for(const i of routes[n]){if(width===950){while((await state()).cursor!==i)await key('ArrowRight');await key('Space')}else await mirror(i)}
   assert.equal((await state()).complete,true);assert.equal((await state()).turns,[2,3,5][n]);
   await button('undo');assert.equal((await state()).complete,false);await mirror(routes[n].at(-1));assert.equal((await state()).complete,true);
   await screenshot(`${width}x${height}${reduced?'-reduced':''}-board${n+1}`);
   if(n<2){if(width===950)await key('Enter');else{const s=await state();await tap(s.ox+s.cell*cols/2,s.oy+s.cell*rows+28)}}
  }
  assert.equal((await state()).runComplete,true);
  // Export flushes a just-invalidated board; exercise native PNG encoding and decoding.
  await evaluate(`(()=>{document.getElementById('undo').click();document.getElementById('export').click()})()`);
  const png=await evaluate(`new Promise(resolve=>{function ready(){if(!window.__export)return requestAnimationFrame(ready);__export.arrayBuffer().then(async a=>{const image=await createImageBitmap(__export);resolve({type:__export.type,width:image.width,height:image.height,download:__download.name,data:btoa(String.fromCharCode(...new Uint8Array(a)))})})}ready()})`);
  assert.equal(png.type,'image/png');assert.equal(png.width,Math.round(width*1.5));assert.equal(png.height,Math.round(height*1.5));assert.match(png.download,/^s046-.*\.png$/);
  const bytes=Buffer.from(png.data,'base64');assert.equal(bytes.subarray(1,4).toString(),'PNG');fs.writeFileSync(path.join(out,`${width}x${height}${reduced?'-reduced':''}-export.png`),bytes);
  const before=await state();await send('Emulation.setDeviceMetricsOverride',{width:height,height:width,deviceScaleFactor:1,mobile:true});await settle();assert.deepEqual((await state()).faces,before.faces);assert.equal((await state()).turns,before.turns);
  await key('KeyF');assert.equal((await state()).board,0);assert.equal((await state()).undoDepth,0);
  console.log(`PASS ${width}x${height}, reduced ${reduced}: native keyboard/touch playthrough 2/3/5, undo, pause/preferences, idle, resize/visibility, PNG ${png.width}x${png.height}`);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log('PASS no page exceptions or HTTP(S) requests; screenshots and encoded PNGs in tests/artifacts');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{clearTimeout(watchdog);try{await send('Browser.close',{},undefined)}catch{}child.kill()});
