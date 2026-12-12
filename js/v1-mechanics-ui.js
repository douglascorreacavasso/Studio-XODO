/* V1.0.10 — engineering workshop, explicit manual/automatic logical runs. */
(function(){
'use strict';
const A=window.XodoMechanics,host=document.getElementById('territory');if(!A||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(94vw,820px);max-height:90vh;overflow:auto;padding:16px';
const fields=mk('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
function field(name,e){let l=mk('label',name+' ');l.style.cssText='display:flex;flex-direction:column';l.append(e);fields.append(l);return e}
function num(name,v){let e=mk('input');e.type='number';e.step='any';e.value=v;e.style.width='95px';return field(name,e)}
const length=num('Comprimento (u)',8),speed=num('Velocidade (u/s)',2),stock=num('Estoque',120),seed=num('Semente',42),capacity=num('Capacidade por linha',3),spacing=num('Espaçamento',.6);
const rpm=num('Motor (RPM)',120),driver=num('Dentes / diâmetro motor',20),driven=num('Dentes / diâmetro movido',40),kind=mk('select');for(let [k,l] of [['gear','Engrenagens'],['belt','Correia aberta'],['crossed','Correia cruzada'],['shaft','Eixo']])kind.add(new Option(l,k));field('Transmissão',kind);
const armA=num('Braço A',2),armB=num('Braço B',1),tx=num('Alvo X',2),ty=num('Alvo Y',1);
const cv=mk('canvas');cv.width=700;cv.height=280;cv.style.cssText='display:block;width:100%;height:auto;border:1px solid #787388';cv.setAttribute('aria-label','Duas filas de transporte e sensores de chegada');
const ctx=cv.getContext('2d'),stats=mk('pre'),info=mk('p'),calc=mk('pre');stats.style.whiteSpace=calc.style.whiteSpace='pre-wrap';info.setAttribute('aria-live','polite');
let s=A.create(),timer=null;
const conf=()=>A.defaults({length:+length.value,speed:+speed.value,stock:+stock.value,seed:+seed.value,capacity:+capacity.value,spacing:+spacing.value});
function stop(){if(timer!==null){clearInterval(timer);timer=null}}
function paint(){if(ctx){ctx.clearRect(0,0,700,280);for(let i=0;i<2;i++){let y=70+i*130;ctx.fillStyle='#555b65';ctx.fillRect(25,y-20,510,40);ctx.fillStyle='#f4cd52';ctx.fillRect(530,y-30,5,60);for(let o of s.lanes[i]){let x=25+o.position/s.config.length*510;ctx.fillStyle=A.palette[o.color];ctx.fillRect(x-10,y-10,20,20)}A.colors.forEach((color,j)=>{ctx.fillStyle=A.palette[color];ctx.fillRect(560+j*43,y-16,34,32)});ctx.fillStyle='#888';ctx.font='14px sans-serif';ctx.fillText('Linha '+(i+1),25,y-35)}}let lines=['Tempo lógico: '+(s.tick/60).toFixed(2)+' s · estoque: '+s.stock+' · liquidadas: '+s.finished.length,'Coletores corretos: '+JSON.stringify(s.counts),'Auditoria de estoque/espaçamento: '+(A.audit(s)?'OK':'FALHA')];for(let i=0;i<2;i++){let hit=A.sensor(s,i);lines.push('Linha '+(i+1)+': '+s.lanes[i].length+' peças · '+(hit?'sensor '+hit.id+' / '+hit.color:'aguardando'))}stats.textContent=lines.join('\n')}
function perform(fn){try{fn();paint();info.textContent=''}catch(e){stop();info.textContent=e.message}}
const btn=(name,fn)=>{let b=mk('button',name);b.type='button';b.onclick=()=>perform(fn);return b};
function classify(lane,dest){let h=A.sensor(s,lane);if(!h||!A.choose(s,lane,h.id,dest))throw Error('Sem peça disponível no sensor ou decisão já registrada.');A.step(s)}
const actions=mk('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
actions.append(btn('Reiniciar bancada',()=>{stop();s=A.create(conf())}),btn('Avançar 1 s',()=>{stop();for(let i=0;i<60;i++)A.step(s)}),btn('Automático 10 s lógicos',()=>{stop();for(let i=0;i<600;i++)A.automatic(s)}),btn('Executar automático',()=>{stop();s.paused=false;timer=setInterval(()=>perform(()=>{for(let i=0;i<6;i++)A.automatic(s);if(s.stock===0&&!s.lanes.flat().length)stop()}),100)}),btn('Pausar',stop));
for(let lane=0;lane<2;lane++){let row=mk('div');row.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:6px 0';row.append(mk('strong','Linha '+(lane+1)),btn('Alimentar',()=>{stop();if(!A.feed(s,lane))throw Error('Entrada bloqueada ou sem estoque.')}));for(let [d,l] of [['red','Vermelho'],['green','Verde'],['blue','Azul'],['reject','Rejeitar']])row.append(btn(l,()=>{stop();classify(lane,d)}));actions.append(row)}
function calculate(){let values=A.transmission(+rpm.value,[{kind:kind.value,driver:+driver.value,driven:+driven.value}]),a=A.arm(+armA.value,+armB.value,+tx.value,+ty.value);calc.textContent='RPM de saída: '+values.at(-1).toFixed(3)+'\n'+(a?'Ângulos (graus): '+(a.shoulder*180/Math.PI).toFixed(2)+' / '+(a.elbow*180/Math.PI).toFixed(2)+' · ponta '+a.tip.map(v=>v.toFixed(3)).join(', '):'Alvo fora do alcance ou singularidade.')}
function project(){return A.scene(s.config)}
dlg.append(mk('h2','Oficina de engenharia mecânica / Mechanical workshop'),mk('p','Duas esteiras lógicas, três coletores por linha, sensor de chegada e classificação independente. Automático usa a cor conhecida pelo modelo, não aprendizado. O projeto 3D exporta a montagem estática; as filas e o braço são bancadas separadas.'),fields,btn('Calcular transmissão e braço',calculate),calc,cv,stats,info,actions,
btn('Exportar resultado JSON',()=>download(JSON.stringify(s,null,2),'xodo_engenharia_ensaio.json')),
btn('Exportar projeto 3D',()=>download(XodoFoundation.encode(project()),'xodo_engenharia_projeto.json')),
btn('Abrir no 3D',()=>{stop();if(P.id==='furniture-workspace')throw Error('Saia do ateliê de móveis.');let p=project(),raw=XodoFoundation.encode(p);if(!validProject(p))throw Error('Projeto incompatível.');if(!confirm('Abrir estudo independente? Exporte o cenário atual antes, se necessário.'))return;let old=P,ou=undo.slice(),or=redo.slice(),os=sel;try{hist();P=JSON.parse(raw);sel=null;sync();$('fit').click();dlg.close();status('Estudo mecânico aberto.')}catch(e){P=old;undo=ou;redo=or;sel=os;try{sync()}catch{}throw e}}),
btn('Fechar',()=>{stop();dlg.close()}));
dlg.addEventListener('close',stop);document.body.append(dlg);host.append(btn('Oficina de engenharia mecânica',()=>{dlg.showModal();paint();calculate()}));
})();
