'use strict';
const assert=require('node:assert/strict');
const R=require('../js/20-runtime.js');
global.Xodo30Runtime=R;
const M=require('../js/v33-motion.js');
const obj=(id,x,y,z,w,h,d,more={})=>({id,x,y,z,w,h,d,rot:0,type:'box',...more});
const state=(objects,actor={x:-4,y:0,z:3,ground:null})=>({objects,area:10,actor,profile:{diameter:.2,height:.4},t:1.5,motionTime:1.5});
const clock={mode:'clock',period:1,transition:.01,poses:[[0,0,0],[2,0,0]]};
const rider={mode:'rider',speed:20,poses:[[0,0,0],[2,0,0]]};
let mover=obj('m',0,0,0,.01,1,1,{motionCycle:clock});
M.step(state([mover,obj('wall',.05,0,0,.01,1,1)]),.05);
assert.equal(mover.x,0,'thin wall cannot be skipped');
let platform=obj('p',0,0,0,1,.2,1,{motionCycle:rider});
let s=state([platform],{x:0,y:.2,z:0,ground:'p'});
M.step(s,.05);assert.equal(platform.x,1);assert.equal(s.actor.x,1);
M.step(s,.05);assert.equal(platform.x,2);
s.actor={x:-4,y:0,z:3,ground:null};
M.step(s,.05);M.step(s,.05);assert.equal(platform.x,0);
platform=obj('p',0,.2,0,1,.2,1,{motionCycle:rider});
s=state([obj('floor',0,0,0,9,.2,9),platform],{x:0,y:.4,z:0,ground:'p'});
M.step(s,.05);assert.equal(platform.x,1,'touching floor is allowed');
platform=obj('p',0,0,0,.2,.2,.2,{motionCycle:rider});
s=state([platform,obj('roof',.5,.4,0,.01,.5,1)],{x:0,y:.2,z:0,ground:'p'});
M.step(s,.05);assert.equal(platform.x,0,'rider cannot pass through obstacle');
assert.equal(M.valid({...clock,poses:[[1,0,0],[2,0,0]]}),false);
assert.equal(M.valid({...rider,poses:[[0,0,0],[1,0,0],[2,0,0]]}),false);
assert.equal(M.offset(clock,-1)[0],0);
let seed=123456789;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let hits=0;
for(let i=0;i<100000;i++){
  const a=[0,.2,0,.3,0,.4],b=[0,0,0,0,0,0],d=[];
  for(let k=0;k<3;k++){let x=rand()*4-2;b[2*k]=x;b[2*k+1]=x+.01+rand();d[k]=rand()*4-2}
  const hit=M.swept(a,b,d);
  assert.equal(hit,M.swept(a.map((v,j)=>v+d[j>>1]),b,d.map(v=>-v)),'reverse symmetry '+i);
  for(const t of [0,.25,.5,.75,1])if(R.overlap(a.map((v,j)=>v+d[j>>1]*t),b))assert.ok(hit,'sample false negative '+i);
  if(hit)hits++;
}
console.log(JSON.stringify({cases:100000,hits,misses:100000-hits,regressions:'pass'}));
