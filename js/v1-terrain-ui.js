/* V1.0.4 — independent heightfield workshop. Existing terrain painting remains intact. */
(function(){
'use strict';
const A=window.XodoTerrainLab,host=document.getElementById('territory');
if(!A||!host)return;
let t=A.create(40,32,1),history=[],future=[],stroke=null;
const mk=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e};
const btn=(name,tip,fn)=>{const b=mk('button',name);b.type='button';b.title=tip;b.onclick=()=>{try{fn()}catch(e){tell(e.message)}};return b};
const dlg=mk('dialog');dlg.style.cssText='width:min(94vw,760px);max-height:90vh;overflow:auto;padding:16px';
const msg=mk('p');msg.setAttribute('aria-live','polite');
const tell=s=>{msg.textContent=s};
const controls=mk('div');controls.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:end';
function field(title,el){const l=mk('label',title+' ');l.style.cssText='display:flex;flex-direction:column;min-width:85px';l.append(el);controls.append(l);return el}
function number(title,val,min,max,step){let e=mk('input');e.type='number';e.value=val;e.min=min;e.max=max;e.step=step;e.style.width='95px';return field(title,e)}
function select(title,options){let e=mk('select');for(let [value,label] of options)e.add(new Option(label,value));return field(title,e)}
const area=number('Área / Area (u)',40,2,1000,1),res=select('Grade / Grid',A.RES.map(n=>[String(n),n+' × '+n])),base=number('Base (u)',1,.05,100,.05),height=number('Altura / Height',8,0,100,.1);
res.value='32';
const preset=select('Modelo / Preset',[['dune','Duna no fundo'],['mountain','Montanha'],['basin','Bacia irregular'],['plateau','Platô'],['flat','Plano']]);
const op=select('Pincel / Brush',[['raise','Elevar'],['lower','Rebaixar'],['smooth','Suavizar'],['flatten','Nivelar']]),radius=number('Raio / Radius',5,.01,2000,.1),strength=number('Força / Strength',.5,.01,100,.1),target=number('Cota / Target',1,.05,100,.1);
const color=mk('input');color.type='color';color.value='#c5a56b';field('Cor / Color',color);
const cv=mk('canvas');cv.width=cv.height=512;cv.style.cssText='width:min(100%,512px);height:auto;display:block;touch-action:none;border:1px solid #80738c;margin:10px auto';cv.setAttribute('aria-label','Mapa de alturas; arraste para esculpir. Use os campos de coordenadas para edição por teclado.');
const ctx=cv.getContext('2d'),legend=mk('p'),coords=mk('p');legend.style.fontSize='13px';
const px=number('X (u)',0,-500,500,.1),pz=number('Z (u)',0,-500,500,.1);
function snapshot(){history.push(t);if(history.length>24)history.shift();future=[]}
function updateFields(){area.value=t.area;res.value=String(t.n);px.min=pz.min=-t.area/2;px.max=pz.max=t.area/2;px.value=Math.max(-t.area/2,Math.min(t.area/2,+px.value||0));pz.value=Math.max(-t.area/2,Math.min(t.area/2,+pz.value||0))}
function render(){
 if(!ctx)return;
 let m=A.metrics(t),s=cv.width/t.n,span=Math.max(.001,m.max-m.min),band=span/10;
 ctx.clearRect(0,0,cv.width,cv.height);
 for(let j=0;j<t.n;j++)for(let i=0;i<t.n;i++){
  const k=j*(t.n+1)+i,a=t.heights[k],b=t.heights[k+1],c=t.heights[k+t.n+1],d=t.heights[k+t.n+2],v=(a+b+c+d)/4;
  let q=(v-m.min)/span,h=Math.min(1,Math.max(0,q)),shade=Math.floor(h*10)/10;
  ctx.fillStyle='hsl('+(200-150*shade)+',42%,'+(25+45*shade)+'%)';ctx.fillRect(i*s,j*s,s+.5,s+.5);
  if(m.max>m.min&&Math.floor((Math.min(a,b,c,d)-m.min)/band)!==Math.floor((Math.max(a,b,c,d)-m.min)/band)){ctx.strokeStyle='rgba(255,255,255,.22)';ctx.strokeRect(i*s,j*s,s,s)}
 }
 legend.textContent='Fundo / Back: −Z (topo do mapa). Alturas: '+m.min.toFixed(2)+' a '+m.max.toFixed(2)+' u · inclinação máxima '+m.maxSlope.toFixed(1)+'° · '+m.topTriangles+' triângulos superiores. Faixas de altura ilustrativas.';
}
function dab(x,z){t=A.brush(t,op.value,x,z,+radius.value,+strength.value,+target.value)}
function applyOne(){let next=A.brush(t,op.value,+px.value,+pz.value,+radius.value,+strength.value,+target.value);snapshot();t=next;render();tell('Pincel aplicado / Brush applied')}
function locate(e){const r=cv.getBoundingClientRect();return [Math.max(-.5,Math.min(.5,(e.clientX-r.left)/r.width-.5))*t.area,Math.max(-.5,Math.min(.5,(e.clientY-r.top)/r.height-.5))*t.area]}
cv.onpointerdown=e=>{if(stroke||e.button!==0)return;try{const p=locate(e),next=A.brush(t,op.value,p[0],p[1],+radius.value,+strength.value,+target.value);snapshot();t=next;stroke={id:e.pointerId,p};cv.setPointerCapture(e.pointerId);render()}catch(err){stroke=null;tell(err.message)}};
cv.onpointermove=e=>{try{let p=locate(e);coords.textContent='X '+p[0].toFixed(2)+' · Z '+p[1].toFixed(2)+' · Y '+A.sample(t,...p)?.toFixed(2);if(!stroke||stroke.id!==e.pointerId)return;let dx=p[0]-stroke.p[0],dz=p[1]-stroke.p[1],dist=Math.hypot(dx,dz),step=Math.max(t.area/t.n*.5,+radius.value*.2);if(dist<step)return;let n=Math.min(32,Math.ceil(dist/step));for(let i=1;i<=n;i++)dab(stroke.p[0]+dx*i/n,stroke.p[1]+dz*i/n);stroke.p=p;render()}catch(err){stroke=null;tell(err.message)}};
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>{stroke=null};
const physical=mk('input');physical.type='checkbox';field('Contato experimental / Experimental contact',physical);
function terrainProject(){const p=A.project(t,physical.checked?'Estudo de relevo (contato experimental)':'Estudo de relevo (visual)',color.value);if(physical.checked){if(!window.XodoSurfaceContact)throw Error('Módulo de contato indisponível');p.objects[0]=XodoSurfaceContact.enable(p.objects[0])}return p}
const actions=mk('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
const input=mk('input');input.type='file';input.accept='.json,application/json';input.hidden=true;
input.onchange=async()=>{const f=input.files?.[0];input.value='';if(!f)return;try{if(f.size>2000000)throw Error('Rascunho excede 2 MB');const raw=JSON.parse(await f.text());const next=A.validate(raw);if(!dlg.open)return;snapshot();t={version:1,area:next.area,n:next.n,heights:next.heights.slice()};updateFields();render();tell('Rascunho importado / Draft imported')}catch(e){tell(e.message)}};
actions.append(
 btn('Gerar modelo','Substituir apenas o rascunho; o cenário atual não é alterado.',()=>{let next=A.preset(A.create(+area.value,+res.value,+base.value),preset.value,+height.value,+base.value);snapshot();t=next;updateFields();render();tell('Modelo gerado / Preset created')}),
 btn('Aplicar pincel em X/Z','Alternativa ao arraste para teclado e toque.',applyOne),
 btn('Desfazer','Desfazer no rascunho.',()=>{if(history.length){future.push(t);t=history.pop();updateFields();render()}}),
 btn('Refazer','Refazer no rascunho.',()=>{if(future.length){history.push(t);t=future.pop();updateFields();render()}}),
 btn('Exportar rascunho','Salvar o mapa de alturas editável.',()=>download(JSON.stringify(t),'xodo_relevo.rascunho.json')),
 btn('Importar rascunho','Reabrir um mapa de alturas anteriormente salvo.',()=>input.click()),
 btn('Exportar projeto 3D','Malha independente, contato opcional experimental.',()=>download(XodoFoundation.encode(terrainProject()),'xodo_relevo_projeto.json')),
 btn('Abrir no 3D','Abrir como novo cenário; exporte o atual antes de confirmar.',()=>{
  if(P.id==='furniture-workspace')throw Error('Volte do ateliê de móveis antes de abrir outro cenário.');
  const next=terrainProject(),raw=XodoFoundation.encode(next);
  if(!validProject(next))throw Error('O editor rejeitou o projeto de relevo.');
  if(!confirm('Abrir o rascunho como cenário separado? Exporte o cenário atual antes se necessário. Contato experimental somente no simulador do Studio, se ativado.'))return;
  const old=P,ou=undo.slice(),or=redo.slice(),os=sel;
  try{hist();P=JSON.parse(raw);sel=null;sync();$('fit').click();dlg.close();status(physical.checked?'Relevo aberto com contato experimental.':'Relevo visual aberto.')}catch(e){P=old;undo=ou;redo=or;sel=os;try{sync()}catch{}throw e}
 }),
 btn('Fechar','Fechar a oficina sem mudar o cenário.',()=>dlg.close())
);
dlg.append(mk('h2','Escultor de relevo / Terrain sculptor'),mk('p','Rascunho independente. Eleve, rebaixe, suavize ou nivele o terreno. Exporte o rascunho para reeditá-lo. Por padrão, a malha é visual. Ative contato experimental para ensaiar apoio no simulador do Studio; não equivale a física certificada.'),controls,cv,coords,legend,actions,msg,input);document.body.append(dlg);
const open=btn('Escultor de relevo','Criar montanhas, dunas, bacias e platôs sem substituir o chão existente.',()=>{updateFields();render();dlg.showModal()});host.append(open);
})();
