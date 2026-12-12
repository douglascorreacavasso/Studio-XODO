/* V1.0.13 — learning laboratory; no persistent game wallet. */
(function(){
'use strict';
const A=window.XodoLearning,M=window.XodoMechanics,R=window.XodoRobot,host=document.getElementById('territory');if(!A||!M||!R||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(94vw,780px);max-height:90vh;overflow:auto;padding:16px';
const controls=mk('div');controls.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
function field(name,e){let l=mk('label',name+' ');l.style.cssText='display:flex;flex-direction:column';l.append(e);controls.append(l);return e}
function select(name,entries){let e=mk('select');for(let [v,l] of entries)e.add(new Option(l,v));return field(name,e)}
const mode=select('Modo',[['teach','Ensinar — linha 2'],['work','Trabalho — linha 1'],['coop','Cooperação — duas linhas']]),profile=select('Anatomia',Object.keys(R.profiles).map(x=>[x,x]));profile.value='avancado';
const stock=mk('input');stock.type='number';stock.min=0;stock.max=5000;stock.value=60;field('Estoque',stock);
const cv=mk('canvas');cv.width=720;cv.height=250;cv.style.cssText='width:100%;height:auto;border:1px solid #80738c';cv.setAttribute('aria-label','Duas esteiras e posição das peças');
const ctx=cv.getContext('2d'),stats=mk('pre'),info=mk('p'),history=mk('pre');stats.style.whiteSpace=history.style.whiteSpace='pre-wrap';info.setAttribute('aria-live','polite');
const names={red:'Vermelho',green:'Verde',blue:'Azul'},newId=()=>{let a=new Uint32Array(4);crypto.getRandomValues(a);return 'learn_'+Array.from(a,v=>v.toString(16).padStart(8,'0')).join('')};
let s=A.create({id:newId(),machine:M.defaults({stock:60})}),cmd={power:true,run:false},timer=null,epoch=0;
function stop(){if(timer!==null){clearInterval(timer);timer=null}}
function scan(extra={}){A.scan(s,{...cmd,...extra})}
function disarm(){stop();cmd.run=false;scan()}
function render(){
 let m=s.controller.machine,h=M.sensor(m,1);
 if(ctx){ctx.clearRect(0,0,720,250);for(let i=0;i<2;i++){let y=65+120*i;ctx.fillStyle='#555b65';ctx.fillRect(30,y-16,500,32);ctx.fillStyle='#f4cd52';ctx.fillRect(525,y-25,5,50);for(let o of m.lanes[i]){let x=30+500*o.position/m.config.length;ctx.fillStyle=M.palette[o.color];ctx.fillRect(x-9,y-9,18,18)}for(let [j,c] of M.colors.entries()){ctx.fillStyle=M.palette[c];ctx.fillRect(560+j*45,y-15,34,30)}ctx.fillStyle='#888';ctx.font='14px sans-serif';ctx.fillText('Linha '+(i+1)+' · '+(i===0?'XODÓ':'Humano'),30,y-28)}}
 stats.textContent=['Modo ativo: '+s.mode+' · anatomia: '+s.robot.profile,'Motor: '+(!m.paused?'LIGADO':'DESLIGADO')+' · emergência: '+s.controller.emergency,'Estoque: '+m.stock+' · concluídas: '+s.events.length+' · episódios: '+s.knowledge.episodes.length,'Créditos virtuais do XODÓ nesta sessão: '+s.coins+' · pares: '+s.pairs.length+' · sem par: '+s.waiting.map(x=>x.length).join('/'),'Sensor humano: '+(h?names[h.color]+' / '+h.id:'livre')+(s.manual?' · escolha registrada':''),'Auditoria: '+(A.audit(s)?'OK':'FALHA'),...M.colors.map(c=>{let p=A.predict(s.knowledge,c);return names[c]+': '+(p.destination?names[p.destination]:'não sabe')+' · '+p.support+'/'+p.attempts+' · índice '+(p.confidence*100).toFixed(1)+'%'})].join('\n');
 history.textContent=s.events.slice(-8).map(e=>e.actor+' · '+names[e.observation]+' → '+names[e.destination]+' · '+(e.correct?'correto':'erro')).join('\n');
}
function guard(fn){try{fn();render();info.textContent=''}catch(e){stop();info.textContent=e.message}}
const btn=(name,fn)=>{let b=mk('button',name);b.type='button';b.onclick=()=>guard(fn);return b};
function next(knowledge=s.knowledge){let v=A.create({id:newId(),mode:mode.value,knowledge,machine:M.defaults({stock:+stock.value}),robot:{profile:profile.value}});disarm();s=v;cmd={power:true,run:false};epoch++}
function start(){if(s.controller.emergency||s.controller.fault)throw Error('Rearme antes de iniciar.');cmd={power:true,run:true};scan({start:true});scan()}
function steps(n){for(let i=0;i<n;i++)scan()}
const input=mk('input');input.type='file';input.accept='.json,application/json';input.hidden=true;
input.onchange=async()=>{let f=input.files?.[0];input.value='';if(!f)return;let token=epoch;try{if(f.size>16000000)throw Error('Memória excede 16 MB');let knowledge=A.validate(JSON.parse(await f.text()));if(!dlg.open||token!==epoch)return;if(!confirm('Importar memória e iniciar nova sessão? Exporte a memória atual antes, se necessário.'))return;next(knowledge);render();info.textContent='Memória importada como dado local não autenticado.'}catch(e){info.textContent=e.message}};
const actions=mk('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
actions.append(btn('Nova sessão, preservar memória',()=>{if(confirm('Encerrar a sessão atual e reiniciar filas e créditos virtuais, preservando a memória?'))next()}),btn('Partida',start),btn('Avançar 1 s lógico',()=>{stop();steps(60)}),btn('Executar',()=>{if(!s.controller.armed)throw Error('Dê partida.');stop();timer=setInterval(()=>guard(()=>{steps(6);if(s.controller.fault||s.controller.emergency||!s.controller.machine.stock&&!s.controller.machine.lanes.flat().length)stop()}),100)}),btn('Parar',disarm),btn('EMERGÊNCIA',()=>{stop();cmd.run=false;scan({emergency:true})}),btn('Rearmar',()=>{stop();cmd.run=false;scan({reset:true})}));
const choices=mk('div');choices.style.cssText='display:flex;flex-wrap:wrap;gap:6px';choices.append(mk('strong','Demonstrar destino:'));
for(let c of M.colors)choices.append(btn(names[c],()=>{let h=M.sensor(s.controller.machine,1);if(!h||!A.demonstrate(s,h.id,c))throw Error('Sem peça disponível, motor parado ou escolha pendente.');steps(3)}));
dlg.append(mk('h2','Aprender e cooperar / Learn and cooperate'),mk('p','Ensine com os coletores da linha 2. Na linha 1, o XODÓ decide somente a partir de exemplos confirmados e capacidade de manipulação estimada. A cor é um rótulo do sensor lógico, não visão computacional. Créditos são experimentais e não pertencem à carteira do jogo.'),controls,cv,actions,choices,stats,history,info,input,
btn('Exportar memória JSON',()=>download(JSON.stringify(s.knowledge,null,2),'xodo_memoria_demonstracoes.json')),btn('Importar memória',()=>input.click()),btn('Exportar ensaio',()=>download(JSON.stringify(s,null,2),'xodo_cooperacao_ensaio.json')),btn('Fechar',()=>{disarm();dlg.close()}));
dlg.addEventListener('close',()=>{epoch++;disarm()});document.body.append(dlg);host.append(btn('Aprender e cooperar',()=>{dlg.showModal();render()}));
})();
