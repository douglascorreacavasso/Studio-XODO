/* V1.0.12 — virtual robotics bench, no real actuator control. */
(function(){
'use strict';
const A=window.XodoRobot,M=window.XodoMechanics,host=document.getElementById('territory');if(!A||!M||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(94vw,780px);max-height:90vh;overflow:auto;padding:16px';
const fields=mk('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
function field(name,e){let l=mk('label',name+' ');l.style.cssText='display:flex;flex-direction:column';l.append(e);fields.append(l);return e}
function num(name,v){let e=mk('input');e.type='number';e.step='any';e.value=v;e.style.width='100px';return field(name,e)}
const profile=mk('select');for(let id of Object.keys(A.profiles))profile.add(new Option(id,id));profile.value='avancado';field('Anatomia',profile);
const density=num('Densidade',2.6),size=num('Lado cubo (u)',.25),friction=num('Atrito garra',.45),ticks=num('Ciclos por transferência',30),stock=num('Estoque',120);
const cv=mk('canvas');cv.width=720;cv.height=300;cv.style.cssText='width:100%;height:auto;border:1px solid #80738c';cv.setAttribute('aria-label','Projeção isométrica esquemática dos braços virtuais');
const ctx=cv.getContext('2d'),stats=mk('pre'),info=mk('p');stats.style.whiteSpace='pre-wrap';info.setAttribute('aria-live','polite');
let s=A.create(),cmd={power:true,run:false},timer=null;
function stop(){if(timer!==null){clearInterval(timer);timer=null}}
function draw(){
 if(ctx){ctx.clearRect(0,0,720,300);let p=A.profiles[s.config.profile];for(let i=0;i<2;i++){
 let origin=[65+i*350,175],a=s.arms[i],q=a?a.plan.poses[Math.min(32,Math.floor(a.progress/s.config.ticks*32))]:A.pose(p,[1,0,0]);
 let proj=([x,y,z])=>[origin[0]+65*x+32*z,origin[1]-65*y+18*z];
 ctx.strokeStyle='#777';ctx.strokeRect(origin[0]-10,origin[1]+18,260,35);ctx.fillStyle='#777';ctx.fillText('Linha '+(i+1),origin[0],origin[1]+70);
 if(q){let elbow=[p.a*Math.cos(q.shoulder)*Math.cos(q.yaw),p.a*Math.sin(q.shoulder),p.a*Math.cos(q.shoulder)*Math.sin(q.yaw)],end=proj(q.tip);
 ctx.strokeStyle='#48a9bd';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(...origin);ctx.lineTo(...proj(elbow));ctx.lineTo(...end);ctx.stroke();ctx.lineWidth=1;
 if(a){ctx.fillStyle=M.palette[a.color];ctx.fillRect(end[0]-7,end[1]-7,14,14)}}
 for(let [j,color] of M.colors.entries()){let q=proj([1.1,.05,(j-1)*.6]);ctx.fillStyle=M.palette[color];ctx.fillRect(q[0]-7,q[1]+9,14,9)}
 }}
 let c=s.controller,m=c.machine;
 stats.textContent=['Anatomia: '+s.config.profile+' · motor: '+(!m.paused?'LIGADO':'DESLIGADO')+' · emergência: '+c.emergency,'Transferidas: '+s.completed.length+' · estoque: '+m.stock+' · bloqueadas: '+s.blocked.length,'Auditoria: '+(A.audit(s)?'OK':'FALHA'),...M.colors.map(color=>{let q=A.plan(s.config,color);return color+': '+(q.ok?'trajeto amostrado válido · massa '+q.mass.toFixed(3)+' · torque '+q.maxTorque.toFixed(3):q.reason)}),...s.arms.map((a,i)=>'Braço '+(i+1)+': '+(a?a.id+' · '+a.progress+'/'+s.config.ticks:'aguardando'))].join('\n');
}
function guard(fn){try{fn();draw();info.textContent=''}catch(e){stop();info.textContent=e.message}}
const btn=(name,fn)=>{let b=mk('button',name);b.type='button';b.onclick=()=>guard(fn);return b};
function scan(extra={}){A.scan(s,{...cmd,...extra})}
function start(){if(s.controller.emergency||s.fault||s.controller.fault)throw Error('Rearme ou reinicie a bancada.');cmd={power:true,run:true};scan({start:true});scan()}
function steps(n){for(let i=0;i<n;i++)scan()}
dlg.append(mk('h2','Robótica e manipulação / Robotics'),mk('p','Cinemática 3D analítica com projeção esquemática. Limites de juntas, abertura, atrito e torque da carga; não simula colisões do braço, dinâmica ou sensores físicos. Transferência lógica usa a mesma fila e o controlador existentes. Parâmetros experimentais.'),fields,cv,stats,info,
btn('Aplicar e reiniciar',()=>{stop();if(!confirm('Reiniciar ensaio?'))return;s=A.create({profile:profile.value,density:+density.value,size:+size.value,friction:+friction.value,ticks:+ticks.value},M.defaults({stock:+stock.value}));cmd={power:true,run:false}}),
btn('Partida',start),btn('Avançar 1 s lógico',()=>{stop();steps(60)}),btn('Executar',()=>{if(!s.controller.armed)throw Error('Dê partida.');stop();timer=setInterval(()=>guard(()=>{steps(6);if(s.fault||s.controller.fault||s.controller.emergency||(!s.controller.machine.stock&&!s.controller.machine.lanes.flat().length))stop()}),100)}),
btn('Parar',()=>{stop();cmd.run=false;scan()}),btn('EMERGÊNCIA',()=>{stop();cmd.run=false;scan({emergency:true})}),btn('Rearmar',()=>{stop();cmd.run=false;scan({reset:true})}),
btn('Exportar ensaio JSON',()=>download(JSON.stringify(s,null,2),'xodo_robotica_ensaio.json')),
btn('Fechar',()=>{stop();cmd.run=false;scan();dlg.close()}));
dlg.addEventListener('close',()=>{stop();cmd.run=false;scan()});document.body.append(dlg);host.append(btn('Oficina de robótica',()=>{dlg.showModal();draw()}));
})();
