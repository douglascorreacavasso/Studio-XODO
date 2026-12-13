/* Studio XODÓ V1.0.22 — integrity envelope for internal previews, never a game release. */
(function(root){
'use strict';
const cjs=typeof module==='object'&&module.exports;
const C=cjs?require('./v1-contract-preview.js'):root.XodoContractPreview;
const MAX=64*1024*1024, KEYS=['source','runtime','resources','dependencies','diagnostics'];
const fail=m=>{throw Error(m)};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const copy=x=>JSON.parse(JSON.stringify(x));
const exact=(o,keys)=>obj(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k));
const hashOK=h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h);
// Standard SHA-256 via platform cryptography; provider injection is for isolated testing.
async function platformHash(s){
 if(cjs)return require('node:crypto').createHash('sha256').update(s,'utf8').digest('hex');
 if(!root.crypto?.subtle||typeof TextEncoder==='undefined')fail('SHA-256 indisponível neste ambiente; não exportado');
 const bytes=await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
function dependencies(p){
 const refs=new Map(), issues=[], resources={textures:[],assets:[]};
 function ref(kind,id,where,state){
  if(typeof id!=='string'||!id.trim()){issues.push({path:where,code:'invalid reference'});return}
  const key=JSON.stringify([kind,id,state]);let v=refs.get(key);
  if(!v){v={kind,id,state,locations:[]};refs.set(key,v)}
  v.locations.push(where);
 }
 function texture(v,where){
  if(typeof v!=='string'||!v.trim()){issues.push({path:where,code:'invalid texture reference'});return}
  if(/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/i.test(v))ref('image',where,where,'embedded-unverified-image');
  else ref('image',v,where,'unresolved');
 }
 function scan(o,where){
  if(!obj(o)){issues.push({path:where,code:'invalid object'});return}
  if(o.patternId)ref('pattern',o.patternId,where+'.patternId','unresolved');
  if(o.knowledge?.bookId)ref('book',o.knowledge.bookId,where+'.knowledge.bookId','unresolved');
  for(const k of ['textures','facetTextures'])if(o[k]!=null){
   if(!obj(o[k]))issues.push({path:where+'.'+k,code:'invalid texture map'});
   else for(const key of Object.keys(o[k]).sort())texture(o[k][key],where+'.'+k+'.'+key);
  }
 }
 for(const k of ['textures','assets']){
  const seen=new Set();
  for(const [i,v] of p[k].entries()){
   let where=k+'['+i+']';
   if(!obj(v)||typeof v.id!=='string'||!v.id.trim()||seen.has(v.id)){issues.push({path:where,code:'missing or duplicate resource ID'});continue}
   seen.add(v.id);resources[k].push(v.id);
   if(k==='textures'){if(typeof v.src==='string')texture(v.src,where+'.src');else issues.push({path:where+'.src',code:'texture source absent'});}
   if(k==='assets'){if(!Array.isArray(v.objects))issues.push({path:where+'.objects',code:'asset geometry absent'});else v.objects.forEach((o,j)=>scan(o,where+'.objects['+j+']'));}
  }
 }
 p.objects.forEach((o,i)=>scan(o,'objects['+i+']'));
 if(p.portal?.destination)ref('destination',p.portal.destination,'portal.destination','unresolved');
 return {scope:'explicit pattern, book, destination and texture references; global resource inventory',resources,references:[...refs.values()],issues};
}
function compatibility(p){
 const required=new Set(['xodo.world.runtime/1']);
 if(p.worldRules?.edgePolicy!==undefined)required.add('territorial-policy');
 for(const o of p.objects){if(o.rule?.drive!==undefined||o.rule?.loadAware===true)required.add('rated-mechanical-load');if(o.mesh)required.add('mesh');if(o.motionCycle)required.add('motion-cycle');if(o.xodoMachine)required.add('experimental-machine');if(o.xodoWater)required.add('experimental-water');if(o.xodoSand)required.add('experimental-sand');if(o.xodoSurface)required.add('experimental-surface');if(o.xodoMaterial)required.add('experimental-material');if(o.xodoVegetation)required.add('vegetation');if(o.availability)required.add('availability');if(o.economy)required.add('economy');if(o.knowledge)required.add('knowledge');}
 return [...required].sort();
}
function negotiate(required,supported=[]){
 if(!Array.isArray(supported)||!supported.every(x=>typeof x==='string'))fail('Invalid capabilities');
 const s=new Set(supported),missing=required.filter(x=>!s.has(x));return {missing,compatibleForDeclaredCapabilities:missing.length===0,gameCertified:false};
}
function sizeCheck(sections){
 if(!exact(sections,KEYS)||!KEYS.every(k=>typeof sections[k]==='string'))fail('Invalid sections');
 if(KEYS.reduce((n,k)=>n+sections[k].length,0)>MAX)fail('Preview exceeds 64 Mi code units');
}
function engine(hash=platformHash){
 async function digest(s){const h=await hash(s);if(!hashOK(h))fail('Invalid SHA-256 result');return h}
 async function create(project){
  const p=C.preview(project),d=dependencies(p.source);
  const sections={source:JSON.stringify(p.source),runtime:JSON.stringify(p.runtime),resources:JSON.stringify(p.resources),dependencies:JSON.stringify(d),diagnostics:JSON.stringify(p.diagnostics)};
  sizeCheck(sections);
  const manifest={schema:'xodo.studio.integrity/1',algorithm:'SHA-256',encoding:'UTF-8',publishable:false,requiredCapabilities:compatibility(p.source),sections:[]};
  for(const key of KEYS)manifest.sections.push({key,codeUnits:sections[key].length,sha256:await digest(sections[key])});
  return {manifest,manifestSHA256:await digest(JSON.stringify(manifest)),sections};
 }
 async function verify(input,supported=[]){
  // Snapshot before the first await so concurrent caller edits cannot pass unchecked.
  if(!exact(input,['manifest','manifestSHA256','sections'])||!hashOK(input.manifestSHA256))fail('Invalid envelope');
  sizeCheck(input.sections);
  const m=input.manifest;
  if(!exact(m,['schema','algorithm','encoding','publishable','requiredCapabilities','sections'])||m.schema!=='xodo.studio.integrity/1'||m.algorithm!=='SHA-256'||m.encoding!=='UTF-8'||m.publishable!==false||!Array.isArray(m.requiredCapabilities)||!m.requiredCapabilities.every(x=>typeof x==='string')||!Array.isArray(m.sections)||m.sections.length!==KEYS.length)fail('Unsupported manifest');
  for(let i=0;i<KEYS.length;i++){let r=m.sections[i];if(!exact(r,['key','codeUnits','sha256'])||r.key!==KEYS[i]||r.codeUnits!==input.sections[r.key].length||!hashOK(r.sha256))fail('Invalid section metadata')}
  const manifest=copy(m),sections={...input.sections},manifestHash=input.manifestSHA256;
  if(await digest(JSON.stringify(manifest))!==manifestHash)fail('Manifest hash mismatch');
  for(const r of manifest.sections)if(await digest(sections[r.key])!==r.sha256)fail('Section hash mismatch: '+r.key);
  const data=Object.fromEntries(KEYS.map(k=>[k,JSON.parse(sections[k])]));
  const audit=C.audit(data.source);if(audit.errors.length)fail('Invalid native source');
  if(JSON.stringify(data.diagnostics)!==JSON.stringify(audit))fail('Diagnostics mismatch');
  if(JSON.stringify(data.resources)!==JSON.stringify({textures:data.source.textures,assets:data.source.assets}))fail('Resource inventory mismatch');
  if(JSON.stringify(data.dependencies)!==JSON.stringify(dependencies(data.source)))fail('Dependency inventory mismatch');
  if(JSON.stringify(manifest.requiredCapabilities)!==JSON.stringify(compatibility(data.source)))fail('Capability inventory mismatch');
  const runtime=data.runtime;
  if(!obj(runtime)||runtime.schema!=='xodo.world.runtime/1'||!Array.isArray(runtime.entities)||runtime.entities.length!==data.source.objects.length||runtime.entities.some((e,i)=>e?.id!==data.source.objects[i].id))fail('Runtime identity mismatch');
  return {integrity:true,publishable:false,authenticated:false,dependencies:data.dependencies,compatibility:negotiate(manifest.requiredCapabilities,supported)};
 }
 return {create,verify};
}
const api=Object.freeze({engine,dependencies,compatibility,negotiate});
if(cjs)module.exports=api;else root.XodoPackageIntegrity=api;
})(typeof globalThis!=='undefined'?globalThis:this);
