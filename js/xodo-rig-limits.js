'use strict';
function limitRig(rig,limits){
 const allowed=new Set(['leg','arm','claw','wing','fin','tail']);
 for(const [type,f] of Object.entries(limits)){if(!allowed.has(type)||!Number.isFinite(f)||f<.5||f>1)throw Error('Limite inválido: '+type)}
 const descriptors=new Set([...rig.motors,...Object.values(rig.groupMotor)]);
 for(const m of descriptors)if(allowed.has(m.type)&&Object.prototype.hasOwnProperty.call(limits,m.type))m.max*=limits[m.type];
 return rig;
}
module.exports=limitRig;