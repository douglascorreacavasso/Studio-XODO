(function(G){'use strict';
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),finite=Number.isFinite;
const defaults={ovo:'c_ovo_0',base:'c_oscilante_0',pernas:'c_pernas_simples_0',avancado:'c_humanoide_completo_0',rodas2:'c_duas_rodas_0',rodas4:'c_quatro_rodas_0',esteiras:'c_esteiras_0',rodas_garras:'c_bracos_garras_0',quadrupede:'c_quatro_pernas_0',hexapode:'c_seis_pernas_0',bipede_bracos:'c_humanoide_inicial_0',garra_escalada:'c_garras_caranguejo_0',humanoide:'c_humanoide_completo_0',hibrido:'c_hibrido_0'};
function state(){return {distance:0,gain:0,heading:0}}
function advance(m,dx,dz,dt,active,speed=1){if(![dx,dz,dt,speed].every(finite)||dt<=0)return m;let dist=active?Math.hypot(dx,dz):0,target=clamp(dist/dt/Math.max(.1,speed),0,1);m.gain+=(target-m.gain)*(1-Math.exp(-dt*12));m.distance+=dist;if(dist>1e-7)m.heading=Math.atan2(dx,dz);return m}
function rotate(v,p,axis,angle){let x=v[0]-p[0],y=v[1]-p[1],z=v[2]-p[2],c=Math.cos(angle),s=Math.sin(angle);if(axis==='x')[y,z]=[y*c-z*s,y*s+z*c];else if(axis==='y')[x,z]=[x*c+z*s,-x*s+z*c];else [x,y]=[x*c-y*s,x*s+y*c];return [x+p[0],y+p[1],z+p[2]]}
function bounds(vertices){let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const v of vertices)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v[i]);hi[i]=Math.max(hi[i],v[i])}return {lo,hi}}
function prepare(model){let groups={};for(const [id,g] of Object.entries(model.groups||{})){let radius=0;for(const p of model.parts)if(p.group===id)for(const v of p.mesh.v)radius=Math.max(radius,Math.hypot(v[1]-g.pv[1],v[2]-g.pv[2]));groups[id]={...g,radius:Math.max(.03,radius)}}
let b=bounds(model.parts.flatMap(p=>p.mesh.v)),cx=(b.lo[0]+b.hi[0])/2,cz=(b.lo[2]+b.hi[2])/2;return {model,groups,cx,cz}}
function pose(rig,m,profile,actor={x:0,y:0,z:0}){let a=m.heading||0,c=Math.cos(a),s=Math.sin(a),phase=m.distance/Math.max(.12,profile.diameter*.85)*TAU,verts=[],all=[];
for(const part of rig.model.parts){let g=rig.groups[part.group],angle=0,axis='x';if(g){let side=g.lado<0?-1:1;if(g.anim==='roda')angle=m.distance/(g.radius*Math.max(.05,profile.diameter));else if(g.anim==='perna')angle=.30*m.gain*Math.sin(phase)*side;else if(g.anim==='braco')angle=-.20*m.gain*Math.sin(phase)*side;else if(g.anim==='garra'){axis='y';angle=.12*m.gain*Math.sin(phase)*side}}
let v=part.mesh.v.map(p=>g&&angle?rotate(p,g.pv,axis,angle):p);verts.push(v);for(const p of v)all.push(p)}
let b=bounds(all),rad=0;for(const p of all)rad=Math.max(rad,Math.hypot(p[0]-rig.cx,p[2]-rig.cz));let scale=Math.min(profile.height/Math.max(.001,b.hi[1]-b.lo[1]),profile.diameter*.5/Math.max(.001,rad));return verts.map((v,i)=>({part:rig.model.parts[i],vertices:v.map(p=>{let x=(p[0]-rig.cx)*scale,z=(p[2]-rig.cz)*scale;return [actor.x+x*c+z*s,actor.y+(p[1]-b.lo[1])*scale,actor.z-x*s+z*c]})}))}
const api={defaults,state,advance,prepare,pose,rotate};if(typeof module==='object'&&module.exports)module.exports=api;else G.XodoBodyRig=api;
})(typeof globalThis==='undefined'?this:globalThis);
