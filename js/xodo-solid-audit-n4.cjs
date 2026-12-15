'use strict';
const EPS=.002,CLEAR=.02;
const clone=x=>JSON.parse(JSON.stringify(x));
const inside=(p,v,A)=>A.sdf(p,v);
const bounds=v=>{let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const q of v)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q[i]);hi[i]=Math.max(hi[i],q[i]);}return {lo,hi}};
const overlap=(a,b)=>a.lo.every((v,i)=>v<b.hi[i]-EPS&&b.lo[i]<a.hi[i]-EPS);
const vertices=(p,M)=>M.piece(p,1).v;
function trackSets(b){return b.pecas.map((p,i)=>({p,i})).filter(o=>o.p.n==='esteira').map(({p,i})=>{
 const sign=Math.sign(p.p[0]);const rollers=b.pecas.map((q,j)=>({q,j})).filter(({q})=>q.k==='cyl'&&Math.abs(Math.abs(q.rot?.[2]||0)-90)<1&&q.s[1]<=.012&&Math.sign(q.p[0])===sign&&Math.abs(q.p[0]-p.p[0])<p.s[0]+.025&&Math.abs(q.p[1]-p.p[1])<.025&&Math.abs(q.p[2]-p.p[2])<=p.s[2]+.02).map(o=>o.j);return {i,sign,ids:[i,...rollers]};});}
function scan(b,A,M){let sets=trackSets(b),track=new Map();sets.forEach((s,i)=>s.ids.forEach(j=>track.set(j,i)));
 let v=b.pecas.map(p=>vertices(p,M)),boxes=v.map(bounds),hits=[],maxDepth=0;
 for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){
  const a=b.pecas[i],z=b.pecas[j],ta=track.get(i),tb=track.get(j);
  const kind=ta!==undefined||tb!==undefined?'track':'articulation';
  if(kind==='track'){if(ta===tb||a.n==='eixo de montagem N4'||z.n==='eixo de montagem N4')continue;}
  else if((a.j||null)===(z.j||null))continue;
  if(!overlap(boxes[i],boxes[j]))continue;
  let depth=0;for(const q of v[i])depth=Math.max(depth,-inside(z,q,A));for(const q of v[j])depth=Math.max(depth,-inside(a,q,A));
  if(depth<=EPS)continue;
  let pivot=null;if(kind==='articulation'){for(const [id,g] of Object.entries(b.grupos||{})){if((a.j===id&&(z.j||null)===(g.parent||null))||(z.j===id&&(a.j||null)===(g.parent||null))){pivot=g.pv;break;}}
   // A small overlap around the designed pivot is a mounting contact, not a body collision.
   if(pivot){const far=(q)=>Math.hypot(...q.map((x,k)=>x-pivot[k]))>.075;
    depth=0;for(const q of v[i])if(far(q))depth=Math.max(depth,-inside(z,q,A));for(const q of v[j])if(far(q))depth=Math.max(depth,-inside(a,q,A));if(depth<=EPS)continue;}}
  maxDepth=Math.max(maxDepth,depth);hits.push({i,j,kind,depth:+depth.toFixed(5)});
 }
 return {hits,maxDepth:+maxDepth.toFixed(5),track:hits.filter(x=>x.kind==='track').length,articulation:hits.filter(x=>x.kind==='articulation').length};
}
function repairTracks(raw,A,M){let b=clone(raw),sets=trackSets(b),allTrack=new Set(sets.flatMap(s=>s.ids)),shifted=0;
 for(const s of sets){const t=b.pecas[s.i],old=t.p.slice(),box=bounds(vertices(t,M));let edge=s.sign>0?box.lo[0]:-box.hi[0],required=edge,base=null,baseOuter=-Infinity;
  for(let j=0;j<b.pecas.length;j++){const p=b.pecas[j];if(allTrack.has(j)||p.n==='eixo de montagem N4')continue;let q=bounds(vertices(p,M));if(q.hi[1]<=box.lo[1]+EPS||q.lo[1]>=box.hi[1]-EPS||q.hi[2]<=box.lo[2]+EPS||q.lo[2]>=box.hi[2]-EPS)continue;
   let outer=s.sign>0?q.hi[0]:-q.lo[0];if(outer+CLEAR>required)required=outer+CLEAR;if(!p.j&&outer>baseOuter){baseOuter=outer;base=p;}}
  const dx=Math.max(0,required-edge);if(dx<=EPS)continue;shifted++;
  for(let j of s.ids){const p=b.pecas[j];p.p[0]+=s.sign*dx;}
  // Dedicated axle: overlap is intentional at the hub and chassis mounting surface only.
  if(base){let y=old[1],z=old[2],candidate=[base.p[0],y,z];if(A.sdf(base,candidate)>0)candidate=base.p.slice();
   let target=[t.p[0]-s.sign*t.s[0]*.7,y,z],a=candidate,p=target.map((x,i)=>(x+a[i])/2);
   b.pecas.push({k:'cap',a,b:target,p,s:[.025],c:'#aab1c0',n:'eixo de montagem N4'});}
 }
 return {body:b,shifted};}
function repairLimbs(raw,A,M){
 let b=clone(raw),actions=[],current=scan(b,A,M);
 function accept(candidate,action){let r=scan(candidate,A,M);if(r.hits.length<current.hits.length&&r.track<=current.track&&A.graph(candidate.pecas,M.piece).components()===1){b=candidate;current=r;actions.push(action);return true;}return false;}
 if(/^c_oito_pernas_|^m_pernas8_/.test(b.id)){
  let c=clone(b);for(let p of c.pecas){let g=c.grupos[p.j];if(g?.anim!=='perna')continue;for(let k of ['a','b','p'])if(p[k])p[k][2]=g.pv[2]+(p[k][2]-g.pv[2])*.22;}
  accept(c,{type:'separate-leg-lanes',factor:.22});
 }
 const angles={'m_rodas2_torso':10,'m_rodas4_torso':10,'m_rodas6_torso':15,'m_pernas8_torso':30,'m_disco_bracos':5,'m_disco_torso':25},angle=angles[b.id];
 if(angle){let c=clone(b);for(const [id,g] of Object.entries(c.grupos)){if(g.anim!=='braco'||!id.startsWith('braco_u')||Math.abs(g.pv[0])<.1)continue;let a=angle*Math.sign(g.pv[0])*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);let children=new Set([id]);for(let k=0;k<Object.keys(c.grupos).length;k++)for(const [child,h] of Object.entries(c.grupos))if(children.has(h.parent))children.add(child);const rot=v=>{let x=v[0]-g.pv[0],y=v[1]-g.pv[1];return [g.pv[0]+x*cs-y*sn,g.pv[1]+x*sn+y*cs,v[2]]};for(const p of c.pecas)if(children.has(p.j)){for(const k of ['p','a','b'])if(p[k])p[k]=rot(p[k]);if(p.k!=='cap'){let r=p.rot||[0,0,0];p.rot=[r[0],r[1],r[2]+a*180/Math.PI]}}for(let child of children)if(child!==id)c.grupos[child].pv=rot(c.grupos[child].pv);}
 accept(c,{type:'rigid-arm-rest-rotation',degrees:angle});
 }
 return {body:b,after:current,actions};
}
function run(raw,A,M){const before=scan(raw,A,M),fix=repairTracks(raw,A,M),limbs=repairLimbs(fix.body,A,M);return {...fix,...limbs,before,connected:A.graph(limbs.body.pecas,M.piece).components()===1};}
module.exports={run,scan,repairTracks,repairLimbs,trackSets};
