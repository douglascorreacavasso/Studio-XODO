
(function(){'use strict';
const R=Xodo30Runtime, E=Xodo20,Q=Xodo18Engine, mat=E.material;
const families=['Labirinto monumental','Ruínas e pátios','Torres com rampas','Escadarias e mirantes','Pontes de gelo','Ilhas e água','Fábrica e esteiras','Elevadores e passarelas','Arena de criaturas','Pátio de quebra-cabeças','Vila de exploração','Jardim e recursos','Plataformas de salto','Templo de lava','Fortaleza de portas'];
function make(m){let theme=+m.id.match(/m(\d+)/)[1],v=m.variant-1,k=(theme+v*3)%families.length,tag=m.category.toLowerCase(),ground=/gelo|gelad|nevad|cristal|nuvem/.test(tag)?'ice':/praia|deserto|cânion|solar/.test(tag)?'sand':/horta|jardim|floresta|bosque|fazenda|fruta/.test(tag)?'grass':k===4?'ice':k===5||k===10||k===11?'grass':'stone',wallmat=ground==='ice'?'ice':k===11?'wood':k===6||k===7?'brick':'stone',area=15,y=.12,os=[],plan=[],seq=0,pc=[...(m.palette||[]),...['#84a563','#a18eaf','#eac1a1','#77cde1','#c59ee5']],delta=(theme%4)*.25;
function add(t,n,x,z,w,h,d,c,yy=y,rot=0,rule=null,pattern=null,group=null){let o=piece(t,n,x,yy,z,w,h,d,c,rot);o.id=m.id+'_'+(++seq);if(rule)o.rule=rule;if(pattern)o.patternId=pattern;if(group){o.groupId=group;o.groupName=group}return o}
function put(...args){let o=add(...args),b=R.bounds(o);if(b[0]<-7.5-1e-5||b[1]>7.5+1e-5||b[4]<-7.5-1e-5||b[5]>7.5+1e-5||os.some(p=>R.overlap(b,R.bounds(p))))return null;os.push(o);return o}
function set(spec){let save=os.length;for(let a of spec)if(!put(...a)){os.length=save;return false}return true}
let base=add('slab','Fundação '+mat[ground][0],0,0,15,y,15,mat[ground][1],0,0,null,mat[ground][2]);base.terrainBase=true;os.push(base);
let portal=Q.portal(0,7.5,180,15,{width:1.75,height:2.1});portal.boundary=true;
const L=(a,b,h=2.25,w=.25,kind='wall')=>plan.push({id:m.id+'_l'+(plan.length+1),a,b,h,w,kind,material:wallmat});
// Distinct spatial grammars, not merely a palette swap. Keep the entrance spine clear.
switch(k){case 0:for(let j=0;j<5;j++){let z=-5.5+j*2.4;L(j%2?[-7,z]:[-4.25-delta,z],j%2?[3.75+delta,z]:[7,z],2.5)}L([-4.5,4.1],[-4.5,6.75],2.5);break;
case 1:for(let x of [-4.5,4.5]){L([x-2,-5],[x+2,-5]);L([x-2,-5],[x-2,-1]);L([x+2,-5],[x+2,-2]);L([x-2,2],[x+2,2]);L([x+2,2],[x+2,5])}break;
case 2:case 3:case 7:for(let x of [-6.75,6.75])L([x,-5.5],[x,4.5],1.8);L([-5,-5.5],[-2,-5.5]);L([2,-5.5],[5,-5.5]);break;
case 4:case 5:case 12:case 13:L([-6.75,-5.5],[-3.75,-5.5],1.6);L([3.75,-5.5],[6.75,-5.5],1.6);L([-6.75,4],[-4.5,4],1.6);L([4.5,4],[6.75,4],1.6);break;
case 6:L([-6,-5],[-1.5,-5]);L([1.5,-5],[6,-5]);L([-6,1],[-3,1]);L([3,1],[6,1]);break;
case 8:L([-6,-4.5],[-2,-4.5],2.6);L([2,-4.5],[6,-4.5],2.6);L([-6,-4.5],[-6,3],2.6);L([6,-4.5],[6,3],2.6);break;
case 9:L([-6,-4],[-1,-4]);L([1,-4],[6,-4]);L([-6,0],[-3,0]);L([3,0],[6,0]);L([-6,4],[-3,4]);L([3,4],[6,4]);break;
case 10:case 11:for(let x of [-5,5]){L([x-1.75,-5],[x+1.75,-5],.8,.5,'hedge');L([x-1.75,1],[x+1.75,1],.8,.5,'hedge')}break;
case 14:L([-6,-5],[6,-5],3);L([-6,-5],[-6,4],3);L([6,-5],[6,4],3);L([-6,4],[-2,4],3);L([2,4],[6,4],3);L([-2,1],[-2,4],2.5);L([2,1],[2,4],2.5);break;}
for(let o of [...E.perimeterPieces(15,y,portal),...E.compile(plan,15,y,portal),...E.portalPieces(portal,y)]){o.id=m.id+'_'+(++seq);if(o.planLineId!=='world-entry')o.patternId=mat[wallmat][2];if(os.some(p=>R.overlap(R.bounds(o),R.bounds(p))))throw Error('estrutura '+m.id);os.push(o)}
let details=[];const rule=(action,extra={})=>({name:action,action,trigger:'always',...extra});
function deck(x,z,H,stairs=false){let g=m.id+'_deck_'+seq,c=pc[2];let ok=set([[stairs?'stairs':'ramp','Acesso '+(stairs?'escada':'rampa'),x,z,1.5,H,3,c,y,0,null,mat[wallmat][2],g],['box','Pilar de apoio',x,z-2.5,.9,H,.9,pc[1],y,0,null,mat[wallmat][2],g],['slab','Mirante elevado',x,z-2.5,2.25,.15,2,c,y+H,0,null,mat[ground][2],g],['box','Abrigo no alto',x+.6,z-2.85,.55,.7,.55,pc[4],y+H+.15,0,null,null,g],['tri','Telhado do abrigo',x+.6,z-2.85,.65,.28,.65,pc[3],y+H+.85,0,null,null,g]]);if(ok)details.push(stairs?'escada e mirante':'rampa e mirante');return ok}
function atCandidates(fn){for(let p of [[-3,2],[3,2],[-3,-1],[3,-1],[-4,4],[4,4],[0,-3],[0,1]])if(fn(...p))return true;return false}
if([2,3,7,12].includes(k)){deck(-3,1.75,1.25+delta,k===3);deck(3,1.75,1.75+delta,k===3);}
if([4,5,13].includes(k)){for(let x of [-4,4]){let a=put('slab',k===13?'Lago de lava':'Canal / gelo',x,-.5,2.25,.08,6,k===13?'#ed7332':'#5fcaed',y,0,rule(k===13?'damage':k===5?'water':'none',{damage:18,solid:k===4}),k===13?'lava_cracks':k===4?'ice_floe':'bubble_water');if(a){put('slab','Ponte sobre canal',x,-.5,2.6,.16,.95,pc[3],y+.12,0,null,'wood_stripes');details.push('canal e ponte')}}}
if([6,7,12].includes(k)){atCandidates((x,z)=>!!put('slab','Elevador',x,z,1.25,.15,1.25,'#73cce0',y,0,rule('move',{axis:'y',distance:1.8,speed:.6,channel:'A'})));atCandidates((x,z)=>!!put('slab','Plataforma móvel',x,z,1.25,.18,1.1,'#e9b76e',y+.65,0,rule('move',{axis:'x',distance:1.5,speed:.7})));atCandidates((x,z)=>!!put('slab','Esteira',x,z,1,.08,2.2,'#ae91de',y,0,rule('conveyor',{direction:180,speed:.6})));details.push('mecanismos programados')}
if(k===8||k===9||k===14){for(let x of [-3,3])for(let z of [-2,2])put(k===8?'sphere':'hexprism',k===8?'Criatura de treino':'Peça de enigma',x,z,.55,.55,.55,pc[4],y,0,rule(k===8?'creature':k===9?'push':'collect',{damage:5,solid:k===9}));atCandidates((x,z)=>!!put('slab','Sensor / encaixe',x,z,1,.08,1,'#f3d17c',y,0,rule(k===9?'sensor':'socket',{channel:'A',required:2,solid:false})));details.push(k===8?'criaturas e coleta':'peças e sensor')}
if(k===10||k===11){for(let x of [-4.5,4.5])for(let z of [-2.75,3.5]){let g=m.id+'_house_'+seq;if(k===10)set([['box','Casa',x,z,1.2,1.05,1.2,pc[3],y,0,null,null,g],['tri','Telhado',x,z,1.4,.48,1.4,pc[4],y+1.05,0,null,null,g]]);else set([['cylinder','Tronco',x,z,.23,.85,.23,'#996b49',y,0,null,null,g],['sphere','Copa',x,z,1.25,.9,1.25,'#78b94e',y+.85,0,null,null,g]])}details.push(k===10?'casas e ruas':'árvores e coleta')}
// Markers vary position, shape and theme. All inserts are verified, never forced into occupied space.
let names=m.sourceSpec?.[1]?.split(',')||['Cristal','Marco','Recurso'];let slots=[[-5.75,-5.75],[5.75,-5.75],[-5.75,5.75],[5.75,5.75],[-4,-3],[4,-3],[-4,3],[4,3],[-1.5,-5.75],[1.5,-5.75],[-2,5],[2,5]];for(let i=0;i<slots.length;i++){let [x,z]=slots[(i+theme)%slots.length];let t=['cone','cylinder','hexprism','sphere'][(theme+i)%4];put(t,names[i%names.length].trim()+' · descoberta',x,z,.48,.45+(i%3)*.18,.48,pc[(i+2)%pc.length],y,0,rule('collect',{solid:false}));}
return {version:1,id:m.id,name:m.name,area,objects:os,textures:[],assets:[],plan,portal,terrain:{base:ground,patches:[]},worldRules:{edgePolicy:'barrier',goal:families[k]},catalogMeta:{id:m.id,description:`${m.category} — ${families[k]}. ${details.join('; ')||'corredores, exploração e coleta'}. Muros sólidos e retorno pelo portal.`,objective:m.objective,family:families[k]}}}
window.Xodo30Catalog={make,families};
})();

