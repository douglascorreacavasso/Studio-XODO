/* node testes/construction-v1.test.cjs */
'use strict';
const A=require('../js/v1-construction.js'),F=require('../js/v1-foundation.js');
function run(real){
 const tests=[],check=(name,fn)=>{try{if(!fn())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:e.message})}},throws=f=>{try{f();return false}catch{return true}},near=(a,b)=>Math.abs(a-b)<1e-6;
 const p=(id,x,y,z,w=1,h=1,d=1,extra={})=>({id,name:id,type:'box',x,y,z,w,h,d,rot:0,color:'#777777',textures:{},rule:{custom:'keep'},...extra});
 const scene=(objects,area=30)=>({version:1,name:'build',area,objects,textures:[],assets:[]});
 const q=scene([p('a',-4,0,-3,2),p('b',0,0,0,1),p('c',4,0,3,3)]),ids=['a','b','c'];
 const plan=(cmd,project=q,sel=ids,opts={})=>A.plan(project,sel,cmd,opts),align=(anchor,reference='selection',value)=>({type:'align',axis:'x',anchor,reference,value});
 check('rotated box measurement',()=>{let b=A.bounds(p('r',0,0,0,4,1,2,{rot:90}));return near(b[1]-b[0],2)&&near(b[5]-b[4],4)});
 check('measurement includes height',()=>{let m=A.measure([p('r',0,2,0,2,3,4)]);return m.min[1]===2&&m.max[1]===5&&m.center[1]===3.5});
 check('align minima',()=>plan(align('min')).objects.every(o=>near(A.bounds(o)[0],-5)));
 check('align centers',()=>plan(align('center')).objects.every(o=>near(o.x,.25)));
 check('align maxima',()=>plan(align('max')).objects.every(o=>near(A.bounds(o)[1],5.5)));
 check('align to active piece',()=>plan(align('center','active')).objects.every(o=>near(o.x,-4)));
 check('align absolute',()=>plan(align('min','coordinate',2)).objects.every(o=>near(A.bounds(o)[0],2)));
 check('vertical center respects bottom anchor',()=>{let r=plan({type:'align',axis:'y',anchor:'center',reference:'coordinate',value:4},scene([p('a',-3,0,0,1,2),p('b',3,0,0,1,4)]),['a','b']);return near(r.objects[0].y,3)&&near(r.objects[1].y,2)});
 check('distribute unequal widths with equal gaps',()=>{let r=plan({type:'distribute',axis:'x'}),b=r.objects.map(A.bounds);return near(b[1][0]-b[0][1],b[2][0]-b[1][1])&&near(b[0][0],-5)&&near(b[2][1],5.5)});
 check('fixed gap',()=>{let b=plan({type:'distribute',axis:'x',gap:.4}).objects.map(A.bounds);return near(b[1][0]-b[0][1],.4)&&near(b[2][0]-b[1][1],.4)});
 check('snap whole selection without changing offsets',()=>{let r=plan({type:'snap',axis:'x',anchor:'center',grid:1});return near(r.after.center[0],0)&&near(r.objects[1].x-r.objects[0].x,4)});
 check('translate maintains geometry and rule',()=>{let r=plan({type:'translate',axis:'z',value:2});return r.objects.every((o,i)=>o.z===q.objects[i].z+2&&o.w===q.objects[i].w&&o.rule.custom==='keep')});
 check('source unmodified',()=>{let raw=JSON.stringify(q);plan(align('min'));return raw===JSON.stringify(q)});
 check('collision with stationary piece rejected',()=>throws(()=>plan({type:'translate',axis:'x',value:2},scene([p('a',0,0,0),p('b',2,0,0)]),['a'])));
 check('new internal collision rejected',()=>throws(()=>plan(align('center'),scene([p('a',-2,0,0),p('b',2,0,0)]),['a','b'])));
 check('existing group overlap preserved on shared translation',()=>{let r=plan({type:'translate',axis:'x',value:1},scene([p('a',0,0,0),p('b',.2,0,0)]),['a','b']);return r.changed===2&&near(r.objects[1].x-r.objects[0].x,.2)});
 check('touching faces allowed',()=>plan({type:'translate',axis:'x',value:1},scene([p('a',0,0,0),p('b',2,0,0)]),['a']).changed===1);
 check('territory crossing rejected',()=>throws(()=>plan({type:'translate',axis:'x',value:20})));
 check('below floor rejected',()=>throws(()=>plan({type:'translate',axis:'y',value:-1})));
 check('protected geometry refused',()=>['terrainBase','planLineId','xodoSurface','xodoTerrainDraft','xodoSand'].every(key=>throws(()=>plan({type:'translate',axis:'x',value:1},scene([p('a',0,0,0,1,1,1,{[key]:true})]),['a']))));
 check('duplicate selection rejected',()=>throws(()=>plan(align('min'),q,['a','a'])));
 check('unknown selection rejected',()=>throws(()=>plan(align('min'),q,['missing'])));
 check('invalid numeric input rejected',()=>throws(()=>plan({type:'translate',axis:'x',value:Infinity})));
 check('zero grid rejected',()=>throws(()=>plan({type:'snap',axis:'x',anchor:'min',grid:0})));
 check('distribution needs three',()=>throws(()=>plan({type:'distribute',axis:'x'},q,['a','b'])));
 check('insufficient distribution span rejected',()=>throws(()=>plan({type:'distribute',axis:'x'},scene([p('a',0,0,0),p('b',0,0,2),p('c',0,0,4)]))));
 check('no-op not counted',()=>plan({type:'translate',axis:'x',value:0}).changed===0);
 check('nonselected record preserved',()=>plan({type:'translate',axis:'z',value:1},q,['a']).objects[1]===q.objects[1]);
 check('native roundtrip',()=>F.encode({...q,objects:plan(align('min')).objects}).length>0);
 check('real world measurement without edits',()=>{let raw=JSON.stringify(real),m=A.measure(A.selection(real,real.objects.map(o=>o.id),false));return m.count===real.objects.length&&m.size.every(Number.isFinite)&&raw===JSON.stringify(real)});
 return tests;
}
module.exports={run};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),r=run(JSON.parse(fs.readFileSync(path.join(__dirname,'../mundos/t00.json'),'utf8')));console.log(JSON.stringify(r,null,2));process.exitCode=r.some(t=>!t.ok)?1:0}
