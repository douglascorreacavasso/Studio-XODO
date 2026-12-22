'use strict';
(async()=>{
 const $=id=>document.getElementById(id),text=(el,s)=>{el.textContent=s;},info=$('status');
 try{
  const get=async path=>{const r=await fetch(path);if(!r.ok)throw Error('Dados indisponíveis: '+path);return r.json();};
  const catalog=(await get('catalogo.json')).filter(r=>r.kind==='world'),metadata=new Map(catalog.map(r=>[r.id,r]));
  let model=null;try{model=await get('mundos-readiness-model.json');}catch{}
  for(const e of catalog)$('worlds').add(new Option(e.name+' · '+e.category,e.id));
  for(const id of ['v23world3','m0_3','m1_1']){
   const option=[...$('worlds').options].find(o=>o.value===id);if(option)option.selected=true;
  }
  $('run').onclick=async()=>{
   const ids=[...$('worlds').selectedOptions].map(e=>e.value),level=Number($('level').value);
   if(ids.length<1||ids.length>6||!Number.isInteger(level)||level<0||level>999){text(info,'Escolha 1–6 mundos e um nível válido.');return;}
   const profile=$('profile').value;
   $('run').disabled=true;$('results').replaceChildren();text(info,'Simulando entradas…');
   try{
    const list=[];
    for(const id of ids){
     if(!/^[a-z0-9_-]{1,64}$/i.test(id))throw Error('Mundo inválido');
     const w=await get('mundos/'+encodeURIComponent(id)+'.json');
     const prior=(!$('use-memory').checked||level!==16||model?.trainingWorlds?.includes(id))?null:model;
     list.push({...XodoWorldReadiness.recommend(w,profile,level,prior),title:metadata.get(id).name});
    }
    list.sort((a,b)=>Number(Boolean(b.result))-Number(Boolean(a.result))||
       (b.result?.altura??0)-(a.result?.altura??0)||a.tested-b.tested);
    for(const r of list){
     const li=document.createElement('li');
     const detail=r.result?('trecho local confirmado; distância '+r.result.distancia.toFixed(2)+' u; subida observada '+r.result.altura.toFixed(2)+' u; '+r.tested+' sondas.'):r.reason;
     text(li,r.title+': '+detail);$('results').append(li);
    }
    text(info,list.filter(r=>r.result).length+'/'+list.length+' mundos com ao menos um trecho local confirmado.');
   }catch(e){text(info,e.message);}finally{$('run').disabled=false;}
  };
  text(info,'Perfis de teste são aproximações do editor, não desbloqueios do jogo.');
 }catch(e){text(info,e.message);$('run').disabled=true;}
})();
