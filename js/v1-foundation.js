/* Studio XODÓ — foundation 1.0.1: native contract and local checkpoint journal. */
(function(root){const api=(function createFoundation(){
  'use strict';
  const types=new Set('box slab wall ramp cylinder stairs cone sphere tri hexprism octprism pentprism starprism trapezoid rounded mesh'.split(' '));
  const fail=(field,msg)=>{throw new Error(field+': '+msg)};
  function validate(p){
    if(!p||typeof p!=='object'||Array.isArray(p))fail('project','objeto esperado');
    if(p.version!==1)fail('version','versão nativa não suportada');
    if(typeof p.name!=='string')fail('name','texto esperado');
    if(!Number.isFinite(p.area)||p.area<2||p.area>1000)fail('area','esperado 2–1000');
    for(const k of ['objects','textures','assets'])if(!Array.isArray(p[k]))fail(k,'lista esperada');
    if(p.objects.length>5000)fail('objects','limite atual: 5000');
    const ids=new Set();
    for(const [i,o] of p.objects.entries()){
      const f='objects['+i+']';
      if(!o||typeof o.id!=='string'||!o.id.trim())fail(f+'.id','identificador ausente');
      if(ids.has(o.id))fail(f+'.id','duplicado: '+o.id);ids.add(o.id);
      if(!types.has(o.type))fail(f+'.type','forma não suportada');
      if(o.type==='mesh'){
        const m=o.mesh;
        if(!m||!Array.isArray(m.v)||!Array.isArray(m.f)||m.v.length>60000||m.f.length>30000||
           !m.v.every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))||
           !m.f.every(face=>Array.isArray(face)&&face.length>=3&&face.length<=100&&face.every(i=>Number.isInteger(i)&&i>=0&&i<m.v.length)))fail(f+'.mesh','malha inválida');
      }
      for(const k of ['x','y','z','w','h','d','rot'])if(!Number.isFinite(o[k])||(['w','h','d'].includes(k)&&o[k]<=0))fail(f+'.'+k,'medida inválida');
      if(typeof o.color!=='string'||!/^#[0-9a-f]{6}$/i.test(o.color))fail(f+'.color','cor inválida');
    }
    return p;
  }
  function encode(p){
    validate(p);
    // Refuse data JSON cannot preserve instead of silently normalizing it.
    const raw=JSON.stringify(p,(_k,v)=>{
      if(typeof v==='number'&&!Number.isFinite(v)||typeof v==='bigint'||typeof v==='function'||typeof v==='symbol'||v===undefined)throw Error('Valor não serializável');
      return v;
    });
    validate(JSON.parse(raw));return raw;
  }
  function digest(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,'0');}
  function journal(storage,namespace='xodo.foundation.v1'){
    const key=(s)=>namespace+'.'+s;
    function readHead(){
      const raw=storage.getItem(key('head'));
      if(raw===null)return {raw,head:null};
      let h;try{h=JSON.parse(raw)}catch{fail('head','registro ilegível; não sobrescrito')}
      const ref=r=>r&&[0,1].includes(r.slot)&&Number.isSafeInteger(r.seq)&&r.seq>0;
      if(!h||!ref(h.active)||!(h.previous===null||ref(h.previous)&&h.previous.slot!==h.active.slot&&h.previous.seq<h.active.seq))fail('head','registro inválido; não sobrescrito');
      return {raw,head:h};
    }
    function readSlot(r){
      if(!r)return null;
      try{
        const e=JSON.parse(storage.getItem(key('slot'+r.slot)));
        if(!e||e.seq!==r.seq||typeof e.raw!=='string'||digest(e.raw)!==e.checksum)return null;
        return {project:validate(JSON.parse(e.raw)),seq:r.seq,raw:e.raw};
      }catch{return null}
    }
    function recover(){
      const {head}=readHead();if(!head)return null;
      const a=readSlot(head.active);if(a)return {...a,fallback:false};
      const b=readSlot(head.previous);if(b)return {...b,fallback:true};
      fail('journal','nenhuma revisão confirmada íntegra');
    }
    function save(p){
      const raw=encode(p), {head,raw:expected}=readHead();
      const old=head?(readSlot(head.active)?head.active:readSlot(head.previous)?head.previous:null):null;
      if(head&&!old)fail('journal','nenhuma revisão íntegra; exporte o projeto manualmente');
      const seq=(head?.active.seq||0)+1;if(!Number.isSafeInteger(seq))fail('revision','limite atingido');
      const next={slot:old?1-old.slot:0,seq};
      const slot=key('slot'+next.slot);
      storage.setItem(slot,JSON.stringify({seq,raw,checksum:digest(raw)}));
      if(!readSlot(next))fail('journal','verificação da gravação falhou');
      if(storage.getItem(key('head'))!==expected)fail('journal','outra gravação detectada; não confirmada');
      storage.setItem(key('head'),JSON.stringify({active:next,previous:old}));
      return seq;
    }
    return {save,recover};
  }
  return Object.freeze({validate,encode,digest,journal});
})();if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoFoundation=api;})(typeof globalThis!=='undefined'?globalThis:this);
