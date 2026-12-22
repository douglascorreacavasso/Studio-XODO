'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const D=require('../js/xodo-world-readiness.js'),catalog=require('../catalogo.json');
const source='a183770fa9eaa242886ed5da1d8c1837edbf078b';
const profiles=['base','pernas','avancado'],level=16;
const groups=['Terrenos de aprendizado','Enigmas físicos','Vila misteriosa','Jardins e coleta','Templo de lava','Fortaleza de chaves',
 'Mundos prioritários','Pilares e rampas','Saltos e plataformas','Túneis e cavernas','Biblioteca perdida','Canais e válvulas'];
const trainGroups=groups.slice(0,6),holdoutGroups=groups.slice(6);
function sample(group){const c=catalog.find(x=>x.category===group&&x.kind==='world');assert.ok(c,group);
 return {id:c.id,theme:group,world:require('../mundos/'+c.id+'.json')};}
const train=trainGroups.map(sample),holdout=holdoutGroups.map(sample);
const model=D.train(train.flatMap(r=>profiles.map(p=>D.measure(r.world,p,level))));
let base=0,learned=0,verified=0,abstained=0;
const comparisons=[];
for(const row of holdout)for(const p of profiles){
 const b=D.recommend(row.world,p,level),l=D.recommend(row.world,p,level,model);
 assert.equal(l.decision,b.decision);
 if(l.result){assert.ok(l.result.ok);assert.ok(l.result.saude===100);verified++;}
 else abstained++;
 base+=b.tested;learned+=l.tested;
 comparisons.push({world:row.id,theme:row.theme,profile:p,baseline:b.tested,learned:l.tested,result:l.decision});
}
assert.throws(()=>D.recommend(train[0].world,'base',level,model),/ajuste/);
const custom={...train[0].world,id:'sem_entrada',portal:null};
assert.equal(D.recommend(custom,'base',level,model).tested,0);
const result={source,profiles,level,train:train.map(({id,theme})=>({id,theme})),holdout:comparisons,totals:{cases:comparisons.length,baseline:base,learned,verified,abstained}};
if(process.argv.includes('--write')){
 const root=path.resolve(__dirname,'..');
 fs.writeFileSync(path.join(root,'mundos-readiness-model.json'),JSON.stringify({source,...model},null,2)+'\n');
 fs.writeFileSync(path.join(root,'testes/world-readiness-result.json'),JSON.stringify(result,null,2)+'\n');
}
console.log(JSON.stringify(result));
