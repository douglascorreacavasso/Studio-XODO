/* V1.0.9 — independent vegetation workshop */
(function(){
'use strict';
const A=window.XodoVegetation,host=document.getElementById('territory');if(!A||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(94vw,740px);max-height:90vh;overflow:auto;padding:16px';
const info=mk('p');info.setAttribute('aria-live','polite');const fields=mk('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
const field=(name,e)=>{let l=mk('label',name+' ');l.style.cssText='display:flex;flex-direction:column';l.append(e);fields.append(l);return e};
const num=(name,v)=>{let e=mk('input');e.type='number';e.step='any';e.value=v;e.style.width='100px';return field(name,e)};
const mode=mk('select');for(let [v,l] of [['tree','Árvore individual / Tree'],['forest','Floresta / Forest'],['barrier','Barreira de troncos / Barrier'],['route','Percurso progressivo / Route']])mode.add(new Option(l,v));field('Modelo',mode);
mode.value='forest';
const area=num('Área (u)',24),seed=num('Semente',42),rows=num('Fileiras',4),cols=num('Colunas',4),height=num('Altura tronco (u)',6),diameter=num('Diâmetro (u)',.8),crown=num('Copa (u)',3),count=num('Troncos barreira',12);
const cv=mk('canvas');cv.width=cv.height=480;cv.style.cssText='display:block;width:min(100%,480px);height:auto;margin:12px auto;border:1px solid #80738c';cv.setAttribute('aria-label','Prévia em planta das peças vegetais');
const ctx=cv.getContext('2d'),stats=mk('pre');stats.style.whiteSpace='pre-wrap';
let draft=null;
function build(){let a=+area.value,s=+seed.value;switch(mode.value){case 'tree':return A.single({area:a,seed:s,height:+height.value,diameter:+diameter.value,crown:+crown.value});case 'forest':return A.forest({area:a,seed:s,rows:+rows.value,cols:+cols.value});case 'barrier':return A.barrier({area:a,count:+count.value,height:+height.value});case 'route':return A.route({area:a,seed:s});default:throw Error('Modelo inválido')}}
function draw(){if(!draft||!ctx)return;let scale=440/draft.area;ctx.clearRect(0,0,480,480);ctx.fillStyle='#8d7759';ctx.fillRect(20,20,440,440);for(let o of draft.objects){if(!o.xodoVegetation)continue;let x=240+o.x*scale,z=240+o.z*scale;ctx.fillStyle=o.color;ctx.globalAlpha=o.rule?.solid===false?.48:1;ctx.beginPath();if(['sphere','cylinder','cone'].includes(o.type))ctx.ellipse(x,z,o.w*scale/2,o.d*scale/2,0,0,Math.PI*2);else ctx.rect(x-o.w*scale/2,z-o.d*scale/2,o.w*scale,o.d*scale);ctx.fill()}ctx.globalAlpha=1;
let g=A.groups(draft),lines=[draft.name,g.pieces+' peças · '+g.groups+' grupos · '+g.classes+' classes de forma/cor/solidez (candidatas a agrupamento gráfico)'];if(draft.vegetationStudy.kind==='route')for(let p of A.profiles){let r=A.assess(draft,p);lines.push(p.id+': '+(r.allPossible?'limite analítico favorável':'primeiro limite: '+r.firstBlocked))}stats.textContent=lines.join('\n')}
function refresh(){draft=build();draw();info.textContent='Prévia de planta; percurso estimado, não homologado.'}
function perform(fn){try{fn()}catch(e){info.textContent=e.message}}
const btn=(label,fn)=>{let b=mk('button',label);b.type='button';b.onclick=()=>perform(fn);return b};
mode.onchange=()=>perform(refresh);
dlg.append(mk('h2','Oficina de vegetação / Vegetation workshop'),mk('p','Estudos independentes, com peças individuais. Copas, folhas, raízes e arbustos são decoração sem colisão; troncos sólidos. Sombras utilizam apenas o renderizador existente. O percurso é uma estimativa de capacidade, não prova de travessia.'),fields,cv,stats,info,
btn('Gerar / Atualizar',refresh),btn('Exportar projeto JSON',()=>{refresh();download(XodoFoundation.encode(draft),'xodo_vegetacao.json')}),
btn('Abrir no 3D',()=>{if(P.id==='furniture-workspace')throw Error('Saia do ateliê de móveis.');refresh();let raw=XodoFoundation.encode(draft);if(!validProject(draft))throw Error('Projeto incompatível.');if(!confirm('Abrir estudo independente? Exporte o cenário atual antes, se necessário.'))return;let old=P,ou=undo.slice(),or=redo.slice(),os=sel;try{hist();P=JSON.parse(raw);sel=null;sync();$('fit').click();dlg.close();status('Estudo de vegetação aberto.')}catch(e){P=old;undo=ou;redo=or;sel=os;try{sync()}catch{}throw e}}),
btn('Fechar',()=>dlg.close()));document.body.append(dlg);host.append(btn('Oficina de vegetação',()=>{dlg.showModal();refresh()}));
})();
