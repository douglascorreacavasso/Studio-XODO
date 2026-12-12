const M=require('../js/v1-mechanics.js'),A=require('../js/v1-control.js');
const tests=function tests(A,M){
let tests=[],metrics=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e)})}},throws=f=>{try{f();return false}catch{return true}},g=nodes=>({version:1,nodes}),n=(id,type,ins=[],limit)=>({id,type,in:ins,...(limit===undefined?{}:{limit})}),run={power:true,run:true};
let graph=g([n('a','input'),n('b','input'),n('and','and',['a','b']),n('or','or',['a','b']),n('xor','xor',['a','b']),n('not','not',['a']),n('relay','relay',['a'])]),order=A.compile(graph);
check('all boolean truth tables',()=>[false,true].every(a=>[false,true].every(b=>{let v=A.evaluate(order,{a,b}).values;return v.and===(a&&b)&&v.or===(a||b)&&v.xor===(a!==b)&&v.not===!a&&v.relay===a})));
check('topological sort independent of array order',()=>A.evaluate(A.compile(g(graph.nodes.slice().reverse())),{a:true,b:false}).values.xor);
for(let [name,nodes] of [
 ['duplicate ID',[n('a','input'),n('a','input')]],
 ['missing connection',[n('a','not',['b'])]],
 ['self cycle',[n('a','not',['a'])]],
 ['two node cycle',[n('a','not',['b']),n('b','not',['a'])]],
 ['wrong arity',[n('a','and')]],
 ['invalid timer',[n('a','input'),n('t','timer',['a'],0)]],
 ['invalid type',[n('a','constructor')]]
])check('reject '+name,()=>throws(()=>A.compile(g(nodes))));
check('missing motor output rejected',()=>throws(()=>A.create(graph)));
check('constant and missing input default',()=>{let v=A.evaluate(A.compile(g([{id:'p',type:'constant',in:[],value:true},n('a','input')]))).values;return v.p&&!v.a});
check('timer exact delay and reset',()=>{let o=A.compile(g([n('a','input'),n('t','timer',['a'],3)])),m={},r;for(let i=0;i<3;i++){r=A.evaluate(o,{a:true},m);m=r.memory;if(r.values.t!==(i===2))return false}return !A.evaluate(o,{a:false},m).values.t});
check('counter rising edges not level and reset',()=>{let o=A.compile(g([n('a','input'),n('r','input'),n('c','counter',['a','r'],2)])),m={},r;for(let [a,reset,want] of [[true,false,false],[true,false,false],[false,false,false],[true,false,true],[true,true,false],[true,false,false]]){r=A.evaluate(o,{a,r:reset},m);m=r.memory;if(r.values.c!==want)return false}return true});
check('new controller motor off',()=>A.create().machine.paused===true);
check('no automatic start',()=>{let s=A.create();A.scan(s,run);return s.machine.tick===0&&!s.armed});
check('explicit start enables machine',()=>{let s=A.create();A.scan(s,{...run,start:true});return s.machine.tick===1&&s.armed});
check('emergency freezes positions and settlement',()=>{let s=A.create();A.scan(s,{...run,start:true});let t=s.machine.tick,raw=JSON.stringify(s.machine.lanes);for(let i=0;i<120;i++)A.scan(s,{...run,emergency:i===0});return s.emergency&&s.machine.tick===t&&raw===JSON.stringify(s.machine.lanes)});
check('emergency reset with run on refused',()=>{let s=A.create();A.scan(s,{...run,emergency:true});A.scan(s,{...run,reset:true,start:true});return s.emergency&&!s.armed});
check('reset requires new start',()=>{let s=A.create();A.scan(s,{...run,emergency:true});A.scan(s,{power:true,run:false,reset:true});A.scan(s,run);return !s.emergency&&!s.armed&&s.machine.tick===0});
check('loss of power disarms, no restart',()=>{let s=A.create();A.scan(s,{...run,start:true});A.scan(s,{power:false,run:true});A.scan(s,run);return !s.armed&&s.machine.tick===1});
check('held start cannot restart after power loss',()=>{let s=A.create();A.scan(s,{...run,start:true});A.scan(s,{power:false,run:true,start:true});A.scan(s,{...run,start:true});return !s.armed&&s.machine.tick===1});
check('constant motor cannot bypass safety',()=>{let g=A.preset();Object.assign(g.nodes.find(n=>n.id==='motor'),{type:'constant',in:[],value:true});let s=A.create(g);A.scan(s,{...run,start:true,emergency:true});return s.machine.tick===0});
check('disabled feed stops new supply',()=>{let g=A.preset();Object.assign(g.nodes.find(n=>n.id==='feed0'),{type:'constant',in:[],value:false});let s=A.create(g);A.scan(s,{...run,start:true});return s.machine.lanes[0].length===0&&s.machine.lanes[1].length===1});
check('sensor timer gates classification',()=>{let s=A.create(A.preset(),M.defaults({stock:1,length:3,speed:5}));A.scan(s,{...run,start:true});while(!M.sensor(s.machine,0)&&s.scans<100)A.scan(s,run);if(!M.sensor(s.machine,0))return false;A.scan(s,run);A.scan(s,run);if(s.machine.finished.length)return false;A.scan(s,run);return s.machine.finished.length===1});
check('corrupt stock halts and cannot reset',()=>{let s=A.create();s.machine.stock++;A.scan(s,{...run,start:true});let f=s.fault;A.scan(s,{power:true,run:false,reset:true});return !!f&&s.fault===f&&s.machine.tick===0});
check('large run with repeated emergency stops',()=>{let s=A.create(A.preset(),M.defaults({stock:1500,length:3,speed:5}));A.scan(s,{...run,start:true});let stops=0;while(s.machine.finished.length<1500&&s.scans<30000){if(s.scans%500===0){let t=s.machine.tick;A.scan(s,{...run,emergency:true});for(let i=0;i<10;i++)A.scan(s,run);if(s.machine.tick!==t)return false;A.scan(s,{power:true,run:false,reset:true});A.scan(s,{...run,start:true});stops++}else A.scan(s,run);if(!M.audit(s.machine))return false}metrics.push({pieces:s.machine.finished.length,scans:s.scans,machineTicks:s.machine.tick,stops,counts:s.machine.counts});return s.machine.finished.length===1500&&s.machine.finished.every(o=>o.correct)&&!s.fault});
return {tests,metrics};
};
const r=tests(A,M);console.log(JSON.stringify(r,null,2));process.exitCode=r.tests.some(t=>!t.ok)?1:0;
