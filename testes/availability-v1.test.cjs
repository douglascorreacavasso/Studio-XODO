/* node testes/availability-v1.test.cjs */
'use strict';
const R=require('../js/20-runtime.js'),N=require('../js/v1-navigation.js'),V=require('../js/v1-perception.js'),M=require('../js/v1-motor.js');
globalThis.Xodo32Geometry=require('../js/v32-geometry.js');
globalThis.Xodo33Motion=require('../js/v33-motion.js');
function run(){
 const results=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:e.message})}},throws=f=>{try{f();return false}catch{return true}};
 const p=R.profiles[0],gate={minLevel:20,capability:'climb'},ctx={level:20,capabilities:['climb']};
 const piece=(id,x,z,extra={})=>({id,name:id,type:'box',x,y:.1,z,w:.5,h:1,d:.5,rot:0,color:'#aaaaaa',textures:{},...extra});
 const floor=piece('floor',0,0,{w:6,d:6,y:0,h:.1,terrainBase:true}),wall=piece('wall',0,0,{d:6,availability:gate}),coin=piece('coin',-1,0,{availability:gate,rule:{action:'collect',solid:false}}),damage=piece('damage',-1,0,{availability:gate,rule:{action:'damage',damage:100,solid:false}}),lamp=piece('lamp',1,0,{availability:gate,rule:{action:'light',solid:false}}),machine=piece('machine',1,1,{availability:gate,rule:{action:'move',axis:'x',distance:.5,speed:1}}),support=piece('support',2,0,{availability:gate,y:0,h:.5});
 const scene=os=>({version:1,name:'gates',area:6,objects:[floor,...os],textures:[],assets:[],portal:{spawn:{x:-1,z:0}}});
 const full=scene([wall,coin,damage,lamp,machine,support]);
 check('default headless gates blocked',()=>R.create(full,p).objects.length===1);
 check('both requirements unlock',()=>R.create(full,p,null,ctx).objects.length===7);
 check('only level blocked',()=>R.create(full,p,null,{level:20}).objects.length===1);
 check('only anatomy blocked',()=>R.create(full,p,null,{capabilities:['climb']}).objects.length===1);
 check('unknown capability blocked',()=>!R.available({availability:{capability:'future'}},{level:99,capabilities:['future']}));
 check('invalid context rejected',()=>throws(()=>R.create(full,p,null,{level:-1})));
 check('fractional gate blocked',()=>!R.available({availability:{minLevel:1.2}},{level:99}));
 check('malformed gate blocked',()=>!R.available({availability:[]},ctx));
 check('terrain exception preserved',()=>R.available({...floor,availability:gate},{}));
 check('legacy legs inferred',()=>R.context(R.profiles[2]).capabilities.includes('legs'));
 check('snapshot context independent',()=>{let q={level:20,capabilities:['climb']},s=R.create(full,p,null,q);q.capabilities.length=0;q.level=0;return s.context.level===20&&s.context.capabilities.includes('climb')&&s.objects.length===7});
 check('source untouched and author sees all',()=>{let before=JSON.stringify(full);R.create(full,p);R.explore(full,p);return JSON.stringify(full)===before&&R.exportWorld(full).entities.length===7});
 check('hidden hazard and coin do nothing',()=>{let s=R.create(full,p);for(let i=0;i<120;i++)R.update(s,1/60,{});return s.actor.health===100&&s.actor.score===0&&!s.collected.size});
 check('unlocked hazard and coin work',()=>{let s=R.create(scene([coin,damage]),p,null,ctx);for(let i=0;i<10;i++)R.update(s,1/60,{});return s.actor.health<100&&s.actor.score===1});
 check('hidden wall no collider',()=>{let s=R.create(full,p);return !R.bodyBlocked({x:0,y:.1,z:0},p,s.objects)});
 check('visible wall collides',()=>{let s=R.create(full,p,null,ctx);return R.bodyBlocked({x:0,y:.1,z:0},p,s.objects)});
 check('hidden moving machinery absent',()=>!R.create(full,p).moves.length&&R.create(full,p,null,ctx).moves.length===1);
 check('hidden support unavailable',()=>R.support(R.create(full,p).objects,2,0,1).id==='floor'&&R.support(R.create(full,p,null,ctx).objects,2,0,1).id==='support');
 check('hidden lamp absent from render input',()=>!R.create(full,p).objects.some(o=>o.id==='lamp'));
 check('direct graph filters hidden wall',()=>{let q=scene([wall]),a=R.explore(q,p,.5),b=R.explore(scene([]),p,.5);return JSON.stringify(a)===JSON.stringify(b)});
 check('query cannot reinsert hidden wall',()=>{let q=scene([wall]),a=R.explore(q,p,.5),b=R.explore(q,p,.5,()=>q.objects);return JSON.stringify(a)===JSON.stringify(b)});
 check('unlocked graph differs',()=>{let q=scene([wall]),a=R.explore(q,p,.5),b=R.explore(q,p,.5,null,ctx);return a.reachable.length>b.reachable.length});
 check('navigation ignores hidden moving machinery',()=>!!N.create(scene([machine]),p,.5,2));
 check('navigation rejects visible moving machinery',()=>throws(()=>N.create(scene([machine]),p,.5,2,{context:ctx})));
 check('motor ignores hidden machinery',()=>M.create(scene([machine]),p).runtime.objects.length===1);
 check('motor rejects visible machinery',()=>throws(()=>M.create(scene([machine]),p,M.memory(),ctx)));
 check('advanced perception memory excludes locked',()=>{let s=N.create(scene([lamp]),p,.5,3,{advanced:true});return !s.seenObjects.has('lamp')});
 check('advanced perception sees unlocked',()=>{let s=N.create(scene([lamp]),p,.5,3,{advanced:true,context:ctx});return s.seenObjects.has('lamp')});
 check('perception occlusion excludes hidden wall in scene snapshot',()=>{let q=scene([wall,lamp]),s=R.create(q,p);return V.visible(V.index(s.objects),[-1,.5,0],[1,.5,0])});
 return results;
}
module.exports={run};
if(require.main===module){let r=run();console.log(JSON.stringify(r,null,2));process.exitCode=r.some(x=>!x.ok)?1:0}
