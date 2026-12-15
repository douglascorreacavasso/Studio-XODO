'use strict';
function test(C){
 let checks=0;const check=(ok,m)=>{if(!ok)throw Error(m);checks++};const proxy=(c,r=.1,start=0,end=0,pivot=[0,0,0],axis='z')=>({center:c,radius:r,start,end,pivot,axis});
 const a=proxy([1,0,0],.1,0,Math.PI),b=proxy([0,1,0]);check(C.sweep(a,b).status==='PROXY_CONTACT','midpoint rotational tunneling');check(C.sweep(a,proxy([0,3,0])).status==='CLEAR','far');check(C.sweep(a,proxy([1,0,0])).status==='PROXY_CONTACT','initial');check(C.sweep(a,proxy([-1,0,0])).status==='PROXY_CONTACT','final');check(C.sweep(a,proxy([0,1.21,0]),{maxDepth:0}).status==='UNRESOLVED','fail closed');check(C.sweep(a,proxy([0,1.21,0])).status==='CLEAR','near separation');check(C.sweep(proxy([1,0,0]),proxy([1.2,0,0])).status==='PROXY_CONTACT','tangent');
 const sine={...a,start:0,end:Math.PI,law:'sine',amplitude:Math.PI/2};check(C.sweep(sine,b).status==='PROXY_CONTACT','sine midcycle');check(C.sweep(sine,proxy([0,3,0])).status==='CLEAR','sine clear');
 let seed=20261215,rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),stats={CLEAR:0,PROXY_CONTACT:0,UNRESOLVED:0},sampled=0;
 for(let i=0;i<800;i++){let p=()=>Array.from({length:3},()=>rand()*4-2),m=()=>proxy(p(),.1+rand()*.5,rand()*6-3,rand()*6-3,p(),['x','y','z'][Math.floor(rand()*3)]),a=m(),b=m(),r=C.sweep(a,b);stats[r.status]++;
  if(r.status==='CLEAR'){for(let j=0;j<=500;j++){let x=C.center(a,j/500),y=C.center(b,j/500);check(Math.hypot(...x.map((v,k)=>v-y[k]))>a.radius+b.radius,'false clear sample');sampled++}}
  else if(r.status==='PROXY_CONTACT'){let x=C.center(a,r.witness),y=C.center(b,r.witness);check(Math.hypot(...x.map((v,k)=>v-y[k]))<=a.radius+b.radius+1e-8,'invalid witness')}
 }
 let failed=false;try{C.sweep(proxy([0,0,0],0),b)}catch(e){failed=true}check(failed,'invalid radius');return {checks,randomCases:800,sampledClearChecks:sampled,stats};
}
console.log(JSON.stringify(test(require('../js/xodo-rotation-ccd.js')),null,2));