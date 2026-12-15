'use strict';
function repairOctopod(body,factor=1){
 const b=JSON.parse(JSON.stringify(body)),groups=Object.entries(b.grupos).filter(([id,g])=>g.anim==='perna'),dup=new Set(),knee=g=>b.pecas.filter(p=>p.j===g&&p.k==='sph');
 for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){const a=groups[i][0],c=groups[j][0];if(knee(a).some(x=>knee(c).some(y=>x.p.every((v,k)=>Math.abs(v-y.p[k])<1e-8)))){dup.add(a);dup.add(c)}}
 if(!dup.size)return null;
 for(const id of dup){const g=b.grupos[id],ps=b.pecas.filter(p=>p.j===id),ks=knee(id);if(ks.length!==1||ps.some(p=>!['cap','sph'].includes(p.k)))return null;const k=ks[0].p.slice(),dx=k[0]-g.pv[0];if(Math.abs(dx)<.1)return null;const dz=(g.pv[2]-k[2])*factor;
 const move=p=>[p[0],p[1],p[2]+dz*Math.max(0,Math.min(1,(p[0]-g.pv[0])/dx))];
 for(const p of ps){if(p.k==='cap'){p.a=move(p.a);p.b=move(p.b);p.p=p.a.map((v,i)=>(v+p.b[i])/2)}else p.p=move(p.p)}
 }
 return {body:b,groups:[...dup],factor};
}
module.exports=repairOctopod;
