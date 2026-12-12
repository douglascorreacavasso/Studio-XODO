/* Studio XODÓ V1.0.15 — bounded autonomous activity planner. */
(function(root){const req=typeof module==='object'&&module.exports;const api=(function makeAutonomy(C,L,M,R){
'use strict';
const assert=(v,m)=>{if(!v)throw Error(m)},cp=x=>JSON.parse(JSON.stringify(x)),clamp=x=>Math.max(0,Math.min(100,x));
const places=Object.freeze({home:['kitchen','lab'],kitchen:['home'],lab:['home','work','trail'],work:['lab'],trail:['lab','cliff'],cliff:['trail']});
const risk={home:0,kitchen:0,lab:0,work:0,trail:0,cliff:80},profiles=['ovo','base','pernas','avancado'];
function create({id='autonomy',cognition=C.create(),profile='avancado',energy=85,hunger=15,health=100,food=20,medicine=3,stock=120}={}){
 C.validate(cognition);assert(profiles.includes(profile)&&[energy,hunger,health].every(v=>Number.isInteger(v)&&v>=0&&v<=100)&&Number.isInteger(food)&&food>=0&&food<=5000&&Number.isInteger(medicine)&&medicine>=0&&medicine<=500,'Estado inicial inválido');
 let work=L.create({id,mode:'work',knowledge:cognition.demonstrations,machine:M.defaults({stock,length:3,speed:5}),robot:{profile}});
 return {version:1,profile,cognition:cp(cognition),work,location:'home',energy,hunger,health,food,medicine,initialFood:food,initialMedicine:medicine,visited:['home'],explored:[],tick:0,history:[],paused:true,halt:null,goal:null};
}
function route(from,to){if(!Object.hasOwn(places,from)||!Object.hasOwn(places,to)||risk[from]>0||risk[to]>0)return null;let q=[[from]],seen=new Set([from]);while(q.length){let a=q.shift(),last=a.at(-1);if(last===to)return a;for(let n of places[last])if(!seen.has(n)&&risk[n]===0){seen.add(n);q.push([...a,n])}}return null}
function canWork(s){return s.work.events.length<s.work.controller.machine.config.stock&&C.semantic(s.cognition).every(e=>!!e.destination&&R.plan(s.work.robot,e.destination).ok)&&!s.work.controller.fault&&!s.work.controller.emergency}
function decision(s){
 if(s.health<=0)return {kind:'halt',reason:'integridade esgotada'};
 if(s.tick>=2000)return {kind:'halt',reason:'limite de ensaio'};
 let goal=s.goal;
 if(s.health<=55||goal==='heal'&&s.health<85){if(!s.medicine)return {kind:'halt',reason:'sem recursos de recuperação'};goal='heal'}
 else if(s.hunger>=55||goal==='eat'&&s.hunger>20){if(!s.food)return {kind:'halt',reason:'sem alimento'};goal='eat'}
 else if(s.energy<=35||goal==='rest'&&s.energy<85)goal='rest';
 else if(C.next(s.cognition))goal='study';
 else if(!s.explored.includes('trail')&&s.profile!=='ovo')goal='explore';
 else if(canWork(s))goal='work';
 else return {kind:'halt',reason:C.infer(s.cognition).status==='contradiction'?'revisão humana necessária':'sem tarefa viável; aguardar orientação'};
 let dest={heal:'home',eat:'kitchen',rest:'home',study:'lab',explore:'trail',work:'work'}[goal],path=route(s.location,dest);
 if(!path)return {kind:'halt',reason:'rota insegura ou indisponível'};
 if(path.length>1)return {kind:'move',goal,to:path[1],reason:'deslocar para '+goal};
 return {kind:goal,goal,reason:goal==='study'?'lacuna experimental':goal==='work'?'conhecimento e anatomia compatíveis':goal==='explore'?'contexto seguro não visitado':'necessidade corporal'};
}
function stopWork(s){L.scan(s.work,{power:true,run:false})}
function snapshot(s){return {location:s.location,energy:s.energy,hunger:s.hunger,health:s.health,food:s.food,medicine:s.medicine,credits:s.work.coins,experiments:s.cognition.experiments.length}}
function step(s){
 if(s.paused||s.halt)return s;
 let d=decision(s),before=snapshot(s);
 if(d.kind==='halt'){stopWork(s);s.halt=d.reason;s.paused=true;return s}
 s.goal=d.goal;
 if(d.kind!=='work')stopWork(s);
 switch(d.kind){
 case 'move':s.location=d.to;s.energy-=2;s.hunger+=2;if(!s.visited.includes(d.to))s.visited.push(d.to);break;
 case 'heal':s.medicine--;s.health+=35;s.hunger+=1;break;
 case 'eat':s.food--;s.hunger-=40;break;
 case 'rest':s.energy+=25;s.hunger+=3;break;
 case 'study':C.experiment(s.cognition,C.next(s.cognition));s.energy-=8;s.hunger+=6;break;
 case 'explore':s.explored.push(s.location);s.energy-=5;s.hunger+=4;break;
 case 'work':{let c=s.work.controller;if(!c.armed)L.scan(s.work,{power:true,run:true,start:true});for(let i=0;i<60;i++)L.scan(s.work,{power:true,run:true});s.energy-=6;s.hunger+=5;break}
 }
 // All actions are abstract intervals, not real elapsed time.
 s.energy=clamp(s.energy);s.hunger=clamp(s.hunger);if(s.hunger>=95||s.energy===0)s.health-=5;s.health=clamp(s.health);
 s.tick++;s.history.push({tick:s.tick,action:d.kind,reason:d.reason,before,after:snapshot(s)});
 if(!L.audit(s.work)){s.halt='auditoria do trabalho falhou';s.paused=true;stopWork(s)}
 return s;
}
function pause(s){s.paused=true;stopWork(s);return s}
function resume(s){if(!s.halt)s.paused=false;return s}
function audit(s){
 if(!L.audit(s.work)||s.history.length!==s.tick||s.food!==s.initialFood-s.history.filter(e=>e.action==='eat').length||s.medicine!==s.initialMedicine-s.history.filter(e=>e.action==='heal').length)return false;
 if(JSON.stringify(s.explored)!==JSON.stringify(s.history.filter(e=>e.action==='explore').map(e=>e.after.location)))return false;
 if(!Object.hasOwn(places,s.location)||risk[s.location]>0||![s.energy,s.hunger,s.health].every(v=>Number.isFinite(v)&&v>=0&&v<=100))return false;
 return s.history.every((e,i)=>e.tick===i+1&&(!i||JSON.stringify(e.before)===JSON.stringify(s.history[i-1].after))&&(e.action==='move'?places[e.before.location].includes(e.after.location)&&risk[e.after.location]===0:e.before.location===e.after.location))&&(!s.history.length||JSON.stringify(snapshot(s))===JSON.stringify(s.history.at(-1).after));
}
return Object.freeze({create,route,decision,step,pause,resume,audit,snapshot,places,risk});
})(req?require('./v1-cognition.js'):root.XodoCognition,req?require('./v1-learning.js'):root.XodoLearning,req?require('./v1-mechanics.js'):root.XodoMechanics,req?require('./v1-robot.js'):root.XodoRobot);if(req)module.exports=api;else root.XodoAutonomy=api;})(globalThis);
