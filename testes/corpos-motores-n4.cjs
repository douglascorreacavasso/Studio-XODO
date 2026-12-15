'use strict';
const assert=require('node:assert/strict'),M=require('../js/xodo-body-n4.js'),R=require('../js/xodo-body-rig.js'),data=require('../fabrica_saida/corpos.json');
let poses=0,vertices=0,rigidChecks=0,animated=0,staticBodies=[],types={};
const profile={diameter:.65,height:1.2},distance=(a,b)=>Math.hypot(...a.map((x,k)=>x-b[k]));
for(const b of data){const rig=R.prepare(M.build(b,1)),set=new Set(rig.motors.map(m=>m.type));if(rig.root)set.add('root-tilt');if([...set].some(x=>x!=='static'))animated++;else staticBodies.push(b.id);
for(const type of set)types[type]=(types[type]||0)+1;
const rest=R.pose(rig,{distance:0,gain:0,heading:0,time:0},profile);
for(let j=0;j<12;j++){const ps=R.pose(rig,{distance:j*.12,gain:j?1:0,heading:j*.5,time:j*.037},profile);poses++;
for(let i=0;i<ps.length;i++){const p=ps[i];for(const v of p.vertices){vertices++;assert.ok(v.every(Number.isFinite)&&Math.hypot(v[0],v[2])<=.325+1e-8&&v[1]>=-1e-8&&v[1]<=1.2+1e-8,b.id);}
assert.ok(Math.abs(distance(p.vertices[0],p.vertices[1])-distance(rest[i].vertices[0],rest[i].vertices[1]))<1e-8,b.id+' rigid');rigidChecks++;}}
}
const expected=['wheel','track-roller','leg','arm','claw','rotor','wing','segment','ball','spring','tail','fin','root-tilt'];for(const x of expected)assert.ok(types[x],x);
for(const b of data.filter(b=>/^c_drone_/.test(b.id))){const model=M.build(b,1);for(let i=0;i<model.parts.length;i++)if(model.parts[i].source.rotor)assert.deepEqual(model.parts[i].source.center,b.pecas[i-1].p);}
let m=R.state();R.advance(m,0,.05,.05,true,1);let before=m.rotorPhase;R.advance(m,0,0,.05,false,1);assert.ok((m.rotorPhase-before+2*Math.PI)%(2*Math.PI)>0);assert.ok(m.gain>0);
console.log(JSON.stringify({bodies:data.length,animated,staticBodies,types,poses,vertices,rigidChecks},null,2));
