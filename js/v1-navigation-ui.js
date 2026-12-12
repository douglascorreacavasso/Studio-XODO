/* V1.0.16 — native runtime navigation workshop, independent snapshot */
(function(){
'use strict';
const A=window.XodoNavigation,R=window.Xodo30Runtime,host=document.getElementById('territory');if(!A||!R||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(94vw,820px);max-height:90vh;overflow:auto;padding:16px';
const fields=mk('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
function field(name,e){let l=mk('label',name+' ');l.style.cssText='display:flex;flex-direction:column';l.append(e);fields.append(l);return e}
function num(name,v,min,max){let e=mk('input');e.type='number';e.step='.25';e.min=min;e.max=max;e.value=v;e.style.width='100px';return field(name,e)}
const profile=mk('select');for(let p of R.profiles)profile.add(new Option(p.name,p.id));field('Anatomia',profile);profile.value='base';
const spacing=num('Grade (u)',.5,.25,10),radius=num('Raio de descoberta (u)',3,.25,20);
const cv=mk('canvas');cv.width=cv.height=520;cv.style.cssText='display:block;width:min(100%,520px);height:auto;margin:12px auto;border:1px solid #80738c';cv.setAttribute('aria-label','Mapa de pontos conhecidos; clique em ponto para planejar rota');
const ctx=cv.getContext('2d'),info=mk('p'),stats=mk('pre'),target=mk('input');target.type='number';target.step='1';target.min=0;field('ID destino conhecido',target);stats.style.whiteSpace='pre-wrap';info.setAttribute('aria-live','polite');
let s=null,source=null,selected=null;
function render(){if(!s){stats.textContent='Inicie uma cópia de ensaio do cenário atual.';return}let r=A.report(s),scale=500/s.area,point=q=>[260+q.x*scale,260+q.z*scale];if(ctx){ctx.clearRect(0,0,520,520);ctx.fillStyle='#222433';ctx.fillRect(10,10,500,500);for(let id of s.known){let q=s.byId.get(id),[x,z]=point(q);ctx.fillStyle=s.visited.has(id)?'#46a675':'#7086bb';ctx.fillRect(x-2,z-2,4,4)}let route=selected!==null?A.plan(s,selected):s.route;if(route?.length){ctx.strokeStyle='#e9c35f';ctx.lineWidth=2;ctx.beginPath();route.forEach((id,i)=>{let xy=point(s.byId.get(id));i?ctx.lineTo(...xy):ctx.moveTo(...xy)});ctx.stroke()}let [x,z]=point(s.runtime.actor);ctx.fillStyle='#6ce5e9';ctx.beginPath();ctx.arc(x,z,5,0,2*Math.PI);ctx.fill()}
 stats.textContent=['Cenário: '+source+' · '+r.profile,'Conhecidos: '+r.known.length+' · visitados: '+r.visited.length+' · descobertas: '+r.discoveries.length,'Distância: '+r.distance.toFixed(2)+' u · custo energético estimado: '+r.energyEstimate.toFixed(2),'Ticks do simulador: '+r.ticks+' · integridade: '+r.health.toFixed(2),'Posição: '+[r.position.x,r.position.y,r.position.z].map(x=>x.toFixed(2)).join(', '),'Destino: '+(selected===null?'—':selected+' · '+(A.plan(s,selected)?'rota disponível':'sem rota conhecida')),'Estado: '+(r.halt||'pronto')].join('\n')}
function guard(fn){try{fn();render();info.textContent=''}catch(e){info.textContent=e.message}}
const btn=(name,fn)=>{let b=mk('button',name);b.type='button';b.onclick=()=>guard(fn);return b};
function requireScene(){if(!s)throw Error('Inicie o ensaio primeiro.');if(s.halt)throw Error(s.halt)}
function selectId(id){requireScene();if(!Number.isInteger(id)||!s.known.has(id))throw Error('Destino ainda não conhecido.');selected=id;target.value=id}
cv.onclick=e=>guard(()=>{requireScene();let b=cv.getBoundingClientRect(),x=((e.clientX-b.left)/b.width*520-260)*s.area/500,z=((e.clientY-b.top)/b.height*520-260)*s.area/500;let q=[...s.known].map(id=>s.byId.get(id)).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];if(!q||Math.hypot(q.x-x,q.z-z)>s.spacing)throw Error('Escolha ponto conhecido.');selectId(q.id)});
dlg.append(mk('h2','Navegação e memória espacial / Navigation'),mk('p','Cópia independente do projeto atual. Apenas caminhos estáticos, nivelados e amostrados; descoberta por raio, sem oclusão visual. Máximo de 300 peças e orçamento de grade. Não altera o cenário original, nem substitui a exploração V31.'),fields,cv,stats,info,
btn('Iniciar ensaio do cenário atual',()=>{if(P.id==='furniture-workspace')throw Error('Saia do ateliê de móveis.');let p=JSON.parse(JSON.stringify(P)),next=A.create(p,R.profiles.find(x=>x.id===profile.value),+spacing.value,+radius.value);s=next;source=p.name;selected=null;target.value=''}),
btn('Explorar próximo ponto',()=>{requireScene();selected=null;A.explore(s,1)}),btn('Explorar 5 pontos',()=>{requireScene();selected=null;A.explore(s,5)}),
btn('Planejar destino',()=>selectId(Number(target.value))),btn('Percorrer rota',()=>{requireScene();if(selected===null||!A.move(s,selected))throw Error(s.halt||'Sem rota conhecida.')}),btn('Voltar ao início',()=>{requireScene();selected=s.start;target.value=s.start;if(!A.move(s,s.start))throw Error(s.halt||'Sem rota conhecida.')}),btn('Exportar memória espacial',()=>{if(!s)throw Error('Sem ensaio');download(JSON.stringify({...A.report(s),scene:source},null,2),'xodo_navegacao_ensaio.json')}),btn('Fechar',()=>dlg.close()));
document.body.append(dlg);host.append(btn('Navegação e memória espacial',()=>{dlg.showModal();render()}));
})();
