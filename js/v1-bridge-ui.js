/* V1.0.5 — independent curved deck builder. */
(function(){
'use strict';
const A=window.XodoSurfaceContact,host=document.getElementById('territory');if(!host||!A)return;
const make=(tag,txt)=>{let e=document.createElement(tag);if(txt)e.textContent=txt;return e};
const dlg=make('dialog');dlg.style.cssText='width:min(90vw,600px);max-height:85vh;overflow:auto;padding:16px';
const fields=make('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:8px';const values={};
for(let [key,name,def] of [['width','Largura / Width',2],['length','Comprimento / Length',12],['rise','Elevação / Rise',1.2],['end','Cota das pontas / Ends',.3],['thickness','Espessura / Thickness',.18]]){let label=make('label',name+' (u) '),n=make('input');n.type='number';n.step='.01';n.value=def;n.style.width='90px';values[key]=n;label.append(n);fields.append(label)}
const preview=make('canvas');preview.width=480;preview.height=180;preview.style.cssText='width:100%;height:auto';preview.setAttribute('aria-label','Perfil lateral da ponte');
const info=make('p');info.setAttribute('aria-live','polite');
const build=()=>A.bridge(Object.fromEntries(Object.entries(values).map(([k,v])=>[k,Number(v.value)])));
function paint(){try{const o=build(),ctx=preview.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,480,180);ctx.fillStyle='#c5a56b';let n=o.xodoSurface.params.n,pt=(i,k)=>[12+i/n*456,168-o.mesh.v[i*4+k][1]*150];ctx.beginPath();for(let i=0;i<=n;i++){let [x,y]=pt(i,0);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}for(let i=n;i>=0;i--)ctx.lineTo(...pt(i,2));ctx.closePath();ctx.fill();info.textContent='Topo '+o.h.toFixed(2)+' u · '+o.mesh.f.length+' faces · contato experimental.'}catch(e){info.textContent=e.message}}
const btn=(name,fn)=>{let b=make('button',name);b.type='button';b.onclick=()=>{try{fn()}catch(e){info.textContent=e.message}};return b};
for(let e of Object.values(values))e.oninput=paint;
function project(){let o=build();return A.project(o,Math.min(1000,Math.max(o.w,o.d)+2))}
dlg.append(make('h2','Construtor de pontes arqueadas'),make('p','Oficina independente. Tabuleiro curvo com espessura e vão inferior. Não substitui a ponte aprovada. Sem pilares automáticos; ensaio de apoio aproximado.'),fields,preview,info,
btn('Exportar projeto JSON',()=>download(XodoFoundation.encode(project()),'xodo_ponte_arqueada.json')),
btn('Abrir no 3D',()=>{if(P.id==='furniture-workspace')throw Error('Saia do ateliê de móveis.');let p=project(),raw=XodoFoundation.encode(p);if(!validProject(p))throw Error('Projeto incompatível.');if(!confirm('Abrir cenário independente? Exporte o atual se necessário.'))return;let old=P,ou=undo.slice(),or=redo.slice(),os=sel;try{hist();P=JSON.parse(raw);sel=null;sync();$('fit').click();dlg.close();status('Ponte experimental aberta.')}catch(e){P=old;undo=ou;redo=or;sel=os;try{sync()}catch{}throw e}}),
btn('Fechar',()=>dlg.close()));
document.body.append(dlg);host.append(btn('Construtor de pontes',()=>{paint();dlg.showModal()}));
})();
