/* V1.0.28 — numeric construction panel, no simulation dependency. */
(function(){
'use strict';
const A=window.XodoConstruction,host=document.getElementById('object');if(!A||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const panel=mk('details');panel.style.cssText='margin:8px 0;padding:10px;border:1px solid #69547e;border-radius:10px';
panel.append(mk('summary','Construção precisa · alinhar, distribuir, medir'),mk('p','Selecione peças ou um grupo. As operações mantêm forma, regras e materiais. Colisões novas ou limites inválidos bloqueiam toda a alteração.'));
const info=mk('pre');info.style.whiteSpace='pre-wrap';info.setAttribute('aria-live','polite');
function selectField(label,options){let l=mk('label',label+' '),s=mk('select');for(let [v,t] of options)s.add(new Option(t,v));l.append(s);panel.append(l);return s}
function number(label,value){let l=mk('label',label+' '),e=mk('input');e.type='number';e.step='any';e.value=value;l.append(e);panel.append(l);return e}
const scope=selectField('Escopo',[['selection','Seleção atual'],['group','Grupo da peça ativa']]),ax=selectField('Eixo',[['x','X · largura'],['y','Y · altura'],['z','Z · profundidade']]),op=selectField('Operação',[['align','Alinhar'],['distribute','Distribuir espaços iguais'],['translate','Deslocar'],['snap','Encaixar na grade']]),anchor=selectField('Referência da caixa',[['min','Face mínima'],['center','Centro'],['max','Face máxima']]),ref=selectField('Alinhar a',[['selection','Limite/centro da seleção'],['active','Peça ativa'],['coordinate','Coordenada absoluta']]),value=number('Coordenada, deslocamento ou intervalo',0),grid=number('Passo da grade',.25);
const custom=mk('input');custom.type='checkbox';const label=mk('label',' Usar intervalo fixo na distribuição');label.prepend(custom);panel.append(label,info);
function ids(){const a=selected(),all=window.XodoContext16?.selection()||[];let r=scope.value==='group'?(a?.groupId?P.objects.filter(o=>o.groupId===a.groupId).map(o=>o.id):[]):all.length?all.slice():a?[a.id]:[];if(a&&r.includes(a.id))r=[a.id,...r.filter(i=>i!==a.id)];return r}
function command(){const q={type:op.value,axis:ax.value,anchor:anchor.value,reference:ref.value};if(op.value==='translate'||op.value==='align'&&ref.value==='coordinate'||op.value==='distribute'&&custom.checked){if(value.value.trim()==='')throw Error('Informe um valor');if(op.value==='distribute')q.gap=Number(value.value);else q.value=Number(value.value)}if(op.value==='snap')q.grid=Number(grid.value);return q}
const fmt=a=>a.map(v=>v.toFixed(3)).join(' × ');
function result(r){return r.changed+' peças com deslocamento · '+r.checks+' verificações de colisão\nAntes: '+fmt(r.before.size)+' u\nDepois: '+fmt(r.after.size)+' u\nMínimo: '+fmt(r.after.min)+'\nMáximo: '+fmt(r.after.max)}
function button(t,fn){let b=mk('button',t);b.type='button';b.onclick=()=>{try{fn()}catch(e){info.textContent=e.message}};return b}
function calculate(){return A.plan(P,ids(),command(),{overlap:(a,b)=>overlap(a,b)})}
panel.append(button('Medir seleção',()=>{let m=A.measure(A.selection(P,ids(),false));info.textContent=m.count+' peças · dimensões '+fmt(m.size)+' u\nMínimo '+fmt(m.min)+'\nMáximo '+fmt(m.max)+'\nCentro '+fmt(m.center)}),button('Verificar operação',()=>{info.textContent=result(calculate())+'\nNenhuma alteração aplicada.'}),button('Aplicar operação',()=>{let r=calculate();if(!r.changed){info.textContent='Nada a alterar.';return}if(!confirm(result(r)+'\nAplicar? Use Desfazer para reverter.'))return;window.XodoFoundation.validate({...P,objects:r.objects});mutate(()=>{P.objects=r.objects});info.textContent=result(r);status('Construção precisa aplicada.')}));host.prepend(panel);
})();
