/* Studio XODÓ V1.0.18 — bounded motor rehearsal and deterministic replay. */
(function(root){const api=(function makeMotor(R){
'use strict';
const E=1e-5,DT=1/60,assert=(ok,m)=>{if(!ok)throw Error(m)},dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),cp=x=>JSON.parse(JSON.stringify(x));
function clone(s){let q=cp(s);q.collected=new Set(s.collected);q.visited=new Set(s.visited);return q}
function create(project,profile){
 assert(project&&Number.isFinite(project.area)&&project.area>=2&&project.area<=1000&&Array.isArray(project.objects)&&project.objects.length<=300,'Ensaio motor: até 300 peças');
 assert(profile&&[profile.speed,profile.diameter,profile.height,profile.step,profile.jump].every(Number.isFinite)&&profile.speed>0&&profile.diameter>0&&profile.height>0&&profile.step>=0&&profile.jump>=0,'Anatomia inválida');
 assert(!project.objects.some(o=>R.motion(o)||o.motionCycle||['move','conveyor','push','socket'].includes(o.rule?.action)),'Ensaio motor apenas estático');
 let runtime=R.create(project,profile);assert(runtime.spawnFound,'Nascimento indisponível');return {version:1,runtime,history:[],ticks:0,attemptTicks:0};
}
function footprint(s,id,x,z){
 let o=s.objects.find(o=>o.id===id);if(!o||R.nonsolid(o)||R.surface(o,x,z,s.profile.diameter/2)===null)return null;
 let q=R.walkSupport([o],x,z,Infinity,s.profile);if(!q||o.xodoSurface&&!globalThis.XodoSurfaceContact?.allowed(o,x,z,s.profile))return null;
 return {x,z,y:q.y,id};
}
function safe(s){
 let a=s.actor,p=s.profile,r=p.diameter/2;if(a.dead||a.health<100||Math.abs(a.x)+r>s.area/2+E||Math.abs(a.z)+r>s.area/2+E||R.bodyBlocked(a,p,s.objects))return false;
 return !s.objects.some(o=>{if(!['damage','creature','water'].includes(o.rule?.action)&&!o.xodoWater)return false;let b=R.bounds(o);return a.x+r>b[0]&&a.x-r<b[1]&&a.z+r>b[4]&&a.z-r<b[5]&&a.y+p.height>b[2]&&a.y<b[3]});
}
function attempt(s,launch,target,jump,budget){
 let q=clone(s),commands=[],maxY=q.actor.y,reason='tempo excedido',air=false;
 function tick(t,j=false){
  if(commands.length>=budget)return false;
  let a=q.actor,dx=t.x-a.x,dz=t.z-a.z,d=Math.max(dist(a,t),q.profile.speed*DT),input={x:dx/d,z:dz/d,jump:j};
  R.update(q,DT,input);commands.push(input);maxY=Math.max(maxY,a.y);return safe(q);
 }
 function walk(t){
  const limit=Math.min(900,Math.ceil(dist(q.actor,t)/q.profile.speed*60)+30);
  for(let k=0;k<limit;k++){
   if(dist(q.actor,t)<E&&q.actor.ground&&Math.abs(q.actor.y-t.y)<.03)return true;
   if(!tick(t)||!q.actor.ground){reason='perda de apoio, colisão ou risco';return false}
  }reason='caminhada bloqueada';return false
 }
 let ok=false;
 if(!safe(q))reason='origem insegura';
 else if(!jump)ok=walk(target)&&q.actor.ground===target.id;
 else if(!walk(launch)||q.actor.ground!==launch.id)reason='aproximação bloqueada';
 else{
  for(let k=0;k<240;k++){if(!tick(target,k===0)){reason='risco, colisão ou limite';break}
   if(!q.actor.ground)air=true;
   if(air&&q.actor.ground){
    if(q.actor.ground===target.id){ok=walk(target)&&q.actor.ground===target.id&&!!footprint(q,target.id,q.actor.x,q.actor.z);reason=ok?'ok':'apoio de aterrissagem insuficiente'}
    else reason='aterrissagem diferente do alvo';break}
  }
 }
 return {ok,reason:ok?'ok':reason,ticks:commands.length,maxY,commands:ok?commands:[],end:{...q.actor}};
}
function plan(state,id,x,z){
 let s=state.runtime,p=s.profile,a=s.actor;
 assert(typeof id==='string'&&[x,z].every(Number.isFinite),'Destino inválido');
 let target=footprint(s,id,x,z),trials=[],spent=0,limit=Math.min(18000,100000-state.attemptTicks);
 if(!target)return {ok:false,reason:'apoio ou inclinação incompatível',trials,spent};
 if(!a.ground||!footprint(s,a.ground,a.x,a.z))return {ok:false,reason:'origem sem apoio integral',trials,spent};
 function tryOne(launch,t,jump){
  if(spent>=limit||trials.length>=60)return null;
  let q=attempt(s,launch,t,jump,limit-spent);spent+=q.ticks;trials.push({mode:jump?'jump':'walk',launch:launch&&[launch.x,launch.y,launch.z],target:[t.x,t.y,t.z],ok:q.ok,reason:q.reason,ticks:q.ticks,maxY:q.maxY});
  return q.ok?{ok:true,mode:jump?'jump':'walk',target:t,commands:q.commands,end:q.end,trials,spent}:null
 }
 let w=tryOne(null,target,false);if(w)return w;
 if(p.jump<=0)return {ok:false,reason:'anatomia sem salto',trials,spent};
 let len=dist(a,target);if(len<E)return {ok:false,reason:'salto vertical não homologado',trials,spent};
 let dx=(target.x-a.x)/len,dz=(target.z-a.z)/len;
 let launches=[],landings=[];
 for(let d=0;d<=Math.min(len,6)+E;d+=.1){let q=footprint(s,a.ground,a.x+dx*d,a.z+dz*d);if(!q)break;launches.push(q)}
 for(let d=0;d<=Math.min(len,3)+E;d+=.1){let q=footprint(s,id,target.x-dx*d,target.z-dz*d);if(!q)break;landings.push(q)}
 let sample=(v,indices)=>[...new Set(indices.map(i=>Math.max(0,Math.min(v.length-1,i))))].map(i=>v[i]).filter(Boolean);
 for(let l of sample(launches,[launches.length-1,launches.length-2,launches.length-4,launches.length-7,0]))for(let t of sample(landings,[landings.length-1,landings.length-2,landings.length-4,0])){
  let rise=t.y-l.y;if(rise>p.jump+E)continue;
  let v=Math.sqrt(2*9.8*p.jump),disc=v*v-2*9.8*rise;
  if(disc<0||dist(l,t)>p.speed*(v+Math.sqrt(disc))/9.8+.08)continue;
  let j=tryOne(l,t,true);if(j)return j;
 }
 return {ok:false,reason:'nenhuma trajetória validada no orçamento',trials,spent};
}
function move(state,id,x,z){
 assert(state.history.length<100&&state.attemptTicks<100000,'Limite da sessão motora');
 let q=plan(state,id,x,z);state.attemptTicks+=q.spent;
 let entry={target:{id,x,z},ok:q.ok,reason:q.reason||'ok',trials:q.trials,mode:q.mode||null,commands:q.commands||[]};
 if(q.ok){
  let next=clone(state.runtime);for(let input of q.commands){R.update(next,DT,input);if(!safe(next)){entry.ok=false;entry.reason='reprodução insegura';break}}
  if(entry.ok&&JSON.stringify(next.actor)!==JSON.stringify(q.end)){entry.ok=false;entry.reason='reprodução divergente'}
  if(entry.ok){state.runtime=next;state.ticks+=q.commands.length;entry.end={...next.actor}}
 }
 state.history.push(entry);return entry
}
function report(s){return {version:1,profile:s.runtime.profile.id,ticks:s.ticks,attemptTicks:s.attemptTicks,position:{...s.runtime.actor},history:cp(s.history)}}
return Object.freeze({create,plan,move,report,footprint});
})(typeof module==='object'&&module.exports?require('./20-runtime.js'):root.Xodo30Runtime);if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoMotor=api;})(globalThis);
