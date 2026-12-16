const assert = require('assert');
const P = require('../engine.js');
const course = { width:480,height:720,spawn:{x:240,y:660},drainY:700,goalScore:300,balls:2,
  walls:[{ax:40,ay:40,bx:40,by:680},{ax:440,ay:40,bx:440,by:680}],
  bumpers:[{x:240,y:250,r:24,points:100}], targets:[{id:'gate',x:300,y:350,r:15,points:200}],
  flippers:[{id:'L',x:170,y:620,length:72,rest:.45,active:-.45},{id:'R',x:310,y:620,length:72,rest:2.7,active:3.6}] };
function run(inputs, ticks) { const s=P.create(course); for(let i=0;i<ticks;i++) P.step(s, inputs(i), 1/120); return s; }
// Same input trace produces byte-identical observable state.
const trace=i=>({launch:i===0,left:i%47<9,right:i%61<8,nudge:i%29===0?.35:0});
const a=run(trace,600), b=run(trace,600);
assert.deepStrictEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));
assert.ok(Number.isFinite(a.ball.x)&&Math.hypot(a.ball.vx,a.ball.vy)<=1350.0001,'bounded finite ball');
// A fast downward ball cannot cross a wall capsule in one fixed tick.
let s=P.create(course); s.phase='play'; s.ball={x:55,y:100,vx:-1200,vy:0,r:7}; P.step(s,{},1/120); assert.ok(s.ball.x>=47,'swept/substep wall containment'); assert.ok(s.ball.vx>0,'wall reverses normal momentum');
// Bumper generates score and an outward impulse, and a hit target reaches the objective.
s=P.create(course); s.phase='play'; s.ball={x:240,y:215,vx:0,vy:500,r:7}; P.step(s,{},1/120); assert.ok(s.score>=100&&s.ball.vy<0,'bumper collision impulse');
const targetGoalCourse={...course,goalScore:200};
s=P.create(targetGoalCourse); s.phase='play'; s.ball={x:300,y:330,vx:0,vy:0,r:7}; P.step(s,{},1/120); assert.equal(s.targetHits.gate,true); assert.equal(s.phase,'win');
// Drain consumes one ball and serves a new bounded ball.
s=P.create(course); s.phase='play'; s.ball.y=730; P.step(s,{},1/120); assert.equal(s.balls,1); assert.equal(s.phase,'ready');
console.log('engine traces: deterministic=600 ticks, wall/bumper/target/drain checks passed');
