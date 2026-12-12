/* V1.0.15 — bounded autonomy workshop */
(function(){
'use strict';
const A=window.XodoAutonomy,C=window.XodoCognition,L=window.XodoLearning,host=document.getElementById('territory');if(!A||!C||!L||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(94vw,800px);max-height:90vh;overflow:auto;padding:16px';
const fields=mk('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
function field(name,e){let l=mk('label',name+' ');l.style.cssText='display:flex;flex-direction:column';l.append(e);fields.append(l);return e}
function num(name,v){let e=mk('input');e.type='number';e.step='1';e.value=v;e.style.width='90px';return field(name,e)}
const profile=mk('select');for(let id of ['ovo','base','pernas','avancado'])profile.add(new Option(id,id));profile.value='avancado';field('Anatomia',profile);
const energy=num('Energia',85),hunger=num('Fome',15),health=num('Integridade',100),food=num('Alimentos',20),medicine=num('Recuperações',3),stock=num('Estoque',120);
let knowledge=C.create(),s=A.create(),timer=null,epoch=0;
const info=mk('p'),stats=mk('pre'),history=mk('pre');stats.style.whiteSpace=history.style.whiteSpace='pre-wrap';info.setAttribute('aria-live','polite');
const cv=mk('canvas');cv.width=700;cv.height=220;cv.style.cssText='width:100%;height:auto;border:1px solid #80738c';cv.setAttribute('aria-label','Mapa abstrato de atividades e risco');
const ctx=cv.getContext('2d'),pos={home:[100,110],kitchen:[100,40],lab:[300,110],work:[300,40],trail:[500,110],cliff:[620,180]},labels={home:'Casa',kitchen:'Cozinha',lab:'Laboratório',work:'Trabalho',trail:'Trilha',cliff:'Risco'};
function stop(){if(timer!==null){clearInterval(timer);timer=null}A.pause(s)}
function render(){
 if(ctx){ctx.clearRect(0,0,700,220);ctx.strokeStyle='#888';for(let [k,ns] of Object.entries(A.places))for(let n of ns){ctx.beginPath();ctx.moveTo(...pos[k]);ctx.lineTo(...pos[n]);ctx.stroke()}for(let [k,p] of Object.entries(pos)){ctx.fillStyle=k===s.location?'#40b7be':A.risk[k]?'#a74747':s.visited.includes(k)?'#558657':'#777';ctx.fillRect(p[0]-48,p[1]-13,96,26);ctx.fillStyle='white';ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillText(labels[k],p[0],p[1]+4)}}
 let next=A.decision(s);
 stats.textContent=['Estado: '+(s.halt?'Encerrado: '+s.halt:s.paused?'Pausado':'Ativo'),'Energia '+s.energy+' / 100 · fome '+s.hunger+' / 100 · integridade '+s.health+' / 100','Alimentos '+s.food+' · recuperações '+s.medicine+' · créditos virtuais '+s.work.coins,'Local '+labels[s.location]+' · próximo: '+next.kind+' ('+next.reason+')','Ações '+s.tick+' · experiências '+s.cognition.experiments.length+' · trilha explorada '+s.explored.includes('trail'),'Auditoria '+(A.audit(s)?'OK':'FALHA')].join('\n');
 history.textContent=s.history.slice(-12).map(e=>e.tick+' · '+e.action+' · '+e.reason+' · E '+e.after.energy+' / F '+e.after.hunger+' / I '+e.after.health).join('\n');
}
function guard(fn){try{fn();render();info.textContent=''}catch(e){stop();info.textContent=e.message}}
const btn=(name,fn)=>{let b=mk('button',name);b.type='button';b.onclick=()=>guard(fn);return b};
function reset(){let id='auto_'+Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('_');let n=A.create({id,cognition:knowledge,profile:profile.value,energy:+energy.value,hunger:+hunger.value,health:+health.value,food:+food.value,medicine:+medicine.value,stock:+stock.value});stop();s=n;epoch++}
function advance(n){A.resume(s);for(let i=0;i<n&&!s.halt;i++)A.step(s);stop()}
const input=mk('input');input.type='file';input.accept='.json,application/json';input.hidden=true;let kind='cognition';
input.onchange=async()=>{let f=input.files?.[0];input.value='';if(!f)return;let e=epoch,k=kind;try{if(f.size>16000000)throw Error('Arquivo excede 16 MB');let q=JSON.parse(await f.text()),v=k==='demo'?C.create(L.validate(q)):C.validate(q);if(!dlg.open||e!==epoch)return;stop();knowledge=JSON.parse(JSON.stringify(v));info.textContent='Memória carregada para a próxima sessão. Aplique e reinicie para usá-la.'}catch(err){info.textContent=err.message}};
dlg.append(mk('h2','Autonomia e necessidades / Autonomy lab'),mk('p','Mapa abstrato de seis locais, prioridades corporais e tarefas limitadas. Trabalho usa a fila e a memória existentes; estudo usa o caderno cognitivo. Créditos, alimentos e tempos são experimentais. Não movimenta o personagem no mundo 3D.'),fields,cv,stats,info,history,input,
btn('Aplicar e reiniciar',()=>{if(confirm('Iniciar nova sessão? Exporte o ensaio atual antes, se necessário.'))reset()}),
btn('Importar demonstrações',()=>{kind='demo';input.click()}),btn('Importar caderno',()=>{kind='cognition';input.click()}),
btn('Avançar uma ação',()=>advance(1)),btn('Avançar 20 ações',()=>advance(20)),btn('Executar',()=>{stop();A.resume(s);if(!s.halt)timer=setInterval(()=>guard(()=>{A.step(s);if(s.halt)stop()}),150)}),btn('Pausar',stop),
btn('Exportar caderno atualizado',()=>download(JSON.stringify(s.cognition,null,2),'xodo_caderno_autonomia.json')),btn('Exportar ensaio',()=>download(JSON.stringify(s,null,2),'xodo_autonomia_ensaio.json')),btn('Fechar',()=>{stop();dlg.close()}));
dlg.addEventListener('close',()=>{epoch++;stop()});document.body.append(dlg);host.append(btn('Autonomia e necessidades',()=>{dlg.showModal();render()}));
})();
