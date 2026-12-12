/* Studio XODÓ V1.0.14 — bounded symbolic cognition and experiment planner. */
(function(root){const req=typeof module==='object'&&module.exports;const api=(function makeCognition(L,P){
'use strict';
const assert=(ok,msg)=>{if(!ok)throw Error(msg)},copy=x=>JSON.parse(JSON.stringify(x)),colors=['red','green','blue'],materials=['wood','stone','steel'],exponents=[1,2,3],diameters=[.75,1,1.5],baseline=.5,tolerance=.02;
function create(knowledge=L.memory()){L.validate(knowledge);return {version:1,demonstrations:copy(knowledge),experiments:[],attention:[]}}
function spec(material,diameter){assert(materials.includes(material)&&diameters.includes(diameter),'Contexto experimental inválido');return {id:material+'_'+diameter,material,diameter,cost:1}}
function catalog(){return materials.flatMap(m=>diameters.map(d=>spec(m,d)))}
function prediction(d,e){return (d/baseline)**e}
function model(test){
 const {material,diameter}=spec(test.material,test.diameter);
 const force=d=>P.resistance(P.apply({type:'sphere',w:d,h:d,d},{version:1,...P.presets[material]}));
 return force(diameter)/force(baseline);
}
function validRecord(r){
 const s=spec(r?.material,r?.diameter);assert(r.id===s.id&&r.version===1&&['model','manual'].includes(r.source)&&Number.isFinite(r.ratio)&&r.ratio>0&&r.ratio<=10000,'Registro inválido');
 if(r.source==='model')assert(Math.abs(r.ratio-model(s))<=1e-10,'Resultado de modelo inconsistente');
 return r;
}
function validate(m){
 assert(m?.version===1&&Array.isArray(m.experiments)&&m.experiments.length<=9&&Array.isArray(m.attention)&&m.attention.length<=12,'Memória cognitiva inválida');L.validate(m.demonstrations);
 let ids=new Set();for(let r of m.experiments){validRecord(r);assert(!ids.has(r.id),'Experimento duplicado');ids.add(r.id)}
 assert(m.attention.every(id=>typeof id==='string'&&ids.has(id))&&new Set(m.attention).size===m.attention.length,'Atenção inválida');return m;
}
function remember(m,r){validate(m);validRecord(r);let old=m.experiments.find(x=>x.id===r.id);
 if(old){assert(old.source===r.source&&old.ratio===r.ratio,'Conflito: preserve a memória original e inicie outro estudo');return false}
 m.experiments.push(copy(r));m.attention=[...m.attention.filter(x=>x!==r.id),r.id].slice(-3);return true}
function infer(m){
 validate(m);
 let candidates=exponents.map(exponent=>{let failures=[],supports=[];for(let r of m.experiments){let expected=prediction(r.diameter,exponent),error=Math.abs(r.ratio-expected)/expected;(error<=tolerance?supports:failures).push(r.id)}return {exponent,supports,failures}});
 let viable=candidates.filter(c=>!c.failures.length),winner=viable.length===1?viable[0]:null,contexts=winner?new Set(m.experiments.filter(r=>winner.supports.includes(r.id)).map(r=>r.material)):new Set();
 let status=!viable.length?'contradiction':winner&&winner.supports.length>=2&&contexts.size>=2?'supported':winner?'provisional':'undetermined';
 return {status,candidates,exponent:winner?.exponent??null,contexts:[...contexts],sourceKinds:[...new Set(m.experiments.map(r=>r.source))]};
}
function next(m){
 let h=infer(m);if(h.status==='contradiction'||h.status==='supported')return null;
 let viable=h.candidates.filter(c=>!c.failures.length).map(c=>c.exponent),used=new Set(m.experiments.map(r=>r.id)),contexts=new Set(m.experiments.map(r=>r.material));
 let options=catalog().filter(x=>!used.has(x.id)).map(t=>{let vals=viable.map(e=>prediction(t.diameter,e)),spread=(Math.max(...vals)-Math.min(...vals))/Math.max(...vals);return {...t,score:spread+(contexts.has(t.material)?0:1)}});
 options.sort((a,b)=>b.score-a.score||a.cost-b.cost||a.id.localeCompare(b.id));return options[0]||null;
}
function experiment(m,test,source='model',ratio){let t=spec(test.material,test.diameter);assert(['model','manual'].includes(source),'Fonte inválida');let r={version:1,id:t.id,material:t.material,diameter:t.diameter,source,ratio:source==='model'?model(t):ratio};remember(m,r);return r}
function transfer(m,material,diameter){assert(materials.includes(material)&&Number.isFinite(diameter)&&diameter>=baseline&&diameter<=1.5,'Transferência fora do domínio');let h=infer(m);if(h.status!=='supported')return null;return {ratio:prediction(diameter,h.exponent),exponent:h.exponent,material,diameter,observedContext:h.contexts.includes(material),status:'prediction',sources:m.experiments.map(r=>r.id)}}
function semantic(m){validate(m);return colors.map(color=>({color,...L.predict(m.demonstrations,color),sources:m.demonstrations.episodes.filter(e=>e.observation===color).map(e=>e.id)}))}
function procedures(m){let h=infer(m);return {sorting:semantic(m).filter(x=>x.destination).map(x=>({trigger:x.color,steps:['observar rótulo','verificar capacidade anatômica','selecionar coletor '+x.destination,'aguardar confirmação'],sources:x.sources})),experiment:next(m),review:h.status==='contradiction'} }
return Object.freeze({create,validate,remember,infer,next,experiment,transfer,semantic,procedures,catalog,baseline,tolerance});
})(req?require('./v1-learning.js'):root.XodoLearning,req?require('./v1-materials.js'):root.XodoMaterials);if(req)module.exports=api;else root.XodoCognition=api;})(globalThis);
