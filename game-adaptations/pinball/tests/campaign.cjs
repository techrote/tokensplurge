const assert=require('node:assert/strict'),P=require('../engine.js'),cs=require('../courses.js');
const schedules=[[23,19],[17,27],[23,11]];
for(const [i,c] of cs.entries()){
 const [l,r]=schedules[i];
 for(const active of [false,true]){
  const s=P.create(c);
  let exited=false,n=0;
  for(;n<6500&&s.phase!=='win'&&s.phase!=='loss';n++){
   P.step(s,{launch:s.phase==='ready',left:active&&n%l<8,right:active&&n%r<8},1/120);
   exited ||= s.ball.x<390;
  }
  assert(exited,c.id+' launcher must exit the shooter lane');
  assert.equal(s.phase,active?'win':'loss',c.id+' only deliberate flipper input should win the replay');
  console.log(c.id,active?'win':'loss',s.score,s.balls,n);
 }
}
