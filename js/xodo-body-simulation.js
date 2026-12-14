(()=>{'use strict';
const M=window.XodoBodyN4,Rig=window.XodoBodyRig,Runtime=window.Xodo30Runtime,base=window.Xodo32,catalog=window.XodoBodyCatalog;
if(!M||!Rig||!Runtime||!base||!Array.isArray(catalog))return;
const byId=new Map(catalog.map(b=>[b.id,b])),cache=new Map(),panel=document.getElementById('v30panel');
if(!panel)return;
const label=document.createElement('label');label.textContent='Corpo visual N4 (PLAYER)';const select=document.createElement('select');select.id='xodoN4Body';select.add(new Option('Automático · conforme perfil físico','auto'));select.add(new Option('Representação anterior (compatibilidade)','legacy'));for(const b of [...catalog].sort((a,b)=>a.fase-b.fase||a.nome.localeCompare(b.nome)))select.add(new Option('F'+b.fase+' · '+b.nome,b.id));label.append(select);document.getElementById('v30profile').closest('label').after(label);
const note=document.createElement('small');note.textContent='O modelo visual respeita o volume do perfil escolhido. O corpo ainda não altera as capacidades físicas nem os desbloqueios.';label.after(note);
const detail=document.createElement('label');detail.textContent='Detalhe durante simulação ';const quality=document.createElement('select');quality.add(new Option('Leve · N4 LOD','1'));quality.add(new Option('Padrão · N4','2'));detail.append(quality);note.after(detail);
try{let v=localStorage.getItem('xodo.n4.body');if(v&&[...select.options].some(o=>o.value===v))select.value=v}catch(_){}
select.addEventListener('change',()=>{try{localStorage.setItem('xodo.n4.body',select.value)}catch(_){}draw()});quality.addEventListener('change',draw);
const oldUpdate=Runtime.update;Runtime.update=function(s,dt,input={}){let a=s.actor,x=a.x,z=a.z,out=oldUpdate(s,dt,input);let motion=s._n4motion||(s._n4motion=Rig.state());Rig.advance(motion,a.x-x,a.z-z,Math.min(.05,Number(dt)||0),!!(input.x||input.z)&&!a.dead,s.profile.speed);return out};
function getRig(id,lod){let k=id+':'+lod;if(cache.has(k)){let v=cache.get(k);cache.delete(k);cache.set(k,v);return v}let b=byId.get(id);if(!b)return null;let r=Rig.prepare(M.build(b,lod));cache.set(k,r);if(cache.size>6)cache.delete(cache.keys().next().value);return r}
const oldPieces=base.actorPieces,oldGeom=worldGeom;worldGeom=function(o){if(o._n4mesh)return o._n4mesh;return oldGeom(o)};
base.actorPieces=function(s){if(select.value==='legacy')return oldPieces(s);let id=select.value==='auto'?(Rig.defaults[s.profile.id]||'c_ovo_0'):select.value;try{let r=getRig(id,+quality.value);if(!r)return oldPieces(s);let posed=Rig.pose(r,s._n4motion||Rig.state(),s.profile,s.actor);return posed.map(({part,vertices},i)=>({id:'__n4actor_'+i,name:part.name,type:'box',x:s.actor.x,y:s.actor.y,z:s.actor.z,w:s.profile.diameter,h:s.profile.height,d:s.profile.diameter,rot:0,color:s.actor.dead?'#ed7180':part.color||'#cbb7ef',textures:{},castShadow:false,_v32actor:true,_n4mesh:{verts:vertices,faces:part.mesh.f.map(f=>['front',f])}}))}catch(e){console.warn('XODO N4 fallback',e);return oldPieces(s)}};
window.XodoN4Simulation={select,quality,getRig};
})();
