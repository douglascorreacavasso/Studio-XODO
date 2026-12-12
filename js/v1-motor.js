/* Studio XODÓ V1.0.18 — bounded motor rehearsal and deterministic replay. */
(function(root){const api=(function makeMotor(R){
'use strict';
const E=1e-5,DT=1/60,assert=(ok,m)=>{if(!ok)throw Error(m)},dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),cp=x=>JSON.parse(JSON.stringify(x));
function clone(s){let q=cp(s);q.collected=new Set(s.collected);q.visited=new Set(s.visited);return q}
const MEMORY_MAX=64,COMMAND_MAX=2000;
function memory(){return {version:1,entries:[]}}
function validateMemory(m){
 assert(m?.version===1&&Array.isArray(m.entries)&&m.entries.length<=MEMORY_MAX,'Memória motora inválida');
 let keys=new Set();
 for(let e of m.entries){
  assert(e&&typeof e.key==='string'&&e.key.length<=3000&&!keys.has(e.key)&&typeof e.family==='string'&&e.family.length<=500&&['walk','jump'].includes(e.mode)&&Array.isArray(e.end)&&e.end.length===3&&e.end.every(Number.isFinite)&&Math.hypot(e.end[0],e.end[2])<=3.01&&Math.abs(e.end[1])<=1000,'Entrada motora inválida');
  keys.add(e.key);
  assert(Array.isArray(e.commands)&&e.commands.length<=COMMAND_MAX&&e.commands.every(c=>c&&Number.isFinite(c.x)&&Number.isFinite(c.z)&&Math.hypot(c.x,c.z)<=1+E&&typeof c.jump==='boolean'),'Comandos inválidos');
  assert(e.strategy===null||e.strategy&&[e.strategy.launch,e.strategy.landing].every(v=>Number.isFinite(v)&&v>=0&&v<=1),'Estratégia inválida');
 }
 return m
}
function context(s,target){
 let a=s.actor,p=s.profile,o=s.objects.find(o=>o.id===a.ground),t=s.objects.find(o=>o.id===target.id);
 let shape=q=>[q.type,q.w,q.h,q.d,q.rot,q.xodoSurface?.kind||null];
 let family=JSON.stringify([p.id,p.diameter,p.height,p.speed,p.step,p.jump,o.type,t.type]);
 let key=JSON.stringify([family,shape(o),shape(t),a.x-o.x,a.y-o.y,a.z-o.z,target.x-t.x,target.y-t.y,target.z-t.z,t.x-o.x,t.y-o.y,t.z-o.z,a.vy]);
 return {family,key}
}
function replay(s,commands,target,end,budget){
 let q=clone(s),ticks=0;
 for(let input of commands){if(ticks>=budget)return {ok:false,ticks,reason:'orçamento'};R.update(q,DT,input);ticks++;if(!safe(q))return {ok:false,ticks,reason:'trajetória lembrada insegura'}}
 let a=q.actor,ok=a.ground===target.id&&!!footprint(q,target.id,a.x,a.z)&&Math.hypot(a.x-target.x-end[0],a.z-target.z-end[2])<.0001&&Math.abs(a.y-target.y-end[1])<.0001;
 return {ok,ticks,reason:ok?'ok':'destino lembrado divergente',end:{...a}}
}
function create(project,profile,learned=memory(),context={}){validateMemory(learned);
 assert(project&&Number.isFinite(project.area)&&project.area>=2&&project.area<=1000&&Array.isArray(project.objects)&&project.objects.length<=300,'Ensaio motor: até 300 peças');
 assert(profile&&[profile.speed,profile.diameter,profile.height,profile.step,profile.jump].every(Number.isFinite)&&profile.speed>0&&profile.diameter>0&&profile.height>0&&profile.step>=0&&profile.jump>=0,'Anatomia inválida');
 let runtime=R.create(project,profile,null,context);
 assert(!runtime.objects.some(o=>R.motion(o)||o.motionCycle||['move','conveyor','push','socket'].includes(o.rule?.action)),'Ensaio motor apenas estático');assert(runtime.spawnFound,'Nascimento indisponível');return {version:1,runtime,history:[],ticks:0,attemptTicks:0,memory:cp(learned)};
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
 validateMemory(state.memory);
 let s=state.runtime,p=s.profile,a=s.actor;
 assert(typeof id==='string'&&[x,z].every(Number.isFinite),'Destino inválido');
 let target=footprint(s,id,x,z),trials=[],spent=0,limit=Math.min(18000,100000-state.attemptTicks);
 if(!target)return {ok:false,reason:'apoio ou inclinação incompatível',trials,spent};
 if(!a.ground||!footprint(s,a.ground,a.x,a.z))return {ok:false,reason:'origem sem apoio integral',trials,spent};
 const ctx=context(s,target),remembered=state.memory.entries.find(e=>e.key===ctx.key);
 if(remembered){let q=replay(s,remembered.commands,target,remembered.end,limit);spent+=q.ticks;trials.push({mode:'memory',ok:q.ok,reason:q.reason,ticks:q.ticks,maxY:null});if(q.ok)return {ok:true,mode:remembered.mode,reused:true,target,commands:cp(remembered.commands),end:q.end,trials,spent,ctx,strategy:remembered.strategy}}
 function tryOne(launch,t,jump,strategy=null){
  if(spent>=limit||trials.length>=60)return null;
  let q=attempt(s,launch,t,jump,limit-spent);spent+=q.ticks;trials.push({mode:jump?'jump':'walk',launch:launch&&[launch.x,launch.y,launch.z],target:[t.x,t.y,t.z],ok:q.ok,reason:q.reason,ticks:q.ticks,maxY:q.maxY});
  return q.ok?{ok:true,mode:jump?'jump':'walk',target:t,commands:q.commands,end:q.end,trials,spent,ctx,strategy}:null
 }
 let w=tryOne(null,target,false);if(w)return w;
 if(p.jump<=0)return {ok:false,reason:'anatomia sem salto',trials,spent};
 let len=dist(a,target);if(len<E)return {ok:false,reason:'salto vertical não homologado',trials,spent};
 let dx=(target.x-a.x)/len,dz=(target.z-a.z)/len;
 let launches=[],landings=[];
 for(let d=0;d<=Math.min(len,6)+E;d+=.1){let q=footprint(s,a.ground,a.x+dx*d,a.z+dz*d);if(!q)break;launches.push(q)}
 for(let d=0;d<=Math.min(len,3)+E;d+=.1){let q=footprint(s,id,target.x-dx*d,target.z-dz*d);if(!q)break;landings.push(q)}
 let sample=(v,indices)=>[...new Set(indices.map(i=>Math.max(0,Math.min(v.length-1,i))))].map(i=>v[i]).filter(Boolean);
 const attempted=new Set();
 function candidate(l,t){
  if(!l||!t)return null;
  let k=launches.indexOf(l)+':'+landings.indexOf(t);if(attempted.has(k))return null;attempted.add(k);
  let rise=t.y-l.y;if(rise>p.jump+E)return null;
  let v=Math.sqrt(2*9.8*p.jump),disc=v*v-2*9.8*rise;
  if(disc<0||dist(l,t)>p.speed*(v+Math.sqrt(disc))/9.8+.08)return null;
  return tryOne(l,t,true,{launch:launches.indexOf(l)/Math.max(1,launches.length-1),landing:landings.indexOf(t)/Math.max(1,landings.length-1)});
 }
 if(!launches.length||!landings.length)return {ok:false,reason:'sem pontos de apoio',trials,spent};
 for(let e of state.memory.entries.slice().reverse().filter(e=>e.family===ctx.family&&e.strategy).slice(0,4)){let j=candidate(launches[Math.round(e.strategy.launch*(launches.length-1))],landings[Math.round(e.strategy.landing*(landings.length-1))]);if(j)return {...j,adapted:true}}
 for(let l of sample(launches,[launches.length-1,launches.length-2,launches.length-4,launches.length-7,0]))for(let t of sample(landings,[landings.length-1,landings.length-2,landings.length-4,0])){let j=candidate(l,t);if(j)return j}
 for(let l of sample(launches,[launches.length-3,launches.length-5,launches.length-6,launches.length-8,launches.length-10]))for(let t of sample(landings,[landings.length-3,landings.length-5,landings.length-6,landings.length-1,0])){let j=candidate(l,t);if(j)return j}
 return {ok:false,reason:'nenhuma trajetória validada no orçamento',trials,spent};
}
function move(state,id,x,z){
 assert(state.history.length<100&&state.attemptTicks<100000,'Limite da sessão motora');
 let q=plan(state,id,x,z);state.attemptTicks+=q.spent;
 let entry={target:{id,x,z},ok:q.ok,reason:q.reason||'ok',trials:q.trials,mode:q.mode||null,commands:q.commands||[],reused:!!q.reused,adapted:!!q.adapted};
 if(q.ok){
  let next=clone(state.runtime);for(let input of q.commands){R.update(next,DT,input);if(!safe(next)){entry.ok=false;entry.reason='reprodução insegura';break}}
  if(entry.ok&&JSON.stringify(next.actor)!==JSON.stringify(q.end)){entry.ok=false;entry.reason='reprodução divergente'}
  if(entry.ok){state.runtime=next;state.ticks+=q.commands.length;entry.end={...next.actor};if(q.commands.length<=COMMAND_MAX){let target=footprint(next,id,x,z),a=next.actor;if(target){let e={...q.ctx,mode:q.mode,commands:cp(q.commands),end:[a.x-x,a.y-target.y,a.z-z],strategy:q.strategy??null};if(Math.hypot(e.end[0],e.end[2])<=3.01){state.memory.entries=state.memory.entries.filter(v=>v.key!==e.key);state.memory.entries.push(e);if(state.memory.entries.length>MEMORY_MAX)state.memory.entries.shift()}}}}
 }
 state.history.push(entry);return entry
}
function report(s){return {version:1,profile:s.runtime.profile.id,ticks:s.ticks,attemptTicks:s.attemptTicks,position:{...s.runtime.actor},memoryEntries:s.memory.entries.length,history:cp(s.history)}}
return Object.freeze({create,plan,move,report,footprint,memory,validateMemory});
})(typeof module==='object'&&module.exports?require('./20-runtime.js'):root.Xodo30Runtime);if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoMotor=api;})(globalThis);
