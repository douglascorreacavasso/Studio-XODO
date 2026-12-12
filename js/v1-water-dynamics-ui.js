/* V1.0.8 — reproducible sphere flotation preview, separate from world simulation. */
(function(){
'use strict';
const B=window.XodoFloatBench,host=document.getElementById('territory');if(!B||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(92vw,640px);max-height:90vh;overflow:auto;padding:16px';
const fields=mk('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:8px';const v={};
for(let [k,l,d] of [['radius','Raio (u)',.5],['density','Densidade esfera',.5],['fluidDensity','Densidade fluido',1],['depth','Profundidade (u)',3],['drag','Amortecimento (1/s)',5],['seconds','Duração (s)',20]]){let label=mk('label',l+' '),e=mk('input');e.type='number';e.step='any';e.value=d;e.style.width='95px';label.append(e);fields.append(label);v[k]=e}
const cv=mk('canvas');cv.width=560;cv.height=230;cv.style.cssText='width:100%;height:auto';cv.setAttribute('aria-label','Gráfico de altura da esfera durante o ensaio');
const note=mk('p');note.setAttribute('aria-live','polite');let result=null;
function run(){result=null;let c=Object.fromEntries(Object.entries(v).map(([k,e])=>[k,Number(e.value)]));try{let r=B.run(c,c.seconds),ctx=cv.getContext('2d');result={config:c,...r};if(ctx){ctx.clearRect(0,0,560,230);let max=Math.max(c.depth+c.radius,...r.samples.map(s=>s.y)),Y=y=>208-y/max*186;ctx.fillStyle='#408db544';ctx.fillRect(32,Y(c.depth),516,208-Y(c.depth));ctx.strokeStyle='#408db5';ctx.beginPath();ctx.moveTo(32,Y(c.depth));ctx.lineTo(548,Y(c.depth));ctx.stroke();ctx.strokeStyle='#d69a47';ctx.lineWidth=2;ctx.beginPath();r.samples.forEach((s,i)=>{let x=32+516*s.t/r.samples.at(-1).t;i?ctx.lineTo(x,Y(s.y)):ctx.moveTo(x,Y(s.y))});ctx.stroke()}note.textContent='Altura final do centro: '+r.final.y.toFixed(4)+' u; velocidade: '+r.final.v.toFixed(4)+' u/s; fração submersa: '+(B.fraction(c,r.final.y)*100).toFixed(2)+'%. Azul = nível da água; dourado = trajetória.'}catch(e){note.textContent=e.message}}
const btn=(n,fn)=>{let b=mk('button',n);b.type='button';b.onclick=fn;return b};
dlg.append(mk('h2','Bancada de flutuação / Buoyancy bench'),mk('p','Esfera única, fluido imóvel, fundo rígido, empuxo ideal e amortecimento. Passo de 1/120 s; não altera o mundo nem move objetos no simulador principal.'),fields,cv,note,btn('Executar ensaio',run),btn('Exportar trajetória JSON',()=>{if(result)download(JSON.stringify(result),'xodo_flutuacao.json');else note.textContent='Execute o ensaio primeiro.'}),btn('Fechar',()=>dlg.close()));document.body.append(dlg);host.append(btn('Bancada de flutuação',()=>{run();dlg.showModal()}));
})();
