(()=>{'use strict';
const C=globalThis.XodoTrackCore,$=id=>document.getElementById(id),canvas=$('track'),ctx=canvas.getContext('2d');
let rows=[],phases=[0,0],paused=false,last=0;
function row(){return rows.find(r=>r.id===$('body').value)}
function display(t){const dt=last?Math.min(.05,Math.max(0,(t-last)/1000)):0;last=t;let r=row();
if(r&&ctx){let i=+$('side').value,q=r.sets[i].parameters,rollers=r.sets[i].rollers,gauge=Math.abs(r.sets[1].parameters.center[0]-r.sets[0].parameters.center[0]),drive=C.drive(q,+$('speed').value,+$('yaw').value,gauge),vel=[drive.left,drive.right];
if(!paused)phases=phases.map((x,j)=>((x+vel[j]*dt)%r.sets[j].parameters.length+r.sets[j].parameters.length)%r.sets[j].parameters.length);
let d=Math.min(globalThis.devicePixelRatio||1,2),w=Math.max(1,Math.round(canvas.clientWidth*d)),h=Math.max(1,Math.round(canvas.clientHeight*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
ctx.clearRect(0,0,w,h);let s=Math.min(w*.8/(2*(q.straight+q.outerRadius)),h*.65/(2*q.outerRadius)),xy=(y,z)=>[w/2+(z-q.center[2])*s,h/2-(y-q.center[1])*s];
function contour(rad){let first=true;for(let end of [1,-1])for(let k=0;k<=48;k++){let a=(end===1?0:Math.PI)+k*Math.PI/48,p=xy(q.center[1]+rad*Math.cos(a),q.center[2]+end*q.straight+rad*Math.sin(a));if(first){ctx.moveTo(...p);first=false}else ctx.lineTo(...p)}ctx.closePath()}
ctx.beginPath();contour(q.outerRadius);contour(q.innerRadius);ctx.fillStyle='#45566d';ctx.fill('evenodd');ctx.strokeStyle='#9db0ca';ctx.lineWidth=1.5*d;ctx.stroke();
for(let p of rollers){let [x,y]=xy(p.p[1],p.p[2]);ctx.beginPath();ctx.arc(x,y,p.s[0]*s,0,Math.PI*2);ctx.fillStyle=p.n.startsWith('roda')?'#7487a6':'#556b84';ctx.fill();ctx.strokeStyle='#9ed9ed';ctx.stroke();ctx.beginPath();ctx.arc(x,y,p.s[0]*s*.18,0,Math.PI*2);ctx.fillStyle='#20293b';ctx.fill()}
ctx.strokeStyle='#8ff2df';ctx.lineWidth=2*d;for(let k=0;k<48;k++){let b=C.belt(q,phases[i]+k*q.length/48),p=xy(b.point[1],b.point[2]),normal=[b.tangent[2],b.tangent[1]],half=q.thickness*s*.42;ctx.beginPath();ctx.moveTo(p[0]-normal[1]*half,p[1]-normal[0]*half);ctx.lineTo(p[0]+normal[1]*half,p[1]+normal[0]*half);ctx.stroke()}
$('metrics').textContent='Velocidade linear E / D: '+vel.map(v=>v.toFixed(3)).join(' / ')+' u/s · folga radial '+q.clearance.toFixed(4)+' u · largura adicional '+(r.widthIncrease*100).toFixed(1)+'%';
$('status').textContent=(r.status==='CLEAR_SAMPLED_REST_MOUNT_REQUIRED'?'Sem interferência detectada nas amostras de repouso; montagem pendente. ':'Interferências em repouso ainda pendentes. ')+'Pares cinta / roletes: '+r.before.belt+' / '+r.before.rollers+' → '+r.after.belt+' / '+r.after.rollers+'. Deslocamento por lado: '+r.offset.toFixed(2)+' u.';
}requestAnimationFrame(display)}
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Continuar':'Pausar'};$('reset').onclick=()=>{phases=[0,0]};$('body').onchange=()=>{phases=[0,0]};
(async()=>{try{if(!C||!ctx)throw Error('Canvas ou núcleo indisponível');let response=await fetch('fabrica_saida/n5_candidatos/esteiras-posicionamento.json');if(!response.ok)throw Error('Parâmetros indisponíveis');let data=await response.json();rows=data.results;if(!Array.isArray(rows)||!rows.length)throw Error('Sem modelos');for(let r of rows)$('body').add(new Option(r.id,r.id));$('body').disabled=false;requestAnimationFrame(display)}catch(e){$('status').textContent=e.message}})();
})();