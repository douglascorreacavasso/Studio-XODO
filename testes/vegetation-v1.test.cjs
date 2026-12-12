const A=require('../js/v1-vegetation.js'),F=require('../js/v1-foundation.js');globalThis.Xodo32Geometry=require('../js/v32-geometry.js');const R=require('../js/20-runtime.js');
const tests=function tests(A,F,R){
 const tests=[],metrics=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e)})}},throws=fn=>{try{fn();return false}catch{return true}};
 let f=A.forest(),b=A.barrier(),r=A.route(),tree=A.tree();
 check('single tree native project',()=>{let p=A.single({height:8,diameter:1.2,crown:4});return p.objects.length===13&&F.encode(p)===JSON.stringify(p)&&p.objects[1].h===8});
 check('deterministic forest',()=>JSON.stringify(f)===JSON.stringify(A.forest()));
 check('seed changes forest',()=>JSON.stringify(f)!==JSON.stringify(A.forest({seed:43})));
 check('invalid seed rejected',()=>throws(()=>A.forest({seed:-1})));
 check('overdense grid rejected',()=>throws(()=>A.forest({area:8,rows:16})));
 check('tree anatomy roles',()=>['tronco','raiz','galho','copa','folhas'].every(role=>tree.some(o=>o.xodoVegetation.role===role)));
 check('tree trunk solid only',()=>tree.filter(o=>!R.nonsolid(o)).length===1);
 check('shrub and grass decorative',()=>R.nonsolid(A.shrub('s',0,0))&&R.nonsolid(A.grass('g',0,0)));
 for(let p of [f,b,r]){
 check('unique IDs '+p.name,()=>new Set(p.objects.map(o=>o.id)).size===p.objects.length);
 check('native serialization '+p.name,()=>F.encode(p)===JSON.stringify(p));
 check('within scene horizontal bounds '+p.name,()=>p.objects.every(o=>{let z=R.bounds(o);return z[0]>=-p.area/2-1e-8&&z[1]<=p.area/2+1e-8&&z[4]>=-p.area/2-1e-8&&z[5]<=p.area/2+1e-8}));
 }
 check('barrier tangent trunks',()=>{let a=b.objects.filter(o=>o.xodoVegetation?.role==='barreira');return a.length===12&&a.every((o,i)=>i===0||Math.abs(o.x-a[i-1].x-(o.w+a[i-1].w)/2)<1e-9)});
 check('barrier blocks sampled corridor for all profiles',()=>{let trunks=b.objects.filter(o=>o.xodoVegetation?.role==='barreira'),n=0;for(let p of R.profiles)for(let x=-b.area/2+p.diameter/2;x<=b.area/2-p.diameter/2;x+=.05){n++;if(!R.bodyBlocked({x,y:.1,z:0},p,trunks))return false}metrics.push({barrierSamples:n});return true});
 check('runtime movement cannot cross center of barrier',()=>{let s=R.create(b,R.profiles[3]);Object.assign(s.actor,{x:1,y:.1,z:-3,ground:'veg_floor',vy:0});for(let i=0;i<240;i++)R.update(s,1/60,{z:1});return !s.actor.dead&&s.actor.z<0});
 check('progressive top heights',()=>r.vegetationStudy.steps.every((s,i,a)=>i===0||s.top>a[i-1].top));
 check('treasure on broad final trunk',()=>{let t=r.objects.find(o=>o.id==='veg_treasure'),s=r.vegetationStudy.steps.at(-1);return t.y===s.top&&s.diameter>r.vegetationStudy.steps[0].diameter});
 check('actual top support for every profile',()=>r.vegetationStudy.steps.every(s=>R.profiles.every(p=>Math.abs(R.support(r.objects,0,s.z,s.top+.01,p.diameter/2).y-s.top)<1e-8)));
 check('early and advanced analytic progression differs',()=>{let a=A.profiles.map(p=>A.assess(r,p));metrics.push({routeAssessment:a.map(x=>({profile:x.profile,firstBlocked:x.firstBlocked,allPossible:x.allPossible}))});return a[0].firstBlocked!==a[3].firstBlocked});
 function traverse(profile){
 let s=R.create(r,profile),steps=r.vegetationStudy.steps,rad=profile.diameter/2,landed=[];
 Object.assign(s.actor,{x:0,z:steps[0].z-steps[0].diameter/2-rad-.05,y:.1,ground:'veg_floor',vy:0});
 for(let i=0;i<steps.length;i++){
 let step=steps[i],prev=steps[i-1],launch=prev?prev.z+prev.diameter/2-rad-.05:s.actor.z;
 for(let n=0;n<300&&s.actor.z<launch-.04;n++)R.update(s,1/60,{z:1});
 let target=step.z-step.diameter/2+rad+.08;
 for(let n=0;n<240;n++){let diff=target-s.actor.z;R.update(s,1/60,{z:Math.max(-1,Math.min(1,diff/(profile.speed/60))),jump:n===0});if(s.actor.ground===step.id&&s.actor.vy===0)break;if(s.actor.dead)break}
 if(s.actor.ground!==step.id)break;landed.push(step.id);
 }
 if(landed.length===steps.length)for(let i=0;i<60;i++){let d=steps.at(-1).z-s.actor.z;R.update(s,1/60,{z:Math.max(-1,Math.min(1,d/(profile.speed/60)))});if(s.actor.score)break}
 return {profile:profile.id,landed,score:s.actor.score};
 }
 let trials=R.profiles.map(traverse);metrics.push({scriptedTraversal:trials});
 check('egg cannot land on first trunk in scripted traversal',()=>trials[0].landed.length===0&&trials[0].score===0);
 check('base reaches first trunk but not treasure',()=>trials[1].landed.length===1&&trials[1].score===0);
 check('legs reaches five trunks but not treasure',()=>trials[2].landed.length===5&&trials[2].score===0);
 check('advanced reaches six trunks and collects treasure',()=>trials[3].landed.length===6&&trials[3].score===1);
 check('export vegetation metadata',()=>R.exportWorld(f).entities.filter(e=>e.vegetation).length===f.objects.length-1);
 check('large forest stays within object cap',()=>A.forest({area:64,rows:16,cols:16}).objects.length<=5000);
 metrics.push({forest:A.groups(f),large:A.groups(A.forest({area:64,rows:16,cols:16})),barrier:A.groups(b),route:A.groups(r)});
 return {tests,metrics};
};
const r=tests(A,F,R);console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0;
