'use strict';
const assert=require('node:assert/strict');
const R=require('../js/xodo-body-rig.js');
const data=require('../fabrica_saida/corpos.json');
const part=group=>({group,mesh:{v:[[0,0,0],[0,1,0],[0,0,1]]},source:{kind:'rbox',center:[0,0,0],size:[1,1,1]}});
const model={id:'test',locomotion:'rodas',groups:{wheel:{anim:'roda',pv:[0,0,0]},child:{anim:'garra',pv:[0,0,0],parent:'wheel'}},parts:[part('wheel'),part('child')]};
const rig=R.prepare(model);
let checks=0,groups=0;
for(let j=0;j<50;j++){
  const out=R.pose(rig,{distance:j*.07,gain:0,heading:0,time:j*.1},{height:2,diameter:2});
  for(let i=0;i<3;i++){
    assert.ok(Math.hypot(...out[0].vertices[i].map((v,k)=>v-out[1].vertices[i][k]))<1e-9,'continuous parent rotation');
    checks++;
  }
}
assert.throws(()=>R.prepare({...model,groups:{...model.groups,wheel:{...model.groups.wheel,parent:'child'}}}),/Ciclo/);checks++;
assert.throws(()=>R.prepare({...model,groups:{...model.groups,child:{...model.groups.child,parent:'missing'}}}),/pai ausente/);checks++;
assert.throws(()=>R.prepare({...model,parts:[part('unknown'),part('child')]}),/Grupo ausente/);checks++;
assert.equal(data.length,197);
for(const b of data){
  const parts=b.pecas.map(p=>part(p.j||null));
  groups+=Object.keys(b.grupos||{}).length;
  // Placeholder meshes isolate hierarchy validation from mesh generation.
  R.prepare({id:b.id,locomotion:b.loco,groups:b.grupos,parts});
}
console.log(JSON.stringify({checks,bodies:data.length,groups}));
