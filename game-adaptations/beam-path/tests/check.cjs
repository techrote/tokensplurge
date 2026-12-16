const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {boot}=require('./mock.cjs');
const baselineFile=name=>execFileSync('git',['show',`7a2669d:game-adaptations/beam-path/${name}`],{encoding:'utf8'});
const before=boot({kit:baselineFile('kit.js'),html:baselineFile('index.html')});before.flush();
assert.deepEqual(before.idle(),{boardDraws:120,fillRects:11400});
const routes=[[0,1],[0,1,2],[0,1,2,3,6]];
const mirrors=[[[2,2],[4,2]],[[1,1],[4,1],[4,5],[2,5],[2,3]],[[1,1],[4,1],[4,3],[5,3],[5,6],[2,6],[2,4]]];
for(const [width,height] of [[950,700],[390,640],[667,375]])for(const reduced of [false,true]){
 const g=boot({width,height,reduced});g.flush();const state=()=>g.sandbox.BeamPathTest.state();
 const tapMirror=i=>{const s=state(),[r,c]=mirrors[s.board][i];g.tap(s.ox+(c+.5)*s.cell,s.oy+(r+.5)*s.cell)};
 const verify=g.sandbox.BeamPathTest.verify();g.flush();
 for(const k of ['initialUnsolved','goldenSolved','loopDetected','loadRestoresInitial','restartRestoresInitial'])assert.equal(verify[k],true);
 assert.deepEqual(Array.from(verify.details,x=>x.minimumTurns),[2,3,5]);
 assert.equal(g.K.paused,false);assert.equal(g.get('undo').disabled,true);
 assert.deepEqual(g.idle(),{boardDraws:0,fillRects:0});assert.equal(g.raf.size,0);
 // Empty hits, hover and key repeats don't paint; meaningful changes coalesce.
 g.get('surface').fire('pointermove',{isPrimary:true,pointerId:1,clientX:3,clientY:3});g.flush();assert.equal(g.counts().boardDraws,0);
 g.key('KeyQ');g.key('KeyZ');assert.equal(g.counts().boardDraws,0);
 g.emit('keydown',{code:'Space',preventDefault(){}});g.flush();
 g.resetCounts();g.emit('keydown',{code:'Space',repeat:true,preventDefault(){}});g.flush();assert.equal(g.counts().boardDraws,0);
 g.emit('keyup',{code:'Space'});assert.equal(state().turns,1);
 g.key('KeyZ',{ctrlKey:true});assert.equal(state().turns,0);assert.equal(state().undoDepth,0);
 tapMirror(0);g.get('undo').click();g.flush();assert.equal(state().turns,0);
 g.key('ArrowLeft');assert.equal(state().cursor,1);g.key('ArrowDown');assert.equal(state().cursor,0);
 // Pause survives preference changes and hide/show, and blocks every board action.
 tapMirror(0);g.key('Escape');const paused=JSON.stringify(state());
 g.motion(!reduced);g.motion(reduced);g.visibility(true);g.visibility(false);
 for(const code of ['Space','KeyR','KeyF','KeyZ','ArrowRight'])g.key(code);
 tapMirror(1);g.get('undo').click();g.get('reset').click();g.flush();
 assert.equal(JSON.stringify(state()),paused);assert.equal(g.K.paused,true);
 g.resetCounts();for(let i=0;i<20;i++)g.cosmetic();assert.equal(g.counts().boardDraws,0);
 g.key('Escape');g.key('KeyR');assert.equal(state().turns,0);assert.equal(state().undoDepth,0);
 for(let n=0;n<3;n++){
  assert.equal(state().board,n);assert.equal(state().complete,false);
  // Disabled Next, right-edge hit and off-board taps do not advance.
  const s=state(),cols=[7,8,7][n],rows=[5,6,6][n];
  g.tap(s.ox+s.cell*cols/2,s.oy+s.cell*rows+28);assert.equal(state().board,n);assert.equal(state().turns,0);
  for(const i of routes[n]){if(width===950){while(state().cursor!==i)g.key('ArrowRight');g.key('Space')}else tapMirror(i)}
  assert.equal(state().complete,true);assert.equal(state().turns,[2,3,5][n]);
  g.key('Backspace');assert.equal(state().complete,false);assert.equal(state().turns,[1,2,4][n]);
  tapMirror(routes[n].at(-1));assert.equal(state().complete,true);
  const stable=JSON.stringify(state());g.sandbox.BeamPathTest.verify();g.flush();assert.equal(JSON.stringify(state()),stable);
  assert.deepEqual(g.idle(),{boardDraws:0,fillRects:0});
  g.resetCounts();for(let i=0;i<60;i++)g.cosmetic();assert.equal(g.K.notes.length,0);assert.equal(g.counts().boardDraws,0);
  g.visibility(true);assert.equal(g.timers.size,0);g.visibility(false);assert.equal(g.counts().boardDraws,1);
  g.resize(height,width);assert.equal(state().turns,[2,3,5][n]);g.resize(width,height);
  if(n<2)g.key('Enter');else{assert.equal(state().runComplete,true);g.key('Enter');assert.equal(state().board,2)}
 }
 g.key('KeyF');assert.equal(state().board,0);assert.equal(state().undoDepth,0);
 console.log(`PASS ${width}x${height}, reduced motion ${reduced}: playthrough, undo, pause, resize/show, idle/cosmetics`);
}
console.log('PASS baseline 120 draws / 11,400 fillRects → after 0 / 0 over 120 idle callbacks; minima 2/3/5');
