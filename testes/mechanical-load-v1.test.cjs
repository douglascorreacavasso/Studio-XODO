/* node testes/mechanical-load-v1.test.cjs */
'use strict';
const M=require('../js/v1-materials.js'),A=require('../js/v1-mechanics.js'),R=require('../js/20-runtime.js');
globalThis.XodoMaterials=M;globalThis.XodoMechanics=A;globalThis.Xodo32Geometry=require('../js/v32-geometry.js');globalThis.Xodo33Motion=require('../js/v33-motion.js');
function run(){
 const tests=[],metrics=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e.message)})}},throws=fn=>{try{fn();return false}catch{return true}},near=(a,b)=>Math.abs(a-b)<1e-7;
 const drive=(extra={})=>({version:1,rpm:60,torque:10,radius:.1,resistance:.1,riderMass:2,links:[{kind:'gear',driver:20,driven:40,efficiency:.8}],...extra});
 check('ratio torque and direction',()=>{let d=A.ratedDrive(drive());return d.rpm===-30&&d.torque===16&&near(d.force,160)});
 check('power conservation with losses',()=>{let d=A.ratedDrive(drive());return near(d.power,d.inputPower*.8)});
 check('shaft efficiency',()=>near(A.ratedDrive(drive({links:[{kind:'shaft',efficiency:.5}]})).torque,5));
 check('multi stage power loss',()=>{let d=A.ratedDrive(drive({links:[{kind:'gear',driver:20,driven:40,efficiency:.8},{kind:'belt',driver:40,driven:20,efficiency:.5}]}));return near(d.power,d.inputPower*.4)});
 check('invalid efficiency rejected',()=>throws(()=>A.ratedDrive(drive({links:[{kind:'shaft',efficiency:1.1}]}))));
 check('invalid radius rejected',()=>throws(()=>A.ratedDrive(drive({radius:0}))));
 check('invalid rider mass rejected',()=>throws(()=>A.ratedDrive(drive({riderMass:-1}))));
 check('horizontal vs vertical load',()=>{let h=A.driveLoad(drive(),10,true,0),v=A.driveLoad(drive(),10,true,1);return h.mass===12&&near(h.required,11.76)&&near(v.required,117.6)});
 check('rider overload',()=>A.driveLoad(drive({torque:1}),1,false,1).allowed&&!A.driveLoad(drive({torque:1}),1,true,1).allowed);
 check('zero torque cannot move',()=>!A.driveLoad(drive({torque:0}),0,false,0).allowed);
 const piece=(id,x,z,w,d,extra={})=>({id,name:id,type:'box',x,y:.1,z,w,h:.5,d,rot:0,color:'#888888',textures:{},mass:1,friction:.5,...extra});
 const floor=piece('floor',0,0,12,12,{type:'slab',y:0,h:.1,terrainBase:true}),p=R.profiles[1];
 const world=os=>({version:1,name:'load',area:12,objects:[floor,...os],textures:[],assets:[],portal:{spawn:{x:-3,z:0}},worldRules:{edgePolicy:'barrier'}});
 const lift=(rule={})=>piece('lift',1,0,2,2,{y:.1,h:.4,rule:{action:'move',axis:'y',distance:2,speed:1,...rule}});
 function liftRun(rule,rider=false){let s=R.create(world([lift(rule)]),p);if(rider)Object.assign(s.actor,{x:1,z:0,y:.5,ground:'lift',vy:0});for(let i=0;i<60;i++)R.update(s,1/60,{});return s}
 check('legacy lift unchanged',()=>near(liftRun({}).objects[1].y,1.1));
 check('rated lift speed capped',()=>{let s=liftRun({drive:drive()});metrics.push({ratedLiftY:s.objects[1].y,legacyY:liftRun({}).objects[1].y});return near(s.objects[1].y,.1+Math.PI/10)});
 check('overloaded lift stalls',()=>near(liftRun({drive:drive({torque:.1})}).objects[1].y,.1));
 check('rated lift carries rider',()=>{let s=liftRun({drive:drive()},true);return s.actor.health===100&&near(s.actor.y,s.objects[1].y+.4)&&s.actor.y>.5});
 check('rider overload stalls actual runtime',()=>{let s=liftRun({drive:drive({torque:1})},true);return near(s.objects[1].y,.1)&&near(s.actor.y,.5)});
 check('invalid drive fails closed',()=>near(liftRun({drive:{version:1}}).objects[1].y,.1));
 check('signal gate preserved',()=>near(liftRun({drive:drive(),trigger:'signal',channel:'a'}).objects[1].y,.1));
 function cycle(d){let o={...lift(),rule:{drive:d},motionCycle:{mode:'rider',poses:[[0,0,0],[0,2,0]],speed:1}},s=R.create(world([o]),p);Object.assign(s.actor,{x:1,z:0,y:.5,ground:'lift',vy:0});for(let i=0;i<60;i++)R.update(s,1/60,{});return s}
 check('programmed cycle actual capped progress',()=>{let s=cycle(drive());return near(s.objects[1].y,.1+Math.PI/10)&&near(s.cycle33[0].progress,Math.PI/20)});
 check('programmed cycle overload stalls',()=>near(cycle(drive({torque:.1})).objects[1].y,.1));
 check('native material mass used',()=>{let o=M.apply(piece('load',0,0,1,1),{version:1,...M.presets.steel});o.mass=0;return near(M.loadMass(o),3.9)});
 const load=piece('load',-.5,0,.5,.5,{rule:{action:'push',loadAware:true},mass:100});
 check('legacy push stays permissive',()=>R.pushAllowed({...load,rule:{action:'push'}},p));
 check('load-aware heavy push rejected',()=>!R.pushAllowed(load,p));
 check('load-aware light push allowed',()=>R.pushAllowed({...load,mass:.5},p));
 check('invalid mass rejected',()=>!R.pushAllowed({...load,mass:-1},p));
 check('full footprint supported',()=>R.supportedLoad(load,[floor]));
 check('overhanging footprint blocked',()=>!R.supportedLoad({...load,x:5.9},[floor]));
 check('legacy center support preserved',()=>R.supportedLoad({...load,x:5.9,rule:{action:'push'}},[floor]));
 function push(mass){let o=piece('load',-.5,0,.5,.5,{rule:{action:'push',loadAware:true},mass}),s=R.create(world([o]),p);Object.assign(s.actor,{x:-1.2,y:.1,z:0,vy:0,ground:'floor'});for(let i=0;i<60;i++)R.update(s,1/60,{x:1});return s.objects[1].x}
 check('actual light load moves',()=>push(.5)>-.5);
 check('actual heavy load remains',()=>near(push(100),-.5));
 check('hidden rated mechanism absent',()=>R.create(world([{...lift({drive:drive()}),availability:{minLevel:20}}]),p).moves.length===0);
 check('runtime export preserves configuration',()=>R.exportWorld(world([lift({drive:drive()})])).entities[1].behavior.drive.torque===10);
 return {tests,metrics};
}
module.exports={run};if(require.main===module){const r=run();console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0}
