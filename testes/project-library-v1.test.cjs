const fs=require('node:fs'),path=require('node:path'),F=require('../js/v1-foundation.js'),api=require('../js/v1-project-library.js');
const runTests=async function runTests(api,F,fixtures){
 const results=[];const check=async(name,fn)=>{try{if(!await fn())throw Error('assertion');results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:String(e)})}};
 const throws=async(fn)=>{try{await fn();return false}catch{return true}};
 const p={version:1,name:'A',area:6,objects:[{id:'a',type:'box',x:0,y:0,z:0,w:1,h:1,d:1,rot:0,color:'#123456'}],textures:[],assets:[],extra:{future:['á',1]}};
 const copy=x=>JSON.parse(JSON.stringify(x));
 function mem(){const m=new Map();let tail=Promise.resolve();const b={m,fail:false,write(id,fn){const t=tail.then(()=>{const r=fn(copy(m.get(id)??null));if(b.fail)throw Error('quota/abort');if(r.changed)m.set(id,copy(r.record));return api.summary(r.record)});tail=t.catch(()=>{});return t},async get(id){await tail;return copy(m.get(id)??null)},async list(){await tail;return [...m.values()].map(api.summary)}};return b}
 await check('native classification',()=>api.format(p)==='native-v1');
 await check('legacy recognized without conversion',()=>api.format({workspace:{scale:3},blocks:[]})==='legacy-blocks');
 await check('unknown format rejected',()=>throws(()=>api.format({version:3})));
 await check('metadata roundtrip',async()=>{let l=api.library(mem());await l.save('a',0,p);return (await l.get('a')).raw===F.encode(p)});
 await check('independent projects same name',async()=>{let l=api.library(mem());await l.save('a',0,p);await l.save('b',0,p);return (await l.list()).length===2});
 await check('history old version',async()=>{let l=api.library(mem());await l.save('a',0,p);await l.save('a',1,{...p,name:'B'});return (await l.get('a',1)).project.name==='A'&&(await l.get('a')).project.name==='B'});
 await check('deduplicate unchanged save',async()=>{let l=api.library(mem());await l.save('a',0,p);return (await l.save('a',1,p)).head===1});
 await check('eight revisions retained',async()=>{let l=api.library(mem());for(let i=0;i<20;i++)await l.save('a',i,{...p,name:String(i)});let r=(await l.list())[0];return r.head===20&&r.revisions.length===8&&r.revisions[7].seq===13&&await throws(()=>l.get('a',12))});
 await check('conflicting writer rejected',async()=>{let l=api.library(mem());await l.save('a',0,p);let r=await Promise.allSettled([l.save('a',1,{...p,name:'B'}),l.save('a',1,{...p,name:'C'})]);return r.filter(x=>x.status==='fulfilled').length===1&&(await l.get('a')).head===2});
 await check('missing project not recreated',async()=>throws(()=>api.library(mem()).save('a',1,p)));
 await check('bad ID rejected',async()=>throws(()=>api.library(mem()).save('../bad',0,p)));
 await check('bad expected revision rejected',async()=>throws(()=>api.library(mem()).save('a',-1,p)));
 await check('invalid native data rejected',async()=>throws(()=>api.library(mem()).save('a',0,{...p,area:1001})));
 await check('quota preserves previous',async()=>{let b=mem(),l=api.library(b);await l.save('a',0,p);b.fail=true;return await throws(()=>l.save('a',1,{...p,name:'B'}))&&(await l.get('a')).seq===1});
 await check('corrupt head rejected, older readable',async()=>{let b=mem(),l=api.library(b);await l.save('a',0,p);await l.save('a',1,{...p,name:'B'});b.m.get('a').revisions[0].raw+=' ';return await throws(()=>l.get('a'))&&(await l.get('a',1)).project.name==='A'&&await throws(()=>l.save('a',2,p))});
 await check('old revision restored by new commit',async()=>{let l=api.library(mem());await l.save('a',0,p);await l.save('a',1,{...p,name:'B'});let r=await l.get('a',1);await l.save('a',r.head,r.project);return (await l.get('a')).seq===3&&(await l.get('a')).project.name==='A'});
 await check('invalid record sequence rejected',async()=>{let b=mem(),l=api.library(b);await l.save('a',0,p);b.m.get('a').head=2;return throws(()=>l.get('a'))});
 await check('no storage API fails explicitly',()=>throws(()=>api.indexedDBBackend(null).list()));
 for(const [name,world] of fixtures)await check('real fixture '+name,async()=>{let l=api.library(mem());await l.save('world',0,world);return (await l.get('world')).raw===JSON.stringify(world)});
 return results;
};
const files=["mundos/v23world2.json","mundos/t00.json","mundos/v31island.json"];const fixtures=files.map(f=>[f,JSON.parse(fs.readFileSync(path.join(__dirname,'..',f),'utf8'))]);runTests(api,F,fixtures).then(r=>{console.log(JSON.stringify(r,null,2));process.exitCode=r.some(x=>!x.ok)?1:0},e=>{console.error(e);process.exitCode=1});
