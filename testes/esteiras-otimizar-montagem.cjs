'use strict';
function optimize(C,M,A,data){
 const eps=.003,dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i])),round=x=>+x.toFixed(6);
 function samples(m){return m.v.concat(m.f.map(f=>f.reduce((p,i)=>p.map((v,j)=>v+m.v[i][j]/3),[0,0,0])))}
 function primitive(p){const v=samples(M.piece(p,1));if(A.sdf(p,p.p)<-eps)v.push(p.p);return v}
 function ringSdf(q,v){let d=C.sectionDistance(q,v[1],v[2]);return Math.max(Math.abs(v[0]-q.center[0])-q.halfWidth,d-q.outerRadius,q.innerRadius-d)}
 function depth(v,sdf,w,sdf2){let d=0;for(let p of v)d=Math.max(d,-sdf2(p));for(let p of w)d=Math.max(d,-sdf(p));return d}
 let results=[],summary={bodies:0,trials:0,clearCandidates:0,zeroOffset:0,improved:0,beforeBelt:0,beforeRoller:0,afterBelt:0,afterRoller:0,unresolved:0};
 for(let b of data.filter(b=>b.loco==='esteira')){
 let tracks=b.pecas.map((p,i)=>({p,i})).filter(x=>x.p.n==='esteira'),exclude=new Set(tracks.map(t=>t.i));
 for(let i=0;i<b.pecas.length;i++){let p=b.pecas[i];if(p.k==='cyl'&&Math.abs(Math.abs(p.rot?.[2]||0)-90)<1&&p.s[1]<=.012&&tracks.some(t=>Math.abs(Math.abs(p.p[0]-t.p.p[0])-t.p.s[0])<.015&&Math.abs(p.p[1]-t.p.p[1])<.002&&Math.abs(p.p[2]-t.p.p[2])<=t.p.s[2]))exclude.add(i)}
 let rest=b.pecas.map((p,i)=>({p,i})).filter(x=>!exclude.has(x.i)).map(x=>({...x,v:primitive(x.p)}));
 function evaluate(offset){
  let beltHits=[],rollerHits=[],sets=[];
  for(let {p,i} of tracks){let shifted={...p,p:[p.p[0]+Math.sign(p.p[0])*offset,p.p[1],p.p[2]]},q=C.params(shifted),v=samples(C.ring(q)),roll=C.rollers(q),rv=roll.map(primitive);
   for(let x of rest){let d=depth(v,a=>ringSdf(q,a),x.v,a=>A.sdf(x.p,a));if(d>eps)beltHits.push({track:i,part:x.i,depth:round(d)});
    for(let k=0;k<roll.length;k++){let d=depth(rv[k],a=>A.sdf(roll[k],a),x.v,a=>A.sdf(x.p,a));if(d>eps)rollerHits.push({track:i,roller:k,part:x.i,depth:round(d)})}
   }
   sets.push({sourceIndex:i,parameters:q,rollers:roll});
  }
  return {offset,beltHits,rollerHits,sets};
 }
 let baseWidth=2*Math.max(...tracks.map(t=>Math.abs(t.p.p[0])+t.p.s[0])),maxOffset=Math.min(.12,baseWidth*.25/2),trials=[];
 for(let i=0;i<=Math.floor(maxOffset/.01+1e-9);i++){let r=evaluate(i*.01);trials.push(r);summary.trials++}
 let base=trials[0],best=trials.slice().sort((a,b)=>a.beltHits.length+a.rollerHits.length-b.beltHits.length-b.rollerHits.length||a.offset-b.offset)[0],clear=best.beltHits.length+best.rollerHits.length===0;
 summary.bodies++;summary.beforeBelt+=base.beltHits.length;summary.beforeRoller+=base.rollerHits.length;summary.afterBelt+=best.beltHits.length;summary.afterRoller+=best.rollerHits.length;summary.clearCandidates+=+clear;summary.zeroOffset+=+(best.offset===0);summary.improved+=+(best.beltHits.length+best.rollerHits.length<base.beltHits.length+base.rollerHits.length);summary.unresolved+=+!clear;
 results.push({id:b.id,status:clear?'CLEAR_SAMPLED_REST_MOUNT_REQUIRED':'UNRESOLVED',baseWidth,widthIncrease:round(2*best.offset/baseWidth),offset:best.offset,before:{belt:base.beltHits.length,rollers:base.rollerHits.length},after:{belt:best.beltHits.length,rollers:best.rollerHits.length},remaining:{belt:best.beltHits,rollers:best.rollerHits},sets:best.sets,trials:trials.map(t=>({offset:t.offset,belt:t.beltHits.length,rollers:t.rollerHits.length}))})
 }
 return {method:'symmetric lateral offsets, 0.01 increments, max 0.12 and 25% track envelope growth; surface vertices and triangle centroids, primitive interior witnesses. No shafts, mounting strength, movement, terrain or full collision proof. Candidates only.',eps,summary,results}
}
console.log(JSON.stringify(optimize(require('../js/xodo-track-core.js'),require('../js/xodo-body-n4.js'),require('../js/xodo-body-assembly.js'),require('../fabrica_saida/corpos.json')),null,2));