'use strict';
function run(C,M,R,cat){
 const profile={height:1.2,diameter:.65},travel=.65*.85,time=.876;
 const norm=v=>Math.hypot(...v),sub=(a,b)=>a.map((v,i)=>v-b[i]);
 function radius(p){if(p.k==='cap')return Math.max(norm(sub(p.a,p.p)),norm(sub(p.b,p.p)))+p.s[0];if(p.k==='tor')return p.s[0]+p.s[1];if(p.k==='sph')return Math.max(...p.s);return Math.hypot(...p.s,p.k==='tela'?.012:0)}
 let totals={bodies:0,pairs:0,rigidExcluded:0,hierarchyOrShiftExcluded:0,tested:0,CLEAR:0,PROXY_CONTACT:0,UNRESOLVED:0,nodes:0},rows=[];
 for(const b of cat){const rotor=i=>/^c_drone_/.test(b.id)&&b.pecas[i].k==='rbox'&&b.pecas[i-1]?.k==='tor'&&b.pecas[i].s[1]<=.01;
 const raw=b.pecas.map((p,i)=>rotor(i)?{...p,p:b.pecas[i-1].p.slice()}:p);
 const parts=raw.map((p,i)=>({group:p.j||null,mesh:M.piece(p,1),source:{kind:p.k,center:p.p,size:p.s,rotation:p.rot||[0,0,0],rotor:rotor(i)}})),rig=R.prepare({id:b.id,locomotion:b.loco,groups:b.grupos,parts});
 const scale=Math.min(profile.height/Math.max(.001,rig.restHeight),profile.diameter*.5/Math.max(.001,rig.radius));
 const proxies=parts.map((p,i)=>{let d=rig.motors[i];if(rig.groups[p.group]?.parent||d.maxShift!==undefined)return null;
 let q={center:raw[i].p,pivot:d.pivot||raw[i].p,radius:radius(raw[i]),axis:d.axis||'x',start:0,end:0};
 if(['wheel','track-roller','base-wheel','ball'].includes(d.type))q.end=travel/Math.max(.001,d.radius*scale);
 else if(d.type==='rotor')q.end=2*Math.PI*d.side;
 else if(d.type!=='static'){q.law='sine';q.amplitude=d.max*(d.side||1);q.end=d.type==='wing'?time*2*Math.PI*4:2*Math.PI}
 return q});
 let row={id:b.id,pairs:0,rigidExcluded:0,hierarchyOrShiftExcluded:0,tested:0,CLEAR:0,PROXY_CONTACT:0,UNRESOLVED:0,nodes:0,review:[]};
 for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){row.pairs++;
 const a=proxies[i],c=proxies[j];if(!a||!c){row.hierarchyOrShiftExcluded++;continue}
 const law=x=>JSON.stringify([x.pivot,x.axis,x.start,x.end,x.law||'linear',x.amplitude||0]);
 if((a.end===0&&c.end===0)||law(a)===law(c)){row.rigidExcluded++;continue}
 let r=C.sweep(a,c,{maxDepth:14,maxNodes:4096});row.tested++;row[r.status]++;row.nodes+=r.nodes;if(r.status!=='CLEAR')row.review.push({i,j,status:r.status,witness:r.witness??null,interval:r.interval??null});
 }
 for(const k of Object.keys(totals))if(k!=='bodies')totals[k]+=row[k];totals.bodies++;rows.push(row);
 }return {scope:'One nominal fixed gain=1 cycle, low detail rig, distance/time/rotor phase linear; analytical enclosing spheres with sine and linear rotation. Root common transform and common translation do not affect pair distance. Hierarchies and nonrotational shifts excluded. PROXY_CONTACT is not a mesh collision. CLEAR is separation of proxies within this trajectory only.',profile,travel,time,totals,rows}
}
console.log(JSON.stringify(run(require('../js/xodo-rotation-ccd.js'),require('../js/xodo-body-n4.js'),require('../js/xodo-body-rig.js'),require('../fabrica_saida/corpos.json')),null,2));