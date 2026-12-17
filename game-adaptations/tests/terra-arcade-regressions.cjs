const vm=require('node:vm'), {readFileSync}=require('node:fs'), assert=require('node:assert/strict');
function harness(file,instrument=''){
 const raf=new Map, events={}, nodes={}, noop=()=>{}; let index=0,now=0;
 const node=()=>({textContent:'',innerHTML:'',hidden:false,value:'0',focus:noop,add:noop,getContext:()=>new Proxy({},{get:()=>noop}),addEventListener:(k,f)=>events[k]=f,querySelector:()=>nodes.button??=(Object.assign(node(),{click(){this.onclick()}}))});
 const ctx=vm.createContext({setTimeout:f=>f(),addEventListener:(k,f)=>events[k]=f,Option:function(){},document:{querySelector:n=>nodes[n]??=node(),querySelectorAll:()=>[],getElementById:n=>nodes[n]??=node()},performance:{now:()=>now},requestAnimationFrame:f=>{raf.set(++index,f);return index},cancelAnimationFrame:id=>raf.delete(id)});
 ctx.window=ctx;
 const scripts=Array.from(readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g),x=>x[1]);
 if(instrument){const n=scripts.length-1;const end=scripts[n].lastIndexOf('})();');assert(end>0);scripts[n]=scripts[n].slice(0,end)+';globalThis.model={'+instrument+'};'+scripts[n].slice(end)}
 for(const src of scripts)vm.runInContext(src,ctx);
 return {ctx,raf,events,nodes,advance(dt){const pending=[...raf];raf.clear();now+=dt;for(const [,f] of pending)f(now);}, eval:s=>vm.runInContext(s,ctx)};
}
const checks={
 marble(h){h.nodes.button.click();assert(h.nodes['#overlay'].hidden); const s=h.ctx.model.current();Object.assign(s,{phase:'loss',checkpoint:0,score:1,respawn:{x:125,y:145},accumulator:0.004});h.advance(10);h.nodes.button.click();
  assert.equal(h.ctx.model.current(),s);assert.equal(s.phase,'play');assert.equal(s.score,1);assert.equal(s.checkpoint,0);assert.deepEqual([s.x,s.y],[125,145]);assert.equal(s.accumulator,0);
  s.phase='win';h.advance(10);h.events.keydown({key:'Enter',preventDefault(){}});assert.equal(h.ctx.model.stage(),1);assert(h.nodes['#overlay'].hidden);assert.equal(h.ctx.model.current().phase,'play');
 },
 cord(h){h.nodes['#action'].onclick();for(let i=0;i<10;i++)h.events.keydown({key:'r'});assert.equal(h.raf.size,1);h.advance(16.67);assert.equal(h.raf.size,1);},
 cycles(h){const c=h.ctx.GameCore, m=c.create({cols:12,rows:12,interval:1/120,player:{x:9,y:10,dx:1,dy:0},rivals:[{x:1,y:1,dx:1,dy:0}]});c.step(m,{},1/120);assert.equal(m.x,10);assert.equal(m.phase,'play');assert(m.rivals[0].alive);const solo=c.create({cols:12,rows:12,interval:1/120,player:{x:9,y:10,dx:1,dy:0}});c.step(solo,{},1/120);assert.equal(solo.phase,'win');
  const {nodes:n}=h;n['#secondary'].onclick();assert.equal(n['#primary'].textContent,'Back');assert.equal(n['#secondary'].textContent,'Start Run');n['#primary'].onclick();assert.equal(n['#modal'].hidden,false);assert.equal(n['#primary'].textContent,'Start Run');
  n['#secondary'].onclick();n['#secondary'].onclick();assert.equal(n['#modal'].hidden,true);
 }
};
const path=require('node:path');
const folders=['marble-maze','cut-the-cord','light-cycles'];
Object.values(checks).forEach((check,i)=>{
 const file=path.join(__dirname,'..',folders[i],'index.html');
 check(harness(file,i===0?'current:()=>state,stage:()=>stage':''));
 assert.match(readFileSync(file,'utf8'), /\[hidden\]\{display:none!important\}/);
 console.log('PASS:',folders[i]);
});
