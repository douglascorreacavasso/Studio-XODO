/* V1.0.11 — virtual circuit editor and controller for the existing logical conveyors. */
(function(){
'use strict';
const A=window.XodoControl,M=window.XodoMechanics,host=document.getElementById('territory');if(!A||!M||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(95vw,900px);max-height:90vh;overflow:auto;padding:16px';
let draft=A.preset(),s=A.create(draft),timer=null,cmd={power:true,run:false},dirty=false;
const info=mk('p'),stats=mk('pre'),wires=mk('div'),table=mk('table');info.setAttribute('aria-live','polite');stats.style.whiteSpace='pre-wrap';wires.style.overflowX='auto';
const fields=mk('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
function number(name,v){let l=mk('label',name+' '),e=mk('input');e.type='number';e.step='any';e.value=v;e.style.width='90px';l.append(e);fields.append(l);return e}
const stock=number('Estoque',120),length=number('Comprimento',8),speed=number('Velocidade',2);
function stop(){if(timer!==null){clearInterval(timer);timer=null}}
function paint(){let m=s.machine;stats.textContent=['Estado: '+(s.fault?'FALHA: '+s.fault:s.emergency?'EMERGÊNCIA RETIDA':s.armed?'ARMADO':'DESARMADO'),'Motor efetivo: '+(!m.paused?'LIGADO':'DESLIGADO')+' · alimentação: '+cmd.power+' · comando marcha: '+cmd.run,'Varreduras: '+s.scans+' · ticks da máquina: '+m.tick+' · estoque: '+m.stock+' · classificados: '+m.finished.length,'Coletores: '+JSON.stringify(m.counts),'Sensores: '+[0,1].map(i=>M.sensor(m,i)?.id||'livre').join(' / '),'Auditoria: '+(M.audit(m)?'OK':'FALHA'),dirty?'Edições não aplicadas ao circuito em execução.':''].join('\n');for(let e of table.querySelectorAll('[data-signal]')){let id=e.dataset.signal;e.textContent=dirty?'—':s.values[id]===true?'1':s.values[id]===false?'0':'—'}}
function guard(fn){try{fn();paint();info.textContent=''}catch(e){stop();info.textContent=e.message}}
const btn=(t,fn)=>{let b=mk('button',t);b.type='button';b.onclick=()=>guard(fn);return b};
function edit(){stop();cmd.run=false;A.scan(s,cmd);dirty=true;paint()}
const arity={input:0,constant:0,not:1,and:2,or:2,xor:2,relay:1,timer:1,counter:2};
function render(){
 table.replaceChildren();let h=mk('tr');for(let t of ['ID','Componente','Entrada A','Entrada B','Limite/valor','Sinal','Ação'])h.append(mk('th',t));table.append(h);
 for(let n of draft.nodes){let row=mk('tr');
 const cell=e=>{let td=mk('td');td.append(e);row.append(td)};
 const id=mk('input');id.value=n.id;id.style.width='95px';id.setAttribute('aria-label','ID '+n.id);id.onchange=()=>{edit();let old=n.id;n.id=id.value;for(let q of draft.nodes)q.in=q.in.map(x=>x===old?n.id:x);render()};cell(id);
 const type=mk('select');for(let t of Object.keys(arity))type.add(new Option(t,t));type.value=n.type;type.onchange=()=>{edit();n.type=type.value;n.in=Array.from({length:arity[n.type]},(_,i)=>n.in[i]||'');if(n.type==='timer'||n.type==='counter')n.limit=3;if(n.type==='constant')n.value=false;render()};cell(type);
 for(let i=0;i<2;i++){let select=mk('select');select.add(new Option('—',''));for(let q of draft.nodes)select.add(new Option(q.id,q.id));select.value=n.in[i]||'';select.disabled=i>=arity[n.type];select.setAttribute('aria-label',n.id+' entrada '+(i+1));select.onchange=()=>{edit();n.in[i]=select.value};cell(select)}
 let val=mk('input');val.style.width='70px';if(n.type==='constant'){val.type='checkbox';val.checked=n.value===true;val.onchange=()=>{edit();n.value=val.checked}}else{val.type='number';val.value=n.limit||3;val.min=1;val.max=36000;val.disabled=!['timer','counter'].includes(n.type);val.onchange=()=>{edit();n.limit=+val.value}}cell(val);
 let sig=mk('span','—');sig.dataset.signal=n.id;cell(sig);cell(btn('Remover',()=>{edit();draft.nodes=draft.nodes.filter(q=>q!==n);render()}));table.append(row);
 }paint();
}
function start(){if(dirty)throw Error('Aplique o circuito antes.');if(s.emergency||s.fault)throw Error('Rearme a bancada antes de iniciar.');cmd.power=true;cmd.run=true;A.scan(s,{...cmd,start:true});A.scan(s,cmd)}
function steps(n){if(dirty)throw Error('Aplique o circuito antes.');for(let i=0;i<n;i++)A.scan(s,cmd)}
function apply(){stop();let next=A.create(draft,M.defaults({stock:+stock.value,length:+length.value,speed:+speed.value}));s=next;cmd={power:true,run:false};dirty=false;render()}
const input=mk('input');input.type='file';input.accept='.json,application/json';input.hidden=true;
input.onchange=async()=>{let f=input.files?.[0];input.value='';if(!f)return;try{if(f.size>1000000)throw Error('Circuito muito grande');let next=JSON.parse(await f.text());A.compile(next);if(!dlg.open)return;edit();draft=next;render();info.textContent='Circuito importado; aplique para testar.'}catch(e){info.textContent=e.message}};
wires.append(table);
const actions=mk('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
actions.append(btn('Adicionar componente',()=>{if(draft.nodes.length>=128)throw Error('Limite de nós');edit();let i=1;while(draft.nodes.some(n=>n.id==='node'+i))i++;draft.nodes.push({id:'node'+i,type:'constant',in:[],value:false});render()}),btn('Restaurar modelo',()=>{edit();draft=A.preset();render()}),btn('Validar circuito',()=>{A.compile(draft)}),btn('Aplicar e reiniciar bancada',()=>{if(confirm('Reiniciar a bancada com este circuito?'))apply()}),btn('Exportar circuito',()=>{A.compile(draft);download(JSON.stringify(draft,null,2),'xodo_circuito.json')}),btn('Importar circuito',()=>input.click()));
const operations=mk('div');operations.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
operations.append(btn('Partida',start),btn('Parar',()=>{stop();cmd.run=false;A.scan(s,cmd)}),btn('Cortar energia',()=>{stop();cmd.power=false;A.scan(s,cmd)}),btn('Restaurar energia',()=>{cmd.power=true;cmd.run=false;A.scan(s,cmd)}),btn('EMERGÊNCIA',()=>{stop();cmd.run=false;A.scan(s,{...cmd,emergency:true})}),btn('Rearmar',()=>{stop();cmd.run=false;A.scan(s,{...cmd,reset:true})}),btn('Avançar 1 s lógico',()=>{stop();steps(60)}),btn('Executar',()=>{if(dirty||!s.armed)throw Error('Aplique e dê partida.');stop();timer=setInterval(()=>guard(()=>{steps(6);if(s.fault||s.emergency||(!s.machine.stock&&!s.machine.lanes.flat().length))stop()}),100)}),btn('Pausar relógio',stop),btn('Exportar ensaio',()=>download(JSON.stringify({graph:s.graph,scans:s.scans,machine:s.machine,emergency:s.emergency,fault:s.fault},null,2),'xodo_automacao_ensaio.json')));
dlg.append(mk('h2','Circuitos e automação / Virtual control'),mk('p','Circuitos digitais virtuais, não engenharia de segurança de equipamentos reais. Entradas ligadas às duas esteiras lógicas da bancada mecânica. Configure as conexões na tabela; ciclos não são permitidos. Temporizadores contam varreduras de 1/60 s lógico; contadores contam bordas. A parada e a partida são intertravadas fora do grafo.'),fields,actions,wires,operations,stats,info,input,btn('Fechar',()=>{stop();cmd.run=false;A.scan(s,cmd);dlg.close()}));
dlg.addEventListener('close',()=>{stop();cmd.run=false;A.scan(s,cmd)});document.body.append(dlg);host.append(btn('Circuitos e automação',()=>{dlg.showModal();render()}));
})();
