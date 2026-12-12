/* Studio XODÓ V1.0.10 — independent mechanical logic workshop. */
(function(root){const api=(function makeMechanics(){
'use strict';
const assert=(ok,m)=>{if(!ok)throw Error(m)},finite=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b,colors=['red','green','blue'],palette={red:'#d84b4b',green:'#52a866',blue:'#477fd7'};
function transmission(rpm,links){
 assert(finite(rpm,-10000,10000)&&Array.isArray(links)&&links.length<=32,'Transmissão inválida');
 let current=rpm,result=[rpm];
 for(let l of links){assert(['gear','belt','crossed','shaft'].includes(l.kind),'Acoplamento inválido');if(l.kind!=='shaft'){assert(finite(l.driver,1,1000)&&finite(l.driven,1,1000),'Relação inválida');if(l.kind==='gear')assert(Number.isInteger(l.driver)&&Number.isInteger(l.driven),'Dentes inteiros');current*=l.driver/l.driven*(l.kind==='belt'?1:-1)}assert(Number.isFinite(current)&&Math.abs(current)<=1e8,'Rotação excessiva');result.push(current)}
 return result;
}
function arm(a,b,x,y){
 assert(finite(a,.05,100)&&finite(b,.05,100)&&[x,y].every(Number.isFinite),'Braço inválido');
 let d=Math.hypot(x,y);if(d> a+b+1e-9||d<Math.abs(a-b)-1e-9||d<1e-10)return null;
 let elbow=Math.acos(Math.max(-1,Math.min(1,(d*d-a*a-b*b)/(2*a*b)))),shoulder=Math.atan2(y,x)-Math.atan2(b*Math.sin(elbow),a+b*Math.cos(elbow));
 return {shoulder,elbow,tip:[a*Math.cos(shoulder)+b*Math.cos(shoulder+elbow),a*Math.sin(shoulder)+b*Math.sin(shoulder+elbow)]};
}
function config(c){
 assert(c&&c.version===1&&finite(c.length,3,20)&&finite(c.speed,.1,5)&&finite(c.spacing,.3,2)&&c.spacing<c.length&&Number.isInteger(c.capacity)&&c.capacity>=1&&c.capacity<=3&&Number.isSafeInteger(c.stock)&&c.stock>=0&&c.stock<=5000&&Number.isSafeInteger(c.seed)&&c.seed>=0&&c.seed<=4294967295,'Configuração de máquina inválida');return c
}
function defaults(extra={}){return config({version:1,length:8,speed:2,spacing:.6,capacity:3,stock:120,seed:42,...extra})}
function create(c=defaults()){config(c);return {config:{...c},tick:0,stock:c.stock,issued:0,lanes:[[],[]],finished:[],counts:{red:0,green:0,blue:0,reject:0},paused:false,random:c.seed}}
function feed(s,lane){
 assert(lane===0||lane===1,'Esteira inválida');let q=s.lanes[lane],c=s.config;if(s.paused||s.stock===0||q.length>=c.capacity||q.some(o=>o.position<c.spacing-1e-9))return false;
 s.random=(Math.imul(s.random,1664525)+1013904223)>>>0;let color=colors[s.random%3];s.stock--;s.issued++;q.push({id:'item_'+s.issued,color,position:0,decision:null});return true
}
function sensor(s,lane){assert(lane===0||lane===1,'Esteira inválida');let o=s.lanes[lane][0];return o&&o.position>=s.config.length-1e-9?{id:o.id,color:o.color}:null}
function choose(s,lane,id,dest){assert(lane===0||lane===1,'Esteira inválida');assert([...colors,'reject'].includes(dest),'Destino inválido');let q=s.lanes[lane][0],hit=sensor(s,lane);if(s.paused||!hit||hit.id!==id||q.decision!==null)return false;q.decision=dest;return true}
function step(s){
 if(s.paused)return s;
 s.tick++;
 for(let lane=0;lane<2;lane++){
  let q=s.lanes[lane],c=s.config;
  if(q[0]?.decision!==null&&q[0]?.decision!==undefined){
   let o=q.shift(),destination=o.decision,correct=destination===o.color;s.counts[correct?destination:'reject']++;s.finished.push({id:o.id,lane,color:o.color,destination,correct,tick:s.tick});
  }
  for(let i=0;i<q.length;i++){let stop=i?Math.max(0,q[i-1].position-c.spacing):c.length;q[i].position=Math.min(stop,q[i].position+c.speed/60)}
 }return s
}
function automatic(s){for(let i=0;i<2;i++){let hit=sensor(s,i);if(hit)choose(s,i,hit.id,hit.color);feed(s,i)}return step(s)}
function audit(s){let active=s.lanes.flat(),ids=[...active,...s.finished].map(o=>o.id);return s.stock>=0&&s.stock+ids.length===s.config.stock&&s.issued===ids.length&&new Set(ids).size===ids.length&&Object.values(s.counts).reduce((a,b)=>a+b,0)===s.finished.length&&s.lanes.every(q=>q.length<=s.config.capacity&&q.every((o,i)=>o.position>=0&&o.position<=s.config.length+1e-9&&(i===0||q[i-1].position-o.position>=s.config.spacing-1e-8)))}
function scene(c=defaults()){
 config(c);let area=Math.max(16,c.length+8),objects=[];
 function p(id,name,type,x,y,z,w,h,d,color,role,solid=true,rule={}){objects.push({id,name,type,x,y,z,w,h,d,rot:0,color,textures:{},groupId:id.startsWith('line')?id.split('_')[0]:'engineering',groupName:'Engenharia',body:'static',mass:1,friction:.5,rule:{solid,...rule},xodoMachine:{version:1,role}})}
 p('floor','Piso de ensaio','slab',0,0,0,area,.1,area,'#777b80','floor');
 for(let lane=0;lane<2;lane++){let x=lane?2:-2,id='line'+lane;
 p(id+'_belt','Esteira '+(lane+1),'slab',x,.7,0,1.5,.18,c.length,'#454a55','belt',true,{action:'conveyor',direction:0,speed:c.speed});
 for(let z of [-c.length/2+.5,c.length/2-.5])p(id+'_leg_'+z,'Suporte','box',x,.1,z,1.2,.6,.3,'#777d8b','support');
 p(id+'_sensor','Sensor de chegada','box',x,.9,c.length/2-.2,1.5,.35,.3,'#f4cd52','sensor',false);
 colors.forEach((color,j)=>p(id+'_bin_'+color,'Coletor '+color,'box',x+(j-1)*1.1,.1,c.length/2+1.2,.95,.5,1.1,palette[color],'collector',false));
 }
 return {version:1,name:'Estudo de duas esteiras',area,objects,textures:[],assets:[],plan:[],portal:null,terrain:null,machineStudy:{version:1,config:{...c}}};
}
return Object.freeze({transmission,arm,defaults,create,feed,sensor,choose,step,automatic,audit,scene,colors,palette});
})();if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoMechanics=api;})(globalThis);
