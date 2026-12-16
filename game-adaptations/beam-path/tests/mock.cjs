// Dependency-free shell instrumentation. Run with Node; no browser or network needed.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');

function boot({width=667,height=375,reduced=false,kit,html}={}) {
  let now=0, serial=0, draws=0, fills=0, art, K;
  const raf=new Map(), timers=new Map(), listeners=new Map(), mediaListeners=[];
  const context=new Proxy({}, {get(o,k){return o[k] || (o[k]=(...args)=>{if(k==='fillRect')fills++})}});
  class Element {
    constructor(id=''){this.id=id;this.style={};this.listeners={};this.children=[];this.textContent='';this.width=0;this.height=0;this.attrs={}}
    setAttribute(k,v){this.attrs[k]=v} appendChild(e){this.children.push(e);return e}
    addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
    fire(k,e={}){for(const f of this.listeners[k]||[])f(e)}
    getContext(){return context} closest(s){return this.tagName==='BUTTON'?this:null}
    insertAdjacentHTML(){} setPointerCapture(){} hasPointerCapture(){return false} releasePointerCapture(){}
    toBlob(fn,type){this.exportType=type;fn({type})} click(){this.onclick?.()}
    replaceChildren(...els){this.children=els}
  }
  const els={}; const get=id=>els[id]??=new Element(id);
  for(const id of ['pause','reset','export','undo'])get(id).tagName='BUTTON';
  const document={hidden:false,head:new Element(),body:new Element(),documentElement:new Element(),
    createElement:tag=>{const e=new Element();e.tagName=tag.toUpperCase();return e},getElementById:get,
    addEventListener:(k,f)=>{(listeners.get('doc:'+k)||listeners.set('doc:'+k,[]).get('doc:'+k)).push(f)}};
  const media={matches:reduced,addEventListener:(k,f)=>mediaListeners.push(f)};
  const sandbox={document,Element,innerWidth:width,innerHeight:height,devicePixelRatio:1,console,
    matchMedia:()=>media,
    localStorage:{getItem:()=>null,setItem(){}},crypto:{getRandomValues:a=>a.fill(123)},performance:{now:()=>now},
    requestAnimationFrame:f=>{raf.set(++serial,f);return serial},cancelAnimationFrame:id=>raf.delete(id),
    setInterval:f=>{timers.set(++serial,f);return serial},clearInterval:id=>timers.delete(id),
    setTimeout:f=>{timers.set(++serial,f);return serial},clearTimeout:id=>timers.delete(id),
    URL:{createObjectURL:()=> 'blob:mock',revokeObjectURL(){}},
    addEventListener:(k,f)=>{(listeners.get(k)||listeners.set(k,[]).get(k)).push(f)},focus(){}};
  sandbox.window=sandbox;
  vm.createContext(sandbox);
  vm.runInContext(kit??fs.readFileSync(path.join(root,'kit.js'),'utf8'),sandbox);
  const salvage=sandbox.Salvage;
  sandbox.Salvage=a=>{art=a;const draw=a.draw;a.draw=(...args)=>{draws++;return draw(...args)};K=salvage(a);return K};
  vm.runInContext((html??fs.readFileSync(path.join(root,'index.html'),'utf8')).match(/<script>([\s\S]*?)<\/script>/)[1],sandbox);
  const emit=(type,e={})=>{for(const f of listeners.get(type)||[])f(e)};
  const flush=(count=1)=>{for(let i=0;i<count;i++){now+=1000/60;const q=[...raf.values()];raf.clear();q.forEach(f=>f(now))}};
  const key=(code,extra={})=>{const e={code,target:get('surface'),preventDefault(){},...extra};emit('keydown',e);emit('keyup',e);flush()};
  return {sandbox,K,art,els,get,raf,timers,emit,flush,key,
    counts:()=>({boardDraws:draws,fillRects:fills}),resetCounts:()=>{draws=0;fills=0},
    idle(n=120){this.resetCounts();flush(n);return this.counts()},
    cosmetic(){now+=100;[...timers.values()].forEach(f=>f())},
    motion(matches){media.matches=matches;mediaListeners.forEach(f=>f({matches}))},
    visibility(hidden){document.hidden=hidden;emit('doc:visibilitychange');flush()},
    resize(w,h){sandbox.innerWidth=w;sandbox.innerHeight=h;emit('resize');flush()},
    tap(x,y){const e={isPrimary:true,button:0,pointerId:1,pointerType:'touch',clientX:x,clientY:y};get('surface').fire('pointerdown',e);get('surface').fire('pointerup',e);flush()}};
}

if(require.main===module){
  const game=boot();game.flush();
  const report={viewport:'667x375',idleCallbacks:120,...game.idle(),verification:game.sandbox.BeamPathTest.verify()};
  console.log(JSON.stringify(report,null,2));
  if(process.argv.includes('--expect-idle-zero'))assert.equal(report.boardDraws,0);
}
module.exports={boot};
