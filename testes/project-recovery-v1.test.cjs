/* Reproduce: node testes/project-recovery-v1.test.cjs */
'use strict';
const F=require('../js/v1-foundation.js'),A=require('../js/v1-project-library.js');
const fixturePaths=["mundos/v23world2.json","mundos/t00.json","mundos/v31island.json"];
const copy=x=>JSON.parse(JSON.stringify(x));
function mem(){const m=new Map();let tail=Promise.resolve();const b={m,fail:false,write(id,fn){const t=tail.then(()=>{const r=fn(copy(m.get(id)??null));if(b.fail)throw Error('quota/abort');if(r.changed)m.set(id,copy(r.record));return A.summary(r.record)});tail=t.catch(()=>{});return t},async get(id){await tail;return copy(m.get(id)??null)},async list(){await tail;return [...m.values()].map(A.summary)}};return b}
async function run(fixtures){
 const results=[],check=async(name,fn)=>{try{if(!await fn())throw Error('assertion');results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:String(e)})}};
 const throws=async fn=>{try{await fn();return false}catch{return true}};
 const p=fixtures[0];
 async function setup(){let b=mem(),l=A.library(b);await l.save('src',0,p,1);await l.save('src',1,{...p,name:'second'},2);return {b,l}}
 await check('all intact',async()=>{let {l}=await setup(),a=await l.inspect('src');return a.latestIntact===2&&a.revisions.every(r=>r.ok)});
 await check('old damaged current readable',async()=>{let {b,l}=await setup();b.m.get('src').revisions[1].raw+=' ';let a=await l.inspect('src');return a.latestIntact===2&&!a.revisions[1].ok&&(await l.get('src')).project.name==='second'});
 await check('latest damaged selects previous',async()=>{let {b,l}=await setup();b.m.get('src').revisions[0].raw+=' ';let a=await l.inspect('src');return a.latestIntact===1&&!a.revisions[0].ok});
 await check('recover intact head with damaged past',async()=>{let {b,l}=await setup();b.m.get('src').revisions[1].raw+=' ';const before=JSON.stringify(b.m.get('src'));let r=await l.recoverCopy('src','new');await l.save('new',1,{...p,name:'third'});return r.origin.seq===2&&(await l.get('new')).project.name==='third'&&before===JSON.stringify(b.m.get('src'))});
 await check('recover older intact head fallback',async()=>{let {b,l}=await setup();b.m.get('src').revisions[0].checksum='bad';let r=await l.recoverCopy('src','new');return r.origin.seq===1&&(await l.get('new')).raw===F.encode(p)});
 await check('explicit old revision',async()=>{let {l}=await setup();let r=await l.recoverCopy('src','new',1);return r.origin.seq===1});
 await check('explicit corrupted revision rejected',async()=>{let {b,l}=await setup();b.m.get('src').revisions[0].checksum='bad';return await throws(()=>l.recoverCopy('src','new',2))&&!b.m.has('new')});
 await check('all corrupt no destination',async()=>{let {b,l}=await setup();for(let r of b.m.get('src').revisions)r.checksum='bad';return (await l.inspect('src')).latestIntact===null&&await throws(()=>l.recoverCopy('src','new'))&&!b.m.has('new')});
 await check('malformed sequence rejected safely',async()=>{let {b,l}=await setup();b.m.get('src').head=3;return await throws(()=>l.recoverCopy('src','new'))&&!b.m.has('new')});
 await check('same ID forbidden',async()=>{let {l}=await setup();return await throws(()=>l.recoverCopy('src','src'))&&await throws(()=>l.protectCopy('src','src'))});
 await check('existing destination unchanged',async()=>{let {b,l}=await setup();await l.save('new',0,p);let before=JSON.stringify(b.m.get('new'));return await throws(()=>l.recoverCopy('src','new'))&&before===JSON.stringify(b.m.get('new'))});
 await check('protected survives source rotation',async()=>{let {l}=await setup();let pin=await l.protectCopy('src','pin',1);for(let i=2;i<12;i++)await l.save('src',i,{...p,name:'r'+i});return pin.kind==='protected'&&(await l.get('pin')).raw===F.encode(p)&&await throws(()=>l.get('src',1))});
 await check('protected cannot overwrite even same data',async()=>{let {b,l}=await setup();await l.protectCopy('src','pin',1);const before=JSON.stringify(b.m.get('pin'));return await throws(()=>l.save('pin',1,p))&&await throws(()=>l.save('pin',1,{...p,name:'mutated'}))&&before===JSON.stringify(b.m.get('pin'))});
 await check('protected can recover as editable copy',async()=>{let {l}=await setup();await l.protectCopy('src','pin',1);await l.recoverCopy('pin','new');await l.save('new',1,{...p,name:'edited'});return (await l.get('pin')).project.name===p.name&&(await l.get('new')).project.name==='edited'});
 await check('portable backup roundtrip',async()=>{let {l}=await setup(),b=await l.backup('src',1);let dst=A.library(mem());let r=await dst.restoreBackup('restored',copy(b));return r.origin.id==='src'&&r.origin.seq===1&&(await dst.get('restored')).raw===F.encode(p)});
 await check('backup corruption rejected',async()=>{let {l}=await setup(),b=await l.backup('src',1);b.raw+=' ';return await throws(()=>l.restoreBackup('new',b))});
 await check('backup format rejected',async()=>{let {l}=await setup(),b=await l.backup('src',1);b.schema='unknown';return await throws(()=>l.restoreBackup('new',b))});
 await check('backup source validation',async()=>{let {l}=await setup(),b=await l.backup('src',1);b.source.seq=0;return await throws(()=>l.restoreBackup('new',b))});
 await check('backup invalid native data with matching checksum rejected',async()=>{let {l}=await setup(),b=await l.backup('src',1);b.raw=JSON.stringify({...p,area:-1});b.checksum=F.digest(b.raw);return await throws(()=>l.restoreBackup('new',b))});
 await check('restore conflict does not overwrite',async()=>{let {l}=await setup(),b=await l.backup('src',1);return await throws(()=>l.restoreBackup('src',b))&&(await l.get('src')).project.name==='second'});
 await check('quota abort preserves source',async()=>{let {b,l}=await setup(),before=JSON.stringify(b.m.get('src'));b.fail=true;return await throws(()=>l.recoverCopy('src','new'))&&!b.m.has('new')&&before===JSON.stringify(b.m.get('src'))});
 await check('concurrent destination only one winner',async()=>{let {l}=await setup();let r=await Promise.allSettled([l.recoverCopy('src','new',1),l.protectCopy('src','new',2)]);return r.filter(x=>x.status==='fulfilled').length===1});
 await check('backup checksum not authenticity',async()=>{let {l}=await setup(),b=await l.backup('src',1);b.raw=F.encode({...p,name:'changed'});b.checksum=F.digest(b.raw);await l.restoreBackup('new',b);return (await l.get('new')).project.name==='changed'});
 for(let i=0;i<fixtures.length;i++)await check('real backup '+fixturePaths[i],async()=>{let l=A.library(mem()),p=fixtures[i];await l.save('src',0,p);await l.protectCopy('src','pin',1);const backup=await l.backup('pin',1);await l.restoreBackup('new',backup);return (await l.get('new')).raw===F.encode(p)});
 return results;
}
module.exports={run,fixturePaths};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');run(fixturePaths.map(p=>JSON.parse(fs.readFileSync(path.join(__dirname,'..',p),'utf8')))).then(r=>{console.log(JSON.stringify(r,null,2));process.exitCode=r.some(x=>!x.ok)?1:0})}
