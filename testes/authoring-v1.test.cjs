/* node testes/authoring-v1.test.cjs */
'use strict';
const A=require('../js/v1-authoring.js'),Fnd=require('../js/v1-foundation.js'),R=require('../js/20-runtime.js');
function run(F,project){
 const tests=[],metrics=[],check=(name,f)=>{try{if(!f())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e.message)})}},throws=f=>{try{f();return false}catch{return true}};
 const row=F.itens[0],asset=A.catalogAsset(row,F.specs[row[0]]);
 check('complete factory unchanged',()=>F.itens.length===5467&&new Set(F.itens.map(r=>r[0])).size===5467&&Object.keys(F.cats).length===31);
 check('all factory definitions generate valid native geometry',()=>{let count=0;for(const r of F.itens){let a=A.catalogAsset(r,F.specs[r[0]]);Fnd.validate({version:1,name:a.name,area:30,objects:a.objects,textures:[],assets:[]});if(a.objects.some((o,i)=>o.catalogSource.id!==r[0]||o.catalogSource.part!==i))return false;count+=a.objects.length}metrics.push({catalogItems:F.itens.length,geometryParts:count});return true});
 check('stable origin and individual part index',()=>asset.objects.every((o,i)=>o.catalogSource.id===row[0]&&o.catalogSource.part===i));
 check('catalog price not automatic reward',()=>asset.objects.every(o=>!o.economy&&!o.rule));
 check('search by ID',()=>A.filter(F,{query:row[0]}).some(r=>r[0]===row[0]));
 check('search by multiple unaccented words',()=>A.filter(F,{query:'cama rosa'}).some(r=>r[0]===row[0]));
 check('category and rarity intersect',()=>A.filter(F,{category:row[2],rarity:row[5]}).every(r=>r[2]===row[2]&&r[5]===row[5]));
 check('price ordering nonmutating',()=>{const before=F.itens[0][0],x=A.filter(F,{sort:'priceAsc'});return x.every((r,i)=>!i||x[i-1][4]<=r[4])&&F.itens[0][0]===before});
 check('unknown search returns empty',()=>!A.filter(F,{query:'zzzz_0000000'}).length);
 const os=asset.objects.map((o,i)=>({...o,rule:{action:'none',custom:{a:1,b:2}},economy:{price:15}})),ids=os.slice(0,2).map(o=>o.id);
 check('batch updates and preserves unknown nested fields',()=>{let r=A.plan(os,ids,{rule:{custom:{b:3},instructions:'teste'},economy:{coins:2}});return r.changed===2&&r.objects[0].rule.custom.a===1&&r.objects[0].rule.custom.b===3&&r.objects[0].economy.price===15&&r.objects[0].economy.coins===2});
 check('non-selected objects unchanged',()=>A.plan(os,ids,{color:'#123456'}).objects[2]===os[2]);
 check('geometry and source metadata untouched',()=>{let r=A.plan(os,ids,{name:'Novo'});return r.objects[0].w===os[0].w&&r.objects[0].catalogSource.id===row[0]&&os[0].name!=='Novo'});
 check('explicit replacement clears previous rule',()=>!A.plan(os,ids,{rule:{action:'collect'}},true).objects[0].rule.custom);
 check('empty section merge does not clear',()=>A.plan(os,ids,{rule:{}}).objects[0].rule.custom.a===1);
 check('reject protected terrain',()=>throws(()=>A.plan([{...os[0],terrainBase:true}],[os[0].id],{name:'x'})));
 check('reject missing selection without mutation',()=>throws(()=>A.plan(os,['absent'],{name:'x'})));
 check('reject geometry change',()=>throws(()=>A.plan(os,ids,{w:10})));
 check('reject duplicate selection',()=>throws(()=>A.plan(os,[ids[0],ids[0]],{name:'x'})));
 check('reject invalid reward',()=>throws(()=>A.plan(os,ids,{economy:{coins:-1}})));
 check('reject malformed rule',()=>throws(()=>A.plan(os,ids,{rule:'bad'})));
 check('reject dangerous key',()=>throws(()=>A.plan(os,ids,JSON.parse('{"rule":{"__proto__":{"a":1}}}'))));
 check('preserve explicit false and zero',()=>{let r=A.plan(os,ids,{mass:0,castShadow:false,economy:{coins:0}});return r.objects[0].mass===0&&r.objects[0].castShadow===false&&r.objects[0].economy.coins===0});
 check('reject overwriting material-derived mass',()=>throws(()=>A.plan([{...os[0],xodoMaterial:{}}],[ids[0]],{mass:2})));
 check('native roundtrip and runtime export origin',()=>{let p={version:1,name:'test',area:30,objects:asset.objects,textures:[],assets:[]};let q=JSON.parse(Fnd.encode(p));return q.objects[0].catalogSource.id===row[0]&&R.exportWorld(q).entities[0].catalogSource.id===row[0]});
 check('real world edit preserves original',()=>{let id=project.objects.find(o=>!o.terrainBase).id,raw=JSON.stringify(project),r=A.plan(project.objects,[id],{rule:{instructions:'custom'}});return JSON.stringify(project)===raw&&r.objects.find(o=>o.id===id).rule.instructions==='custom'&&Fnd.validate({...project,objects:r.objects})});
 return {tests,metrics};
}
module.exports={run};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),window={};new Function('window',fs.readFileSync(path.join(__dirname,'../js/fabrica-data.js'),'utf8'))(window);const r=run(window.XodoFabrica,JSON.parse(fs.readFileSync(path.join(__dirname,'../mundos/t00.json'),'utf8')));console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0}
