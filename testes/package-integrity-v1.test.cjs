/* node testes/package-integrity-v1.test.cjs */
'use strict';
const A=require('../js/v1-package-integrity.js');
const fixturePaths=["mundos/t00.json","mundos/v23world1.json","mundos/v31island.json"];
const copy=x=>JSON.parse(JSON.stringify(x));
async function run(fixtures,hash){
 const E=A.engine(hash),results=[],check=async(name,fn)=>{try{if(!await fn())throw Error('assertion');results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:e.message})}};
 const throws=async fn=>{try{await fn();return false}catch{return true}};
 const p=fixtures[0],pack=await E.create(p);
 for(let i=0;i<fixtures.length;i++)await check('real package '+fixturePaths[i],async()=>{let e=await E.create(fixtures[i]),r=await E.verify(e,e.manifest.requiredCapabilities);return r.integrity&&!r.publishable&&!r.authenticated&&r.compatibility.compatibleForDeclaredCapabilities&&!r.compatibility.gameCertified});
 for(const k of ['source','runtime','resources','dependencies','diagnostics'])await check('alter section '+k,async()=>{let q=copy(pack);q.sections[k]=q.sections[k].replace(/^./,'!');return throws(()=>E.verify(q))});
 await check('manifest tamper',async()=>{let q=copy(pack);q.manifest.requiredCapabilities.push('fake');return throws(()=>E.verify(q))});
 await check('manifest digest tamper',async()=>{let q=copy(pack);q.manifestSHA256='0'.repeat(64);return throws(()=>E.verify(q))});
 await check('missing section',async()=>{let q=copy(pack);delete q.sections.runtime;return throws(()=>E.verify(q))});
 await check('extra section',async()=>{let q=copy(pack);q.sections.extra='{}';return throws(()=>E.verify(q))});
 await check('unknown schema',async()=>{let q=copy(pack);q.manifest.schema='future';return throws(()=>E.verify(q))});
 await check('publication flag forbidden',async()=>{let q=copy(pack);q.manifest.publishable=true;return throws(()=>E.verify(q))});
 await check('missing capabilities',async()=>{let r=await E.verify(pack,[]);return r.compatibility.missing.includes('xodo.world.runtime/1')&&!r.compatibility.compatibleForDeclaredCapabilities});
 await check('invalid capability list',()=>throws(()=>E.verify(pack,'mesh')));
 await check('native source not altered',async()=>{let b=JSON.stringify(p);await E.create(p);return b===JSON.stringify(p)});
 await check('unresolved actual books and portal',()=>{let d=A.dependencies(p);return d.references.some(r=>r.kind==='book'&&r.state==='unresolved')&&d.references.some(r=>r.kind==='destination'&&r.state==='unresolved')});
 let s=copy(p);s.objects[0].patternId='audit-pattern';s.objects[0].textures={front:'data:image/png;base64,AAAA',back:'missing.png'};s.textures=[{id:'tex',src:'data:image/png;base64,AAAA'}];s.assets=[{id:'asset',objects:[]}];
 await check('embedded and unresolved textures',()=>{let d=A.dependencies(s);return d.references.some(r=>r.state==='embedded-unverified-image')&&d.references.some(r=>r.id==='missing.png'&&r.state==='unresolved')&&d.references.some(r=>r.id==='audit-pattern')});
 await check('global resource inventory',()=>{let d=A.dependencies(s);return d.resources.textures[0]==='tex'&&d.resources.assets[0]==='asset'});
 await check('missing and duplicate resource diagnostics',()=>{let q=copy(s);q.textures.push({id:'tex'},{id:'other'});q.assets.push({id:'broken'});return A.dependencies(q).issues.length===3});
 await check('synthetic resource envelope',async()=>{let r=await E.verify(await E.create(s));return r.integrity&&r.dependencies.resources.textures.includes('tex')});
 await check('invalid digest provider rejected',()=>throws(()=>A.engine(async()=> 'bad').create(p)));
 await check('no authentication assertion',async()=>{let r=await E.verify(await E.create({...p,name:'renamed'}));return r.integrity&&r.authenticated===false});
 return results;
}
module.exports={run,fixturePaths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');run(fixturePaths.map(p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',p),'utf8')))).then(r=>{console.log(JSON.stringify(r,null,2));process.exitCode=r.some(x=>!x.ok)?1:0})}
