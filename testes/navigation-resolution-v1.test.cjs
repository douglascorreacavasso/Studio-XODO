/* node testes/navigation-resolution-v1.test.cjs */
'use strict';
globalThis.Xodo32Geometry=require('../js/v32-geometry.js');
const A=require('../js/v1-navigation.js'),R=require('../js/20-runtime.js');
function run(){
 const tests=[],metrics=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e.message)})}},throws=fn=>{try{fn();return false}catch{return true}};
 const p=R.profiles[0],o=(id,x,z,w,d,extra={})=>({id,name:id,type:'box',x,y:.1,z,w,h:2,d,rot:0,color:'#888888',textures:{},...extra});
 const scene=(area,os=[],spawn={x:-1,z:0})=>({version:1,name:'resolution',area,objects:[o('floor',0,0,area,area,{type:'slab',y:0,h:.1,terrainBase:true}),...os],portal:{spawn},textures:[],assets:[],worldRules:{edgePolicy:'barrier'}});
 const a=1000,wallA=o('a',0,-250.3,.3,499.4),wallB=o('b',0,250.3,.3,499.4),world=scene(a,[wallA,wallB]);
 const opt={advanced:true,sector:8};
 check('legacy global scale',()=>R.gridSpec(1000,.25).step===6.25);
 check('fine window retains requested step',()=>{let g=R.gridSpec(1000,.25,{x:-1,z:0,span:8});return g.n===32&&g.step===.25&&g.x0===-5&&g.z0===-4});
 check('sector clipped near northeast border',()=>{let g=R.gridSpec(1000,.25,{x:499,z:-499,span:8});return g.x0===492&&g.z0===-500});
 check('sector clipped near opposite border',()=>{let g=R.gridSpec(1000,.25,{x:-499,z:499,span:8});return g.x0===-500&&g.z0===492});
 check('small whole world',()=>{let g=R.gridSpec(4,.25,{x:0,z:0,span:8});return g.span===4&&g.n===16});
 check('fine budget rejects instead of coarsening',()=>throws(()=>R.gridSpec(1000,.25,{x:0,z:0,span:80})));
 check('invalid sector center rejected',()=>throws(()=>R.gridSpec(1000,.25,{x:600,z:0,span:8})));
 check('sector requires advanced index',()=>throws(()=>A.create(world,p,.25,3,{sector:8})));
 check('fine sector metadata',()=>{let s=A.create(world,p,.25,3,opt),r=A.report(s);return r.resolution.grid.n===32&&r.spacing===.25&&r.resolution.globalStep===6.25&&!r.resolution.fullWorld});
 check('fine graph stays within sector and territory',()=>{let s=A.create(world,p,.25,3,opt),g=s.resolution.grid;return s.nodes.every(q=>q.x>=g.x0&&q.x<=g.x0+g.span&&q.z>=g.z0&&q.z<=g.z0+g.span&&R.insideTerritory(s.runtime,q))});
 check('coarse overview genuinely sampled',()=>{let r=A.overview(world,p,.25);metrics.push({coarse:r});return r.authorOnly&&r.approximate&&r.cells===25600&&r.step===6.25&&r.nodes>0});
 check('fine corridor route physically traversed and returned',()=>{let s=A.create(world,p,.25,3,opt),target=s.nodes.find(n=>n.x===.875&&n.z===.125&&Math.abs(n.y-.1)<1e-5);if(!target)return false;for(let i=0;i<4&&!A.plan(s,target.id);i++)A.explore(s,30);if(!A.plan(s,target.id)||!A.move(s,target.id))return false;let reached={x:s.runtime.actor.x,z:s.runtime.actor.z};let back=A.move(s,s.start);metrics.push({fine:{nodes:s.nodes.length,known:s.known.size,ticks:s.ticks,distance:s.distance,reached,returned:back,health:s.runtime.actor.health,grid:s.resolution.grid}});return reached.x>.8&&back&&!s.halt&&s.runtime.actor.health===100});
 check('coarse graph lacks gap samples',()=>{let g=R.explore(world,p,.25);return !g.nodes.some(n=>Math.abs(n.x)<.5&&Math.abs(n.z)<.3)});
 check('closed corridor refuses route',()=>{let q=scene(1000,[o('wall',0,0,.3,1000)]),s=A.create(q,p,.25,3,opt);for(let i=0;i<4;i++)A.explore(s,50);return !s.halt&&s.nodes.filter(n=>n.x>.5&&Math.abs(n.y-.1)<1e-5).every(n=>!s.visited.has(n.id)&&A.plan(s,n.id)===null)});
 check('blocked wall omitted from fine graph',()=>{let q=scene(1000,[{...wallA,availability:{minLevel:20}},{...wallB,availability:{minLevel:20}}]),s=A.create(q,p,.25,3,opt);return s.runtime.objects.length===1&&s.nodes.some(n=>n.x===.125&&n.z===.875)});
 check('unknown destination remains refused',()=>{let s=A.create(world,p,.25,1,opt),t=s.nodes.find(n=>!s.known.has(n.id));return !!t&&A.plan(s,t.id)===null&&!A.move(s,t.id)});
 check('global author analysis does not mutate actor memory',()=>{let s=A.create(world,p,.25,3,opt),before=JSON.stringify(A.report(s));A.overview(world,p,.25);return before===JSON.stringify(A.report(s))});
 check('original world untouched',()=>{let before=JSON.stringify(world);let s=A.create(world,p,.25,3,opt);A.explore(s,5);return before===JSON.stringify(world)});
 check('fine world source coordinates retained',()=>{let q=scene(1000,[],{x:498,z:-498}),s=A.create(q,p,.25,2,opt);return s.runtime.actor.x>490&&s.runtime.actor.z< -490&&s.nodes.every(n=>n.x>=492&&n.z<=-492)});
 check('hazard excludes fine nodes',()=>{let q=scene(1000,[o('danger',0,0,.5,8,{h:.5,rule:{action:'damage',solid:false}})]),s=A.create(q,p,.25,3,opt);return s.nodes.every(n=>Math.abs(n.x)>=.25+p.diameter/2-1e-5)});
 check('full world fine mode on small scene',()=>A.create(scene(4),p,.25,2,opt).resolution.fullWorld);
 return {tests,metrics};
}
module.exports={run};
if(require.main===module){const r=run();console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0}
