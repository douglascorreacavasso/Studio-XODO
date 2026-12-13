/* V1.0.28 — precise construction tools; no runtime or game behavior. */
(function(root){
'use strict';
const req=typeof module==='object'&&module.exports,G=req?require('./v32-geometry.js'):root.Xodo32Geometry,S=req?require('./v1-spatial.js'):root.XodoSpatial;
const E=1e-5,axis={x:0,y:2,z:4},fail=m=>{throw Error(m)},finite=Number.isFinite;
const locked=o=>!!(o.terrainBase||o.planLineId||o.xodoSurface||o.xodoTerrainDraft||o.xodoWater?.shore||o.xodoSand);
function bounds(o){
 if(![o.x,o.y,o.z,o.w,o.h,o.d,o.rot].every(finite)||Math.min(o.w,o.h,o.d)<=0)fail('Medidas inválidas: '+o.id);
 const a=o.rot*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),w=(c*o.w+s*o.d)/2,d=(s*o.w+c*o.d)/2;
 return [o.x-w,o.x+w,o.y,o.y+o.h,o.z-d,o.z+d];
}
function selection(project,ids,edit=true){
 if(!project||!finite(project.area)||project.area<2||project.area>1000||!Array.isArray(project.objects)||project.objects.length>5000||!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)fail('Seleção inválida');
 const all=new Map();for(const o of project.objects){if(all.has(o.id))fail('ID duplicado no projeto');all.set(o.id,o)}
 const os=ids.map(id=>all.get(id));if(os.some(o=>!o))fail('Peça ausente');
 if(edit&&os.some(locked))fail('Terreno ou estrutura gerada protegida; use a ferramenta original.');
 return os;
}
function measure(os){
 if(!os.length)fail('Selecione peças');
 const b=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];for(const o of os){const q=bounds(o);for(const i of [0,2,4]){b[i]=Math.min(b[i],q[i]);b[i+1]=Math.max(b[i+1],q[i+1])}}
 return {min:[b[0],b[2],b[4]],max:[b[1],b[3],b[5]],size:[b[1]-b[0],b[3]-b[2],b[5]-b[4]],center:[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2],count:os.length};
}
function coordinate(o,k,anchor){const i=axis[k],b=bounds(o);if(anchor==='min')return b[i];if(anchor==='max')return b[i+1];if(anchor==='center')return (b[i]+b[i+1])/2;fail('Referência inválida')}
function plan(project,ids,cmd,{overlap=G.overlap,budget=500000}={}){
 const os=selection(project,ids),m=measure(os);if(!cmd||!Number.isSafeInteger(budget)||budget<1||budget>2000000)fail('Comando inválido');
 const k=cmd.axis;if(!Object.hasOwn(axis,k))fail('Eixo inválido');
 const i=axis[k]/2,targets=new Map(),set=(o,value)=>{if(!finite(value))fail('Posição inválida');targets.set(o.id,{...o,[k]:value})};
 if(cmd.type==='translate'){if(!finite(cmd.value))fail('Deslocamento inválido');for(const o of os)set(o,o[k]+cmd.value)}
 else if(cmd.type==='align'){
  const a=cmd.anchor;if(!['min','center','max'].includes(a))fail('Referência inválida');
  const ref=cmd.reference==='selection'?m[a][i]:cmd.reference==='active'?coordinate(os[0],k,a):cmd.reference==='coordinate'&&finite(cmd.value)?cmd.value:fail('Destino inválido');
  for(const o of os)set(o,o[k]+ref-coordinate(o,k,a));
 }else if(cmd.type==='distribute'){
  if(os.length<3)fail('Selecione pelo menos três peças');
  const sorted=os.slice().sort((a,b)=>coordinate(a,k,'min')-coordinate(b,k,'min')||a.id.localeCompare(b.id));
  const total=sorted.reduce((n,o)=>n+coordinate(o,k,'max')-coordinate(o,k,'min'),0);
  const gap=cmd.gap===undefined?(m.size[i]-total)/(os.length-1):cmd.gap;
  if(!finite(gap)||gap<-E)fail('Espaço insuficiente para distribuir sem sobrepor');
  let pos=m.min[i];for(const o of sorted){set(o,o[k]+pos-coordinate(o,k,'min'));pos+=coordinate(o,k,'max')-coordinate(o,k,'min')+Math.max(0,gap)}
 }else if(cmd.type==='snap'){
  if(!finite(cmd.grid)||cmd.grid<=0||cmd.grid>100)fail('Grade inválida');
  const a=cmd.anchor;if(!['min','center','max'].includes(a))fail('Referência inválida');
  const from=m[a][i],delta=Math.round(from/cmd.grid)*cmd.grid-from;
  for(const o of os)set(o,o[k]+delta);
 }else fail('Operação desconhecida');
 const selected=new Set(ids),half=project.area/2,changed=[...targets.values()].filter(o=>Math.abs(o[k]-project.objects.find(p=>p.id===o.id)[k])>E);
 for(const o of changed){const b=bounds(o);if(b[0]<-half-E||b[1]>half+E||b[4]<-half-E||b[5]>half+E||b[2]<-E)fail('Fora do território: '+o.name)}
 const old=new Map(project.objects.map(o=>[o.id,o])),idx=S.create(project.objects.filter(o=>!selected.has(o.id)),v=>Array.isArray(v)?v:bounds(v));
 const next=project.objects.map(o=>targets.get(o.id)||o),pairs=new Set();let checks=0;
 const check=(a,b)=>{if(++checks>budget)fail('Orçamento de colisão excedido; reduza a seleção');
  const da=a[k]-old.get(a.id)[k],db=b[k]-old.get(b.id)[k];
  // Existing relative placement is unchanged when both pieces move together.
  if(Math.abs(da-db)<=E)return;
  if(overlap(a,b))fail('Colisão: '+a.name+' / '+b.name);
 };
 const selectedIndex=S.create([...targets.values()],v=>Array.isArray(v)?v:bounds(v));
 for(const a of changed){for(const b of idx.candidates(bounds(a)))check(a,b);for(const b of selectedIndex.candidates(bounds(a))){if(a.id===b.id)continue;const key=JSON.stringify([a.id,b.id].sort());if(pairs.has(key))continue;pairs.add(key);check(a,b)}}
 return {objects:next,changed:changed.length,checks,before:m,after:measure([...targets.values()])};
}
const api=Object.freeze({bounds,measure,selection,plan,locked});
if(req)module.exports=api;else root.XodoConstruction=api;
})(globalThis);
