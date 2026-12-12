/* Studio XODÓ — V1.0.3: snapshot spatial broad phase and group inventory. */
(function(root){const api=(function createSpatial(){
 'use strict';
 const LEAF=12;
 const valid=b=>Array.isArray(b)&&b.length===6&&b.every(Number.isFinite)&&[0,2,4].every(i=>b[i]<=b[i+1]);
 // Bounds layout matches the existing editor: minX,maxX,minY,maxY,minZ,maxZ.
 const intersects=(a,b)=>[0,2,4].every(i=>a[i]<=b[i+1]&&a[i+1]>=b[i]);
 function union(rows){const b=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];for(const r of rows)for(const i of [0,2,4]){b[i]=Math.min(b[i],r.b[i]);b[i+1]=Math.max(b[i+1],r.b[i+1])}return b}
 function build(rows){
   if(!rows.length)return null;const b=union(rows);
   if(rows.length<=LEAF)return {b,rows};
   let axis=0;for(const i of [2,4])if(b[i+1]-b[i]>b[axis+1]-b[axis])axis=i;
   rows.sort((a,b)=>(a.b[axis]/2+a.b[axis+1]/2)-(b.b[axis]/2+b.b[axis+1]/2)||a.order-b.order);
   const m=rows.length>>1;return {b,left:build(rows.slice(0,m)),right:build(rows.slice(m))};
 }
 function create(objects,bounds,excluded=new Set()){
   const rows=[],fallback=[],all=[];
   for(const [order,o] of objects.entries()){
     if(excluded.has(o.id))continue;
     all.push(o);let b;
     try{b=bounds(o)}catch{}
     if(valid(b))rows.push({o,b:b.slice(),order});else fallback.push(o);
   }
   const root=build(rows);
   function candidates(o){
     let b;try{b=bounds(o)}catch{}
     if(!valid(b))return all.slice();
     const result=fallback.slice();
     function visit(n){if(!n||!intersects(n.b,b))return;if(n.rows){for(const r of n.rows)if(intersects(r.b,b))result.push(r.o)}else{visit(n.left);visit(n.right)}}
     visit(root);return result;
   }
   return {candidates,count:all.length,fallbackCount:fallback.length};
 }
 // No persistent index: callers construct a snapshot for each synchronous edit.
 // The supplied overlap is authoritative, including pre-existing conservative mesh/ramp behavior.
 function blocked(moved,objects,excluded,bounds,overlap,within,stats={}){
   stats.exact=0;stats.queries=0;
   const index=moved.length>=8&&objects.length>=64?create(objects,bounds,excluded):null;
   stats.indexed=!!index;
   const remaining=index?null:objects.filter(o=>!excluded.has(o.id));
   for(const o of moved){
     if(!within(o))return true;
     const candidates=index?index.candidates(o):remaining;stats.queries++;
     for(const b of candidates){stats.exact++;if(overlap(o,b))return true}
   }return false;
 }
 function groups(objects){
   const groups=new Map(),loose=[];
   for(const o of objects){
     if(!o.groupId){loose.push(o.id);continue}
     if(!groups.has(o.groupId))groups.set(o.groupId,{id:o.groupId,name:o.groupName||o.groupId,ids:[]});
     groups.get(o.groupId).ids.push(o.id);
   }
   return {groups:[...groups.values()],loose};
 }
 return Object.freeze({create,blocked,groups});
})();if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoSpatial=api;})(globalThis);
