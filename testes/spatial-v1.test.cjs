const fs=require('node:fs'),path=require('node:path'),A=require('../js/v1-spatial.js'),F=require('../js/v1-foundation.js'),G=require('../js/v32-geometry.js');
const runTests=function runTests(A,F,G,fixtures){
 const tests=[], metrics=[];const check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e)})}};
 const throws=fn=>{try{fn();return false}catch{return true}};
 const box=(id,x=0,y=0,z=0,w=1,h=1,d=1,rot=0,type='box')=>({id,type,name:id,x,y,z,w,h,d,rot,color:'#123456'});
 function bounds(o){let a=o.rot*Math.PI/180,w=(Math.abs(Math.cos(a))*o.w+Math.abs(Math.sin(a))*o.d)/2,d=(Math.abs(Math.sin(a))*o.w+Math.abs(Math.cos(a))*o.d)/2;return [o.x-w,o.x+w,o.y,o.y+o.h,o.z-d,o.z+d]}
 const rect=new Set(['box','slab','wall','ramp','stairs']);
 function overlap(a,b){if(rect.has(a.type)&&rect.has(b.type))return G.overlap(a,b);let x=bounds(a),y=bounds(b);return [0,2,4].every(i=>x[i]<y[i+1]-1e-5&&x[i+1]>y[i]+1e-5)}
 const inside=o=>[o.x,o.y,o.z].every(Number.isFinite)&&o.y>=-1e-8;
 function brute(m,o,ids,stats={}){stats.exact=0;for(const x of m){if(!inside(x))return true;for(const b of o){if(ids.has(b.id))continue;stats.exact++;if(overlap(x,b))return true}}return false}
 let seed=123456789;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 check('empty index',()=>A.create([],bounds).candidates(box('q')).length===0);
 check('touching bounds retained',()=>A.create([box('a')],bounds).candidates(box('q',1)).length===1);
 check('large terrain not dropped',()=>A.create([box('terrain',0,0,0,1000,1,1000)],bounds).candidates(box('q',400,0,400)).length===1);
 check('excluded selected IDs',()=>A.create([box('a'),box('b')],bounds,new Set(['a'])).candidates(box('q')).map(x=>x.id).join()==='b');
 check('invalid bounds fallback',()=>A.create([box('a')],()=>[NaN]).candidates(box('q')).length===1);
 check('invalid query falls back to all',()=>A.create([box('a'),box('b',99)],o=>o.id==='q'?null:bounds(o)).candidates(box('q')).length===2);
 check('rebuild after mutation',()=>{let o=box('a');let i=A.create([o],bounds);if(i.candidates(box('q',10)).length)return false;o.x=10;return A.create([o],bounds).candidates(box('q',10)).length===1});
 check('no edit from index',()=>{let o=[box('a'),box('b')],s=JSON.stringify(o);A.create(o,bounds).candidates(box('q'));return JSON.stringify(o)===s});
 check('group ids retained incl same names',()=>{let o=[{...box('a'),groupId:'g1',groupName:'same'},{...box('b'),groupId:'g2',groupName:'same'},{...box('c'),groupId:'g1'},box('d')],g=A.groups(o);return g.groups.length===2&&g.groups[0].ids.join()==='a,c'&&g.loose.join()==='d'});
 check('small operations use linear path',()=>{let s={};return A.blocked([box('q')],[box('b')],new Set(),bounds,overlap,inside,s)&&!s.indexed});
 check('negative y blocked',()=>A.blocked([box('q',0,-1)],[],new Set(),bounds,overlap,inside));
 check('randomized broad phase versus exact geometry',()=>{let scenes=40,queries=0,hits=0;for(let k=0;k<scenes;k++){let os=Array.from({length:150},(_,i)=>box('b'+i,(rand()-.5)*50,rand()*8,(rand()-.5)*50,.1+rand()*6,.1+rand()*4,.1+rand()*6,rand()*360,i%3?'box':'sphere'));let idx=A.create(os,bounds);for(let j=0;j<60;j++){let q=box('q',(rand()-.5)*50,rand()*8,(rand()-.5)*50,1+rand()*4,1+rand()*2,1+rand()*4,rand()*360,j%2?'box':'sphere');let a=os.filter(o=>overlap(q,o)).map(o=>o.id).sort(),b=idx.candidates(q).filter(o=>overlap(q,o)).map(o=>o.id).sort();queries++;hits+=a.length;if(a.join()!==b.join())return false}}metrics.push({scenes,queries,exactIntersections:hits});return true});
 check('batch comparisons on 5000 synthetic pieces',()=>{let os=Array.from({length:5000},(_,i)=>box('b'+i,i%100*2,0,Math.floor(i/100)*2,.8,.8,.8));let moved=Array.from({length:64},(_,i)=>box('q'+i,i%32*2,1,Math.floor(i/32)*2,.8,.8,.8));let s={},b={};let got=A.blocked(moved,os,new Set(),bounds,overlap,inside,s),want=brute(moved,os,new Set(),b);metrics.push({scenario:'5000 pieces / 64 translated queries, non-overlapping',indexedExact:s.exact,linearExact:b.exact,indexed:s.indexed});return got===want&&!got&&s.exact<b.exact});
 check('batch blocks real collision',()=>{let os=Array.from({length:100},(_,i)=>box('b'+i,i*2)),m=Array.from({length:8},(_,i)=>box('q'+i,i*2,0,0));return A.blocked(m,os,new Set(),bounds,overlap,inside)===brute(m,os,new Set())});
 const p={version:1,name:'mesh fixture',area:6,textures:[],assets:[],objects:[{...box('a',0,0,0,1,1,1,0,'mesh'),mesh:{v:[[0,0,0],[1,0,0],[0,1,0]],f:[[0,1,2]]},future:{v:2}}]};
 check('mesh roundtrip preserves geometry',()=>F.encode(p)===JSON.stringify(p));
 check('invalid mesh index rejected',()=>{let q=JSON.parse(JSON.stringify(p));q.objects[0].mesh.f[0][2]=3;return throws(()=>F.encode(q))});
 check('invalid mesh vertex rejected',()=>{let q=JSON.parse(JSON.stringify(p));q.objects[0].mesh.v[0][0]=Infinity;return throws(()=>F.encode(q))});
 check('missing mesh rejected',()=>{let q=JSON.parse(JSON.stringify(p));delete q.objects[0].mesh;return throws(()=>F.encode(q))});
 for(const [name,p] of fixtures)check('real fixture spatial equivalence '+name,()=>{const os=p.objects,idx=A.create(os,bounds);let count=0;for(const q of os.slice(0,80)){let a=os.filter(b=>b!==q&&overlap(q,b)).map(x=>x.id).sort(),b=idx.candidates(q).filter(b=>b!==q&&overlap(q,b)).map(x=>x.id).sort();if(a.join()!==b.join())return false;count++}metrics.push({scenario:name,pieces:os.length,queries:count});return true});
 return {tests,metrics};
};
const files=["mundos/v23world2.json","mundos/t00.json","mundos/v31island.json","mundos/v23world1.json"];const fixtures=files.map(f=>[f,JSON.parse(fs.readFileSync(path.join(__dirname,'..',f),'utf8'))]);const r=runTests(A,F,G,fixtures);console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0;
