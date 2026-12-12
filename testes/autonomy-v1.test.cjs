const A=require('../js/v1-autonomy.js'),C=require('../js/v1-cognition.js'),L=require('../js/v1-learning.js');
const tests=function tests(A,C,L){
 let tests=[],metrics=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e)})}};
 function trained(){let k=L.memory();for(let c of ['red','green','blue'])for(let i=0;i<3;i++)L.observe(k,{id:c+i,observation:c,destination:c,correct:true});return C.create(k)}
 function run(s,n){A.resume(s);for(let i=0;i<n&&!s.halt;i++){A.step(s);if(!A.audit(s))throw Error('auditoria tick '+s.tick)}return s}
 check('initial paused no mutation',()=>{let s=A.create(),r=JSON.stringify(s);A.step(s);return r===JSON.stringify(s)});
 check('safe route via adjacency',()=>A.route('kitchen','work').join('/')==='kitchen/home/lab/work');
 check('hazard excluded',()=>A.route('home','cliff')===null);
 check('urgent hunger takes precedence',()=>A.decision(A.create({hunger:65,energy:30})).goal==='eat');
 check('integrity urgent takes precedence',()=>A.decision(A.create({health:40,hunger:65})).goal==='heal');
 check('healing consumes one resource and restores health',()=>{let s=run(A.create({health:40}),1);return s.health===75&&s.medicine===2});
 check('food consumed exactly once',()=>{let s=run(A.create({hunger:65}),2);return s.food===19&&s.hunger===27});
 check('rest stays until recovery target',()=>{let s=run(A.create({energy:30}),3);return s.energy>=85&&s.history.every(e=>e.action==='rest')});
 check('no food safe halt',()=>run(A.create({hunger:70,food:0}),10).halt==='sem alimento');
 check('no medicine safe halt',()=>run(A.create({health:40,medicine:0}),10).halt==='sem recursos de recuperação');
 check('dead actor cannot act',()=>{let s=run(A.create({health:0}),10);return s.tick===0&&s.halt==='integridade esgotada'});
 check('study uses cognitive planner and stops after criterion',()=>{let s=run(A.create(),30);return C.infer(s.cognition).status==='supported'&&s.cognition.experiments.length===2});
 check('arrival and exploration are separate activities',()=>{let s=run(A.create(),40);return s.explored.join()==='trail'&&s.history.filter(e=>e.action==='explore').length===1&&s.history.some(e=>e.action==='move'&&e.after.location==='trail')});
 check('untrained actor cannot earn',()=>{let s=run(A.create(),40);return s.work.coins===0&&s.halt!==null});
 check('egg cannot work or explore trail',()=>{let s=run(A.create({profile:'ovo',cognition:trained()}),40);return s.work.coins===0&&!s.visited.includes('trail')});
 check('trained actor earns via prior engine',()=>{let s=run(A.create({cognition:trained(),stock:20}),120);return s.work.coins===20&&s.work.events.length===20&&s.halt!==null});
 check('pause freezes action history and stock',()=>{let s=run(A.create({cognition:trained()}),12);A.pause(s);let raw=JSON.stringify(s);A.step(s);return raw===JSON.stringify(s)});
 check('contradiction not treated as experimental goal',()=>{let m=trained();C.experiment(m,C.catalog()[0],'manual',1);let s=run(A.create({cognition:m,stock:0}),30);return s.cognition.experiments.length===1&&s.halt==='revisão humana necessária'});
 check('memory input not mutated',()=>{let m=trained();run(A.create({cognition:m,stock:2}),30);return m.experiments.length===0});
 check('long integrated run with needs and work',()=>{let s=run(A.create({cognition:trained(),stock:200,food:100}),700);let counts={};for(let e of s.history)counts[e.action]=(counts[e.action]||0)+1;metrics.push({ticks:s.tick,actions:counts,credits:s.work.coins,food:s.food,health:s.health,halt:s.halt,visited:s.visited,experiments:s.cognition.experiments.length});return s.work.coins===200&&s.health>0&&counts.rest>0&&counts.eat>0&&counts.explore===1&&A.audit(s)});
 check('tampered resource audit rejected',()=>{let s=run(A.create(),5);s.food++;return !A.audit(s)});
 return {tests,metrics};
};
const r=tests(A,C,L);console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0;
