globalThis.Xodo32Geometry=require('../js/v32-geometry.js');globalThis.XodoSurfaceContact=require('../js/v1-surface-contact.js');const A=require('../js/v1-motor.js'),R=require('../js/20-runtime.js'),V=require('../js/v1-vegetation.js');
const tests=function tests(A,R,C,V){
 const tests=[],metrics=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e)})}},throws=f=>{try{f();return false}catch{return true}};
 const o=(id,x,z,w,d,extra={})=>({id,name:id,type:'box',x,y:.1,z,w,h:1,d,rot:0,color:'#888888',textures:{},...extra});
 const floor=o('floor',0,0,20,20,{type:'slab',y:0,h:.1,terrainBase:true}),scene=(objects,spawn)=>({version:1,name:'motor',area:20,objects,portal:{spawn},textures:[],assets:[]});
 let bridge=C.bridge(),b=scene([bridge],{x:0,z:-5}),p=R.profiles[2];
 check('bridge across and back without teleport',()=>{let s=A.create(b,p),a=A.move(s,bridge.id,0,5),c=A.move(s,bridge.id,0,-5);metrics.push({bridge:{out:a.ok,back:c.ok,ticks:s.ticks,peak:Math.max(...a.trials.map(t=>t.maxY)),final:s.runtime.actor}});return a.ok&&c.ok&&s.runtime.actor.health===100&&Math.abs(s.runtime.actor.z+5)<1e-5});
 let ramp=o('ramp',0,0,3,8,{type:'ramp',y:.1,h:1.6}),r=scene([floor,ramp],{x:0,z:5});
 check('ramp ascent and descent',()=>{let s=A.create(r,p),a=A.move(s,'ramp',0,-2.5),c=A.move(s,'ramp',0,2.5);metrics.push({ramp:{out:a.ok,back:c.ok,ticks:s.ticks,end:s.runtime.actor,first:a.trials.slice(0,2)}});return a.ok&&c.ok&&s.runtime.actor.health===100});
 check('landing footprint rejects edge',()=>{let s=A.create(b,p);return !A.plan(s,bridge.id,.99,0).ok});
 check('failed trajectory preserves runtime',()=>{let s=A.create(scene([floor,o('tower',0,2,2,2,{h:8})],{x:0,z:-2}),R.profiles[0]),raw=JSON.stringify(A.report(s).position);let a=A.move(s,'tower',0,2);return !a.ok&&JSON.stringify(A.report(s).position)===raw&&s.ticks===0&&s.history.length===1});
 check('missing target rejected',()=>!A.plan(A.create(b,p),'none',0,0).ok);
 check('moving scene refused',()=>throws(()=>A.create(scene([floor,o('belt',0,2,1,2,{rule:{action:'conveyor'}})],{x:0,z:-2}),p)));
 check('hazard strip rejects walking',()=>{let s=A.create(scene([floor,o('water',0,0,20,1,{h:.3,rule:{action:'water',solid:false}})],{x:0,z:-2}),R.profiles[0]);return !A.move(s,'floor',0,2).ok&&s.runtime.actor.health===100});
 check('gap rejects unsupported walk',()=>{let a=o('a',0,-3,2,2,{y:0,h:.1}),b=o('b',0,3,2,2,{y:0,h:.1}),s=A.create(scene([a,b],{x:0,z:-3}),R.profiles[0]);return !A.move(s,'b',0,3).ok});
 let route=V.route(),raw=JSON.stringify(route),trials=[];
 for(let pr of R.profiles){let q={...route,portal:{spawn:{x:0,z:-8-1.2-pr.diameter/2-.05}}};let s=A.create(q,pr),landed=[];for(let step of route.vegetationStudy.steps){let a=A.move(s,step.id,0,step.z);if(!a.ok)break;landed.push(step.id)}if(landed.length===6)A.move(s,'step_5',0,route.vegetationStudy.steps.at(-1).z);trials.push({profile:pr.id,landed,score:s.runtime.actor.score,ticks:s.ticks,attemptTicks:s.attemptTicks,last:s.history.at(-1)?.reason,attempts:s.history.reduce((a,b)=>a+b.trials.length,0)})}
 metrics.push({trunks:trials});
 check('advanced reaches final trunk and treasure',()=>trials[3].landed.length===6&&trials[3].score===1);
 check('egg cannot jump first trunk',()=>trials[0].landed.length===0);
 check('route source unchanged',()=>JSON.stringify(route)===raw);
 check('report serializes replay commands',()=>{let s=A.create(b,p);A.move(s,bridge.id,0,0);let q=JSON.parse(JSON.stringify(A.report(s)));return q.history[0].ok&&q.history[0].commands.length===q.ticks});
 return {tests,metrics}
};
const r=tests(A,R,globalThis.XodoSurfaceContact,V);console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0;
