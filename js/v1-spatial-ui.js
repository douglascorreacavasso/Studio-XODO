/* V1.0.3 — group/member browser, using the editor's existing selection tools. */
(function(){
'use strict';
const anchor=document.getElementById('moveGroup'),A=window.XodoSpatial,C=window.XodoContext16;
if(!anchor||!A||!C?.selectIds)return;
const mk=(tag,t)=>{let n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n};
const btn=(label,tip,fn)=>{let b=mk('button',label);b.type='button';b.title=tip;b.onclick=fn;return b};
const dlg=mk('dialog');dlg.style.cssText='width:min(90vw,620px);max-height:85vh;overflow:auto;padding:16px';
const search=mk('input'),groups=mk('select'),members=mk('select'),info=mk('p');
search.type='search';search.placeholder='Pesquisar grupos / Search groups';search.setAttribute('aria-label','Pesquisar grupos');
groups.setAttribute('aria-label','Grupo');members.setAttribute('aria-label','Peça individual');info.setAttribute('aria-live','polite');
const current=()=>A.groups(P.objects.filter(o=>!window.Xodo32Selection?.isTerrain(o)));
let scene=null;
function checkScene(){if(P!==scene){dlg.close();status('Cenário alterado; reabra o navegador de grupos.');return false}return true}
function ids(){if(groups.selectedIndex<0)return [];let g=current().groups.find(g=>String(g.id)===groups.value);return groups.value===''?current().loose:g?.ids||[]}
function showMembers(){let all=new Set(ids());members.replaceChildren();for(const o of P.objects)if(all.has(o.id))members.add(new Option((o.name||o.type)+' · '+o.id,o.id));info.textContent=all.size+' peças / objects'}
function update(){const previous=groups.value, q=search.value.toLocaleLowerCase(), data=current();groups.replaceChildren();if(!q||'sem grupo ungrouped'.includes(q))groups.add(new Option('Sem grupo / Ungrouped ('+data.loose.length+')',''));for(const g of data.groups)if((String(g.name)+' '+g.id).toLocaleLowerCase().includes(q))groups.add(new Option(g.name+' ('+g.ids.length+') · '+g.id,String(g.id)));if([...groups.options].some(o=>o.value===previous))groups.value=previous;showMembers()}
groups.onchange=showMembers;search.oninput=update;
function select(all){if(!checkScene())return;const available=ids();const wanted=all?available:available.includes(members.value)?[members.value]:[];if(!wanted.length){info.textContent='Nenhuma peça disponível / No objects';return}const n=C.selectIds(wanted);dlg.close();status(n+' peça(s) selecionada(s)')}
dlg.append(mk('h2','Grupos e peças / Groups and objects'),search,groups,members,info,
btn('Selecionar grupo','Selecionar todos os membros editáveis / Select editable group members',()=>select(true)),
btn('Selecionar peça','Selecionar somente a peça / Select one object',()=>select(false)),
btn('Atualizar','Recarregar lista / Refresh list',()=>{if(checkScene())update()}),btn('Fechar','Fechar sem editar / Close',()=>dlg.close()));
document.body.append(dlg);
anchor.after(btn('Navegar grupos','Localizar grupos e peças por identidade / Browse groups and individual objects',()=>{scene=P;search.value='';update();dlg.showModal()}));
})();
