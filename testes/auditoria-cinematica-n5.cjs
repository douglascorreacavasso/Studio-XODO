'use strict';
function audit(data,M,R,A,options={}){
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>Math.hypot(...a),add=(a,b)=>a.map((v,i)=>v+b[i]);
 const eps=.003,profile=options.profile||{diameter:.65,height:1.2},states=options.states||[{distance:0,gain:0,heading:0,time:0},...Array.from({length:12},(_,i)=>({distance:(i+1)*profile.diameter*.85/12,gain:1,heading:0,time:(i+1)*.073,rotorPhase:(i+1)*Math.PI/6}))];
 const frame=p=>[p,add(p,[1,0,0]),add(p,[0,1,0]),add(p,[0,0,1])];
 function radius(p){if(p.k==='cap')return Math.max(norm(sub(p.a,p.p)),norm(sub(p.b,p.p)))+p.s[0];if(p.k==='tor')return p.s[0]+p.s[1];if(p.k==='sph')return Math.max(...p.s);return Math.hypot(...p.s,p.k==='tela'?.012:0)}
 function transform(v,p,n){const o=v[n],axes=[1,2,3].map(i=>sub(v[n+i],o)),scale=norm(axes[0]);if(!(scale>0)||axes.some(a=>Math.abs(norm(a)-scale)>1e-8)||Math.abs(dot(axes[0],axes[1]))>1e-8||Math.abs(dot(axes[0],axes[2]))>1e-8||Math.abs(dot(axes[1],axes[2]))>1e-8)throw Error('Transformação não rígida');return {o,scale,inv:q=>add(p,axes.map(a=>dot(sub(q,o),a)/(scale*scale)))}}
 function samples(p){const v=M.piece(p,1).v;return A.sdf(p,p.p)<-eps?v.concat([p.p]):v}
 function penetration(pa,pb,va,vb,ta,tb){let d=0;for(const v of va)d=Math.max(d,-A.sdf(pb,tb.inv(v)));for(const v of vb)d=Math.max(d,-A.sdf(pa,ta.inv(v)));return d}
 function check(ok,label){if(!ok)throw Error('Fixture: '+label)}
 const sphere=x=>({k:'sph',p:[x,0,0],s:[1,1,1]});
 for(const [x,expected] of [[3,false],[2,false],[1.5,true],[0,true]]){let a=sphere(0),b=sphere(x);check((penetration(a,b,samples(a),samples(b),transform(frame(a.p),a.p,0),transform(frame(b.p),b.p,0))>eps)===expected,'sphere '+x)}
 let p=[2,3,4],t=transform([[5,6,7],[5,8,7],[3,6,7],[5,6,9]],p,0);check(norm(sub(t.inv([3,8,9]),[3,4,5]))<1e-9,'rotated scaled frame');
 let total={bodies:data.length,parts:0,poses:0,relativePairs:0,rigidPairsExcluded:0,pairPoseChecks:0,broadPhaseCandidates:0,restPairs:0,emergentPairs:0,flaggedPairs:0,flaggedBodies:0,fixtures:5,thresholdNativeUnits:eps},bodies=[];
 for(const b of data){
 const rotor=i=>/^c_drone_/.test(b.id)&&b.pecas[i].k==='rbox'&&b.pecas[i-1]?.k==='tor'&&b.pecas[i].s[1]<=.01;
 const raw=b.pecas.map((p,i)=>rotor(i)?{...p,p:b.pecas[i-1].p.slice()}:p);
 const parts=raw.map((p,i)=>({group:p.j||null,mesh:{v:samples(p)},source:{kind:p.k,center:p.p,size:p.s,rotation:p.rot||[0,0,0],rotor:rotor(i)}}));
 const rig=R.prepare({id:b.id,locomotion:b.loco,groups:b.grupos,parts}),n=parts.map(p=>p.mesh.v.length),radii=raw.map(radius);
 for(let i=0;i<parts.length;i++)parts[i].mesh.v=parts[i].mesh.v.concat(frame(raw[i].p));
 const signature=i=>{let a=[rig.motors[i]],g=rig.groups[parts[i].group]?.parent;while(g){a.push(rig.groupMotor[g]);g=rig.groups[g]?.parent}return JSON.stringify(a)};
 const sig=parts.map((_,i)=>signature(i)),pairs=[];
 for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){if(sig[i]===sig[j])total.rigidPairsExcluded++;else pairs.push([i,j])}
 total.parts+=parts.length;total.relativePairs+=pairs.length;const hits=new Map();
 for(let k=0;k<states.length;k++){const posed=R.pose(rig,states[k],profile),frames=posed.map((p,i)=>transform(p.vertices,raw[i].p,n[i])),vs=posed.map((p,i)=>p.vertices.slice(0,n[i]));total.poses++;
 for(const [i,j] of pairs){total.pairPoseChecks++;let a=frames[i],c=frames[j];if(norm(sub(a.o,c.o))>radii[i]*a.scale+radii[j]*c.scale+1e-9)continue;total.broadPhaseCandidates++;
 const d=penetration(raw[i],raw[j],vs[i],vs[j],a,c);if(d<=eps)continue;
 const key=i+':'+j,h=hits.get(key)||{i,j,pieceA:raw[i].n||raw[i].k,pieceB:raw[j].n||raw[j].k,groupA:parts[i].group,groupB:parts[j].group,restDepth:0,maxDepth:0,poses:[]};if(k===0)h.restDepth=d;if(d>h.maxDepth){h.maxDepth=d;h.worstPose=k}h.poses.push(k);hits.set(key,h);
 }}
 const flagged=[...hits.values()].sort((a,b)=>b.maxDepth-a.maxDepth).map(h=>({...h,restDepth:+h.restDepth.toFixed(6),maxDepth:+h.maxDepth.toFixed(6)}));
 const rest=flagged.filter(h=>h.restDepth>0).length,emergent=flagged.length-rest;total.restPairs+=rest;total.emergentPairs+=emergent;total.flaggedPairs+=flagged.length;if(flagged.length)total.flaggedBodies++;
 bodies.push({id:b.id,family:b.loco,parts:parts.length,relativePairs:pairs.length,rest,emergent,status:flagged.length?'REVIEW_REQUIRED':'NO_HIT_IN_SAMPLED_RELATIVE_PAIRS',flagged});
 }
 return {method:'N5 sampled bidirectional primitive SDF, interior witnesses; relative-motion pairs only; no connector exemptions; not continuous or full physical certification',states,profile,total,bodies};
}
if(require.main===module){
const data=require('../fabrica_saida/corpos.json');
const result=audit(data,require('../js/xodo-body-n4.js'),require('../js/xodo-body-rig.js'),require('../js/xodo-body-assembly.js'));
console.log(JSON.stringify(result,null,2));
}
module.exports=audit;
