/* Studio XODÓ V1.0.20 — additive preview contract; not a game package. */
(function(root){
'use strict';
const cjs=typeof module==='object'&&module.exports;
const F=cjs?require('./v1-foundation.js'):root.XodoFoundation;
const R=cjs?require('./20-runtime.js'):root.Xodo30Runtime;
const actions=new Set(['move','conveyor','push','socket','water','damage','collect','sensor','creature','smoke','light','cycle33']);
const caps=new Set(['legs','wheels','tracks','arms','claw','climb','hands']);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const copy=v=>JSON.parse(JSON.stringify(v));
const nat=v=>Number.isSafeInteger(v)&&v>=0;
function audit(project){
 const errors=[],warnings=[];
 const err=(path,code)=>errors.push({path,code});
 const warn=(path,code)=>warnings.push({path,code});
 let raw;
 try{raw=F.encode(project)}catch(e){err('project','native: '+e.message);return {errors,warnings};}
 const p=JSON.parse(raw);
 if(p.portal!=null&&!obj(p.portal))err('portal','invalid record');
 if(p.portal?.spawn!=null){
  const s=p.portal.spawn;
  if(!obj(s)||!Number.isFinite(s.x)||!Number.isFinite(s.z)||Math.abs(s.x)>p.area/2||Math.abs(s.z)>p.area/2||(has(s,'y')&&!Number.isFinite(s.y)))err('portal.spawn','invalid or outside horizontal territory');
 }
 for(const [i,o] of p.objects.entries()){
  const path='objects['+i+']';
  if(has(o,'mass')&&(!Number.isFinite(o.mass)||o.mass<0))err(path+'.mass','invalid nonnegative mass');
  for(const key of ['availability','economy','rule'])if(o[key]!=null&&!obj(o[key]))err(path+'.'+key,'invalid record');
  const a=o.availability||{},e=o.economy||{},r=o.rule||{};
  if(has(a,'minLevel')&&!nat(a.minLevel))err(path+'.availability.minLevel','invalid nonnegative integer');
  if(has(a,'capability')&&a.capability!==''&&a.capability!==null){
   if(typeof a.capability!=='string')err(path+'.availability.capability','invalid capability');
   else if(!caps.has(a.capability))warn(path+'.availability.capability','unrecognized capability');
  }
  if(has(e,'coins')&&!nat(e.coins))err(path+'.economy.coins','invalid nonnegative integer reward');
  if(has(r,'rewardCoins')&&!nat(r.rewardCoins))err(path+'.rule.rewardCoins','invalid nonnegative integer reward');
  if(has(r,'action')&&r.action!==''&&r.action!==null){
   if(typeof r.action!=='string')err(path+'.rule.action','invalid action');
   else if(!actions.has(r.action))warn(path+'.rule.action','unrecognized action');
  }
 }
 return {errors,warnings};
}
function available(o,context={}){
 if(!obj(o)||!obj(context))throw Error('Invalid availability arguments');
 const level=context.level??0,capabilities=context.capabilities??[];
 if(!nat(level)||!Array.isArray(capabilities)||!capabilities.every(c=>typeof c==='string'))throw Error('Invalid availability context');
 if(o.terrainBase===true)return true;
 if(o.availability!=null&&!obj(o.availability))return false;
 const a=o.availability||{};
 return (!has(a,'minLevel')||nat(a.minLevel)&&level>=a.minLevel)&&
 (!has(a,'capability')||a.capability===''||a.capability===null||caps.has(a.capability)&&capabilities.includes(a.capability));
}
function preview(project){
 const diagnostics=audit(project);
 if(diagnostics.errors.length)throw Error('Invalid project: '+diagnostics.errors.map(e=>e.path+': '+e.code).join('; '));
 const source=JSON.parse(F.encode(project));
 const runtime=copy(R.exportWorld(copy(source)));
 const byId=new Map(source.objects.map(o=>[o.id,o]));
 if(runtime.entities.length!==byId.size||new Set(runtime.entities.map(e=>e.id)).size!==byId.size)throw Error('Runtime entity mismatch');
 for(const e of runtime.entities){
  const o=byId.get(e.id);if(!o)throw Error('Runtime ID mismatch');
  if(o.mesh)e.mesh=copy(o.mesh);
  if(has(o,'creature'))e.creature=copy(o.creature);
 }
 return {schema:'xodo.studio.preview/0',publishable:false,source,runtime,resources:{textures:copy(source.textures),assets:copy(source.assets)},diagnostics};
}
const api=Object.freeze({audit,available,preview});
if(cjs)module.exports=api;else root.XodoContractPreview=api;
})(typeof globalThis!=='undefined'?globalThis:this);
