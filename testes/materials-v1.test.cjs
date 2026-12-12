const A=require('../js/v1-materials.js');globalThis.XodoMaterials=A;globalThis.Xodo32Geometry=require('../js/v32-geometry.js');const R=require('../js/20-runtime.js');
const test=function test(A,R){
 const tests=[],metrics=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e)})}},near=(a,b)=>Math.abs(a-b)<1e-8,throws=fn=>{try{fn();return false}catch{return true}};
 const obj=(type='sphere',d=1)=>({id:'test',type,name:'Material',x:0,y:0,z:0,w:d,h:d,d,rot:0,color:'#123456',textures:{},rule:{action:'push'}});
 const mat=(key,extra={})=>({version:1,...A.presets[key],...extra}),sphere=(key,d=1,extra={})=>A.apply(obj('sphere',d),mat(key,extra));
 check('box volume',()=>A.volume(obj('box',2))===8);
 check('sphere volume',()=>near(A.volume(obj('sphere',2)),4*Math.PI/3));
 check('cylinder volume',()=>near(A.volume(obj('cylinder',2)),2*Math.PI));
 check('cone volume',()=>near(A.volume(obj('cone',2)),2*Math.PI/3));
 check('ramp volume',()=>A.volume(obj('ramp',2))===4);
 check('unknown mesh rejected',()=>throws(()=>A.volume(obj('mesh'))));
 check('negative dimension rejected',()=>throws(()=>A.volume(obj('sphere',-1))));
 check('invalid density rejected',()=>throws(()=>sphere('wood',1,{density:0})));
 check('invalid friction rejected',()=>throws(()=>sphere('wood',1,{staticFriction:3})));
 check('mass cubic scale',()=>near(sphere('steel',2).mass/sphere('steel').mass,8));
 check('weight not mass',()=>near(A.properties(sphere('wood')).weight,sphere('wood').mass*9.8));
 check('apply preserves metadata and does not mutate',()=>{let o={...obj(),extra:{keep:1}},r=A.apply(o,mat('glass'));return !o.xodoMaterial&&r.extra.keep===1&&r.id===o.id});
 check('rolling resistance smaller than sliding',()=>A.resistance(sphere('steel'))<A.resistance(A.apply(obj('box'),mat('steel'))));
 check('incline requires more effort',()=>A.resistance(sphere('wood'),20)>A.resistance(sphere('wood')));
 check('heavy sphere exceeds egg force',()=>!A.canPush(sphere('steel',3),{id:'ovo'}));
 check('advanced can move intermediate sphere',()=>{let s=sphere('steel',2);return !A.canPush(s,{id:'ovo'})&&A.canPush(s,{id:'avancado'})});
 check('old object push behavior unchanged',()=>A.canPush(obj(),{id:'ovo'}));
 check('invalid marked material fails closed',()=>!A.canPush({...obj(),xodoMaterial:{}},{id:'avancado'}));
 check('half submerged sphere',()=>{let r=A.sphereFloat(sphere('wood',2,{density:.5}));return near(r.depth,1)&&near(r.fraction,.5)&&r.state==='float'});
 check('steel sinks',()=>A.sphereFloat(sphere('steel')).state==='sink');
 check('neutral buoyancy',()=>A.sphereFloat(sphere('wood',1,{density:1})).state==='neutral');
 check('buoyancy rejects ellipsoid',()=>throws(()=>A.sphereFloat({...sphere('wood'),w:2})));
 check('impulse inverse mass',()=>near(A.impulse(sphere('steel'),1)/A.impulse(sphere('steel',2),1),8));
 check('pressure',()=>A.pressure(20,2)===10);
 check('invalid pressure',()=>throws(()=>A.pressure(20,0)));
 check('float cap inversion across 99 densities',()=>{let max=0;for(let i=1;i<100;i++){let o=sphere('wood',2,{density:i/100}),r=A.sphereFloat(o),f=Math.PI*r.depth*r.depth*(1-r.depth/3)/A.volume(o);max=Math.max(max,Math.abs(f-i/100))}metrics.push({floatCases:99,maxFractionError:max});return max<1e-10});
 check('force monotonic across 1000 sizes',()=>{let prev=-1;for(let i=1;i<=1000;i++){let f=A.resistance(sphere('steel',i/100));if(f<=prev)return false;prev=f}return true});
 check('runtime export marked metadata only',()=>{let o=sphere('wood'),p={name:'test',area:10,objects:[o,obj('box')],textures:[],assets:[]},e=R.exportWorld(p).entities;return e[0].physics.experimentalMaterial.density===.65&&!e[1].physics.experimentalMaterial});
 // Run the actual kinematic push loop in a level-floor fixture.
 function push(heavy){let floor={...obj('slab',10),id:'floor',x:0,y:0,z:0,h:.1,rule:{},terrainBase:true};let o=A.apply({...obj('box',.5),id:'push',x:.7,y:.1,z:0},mat('wood',{density:heavy?1000:.65}));let p={name:'push',area:10,objects:[floor,o]},s=R.create(p,R.profiles[1]);Object.assign(s.actor,{x:0,y:.1,z:0,vy:0,ground:'floor'});for(let i=0;i<30;i++)R.update(s,1/60,{x:1});return s.objects.find(o=>o.id==='push').x}
 check('actual runtime heavy push blocked',()=>near(push(true),.7));
 check('actual runtime light push allowed',()=>push(false)>.7);
 for(let key of Object.keys(A.presets)){let o=sphere(key,1);metrics.push({preset:key,mass:o.mass,weight:A.properties(o).weight,rollingForce:A.resistance(o),floating:A.sphereFloat(o).state})}
 return {tests,metrics};
};
const r=test(A,R);console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0;
