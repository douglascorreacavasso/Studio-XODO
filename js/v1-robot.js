/* Studio XODÓ V1.0.12 — virtual 3D arm and logical transfer. */
(function(root){const req=typeof module==='object'&&module.exports;const api=(function makeRobot(M,C,P){
'use strict';
const assert=(x,m)=>{if(!x)throw Error(m)},finite=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b,deg=Math.PI/180;
const profiles=Object.freeze({ovo:{a:.3,b:.3,force:0,torque:0,opening:0},base:{a:.9,b:.8,force:12,torque:8,opening:.35},pernas:{a:1.1,b:1,force:30,torque:20,opening:.5},avancado:{a:1.4,b:1.2,force:70,torque:55,opening:.75}});
function config(c={}){let q={version:1,profile:'avancado',density:2.6,size:.25,friction:.45,ticks:30,...c};assert(q.version===1&&Object.hasOwn(profiles,q.profile)&&finite(q.density,.01,1000)&&finite(q.size,.05,.75)&&finite(q.friction,0,2)&&Number.isInteger(q.ticks)&&q.ticks>=3&&q.ticks<=600,'Configuração inválida');return q}
function pose(p,target){
 assert(p&&finite(p.a,.05,100)&&finite(p.b,.05,100)&&Array.isArray(target)&&target.length===3&&target.every(Number.isFinite),'Alvo inválido');
 let [x,y,z]=target,r=Math.hypot(x,z),yaw=Math.atan2(z,x),q=M.arm(p.a,p.b,r,y);
 if(!q||Math.abs(q.shoulder)>120*deg||q.elbow>150*deg||y<-.6)return null;
 return {yaw,shoulder:q.shoulder,elbow:q.elbow,tip:[q.tip[0]*Math.cos(yaw),q.tip[1],q.tip[0]*Math.sin(yaw)]};
}
function plan(c,color){
 c=config(c);assert(M.colors.includes(color),'Cor inválida');let p=profiles[c.profile],mass=P.volume({type:'box',w:c.size,h:c.size,d:c.size})*c.density,weight=mass*P.g;
 if(!p.opening||c.size>p.opening)return {ok:false,reason:'abertura',mass};
 if(2*c.friction*p.force<weight)return {ok:false,reason:'preensão',mass};
 let j=M.colors.indexOf(color),pick=[1,0,0],drop=[1.1,.05,(j-1)*.6],way=[pick,[1,.35,0],[1.1,.35,drop[2]],drop],poses=[],maxTorque=0;
 for(let k=0;k<way.length-1;k++)for(let i=0;i<=10;i++){let v=way[k].map((x,l)=>x+(way[k+1][l]-x)*i/10),q=pose(p,v);if(!q)return {ok:false,reason:'alcance/articulação',mass};maxTorque=Math.max(maxTorque,weight*Math.hypot(v[0],v[2]));poses.push(q)}
 if(maxTorque>p.torque)return {ok:false,reason:'torque',mass,maxTorque};
 return {ok:true,mass,maxTorque,poses,way};
}
function create(c={},machine=M.defaults(),graph=C.preset()){return {config:config(c),controller:C.create(graph,machine),arms:[null,null],completed:[],blocked:[],fault:null}}
function scan(s,cmd={}){
 if(s.fault){C.scan(s.controller,{power:cmd.power===true,run:false,emergency:true});return s}
 let pending=[];
 C.scan(s.controller,cmd,(lane,hit)=>{
  let a=s.arms[lane];
  if(a&&a.id!==hit.id){s.fault='Identidade da peça divergiu';return null}
  if(!a){
   let p=plan(s.config,hit.color);
   if(!p.ok){if(!s.blocked.some(x=>x.id===hit.id))s.blocked.push({id:hit.id,lane,reason:p.reason});return null}
   a=s.arms[lane]={id:hit.id,color:hit.color,progress:0,plan:p};
  }
  a.progress++;
  if(a.progress<s.config.ticks)return null;
  pending.push({id:hit.id,lane,color:hit.color,tick:s.controller.machine.tick+1,mass:a.plan.mass,torque:a.plan.maxTorque});
  return hit.color;
 });
 for(let o of pending){if(s.controller.machine.finished.some(x=>x.id===o.id&&x.correct)){s.completed.push(o);s.arms[o.lane]=null}else s.fault='Transferência não confirmada'}
 return s;
}
function audit(s){let m=s.controller.machine;return M.audit(m)&&!s.fault&&s.completed.length===m.finished.length&&s.completed.every((o,i)=>o.id===m.finished[i].id&&m.finished[i].correct)&&s.arms.every((a,i)=>!a||m.lanes[i][0]?.id===a.id)}
return Object.freeze({profiles,config,pose,plan,create,scan,audit});
})(req?require('./v1-mechanics.js'):root.XodoMechanics,req?require('./v1-control.js'):root.XodoControl,req?require('./v1-materials.js'):root.XodoMaterials);if(req)module.exports=api;else root.XodoRobot=api;})(globalThis);
