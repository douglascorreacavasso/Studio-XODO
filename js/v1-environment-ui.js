/* V1.0.7 independent water/sand workshop */
(function(){
'use strict';
const A=window.XodoEnvironment,T=window.XodoTerrainLab,host=document.getElementById('territory');if(!A||!T||!host)return;
const mk=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const dlg=mk('dialog');dlg.style.cssText='width:min(94vw,740px);max-height:90vh;overflow:auto;padding:16px';
const info=mk('p');info.setAttribute('aria-live','polite');const fields=mk('div');fields.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
const field=(name,e)=>{let l=mk('label',name+' ');l.style.cssText='display:flex;flex-direction:column';l.append(e);fields.append(l);return e};
const num=(name,v)=>{let e=mk('input');e.type='number';e.step='any';e.value=v;e.style.width='100px';return field(name,e)};
const mode=mk('select');mode.add(new Option('Água / Water','water'));mode.add(new Option('Lago irregular / Irregular lake','lake'));mode.add(new Option('Areia / Sand','sand'));field('Bancada',mode);
const width=num('Largura / Área (u)',20),length=num('Comprimento (u)',12),depth=num('Profundidade água (u)',1),drag=num('Arrasto (0–1)',.6),density=num('Densidade fluido',1),cx=num('Corrente X',0),cz=num('Corrente Z',.5),sd=num('Areia inicial (u)',.2),cap=num('Limite camada (u)',.5),radius=num('Raio pegada',1),indent=num('Profundidade pegada',.05),angle=num('Ângulo relaxamento',35),x=num('X pegada',0),z=num('Z pegada',0);
const irregularity=num('Irregularidade (0–0,45)',.22),seed=num('Semente / Seed',42);
let sand=A.sand(),history=[],future=[];
const canvas=mk('canvas');canvas.width=canvas.height=384;canvas.style.cssText='display:block;width:min(100%,384px);height:auto;margin:12px auto;touch-action:none;border:1px solid #80738c';canvas.setAttribute('aria-label','Mapa da camada superficial de areia. Clique para imprimir pegadas ou use X/Z.');
const context=canvas.getContext('2d'),stat=mk('p'),note=mk('p','Água: volume retangular ou lago de margem irregular com corrente e arrasto no simulador, sobre piso de ensaio independente. Areia: camada separada em grade; pegadas conservam volume, exportação visual sem deformação em tempo real.');
const isWater=()=>mode.value!=='sand';
const water=()=>{let q={width:+width.value,length:+length.value,depth:+depth.value,density:+density.value,drag:+drag.value,currentX:+cx.value,currentZ:+cz.value};return mode.value==='lake'?A.lake({...q,irregularity:+irregularity.value,seed:+seed.value}):A.water(q)};
function refresh(){if(!context)return;context.clearRect(0,0,384,384);
if(isWater()){let o=water(),scale=340/Math.max(o.w,o.d),w=o.w*scale,h=o.d*scale;context.fillStyle='#408db5';if(o.xodoWater.shore){context.beginPath();o.xodoWater.shore.ring.forEach(([x,z],i)=>i?context.lineTo(192+x*w,192+z*h):context.moveTo(192+x*w,192+z*h));context.closePath();context.fill()}else context.fillRect(192-w/2,192-h/2,w,h);context.strokeStyle='white';context.lineWidth=3;context.beginPath();context.moveTo(192,192);context.lineTo(192+o.xodoWater.currentX*25,192+o.xodoWater.currentZ*25);context.stroke();stat.textContent='Volume: '+A.waterVolume(o).toFixed(3)+' u³ · corrente local X/Z';return}
let d=384/sand.n;for(let j=0;j<sand.n;j++)for(let i=0;i<sand.n;i++){let q=sand.depths[j*sand.n+i]/sand.cap;context.fillStyle='hsl(39,45%,'+(22+q*55)+'%)';context.fillRect(i*d,j*d,d+.5,d+.5)}stat.textContent='Volume da camada: '+A.volume(sand).toFixed(6)+' u³ · '+sand.n+' × '+sand.n+' células';}
function change(next){history.push(sand);if(history.length>24)history.shift();future=[];sand=next;refresh()}
function stamp(a,b){if(mode.value!=='sand')throw Error('Selecione Areia.');change(A.footprint(sand,a,b,+radius.value,+indent.value))}
function perform(fn){try{fn();info.textContent=''}catch(e){info.textContent=e.message}}
canvas.onpointerdown=e=>perform(()=>{if(mode.value!=='sand')return;let r=canvas.getBoundingClientRect();stamp(((e.clientX-r.left)/r.width-.5)*sand.area,((e.clientY-r.top)/r.height-.5)*sand.area)});
const btn=(label,fn)=>{let b=mk('button',label);b.type='button';b.onclick=()=>perform(fn);return b};
function project(){return A.project(isWater()?water():A.sandMesh(sand,T))}
mode.onchange=()=>perform(refresh);for(let e of [width,length,depth,drag,density,cx,cz,irregularity,seed])e.oninput=()=>perform(()=>{if(isWater())refresh()});
dlg.append(mk('h2','Água e areia / Water and sand'),note,fields,canvas,stat,info,
btn('Gerar camada de areia',()=>{let next=A.sand({area:+width.value,depth:+sd.value,cap:+cap.value});mode.value='sand';change(next)}),
btn('Imprimir pegada X/Z',()=>stamp(+x.value,+z.value)),btn('Relaxar camada',()=>{if(mode.value!=='sand')throw Error('Selecione Areia.');change(A.relax(sand,+angle.value,10))}),
btn('Desfazer areia',()=>{if(history.length){future.push(sand);sand=history.pop();refresh()}}),btn('Refazer areia',()=>{if(future.length){history.push(sand);sand=future.pop();refresh()}}),
btn('Exportar projeto JSON',()=>download(XodoFoundation.encode(project()),'xodo_'+mode.value+'.json')),
btn('Abrir no 3D',()=>{if(P.id==='furniture-workspace')throw Error('Volte do ateliê de móveis.');let p=project(),raw=XodoFoundation.encode(p);if(!validProject(p))throw Error('Projeto incompatível.');if(!confirm('Abrir estudo independente? Exporte o cenário atual antes, se necessário.'))return;let old=P,ou=undo.slice(),or=redo.slice(),os=sel;try{hist();P=JSON.parse(raw);sel=null;sync();$('fit').click();dlg.close();status('Estudo aberto; areia visual, água cinemática.')}catch(e){P=old;undo=ou;redo=or;sel=os;try{sync()}catch{}throw e}}),
btn('Fechar',()=>dlg.close()));document.body.append(dlg);
host.append(btn('Oficina de água e areia',()=>{refresh();dlg.showModal()}));
})();
