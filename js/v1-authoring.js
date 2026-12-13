/* V1.0.27 — authoring helpers; no game behavior. */
(function(root){
'use strict';
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const copy=x=>JSON.parse(JSON.stringify(x));
const fail=m=>{throw Error(m)};
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const SCALE={mobilia:1,plataformas:.55,terreno:1.6,veiculos:1.2,corpos:.7,gemas:.7,moedas:.7,minerios:.7,reliquias:.7,pocoes:.7,chaves_baus:.8};
function source(row){return {version:1,id:row[0],name:row[1],category:row[2],family:row[3],price:row[4],rarity:row[5]}}
function catalogAsset(row,spec,nextId=(i)=>row[0]+'_'+i){
 if(!Array.isArray(row)||!Array.isArray(spec)||!spec.length)fail('Item sem geometria');
 const meta=source(row),k=SCALE[row[2]]||1;
 return {id:'v34asset_'+row[0],name:row[1],category:'Fábrica',catalogSource:{...meta},objects:spec.map((p,i)=>({id:nextId(i),type:p[0],name:p[9],x:p[1]*k,y:p[2]*k,z:p[3]*k,w:p[4]*k,h:p[5]*k,d:p[6]*k,color:p[7],rot:p[8],textures:{},mass:1,friction:.5,durability:100,body:'static',catalogSource:{...meta,part:i}}))};
}
function filter(F,{query='',category='',rarity='',sort='original'}={}){
 const words=norm(query).trim().split(/\s+/).filter(Boolean);
 const out=F.itens.filter(r=>(!category||category===r[2])&&(!rarity||rarity===r[5])&&words.every(w=>norm([r[0],r[1],r[2],r[3],r[5],F.cats[r[2]]?.nome].join(' ')).includes(w)));
 if(sort==='name')out.sort((a,b)=>norm(a[1]).localeCompare(norm(b[1]))||a[0].localeCompare(b[0]));
 if(sort==='priceAsc'||sort==='priceDesc')out.sort((a,b)=>(sort==='priceAsc'?1:-1)*(a[4]-b[4])||a[0].localeCompare(b[0]));
 return out;
}
const fields=new Set(['name','color','mass','friction','durability','castShadow','rule','availability','economy','knowledge']);
const sections=new Set(['rule','availability','economy','knowledge']);
function validateData(x,depth=0){
 if(depth>24)fail('Estrutura muito profunda');
 if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return;
 if(Array.isArray(x)){x.forEach(v=>validateData(v,depth+1));return}
 if(!object(x))fail('Valor JSON inválido');
 for(const [k,v] of Object.entries(x)){if(['__proto__','constructor','prototype'].includes(k))fail('Chave reservada: '+k);validateData(v,depth+1)}
}
function validatePatch(p){
 if(!object(p)||!Object.keys(p).length)fail('Nenhuma alteração informada');
 validateData(p);
 if(JSON.stringify(p).length>100000)fail('Alteração excede limite');
 for(const [k,v] of Object.entries(p)){
  if(!fields.has(k))fail('Campo não editável neste painel: '+k);
  if(sections.has(k)){if(!object(v))fail(k+': objeto JSON esperado');continue}
  if(k==='name'&&(typeof v!=='string'||!v.trim()||v.length>200))fail('Nome inválido');
  if(k==='color'&&(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v)))fail('Cor inválida');
  if(['mass','friction','durability'].includes(k)&&(!Number.isFinite(v)||v<0||v>(k==='friction'?2:1e12)))fail(k+': valor inválido');
  if(k==='castShadow'&&typeof v!=='boolean')fail('Sombra: booleano esperado');
 }
 if(own(p.rule||{},'action')&&typeof p.rule.action!=='string')fail('Ação: texto esperado');
 if(own(p.rule||{},'solid')&&typeof p.rule.solid!=='boolean')fail('Solidez: booleano esperado');
 if(own(p.availability||{},'minLevel')&&(!Number.isSafeInteger(p.availability.minLevel)||p.availability.minLevel<0))fail('Nível inválido');
 if(own(p.availability||{},'capability')&&typeof p.availability.capability!=='string')fail('Capacidade: texto esperado');
 if(own(p.economy||{},'coins')&&(!Number.isSafeInteger(p.economy.coins)||p.economy.coins<0))fail('Moedas inválidas');
 return p;
}
function merge(a,b){const out=object(a)?copy(a):{};for(const [k,v] of Object.entries(b))out[k]=object(v)?merge(out[k],v):copy(v);return out}
function plan(objects,ids,patch,replaceSections=false){
 validatePatch(patch);if(!Array.isArray(objects)||!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)fail('Seleção inválida');
 const wanted=new Set(ids),targets=objects.filter(o=>wanted.has(o.id));
 if(targets.length!==ids.length||targets.some(o=>o.terrainBase))fail('Seleção ausente ou terreno protegido');
 if(own(patch,'mass')&&targets.some(o=>o.xodoMaterial))fail('Massa calculada pelo material: use laboratório de materiais');
 if(own(patch,'friction')&&targets.some(o=>o.xodoMaterial))fail('Atrito calculado pelo material: use laboratório de materiais');
 const next=objects.map(o=>{
  if(!wanted.has(o.id))return o;
  const n={...o};
  for(const [k,v] of Object.entries(patch))n[k]=sections.has(k)&&!replaceSections?merge(o[k],v):copy(v);
  return n;
 });
 return {objects:next,changed:targets.length};
}
const api=Object.freeze({catalogAsset,filter,plan,validatePatch});
if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoAuthoring=api;
})(typeof globalThis!=='undefined'?globalThis:this);
