'use strict';
function run(C,cat,M,P,SG){
 let tests=0;const check=(ok,msg)=>{if(!ok)throw Error(msg);tests++},norm=v=>Math.hypot(...v),dist=(a,b)=>norm(a.map((x,i)=>x-b[i])),near=(a,b,t=1e-8)=>Math.abs(a-b)<t;
 let rows=[],parts=0,triangles=0,rollerCount=0;
 for(const b of cat.filter(b=>b.loco==='esteira')){
 const tracks=b.pecas.map((p,i)=>({p,i})).filter(x=>x.p.n==='esteira');check(tracks.length===2,b.id+' pair');
 let sets=[];
 for(const {p,i} of tracks){const q=C.params(p),m=C.ring(q),r=C.rollers(q),quality=P.inspect(m),top=SG.topology({vertices:m.v,faces:m.f});check(quality.ok&&quality.closed&&!top.boundary&&!top.nonManifold&&!top.degenerate,b.id+' mesh');check(m.volume>0,'volume');check(C.sectionDistance(q,q.center[1],q.center[2])===0,'hollow');
 const expected=2*q.halfWidth*(Math.PI*(q.outerRadius**2-q.innerRadius**2)+4*q.straight*(q.outerRadius-q.innerRadius));check(Math.abs(m.volume-expected)/expected<.003,'volume formula');
 for(let k=0;k<r.length;k++){const a=r[k];check(C.sectionDistance(q,a.p[1],a.p[2])+a.s[0]+q.clearance<=q.innerRadius+1e-9,'roller belt clearance');check(a.s[1]<q.halfWidth,'roller width');check(Math.abs(C.sectionDistance(q,a.p[1],a.p[2])+a.s[0]+q.clearance-q.innerRadius)<1e-9,'roller support clearance');let mesh=M.piece(a,2);check(P.inspect(mesh).closed,'roller mesh');if(k)check(dist(a.p,r[k-1].p)>a.s[0]+r[k-1].s[0],'roller spacing')}
 for(let k=0;k<240;k++){let d=q.length*k/240,pt=C.belt(q,d),next=C.belt(q,d+q.length);check(dist(pt.point,next.point)<1e-8&&near(norm(pt.tangent),1)&&near(C.sectionDistance(q,pt.point[1],pt.point[2]),(q.outerRadius+q.innerRadius)/2),'belt phase');}
 const motor=C.drive(q,0,1,2*Math.abs(q.center[0]));check(motor.left<0&&motor.right>0&&near(motor.left,-motor.right),'turn');
 parts++;triangles+=m.f.length;rollerCount+=r.length;sets.push({sourceIndex:i,parameters:q,rollers:r,mesh:{vertices:m.v.length,triangles:m.f.length,volume:m.volume},phaseSamples:240});
 }rows.push({id:b.id,sets,status:'MODULE_ONLY_UNVALIDATED_BODY_INTEGRATION'});
 }
 return {summary:{bodies:rows.length,modules:parts,rollers:rollerCount,beltTriangles:triangles,tests},rows};
}
console.log(JSON.stringify(run(require('../js/xodo-track-core.js'),require('../fabrica_saida/corpos.json'),require('../js/xodo-body-n4.js'),require('../js/player-malhas-core.js'),require('../js/studio-games-mesh.js')),null,2));
