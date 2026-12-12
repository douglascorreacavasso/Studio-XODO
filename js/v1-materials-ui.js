/* V1.0.6 — material workshop, opt-in assignment only. */
(function(){
'use strict';
const A=window.XodoMaterials,host=document.getElementById('object');if(!A||!host)return;
const mk=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(94vw,700px);max-height:90vh;overflow:auto;padding:16px';
const info=mk('p'),output=mk('pre');info.setAttribute('aria-live','polite');output.style.whiteSpace='pre-wrap';
const fields=mk('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:10px';
const field=(name,e)=>{let l=mk('label',name+' ');l.style.cssText='display:flex;flex-direction:column';l.append(e);fields.append(l);return e};
const select=(name,entries)=>{let e=mk('select');for(let [v,l] of entries)e.add(new Option(l,v));return field(name,e)};
const number=(name,v)=>{let e=mk('input');e.type='number';e.step='any';e.value=v;e.style.width='105px';return field(name,e)};
const preset=select('Material / Preset',[['foam','Espuma'],['wood','Madeira'],['stone','Pedra'],['steel','Aço'],['glass','Vidro'],['luminous','Luminoso']]);
const values={};for(let [k,l] of [['density','Densidade'],['staticFriction','Atrito estático'],['rolling','Resistência ao rolamento'],['restitution','Restituição'],['opacity','Opacidade'],['emission','Emissão'],['reflectivity','Reflexividade']])values[k]=number(l,A.presets.foam[k]);
const size=number('Diâmetro da esfera (u)',1),slope=number('Inclinação (°)',0),fluid=number('Densidade do fluido',1),j=number('Impulso',1),area=number('Área de contato',.1);
let scene=null,objectId=null;
function getMaterial(){return A.validate({version:1,...Object.fromEntries(Object.entries(values).map(([k,v])=>[k,Number(v.value)]))})}
function fill(m){for(let k of Object.keys(values))values[k].value=m[k]}
function selectedNow(){return P===scene?P.objects.find(o=>o.id===objectId):null}
function calc(){try{const m=getMaterial(),o=selectedNow()||{type:'sphere',w:+size.value,h:+size.value,d:+size.value},q=A.apply(o,m),p=A.properties(q),f=A.resistance(q,+slope.value);
let lines=['Objeto: '+(o.name||'Esfera de bancada'),'Volume: '+p.volume.toFixed(4)+' u³','Massa: '+p.mass.toFixed(4)+' unidades de massa','Peso: '+p.weight.toFixed(4)+' unidades de força','Resistência no plano inclinado: '+f.toFixed(4),'Δ velocidade por impulso: '+A.impulse(q,+j.value).toFixed(4),'Pressão média estática (estimada): '+A.pressure(p.weight,+area.value).toFixed(4)];
for(let [id,force] of Object.entries(A.forces))lines.push(id+': '+(f<=force?'força suficiente':'força insuficiente'));
if(o.type==='sphere'&&Math.abs(o.w-o.h)<1e-8&&Math.abs(o.w-o.d)<1e-8){let b=A.sphereFloat(q,+fluid.value);lines.push('Flutuação ideal: '+b.state+' · fração submersa '+(b.fraction*100).toFixed(1)+'% · profundidade '+b.depth.toFixed(4)+' u')}
output.textContent=lines.join('\n');info.textContent='Cálculos de referência; não é simulação dinâmica de fluidos ou rolamento.'}catch(e){output.textContent='';info.textContent=e.message}}
preset.onchange=()=>{fill(A.presets[preset.value]);calc()};for(let e of Object.values(values).concat([size,slope,fluid,j,area]))e.oninput=calc;
const push=mk('input');push.type='checkbox';field('Ativar regra de empurrar (opcional)',push);
const btn=(label,fn)=>{let b=mk('button',label);b.type='button';b.onclick=()=>{try{fn()}catch(e){info.textContent=e.message}};return b};
dlg.append(mk('h2','Laboratório de materiais / Materials lab'),mk('p','Unidades experimentais do jogo (não SI calibrado). Emissão, opacidade, reflexividade e restituição são metadados; não ativam novos efeitos de renderização ou colisão nesta versão.'),fields,output,info,
btn('Calcular',calc),btn('Aplicar à peça selecionada',()=>{
 let o=selectedNow();if(!o)throw Error('Selecione uma peça editável e reabra a oficina.');if(window.Xodo32Selection?.isTerrain(o))throw Error('Terreno protegido.');
 const q=A.apply(o,getMaterial());if(push.checked){if(o.xodoSurface)throw Error('Superfícies experimentais não podem ser empurradas.');if(o.rule?.action&&o.rule.action!=='push')throw Error('A peça tem outra regra; altere-a no editor antes.');q.rule={...o.rule,action:'push'}}
 if(!confirm('Aplicar propriedades físicas à peça '+o.name+'?'))return;
 mutate(()=>Object.assign(o,q));calc();status('Material experimental aplicado.');
}),btn('Exportar material JSON',()=>download(JSON.stringify(getMaterial(),null,2),'xodo_material.json')),btn('Fechar',()=>dlg.close()));
document.body.append(dlg);host.prepend(btn('Laboratório de materiais',()=>{scene=P;objectId=selected()?.id??null;let o=selectedNow();push.checked=false;if(o?.xodoMaterial)fill(o.xodoMaterial);else fill(A.presets[preset.value]);calc();dlg.showModal()}));
})();
