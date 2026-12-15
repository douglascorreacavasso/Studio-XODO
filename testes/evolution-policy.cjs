'use strict';
function tests(C,catalog){
 let count=0;const check=(b,m)=>{if(!b)throw Error(m);count++},throws=(f,m)=>{let ok=false;try{f()}catch(_){ok=true}check(ok,m)};
 const progress={phase:9,hatched:true,wearUnlocked:true,componentsUnlocked:true,proceduralUnlocked:true,stationUnlocked:true},counts={};
 for(const b of catalog){const p=C.profile(b,progress);counts[p.stage]=(counts[p.stage]||0)+1;check(p.unlocked&&p.textureIndependent,'profile '+b.id);
 if(p.stage<=1)check(p.wear==='none'&&!p.stationVisible&&p.maintenance==='none','simple isolation');
 if(b.fase>0)check(!C.profile(b,{...progress,phase:b.fase-1}).unlocked,'no premature body');
 if(!/^c_ovo_/.test(b.id))check(!C.profile(b,{...progress,hatched:false}).unlocked,'no premature hatch');
 check(!C.profile(b,{...progress,wearUnlocked:false}).stationVisible,'no premature station');
 }
 const advanced=catalog.find(b=>b.fase===9),prof=C.profile(advanced,progress),simple=C.profile(catalog.find(b=>b.loco==='esteira'&&b.fase===1),progress);
 check(simple.mechanics==='abstract'&&simple.wear==='none','early track abstract');
 const state={lastSequence:0,parts:{wheel:{condition:1,wearPerUnit:.02,type:'wheel',blockedBy:['cover']},cover:{condition:1,wearPerUnit:0,type:'cover',blockedBy:['panel']},panel:{condition:1,wearPerUnit:0,type:'panel'}}};
 let n=C.applyUse(state,{sequence:1,travel:{wheel:0}},prof);check(n.parts.wheel.condition===1,'idle');
 n=C.applyUse(n,{sequence:2,travel:{wheel:5}},prof);check(Math.abs(n.parts.wheel.condition-.9)<1e-10,'measured use');
 check(C.applyUse(n,{sequence:2,travel:{wheel:5}},prof).parts.wheel.condition===n.parts.wheel.condition,'duplicate');
 check(C.applyUse(state,{sequence:1,travel:{wheel:5}},simple).parts.wheel.condition===1,'no early wear');
 check(C.applyUse(n,{sequence:3,travel:{wheel:100}},prof).parts.wheel.condition===0,'wear clamp');
 check(state.parts.wheel.condition===1,'pure update');
 throws(()=>C.applyUse(state,{sequence:2,travel:{wheel:1}},prof),'sequence gap');
 throws(()=>C.applyUse(state,{sequence:1,travel:{wheel:-1}},prof),'negative travel');
 throws(()=>C.applyUse(state,{sequence:1,travel:{missing:1}},prof),'unknown part');
 const context={atStation:true,worldRole:'free-secondary',coins:10},item={type:'wheel',price:7,stock:1};
 const plan=C.servicePlan(prof,context,state.parts,'wheel',item);
 check(plan.steps.map(s=>s.action+':'+s.id).join(',')==='remove-cover:panel,remove-cover:cover,remove-part:wheel,install-part:wheel,restore-cover:cover,restore-cover:panel,verify:wheel','access order');
 check(!plan.committed&&context.coins===10,'no charge before commit');
 throws(()=>C.servicePlan(prof,{...context,coins:6},state.parts,'wheel',item),'insufficient coins');
 throws(()=>C.servicePlan(prof,{...context,worldRole:'home'},state.parts,'wheel',item),'wrong world');
 throws(()=>C.servicePlan(prof,context,state.parts,'wheel',{...item,type:'arm'}),'wrong part');
 throws(()=>C.servicePlan(prof,context,state.parts,'wheel',{...item,stock:0}),'no stock');
 throws(()=>C.servicePlan(simple,context,state.parts,'wheel',item),'locked service');
 throws(()=>C.planAccess({a:{blockedBy:['b']},b:{blockedBy:['a']}},'a'),'cycle');
 throws(()=>C.planAccess({a:{blockedBy:['b']}},'a'),'missing blocker');
 check(C.profile(advanced,{...progress,componentsUnlocked:false}).maintenance==='simple','explicit capability');
 check(C.profile(advanced,{...progress,proceduralUnlocked:false}).maintenance==='modular','explicit procedural gate');
 check(!C.profile(advanced,{...progress,stationUnlocked:false}).stationVisible,'explicit station gate');
 return {tests:count,bodies:catalog.length,stageCounts:counts,scope:'experimental configurable policy and pure wear/service planner; no game integration or economy transaction'};
}
console.log(JSON.stringify(tests(require('../js/xodo-evolution-policy.js'),require('../fabrica_saida/corpos.json')),null,2));