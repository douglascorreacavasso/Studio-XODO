/* Studio XODÓ V1.0.9 — deterministic vegetation workshop. */
(function(root){const api=(function makeVegetation(){
'use strict';
const assert=(ok,m)=>{if(!ok)throw Error(m)},finite=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
const profiles=[{id:'ovo',diameter:.35,speed:.8,step:.06,jump:0},{id:'base',diameter:.65,speed:1.6,step:.22,jump:.65},{id:'pernas',diameter:.85,speed:2.2,step:.35,jump:1.2},{id:'avancado',diameter:1.4,speed:2.6,step:.5,jump:1.8}];
function rng(seed){assert(Number.isSafeInteger(seed)&&seed>=0&&seed<=4294967295,'Semente inválida');let s=seed;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function piece(id,name,type,x,y,z,w,h,d,color,group,role,solid=true){return {id,name,type,x,y,z,w,h,d,rot:0,color,textures:{},mass:1,friction:.5,durability:100,body:'static',groupId:group,groupName:group,rule:{solid},xodoVegetation:{version:1,role}}}
function tree({id='tree',x=0,z=0,y=.1,height=6,diameter=.8,crown=3,seed=1}={}){
 assert(typeof id==='string'&&id.length&&[x,y,z].every(Number.isFinite)&&finite(height,.5,40)&&finite(diameter,.15,10)&&finite(crown,diameter,20),'Árvore inválida');
 const rand=rng(seed),o=[],add=(role,type,x,y,z,w,h,d,color,solid=false)=>o.push(piece(id+'_'+o.length,role,type,x,y,z,w,h,d,color,id,role,solid));
 add('tronco','cylinder',x,y,z,diameter,height,diameter,'#78523a',true);
 for(let i=0;i<4;i++){let a=i*Math.PI/2+rand()*.2,r=diameter*.5;add('raiz','box',x+Math.cos(a)*r,y,z+Math.sin(a)*r,diameter*.65,.16,diameter*.32,'#654631');o.at(-1).rot=-a*180/Math.PI}
 for(let i=0;i<3;i++){let a=i*2*Math.PI/3,rr=crown*.23;add('galho','box',x+Math.cos(a)*rr,y+height*.78,z+Math.sin(a)*rr,crown*.5,diameter*.24,diameter*.24,'#78523a');o.at(-1).rot=-a*180/Math.PI}
 add('copa','sphere',x,y+height*.72,z,crown,crown*.74,crown,'#427b39');
 for(let i=0;i<3;i++){let a=i*2*Math.PI/3+rand()*.2,r=crown*.22;add('folhas','sphere',x+Math.cos(a)*r,y+height*.82,z+Math.sin(a)*r,crown*.65,crown*.48,crown*.65,['#568e42','#39763b','#65954a'][i])}
 return o;
}
function shrub(id,x,z,y=.1,size=.65){return piece(id,'Arbusto','sphere',x,y,z,size,size*.65,size,'#629146',id,'arbusto',false)}
function grass(id,x,z,y=.1,size=.25){return piece(id,'Touceira','cone',x,y,z,size,size*.7,size,'#79a34b',id,'grama',false)}
function floor(area){return {id:'veg_floor',name:'Piso de ensaio',type:'slab',x:0,y:0,z:0,w:area,h:.1,d:area,rot:0,color:'#8d7759',textures:{},body:'static',terrainBase:true}}
function single({area=24,height=6,diameter=.8,crown=3,seed=42}={}){assert(finite(area,8,100)&&crown*1.2<=area,'Árvore excede a área');return project('Árvore parametrizada',area,[floor(area),...tree({height,diameter,crown,seed})],'tree')}
function forest({area=24,rows=4,cols=4,seed=42}={}){
 assert(finite(area,8,100)&&Number.isInteger(rows)&&rows>=1&&rows<=16&&Number.isInteger(cols)&&cols>=1&&cols<=16,'Grade inválida');
 const rand=rng(seed),gap=area/Math.max(rows,cols);assert(gap>=2,'Espaçamento insuficiente');
 let objects=[floor(area)];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  let x=(i+.5-cols/2)*gap,z=(j+.5-rows/2)*gap,id='tree_'+j+'_'+i,diameter=gap*(.12+rand()*.08),crown=gap*(.6+rand()*.15),height=gap*(.75+rand()*.5);
  objects.push(...tree({id,x,z,height,diameter,crown,seed:Math.floor(rand()*4294967296)}));
  objects.push(shrub(id+'_shrub',x+gap*.28,z+gap*.28,.1,gap*.15),grass(id+'_grass',x-gap*.28,z-gap*.28,.1,gap*.09));
 }
 return project('Floresta procedural',area,objects,'forest');
}
function barrier({area=24,count=12,height=6}={}){
 assert(finite(area,8,100)&&Number.isInteger(count)&&count>=4&&count<=80&&finite(height,3,30),'Barreira inválida');
 const spacing=area/count,diameter=spacing;assert(finite(diameter,.15,10),'Diâmetro inválido');
 let objects=[floor(area)];
 for(let i=0;i<count;i++){let x=-area/2+spacing*(i+.5),id='wall_'+i;
 objects.push(piece(id,'Tronco de barreira','cylinder',x,.1,0,diameter,height,diameter,'#795139',id,'barreira',true));
 // Crown is only decoration; keep within horizontal bounds at the edges.
 objects.push(piece(id+'_crown','Copa alta','sphere',x,.1+height,0,diameter,diameter*.9,diameter,'#487d38',id,'copa',false))}
 return project('Barreira de troncos',area,objects,'barrier');
}
function route({area=24,seed=42}={}){
 assert(finite(area,24,100),'Área mínima do percurso: 24 u');rng(seed);
 let objects=[floor(area)],heights=[.15,.45,.95,1.75,2.85,4.25],steps=[];
 for(let i=0;i<heights.length;i++){let z=-8+i*3,d=i===heights.length-1?3.4:2.4,id='step_'+i,o=piece(id,'Tronco '+(i+1),'cylinder',0,.1,z,d,heights[i],d,'#835c3e',id,'degrau',true);objects.push(o);steps.push({id,z,top:o.y+o.h,diameter:d});}
 let top=steps.at(-1),chest=piece('veg_treasure','Tesouro experimental','box',0,top.top,top.z,.55,.45,.5,'#e6b548','step_5','tesouro',false);chest.rule={solid:false,action:'collect'};objects.push(chest);
 let p=project('Percurso de troncos progressivos',area,objects,'route');p.vegetationStudy.steps=steps;return p;
}
function assess(p,profile){
 let steps=p.vegetationStudy?.steps||[],legs=[],previous={z:steps[0]?.z-1.8,top:.1,diameter:0};
 for(let s of steps){let rise=s.top-previous.top,gap=Math.max(0,Math.abs(s.z-previous.z)-(previous.diameter+s.diameter)/2),r=profile.diameter/2;
 // Analytic upper bound: horizontal range until descending to the target height. Not a path solver.
 let speedY=Math.sqrt(2*9.8*profile.jump),disc=speedY*speedY-2*9.8*rise,range=disc>=0?profile.speed*(speedY+Math.sqrt(disc))/9.8:0;
 let fits=s.diameter>=profile.diameter,possible=fits&&(rise<=profile.step&&gap<=1e-8||profile.jump>0&&disc>=0&&range>=(previous.diameter===0?2*r+.13:gap+2*r+.13));
 legs.push({id:s.id,rise,gap,range,possible});previous=s;
 }
 return {profile:profile.id,legs,allPossible:legs.length>0&&legs.every(l=>l.possible),firstBlocked:legs.find(l=>!l.possible)?.id??null};
}
function project(name,area,objects,kind){assert(objects.length<=5000,'Limite de peças');return {version:1,name,area,objects,textures:[],assets:[],plan:[],portal:null,terrain:null,vegetationStudy:{version:1,kind}}}
function groups(p){let m=new Map();for(let o of p.objects)if(o.xodoVegetation){let k=o.type+'|'+o.color+'|'+o.rule.solid;m.set(k,(m.get(k)||0)+1)}return {pieces:p.objects.length,classes:m.size,groups:new Set(p.objects.filter(o=>o.groupId).map(o=>o.groupId)).size}}
return Object.freeze({single,tree,shrub,grass,forest,barrier,route,assess,groups,profiles});
})();if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoVegetation=api;})(globalThis);
