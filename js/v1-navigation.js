/* Studio XODÓ V1.0.16 — known-space walking routes, native runtime. */
(function(root){const api=(function makeNav(R,V){
'use strict';
const assert=(ok,m)=>{if(!ok)throw Error(m)},eps=1e-5,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function create(project,profile,spacing=.5,radius=2,options={}){
 assert(project&&Number.isFinite(project.area)&&project.area>=2&&project.area<=1000&&Array.isArray(project.objects)&&project.objects.length<=(options.advanced?5000:300),'Bancada excede limite de peças');
 assert(profile&&[profile.diameter,profile.height,profile.speed,profile.step].every(Number.isFinite)&&profile.diameter>0&&profile.height>0&&profile.speed>0,'Perfil inválido');
 assert(Number.isFinite(spacing)&&spacing>=.25&&spacing<=10&&Number.isFinite(radius)&&radius>=spacing&&radius<=20,'Grade ou raio inválido');
 if(options.advanced)assert(Number.isFinite(options.fov??360)&&(options.fov??360)>=30&&(options.fov??360)<=360,'Campo visual inválido');
 const n=Math.min(160,Math.ceil(project.area/spacing));assert(options.advanced||n*n*Math.max(1,project.objects.length)<=180000,'Grade excede orçamento; aumente espaçamento');
 if(options.sector!=null)assert(options.advanced&&Number.isFinite(options.sector)&&options.sector>=2&&options.sector<=80,'Setor fino exige índice avançado e lado 2–80 u');
 let runtime=R.create(project,profile,null,options.context??{}),p=runtime.profile,objects=runtime.objects;
 assert(!objects.some(o=>R.motion(o)||o.motionCycle||['conveyor','push','socket'].includes(o.rule?.action)),'Máquinas e objetos móveis ainda não homologados');
 assert(runtime.spawnFound,'Sem nascimento válido');
 let ix=options.advanced?V.index(objects):null,query=ix?((x,z)=>ix.column(x,z,p.diameter/2)):null;
 let gridWindow=options.sector==null?null:{x:runtime.actor.x,z:runtime.actor.z,span:options.sector};
 let graph=R.explore({...project,objects},p,spacing,query,{...runtime.context,gridWindow}),hazards=objects.filter(o=>['water','damage','creature'].includes(o.rule?.action)||o.xodoWater);
 function safe(a){
  if(Math.abs(a.x)+p.diameter/2>project.area/2+eps||Math.abs(a.z)+p.diameter/2>project.area/2+eps)return false;
  let near=query?query(a.x,a.z):objects,sup=R.support(near,a.x,a.z,a.y+eps,p.diameter/2);
  if(!sup||Math.abs(sup.y-a.y)>eps||R.bodyBlocked(a,p,near))return false;
  if(sup.o.xodoSurface&&!globalThis.XodoSurfaceContact?.allowed(sup.o,a.x,a.z,p))return false;
  let r=p.diameter/2;
  return !(ix?near.filter(o=>['water','damage','creature'].includes(o.rule?.action)||o.xodoWater):hazards).some(o=>{let b=R.bounds(o);return a.x+r>b[0]&&a.x-r<b[1]&&a.z+r>b[4]&&a.z-r<b[5]&&a.y+p.height>b[2]&&a.y<=b[3]+eps});
 }
 function segment(a,b){if(Math.abs(a.y-b.y)>eps||Math.abs(a.x-b.x)>eps&&Math.abs(a.z-b.z)>eps)return false;let steps=Math.max(1,Math.ceil(dist(a,b)/Math.min(.1,p.diameter/4)));for(let k=0;k<=steps;k++){let t=k/steps;if(!safe({x:a.x+(b.x-a.x)*t,y:a.y,z:a.z+(b.z-a.z)*t}))return false}return true}
 let nodes=graph.nodes.filter(safe),byId=new Map(nodes.map(q=>[q.id,q])),columns=new Map();
 for(let q of nodes){let k=q.i+','+q.j;if(!columns.has(k))columns.set(k,[]);columns.get(k).push(q)}
 let start=nodes.filter(q=>Math.abs(q.y-runtime.actor.y)<eps).sort((a,b)=>dist(a,runtime.actor)-dist(b,runtime.actor)).find(q=>dist(q,runtime.actor)<=graph.step*1.5&&safe(runtime.actor)&&segment(runtime.actor,{x:q.x,y:q.y,z:runtime.actor.z})&&segment({x:q.x,y:q.y,z:runtime.actor.z},q));
 assert(start,'Sem ligação nivelada entre nascimento e grade');
 let edges=new Map();for(let a of nodes)edges.set(a.id,[]);
 for(let a of nodes)for(let [dx,dz] of [[1,0],[0,1]])for(let b of columns.get((a.i+dx)+','+(a.j+dz))||[])if(segment(a,b)){edges.get(a.id).push(b.id);edges.get(b.id).push(a.id)}
 const s={...(graph.grid?{resolution:{mode:'local-sector',grid:{...graph.grid},globalStep:R.gridSpec(project.area,spacing).step,fullWorld:graph.grid.span===project.area}}:{}),ix,vision:!!ix,fov:options.fov??360,heading:0,seenObjects:new Map(),nearest:null,profile:p,area:project.area,spacing:graph.step,radius,nodes,byId,edges,runtime,start:start.id,current:null,known:new Set(),visited:new Set(),discoveries:[],distance:0,ticks:0,halt:null,route:[]};
 if(!drive(s,{x:start.x,y:start.y,z:runtime.actor.z})||!drive(s,start))throw Error('Conector inicial falhou no runtime');
 s.current=start.id;reveal(s);return s;
}
// Author-only coarse overview, not added to agent memory or planning graph.
function overview(project,profile,spacing=.5,context={}){
 assert(project&&Number.isFinite(project.area)&&project.area>=2&&project.area<=1000&&Array.isArray(project.objects)&&project.objects.length<=5000,'Bancada excede limite de peças');
 assert(profile&&[profile.diameter,profile.height,profile.speed,profile.step].every(Number.isFinite)&&profile.diameter>0&&profile.height>0&&profile.speed>0,'Perfil inválido');
 assert(Number.isFinite(spacing)&&spacing>=.25&&spacing<=10,'Grade inválida');
 const source=JSON.parse(JSON.stringify(project)),objects=R.activeObjects(source,profile,context),ix=V.index(objects);
 const g=R.explore({...source,objects},profile,spacing,(x,z)=>ix.column(x,z,profile.diameter/2),context);
 return {authorOnly:true,approximate:true,step:g.step,cells:R.gridSpec(project.area,spacing).n**2,nodes:g.nodes.length,reachable:g.reachable.length,levels:g.levels};
}
function reveal(s){let a=s.runtime.actor,eye=[a.x,a.y+s.profile.height*.8,a.z];if(s.vision){let scan=V.scan(s.ix,a,s.profile,{radius:s.radius,heading:s.heading,fov:s.fov});s.nearest=scan.nearest;for(let o of scan.objects){let prior=s.seenObjects.get(o.id);s.seenObjects.set(o.id,{...o,first:prior?.first??s.ticks,last:s.ticks})}}for(let q of s.nodes)if(Math.abs(q.y-a.y)<eps&&dist(a,q)<=s.radius+eps&&!s.known.has(q.id)&&(!s.vision||q.id===s.current||V.field(eye,[q.x,eye[1],q.z],s.heading,s.fov,s.radius)&&V.visible(s.ix,eye,[q.x,eye[1],q.z]))){s.known.add(q.id);s.discoveries.push({id:q.id,tick:s.ticks})}if(s.current!==null)s.visited.add(s.current)}
function search(s,accept){let queue=[s.current],parent=new Map([[s.current,null]]);for(let k=0;k<queue.length;k++){let a=queue[k];if(accept(a)){let path=[];for(let i=a;i!==null;i=parent.get(i))path.push(i);return path.reverse()}for(let b of s.edges.get(a)||[])if(s.known.has(b)&&!parent.has(b)){parent.set(b,a);queue.push(b)}}return null}
function plan(s,target){return !s.known.has(target)||s.current===null?null:search(s,id=>id===target)}
function drive(s,target){let a=s.runtime.actor,p=s.profile,beforeHealth=a.health,limit=Math.ceil(dist(a,target)/p.speed*60)+30;
 for(let i=0;i<limit;i++){let dx=target.x-a.x,dz=target.z-a.z,l=Math.hypot(dx,dz);if(l<eps&&Math.abs(a.y-target.y)<eps)return true;
 if(s.ticks>=300000){s.halt='limite de ciclos';return false}
 let x=a.x,z=a.z;if(l>eps)s.heading=Math.atan2(dx,dz);R.update(s.runtime,1/60,{x:dx/Math.max(l,p.speed/60),z:dz/Math.max(l,p.speed/60)});s.ticks++;s.distance+=Math.hypot(a.x-x,a.z-z);
 if(a.dead||a.health<beforeHealth||Math.abs(a.y-target.y)>.05){s.halt='dano ou perda de apoio';return false}}
 s.halt='trajeto bloqueado no runtime';return false}
function move(s,target){if(s.halt)return false;let path=plan(s,target);if(!path)return false;s.route=path.slice();for(let id of path.slice(1)){if(!drive(s,s.byId.get(id)))return false;s.current=id;try{reveal(s)}catch(e){s.halt=e.message;return false}}return true}
function explore(s,limit=1){assert(Number.isInteger(limit)&&limit>=1&&limit<=100,'Limite de exploração inválido');for(let i=0;i<limit&&!s.halt;i++){let p=search(s,id=>!s.visited.has(id));if(!p||!move(s,p.at(-1)))break}return s}
function look(s,heading){if(!s.vision||!Number.isFinite(heading))throw Error('Visão avançada necessária');s.heading=heading;reveal(s);return s}
function report(s){return {version:1,...(s.resolution?{resolution:JSON.parse(JSON.stringify(s.resolution))}:{}),...(s.vision?{perception:{fov:s.fov,heading:s.heading,nearest:s.nearest,objects:[...s.seenObjects.values()],index:{...s.ix.stats}}}:{}),profile:s.profile.id,spacing:s.spacing,radius:s.radius,nodes:s.nodes.length,known:[...s.known],knownPositions:[...s.known].map(id=>({...s.byId.get(id)})),visited:[...s.visited],discoveries:JSON.parse(JSON.stringify(s.discoveries)),distance:s.distance,energyEstimate:s.distance*(1+s.profile.diameter),ticks:s.ticks,health:s.runtime.actor.health,halt:s.halt,position:{x:s.runtime.actor.x,y:s.runtime.actor.y,z:s.runtime.actor.z},route:s.route.slice()}}
return Object.freeze({create,plan,move,explore,report,look,overview});
})(typeof module==='object'&&module.exports?require('./20-runtime.js'):root.Xodo30Runtime,typeof module==='object'&&module.exports?require('./v1-perception.js'):root.XodoPerception);if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoNavigation=api;})(globalThis);
