const M=require('../js/v1-mechanics.js'),A=require('../js/v1-learning.js');
const tests=function tests(A,M){
 let tests=[],metrics=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e)})}},throws=f=>{try{f();return false}catch{return true}},run={power:true,run:true},cfg=stock=>M.defaults({stock,length:3,speed:5}),ep=(id,c,d=c)=>({id,observation:c,destination:d,correct:c===d});
 function learned(){let m=A.memory();for(let c of M.colors)for(let i=0;i<3;i++)A.observe(m,ep('training_'+c+i,c));return m}
 function drive(s,max=30000){A.scan(s,{...run,start:true});for(let i=0;i<max&&s.cursor<s.controller.machine.config.stock;i++){let h=M.sensor(s.controller.machine,1);if(h)A.demonstrate(s,h.id,h.color);A.scan(s,run);if(!A.audit(s))throw Error('audit')}return s}
 check('blank memory abstains',()=>M.colors.every(c=>A.predict(A.memory(),c).destination===null));
 check('one demonstration insufficient',()=>{let m=A.memory();A.observe(m,ep('a','red'));return A.predict(m,'red').destination===null});
 check('two correct demonstrations allow decision',()=>{let m=A.memory();A.observe(m,ep('a','red'));A.observe(m,ep('b','red'));return A.predict(m,'red').destination==='red'});
 check('unobserved color remains unknown',()=>{let m=A.memory();A.observe(m,ep('a','red'));A.observe(m,ep('b','red'));return A.predict(m,'blue').destination===null});
 check('wrong demonstration lowers confidence',()=>{let m=learned(),a=A.predict(m,'red').confidence;A.observe(m,ep('wrong','red','blue'));return A.predict(m,'red').confidence<a&&A.predict(m,'red').destination===null});
 check('corrective demonstrations recover confidence',()=>{let m=learned();A.observe(m,ep('wrong','red','blue'));A.observe(m,ep('fix','red'));return A.predict(m,'red').destination==='red'});
 check('duplicate observation idempotent',()=>{let m=A.memory(),e=ep('a','red');return A.observe(m,e)&&!A.observe(m,e)&&m.episodes.length===1});
 check('conflicting identity rejected',()=>{let m=A.memory();A.observe(m,ep('a','red'));return throws(()=>A.observe(m,ep('a','blue')))});
 check('invalid result rejected',()=>throws(()=>A.validate({version:1,episodes:[{...ep('a','red','blue'),correct:true}]})));
 check('memory roundtrip',()=>JSON.stringify(A.validate(JSON.parse(JSON.stringify(learned()))))===JSON.stringify(learned()));
 check('session memory isolated',()=>{let m=learned(),s=A.create({id:'a',knowledge:m});s.knowledge.episodes.pop();return m.episodes.length===9});
 check('no start no stock issuance',()=>{let s=A.create({id:'a'});A.scan(s,run);return s.controller.machine.issued===0});
 check('unknown work object waits without reward',()=>{let s=drive(A.create({id:'a',mode:'work',machine:cfg(4)}),200);return s.events.length===0&&s.coins===0&&A.audit(s)});
 check('manual demonstration must reach sensor',()=>{let s=A.create({id:'a'});return !A.demonstrate(s,'item_1','red')});
 let teaching;
 check('teaching learns from confirmed human choices only',()=>{let s=teaching=drive(A.create({id:'teach1',machine:cfg(60)}));metrics.push({teaching:s.events.length,memory:s.knowledge.episodes.length,knowledge:M.colors.map(c=>({color:c,...A.predict(s.knowledge,c)}))});return s.events.length===60&&s.knowledge.episodes.length===60&&s.events.every(e=>e.actor==='human'&&e.lane===1)&&s.coins===0&&M.colors.every(c=>A.predict(s.knowledge,c).destination===c)});
 check('wrong human choice is recorded as failure',()=>{let s=A.create({id:'a',machine:cfg(1)});A.scan(s,{...run,start:true});for(let i=0;i<100;i++)A.scan(s,run);let h=M.sensor(s.controller.machine,1);A.demonstrate(s,h.id,M.colors.find(c=>c!==h.color));for(let i=0;i<10;i++)A.scan(s,run);return s.events.length===1&&!s.events[0].correct&&s.knowledge.episodes.length===1&&s.coins===0&&A.audit(s)});
 check('learned work transfers memory and gives single credit',()=>{let s=drive(A.create({id:'work1',mode:'work',knowledge:teaching.knowledge,machine:cfg(40)}));return s.coins===40&&s.events.every(e=>e.actor==='robot')&&s.knowledge.episodes.length===60});
 check('anatomy gate blocks learned action',()=>{let s=drive(A.create({id:'a',mode:'work',knowledge:learned(),robot:{profile:'ovo'},machine:cfg(4)}),200);return s.events.length===0&&s.coins===0});
 check('cooperation rewards only confirmed pairs',()=>{let s=drive(A.create({id:'coop1',mode:'coop',knowledge:teaching.knowledge,machine:cfg(400)}));metrics.push({cooperation:{events:s.events.length,robot:s.events.filter(e=>e.actor==='robot').length,human:s.events.filter(e=>e.actor==='human').length,pairs:s.pairs.length,coins:s.coins,unpaired:s.waiting.map(x=>x.length),scans:s.controller.scans}});return s.events.length===400&&s.pairs.length===200&&s.coins===s.pairs.length*2&&A.audit(s)});
 check('no reward for unmatched human contribution',()=>{let s=drive(A.create({id:'a',mode:'coop',robot:{profile:'ovo'},machine:cfg(10)}),500);return s.events.some(e=>e.actor==='human')&&s.coins===0&&A.audit(s)});
 check('emergency freezes pending decision',()=>{let s=A.create({id:'a',machine:cfg(1)});A.scan(s,{...run,start:true});for(let i=0;i<100;i++)A.scan(s,run);let h=M.sensor(s.controller.machine,1);A.demonstrate(s,h.id,h.color);A.scan(s,{...run,emergency:true});for(let i=0;i<30;i++)A.scan(s,run);return s.events.length===0&&s.manual?.id===h.id&&s.coins===0});
 check('reused teaching session rejected',()=>throws(()=>A.create({id:'teach1',knowledge:teaching.knowledge})));
 check('altered reward detected',()=>{let s=drive(A.create({id:'a',mode:'coop',knowledge:learned(),machine:cfg(10)}));s.coins++;return !A.audit(s)});
 return {tests,metrics};
};
const r=tests(A,M);console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0;
