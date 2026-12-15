'use strict';
// PLAYER native albedo/height/normal + Studio Games N4 texture frame and diffuse-normal shader.
// CPU rasterizer with per-pixel depth buffer; no decorative or generated concept art.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),unit=a=>mul(a,1/(Math.hypot(...a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Studio Games src/renderer.js, blob a5936c02885664236e5382432fcdb2d32a27ffd2.
function textureFrame(t,v){
 const c=Math.cos(t.rotation),s=Math.sin(t.rotation),local=a=>[c*a[0]-s*a[2],a[1],s*a[0]+c*a[2]],world=a=>[c*a[0]+s*a[2],a[1],-s*a[0]+c*a[2]];
 const n=local(t.normal),axis=n.map(Math.abs).indexOf(Math.max(...n.map(Math.abs))),u=axis===0?[0,0,1]:[1,0,0],b=axis===1?[0,0,1]:[0,1,0],q=local(sub(v,t.origin)),uv=[dot(q,u)*t.surface[1],dot(q,b)*t.surface[1]];
 const tangent=unit(sub(u,mul(n,dot(u,n)))),bitangent=unit(sub(b,mul(n,dot(b,n))));
 return [...uv,...t.normal,...world(tangent),...world(bitangent),...t.props];
}
const profiles={shell:{kind:'concrete',seed:530,strength:.12,tiling:1.8,tint:.18},metal:{kind:'metal',seed:731,strength:.30,tiling:1.6,tint:.65},grip:{kind:'fabric',seed:931,strength:.7,tiling:2.2,tint:.85},display:{kind:'concrete',seed:133,strength:.015,tiling:.5,tint:.05},sensor:{kind:'concrete',seed:350,strength:.06,tiling:.7,tint:.15}};
function maps(T,Q){const quality=Q.recipe(4),size=quality.texture;if(size!==1024)throw Error('Unexpected Studio N4 resolution');const cache={},meta={};for(const [key,p] of Object.entries(profiles)){const recipe=T.normalize({kind:p.kind,level:4,color:'#ffffff',seed:p.seed,rough:.5,metal:0,wear:0,moss:0,wet:0});const albedo=T.render(recipe,size,'albedo'),height=T.render(recipe,size,'height'),normal=T.render(recipe,size,'normal');cache[key]={...p,albedo,height,normal,size};let range=[255,0],nRange=[255,0];for(let i=0;i<height.length;i+=4){range[0]=Math.min(range[0],height[i]);range[1]=Math.max(range[1],height[i]);nRange[0]=Math.min(nRange[0],normal[i]);nRange[1]=Math.max(nRange[1],normal[i]);}if(range[0]===range[1]||nRange[0]===nRange[1])throw Error('Flat texture '+key);meta[key]={recipe,size,channels:['albedo','height','normal'],heightRange:range,normalXRange:nRange};}return {cache,meta,quality};}
function render(body,M,P,pack,size=320,detail=1,yaw=.48,pitch=.18){
 const parts=body.pecas.map((p,i)=>{const mesh=M.piece(p,detail),normals=P.normals(mesh),color=p.c==='$1'?body.pal[0]:p.c==='$2'?body.pal[1]:p.c;return {mesh,normals,color:/^#[0-9a-f]{6}$/i.test(color||'')?[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255):[.6,.6,.7],surface:M.surface(p,color,body)}});
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const p of parts)for(const v of p.mesh.v)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);}
 const center=lo.map((x,i)=>(x+hi[i])/2),V=unit([Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)]),right=unit(cross([0,1,0],V)),up=cross(V,right);
 let span=0;for(const p of parts)for(const v of p.mesh.v){const q=sub(v,center);span=Math.max(span,Math.abs(dot(q,right)),Math.abs(dot(q,up)));}const scale=size*.405/Math.max(.001,span);
 const project=v=>{let q=sub(v,center);return [size*.5+dot(q,right)*scale,size*.5-dot(q,up)*scale,dot(q,V)]};
 const rgb=new Uint8Array(size*size*3),depth=new Float32Array(size*size);depth.fill(-Infinity);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){let i=(y*size+x)*3,d=Math.hypot((x-size*.5)/size,(y-size*.42)/size);rgb[i]=Math.round(25-12*d);rgb[i+1]=Math.round(36-14*d);rgb[i+2]=Math.round(56-19*d);}
 const L=unit([.4,1,.6]),H=unit(L.map((x,i)=>x+V[i]));let pixels=0;
 for(const part of parts){const {mesh,normals,color,surface}=part,mat=pack.cache[surface.type]||pack.cache.shell, projected=mesh.v.map(project),linear=color.map(c=>c**2.2);
  for(const face of mesh.f){const a=projected[face[0]],b=projected[face[1]],c=projected[face[2]],den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-10)continue;
   const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(size-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(size-1,Math.ceil(Math.max(a[1],b[1],c[1])));
   const va=mesh.v[face[0]],vb=mesh.v[face[1]],vc=mesh.v[face[2]],na=normals[face[0]],nb=normals[face[1]],nc=normals[face[2]];
   if(!na||!nb||!nc)throw Error('Missing normals');
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den,w=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den,t=1-u-w;if(u<0||w<0||t<0)continue;
    const z=u*a[2]+w*b[2]+t*c[2],idx=y*size+x;if(z<=depth[idx])continue;depth[idx]=z;
    const wp=[u*va[0]+w*vb[0]+t*vc[0],u*va[1]+w*vb[1]+t*vc[1],u*va[2]+w*vb[2]+t*vc[2]],n=unit([u*na[0]+w*nb[0]+t*nc[0],u*na[1]+w*nb[1]+t*nc[1],u*na[2]+w*nb[2]+t*nc[2]]);
    const frame=textureFrame({normal:n,origin:[0,0,0],rotation:0,surface:[0,mat.tiling],props:[0,0]},wp),uv=frame.slice(0,2),T=frame.slice(5,8),B=frame.slice(8,11),s=mat.size,ix=(Math.floor((uv[0]-Math.floor(uv[0]))*s)+Math.floor((uv[1]-Math.floor(uv[1]))*s)*s)*4;
    const mx=mat.normal[ix]/127.5-1,my=mat.normal[ix+1]/127.5-1,mz=mat.normal[ix+2]/127.5-1,nn=unit(n.map((v,i)=>T[i]*mx*mat.strength+B[i]*my*mat.strength+v*mz));
    // Studio Games level 4 shader: linear albedo, diffuse + normal map and 24-power highlight.
    const diffuse=.3+.7*Math.max(0,dot(nn,L)),spec=Math.pow(Math.max(0,dot(nn,H)),24)*.14;
    for(let k=0;k<3;k++)rgb[idx*3+k]=Math.round(clamp(linear[k]*(1-mat.tint+mat.tint*mat.albedo[ix+k]/255)**2.2*diffuse+spec+surface.emission*linear[k]*.35)**(1/2.2)*255);
   }
  }
 }
 for(const z of depth)if(z>-Infinity)pixels++;if(!pixels)throw Error('Empty render '+body.id);return {rgb,size,pixels,parts:parts.length};
}
const crcTable=Array.from({length:256},(_,i)=>{let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const u32=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255],ascii=s=>Array.from(s,c=>c.charCodeAt(0));
function chunk(name,bytes){const k=ascii(name);let crc=0xffffffff;for(const b of k)crc=crcTable[(crc^b)&255]^(crc>>>8);for(const b of bytes)crc=crcTable[(crc^b)&255]^(crc>>>8);return [...u32(bytes.length),...k,...bytes,...u32((crc^0xffffffff)>>>0)]}
function deflate(raw){let arr=[0x78,0x01],bits=0,n=0;const put=(v,k)=>{bits|=v<<n;n+=k;while(n>=8){arr.push(bits&255);bits>>>=8;n-=8;}};const reverse=(v,k)=>{let r=0;while(k--){r=(r<<1)|(v&1);v>>>=1;}return r;};const literal=v=>{if(v<144)put(reverse(0x30+v,8),8);else if(v<256)put(reverse(0x190+v-144,9),9);else if(v<280)put(reverse(v-256,7),7);else put(reverse(0xc0+v-280,8),8);};
 const lb=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],le=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],db=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],de=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 const last=new Int32Array(65536);last.fill(-1);const hash=i=>((raw[i]*251+raw[i+1])*251+raw[i+2])&65535;put(3,3);for(let i=0;i<raw.length;){let len=0,dist=0;if(i+2<raw.length){let h=hash(i),p=last[h];last[h]=i;if(p>=0&&i-p<=32768){let m=Math.min(258,raw.length-i);while(len<m&&raw[p+len]===raw[i+len])len++;if(len>=3)dist=i-p;}}
 if(len>=3){let k=lb.length-1;while(lb[k]>len)k--;literal(257+k);if(le[k])put(len-lb[k],le[k]);k=db.length-1;while(db[k]>dist)k--;put(reverse(k,5),5);if(de[k])put(dist-db[k],de[k]);for(let j=1;j<len&&i+j+2<raw.length;j++)last[hash(i+j)]=i+j;i+=len;}else{literal(raw[i]);i++;}}
 literal(256);if(n)arr.push(bits&255);let a=1,b=0;for(const x of raw){a=(a+x)%65521;b=(b+a)%65521;}arr.push(...u32((b<<16)|a));return arr;
}
function png(rgb,w,h=w){const raw=new Uint8Array(h*(w*3+1));for(let y=0;y<h;y++){let off=y*(w*3+1);raw[off]=1;for(let x=0;x<w*3;x++)raw[off+1+x]=(rgb[y*w*3+x]-(x>=3?rgb[y*w*3+x-3]:0))&255;}return Uint8Array.from([137,80,78,71,13,10,26,10,...chunk('IHDR',[...u32(w),...u32(h),8,2,0,0,0]),...chunk('IDAT',deflate(raw)),...chunk('IEND',[])]);}
const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function base64(bytes){let s='';for(let i=0;i<bytes.length;i+=3){let a=bytes[i],b=bytes[i+1]||0,c=bytes[i+2]||0;s+=chars[a>>2]+chars[((a&3)<<4)|(b>>4)]+(i+1<bytes.length?chars[((b&15)<<2)|(c>>6)]:'=')+(i+2<bytes.length?chars[c&63]:'=');}return s;}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function svg(body,result){const data=base64(png(result.rgb,result.size));return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+result.size+'" height="'+result.size+'" viewBox="0 0 '+result.size+' '+result.size+'"><title>'+escape(body.id+' — '+body.nome+' — textura N4')+'</title><image width="100%" height="100%" xlink:href="data:image/png;base64,'+data+'"/></svg>';}
module.exports={maps,render,png,base64,svg,escape,textureFrame};
