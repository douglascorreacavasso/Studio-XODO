(function(root){'use strict';
const E=1e-5, clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), finite=v=>typeof v==='number'&&Number.isFinite(v), axes=['x','y','z'];
function valid(c){return !!c&&['clock','rider'].includes(c.mode)&&Array.isArray(c.poses)&&c.poses.length>=2&&c.poses.length<=100&&c.poses.every(p=>Array.isArray(p)&&p.length===3&&p.every(finite))&&c.poses[0].every(v=>v===0)&&(c.mode==='clock'?finite(c.period)&&c.period>=1&&finite(c.transition)&&c.transition>0&&c.transition<=c.period:c.poses.length===2&&finite(c.speed)&&c.speed>0&&c.speed<=20);}
function offset(c,t){t=finite(t)?Math.max(0,t):0;let n=c.poses.length,k=Math.floor(t/c.period)%n;if(k===0&&t<c.period)return c.poses[0].slice();let u=clamp((t%c.period)/c.transition,0,1),a=c.poses[(k+n-1)%n],b=c.poses[k];return a.map((v,i)=>v+(b[i]-v)*u)}
// Continuous AABB test: find the intersection of the open overlap intervals.
function swept(a,b,d){let lo=0,hi=1;for(let i=0;i<3;i++){let k=i*2,v=d[i],left=b[k]+E-a[k+1],right=b[k+1]-E-a[k];if(left>=right)return false;if(v===0){if(!(left<0&&right>0))return false;continue}let t1=left/v,t2=right/v;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>=hi)return false}return lo<hi}
function inside(b,n){return b[0]>=-n-E&&b[1]<=n+E&&b[4]>=-n-E&&b[5]<=n+E&&b[2]>=-E}
function actorBox(a,p){let r=p.diameter/2;return [a.x-r,a.x+r,a.y,a.y+p.height,a.z-r,a.z+r]}
function step(s,dt){if(!finite(dt)||dt<=0)return;let R=root.Xodo30Runtime;if(!R&&typeof module!=='undefined')R=require('./20-runtime.js');if(!R)return;
if(!Array.isArray(s.cycle33)||!s.cycle33.length)s.cycle33=s.objects.filter(o=>valid(o.motionCycle)).map(o=>({id:o.id,base:[o.x,o.y,o.z],target:0,progress:0}));
let a=s.actor,p=s.profile,n=s.area/2,byId=new Map(s.objects.map(o=>[o.id,o]));
for(let m of s.cycle33){let o=byId.get(m.id),c=o?.motionCycle;if(!o||!valid(c)||!Array.isArray(m.base)||m.base.length!==3||!m.base.every(finite))continue;
let riding=a.ground===o.id, desired,next;
if(c.mode==='clock')desired=offset(c,s.motionTime??s.t);
else{m.progress=finite(m.progress)?clamp(m.progress,0,1):0;m.target=m.target===1?1:0;if(riding&&m.target===0&&m.progress===0)m.target=1;if(!riding&&m.progress>=1)m.target=0;let dist=Math.hypot(...c.poses[1].map((v,i)=>v-c.poses[0][i]))||1;next=clamp(m.progress+Math.sign(m.target-m.progress)*dt*c.speed/dist,0,1);desired=c.poses[0].map((v,i)=>v+(c.poses[1][i]-v)*next)}
let del=axes.map((k,i)=>m.base[i]+desired[i]-o[k]),len=Math.hypot(...del);if(!finite(len))continue;if(len<1e-8){if(c.mode==='rider')m.progress=next;continue}
let factor=Math.min(1,dt*(c.mode==='clock'?2:c.speed)/len),d=del.map(v=>v*factor),q={...o};axes.forEach((k,i)=>q[k]+=d[i]);let b=R.bounds(q),old=R.bounds(o),solids=s.objects.filter(k=>k!==o&&!R.nonsolid(k));
if(!inside(b,n)||solids.some(k=>swept(old,R.bounds(k),d)||R.overlap(b,R.bounds(k))))continue;
let aNext={...a};if(riding){axes.forEach((k,i)=>aNext[k]+=d[i]);if(!inside(actorBox(aNext,p),n)||R.bodyBlocked(aNext,p,s.objects,o.id)||solids.some(k=>swept(actorBox(a,p),R.bounds(k),d)))continue}else if(swept(old,actorBox(a,p),d)||R.bodyBlocked(a,p,[q]))continue;
axes.forEach(k=>{o[k]=q[k];if(riding)a[k]=aNext[k]});if(c.mode==='rider'){let v=c.poses[1],den=v.reduce((sum,x)=>sum+x*x,0);m.progress=den>0?clamp(axes.reduce((sum,k,i)=>sum+(o[k]-m.base[i])*v[i],0)/den,0,1):next;if(Math.abs(m.progress-next)<1e-9)m.progress=next;}
}}
const api={valid,offset,step,swept};root.Xodo33Motion=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
