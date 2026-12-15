'use strict';
function compareTracks(C,cat,M,A){
 const eps=.003,dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 function beltSdf(q,v){const d=C.sectionDistance(q,v[1],v[2]);return Math.max(Math.abs(v[0]-q.center[0])-q.halfWidth,d-q.outerRadius,q.innerRadius-d)}
 function testPair(p,v,sdf,pts){let d=0;for(const q of pts)d=Math.max(d,-A.sdf(p,q));for(const q of v)d=Math.max(d,-sdf(q));return d}
 let totals={bodies:0,modules:0,checks:0,before:0,after:0,newPairs:0,removedPairs:0,worsened:0,unchangedOrReduced:0,oldDiscsExcluded:0,rollerVsBody:0},rows=[];
 for(const b of cat.filter(b=>b.loco==='esteira')){
  const tracks=b.pecas.map((p,i)=>({p,i})).filter(x=>x.p.n==='esteira');
  const oldDiscs=new Set(b.pecas.map((p,i)=>({p,i})).filter(({p})=>p.k==='cyl'&&Math.abs(Math.abs(p.rot?.[2]||0)-90)<1&&p.s[1]<=.012&&tracks.some(t=>Math.abs(Math.abs(p.p[0]-t.p.p[0])-t.p.s[0])<.015&&Math.abs(p.p[1]-t.p.p[1])<.002&&Math.abs(p.p[2]-t.p.p[2])<=t.p.s[2])).map(x=>x.i));
  totals.oldDiscsExcluded+=oldDiscs.size;const excluded=new Set([...oldDiscs,...tracks.map(t=>t.i)]);
  const rest=b.pecas.map((p,i)=>({p,i})).filter(x=>!excluded.has(x.i)).map(x=>({...x,v:M.piece(x.p,2).v.concat(A.sdf(x.p,x.p.p)<-eps?[x.p.p]:[])}));
  let sets=[];
  for(const {p,i} of tracks){const q=C.params(p),m=C.ring(q),old=M.piece(p,2).v.concat([p.p]),rollers=C.rollers(q),rs=rollers.map(p=>({p,v:M.piece(p,2).v.concat([p.p])}));let before=[],after=[],rollerHits=[];
   for(const x of rest){const d0=testPair(x.p,x.v,v=>A.sdf(p,v),old),d1=testPair(x.p,x.v,v=>beltSdf(q,v),m.v);totals.checks++;
    if(d0>eps)before.push({part:x.i,name:x.p.n||x.p.k,depth:+d0.toFixed(6)});
    if(d1>eps)after.push({part:x.i,name:x.p.n||x.p.k,depth:+d1.toFixed(6)});
    if(d1>eps&&d0<=eps)totals.newPairs++;if(d0>eps&&d1<=eps)totals.removedPairs++;if(d0>eps&&d1>d0+eps)totals.worsened++;else totals.unchangedOrReduced++;
    for(let j=0;j<rs.length;j++){let a=rs[j],d=testPair(x.p,x.v,v=>A.sdf(a.p,v),a.v);if(d>eps)rollerHits.push({roller:j,part:x.i,name:x.p.n||x.p.k,depth:+d.toFixed(6)})}
   }
   totals.before+=before.length;totals.after+=after.length;totals.rollerVsBody+=rollerHits.length;totals.modules++;
   sets.push({sourceIndex:i,before,after,rollerHits,status:after.length||rollerHits.length?'INTEGRATION_INTERFERENCE_REVIEW':'NO_SAMPLED_REST_HIT'});
  }totals.bodies++;rows.push({id:b.id,oldDiscsExcluded:[...oldDiscs],sets});
 }return {method:'same rest body parts; old track solid vs new hollow belt, sampled vertices+valid center for primitive, analytic belt SDF; new internal rollers tested separately; no continuous proof or approval',eps,totals,rows};
}
console.log(JSON.stringify(compareTracks(require('../js/xodo-track-core.js'),require('../fabrica_saida/corpos.json'),require('../js/xodo-body-n4.js'),require('../js/xodo-body-assembly.js')),null,2));