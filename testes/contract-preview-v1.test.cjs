/* Reproduce: node testes/contract-preview-v1.test.cjs */
'use strict';
const C=require('../js/v1-contract-preview.js');
const copy=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fixturePaths=["mundos/t00.json","mundos/t01.json","mundos/t02.json","mundos/t19.json","mundos/t20.json","mundos/t39.json","mundos/t40.json","mundos/t59.json","mundos/v23world1.json","mundos/v23world3.json","mundos/v31island.json"];
function run(fixtures){
 const results=[];
 const check=(name,fn)=>{try{if(!fn())throw Error('assertion failed');results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:String(e.message)});}};
 const throws=fn=>{try{fn();return false}catch{return true}};
 if(fixtures.length!==fixturePaths.length)throw Error('Missing repository fixtures');
 for(const p of fixtures){
  check('audit '+p.id,()=>{let a=C.audit(p);return !a.errors.length&&!a.warnings.length});
  check('preview '+p.id,()=>{let z=C.preview(p);return same(z.source,p)&&!z.publishable&&z.runtime.entities.length===p.objects.length&&z.runtime.entities.every((e,i)=>e.id===p.objects[i].id)&&same(z.resources.textures,p.textures)&&same(z.resources.assets,p.assets)});
 }
 const p=fixtures[0];
 const changes=[
 ['negative mass',q=>q.objects[0].mass=-1],['string mass',q=>q.objects[0].mass='1'],
 ['outside spawn',q=>q.portal.spawn.x=q.area],['missing spawn z',q=>delete q.portal.spawn.z],
 ['negative level',q=>q.objects[0].availability={minLevel:-1}],['fractional level',q=>q.objects[0].availability={minLevel:1.2}],
 ['negative coins',q=>q.objects[0].economy={coins:-1}],['negative rule reward',q=>q.objects[0].rule={action:'collect',rewardCoins:-1}],
 ['duplicate ID',q=>q.objects.push(copy(q.objects[0]))],['negative width',q=>q.objects[0].w=-1],
 ['malformed availability',q=>q.objects[0].availability=[]],['malformed economy',q=>q.objects[0].economy='bad'],
 ['malformed rule',q=>q.objects[0].rule=3],['numeric action',q=>q.objects[0].rule={action:3}],
 ['numeric capability',q=>q.objects[0].availability={capability:3}],['nonfinite nested',q=>q.future={value:Infinity}]
 ];
 for(const [name,change] of changes)check('reject '+name,()=>{let q=copy(p);change(q);return C.audit(q).errors.length>0&&throws(()=>C.preview(q))});
 check('unknown rule retained',()=>{let q=copy(p);q.objects[1].rule={action:'future-test',payload:{a:1}};let z=C.preview(q);return z.diagnostics.warnings.length===1&&same(z.source.objects[1].rule,q.objects[1].rule)&&!z.publishable});
 check('unknown capability retained',()=>{let q=copy(p);q.objects[1].availability={capability:'future-cap'};let z=C.preview(q);return z.diagnostics.warnings.length===1&&same(z.source.objects[1].availability,q.objects[1].availability)&&!z.publishable});
 check('unknown metadata retained',()=>{let q=copy(p);q.future={example:[1,2,3]};return same(C.preview(q).source.future,q.future)});
 const lock={availability:{minLevel:20,capability:'climb'}};
 for(const [name,o,ctx,expected] of [
 ['egg',lock,{},false],['level only',lock,{level:20},false],['capability only',lock,{level:1,capabilities:['climb']},false],
 ['both',lock,{level:20,capabilities:['climb']},true],['no gate',{}, {},true],['terrain legacy',{...lock,terrainBase:true},{},true],
 ['unknown capability',{availability:{capability:'future'}},{level:100,capabilities:['future']},false],
 ['negative minimum',{availability:{minLevel:-1}},{level:100},false],['malformed gate',{availability:[]},{},false]
 ])check('availability '+name,()=>C.available(o,ctx)===expected);
 check('invalid context rejected',()=>throws(()=>C.available(lock,{level:-1}))&&throws(()=>C.available(lock,{capabilities:'climb'})));
 const m=copy(p);m.objects.push({id:'audit-mesh',name:'Triangle',type:'mesh',x:0,y:2,z:0,w:1,h:1,d:1,rot:0,color:'#123456',mesh:{v:[[0,0,0],[1,0,0],[0,1,0]],f:[[0,1,2]]}});
 m.textures=[{id:'audit-texture',payload:'example'}];m.assets=[{id:'audit-asset',meta:{keep:true}}];
 check('preserve mesh and resources',()=>{let z=C.preview(m);return same(z.runtime.entities.at(-1).mesh,m.objects.at(-1).mesh)&&same(z.resources.textures,m.textures)&&same(z.resources.assets,m.assets)});
 check('copy isolated',()=>{let z=C.preview(m);z.source.objects[0].name='changed';z.runtime.entities.at(-1).mesh.v[0][0]=999;z.resources.assets[0].meta.keep=false;return m.objects[0].name!=='changed'&&m.objects.at(-1).mesh.v[0][0]===0&&m.assets[0].meta.keep});
 check('preview never publishable',()=>fixtures.every(p=>C.preview(p).publishable===false));
 return results;
}
module.exports={run,fixturePaths};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path');
 const results=run(fixturePaths.map(p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',p),'utf8'))));
 console.log(JSON.stringify({total:results.length,passed:results.filter(r=>r.ok).length,results},null,2));
 if(results.some(r=>!r.ok))process.exitCode=1;
}
