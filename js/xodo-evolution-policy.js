'use strict';
function evolutionCore(){
 const finite=Number.isFinite,clone=x=>JSON.parse(JSON.stringify(x)),requireValid=(ok,msg)=>{if(!ok)throw Error(msg)},text=x=>typeof x==='string'&&x.length>0;
 const defaults={wearPhase:3,componentPhase:5,proceduralPhase:8};
 function profile(body,progress={},policy=defaults){
  requireValid(body&&text(body.id)&&Number.isInteger(body.fase)&&body.fase>=0&&body.fase<=9,'Corpo inválido');
  const {wearPhase:w,componentPhase:c,proceduralPhase:p}=policy;
  requireValid([w,c,p].every(Number.isInteger)&&w>=1&&w<c&&c<p&&p<=9,'Política inválida');
  const phase=progress.phase??0;
  requireValid(Number.isInteger(phase)&&phase>=0&&phase<=9,'Fase inválida');
  const egg=/^c_ovo_/.test(body.id)&&body.loco==='nenhuma',maxStage=egg?0:body.fase>=p?4:body.fase>=c?3:body.fase>=w?2:1;
  const unlocked=phase>=body.fase&&(egg||progress.hatched===true);
  const stage=unlocked?maxStage:null;
  const wear=unlocked&&stage>=2&&progress.wearUnlocked===true;
  const modular=wear&&stage>=3&&progress.componentsUnlocked===true;
  return {bodyId:body.id,unlocked,stage,mechanics:!unlocked?'locked':egg?'sensory':stage===1?'abstract':stage===2?'simple':stage===3?'modular':'hierarchical',wear:wear?(modular?'component':'assembly'):'none',maintenance:!wear?'none':modular?(stage===4&&progress.proceduralUnlocked===true?'disassembly':'modular'):'simple',stationVisible:wear&&progress.stationUnlocked===true,textureIndependent:true};
 }
 // Events must come from actual motion measured by the simulation, not commands or idle time.
 // A single monotonic sequence per saved body prevents accidental duplicate consumption.
 function applyUse(state,event,prof){
  requireValid(state&&Number.isInteger(state.lastSequence)&&state.lastSequence>=0&&state.parts&&event&&Number.isInteger(event.sequence)&&event.sequence>0,'Estado/evento inválido');
  if(event.sequence<=state.lastSequence)return clone(state);
  requireValid(event.sequence===state.lastSequence+1,'Sequência ausente');
  requireValid(event.travel&&typeof event.travel==='object'&&!Array.isArray(event.travel),'Movimentos ausentes');
  const next=clone(state);next.lastSequence=event.sequence;
  for(const [id,v] of Object.entries(event.travel)){
   requireValid(finite(v)&&v>=0,'Movimento inválido');
   requireValid(Object.prototype.hasOwnProperty.call(next.parts,id),'Componente desconhecido');
   const part=next.parts[id];
   requireValid(finite(part.condition)&&part.condition>=0&&part.condition<=1&&finite(part.wearPerUnit)&&part.wearPerUnit>=0,'Condição inválida');
   if(prof.wear!=='none'&&v>0)next.parts[id].condition=Math.max(0,part.condition-v*part.wearPerUnit);
  }
  return next;
 }
 // Dependency graph is explicit: an outer piece must be removed before the target.
 function planAccess(parts,target){
  requireValid(parts&&Object.prototype.hasOwnProperty.call(parts,target),'Peça ausente');
  const done=new Set(),active=new Set(),order=[];
  function visit(id){requireValid(Object.prototype.hasOwnProperty.call(parts,id),'Dependência ausente');requireValid(!active.has(id),'Ciclo de desmontagem');if(done.has(id))return;active.add(id);
   const blockers=parts[id].blockedBy??[];requireValid(Array.isArray(blockers)&&blockers.every(text),'Dependências inválidas');for(const outer of blockers)visit(outer);active.delete(id);done.add(id);order.push(id)}
  visit(target);return {remove:order.slice(0,-1),target,restore:order.slice(0,-1).reverse()};
 }
 function servicePlan(prof,ctx,parts,target,replacement){
  requireValid(prof.stationVisible&&prof.maintenance!=='none','Estação ainda indisponível');
  requireValid(ctx?.atStation===true&&ctx.worldRole==='free-secondary','Local de manutenção inválido');
  requireValid(Object.prototype.hasOwnProperty.call(parts,target)&&replacement&&text(parts[target].type)&&parts[target].type===replacement.type,'Peça incompatível');
  requireValid(Number.isSafeInteger(ctx.coins)&&ctx.coins>=0&&Number.isSafeInteger(replacement.price)&&replacement.price>=0&&ctx.coins>=replacement.price&&Number.isSafeInteger(replacement.stock)&&replacement.stock>0,'Moedas/estoque insuficientes');
  const access=prof.maintenance==='disassembly'?planAccess(parts,target):{remove:[],target,restore:[]};
  return {mode:prof.maintenance,target,cost:replacement.price,steps:[...access.remove.map(id=>({action:'remove-cover',id})),{action:'remove-part',id:target},{action:'install-part',id:target},...access.restore.map(id=>({action:'restore-cover',id})),{action:'verify',id:target}],committed:false};
 }
 return {defaults,profile,applyUse,planAccess,servicePlan};
}
if(typeof module==='object'&&module.exports)module.exports=evolutionCore();else globalThis.XodoEvolutionPolicy=evolutionCore();
