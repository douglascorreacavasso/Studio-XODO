'use strict';
function run(data,audit,M,R,A,previous,limitRig){
 const types=['leg','arm','claw','wing','fin','tail'], all=f=>Object.fromEntries(types.map(t=>[t,f]));
 const configs=[all(.75),all(.5),{arm:.5,claw:.5},{leg:.5}];
 const states=[{distance:0,gain:0,heading:0,time:0},...Array.from({length:36},(_,i)=>({distance:(i+1)*.65*.85/36,gain:1,heading:0,time:(i+1)*.031,rotorPhase:(i+1)*Math.PI/18}))];
 const key=h=>h.i+':'+h.j;
 function metrics(a,b){let old=new Map(a.flagged.map(h=>[key(h),h]));return {before:a.flagged.length,after:b.flagged.length,emergentBefore:a.emergent,emergentAfter:b.emergent,newPairs:b.flagged.filter(h=>!old.has(key(h))).length,worsened:b.flagged.filter(h=>old.has(key(h))&&h.maxDepth>old.get(key(h)).maxDepth+.003).length}}
 const ok=m=>m.newPairs===0&&m.worsened===0&&m.after<=m.before&&m.emergentAfter<m.emergentBefore;
 const adapted=l=>({...R,prepare:model=>limitRig(R.prepare(model),l)});
 let rows=[],accepted=[];
 for(const b of data){const pre=previous.bodies.find(x=>x.id===b.id);if(!pre?.emergent)continue;
 const base=audit([b],M,R,A).bodies[0],trials=configs.map(l=>({limits:l,metrics:metrics(base,audit([b],M,adapted(l),A).bodies[0])}));
 const good=trials.filter(x=>ok(x.metrics)).sort((a,b)=>a.metrics.emergentAfter-b.metrics.emergentAfter||Object.values(b.limits).reduce((s,x)=>s+x,0)-Object.values(a.limits).reduce((s,x)=>s+x,0));
 let holdout=null,selected=null;
 if(good.length){const base2=audit([b],M,R,A,{states}).bodies[0];for(const g of good){const m=metrics(base2,audit([b],M,adapted(g.limits),A,{states}).bodies[0]);if(ok(m)){selected=g;holdout=m;break}}}
 if(selected)accepted.push({id:b.id,limits:selected.limits,holdout});rows.push({id:b.id,trials,selected:selected?.limits||null,holdout});
 }
 return {summary:{bodies:rows.length,trials:rows.reduce((s,r)=>s+r.trials.length,0),accepted:accepted.length,holdout:accepted.reduce((s,r)=>{for(const [k,v] of Object.entries(r.holdout))s[k]=(s[k]||0)+v;return s},{})},rows,accepted};
}
const result=run(require('../fabrica_saida/corpos.json'),require('./auditoria-cinematica-n5.cjs'),require('../js/xodo-body-n4.js'),require('../js/xodo-body-rig.js'),require('../js/xodo-body-assembly.js'),require('./auditoria-cinematica-n5.json'),require('../js/xodo-rig-limits.js'));console.log(JSON.stringify(result,null,2));
