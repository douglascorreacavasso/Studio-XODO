/* XODÓ V1.0.7 — opt-in water and conservative surface sand layer. */
(function(root){const api=(function makeEnvironment(){
'use strict';
const E=1e-9,assert=(ok,msg)=>{if(!ok)throw Error(msg)},finite=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function water({width=6,length=12,depth=1,density=1,drag=.6,currentX=0,currentZ=.5}={},id='water_draft'){
 assert([width,length].every(v=>finite(v,.2,1000))&&finite(depth,.05,100)&&finite(density,.01,100)&&finite(drag,0,1)&&finite(currentX,-5,5)&&finite(currentZ,-5,5),'Água inválida');
 return {id,name:'Água experimental',type:'box',x:0,y:0,z:0,w:width,h:depth,d:length,rot:0,color:'#408db5',textures:{},body:'static',rule:{action:'water',solid:false,damage:0},xodoWater:{version:1,density,drag,currentX,currentZ}};
}
// Normalized radial shoreline: deterministic, simple star-shaped polygon, no holes.
function lake({width=12,length=18,depth=1,density=1,drag=.6,currentX=0,currentZ=0,irregularity=.22,seed=42,n=24}={},id='lake_draft'){
 assert(finite(irregularity,0,.45)&&Number.isSafeInteger(seed)&&[16,24,32].includes(n),'Margem inválida');
 let o=water({width,length,depth,density,drag,currentX,currentZ},id),v=[],f=[],ring=[],state=seed>>>0;
 for(let i=0;i<n;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;let a=2*Math.PI*i/n,r=.5*(1-irregularity*(state/4294967296));ring.push([r*Math.cos(a),r*Math.sin(a)])}
 for(let [x,z] of ring)v.push([x,0,z]);for(let [x,z] of ring)v.push([x,1,z]);
 let bot=v.push([0,0,0])-1,top=v.push([0,1,0])-1;
 for(let i=0;i<n;i++){let j=(i+1)%n;f.push([top,n+j,n+i],[bot,i,j],[i,n+i,n+j],[i,n+j,j])}
 return {...o,name:'Lago irregular experimental',type:'mesh',mesh:{v,f},xodoWater:{...o.xodoWater,shore:{version:1,ring}}};
}
function shoreline(o){const s=o?.xodoWater?.shore;if(!s||s.version!==1||!Array.isArray(s.ring)||![16,24,32].includes(s.ring.length))return null;
 const n=s.ring.length;for(let i=0;i<n;i++){let p=s.ring[i],a=2*Math.PI*i/n;if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))return null;let r=Math.hypot(...p);if(r<.274999||r>.500001||Math.abs(p[0]-r*Math.cos(a))>1e-8||Math.abs(p[1]-r*Math.sin(a))>1e-8)return null}// Ensure the edited mesh still describes the same water volume.
 const m=o.mesh;if(!m||!Array.isArray(m.v)||!Array.isArray(m.f)||m.v.length!==2*n+2||m.f.length!==4*n)return null;
 for(let i=0;i<n;i++){let [x,z]=s.ring[i];for(let y of [0,1]){let v=m.v[i+y*n];if(!Array.isArray(v)||v.length!==3||v[0]!==x||v[1]!==y||v[2]!==z)return null}
 let j=(i+1)%n,expected=[[2*n+1,n+j,n+i],[2*n,i,j],[i,n+i,n+j],[i,n+j,j]];
 for(let k=0;k<4;k++){let face=m.f[4*i+k];if(!Array.isArray(face)||face.length!==3||face.some((v,j)=>v!==expected[k][j]))return null}}
 if(JSON.stringify(m.v[2*n])!=='[0,0,0]'||JSON.stringify(m.v[2*n+1])!=='[0,1,0]')return null;
 return s.ring;
}
function inside(o,x,z){
 let a=o.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=x-o.x,dz=z-o.z,u=(dx*c-dz*s)/o.w,v=(dx*s+dz*c)/o.d;
 if(Math.abs(u)>.5+E||Math.abs(v)>.5+E)return false;
 if(o.type==='box')return true;
 let ring=shoreline(o);if(!ring)return false;
 for(let i=0;i<ring.length;i++){let a=ring[i],b=ring[(i+1)%ring.length]; // radial fan triangles
 let d=a[0]*b[1]-a[1]*b[0],p=(u*b[1]-v*b[0])/d,q=(a[0]*v-a[1]*u)/d;
 if(p>=-E&&q>=-E&&p+q<=1+E)return true}
 return false;
}
function waterVolume(o){assert(validWater(o),'Água inválida');if(o.type==='box')return o.w*o.d*o.h;let ring=shoreline(o),area=0;for(let i=0;i<ring.length;i++){let a=ring[i],b=ring[(i+1)%ring.length];area+=a[0]*b[1]-a[1]*b[0]}return area/2*o.w*o.d*o.h}
function validWater(o){let m=o?.xodoWater;return !!(m&&m.version===1&&(o.type==='box'&&!m.shore||o.type==='mesh'&&!!shoreline(o))&&o.rule?.action==='water'&&o.rule.solid===false&&[o.x,o.y,o.z,o.rot].every(Number.isFinite)&&finite(o.w,.2,1000)&&finite(o.d,.2,1000)&&finite(o.h,.05,100)&&finite(m.density,.01,100)&&finite(m.drag,0,1)&&finite(m.currentX,-5,5)&&finite(m.currentZ,-5,5))}
function immersion(o,a,p){
 if(!validWater(o)||![a.x,a.y,a.z,p.height].every(Number.isFinite)||p.height<=0)return 0;
 if(!inside(o,a.x,a.z))return 0;
 return clamp((Math.min(a.y+p.height,o.y+o.h)-Math.max(a.y,o.y))/p.height,0,1);
}
function flow(objects,a,p,dx,dz,dt){
 let best=null,fraction=0;for(let o of objects){let f=immersion(o,a,p);if(f>fraction){fraction=f;best=o}}
 if(!best)return {dx,dz};
 let m=best.xodoWater,rad=best.rot*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad),x=m.currentX*c+m.currentZ*s,z=-m.currentX*s+m.currentZ*c;
 return {dx:dx*(1-m.drag*fraction)+x*dt*fraction,dz:dz*(1-m.drag*fraction)+z*dt*fraction,waterId:best.id,fraction};
}
function sand({n=32,area=20,depth=.2,cap=.5}={}){
 assert([16,32,64].includes(n)&&finite(area,2,1000)&&finite(cap,.01,10)&&finite(depth,0,cap),'Camada inválida');
 return {version:1,n,area,cap,depths:Array(n*n).fill(depth)};
}
function validSand(s){assert(s&&s.version===1&&[16,32,64].includes(s.n)&&finite(s.area,2,1000)&&finite(s.cap,.01,10)&&Array.isArray(s.depths)&&s.depths.length===s.n*s.n&&s.depths.every(v=>finite(v,0,s.cap+E)),'Camada de areia inválida');return s}
function volume(s){validSand(s);return s.depths.reduce((a,b)=>a+b,0)*(s.area/s.n)**2}
function transfer(a,i,j,amount,cap){let q=Math.min(Math.max(0,amount),a[i],Math.max(0,cap-a[j]));a[i]-=q;a[j]+=q;return q}
function footprint(s,x,z,r=.6,depth=.05){
 validSand(s);assert([x,z].every(Number.isFinite)&&finite(r,.01,1000)&&finite(depth,0,s.cap),'Pegada inválida');
 let a=s.depths.slice(),inside=[],ring=[],step=s.area/s.n;
 for(let j=0;j<s.n;j++)for(let i=0;i<s.n;i++){let d=Math.hypot((i+.5)*step-s.area/2-x,(j+.5)*step-s.area/2-z);if(d<r)inside.push(j*s.n+i);else if(d<r+step*2)ring.push(j*s.n+i)}
 for(let i of inside){let remaining=Math.min(depth,a[i]);for(let j of ring){remaining-=transfer(a,i,j,remaining,s.cap);if(remaining<E)break}}
 return {...s,depths:a};
}
function relax(s,angle=35,passes=1){
 validSand(s);assert(finite(angle,0,89)&&Number.isInteger(passes)&&passes>=0&&passes<=50,'Relaxamento inválido');
 let a=s.depths.slice(),limit=s.area/s.n*Math.tan(angle*Math.PI/180);
 for(let k=0;k<passes;k++)for(let j=0;j<s.n;j++)for(let i=0;i<s.n;i++){
  let u=j*s.n+i;for(let v of [i+1<s.n?u+1:-1,j+1<s.n?u+s.n:-1]){if(v<0)continue;let diff=a[u]-a[v];if(Math.abs(diff)>limit){let hi=diff>0?u:v,lo=diff>0?v:u;transfer(a,hi,lo,(Math.abs(diff)-limit)/2,s.cap)}}
 }return {...s,depths:a};
}
function sandMesh(s,T){
 validSand(s);let t=T.create(s.area,s.n,.05);t.heights=t.heights.map((_,k)=>{let i=k%(s.n+1),j=Math.floor(k/(s.n+1)),sum=0,count=0;for(let y of [j-1,j])for(let x of [i-1,i])if(x>=0&&x<s.n&&y>=0&&y<s.n){sum+=s.depths[y*s.n+x];count++}return .05+sum/count});
 let o=T.mesh(t,'sand_draft','#c5a56b');o.name='Camada superficial de areia (visual)';o.xodoSand={version:1,layer:JSON.parse(JSON.stringify(s))};return o;
}
function project(o){
 const area=Math.min(1000,Math.max(2,o.w,o.d)+(validWater(o)?2:0));
 let objects=[o];
 if(validWater(o)){objects=[{...o,y:.1},{id:o.id+'_floor',name:'Piso de ensaio',type:'slab',x:0,y:0,z:0,w:area,h:.1,d:area,rot:0,color:'#b6ab94',textures:{},body:'static',terrainBase:true}]}
 return {version:1,name:o.name,area,objects,textures:[],assets:[],plan:[],portal:null,terrain:null}
}
return Object.freeze({water,lake,shoreline,inside,waterVolume,validWater,immersion,flow,sand,validSand,volume,footprint,relax,sandMesh,project});
})();if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoEnvironment=api;})(globalThis);
