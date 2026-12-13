/* node testes/mesh-author-v1.test.cjs */
'use strict';
const A=require('../js/v1-mesh-author.js'),F=require('../js/v1-foundation.js'),R=require('../js/20-runtime.js');
function run(){
 const tests=[],check=(name,f)=>{try{if(!f())throw Error('assertion');tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e.message)})}},throws=f=>{try{f();return false}catch{return true}},near=(a,b)=>Math.abs(a-b)<1e-7;
 const verts=[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[-1,2,-1],[1,2,-1],[1,2,1],[-1,2,1]],faces=[['back',[0,4,5,1]],['right',[1,5,6,2]],['front',[3,2,6,7]],['left',[0,3,7,4]],['top',[4,7,6,5]],['bottom',[0,1,2,3]]];
 const geom=()=>({verts,faces}),box={id:'a',name:'box',type:'box',x:0,y:0,z:0,w:2,h:2,d:2,rot:0,color:'#123456',textures:{top:'top.png'},rule:{action:'none',custom:42},catalogSource:{id:'old'},groupId:'g'},scene=(o,os=[])=>({version:1,name:'mesh',area:20,objects:[o,...os],textures:[],assets:[]}),convert=o=>A.plan(scene(o),'a',{type:'convert'},{geom}).object,m=convert(box),plan=(cmd,o=m,os=[])=>A.plan(scene(o,os),'a',cmd,{geom}),read=o=>A.read(o),world=(o,v)=>{let a=o.rot*Math.PI/180;return [o.x+v[0]*Math.cos(a)+v[2]*Math.sin(a),o.y+v[1],o.z-v[0]*Math.sin(a)+v[2]*Math.cos(a)]};
 check('conversion preserves physical geometry',()=>m.type==='mesh'&&m.w===2&&m.h===2&&m.d===2&&read(m).v.every((v,i)=>v.every((x,j)=>near(x,verts[i][j]))));
 check('conversion preserves ID rules and catalog source',()=>m.id==='a'&&m.rule.custom===42&&m.groupId==='g'&&m.catalogSource.id==='old');
 check('conversion maps named texture to facet',()=>m.facetTextures[4]==='top.png');
 check('12 unique cube edges',()=>A.edgeList(read(m).f).length===12);
 check('edge selection moves two vertices',()=>{let q=read(m),e=A.edgeList(q.f)[0];return A.indices(q,'edge',[0]).sort().join(',')===[e.a,e.b].sort().join(',')});
 check('face selection deduplicates shared vertices',()=>A.indices(read(m),'face',[0,1]).length===6);
 check('vertex movement retains other world coordinates',()=>{let n=plan({type:'move',mode:'vertex',ids:[6],delta:[.5,.2,0]}).object;return world(n,read(n).v[6]).every((x,i)=>near(x,[1.5,2.2,1][i]))&&world(n,read(n).v[0]).every((x,i)=>near(x,verts[0][i]))});
 check('rotated local move transformed correctly',()=>{let o={...m,rot:90},n=plan({type:'move',mode:'vertex',ids:[6],delta:[.5,0,0]},o).object;return world(n,read(n).v[6]).every((x,i)=>near(x,[1,2,-1.5][i]))});
 check('face translation uses shared vertices',()=>{let n=plan({type:'move',mode:'face',ids:[4],delta:[0,1,0]}).object;return n.h===3&&read(n).f.length===6});
 check('extrusion adds cap vertices and side faces',()=>{let r=plan({type:'extrude',face:4,distance:.5});return r.after.vertices===12&&r.after.faces===10&&near(r.object.h,2.5)&&r.object.facetTextures[4]==='top.png'});
 check('extruded manifold edges oriented consistently',()=>A.edgeList(plan({type:'extrude',face:4,distance:.5}).mesh.f).every(e=>e.faces.length===2&&e.faces[0].from===e.faces[1].to));
 check('extrusion rejects open boundary',()=>{let q=plan({type:'delete',ids:[0]}).object;return throws(()=>plan({type:'extrude',face:3,distance:1},q))});
 check('reject negative extrusion',()=>throws(()=>plan({type:'extrude',face:4,distance:-1})));
 check('mirror reverses face winding',()=>{let r=plan({type:'mirror',axis:'x'}).mesh;return r.v[0][0]===1&&r.f[4].join(',')===read(m).f[4].slice().reverse().join(',')});
 check('double mirror restores positions and faces',()=>{let a=plan({type:'mirror',axis:'z'}).object,b=plan({type:'mirror',axis:'z'},a).object;return JSON.stringify(read(b))===JSON.stringify(read(m))});
 check('triangulation maps texture to both triangles',()=>{let r=plan({type:'triangulate',ids:[4]});return r.after.faces===7&&r.object.facetTextures[4]==='top.png'&&r.object.facetTextures[5]==='top.png'});
 check('delete remaps facet texture',()=>{let r=plan({type:'delete',ids:[0]});return r.after.faces===5&&r.object.facetTextures[3]==='top.png'});
 check('all faces cannot be deleted',()=>throws(()=>plan({type:'delete',ids:[0,1,2,3,4,5]})));
 check('degenerate edge rejected',()=>throws(()=>plan({type:'move',mode:'vertex',ids:[1],delta:[-2,0,0]})));
 check('bad index rejected',()=>throws(()=>plan({type:'move',mode:'vertex',ids:[8],delta:[0,1,0]})));
 check('nonfinite displacement rejected',()=>throws(()=>plan({type:'move',mode:'vertex',ids:[0],delta:[NaN,0,0]})));
 check('terrain and special materials protected',()=>['terrainBase','xodoMaterial','xodoWater','xodoSurface'].every(k=>throws(()=>plan({type:'mirror',axis:'x'},{...m,[k]:true}))));
 check('territory rejected',()=>throws(()=>plan({type:'move',mode:'face',ids:[1],delta:[20,0,0]})));
 check('below floor rejected',()=>throws(()=>plan({type:'move',mode:'face',ids:[5],delta:[0,-1,0]})));
 check('expanded bounding collision rejected',()=>throws(()=>plan({type:'extrude',face:4,distance:1},m,[{...box,id:'b',y:2.2}])));
 check('source not altered',()=>{let b=JSON.stringify(m);plan({type:'extrude',face:4,distance:.5});return b===JSON.stringify(m)});
 check('native and runtime export retain ordinary mesh',()=>{let p=scene(plan({type:'extrude',face:4,distance:.5}).object),q=JSON.parse(F.encode(p)),e=R.exportWorld(q).entities[0];return JSON.stringify(e.mesh)===JSON.stringify(q.objects[0].mesh)&&e.behavior.custom===42});
 check('stairs conversion refused',()=>throws(()=>convert({...box,type:'stairs'})));
 return tests;
}
module.exports={run};if(require.main===module){let r=run();console.log(JSON.stringify(r,null,2));process.exitCode=r.some(t=>!t.ok)?1:0}
