/* V1.0.29 — mesh authoring in physical local units; no game simulation. */
(function(root){
'use strict';
const req=typeof module==='object'&&module.exports,C=req?require('./v1-construction.js'):root.XodoConstruction,G=req?require('./v32-geometry.js'):root.Xodo32Geometry;
const E=1e-8,fail=m=>{throw Error(m)},finite=Number.isFinite,cp=x=>JSON.parse(JSON.stringify(x)),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),len=a=>Math.hypot(...a);
const forbidden=o=>C.locked(o)||o.xodoMaterial||o.xodoWater||o.xodoVegetation||o.xodoMachine||o.furniture;
function checked(v,f){
 if(!Array.isArray(v)||!v.length||v.length>60000||v.some(p=>!Array.isArray(p)||p.length!==3||!p.every(finite))||!Array.isArray(f)||!f.length||f.length>30000||f.some(a=>!Array.isArray(a)||a.length<3||a.length>100||new Set(a).size!==a.length||a.some(i=>!Number.isSafeInteger(i)||i<0||i>=v.length)))fail('Malha inválida ou excede limites');
}
function read(o,geom){
 if(!o||forbidden(o))fail('Peça especial protegida; use sua oficina original');
 if(o.type==='mesh'){
  if(Object.keys(o.mesh||{}).some(k=>!['v','f'].includes(k)))fail('Atributos de malha especiais não suportados');
  const m=o.mesh||{};checked(m.v,m.f);
  return {v:m.v.map(p=>p.map((x,i)=>x*[o.w,o.h,o.d][i])),f:cp(m.f),textures:cp(o.facetTextures||{})};
 }
 if(!geom||o.type==='stairs')fail('Converta somente primitivas simples; escadas e conjuntos usam ferramentas existentes');
 const g=geom(o);if(!g||!Array.isArray(g.faces))fail('Geometria indisponível');
 const f=g.faces.map(row=>row[1]),v=cp(g.verts);checked(v,f);
 const textures={};g.faces.forEach(([name],i)=>{const t=o.facetTextures?.[i]||o.textures?.[name]||o.textures?.mesh;if(t)textures[i]=t});
 return {v,f,textures};
}
function edgeList(f){const map=new Map();for(const [i,a] of f.entries())for(let j=0;j<a.length;j++){let x=a[j],y=a[(j+1)%a.length],key=x<y?x+','+y:y+','+x;if(!map.has(key))map.set(key,{a:Math.min(x,y),b:Math.max(x,y),faces:[]});map.get(key).faces.push({id:i,from:x,to:y})}return [...map.values()]}
function indices(m,mode,ids){
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.some(i=>!Number.isSafeInteger(i)||i<0))fail('Índices inválidos');
 const source=mode==='vertex'?m.v:mode==='face'?m.f:mode==='edge'?edgeList(m.f):fail('Modo inválido');
 if(ids.some(i=>i>=source.length))fail('Índice fora da malha');
 return [...new Set(ids.flatMap(i=>mode==='vertex'?[i]:mode==='face'?m.f[i]:[source[i].a,source[i].b]))];
}
function normal(v,f){
 const p=v[f[0]];let n=[0,0,0];for(let i=1;i<f.length-1;i++)n=add(n,cross(sub(v[f[i]],p),sub(v[f[i+1]],p)));
 const l=len(n);if(l<E)fail('Face degenerada');return mul(n,1/l)
}
function convex(v,f){let n=normal(v,f),p=v[f[0]];if(f.some(i=>Math.abs(dot(sub(v[i],p),n))>1e-6))fail('Face não planar; triangule ou ajuste os vértices');
 // All vertices must lie on the same interior side of every directed edge.
 for(let i=0;i<f.length;i++){let a=v[f[i]],b=v[f[(i+1)%f.length]],d=sub(b,a);if(len(d)<E||f.some(j=>dot(cross(d,sub(v[j],a)),n)<-1e-7))fail('Face côncava ou cruzada')}
 return n
}
function compact(m){let used=[...new Set(m.f.flat())].sort((a,b)=>a-b),map=new Map(used.map((x,i)=>[x,i]));m.v=used.map(i=>m.v[i]);m.f=m.f.map(f=>f.map(i=>map.get(i)));return m}
function operation(m,cmd){
 const q=cp(m);if(!cmd||typeof cmd.type!=='string')fail('Operação inválida');
 if(cmd.type==='move'){
  if(!Array.isArray(cmd.delta)||cmd.delta.length!==3||!cmd.delta.every(finite))fail('Deslocamento inválido');
  for(const i of indices(q,cmd.mode,cmd.ids))q.v[i]=add(q.v[i],cmd.delta);
 }else if(cmd.type==='mirror'){
  const k=['x','y','z'].indexOf(cmd.axis);if(k<0)fail('Eixo inválido');
  let lo=Infinity,hi=-Infinity;for(const v of q.v){lo=Math.min(lo,v[k]);hi=Math.max(hi,v[k])}
  q.v=q.v.map(v=>v.map((x,i)=>i===k?lo+hi-x:x));q.f=q.f.map(f=>f.slice().reverse());
 }else if(cmd.type==='extrude'){
  if(!Number.isSafeInteger(cmd.face)||cmd.face<0||cmd.face>=q.f.length||!finite(cmd.distance)||cmd.distance<=E||cmd.distance>100)fail('Face ou distância inválida');
  const f=q.f[cmd.face],n=convex(q.v,f),edges=edgeList(q.f),by=new Map(edges.map(e=>[e.a+','+e.b,e]));
  for(let i=0;i<f.length;i++){let a=f[i],b=f[(i+1)%f.length],e=by.get(Math.min(a,b)+','+Math.max(a,b));if(e.faces.length!==2||!e.faces.some(x=>x.id!==cmd.face&&x.from===b&&x.to===a))fail('Extrusão exige contorno fechado com orientação consistente')}
  const top=f.map(i=>{q.v.push(add(q.v[i],mul(n,cmd.distance)));return q.v.length-1});
  q.f[cmd.face]=top;for(let i=0;i<f.length;i++){let j=(i+1)%f.length;q.f.push([f[i],f[j],top[j],top[i]])}
 }else if(cmd.type==='triangulate'||cmd.type==='delete'){
  indices(q,'face',cmd.ids);const chosen=new Set(cmd.ids),faces=[],textures={};
  for(const [i,f] of q.f.entries()){
   if(chosen.has(i)&&cmd.type==='delete')continue;
   let fs=[f];if(chosen.has(i)&&f.length>3){convex(q.v,f);fs=[];for(let j=1;j<f.length-1;j++)fs.push([f[0],f[j],f[j+1]])}
   for(const row of fs){if(Object.hasOwn(q.textures,i))textures[faces.length]=q.textures[i];faces.push(row)}
  }
  q.f=faces;q.textures=textures;if(cmd.type==='delete')compact(q);
 }else if(cmd.type!=='convert')fail('Operação desconhecida');
 checked(q.v,q.f);
 for(const f of q.f){normal(q.v,f);for(let i=0;i<f.length;i++)if(len(sub(q.v[f[i]],q.v[f[(i+1)%f.length]]))<E)fail('Aresta degenerada')}
 return q;
}
function rebuild(o,m){
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const v of m.v)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v[i]);hi[i]=Math.max(hi[i],v[i])}
 const dims=hi.map((x,i)=>Math.max(.00001,x-lo[i])),mid=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2],a=o.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return {...o,type:'mesh',x:o.x+mid[0]*c+mid[2]*s,y:o.y+mid[1],z:o.z-mid[0]*s+mid[2]*c,w:dims[0],h:dims[1],d:dims[2],mesh:{v:m.v.map(v=>v.map((x,i)=>(x-mid[i])/dims[i])),f:m.f},facetTextures:m.textures};
}
function plan(project,id,cmd,{geom,overlap=G.overlap}={}){
 const o=C.selection(project,[id])[0],m=read(o,geom),q=operation(m,cmd),next=rebuild(o,q),b=C.bounds(next),old=C.bounds(o),half=project.area/2;
 if(b[0]<-half-1e-5||b[1]>half+1e-5||b[4]<-half-1e-5||b[5]>half+1e-5||b[2]<-1e-5)fail('Malha fora do território');
 const contained=[0,2,4].every(i=>b[i]>=old[i]-1e-5&&b[i+1]<=old[i+1]+1e-5);
 for(const k of project.objects){if(k.id===id)continue;if(overlap(next,k)&&!(contained&&overlap(o,k)))fail('Possível colisão: '+k.name)}
 return {object:next,objects:project.objects.map(k=>k.id===id?next:k),before:{vertices:m.v.length,faces:m.f.length},after:{vertices:q.v.length,faces:q.f.length},mesh:q};
}
const api=Object.freeze({read,edgeList,indices,operation,rebuild,plan});if(req)module.exports=api;else root.XodoMeshAuthor=api;
})(globalThis);
