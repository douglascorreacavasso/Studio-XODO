const A=require('../js/v1-terrain.js'),F=require('../js/v1-foundation.js');
const tests=function tests(A,F){
 const tests=[],metrics=[];const check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e)})}},throws=fn=>{try{fn();return false}catch{return true}},close=(a,b)=>Math.abs(a-b)<1e-9;
 let t=A.create(40,32,1);
 check('flat height and bounds',()=>A.sample(t,20,20)===1&&A.sample(t,-20,-20)===1&&A.sample(t,20.01,0)===null);
 check('invalid resolution',()=>throws(()=>A.create(40,1000)));
 check('invalid area',()=>throws(()=>A.create(0,16)));
 check('invalid heights',()=>throws(()=>A.validate({...t,heights:[NaN]})));
 check('brush raises center only',()=>{let r=A.brush(t,'raise',0,0,5,2);return A.sample(r,0,0)===3&&A.sample(r,10,10)===1&&A.sample(t,0,0)===1});
 check('brush lowering clamps base',()=>close(A.sample(A.brush(t,'lower',0,0,5,90),0,0),A.MIN));
 check('brush raising clamps maximum',()=>A.sample(A.brush(A.create(40,32,99),'raise',0,0,5,5),0,0)===A.MAX);
 check('smooth reduces spike',()=>{let r=A.brush(t,'raise',0,0,1,10),s=A.brush(r,'smooth',0,0,5,1);return A.sample(s,0,0)<11&&A.sample(s,0,0)>1});
 check('flatten target',()=>A.sample(A.brush(t,'flatten',0,0,5,1,4),0,0)===4);
 check('invalid brush operation',()=>throws(()=>A.brush(t,'unknown',0,0,5,1)));
 check('dune against rear edge descends inward',()=>{let r=A.preset(t,'dune',8,1);return close(A.sample(r,0,-20),9)&&A.sample(r,0,-10)>A.sample(r,0,0)&&A.sample(r,0,0)>A.sample(r,0,10)&&close(A.sample(r,0,20),1)});
 check('irregular basin',()=>{let r=A.preset(t,'basin',5,1);return A.sample(r,0,0)===1&&A.sample(r,19,0)>5&&A.sample(r,9,3)!==A.sample(r,-9,3)});
 check('mountain and plateau',()=>{let r=A.preset(t,'mountain',8,1),p=A.preset(t,'plateau',8,1);return A.sample(r,0,0)===9&&A.sample(r,20,20)===1&&A.sample(p,2,0)===9});
 check('no mutation of source',()=>t.heights.every(h=>h===1));
 for(const n of A.RES)for(const kind of ['mountain','dune','basin','plateau']){
  const r=A.preset(A.create(40,n),kind,8,1),m=A.mesh(r);check('closed oriented mesh '+n+' '+kind,()=>{
   let edges=new Map();for(const f of m.mesh.f)for(let i=0;i<f.length;i++){let a=f[i],b=f[(i+1)%f.length],key=a<b?a+':'+b:b+':'+a,val=edges.get(key)||[0,0];val[0]++;val[1]+=a<b?1:-1;edges.set(key,val)}return [...edges.values()].every(e=>e[0]===2&&e[1]===0)&&m.mesh.v.length<60000&&m.mesh.f.length<30000});
  check('native JSON roundtrip '+n+' '+kind,()=>{let p=A.project(r);return F.encode(p)===JSON.stringify(p)&&p.objects[0].rule.solid===false});
 }
 check('triangulated sample matches rendered top',()=>{let r=A.preset(t,'dune',8,1),m=A.mesh(r),count=0,err=0;for(let j=0;j<t.n;j++)for(let i=0;i<t.n;i++)for(const [u,v] of [[.2,.3],[.8,.6]]){let a=j*(t.n+1)+i,b=a+1,c=a+t.n+1,d=c+1,ys=[a,b,c,d].map(k=>m.mesh.v[k][1]*m.h),want=u+v<=1?ys[0]*(1-u-v)+ys[1]*u+ys[2]*v:ys[3]*(u+v-1)+ys[2]*(1-u)+ys[1]*(1-v);let x=((i+u)/t.n-.5)*t.area,z=((j+v)/t.n-.5)*t.area;err=Math.max(err,Math.abs(want-A.sample(r,x,z)));count++}metrics.push({samples:count,maxError:err});return err<1e-9});
 check('analytic slope of flat surface',()=>A.metrics(t).maxSlope===0);
 let d=A.preset(A.create(40,64),'dune',8,1),m=A.mesh(d);metrics.push({example:'rear dune',...A.metrics(d),meshVertices:m.mesh.v.length,meshFaces:m.mesh.f.length});
 return {tests,metrics};
};
const r=tests(A,F);console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0;
