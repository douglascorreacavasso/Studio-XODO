/* V1.0.14 — symbolic cognition and experiment notebook. */
(function(){
'use strict';
const A=window.XodoCognition,L=window.XodoLearning,host=document.getElementById('territory');if(!A||!L||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(94vw,820px);max-height:90vh;overflow:auto;padding:16px';
let m=A.create(),epoch=0;
const info=mk('p'),summary=mk('pre'),episodes=mk('pre'),rules=mk('pre');info.setAttribute('aria-live','polite');for(let e of [summary,episodes,rules])e.style.whiteSpace='pre-wrap';
const fields=mk('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center';
function field(label,e){let l=mk('label',label+' ');l.style.cssText='display:flex;flex-direction:column';l.append(e);fields.append(l);return e}
const test=mk('select');for(let t of A.catalog())test.add(new Option(t.material+' · '+t.diameter+' u',t.id));field('Experimento',test);
const ratio=mk('input');ratio.type='number';ratio.step='any';ratio.min=.000001;ratio.value=1;field('Razão manual de força',ratio);
const transferMaterial=mk('select');for(let s of ['wood','stone','steel'])transferMaterial.add(new Option(s,s));field('Material da previsão',transferMaterial);
const diameter=mk('input');diameter.type='number';diameter.min=.5;diameter.max=1.5;diameter.step='.05';diameter.value=1;field('Diâmetro da previsão',diameter);
const labels={undetermined:'Indeterminado',provisional:'Provisório',supported:'Sustentado no domínio',contradiction:'Contradição — revisar'};
function render(){
 let h=A.infer(m),p=A.procedures(m),pred=A.transfer(m,transferMaterial.value,+diameter.value);
 summary.textContent=['Estado: '+labels[h.status],'Hipótese: '+(h.exponent===null?'nenhuma':'razão de força = (diâmetro / 0,5) ^ '+h.exponent),'Contextos: '+h.contexts.join(', ')+' · fontes: '+h.sourceKinds.join(', '),'Candidatas: '+h.candidates.map(c=>'expoente '+c.exponent+' ('+c.supports.length+' apoios / '+c.failures.length+' contradições)').join('; '),'Próxima ação: '+(p.experiment?p.experiment.id:p.review?'revisar evidências':'encerrar investigação automática'),'Previsão: '+(pred?pred.ratio.toFixed(4)+' × força de referência · '+(pred.observedContext?'material observado':'material não observado; previsão'):'indisponível')].join('\n');
 episodes.textContent=['Memória longa: '+m.experiments.length+' experimentos · '+m.demonstrations.episodes.length+' demonstrações','Atenção recente: '+m.attention.join(', '),...m.experiments.map(r=>r.id+' · '+r.source+' · razão '+r.ratio.toFixed(5))].join('\n');
 rules.textContent=A.semantic(m).map(r=>r.color+' → '+(r.destination||'desconhecido')+' · índice '+(r.confidence*100).toFixed(1)+'% · '+r.sources.length+' evidências').join('\n')+'\n\n'+p.sorting.map(r=>r.steps.join(' → ')).join('\n');
}
function guard(fn){try{fn();render();info.textContent=''}catch(e){info.textContent=e.message}}
const btn=(name,fn)=>{let b=mk('button',name);b.type='button';b.onclick=()=>guard(fn);return b};
const picked=()=>A.catalog().find(t=>t.id===test.value);
const actions=mk('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
actions.append(btn('Escolher e experimentar',()=>{let t=A.next(m);if(!t)throw Error('Nenhuma experiência automática recomendada.');A.experiment(m,t)}),btn('Investigar até critério (máx. 9)',()=>{for(let i=0;i<9;i++){let t=A.next(m);if(!t)break;A.experiment(m,t)}}),btn('Executar modelo selecionado',()=>A.experiment(m,picked())),btn('Registrar observação manual',()=>A.experiment(m,picked(),'manual',+ratio.value)),btn('Prever novo contexto',()=>{}),btn('Novo estudo',()=>{if(confirm('Reiniciar experiências? Exporte o caderno antes; as demonstrações serão preservadas.')){m=A.create(m.demonstrations);epoch++}}));
const input=mk('input');input.type='file';input.accept='.json,application/json';input.hidden=true;let importKind='study';
input.onchange=async()=>{let f=input.files?.[0];input.value='';if(!f)return;let token=epoch,kind=importKind;try{if(f.size>16000000)throw Error('Arquivo excede 16 MB');let q=JSON.parse(await f.text());if(!dlg.open||token!==epoch)return;if(kind==='demo'){L.validate(q);if(!confirm('Substituir cópia das demonstrações?'))return;m={...m,demonstrations:JSON.parse(JSON.stringify(q))}}else{A.validate(q);if(!confirm('Substituir caderno experimental?'))return;m=q}epoch++;render();info.textContent='Importado: dados locais, não autenticados.'}catch(e){info.textContent=e.message}};
dlg.append(mk('h2','Caderno cognitivo / Cognitive notebook'),mk('p','Memória episódica, regras derivadas e hipóteses explícitas. O estudo compara expoentes 1, 2 e 3 da resistência ao rolamento de esferas. Resultados do modelo de materiais não são medições físicas independentes. Observações manuais são identificadas e podem suspender conclusões.'),fields,actions,summary,mk('h3','Memória episódica'),episodes,mk('h3','Memória semântica e procedimentos'),rules,info,input,btn('Importar demonstrações',()=>{importKind='demo';input.click()}),btn('Importar caderno',()=>{importKind='study';input.click()}),btn('Exportar caderno JSON',()=>download(JSON.stringify(m,null,2),'xodo_caderno_cognitivo.json')),btn('Fechar',()=>dlg.close()));
dlg.addEventListener('close',()=>epoch++);document.body.append(dlg);host.append(btn('Caderno cognitivo',()=>{dlg.showModal();render()}));
})();
