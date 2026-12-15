'use strict';
function core(){
 const finite=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),vec=(p,n)=>Array.isArray(p)&&p.length===n&&p.every(finite),valid=(x)=>{if(!x)throw Error('Dados físicos inválidos')};
 // Exact for constant-radius spheres translated linearly in normalized time [0,1].
 function sphereSweep(a0,a1,ra,b0,b1,rb){valid([a0,a1,b0,b1].every(p=>vec(p,3))&&[ra,rb].every(x=>finite(x)&&x>0));let d=sub(a0,b0),v=sub(sub(a1,a0),sub(b1,b0)),r=ra+rb,c=dot(d,d)-r*r;if(c<=0)return {hit:true,t:0};let q=dot(v,v),p=dot(d,v),disc=p*p-q*c;if(q===0||p>=0||disc<0)return {hit:false,t:null};let t=c/(-p+Math.sqrt(disc));return t>=0&&t<=1?{hit:true,t}:{hit:false,t:null}}
 // Exact for constant half extents, axis-aligned boxes and linear relative translation.
 function boxSweep(a0,a1,ha,b0,b1,hb){valid([a0,a1,ha,b0,b1,hb].every(p=>vec(p,3))&&[...ha,...hb].every(x=>x>0));let d=sub(a0,b0),v=sub(sub(a1,a0),sub(b1,b0)),enter=0,exit=1;for(let i=0;i<3;i++){let h=ha[i]+hb[i];if(v[i]===0){if(Math.abs(d[i])>h)return {hit:false,t:null};continue}let x=(-h-d[i])/v[i],y=(h-d[i])/v[i];enter=Math.max(enter,Math.min(x,y));exit=Math.min(exit,Math.max(x,y));if(enter>exit)return {hit:false,t:null}}return {hit:true,t:enter}}
 // Planar 2-link IK. Angles in rad; no joint/obstacle limits or world integration.
 function ik2(target,l1,l2,bend=1){valid(vec(target,2)&&[l1,l2].every(x=>finite(x)&&x>0)&&[1,-1].includes(bend));let d=Math.hypot(...target),min=Math.abs(l1-l2),max=l1+l2;if(d<min-1e-10||d>max+1e-10)return {reachable:false};let q2=bend*Math.acos(clamp((d*d-l1*l1-l2*l2)/(2*l1*l2),-1,1)),q1=Math.atan2(target[1],target[0])-Math.atan2(l2*Math.sin(q2),l1+l2*Math.cos(q2));return {reachable:true,angles:[q1,q2],knee:[l1*Math.cos(q1),l1*Math.sin(q1)],end:[l1*Math.cos(q1)+l2*Math.cos(q1+q2),l1*Math.sin(q1)+l2*Math.sin(q1+q2)]}}
 const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 function support(points,com){valid(Array.isArray(points)&&points.every(p=>vec(p,2))&&vec(com,2));let p=[...new Map(points.map(p=>[p.join(','),p])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const half=ps=>{let h=[];for(const x of ps){while(h.length>1&&cross(h.at(-2),h.at(-1),x)<=0)h.pop();h.push(x)}return h};let h=half(p).slice(0,-1).concat(half([...p].reverse()).slice(0,-1));if(h.length<3)return {stable:false,margin:null,hull:h};let margin=Math.min(...h.map((a,i)=>{let b=h[(i+1)%h.length];return cross(a,b,com)/Math.hypot(...sub(b,a))}));return {stable:margin>=0,margin,hull:h}}
 function differential(v,yaw,width,radius){valid([v,yaw,width,radius].every(finite)&&width>0&&radius>0);return {left:(v-yaw*width/2)/radius,right:(v+yaw*width/2)/radius}}
 return {sphereSweep,boxSweep,ik2,support,differential};
}
module.exports=core();
