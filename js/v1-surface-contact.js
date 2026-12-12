/* XODÓ V1.0.5 — experimental contact over canonical terrain/bridge meshes. */
(function(root){const T=typeof module==='object'&&module.exports?require('./v1-terrain.js'):root.XodoTerrainLab;const api=(function makeContact(T){
'use strict';
const E=1e-5,limits={ovo:12,base:25,pernas:35,avancado:45},cache=new WeakMap();
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
function bridge({width=2,length=12,rise=1.2,end=.3,thickness=.18,n=32}={},id='bridge_draft',color='#a67c52'){
 assert([width,length,rise,end,thickness].every(Number.isFinite)&&width>=.3&&width<=100&&length>=1&&length<=1000&&rise>=0&&end>=thickness&&end+rise<=100&&thickness>=.02&&[16,32,64].includes(n),'Parâmetros de ponte inválidos');
 let h=end+rise,v=[],f=[];
 for(let j=0;j<=n;j++){let z=j/n-.5,top=(end+rise*(1-4*z*z))/h,bot=top-thickness/h;v.push([-.5,top,z],[.5,top,z],[-.5,bot,z],[.5,bot,z])}
 for(let j=0;j<n;j++){let a=j*4,b=a+4;f.push([a,b,a+1],[a+1,b,b+1],[a+2,a+3,b+2],[a+3,b+3,b+2],[a,a+2,b],[a+2,b+2,b],[a+1,b+1,a+3],[a+3,b+1,b+3])}
 let k=n*4;f.push([0,1,2],[1,3,2],[k,k+2,k+1],[k+1,k+2,k+3]);
 return {id,name:'Ponte arqueada experimental',type:'mesh',x:0,y:0,z:0,w:width,h,d:length,rot:0,color,textures:{},body:'static',mass:1,friction:.5,durability:100,mesh:{v,f},rule:{solid:true},xodoSurface:{version:1,kind:'bridge',params:{width,length,rise,end,thickness,n}}};
}
function enable(o){T.validate(o?.xodoTerrainDraft?.heightfield);let q={...o,rule:{...o.rule,solid:true},xodoSurface:{version:1,kind:'terrain'},xodoTerrainDraft:{...o.xodoTerrainDraft,collision:'experimental-heightfield'}};assert(!!compiled(q),'Malha diverge do mapa de alturas');return q}
function compiled(o,fresh=false){
 if(!o||o.type!=='mesh'||o.xodoSurface?.version!==1||o.rule?.solid!==true)return null;
 let k=cache.get(o);if(!fresh&&k&&k.mesh===o.mesh&&k.meta===o.xodoSurface&&k.draft===o.xodoTerrainDraft)return k.value;
 let value=null;
 try{let kind=o.xodoSurface.kind,expected,n;
 if(kind==='terrain'){let t=T.validate(o.xodoTerrainDraft.heightfield);expected=T.mesh(t);n=t.n}
 else if(kind==='bridge'){expected=bridge(o.xodoSurface.params);n=o.xodoSurface.params.n}else throw Error('Tipo inválido');
 assert(JSON.stringify(expected.mesh)===JSON.stringify(o.mesh),'Malha alterada');value={kind,n,v:expected.mesh.v};
 }catch{}
 cache.set(o,{mesh:o.mesh,meta:o.xodoSurface,draft:o.xodoTerrainDraft,value});return value;
}
function point(o,x,z){
 let c=compiled(o);if(!c||![o.x,o.y,o.z,o.w,o.h,o.d,o.rot,x,z].every(Number.isFinite)||Math.min(o.w,o.h,o.d)<=0)return null;
 let a=o.rot*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),dx=x-o.x,dz=z-o.z,u=(dx*cs-dz*sn)/o.w+.5,v=(dx*sn+dz*cs)/o.d+.5;
 if(u< -E||u>1+E||v< -E||v>1+E)return null;
 let U=Math.max(0,Math.min(1,u))*c.n,V=Math.max(0,Math.min(1,v))*c.n,i=Math.min(c.n-1,Math.floor(U)),j=Math.min(c.n-1,Math.floor(V)),s=U-i,t=V-j,top,bottom,gx=0,gz;
 if(c.kind==='bridge'){let a=c.v[j*4][1],b=c.v[(j+1)*4][1],lo=c.v[j*4+2][1],hi=c.v[(j+1)*4+2][1];top=a+(b-a)*t;bottom=lo+(hi-lo)*t;gz=(b-a)*c.n*o.h/o.d}
 else{let k=j*(c.n+1)+i,a=c.v[k][1],b=c.v[k+1][1],d=c.v[k+c.n+1][1],e=c.v[k+c.n+2][1];if(s+t<=1){top=a+(b-a)*s+(d-a)*t;gx=(b-a)*c.n*o.h/o.w;gz=(d-a)*c.n*o.h/o.d}else{top=e+(d-e)*(1-s)+(b-e)*(1-t);gx=(e-d)*c.n*o.h/o.w;gz=(e-b)*c.n*o.h/o.d}bottom=0}
 return {top:o.y+top*o.h,bottom:o.y+bottom*o.h,slope:Math.atan(Math.hypot(gx,gz))*180/Math.PI};
}
function footprint(o,x,z,r=0,full=true){
 if(!Number.isFinite(r)||r<0)return null;let a=o.rot*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),dx=x-o.x,dz=z-o.z;
 if(full&&(Math.abs(dx*cs-dz*sn)+r>o.w/2+E||Math.abs(dx*sn+dz*cs)+r>o.d/2+E))return null;
 let pts=[[x,z]];if(r>0)for(let i=0;i<8;i++){let a=i*Math.PI/4;pts.push([x+Math.cos(a)*r,z+Math.sin(a)*r])}
 let samples=pts.map(([x,z])=>point(o,x,z)).filter(Boolean);if(!samples.length||full&&samples.length!==pts.length)return null;
 return {top:Math.max(...samples.map(q=>q.top)),bottom:Math.min(...samples.map(q=>q.bottom)),slope:Math.max(...samples.map(q=>q.slope))};
}
function support(o,x,z,r=0){return footprint(o,x,z,r,true)?.top??null}
function blocked(o,a,p){let q=footprint(o,a.x,a.z,p.diameter/2,false);return !!q&&a.y<q.top-E&&a.y+p.height>q.bottom+E}
function allowed(o,x,z,p){let q=footprint(o,x,z,p.diameter/2);return !q||q.slope<=(limits[p.id]??25)+E}
function project(o,area=Math.max(o.w,o.d)){return {version:1,name:o.name,area:Math.max(2,area),objects:[o],textures:[],assets:[],plan:[],portal:null,terrain:null,catalogMeta:null}}
return Object.freeze({bridge,enable,compiled,point,footprint,support,blocked,allowed,project,limits});
})(T);if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoSurfaceContact=api;})(globalThis);
