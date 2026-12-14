'use strict';
const assert=require('node:assert/strict'),M=require('../js/xodo-body-n4.js'),Rig=require('../js/xodo-body-rig.js'),R=require('../js/20-runtime.js'),data=require('../fabrica_saida/corpos.json');
let poses=0,vertices=0,groups=0;
for(const b of data){const rig=Rig.prepare(M.build(b,1));groups+=Object.keys(rig.groups).length;for(let j=0;j<8;j++){const ps=Rig.pose(rig,{distance:j*.12,gain:j?1:0,heading:j*.5},{diameter:.65,height:1.2});poses++;for(const p of ps)for(const v of p.vertices){vertices++;assert.ok(v.every(Number.isFinite)&&Math.hypot(v[0],v[2])<=.325+1e-8&&v[1]>=-1e-8&&v[1]<=1.2+1e-8,b.id)}}}
const m=Rig.state();Rig.advance(m,0,.1,.05,true,2);assert.ok(m.distance>.09&&m.gain>0);const d=m.distance;for(let i=0;i<60;i++)Rig.advance(m,0,0,.05,false,2);assert.equal(m.distance,d);assert.ok(m.gain<1e-6);
const fs=require('node:fs'),path=require('node:path');
function el(){return {options:[],children:[],value:'',append(x){this.children.push(x)},add(x){this.options.push(x);if(this.options.length===1)this.value=x.value},after(){},closest(){return this},addEventListener(){}}}
const base={actorPieces:()=>[{legacy:true}]},win={XodoBodyN4:M,XodoBodyRig:Rig,Xodo30Runtime:R,Xodo32:base,XodoBodyCatalog:data};
const src=fs.readFileSync(path.join(__dirname,'../js/xodo-body-simulation.js'),'utf8'),fn=new Function('window','document','Option','localStorage','draw','worldGeom',src+'\nreturn {worldGeom};');
const api=fn(win,{getElementById:()=>el(),createElement:()=>el()},function(t,v){this.text=t;this.value=v},{getItem:()=>null,setItem(){}},()=>{},()=>({legacy:true}));
const terrain={id:'floor',type:'box',x:0,y:0,z:0,w:10,h:.1,d:10,rot:0},s=R.create({area:10,objects:[terrain]},R.profiles[2]);for(let i=0;i<100;i++)R.update(s,.016,{z:1});assert.ok(s._n4motion.distance>0);const parts=base.actorPieces(s);assert.ok(parts.length&&parts.every(p=>p._v32actor&&api.worldGeom(p).faces.length));
win.XodoN4Simulation.select.value='legacy';assert.ok(base.actorPieces(s)[0].legacy);win.XodoN4Simulation.select.value='c_drone_0';assert.ok(base.actorPieces(s).every(p=>p._n4mesh));
console.log(JSON.stringify({bodies:data.length,groups,poses,vertices,simulatedSteps:100,bridge:'pass'}));
