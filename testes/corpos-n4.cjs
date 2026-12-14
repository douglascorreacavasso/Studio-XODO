'use strict';
const assert=require('node:assert/strict');
const M=require('../js/xodo-body-n4.js'),P=require('../js/player-malhas-core.js');
const bodies=require('../fabrica_saida/corpos.json'),published=require('../fabrica_saida/arvore-corpos-n4.json');
const nodes=M.tree(bodies),byId=new Map(nodes.map(n=>[n.id,n]));
assert.deepEqual(nodes,published.nodes);
assert.deepEqual(nodes.filter(n=>!n.parent).map(n=>n.id),['c_ovo_0']);
for(const n of nodes){let a=n,seen=new Set();while(a.parent){assert(!seen.has(a.id));seen.add(a.id);let p=byId.get(a.parent);assert(p&&p.phase<=a.phase);a=p;}assert.equal(a.id,'c_ovo_0');}
for(const detail of [2,3]){let parts=0,faces=0;for(const body of bodies){const b=M.build(body,detail);assert.equal(b.parts.length,body.pecas.length);assert.deepEqual(b.groups,body.grupos);for(const p of b.parts){const check=P.inspect(p.mesh);assert(check.ok&&check.closed,body.id);assert(p.normals.every(n=>Math.abs(Math.hypot(...n)-1)<1e-6),body.id);parts++;faces+=p.mesh.f.length;}}console.log(JSON.stringify({detail,bodies:bodies.length,parts,faces,tree:nodes.length}));}
