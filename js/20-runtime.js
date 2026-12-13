
(function(root){'use strict';
const E=1e-5, clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), cp=x=>JSON.parse(JSON.stringify(x)), number=(v,d,a,b)=>Number.isFinite(Number(v))?clamp(Number(v),a,b):d;
const profiles=[{id:'ovo',name:'Ovo / rolamento',diameter:.35,height:.35,speed:.8,step:.06,jump:0},{id:'base',name:'Forma base',diameter:.65,height:.8,speed:1.6,step:.22,jump:.65},{id:'pernas',name:'Com pernas',diameter:.85,height:1.05,speed:2.2,step:.35,jump:1.2},{id:'avancado',name:'Forma avançada',diameter:1.4,height:1.5,speed:2.6,step:.5,jump:1.8}];
// Availability is a runtime policy, independent of DOM and authoring visibility.
const caps=new Set(['legs','wheels','tracks','arms','claw','climb','hands']);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const nat=v=>Number.isSafeInteger(v)&&v>=0;
function context(profile,options={}){
 if(!obj(profile)||!obj(options))throw Error('Invalid availability context');
 const level=options.level??profile.level??0;
 const capabilities=options.capabilities??profile.capabilities??(['pernas','avancado'].includes(profile.id)?['legs']:[]);
 if(!nat(level)||!Array.isArray(capabilities)||!capabilities.every(c=>typeof c==='string'))throw Error('Invalid availability context');
 return {level,capabilities:[...capabilities]};
}
function available(o,context={}){
 if(!obj(o)||!obj(context))throw Error('Invalid availability arguments');
 const level=context.level??0,capabilities=context.capabilities??[];
 if(!nat(level)||!Array.isArray(capabilities)||!capabilities.every(c=>typeof c==='string'))throw Error('Invalid availability context');
 if(o.terrainBase===true)return true;
 if(o.availability!=null&&!obj(o.availability))return false;
 const a=o.availability||{};
 return (!has(a,'minLevel')||nat(a.minLevel)&&level>=a.minLevel)&&
 (!has(a,'capability')||a.capability===''||a.capability===null||caps.has(a.capability)&&capabilities.includes(a.capability));
}
function activeObjects(project,profile,options={}){const ctx=context(profile,options);return project.objects.filter(o=>available(o,ctx))}
// Explicit territorial policy; existing projects without a policy retain legacy behavior.
const edgePolicies=new Set(['legacy','barrier','fall','recover','portal']);
function edgePolicy(project){
 const value=project.worldRules?.edgePolicy;
 if(value===undefined)return 'legacy';
 if(!edgePolicies.has(value))throw Error('Política de limite desconhecida: '+String(value));
 return value;
}
function protectedEdge(s){return s.edgePolicy==='barrier'||s.edgePolicy==='portal'}
function insideTerritory(s,a){const r=s.profile.diameter/2,h=s.area/2-r;return h>=0&&Number.isFinite(a.x)&&Number.isFinite(a.z)&&Math.abs(a.x)<=h+E&&Math.abs(a.z)<=h+E}
function allowsPosition(s,a){return !protectedEdge(s)||insideTerritory(s,a)}
function limitPosition(s,q){if(protectedEdge(s)){const h=s.area/2-s.profile.diameter/2;if(h>=0){q.x=clamp(q.x,-h,h);q.z=clamp(q.z,-h,h)}}return q}
function safeRecovery(s){
 if(s.actor.health<=0)return false;
 const safe=a=>!s.objects.some(o=>(['damage','water','creature'].includes(o.rule?.action)||o.xodoWater)&&overlap(actorBox(a,s.profile),bounds(o)));
 const pos=chooseSpawn({area:s.area,portal:s.portal},s.profile,s.objects,null,safe);
 if(!pos)return false;
 Object.assign(s.actor,{x:pos.x,y:pos.y,z:pos.z,ground:pos.ground,vy:0});
 s.recoveries=(s.recoveries||0)+1;event(s,'recuperacao',pos.ground);return true;
}
// Portal is an explicit local request, never a teleport or economic transaction.
function requestExit(s){
 if(!s||s.actor.dead||!s.spawnFound)return {ok:false,reason:'Sessão indisponível'};
 const p=s.portal,a=s.actor,r=s.profile.diameter/2;
 if(!p||p.kind!=='bidirectional'||typeof p.destination!=='string'||!p.destination.trim()||![p.x,p.z,p.angle,p.width,p.height].every(Number.isFinite)||p.width<=0||p.height<=0)return {ok:false,reason:'Portal não configurado'};
 const angle=p.angle*Math.PI/180,dx=a.x-p.x,dz=a.z-p.z;
 const lateral=dx*Math.cos(angle)-dz*Math.sin(angle),depth=dx*Math.sin(angle)+dz*Math.cos(angle);
 const y=Number.isFinite(p.spawn?.y)?p.spawn.y:(p.elevation||0)+(s.objects.find(o=>o.terrainBase)?.h||0);
 // Conservative aperture: subtract the two 0.125 u jambs from legacy geometry.
 if(Math.abs(lateral)+r>(p.width-.25)/2+E||Math.abs(depth)>Math.max(1,r+.25)||a.y<y-.08||a.y+s.profile.height>y+p.height+E||bodyBlocked(a,s.profile,s.objects))return {ok:false,reason:'Aproxime-se do vão livre do portal'};
 if(s.exitRequest)return {...s.exitRequest};
 s.exitRequest={ok:true,destination:p.destination,transferred:false};event(s,'pedido-saida',p.id||'world-entry');return {...s.exitRequest};
}
function bounds(o){let a=o.rot*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),w=(c*o.w+s*o.d)/2,d=(s*o.w+c*o.d)/2;return [o.x-w,o.x+w,o.y,o.y+o.h,o.z-d,o.z+d]}
function overlap(a,b){return [0,2,4].every(i=>a[i]<b[i+1]-E&&a[i+1]>b[i]+E)}
function local(o,x,z){let a=o.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=x-o.x,dz=z-o.z;return [dx*c-dz*s,dx*s+dz*c]}
function surface(o,x,z,r=0){if(o.xodoSurface)return root.XodoSurfaceContact?.support(o,x,z,r)??null;let [u,v]=local(o,x,z);if(Math.abs(u)>o.w/2-r+E||Math.abs(v)>o.d/2-r+E)return null;if(['sphere','cone','cylinder','hexprism','octprism','pentprism','starprism','rounded','tri','trapezoid'].includes(o.type)){if(['sphere','cone','cylinder'].includes(o.type)&&Math.hypot(u/(o.w/2||1),v/(o.d/2||1))>1-r/Math.min(o.w/2,o.d/2)+E)return null;if(['sphere','cone','tri'].includes(o.type))return null;}if(o.type==='ramp')return o.y+o.h*clamp(.5-v/o.d,0,1);if(o.type==='stairs')return o.y+o.h*clamp(Math.ceil((.5-v/o.d)*5-E),1,5)/5;return o.y+o.h}
function inclineContact(o,x,z,r){let [u,v]=local(o,x,z),a=o.rot*Math.PI/180,rr=r;if(Math.abs(u)>o.w/2+rr-E||Math.abs(v)>o.d/2+rr-E)return null;let zz=clamp(v-rr,-o.d/2,o.d/2),t=clamp(.5-zz/o.d,0,1);return o.y+o.h*(o.type==='stairs'?clamp(Math.ceil(t*5-E),1,5)/5:t)}
function walkSupport(objects,x,z,ceiling,p){let best=null;for(let o of objects){if(nonsolid(o))continue;let y=['ramp','stairs'].includes(o.type)?inclineContact(o,x,z,p.diameter/2):surface(o,x,z,o.xodoSurface?p.diameter/2:0);if(y===null&&['box','slab','wall'].includes(o.type)){let [u,v]=local(o,x,z),r=p.diameter/2;if(Math.hypot(Math.max(0,Math.abs(u)-o.w/2),Math.max(0,Math.abs(v)-o.d/2))<r-E)y=o.y+o.h}if(y!==null&&y<=ceiling+E&&(!best||y>best.y))best={id:o.id,y,o}}return best}
const nonsolid=o=>o.xodoSurface?!root.XodoSurfaceContact?.compiled(o):['water','damage','collect','sensor','creature','socket','smoke','light'].includes(o.rule?.action)&&o.rule?.solid!==true||o.rule?.solid===false;
function actorBox(a,p){let r=p.diameter/2;return [a.x-r,a.x+r,a.y,a.y+p.height,a.z-r,a.z+r]}
function bodyBlocked(a,p,objects,ignore){let B=actorBox(a,p);for(let o of objects){if(o.id===ignore||nonsolid(o))continue;if(o.xodoSurface){if(root.XodoSurfaceContact.blocked(o,a,p))return true;continue}let b=bounds(o);if(!overlap(B,b))continue;if(['box','slab','wall','ramp','stairs'].includes(o.type)&&root.Xodo32Geometry&&!root.Xodo32Geometry.circleBox(a.x,a.z,p.diameter/2,o))continue;if(o.type==='ramp'||o.type==='stairs'){let h=inclineContact(o,a.x,a.z,p.diameter/2);if(h!==null&&a.y>=h-E)continue;}return true}return false}
function support(objects,x,z,ceiling,r=0){let best=null;for(let o of objects){if(nonsolid(o))continue;let y=surface(o,x,z,r);if(y!==null&&y<=ceiling+E&&(!best||y>best.y))best={id:o.id,y,o}}return best}
function motion(o){let r=o.rule||{};return r.action==='move'&&['x','y','z'].includes(r.axis)&&Number.isFinite(+r.distance)&&Number.isFinite(+r.speed)&&+r.speed>0?{axis:r.axis,dist:number(r.distance,0,-15,15),speed:number(r.speed,.5,.05,10)}:null}
function chooseSpawn(project,p,objects,preferred,accept=()=>true){let n=project.area/2,r=p.diameter/2,terrain=objects.find(o=>o.terrainBase),portal=project.portal,points=[],push=(x,z,ceiling=100,source='superfície')=>points.push({x,z,ceiling,source});
if(preferred){let o=objects.find(o=>o.id===preferred&&!nonsolid(o));if(o)push(o.x,o.z,o.y+o.h+.001,'peça selecionada')}
if(portal?.spawn)push(portal.spawn.x,portal.spawn.z,portal.elevation!=null?portal.elevation+(terrain?.h||0)+.4:100,'entrada');
if(terrain)push(0,0,terrain.y+terrain.h+.001,'terreno');
if(terrain){let x=portal?.spawn?.x||0,z=portal?.spawn?.z||0;for(let d of [.5,1,2,3,5,8,12])for(let [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])push(x+a*d,z+b*d,terrain.y+terrain.h+.001,'terreno livre')}
for(let o of objects.filter(o=>!nonsolid(o)&&!o.terrainBase).sort((a,b)=>a.y+a.h-b.y-b.h))push(o.x,o.z,o.y+o.h+.001,'apoio: '+o.name);
for(let q of points){if(!Number.isFinite(q.x)||!Number.isFinite(q.z)||Math.abs(q.x)+r>n+E||Math.abs(q.z)+r>n+E)continue;let sup=support(objects,q.x,q.z,q.ceiling,r);if(!sup)continue;let a={x:q.x,y:sup.y,z:q.z};if(!bodyBlocked(a,p,objects)&&accept(a))return {...a,ground:sup.id,source:q.source}}
return null}
function create(project,profile=profiles[0],preferred=null,options={}){let policy=edgePolicy(project),ctx=context(profile,options),p={...profile},objects=cp(activeObjects(project,p,ctx)),spawn=chooseSpawn(project,p,objects,preferred),actor={x:spawn?.x??0,y:spawn?.y??0,z:spawn?.z??0,vy:0,ground:spawn?.ground??null,health:100,dead:false,score:0};return {area:project.area,edgePolicy:policy,recoveries:0,exitRequest:null,profile:p,context:ctx,objects,actor,spawnFound:!!spawn,spawnSource:spawn?.source||null,t:0,events:[],flags:{},collected:new Set(),visited:new Set(),moves:objects.filter(motion).map(o=>({id:o.id,base:cp(o),offset:0,dir:1})),portal:cp(project.portal||null)}}
function event(s,type,id){s.events.push({t:+s.t.toFixed(2),type,id});if(s.events.length>200)s.events.shift()}
// Opt-in drive and push contracts. Fail closed when marked metadata is invalid.
function loadDrive(o,riding,verticalFraction=0){
 if(o.rule?.drive===undefined)return null;
 try{return root.XodoMechanics.driveLoad(o.rule.drive,root.XodoMaterials.loadMass(o),riding,verticalFraction)}
 catch{return {allowed:false,speed:0}}
}
function pushAllowed(o,p){
 if(o.rule?.loadAware===true){try{return root.XodoMaterials.pushLoad(o,p).allowed}catch{return false}}
 return !o.xodoMaterial||!!root.XodoMaterials?.canPush(o,p);
}
function supportedLoad(o,objects){
 if(o.rule?.loadAware!==true){const s=support(objects,o.x,o.z,o.y+.02,0);return !!s&&Math.abs(s.y-o.y)<.05}
 // Conservative footprint checks: center and corners at the same level.
 const a=o.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return [[0,0],[-1,-1],[-1,1],[1,-1],[1,1]].every(([i,j])=>{
  const u=i*o.w/2,v=j*o.d/2,x=o.x+u*c+v*s,z=o.z-u*s+v*c;
  const q=support(objects,x,z,o.y+.02,0);return !!q&&Math.abs(q.y-o.y)<.05;
 });
}
function moveMechanisms(s,dt){for(let m of s.moves){let o=s.objects.find(o=>o.id===m.id),spec=motion(o);if(!spec||o.rule.trigger==='signal'&&!s.flags[o.rule.channel])continue;let drive=loadDrive(o,s.actor.ground===o.id,spec.axis==='y'?1:0);if(drive&&!drive.allowed)continue;let speed=drive?Math.min(spec.speed,drive.speed):spec.speed;let old=o[spec.axis],lim=Math.abs(spec.dist),sign=Math.sign(spec.dist),progress=clamp(Math.abs(m.offset)+m.dir*speed*dt,0,lim),next=progress*sign;if(progress>=lim)m.dir=-1;else if(progress<=0)m.dir=1;let q={...o,[spec.axis]:m.base[spec.axis]+next},b=bounds(q),r=s.area/2;if(b[0]<-r-E||b[1]>r+E||b[4]<-r-E||b[5]>r+E||b[2]<-E||s.objects.some(k=>k.id!==o.id&&!nonsolid(k)&&overlap(b,bounds(k)))){m.dir*=-1;continue}let riding=s.actor.ground===o.id,delta=q[spec.axis]-old,actor={...s.actor,[spec.axis]:s.actor[spec.axis]+(riding?delta:0)};if((riding&&(!allowsPosition(s,actor)||bodyBlocked(actor,s.profile,s.objects,o.id)))||(!riding&&overlap(actorBox(s.actor,s.profile),b))){m.dir*=-1;continue}o[spec.axis]=q[spec.axis];m.offset=next;if(riding)s.actor[spec.axis]+=delta}}
function update(s,dt,input={}){if(s.actor.dead)return s;dt=number(dt,1/60,0,.05);let a=s.actor,p=s.profile;s.t+=dt;s.motionTime=(s.motionTime??(s.t-dt))+dt*(typeof document!=="undefined"?Number(document.getElementById("v33clockrate")?.value||1):1);root.Xodo33Motion?.step(s,dt);moveMechanisms(s,dt);let grounded=walkSupport(s.objects,a.x,a.z,a.y+.06,p);a.ground=grounded&&Math.abs(a.y-grounded.y)<.07&&a.vy<=0?grounded.id:null;let dx=number(input.x,0,-1,1),dz=number(input.z,0,-1,1),len=Math.hypot(dx,dz)||1;dx=dx/Math.max(1,len)*p.speed*dt;dz=dz/Math.max(1,len)*p.speed*dt;if(root.XodoEnvironment&&s.objects.some(o=>o.xodoWater)){let f=root.XodoEnvironment.flow(s.objects,a,p,dx,dz,dt);dx=f.dx;dz=f.dz;}let ground=s.objects.find(o=>o.id===a.ground);if(ground?.rule?.action==='conveyor'){let r=ground.rule,ang=number(r.direction,0,-360,360)*Math.PI/180;dx+=Math.sin(ang)*number(r.speed,.4,0,5)*dt;dz+=Math.cos(ang)*number(r.speed,.4,0,5)*dt}if(input.jump&&a.ground&&p.jump>0){a.vy=Math.sqrt(2*9.8*p.jump);a.ground=null}for(let [x,z] of [[dx,0],[0,dz]]){let q=limitPosition(s,{...a,x:a.x+x,z:a.z+z});x=q.x-a.x;z=q.z-a.z;let sup=walkSupport(s.objects,q.x,q.z,a.y+(a.ground?p.step:0),p);if(a.ground&&sup&&sup.y>=a.y-p.step){if((x||z)&&sup.o.xodoSurface&&!root.XodoSurfaceContact.allowed(sup.o,q.x,q.z,p))continue;q.y=sup.y;}if(bodyBlocked(q,p,s.objects)&&a.ground&&(x||z)){let hits=s.objects.filter(o=>o.rule?.action==='push'&&overlap(actorBox(q,p),bounds(o)));if(hits.length===1&&pushAllowed(hits[0],p)){let o=hits[0],m={...o,x:o.x+x,z:o.z+z},b=bounds(m),half=s.area/2,rest=s.objects.filter(k=>k!==o);if(b[0]>=-half&&b[1]<=half&&b[4]>=-half&&b[5]<=half&&!rest.some(k=>!nonsolid(k)&&overlap(b,bounds(k)))&&supportedLoad(m,rest)){o.x=m.x;o.z=m.z}}}if(!bodyBlocked(q,p,s.objects)){a.x=q.x;a.z=q.z;a.y=q.y}}
a.vy-=9.8*dt;let target=a.y+a.vy*dt;if(a.vy<=0){let sup=walkSupport(s.objects,a.x,a.z,a.y+.02,p);if(sup&&target<=sup.y){if(a.vy<-7){a.health-=Math.round((-a.vy-7)*9);event(s,'queda',sup.id)}a.y=sup.y;a.vy=0;a.ground=sup.id}else {a.y=target;a.ground=null}}else{let q={...a,y:target};if(bodyBlocked(q,p,s.objects)){a.vy=0}else a.y=target}
for(let o of s.objects){let r=o.rule||{},hit=overlap(actorBox(a,p),bounds(o))||a.ground===o.id;if(r.action==='sensor'&&r.channel&&!s.flags[r.channel]&&s.objects.some(k=>k.rule?.action==='push'&&overlap(bounds(k),bounds(o)))){s.flags[r.channel]=true;event(s,'sinal',r.channel)}if(!hit)continue;if(r.action==='water'&&o.xodoWater?.shore&&!(root.XodoEnvironment?.immersion(o,a,p)>0))continue;if(['damage','water','creature'].includes(r.action)){a.health-=number(r.damage,r.action==='water'?2:10,0,100)*dt;}if(r.action==='collect'&&!s.collected.has(o.id)){s.collected.add(o.id);a.score++;event(s,'coleta',o.id)}if(['sensor','socket'].includes(r.action)&&r.channel&&!s.flags[r.channel]){if(r.action!=='socket'||a.score>=number(r.required,1,0,999)){s.flags[r.channel]=true;event(s,'sinal',r.channel)}}}if(a.y<-3&&s.edgePolicy==='recover'&&a.health>0)safeRecovery(s);if(a.y<-3||a.health<=0){a.dead=true;a.health=0;event(s,'fim','queda ou dano')}s.visited.add(Math.round(a.x*4)+','+Math.round(a.z*4));return s}
// Optional fine window retains world coordinates and refuses silent coarsening.
function gridSpec(area,spacing,window=null){
 if(!Number.isFinite(area)||area<2||area>1000||!Number.isFinite(spacing)||spacing<=0)throw Error('Grade inválida');
 const half=area/2;
 if(window===null){const n=Math.min(160,Math.ceil(area/spacing));return {n,step:area/n,x0:-half,z0:-half,span:area}}
 if(!obj(window)||![window.x,window.z,window.span].every(Number.isFinite)||Math.abs(window.x)>half||Math.abs(window.z)>half||window.span<2||window.span>80)throw Error('Setor inválido');
 const span=Math.min(window.span,area),n=Math.ceil(span/spacing);
 if(n>160)throw Error('Setor excede 160 células por eixo: reduza área ou aumente espaçamento');
 return {n,step:span/n,x0:clamp(window.x-span/2,-half,half-span),z0:clamp(window.z-span/2,-half,half-span),span};
}
// A conservative surface graph: multiple heights per column, static walking edges and optional jump candidates.
function explore(project,p,spacing=.5,query=null,options={}){const active=activeObjects(project,p,options),ids=new Set(active.map(o=>o.id));if(query){const get=query;query=(x,z)=>get(x,z).filter(o=>ids.has(o.id));}project={...project,objects:active};let grid=gridSpec(project.area,spacing,options.gridWindow??null),{n,step,x0,z0}=grid,half=project.area/2,columns=Array.from({length:n*n},()=>[]),nodes=[],objects=project.objects;for(let o of objects)if(o.xodoSurface)root.XodoSurfaceContact?.compiled(o,true);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let x=x0+(i+.5)*step,z=z0+(j+.5)*step;if(Math.abs(x)+p.diameter/2>half||Math.abs(z)+p.diameter/2>half)continue;let ys=[],near=query?query(x,z):objects;for(let o of near){if(nonsolid(o))continue;let y=['ramp','stairs'].includes(o.type)?inclineContact(o,x,z,p.diameter/2):surface(o,x,z,o.xodoSurface?p.diameter/2:Math.min(p.diameter*.20,.15));if(y===null||o.xodoSurface&&!root.XodoSurfaceContact.allowed(o,x,z,p)||ys.some(q=>Math.abs(q-y)<.04)||bodyBlocked({x,y,z},p,near))continue;ys.push(y);let q={i,j,x,y,z,id:nodes.length};nodes.push(q);columns[j*n+i].push(q)}}let sp=project.portal?.spawn||{x:0,z:0},elev=project.objects.some(o=>o.xodoSurface)?(chooseSpawn(project,p,objects)?.y??0):(project.portal?.elevation||0)+(project.objects.find(o=>o.terrainBase)?.h||0),start=nodes.filter(q=>Math.abs(q.y-elev)<.5&&Math.hypot(q.x-sp.x,q.z-sp.z)<step*1.6).sort((a,b)=>Math.hypot(a.x-sp.x,a.z-sp.z)-Math.hypot(b.x-sp.x,b.z-sp.z))[0];let reach=new Set(start?[start.id]:[]),queue=start?[start]:[];for(let k=0;k<queue.length;k++){let a=queue[k];for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let i=a.i+dx,j=a.j+dz;if(i<0||j<0||i>=n||j>=n)continue;for(let b of columns[j*n+i]){if(reach.has(b.id)||Math.abs(a.y-b.y)>p.step+E||bodyBlocked({x:(a.x+b.x)/2,z:(a.z+b.z)/2,y:Math.max(a.y,b.y)},p,query?query((a.x+b.x)/2,(a.z+b.z)/2):objects))continue;reach.add(b.id);queue.push(b)}}}return {nodes,reachable:[...reach],start:start?.id??-1,step,levels:new Set(nodes.map(q=>Math.round(q.y*2)/2)).size,...(options.gridWindow?{grid}: {})}}
function exportWorld(project){for(let o of project.objects)if(o.xodoSurface)root.XodoSurfaceContact?.compiled(o,true);return {schema:'xodo.world.runtime/1',units:'xodo',axis:'Y-up',origin:'center',world:{id:project.id||project.catalogMeta?.id||'custom',name:project.name,area:project.area,entry:cp(project.portal||null),rules:cp(project.worldRules||{}),plan:cp(project.plan||[])},entities:project.objects.map(o=>({id:o.id,name:o.name,shape:o.type,...(o.type==='mesh'&&o.mesh?{mesh:cp(o.mesh)}:{}),...(o.catalogSource?{catalogSource:cp(o.catalogSource)}:{}),...(o.xodoMachine?{experimentalMachine:cp(o.xodoMachine)}:{}),...(o.xodoVegetation?{vegetation:cp(o.xodoVegetation)}:{}),...(o.xodoWater?{experimentalWater:cp(o.xodoWater),...(o.xodoWater.shore?{mesh:cp(o.mesh)}:{})}:{}),...(o.xodoSand?{experimentalSand:cp(o.xodoSand),mesh:cp(o.mesh)}:{}),...(o.xodoSurface?{mesh:cp(o.mesh),surfaceContact:cp(o.xodoSurface),terrainDraft:cp(o.xodoTerrainDraft||null)}:{}),position:[o.x,o.y,o.z],size:[o.w,o.h,o.d],rotationY:o.rot,group:o.groupId||null,material:{color:o.color,pattern:o.patternId||null,textures:cp(o.textures||{}),tileSize:o.tileSize||1,tileMode:o.tileMode||'repeat',facetTextures:cp(o.facetTextures||{})},physics:{solid:!nonsolid(o),mass:o.xodoMaterial&&root.XodoMaterials?root.XodoMaterials.properties(o).mass:o.mass||1,friction:o.xodoMaterial&&root.XodoMaterials?root.XodoMaterials.validate(o.xodoMaterial).staticFriction:o.friction??.5,...(o.xodoMaterial?{experimentalMaterial:cp(o.xodoMaterial)}:{})},behavior:{...cp(o.rule||{}),motionCycle:cp(o.motionCycle||null)},availability:cp(o.availability||{}),economy:cp(o.economy||{}),knowledge:cp(o.knowledge||{}),furniture:cp(o.furniture||null),furnitureId:o.furnitureId||null})),profiles:cp(profiles)}}
const api={profiles,available,context,activeObjects,gridSpec,loadDrive,pushAllowed,supportedLoad,edgePolicy,insideTerritory,allowsPosition,requestExit,bounds,overlap,local,surface,support,walkSupport,bodyBlocked,create,update,explore,exportWorld,nonsolid,motion};if(typeof module!=='undefined')module.exports=api;else root.Xodo30Runtime=api;
})(typeof globalThis!=='undefined'?globalThis:this);

