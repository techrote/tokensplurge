const {spawn}=require('node:child_process'),{mkdtempSync}=require('node:fs'),{tmpdir}=require('node:os'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),A=require('node:assert/strict');
const profile=mkdtempSync(join(tmpdir(),'token-life-qa-')),file=pathToFileURL(process.argv[2]).href;
const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--disable-default-apps','--no-proxy-server','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
let id=0,session,buf='';const waiting=new Map(),errors=[],network=[];
ch.stdio[4].on('data',b=>{buf+=b.toString();let at;while((at=buf.indexOf('\0'))>=0){const p=JSON.parse(buf.slice(0,at));buf=buf.slice(at+1);if(p.id){const [yes,no]=waiting.get(p.id)||[];waiting.delete(p.id);if(yes)(p.error?no:yes)(p.error||p.result)}else if(p.method==='Runtime.exceptionThrown')errors.push(p.params.exceptionDetails.text);else if(p.method==='Network.requestWillBeSent'&&/^https?:/i.test(p.params.request.url))network.push(p.params.request.url);}});
function send(method,params={},sess=session){return new Promise((yes,no)=>{const i=++id;waiting.set(i,[yes,no]);ch.stdio[3].write(JSON.stringify({id:i,method,params,...(sess?{sessionId:sess}:{})})+'\0');});}
async function e(expression){const z=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(z.exceptionDetails)throw new Error(JSON.stringify(z.exceptionDetails));return z.result.value}
const tick=(n)=>e('__tick('+n+')'), state=()=>e("(()=>({cells:[...document.querySelectorAll('.cell.live')].map(x=>x.getAttribute('aria-label')),p:document.querySelector('#progress').textContent,end:document.querySelector('#overlay').classList.contains('show')?document.querySelector('#endtitle').textContent:'',o:document.querySelector('#oxygen').textContent,gen:document.querySelector('#danger').textContent,clock:document.querySelector('#clock').textContent,pause:document.querySelector('#pause').textContent}))()");
async function key(key,code=key){const k={key,code,...(key==='Enter'?{text:'\r',unmodifiedText:'\r'}:{}),windowsVirtualKeyCode:key===' '?32:key.length===1?key.toUpperCase().charCodeAt(0):({ArrowUp:38,ArrowDown:40,ArrowLeft:37,ArrowRight:39,Enter:13}[key]||0)};await send('Input.dispatchKeyEvent',{type:'keyDown',...k});await send('Input.dispatchKeyEvent',{type:'keyUp',...k});}
const chars=(s)=>key(s,'Key'+s.toUpperCase()),space=()=>key(' ','Space');
async function tap(sel){const pos=await e('(()=>{const el=document.querySelector('+JSON.stringify(sel)+');if(!el||el.disabled||el.hidden)throw Error("missing or disabled tap target: "+'+JSON.stringify(sel)+');el.scrollIntoView({block:"center",inline:"nearest"});const r=el.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;if(document.elementFromPoint(x,y)!==el)throw Error("covered tap target: "+el.id);return {x,y};})()');await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
const cell=(x,y)=>tap('[role=gridcell][aria-colindex="'+x+'"][aria-rowindex="'+y+'"]');
async function layout(w,h,mobile){await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile});}
async function fresh(w,h,mobile){await layout(w,h,mobile);await send('Emulation.setTouchEmulationEnabled',{enabled:mobile});await send('Page.navigate',{url:file});await e("new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r,{once:true}))");A.equal(await e("document.querySelectorAll('[role=gridcell]').length"),192);A.equal(await e('document.documentElement.scrollWidth<=innerWidth'),true);A.match((await state()).p,/^1/);}
async function play(n,touch,w,h){
 if(touch){
  if(n===1){await tap('#pause');await tap('#apply');await tap('#seed');const before=(await state()).o;await cell(5,10);A.equal((await state()).o,before);await tap('#apply')}
  else if(n===2){await tap('#seed');await cell(8,8);await tap('#pause');await tap('#apply')}
  else{await tap('#pause');await tap('#cull');await cell(8,6);await tap('#apply');await tap('#seed');await tap('#apply')}
 }else{
  if(n===1){await chars('p');await chars('x');await space();await chars('z');for(let i=0;i<3;i++)await key('ArrowLeft');for(let i=0;i<4;i++)await key('ArrowDown');await space()}
  else if(n===2){await chars('z');for(let i=0;i<3;i++)await key('ArrowRight');for(let i=0;i<6;i++)await key('ArrowDown');await chars('p');await space()}
  else{await chars('p');await chars('x');await space();await chars('z');await space();}
 }
 A.match((await state()).o,/0\//);
 await tick(8);
 if(n===1){await (touch?tap('#pause'):chars('p'));const before=await state();await tick(32);A.deepEqual(await state(),before);await layout(h,w,touch);await tick(2);A.deepEqual(await state(),before);A.equal(await e('document.documentElement.scrollWidth<=innerWidth'),true);await layout(w,h,touch);await (touch?tap('#pause'):chars('p'));}
 await tick(100); A.match((await state()).end,/RESTORED/);
}
async function run(w,h,touch){
 await fresh(w,h,touch);
 for(let n=1;n<=3;n++){
  await (touch?tap('#pause'):chars('p'));await tick(96);A.match((await state()).end,/LOST/);
  await (touch?tap('#again'):chars('r'));A.equal((await state()).end,'');
  await play(n,touch,w,h);
  if(n<3){await (touch?tap('#next'):chars('n'));A.match((await state()).p,new RegExp('^'+(n+1)));}
 }
 if(touch)await tap('#campaign');else{A.equal(await e("document.activeElement.id"),'campaign');await key('Enter')}
 A.match((await state()).p,/^1/);console.log('PASS '+w+'x'+h+' '+(touch?'native emulated touch':'native keyboard')+': 3 wins, 3 idle losses, pause, resize, retry/advance/replay');
}
const timeout=setTimeout(()=>{ch.kill();console.error('Browser watchdog');process.exit(1)},65000);
(async()=>{const v=await send('Browser.getVersion');console.log(v.product);const t=await send('Target.createTarget',{url:'about:blank'});session=(await send('Target.attachToTarget',{targetId:t.targetId,flatten:true})).sessionId;
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['http://*','https://*','ws://*','wss://*']});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:"(()=>{let t=0,q=[];window.requestAnimationFrame=fn=>q.push(fn);window.__tick=n=>{for(let i=0;i<n;i++){const f=q;q=[];t+=250;f.forEach(cb=>cb(t));}};})()"});
 await run(1280,800,false);await run(390,844,true);await run(667,375,true);await fresh(320,568,true);await tap('#pause');await tap('#apply');A.match((await state()).o,/1\/2/);console.log('PASS 320x568 touch Start and Apply; no horizontal overflow');A.deepEqual(errors,[]);A.deepEqual(network,[]);console.log('PASS no runtime exceptions or HTTP(S) requests; clock driven at fixed ticks');
})().catch(x=>{console.error(x);process.exitCode=1}).finally(()=>{clearTimeout(timeout);ch.kill()});
