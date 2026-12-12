/* Opt-in manual checkpoint controls. Existing save/open handlers remain untouched. */
(function(){
'use strict';
const anchor=document.getElementById('open');if(!anchor||!window.XodoFoundation)return;
const make=(label,tip,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.title=tip;b.onclick=()=>{try{fn()}catch(e){status('Checkpoint: '+e.message)}};return b;};
const journal=()=>XodoFoundation.journal(window.localStorage);
const save=make('Salvar checkpoint','Guardar uma revisão local de recuperação; não substitui a exportação JSON.',()=>{
  if(!validProject(P))throw Error('Projeto incompatível com o editor');
  if(!confirm('Salvar o cenário atual no espaço local de checkpoint?'))return;
  status('Checkpoint local confirmado · revisão '+journal().save(P));
});
const recover=make('Recuperar checkpoint','Restaurar revisão local após confirmação, preservando o histórico de desfazer.',()=>{
  const r=journal().recover();if(!r){status('Nenhum checkpoint local confirmado');return;}
  if(!validProject(r.project))throw Error('Revisão incompatível com o editor');
  if(!confirm('Recuperar '+r.project.name+' (revisão '+r.seq+(r.fallback?', anterior íntegra':'')+')? Exporte o cenário atual antes se necessário.'))return;
  const old=JSON.stringify(P), oldUndo=undo.slice(),oldRedo=redo.slice(),oldSel=sel;
  try{hist();restore(r.raw)}catch(e){P=JSON.parse(old);undo=oldUndo;redo=oldRedo;sel=oldSel;try{sync()}catch{}throw e;}
  status('Checkpoint recuperado · revisão '+r.seq);
});
anchor.after(save,recover);
})();
