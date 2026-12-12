/* Studio XODÓ V1.0.11 — discrete virtual automation, not real equipment safety. */
(function(root){const M=typeof module==='object'&&module.exports?require('./v1-mechanics.js'):root.XodoMechanics;const api=(function makeControl(M){
'use strict';
const assert=(ok,msg)=>{if(!ok)throw Error(msg)},idOK=id=>typeof id==='string'&&/^[a-zA-Z][a-zA-Z0-9_]{0,63}$/.test(id),arity={input:0,constant:0,not:1,and:2,or:2,xor:2,relay:1,timer:1,counter:2};
function compile(graph){
 assert(graph&&graph.version===1&&Array.isArray(graph.nodes)&&graph.nodes.length>0&&graph.nodes.length<=128,'Circuito inválido (1–128 nós)');
 let nodes=new Map();
 for(let n of graph.nodes){
 assert(n&&idOK(n.id)&&!nodes.has(n.id)&&Object.hasOwn(arity,n.type)&&Array.isArray(n.in)&&n.in.length===arity[n.type]&&n.in.every(idOK),'Nó inválido ou duplicado');
 if(n.type==='constant')assert(typeof n.value==='boolean','Constante booleana');
 if(n.type==='timer'||n.type==='counter')assert(Number.isInteger(n.limit)&&n.limit>=1&&n.limit<=36000,'Limite inválido');
 nodes.set(n.id,{...n,in:n.in.slice()});
 }
 let order=[],done=new Set(),active=new Set();
 function visit(id){assert(nodes.has(id),'Conexão ausente: '+id);if(done.has(id))return;assert(!active.has(id),'Ciclo não permitido: '+id);active.add(id);let n=nodes.get(id);n.in.forEach(visit);active.delete(id);done.add(id);order.push(n)}
 for(let id of nodes.keys())visit(id);return order;
}
function evaluate(order,inputs={},previous={}){
 let values=Object.create(null),memory=Object.create(null);
 for(let n of order){let a=values[n.in[0]],b=values[n.in[1]],v=false;
 switch(n.type){
 case 'input':v=Object.hasOwn(inputs,n.id)&&inputs[n.id]===true;break;
 case 'constant':v=n.value;break;
 case 'not':v=!a;break;case 'and':v=a&&b;break;case 'or':v=a||b;break;case 'xor':v=a!==b;break;case 'relay':v=a;break;
 case 'timer':{let old=Object.hasOwn(previous,n.id)?previous[n.id]:null,count=a?Math.min(n.limit,(old?.count||0)+1):0;memory[n.id]={count};v=count>=n.limit;break}
 case 'counter':{let old=Object.hasOwn(previous,n.id)?previous[n.id]:null,count=b?0:Math.min(n.limit,(old?.count||0)+(a&&!old?.last?1:0));memory[n.id]={count,last:a};v=count>=n.limit;break}
 }
 values[n.id]=v;
 }return {values,memory};
}
function preset(){return {version:1,nodes:[
 {id:'power',type:'input',in:[]},{id:'run',type:'input',in:[]},{id:'presence0',type:'input',in:[]},{id:'presence1',type:'input',in:[]},{id:'permit',type:'and',in:['power','run']},{id:'motor',type:'relay',in:['permit']},{id:'delay0',type:'timer',in:['presence0'],limit:3},{id:'delay1',type:'timer',in:['presence1'],limit:3},{id:'sort0',type:'and',in:['motor','delay0']},{id:'sort1',type:'and',in:['motor','delay1']},{id:'feed0',type:'relay',in:['motor']},{id:'feed1',type:'relay',in:['motor']}]}}
function create(graph=preset(),config=M.defaults()){
 const order=compile(graph);for(let id of ['motor','sort0','sort1','feed0','feed1'])assert(order.some(n=>n.id===id),'Saída obrigatória ausente: '+id);
 return {graph:JSON.parse(JSON.stringify(graph)),order,memory:Object.create(null),values:Object.create(null),machine:{...M.create(config),paused:true},emergency:false,armed:false,scans:0,fault:null,startHeld:false};
}
function scan(s,cmd={},sorter=null){
 s.scans++;let startEdge=cmd.start===true&&!s.startHeld;s.startHeld=cmd.start===true;
 if(cmd.emergency===true){s.emergency=true;s.armed=false}
 if(cmd.power!==true||cmd.run!==true)s.armed=false;
 if(cmd.reset===true&&cmd.emergency!==true&&cmd.power===true&&cmd.run!==true&&M.audit(s.machine)){s.emergency=false;s.fault=null}
 if(startEdge&&cmd.power===true&&cmd.run===true&&!s.emergency&&!s.fault)s.armed=true;
 const hits=[M.sensor(s.machine,0),M.sensor(s.machine,1)];
 const q=evaluate(s.order,{power:cmd.power===true,run:cmd.run===true,presence0:!!hits[0],presence1:!!hits[1]},cmd.power===true?s.memory:{});
 s.memory=cmd.power===true?q.memory:Object.create(null);s.values=q.values;
 const allow=cmd.power===true&&cmd.run===true&&s.armed&&!s.emergency&&!s.fault&&q.values.motor===true;
 s.machine.paused=!allow;
 if(!allow)return s;
 if(!M.audit(s.machine)){s.fault='Falha de conservação/espaçamento';s.armed=false;s.machine.paused=true;return s}
 for(let lane=0;lane<2;lane++){
  let hit=hits[lane];if(hit&&q.values['sort'+lane]){let dest=sorter?sorter(lane,hit,s):hit.color;if(dest!==null&&dest!==undefined)M.choose(s.machine,lane,hit.id,dest);}
  if(q.values['feed'+lane])M.feed(s.machine,lane);
 }
 M.step(s.machine);
 if(!M.audit(s.machine)){s.fault='Falha de conservação/espaçamento';s.armed=false;s.machine.paused=true}
 return s;
}
return Object.freeze({compile,evaluate,preset,create,scan});
})(M);if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoControl=api;})(globalThis);
