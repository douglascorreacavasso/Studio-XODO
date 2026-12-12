/* Studio XODÓ V1.0.13 — demonstration memory and virtual cooperative sorting. */
(function(root){const req=typeof module==='object'&&module.exports;const api=(function makeLearning(M,C,R){
'use strict';
const assert=(v,m)=>{if(!v)throw Error(m)},cp=x=>JSON.parse(JSON.stringify(x));
function memory(){return {version:1,episodes:[]}}
function validate(m){
 assert(m?.version===1&&Array.isArray(m.episodes)&&m.episodes.length<=50000,'Memória inválida');
 let ids=new Set();
 for(let e of m.episodes){assert(e&&typeof e.id==='string'&&e.id.length>0&&e.id.length<=160&&!ids.has(e.id)&&M.colors.includes(e.observation)&&M.colors.includes(e.destination)&&typeof e.correct==='boolean','Episódio inválido');ids.add(e.id);
 assert(e.correct===(e.observation===e.destination),'Resultado inconsistente');}return m;
}
function observe(m,e){validate(m);let old=m.episodes.find(x=>x.id===e.id);if(old){assert(old.observation===e.observation&&old.destination===e.destination&&old.correct===e.correct,'Identidade conflitante');return false}
 validate({version:1,episodes:[e]});assert(m.episodes.length<50000,'Limite de memória');m.episodes.push(cp(e));return true}
function predict(m,observation){
 assert(M.colors.includes(observation),'Observação inválida');let a=m.episodes.filter(e=>e.observation===observation),counts=Object.fromEntries(M.colors.map(c=>[c,0]));
 for(let e of a)if(e.correct)counts[e.destination]++;
 let ranked=M.colors.slice().sort((x,y)=>counts[y]-counts[x]),best=ranked[0],support=counts[best],confidence=(support+1)/(a.length+3);
 return {destination:support>=2&&confidence>=.6&&support>counts[ranked[1]]?best:null,support,attempts:a.length,confidence};
}
function create({mode='teach',id,knowledge=memory(),machine=M.defaults(),robot={}}={}){
 assert(['work','teach','coop'].includes(mode)&&typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id),'Modo ou sessão inválidos');validate(knowledge);
 assert(!knowledge.episodes.some(e=>e.id.startsWith(id+':')),'Sessão de demonstração já utilizada');
 let g=C.preset();for(let i=0;i<2;i++)if(mode==='teach'&&i===0||mode==='work'&&i===1)Object.assign(g.nodes.find(n=>n.id==='feed'+i),{type:'constant',in:[],value:false});
 return {mode,id,knowledge:cp(knowledge),controller:C.create(g,machine),robot:R.config(robot),manual:null,events:[],cursor:0,coins:0,pairs:[],waiting:[[],[]]};
}
function human(s,lane){return lane===1&&s.mode!=='work'}
function demonstrate(s,id,destination){
 assert(M.colors.includes(destination),'Coletor inválido');let hit=M.sensor(s.controller.machine,1);
 if(!human(s,1)||s.controller.machine.paused||!hit||hit.id!==id||s.manual||s.knowledge.episodes.length>=50000)return false;
 s.manual={id,destination};return true;
}
function scan(s,cmd={}){
 let decisions=new Map();
 C.scan(s.controller,cmd,(lane,hit)=>{
 let dest;
 if(human(s,lane)){if(s.manual?.id!==hit.id||s.knowledge.episodes.length>=50000)return null;dest=s.manual.destination}
 else {dest=predict(s.knowledge,hit.color).destination;if(!dest||!R.plan(s.robot,dest).ok)return null}
 decisions.set(hit.id,{actor:human(s,lane)?'human':'robot',dest});return dest;
 });
 let finished=s.controller.machine.finished;
 for(;s.cursor<finished.length;s.cursor++){
 let e=finished[s.cursor],d=decisions.get(e.id);assert(d&&d.dest===e.destination,'Liquidação sem decisão correspondente');
 let event={id:s.id+':'+e.id,lane:e.lane,actor:d.actor,observation:e.color,destination:e.destination,correct:e.correct,tick:e.tick};s.events.push(event);
 if(d.actor==='human'){s.manual=null;observe(s.knowledge,{id:event.id,observation:e.color,destination:e.destination,correct:e.correct})}
 if(s.mode==='work'&&d.actor==='robot'&&e.correct)s.coins++;
 if(s.mode==='coop'&&e.correct){s.waiting[e.lane].push(event.id);while(s.waiting[0].length&&s.waiting[1].length){s.pairs.push({robot:s.waiting[0].shift(),human:s.waiting[1].shift(),coins:2});s.coins+=2}}
 }
 return s;
}
function audit(s){
 let m=s.controller.machine;if(!M.audit(m)||s.cursor!==m.finished.length||s.events.length!==m.finished.length)return false;
 let map=new Map(s.events.map(e=>[e.id,e]));if(map.size!==s.events.length||s.events.some((e,i)=>e.id!==s.id+':'+m.finished[i].id||e.correct!==m.finished[i].correct||e.destination!==m.finished[i].destination||e.lane!==m.finished[i].lane||e.actor!==(human(s,e.lane)?'human':'robot')))return false;
 let paired=new Set();for(let p of s.pairs){if(p.coins!==2)return false;for(let [id,lane] of [[p.robot,0],[p.human,1]]){let e=map.get(id);if(paired.has(id)||!e||!e.correct||e.lane!==lane)return false;paired.add(id)}}
 for(let lane=0;lane<2;lane++)for(let id of s.waiting[lane]){let e=map.get(id);if(paired.has(id)||!e||!e.correct||e.lane!==lane)return false;paired.add(id)}
 if(s.mode==='coop'&&paired.size!==s.events.filter(e=>e.correct).length)return false;
 return s.coins===(s.mode==='coop'?s.pairs.length*2:s.mode==='work'?s.events.filter(e=>e.correct&&e.actor==='robot').length:0);
}
return Object.freeze({memory,validate,observe,predict,create,demonstrate,scan,audit});
})(req?require('./v1-mechanics.js'):root.XodoMechanics,req?require('./v1-control.js'):root.XodoControl,req?require('./v1-robot.js'):root.XodoRobot);if(req)module.exports=api;else root.XodoLearning=api;})(globalThis);
