(function(root){'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), finite=v=>typeof v==='number'&&Number.isFinite(v);
function valid(c){return !!c&&['clock','rider'].includes(c.mode)&&Array.isArray(c.poses)&&c.poses.length>=2&&c.poses.length<=100&&c.poses.every(p=>Array.isArray(p)&&p.length===3&&p.every(finite))&&(c.mode==='clock'?finite(c.period)&&c.period>=1&&finite(c.transition)&&c.transition>0&&c.transition<=c.period:finite(c.speed)&&c.speed>0&&c.speed<=20);}
function offset(c,t){let n=c.poses.length,k=Math.floor(t/c.period)%n;if(k===0&&t<c.period)return c.poses[0].slice();let u=clamp((t%c.period)/c.transition,0,1),a=c.poses[(k+n-1)%n],b=c.poses[k];return a.map((v,i)=>v+(b[i]-v)*u)}
function step(s,dt){let R=root.Xodo30Runtime;if(!R&&typeof module!=='undefined')R=require('./20-runtime.js');if(!s.cycle33)s.cycle33=s.objects.filter(o=>valid(o.motionCycle)).map(o=>({id:o.id,base:[o.x,o.y,o.z],target:0,progress:0}));let a=s.actor,p=s.profile,axes=['x','y','z'];for(let m of s.cycle33){let o=s.objects.find(o=>o.id===m.id);if(!o)continue;let c=o.motionCycle, riding=a.ground===o.id, desired;
if(c.mode==='clock')desired=offset(c,s.motionTime??s.t);else{if(riding&&m.target===0&&m.progress===0)m.target=1;if(!riding&&m.progress>=1)m.target=0;let target=m.target?1:0,dist=Math.hypot(...c.poses[1].map((v,i)=>v-c.poses[0][i]))||1;m.next=clamp(m.progress+Math.sign(target-m.progress)*dt*c.speed/dist,0,1);desired=c.poses[0].map((v,i)=>v+(c.poses[1][i]-v)*m.next)}
let del=axes.map((k,i)=>m.base[i]+desired[i]-o[k]),len=Math.hypot(...del);if(len<1e-8)continue;let factor=Math.min(1,dt*(c.mode==='clock'?2:c.speed)/len),q={...o};axes.forEach((k,i)=>q[k]+=del[i]*factor);let b=R.bounds(q),n=s.area/2;if(b[0]<-n-1e-5||b[1]>n+1e-5||b[4]<-n-1e-5||b[5]>n+1e-5||b[2]<-1e-5||s.objects.some(k=>k!==o&&!R.nonsolid(k)&&R.overlap(b,R.bounds(k))))continue;
let aNext={...a};if(riding){axes.forEach(k=>aNext[k]+=q[k]-o[k]);if(!R.allowsPosition(s,aNext)||R.bodyBlocked(aNext,p,s.objects,o.id))continue}else if(R.bodyBlocked(a,p,[q]))continue;
axes.forEach(k=>{o[k]=q[k];if(riding)a[k]=aNext[k]});if(c.mode==='rider')m.progress=m.next;
}}
const api={valid,offset,step};root.Xodo33Motion=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
