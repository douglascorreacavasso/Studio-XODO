'use strict';
function rotationCCD(){
 const finite=Number.isFinite,vec=p=>Array.isArray(p)&&p.length===3&&p.every(finite),sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=v=>Math.hypot(...v),dist=(a,b)=>norm(sub(a,b)),assert=(x,m)=>{if(!x)throw Error(m)};
 function validate(m){assert(m&&vec(m.center)&&vec(m.pivot)&&['x','y','z'].includes(m.axis)&&[m.radius,m.start,m.end].every(finite)&&m.radius>0&&(!m.law||m.law==='linear'||(m.law==='sine'&&finite(m.amplitude))),'Proxy inválido')}
 function center(m,t){let [x,y,z]=sub(m.center,m.pivot),u=m.start+(m.end-m.start)*t,a=m.law==='sine'?m.amplitude*Math.sin(u):u,c=Math.cos(a),s=Math.sin(a);if(m.axis==='x')[y,z]=[y*c-z*s,y*s+z*c];else if(m.axis==='y')[x,z]=[x*c+z*s,-x*s+z*c];else [x,y]=[x*c-y*s,x*s+y*c];return [x+m.pivot[0],y+m.pivot[1],z+m.pivot[2]]}
 function speed(m){let i='xyz'.indexOf(m.axis),r=norm(sub(m.center,m.pivot).map((v,j)=>i===j?0:v));return r*Math.abs(m.end-m.start)*(m.law==='sine'?Math.abs(m.amplitude):1)}
 // Distance between centers is Lipschitz, with bound sum of speeds.
 // This certifies separation of enclosing spheres, not collision of the meshes.
 function sweep(a,b,{maxDepth=14,tolerance=1e-8,maxNodes=32768}={}){
  validate(a);validate(b);assert(Number.isInteger(maxDepth)&&maxDepth>=0&&maxDepth<=22&&Number.isInteger(maxNodes)&&maxNodes>0&&finite(tolerance)&&tolerance>=0,'Configuração inválida');
  const R=a.radius+b.radius,L=speed(a)+speed(b),gap=t=>dist(center(a,t),center(b,t))-R;
  assert([R,L].every(finite),'Escala inválida');
  let stack=[[0,1,0]],nodes=0,uncertain=null,lower=Infinity;
  for(let t of [0,1])if(gap(t)<=tolerance)return {status:'PROXY_CONTACT',witness:t,nodes};
  while(stack.length){let [lo,hi,depth]=stack.pop(),mid=(lo+hi)/2;if(++nodes>maxNodes)return {status:'UNRESOLVED',interval:[lo,hi],nodes};let g=gap(mid);
   if(g<=tolerance)return {status:'PROXY_CONTACT',witness:mid,nodes};
   let bound=g-L*(hi-lo)/2;
   if(bound>tolerance){lower=Math.min(lower,bound);continue}
   if(depth>=maxDepth){uncertain=uncertain||[lo,hi];continue}
   stack.push([mid,hi,depth+1],[lo,mid,depth+1]);
  }return uncertain?{status:'UNRESOLVED',interval:uncertain,nodes}:{status:'CLEAR',minBound:lower,nodes};
 }
 return {center,sweep};
}
module.exports=rotationCCD();