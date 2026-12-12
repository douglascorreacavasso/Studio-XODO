/* node testes/territory-boundary-v1.test.cjs */
'use strict';
const R=require('../js/20-runtime.js');
globalThis.Xodo32Geometry=require('../js/v32-geometry.js');
globalThis.Xodo33Motion=require('../js/v33-motion.js');
function run(){
 const results=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:String(e.message)})}},throws=f=>{try{f();return false}catch{return true}};
 const p=R.profiles[0],part=(id,x,z,extra={})=>({id,name:id,type:'box',x,y:0,z,w:.5,h:.3,d:.5,rot:0,color:'#777777',textures:{},...extra});
 const floor=part('floor',0,0,{w:4,d:4,terrainBase:true}),portal={id:'exit',kind:'bidirectional',destination:'home',x:0,z:1.8,angle:180,width:1.65,height:2.1,elevation:0,spawn:{x:0,z:1.2,y:.3}};
 const scene=(policy,os=[floor],po={spawn:{x:0,z:0}})=>({version:1,name:'boundary',area:4,objects:os,textures:[],assets:[],portal:po,...(policy===undefined?{}:{worldRules:{edgePolicy:policy}})});
 const step=(s,n,input={})=>{for(let i=0;i<n;i++)R.update(s,1/60,input);return s};
 check('legacy unchanged fall',()=>{let s=step(R.create(scene(),p),600,{x:1});return s.edgePolicy==='legacy'&&s.actor.dead&&s.actor.x>2});
 check('explicit fall',()=>step(R.create(scene('fall'),p),600,{z:-1}).actor.dead);
 for(const [name,input] of [['east',{x:1}],['west',{x:-1}],['north',{z:-1}],['south',{z:1}],['diagonal',{x:1,z:1}]])check('protected '+name,()=>{let s=step(R.create(scene('barrier'),p),600,input);return R.insideTerritory(s,s.actor)&&!s.actor.dead&&s.actor.health===100});
 check('portal mode protected',()=>{let s=step(R.create(scene('portal'),p),600,{z:1});return !s.actor.dead&&R.insideTerritory(s,s.actor)});
 check('different body radii',()=>R.profiles.every(q=>{let s=step(R.create(scene('barrier'),q),600,{x:1});return R.insideTerritory(s,s.actor)&&Math.abs(s.actor.x-(2-q.diameter/2))<.0001}));
 check('unknown policy fails explicitly',()=>throws(()=>R.create(scene('future'),p)));
 check('protected conveyor cannot push actor out',()=>{let belt=part('belt',0,0,{w:4,d:4,terrainBase:true,rule:{action:'conveyor',direction:90,speed:5}});let s=step(R.create(scene('barrier',[belt]),p),300);return !s.actor.dead&&R.insideTerritory(s,s.actor)});
 check('recovery returns to safe spawn',()=>{let s=R.create(scene('recover'),p);s.actor.y=-4;s.actor.ground=null;s.actor.vy=-1;step(s,1);return !s.actor.dead&&s.actor.ground==='floor'&&s.recoveries===1&&s.actor.vy===0&&s.events.some(e=>e.type==='recuperacao')});
 check('recovery preserves score flags and health',()=>{let s=R.create(scene('recover'),p);s.actor.y=-4;s.actor.health=60;s.actor.score=3;s.collected.add('prior');s.flags.a=true;step(s,1);return s.actor.health===60&&s.actor.score===3&&s.collected.has('prior')&&s.flags.a});
 check('recovery does not revive fatal damage',()=>{let s=R.create(scene('recover'),p);s.actor.health=0;s.actor.y=-4;step(s,1);return s.actor.dead&&s.recoveries===0});
 check('no safe surface fails instead of teleporting',()=>{let s=R.create(scene('recover'),p);s.objects=[];s.actor.y=-4;step(s,1);return s.actor.dead&&s.recoveries===0});
 check('hazardous recovery surface rejected',()=>{let s=R.create(scene('recover'),p);s.objects.push(part('hazard',0,0,{y:.3,w:4,d:4,h:1,rule:{action:'damage',solid:false}}));s.actor.y=-4;step(s,1);return s.actor.dead&&s.recoveries===0});
 check('explicit portal request at opening',()=>{let s=R.create(scene('portal',[floor],portal),p),before=JSON.stringify(s.actor),q=R.requestExit(s);return q.ok&&q.destination==='home'&&!q.transferred&&JSON.stringify(s.actor)===before});
 check('portal request idempotent',()=>{let s=R.create(scene('portal',[floor],portal),p);R.requestExit(s);R.requestExit(s);return s.events.filter(e=>e.type==='pedido-saida').length===1});
 check('portal request too far',()=>{let s=R.create(scene('portal',[floor],portal),p);s.actor.z=0;return !R.requestExit(s).ok});
 check('portal aperture too narrow',()=>{let s=R.create(scene('portal',[floor],{...portal,width:.3}),p);return !R.requestExit(s).ok});
 check('portal aperture too low',()=>{let s=R.create(scene('portal',[floor],{...portal,height:.2}),p);return !R.requestExit(s).ok});
 check('portal missing destination',()=>{let s=R.create(scene('portal',[floor],{...portal,destination:''}),p);return !R.requestExit(s).ok});
 check('dead cannot request exit',()=>{let s=R.create(scene('portal',[floor],portal),p);s.actor.dead=true;return !R.requestExit(s).ok});
 check('policy captured independent of author',()=>{let q=scene('barrier'),s=R.create(q,p);q.worldRules.edgePolicy='fall';return s.edgePolicy==='barrier'});
 check('export retains explicit policy',()=>R.exportWorld(scene('recover')).world.rules.edgePolicy==='recover');
 check('actor footprint rejects outside restore position',()=>{let s=R.create(scene('barrier'),p);return !R.allowsPosition(s,{x:1.99,z:0})&&R.allowsPosition(s,{x:1.8,z:0})});
 check('moving platform cannot carry protected actor outside',()=>{let o=part('moving',1.6,0,{w:.3,d:1,h:.3,rule:{action:'move',axis:'x',distance:.25,speed:1}}),s=R.create(scene('barrier',[o],{spawn:{x:1.6,z:0}}),p);return !s.spawnFound||R.insideTerritory(s,step(s,120).actor)});
 return results;
}
module.exports={run};
if(require.main===module){let r=run();console.log(JSON.stringify(r,null,2));process.exitCode=r.some(x=>!x.ok)?1:0}
