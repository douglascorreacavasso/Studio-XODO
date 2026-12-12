/* Studio XODÓ V1.0.17 — conservative spatial sensors and shared BVH queries. */
(function(root){const req=typeof module==='object'&&module.exports;const api=(function makePerception(R,S){
'use strict';
const E=1e-6,assert=(ok,m)=>{if(!ok)throw Error(m)};
function index(objects,budget=3000000){
 let rank=new Map(objects.map((o,i)=>[o,i])),stats={queries:0,candidates:0,linearEquivalent:0};
 let idx=S.create(objects,o=>Array.isArray(o)?o:R.bounds(o));
 function query(b){let a=idx.candidates(b).sort((x,y)=>rank.get(x)-rank.get(y));stats.queries++;stats.candidates+=a.length;stats.linearEquivalent+=objects.length;assert(stats.candidates<=budget,'Orçamento de candidatos espaciais excedido');return a}
 return {query,stats,column:(x,z,r)=>query([x-r-E,x+r+E,-1e9,1e9,z-r-E,z+r+E])}
}
function ray(a,b,box){
 let lo=0,hi=1;for(let i=0;i<3;i++){let d=b[i]-a[i],min=box[i*2],max=box[i*2+1];if(Math.abs(d)<E){if(a[i]<min||a[i]>max)return null;continue}let x=(min-a[i])/d,y=(max-a[i])/d;if(x>y)[x,y]=[y,x];lo=Math.max(lo,x);hi=Math.min(hi,y);if(lo>hi)return null}return lo;
}
function visible(ix,from,to,ignore=null){let b=from.flatMap((x,i)=>[Math.min(x,to[i])-E,Math.max(x,to[i])+E]);return !ix.query(b).some(o=>{if(o.id===ignore||R.nonsolid(o))return false;let t=ray(from,to,R.bounds(o));return t!==null&&t<1-E})}
function field(from,to,heading,fov,radius){let dx=to[0]-from[0],dz=to[2]-from[2],d=Math.hypot(dx,dz);if(d>radius+E)return false;if(d<E||fov>=360)return true;return (dx*Math.sin(heading)+dz*Math.cos(heading))/d>=Math.cos(fov*Math.PI/360)-E}
function scan(ix,a,p,{radius=3,heading=0,fov=360}={}){
 assert(Number.isFinite(radius)&&radius>0&&radius<=20&&Number.isFinite(heading)&&Number.isFinite(fov)&&fov>=30&&fov<=360,'Sensor inválido');
 let eye=[a.x,a.y+p.height*.8,a.z],objects=[],nearest=null;
 for(let o of ix.column(a.x,a.z,radius)){
  if(o.terrainBase)continue;
  let b=R.bounds(o),d=Math.hypot(Math.max(b[0]-a.x,0,a.x-b[1]),Math.max(b[4]-a.z,0,a.z-b[5]));
  if(!R.nonsolid(o)&&a.y+p.height>b[2]&&a.y<b[3]&&d<=radius&&(nearest===null||d<nearest))nearest=d;
  let target=[o.x,o.y+o.h/2,o.z];if(field(eye,target,heading,fov,radius)&&visible(ix,eye,target,o.id))objects.push({id:o.id,type:o.type,name:o.name,x:o.x,y:o.y,z:o.z});
 }
 return {objects,nearest};
}
return Object.freeze({index,ray,visible,field,scan});
})(req?require('./20-runtime.js'):root.Xodo30Runtime,req?require('./v1-spatial.js'):root.XodoSpatial);if(req)module.exports=api;else root.XodoPerception=api;})(globalThis);
