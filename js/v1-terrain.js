/* XODÓ Studio V1.0.4 — heightfield sculpting, independent draft. */
(function(root){const api=(function makeTerrain(){
 'use strict';
 const MIN=.05,MAX=100,RES=[16,32,64],clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function assert(ok,msg){if(!ok)throw Error(msg)}
 function validate(t){assert(t&&t.version===1&&Number.isFinite(t.area)&&t.area>=2&&t.area<=1000&&RES.includes(t.n)&&Array.isArray(t.heights)&&t.heights.length===(t.n+1)**2&&t.heights.every(h=>Number.isFinite(h)&&h>=MIN&&h<=MAX),'Relevo inválido');return t}
 function create(area=40,n=32,base=1){assert(Number.isFinite(base)&&base>=MIN&&base<=MAX,'Altura inválida');assert(RES.includes(n),'Resolução inválida');return validate({version:1,area,n,heights:Array((n+1)**2).fill(base)})}
 const index=(t,i,j)=>j*(t.n+1)+i;
 function preset(t,kind,height=8,base=1){
  validate(t);assert(['mountain','dune','basin','plateau','flat'].includes(kind),'Modelo inválido');assert([height,base].every(Number.isFinite)&&height>=0&&height<=MAX&&base>=MIN&&base<=MAX,'Altura inválida');
  const heights=t.heights.map((_,k)=>{let u=(k%(t.n+1))/t.n,v=Math.floor(k/(t.n+1))/t.n,x=2*u-1,z=2*v-1,r=Math.hypot(x,z);let y=base;
   if(kind==='mountain')y+=height*Math.max(0,1-Math.hypot(x*1.15,z*1.15))**1.3;
   if(kind==='dune')y+=height*Math.max(0,1-v)**1.8*(.75+.25*Math.cos(x*Math.PI/2));
   if(kind==='basin'){let q=Math.hypot(x*(1+.14*Math.sin(z*9)),z*(1+.18*Math.cos(x*7)));y+=height*clamp((q-.28)/.6,0,1)**1.5}
   if(kind==='plateau')y+=height*clamp((.8-r)/.3,0,1);
   return clamp(y,MIN,MAX)
  });return {...t,heights};
 }
 function brush(t,op,x,z,r,strength,target=1){
  validate(t);assert(['raise','lower','smooth','flatten'].includes(op)&&[x,z,r,strength,target].every(Number.isFinite)&&r>0&&r<=2000&&strength>0&&strength<=100&&target>=MIN&&target<=MAX,'Pincel inválido');
  const old=t.heights,heights=old.slice(),step=t.area/t.n;
  for(let j=0;j<=t.n;j++)for(let i=0;i<=t.n;i++){
   let d=Math.hypot(-t.area/2+i*step-x,-t.area/2+j*step-z);if(d>=r)continue;
   let k=index(t,i,j),w=(1-d/r)**2,h=old[k],v=h;
   if(op==='raise'||op==='lower')v=h+(op==='raise'?1:-1)*strength*w;
   else if(op==='flatten')v=h+(target-h)*Math.min(1,strength)*w;
   else {let sum=0,n=0;for(let a=Math.max(0,i-1);a<=Math.min(t.n,i+1);a++)for(let b=Math.max(0,j-1);b<=Math.min(t.n,j+1);b++){sum+=old[index(t,a,b)];n++}v=h+(sum/n-h)*Math.min(1,strength)*w}
   heights[k]=clamp(v,MIN,MAX)
  }return {...t,heights};
 }
 // Same diagonal as the mesh. Coordinates in world units, centered at origin.
 function sample(t,x,z){validate(t);return sampleUnchecked(t,x,z)}
 function sampleUnchecked(t,x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>t.area/2||Math.abs(z)>t.area/2)return null;
  let u=(x/t.area+.5)*t.n,v=(z/t.area+.5)*t.n,i=Math.min(t.n-1,Math.max(0,Math.floor(u))),j=Math.min(t.n-1,Math.max(0,Math.floor(v))),a=u-i,b=v-j;
  let h00=t.heights[index(t,i,j)],h10=t.heights[index(t,i+1,j)],h01=t.heights[index(t,i,j+1)],h11=t.heights[index(t,i+1,j+1)];
  return a+b<=1?h00+(h10-h00)*a+(h01-h00)*b:h11+(h01-h11)*(1-a)+(h10-h11)*(1-b);
 }
 function metrics(t){
  validate(t);let min=Math.min(...t.heights),max=Math.max(...t.heights),slope=0,s=t.area/t.n;
  for(let j=0;j<t.n;j++)for(let i=0;i<t.n;i++){
   let a=t.heights[index(t,i,j)],b=t.heights[index(t,i+1,j)],c=t.heights[index(t,i,j+1)],d=t.heights[index(t,i+1,j+1)];
   slope=Math.max(slope,Math.hypot(b-a,c-a)/s,Math.hypot(d-c,d-b)/s);
  }
  return {min,max,maxSlope:Math.atan(slope)*180/Math.PI,vertices:(t.n+1)**2,topTriangles:2*t.n*t.n};
 }
 function mesh(t,id='terrain_draft',color='#c5a56b'){
  validate(t);assert(typeof id==='string'&&id.length&&/^#[0-9a-f]{6}$/i.test(color),'Identificação inválida');
  const h=Math.max(...t.heights),n=t.n,v=[],f=[];
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)v.push([i/n-.5,t.heights[index(t,i,j)]/h,j/n-.5]);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=index(t,i,j),b=a+1,c=a+n+1,d=c+1;f.push([a,c,b],[b,c,d])}
  // Oriented perimeter in top face winding: left down, bottom right, right up, top left.
  let ring=[];for(let j=0;j<n;j++)ring.push(index(t,0,j));for(let i=0;i<n;i++)ring.push(index(t,i,n));for(let j=n;j>0;j--)ring.push(index(t,n,j));for(let i=n;i>0;i--)ring.push(index(t,i,0));
  let low=ring.map(k=>{let a=v[k];v.push([a[0],0,a[2]]);return v.length-1}),center=v.push([0,0,0])-1;
  for(let k=0;k<ring.length;k++){let l=(k+1)%ring.length;f.push([ring[l],ring[k],low[k]],[ring[l],low[k],low[l]],[center,low[l],low[k]])}
  return {id,type:'mesh',name:'Relevo experimental',x:0,y:0,z:0,w:t.area,h,d:t.area,rot:0,color,textures:{},body:'static',mass:1,friction:.5,durability:100,mesh:{v,f},rule:{solid:false},xodoTerrainDraft:{version:1,collision:'not-integrated',heightfield:JSON.parse(JSON.stringify(t))}};
 }
 function project(t,name='Estudo de relevo',color){return {version:1,name,area:t.area,objects:[mesh(t,'terrain_draft',color)],textures:[],assets:[],plan:[],portal:null,terrain:null,catalogMeta:null}}
 return Object.freeze({create,validate,preset,brush,sample,metrics,mesh,project,RES,MIN,MAX});
})();if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoTerrainLab=api;})(globalThis);
