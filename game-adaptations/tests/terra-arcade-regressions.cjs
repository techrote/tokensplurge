const vm=require('node:vm'), {readFileSync}=require('node:fs'), assert=require('node:assert/strict');
function harness(file,instrument=''){
 const raf=new Map, events={}, nodes={}, noop=()=>{}; let index=0,now=0;
 const node=()=>({textContent:'',innerHTML:'',hidden:false,value:'0',focus:noop,add:noop,click(){this.onclick?.()},getContext:()=>new Proxy({},{get:()=>noop}),addEventListener:(k,f)=>events[k]=f,querySelector:()=>nodes.button??=(Object.assign(node(),{click(){this.onclick()}}))});
 const ctx=vm.createContext({setTimeout:f=>f(),addEventListener:(k,f)=>events[k]=f,Option:function(){},document:{querySelector:n=>nodes[n]??=node(),querySelectorAll:()=>[],getElementById:n=>nodes[n]??=node()},performance:{now:()=>now},requestAnimationFrame:f=>{raf.set(++index,f);return index},cancelAnimationFrame:id=>raf.delete(id)});
 ctx.window=ctx;
 const scripts=Array.from(readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g),x=>x[1]);
 if(instrument){const n=scripts.length-1;const end=scripts[n].lastIndexOf('})();');assert(end>0);scripts[n]=scripts[n].slice(0,end)+';globalThis.model={'+instrument+'};'+scripts[n].slice(end)}
 for(const src of scripts)vm.runInContext(src,ctx);
 return {ctx,raf,events,nodes,advance(dt){const pending=[...raf];raf.clear();now+=dt;for(const [,f] of pending)f(now);}, eval:s=>vm.runInContext(s,ctx)};
}
function key(h,key,target,code){
 let prevented=false;
 h.events.keydown({key,code,target,preventDefault(){prevented=true}});
 return prevented;
}
const buttonTarget={closest:s=>s==='button'?buttonTarget:null};
const checks={
 marble(h){
  const c=h.ctx.GameCore, level=h.ctx.GameLevels[0];
  const s0=c.create(h.ctx.GameLevels[1]);
  for(const [x,y] of [[90,295],[277,295],[280,245],[330,250],[330,300]]){
   for(let i=0;i<800&&s0.phase==='play'&&Math.hypot(x-s0.x,y-s0.y)>3;i++){
    const axis=(p,v)=>Math.abs(p-0.15*v)<=1?0:Math.sign(p-0.15*v);
    c.step(s0,{x:axis(x-s0.x,s0.vx),y:axis(y-s0.y,s0.vy),brake:true},1/120);
   }
  }
  assert.equal(s0.phase,'loss');assert.equal(s0.checkpoint,0);assert.equal(s0.score,1);
  c.step(s0,{restart:true},0);
  assert.deepEqual([s0.x,s0.y,s0.vx,s0.vy,s0.score],[330,250,0,0,1]);
  const edge=c.create(level), win=c.create(level);
  for(let i=0;i<240;i++){c.step(edge,{y:-1},1/120);c.step(win,{x:1},1/120);}
  assert.equal(edge.phase,'loss');
  assert.deepEqual([edge.vx,edge.vy],[0,0]);
  assert.equal(win.phase,'win');assert.equal(win.score,1);
  assert.equal(key(h,'Enter',buttonTarget),false);
  assert.equal(key(h,' ',buttonTarget,'Space'),false);
  assert.equal(h.nodes['#overlay'].hidden,false);
  h.nodes.button.click();assert(h.nodes['#overlay'].hidden); const s=h.ctx.model.current();Object.assign(s,{phase:'loss',checkpoint:0,score:1,respawn:{x:125,y:145},accumulator:0.004});h.advance(10);h.nodes.button.click();
  assert.equal(h.ctx.model.current(),s);assert.equal(s.phase,'play');assert.equal(s.score,1);assert.equal(s.checkpoint,0);assert.deepEqual([s.x,s.y],[125,145]);assert.equal(s.accumulator,0);
  s.phase='win';h.advance(10);h.events.keydown({key:'Enter',preventDefault(){}});assert.equal(h.ctx.model.stage(),1);assert(h.nodes['#overlay'].hidden);assert.equal(h.ctx.model.current().phase,'play');
 },
 cord(h){
  const c=h.ctx.GameCore;
  for(const [i,n] of [68,106,95].entries()){
   const s=c.create(h.ctx.GameLevels[i]);
   for(let j=0;j<360&&s.phase==='play';j++)c.step(s,{cut:j===n},1/120);
   assert.equal(s.phase,'win');
  }
  assert.equal(key(h,' ',buttonTarget,'Space'),false);
  assert.equal(h.nodes['#modal'].hidden,false);
  h.nodes['#action'].onclick();
  assert.equal(key(h,' ',null,'Space'),true);
  for(let i=0;i<10;i++)h.events.keydown({key:'r'});assert.equal(h.raf.size,1);h.advance(16.67);assert.equal(h.raf.size,1);},
 cycles(h){const c=h.ctx.GameCore, m=c.create({cols:12,rows:12,interval:1/120,player:{x:9,y:10,dx:1,dy:0},rivals:[{x:1,y:1,dx:1,dy:0}]});c.step(m,{},1/120);assert.equal(m.x,10);assert.equal(m.phase,'play');assert(m.rivals[0].alive);const solo=c.create({cols:12,rows:12,interval:1/120,player:{x:9,y:10,dx:1,dy:0}});c.step(solo,{},1/120);assert.equal(solo.phase,'win');
  const routes=['U3 L3 D14 R34','R7','R19 U12 L21 D2','R11 U12 L10','U13 L3 D20 R12',
    'R5 U13 L8 D15','R5 U4 R25 D7 L27 D1','R1 D4 L4 U19 R45 D8 L4 U6 L9 D5 R8 U4 L5'];
  const dirs={R:[1,0],L:[-1,0],U:[0,-1],D:[0,1]};
  for(const [i,route] of routes.entries()){
   const s=c.create(h.ctx.GameLevels[i]);
   for(const command of route.split(' ')){
    const [dx,dy]=dirs[command[0]];
    for(let j=0;j<Number(command.slice(1))&&s.phase==='play';j++){
     const after=s.score+1;
     for(let k=0;k<120&&s.phase==='play'&&s.score<after;k++)c.step(s,{dx,dy},1/120);
    }
   }
   assert.equal(s.phase,'win');assert.equal(s.rivals.some(r=>r.alive),false);
  }
  const {nodes:n}=h;
  assert.equal(key(h,'Enter',buttonTarget),false);
  assert.equal(n['#modal'].hidden,false);
  n['#secondary'].onclick();
  assert.equal(key(h,'Enter',buttonTarget),false);assert.equal(n['#primary'].textContent,'Back');assert.equal(n['#secondary'].textContent,'Start Run');n['#primary'].onclick();assert.equal(n['#modal'].hidden,false);assert.equal(n['#primary'].textContent,'Start Run');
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
