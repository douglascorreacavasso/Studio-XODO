(function(root){'use strict';
const runtime=typeof module!=='undefined'?require('./20-runtime.js'):root.Xodo30Runtime;
if(typeof module!=='undefined'){
 root.Xodo32Geometry=require('./v32-geometry.js');
 root.Xodo33Motion=require('./v33-motion.js');
}
const SCHEMA='xodo.editor.readiness/1',DIRECTIONS=[[1,0],[0,1],[-1,0],[0,-1]],MAX_RUNS=384;
const keyOK=x=>typeof x==='string'&&/^[a-z0-9_-]{1,64}$/i.test(x);
function profile(id){
 const p=runtime.profiles.find(x=>x.id===id);
 if(!p)throw Error('Perfil de simulação desconhecido');
 return {...p,capabilities:p.capabilities||(p.id==='pernas'||p.id==='avancado'?['legs']:[])};
}
function projected(world,id,level){
 if(!keyOK(world?.id)||!Array.isArray(world.objects)||world.objects.length>2500||!Number.isFinite(world.area)||world.area<2||world.area>1000||
    !Number.isInteger(level)||level<0||level>999)throw Error('Mundo ou nível de teste inválido');
 const p=profile(id);
 return {p,w:{...world,objects:world.objects.filter(o=>o.terrainBase||
       level>=(o.availability?.minLevel||0)&&(!o.availability?.capability||p.capabilities.includes(o.availability.capability)))}};
}
function start(w,p){
 const s=runtime.create(w,p),entry=w.portal?.spawn;
 const valid=entry&&s.spawnFound&&s.spawnSource==='entrada'&&Math.hypot(s.actor.x-entry.x,s.actor.z-entry.z)<.05;
 return valid?s:null;
}
function features(w,p,s,dir){
 const [x,z]=DIRECTIONS[dir],a=s.actor;let clear=0,height=0;
 for(const distance of [.55,1.1,1.65,2.2]){
  const v={...a,x:a.x+x*distance,z:a.z+z*distance};
  const support=runtime.support(w.objects,v.x,v.z,a.y+p.step,0);
  if(support&&!runtime.bodyBlocked({...v,y:support.y},p,w.objects)&&Math.abs(a.y-support.y)<=p.step+.04){clear++;height=Math.max(height,Math.abs(a.y-support.y));}
 }
 return {clear,height,key:[p.id,clear,height>.07?'degrau':'plano'].join(':')};
}
function testRoute(w,p,dir){
 const s=start(w,p);if(!s)return {ok:false,motivo:'entrada_não_confirmada'};
 const [x,z]=DIRECTIONS[dir],at={...s.actor},n=Math.ceil(2.2/p.speed*60),f=features(w,p,s,dir);
 let gy=at.y;
 for(let i=0;i<n;i++){runtime.update(s,1/60,{x,z});gy=Math.max(gy,s.actor.y);}
 const outward=Math.hypot(s.actor.x-at.x,s.actor.z-at.z);
 const supported=Boolean(s.actor.ground)&&s.actor.health===100&&!s.actor.dead;
 for(let i=0;i<n+1;i++)runtime.update(s,1/60,{x:-x,z:-z});
 const drift=Math.hypot(s.actor.x-at.x,s.actor.z-at.z);
 const ok=supported&&outward>=1.95&&drift<=.25&&Boolean(s.actor.ground)&&s.actor.health===100&&!s.actor.dead&&Math.abs(s.actor.y-at.y)<.18;
 return {ok,motivo:ok?'ida_e_volta_medidas':'não_confirmado',direcao:dir,distancia:outward,
  erro_volta:drift,altura:gy-at.y,saude:s.actor.health,contexto:f.key};
}
function measure(world,id,level){
 const {p,w}=projected(world,id,level),s=start(w,p);
 return {world:world.id,profile:id,level,entry:Boolean(s),rows:s?DIRECTIONS.map((_,i)=>testRoute(w,p,i)):[]};
}
function train(measurements){
 if(!Array.isArray(measurements)||measurements.length>MAX_RUNS)throw Error('Limite de experiências');
 const seen=new Set(),edges=Object.create(null);
 for(const x of measurements){
  if(!keyOK(x.world)||!keyOK(x.profile)||!Number.isInteger(x.level)||!Array.isArray(x.rows)||x.rows.length>4)throw Error('Experiência inválida');
  const id=[x.world,x.profile,x.level].join(':');if(seen.has(id))throw Error('Experiência duplicada');seen.add(id);
  for(const r of x.rows){
   if(typeof r.contexto!=='string'||r.contexto.length>80||typeof r.ok!=='boolean')throw Error('Resultado inválido');
   const e=edges[r.contexto]??=[0,0];e[0]+=1;e[1]+=Number(r.ok);
  }
 }
 return {schema:SCHEMA,trainingWorlds:[...new Set(measurements.map(x=>x.world))],edges};
}
function recommend(world,id,level,model=null){
 const {p,w}=projected(world,id,level),s=start(w,p);
 if(!s)return {decision:'abster',world:world.id,reason:'Entrada não confirmada, inclusive se houver spawn alternativo.',tested:0};
 if(model&&(model.schema!==SCHEMA||!Array.isArray(model.trainingWorlds)||model.trainingWorlds.length>MAX_RUNS||!model.edges||Object.keys(model.edges).length>512))throw Error('Modelo inválido');
 if(model?.trainingWorlds.includes(world.id))throw Error('Mundo já usado no ajuste');
 const rows=DIRECTIONS.map((_,dir)=>({dir,...features(w,p,s,dir)}));
 for(const r of rows){
  const edge=model?.edges[r.key];
  r.support=Array.isArray(edge)&&edge.length===2&&edge.every(Number.isSafeInteger)&&edge[0]>=4&&edge[1]>=0&&edge[1]<=edge[0]?edge[0]:0;
  r.rate=r.support?(edge[1]+1)/(edge[0]+2):null;
 }
 // Comparison shares a geometry-first order, learning breaks ties when both measured.
 rows.sort((a,b)=>b.clear-a.clear||((b.rate??.5)-(a.rate??.5))||a.dir-b.dir);
 for(let i=0;i<rows.length;i++){
  const result=testRoute(w,p,rows[i].dir);
  if(result.ok)return {decision:'trecho_confirmado',world:world.id,profile:id,tested:i+1,result};
 }
 return {decision:'abster',world:world.id,profile:id,tested:rows.length,reason:'Nenhum trecho de ida e volta sem dano confirmado nesta sonda.'};
}
const api={measure,train,recommend,profile};
if(typeof module!=='undefined')module.exports=api;else root.XodoWorldReadiness=api;
})(globalThis);
