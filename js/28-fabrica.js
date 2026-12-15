// 28-fabrica.js — "Fábrica de objetos" na Biblioteca da Oficina (06/12/2026).
// Mostra os ~5.400 itens gerados pela fábrica (loja do XODÓ + corpos do bichinho). Cada item vira um conjunto de peças editáveis da Oficina.
// A Oficina é um programa SEPARADO do XODÓ: aqui só se cria o arquivo/peças; nada fala com o jogo.
(function(){'use strict';
const X=window.Xodo23,F=window.XodoFabrica;if(!X||!F||!X.beginPlace)return;
const q=id=>document.getElementById(id),mk=(t,x)=>{let e=document.createElement(t);if(x!==undefined)e.textContent=x;return e};
const ESC={mobilia:1,plataformas:.55,terreno:1.6,veiculos:1.2,corpos:.7,gemas:.7,moedas:.7,minerios:.7,reliquias:.7,pocoes:.7,chaves_baus:.8};
const PP=24;let cat='',rar='',busca='',pg=0,seq=0;const cache=new Map();
const sec=mk('div');sec.id='v34fabrica';sec.className='notice';
sec.innerHTML='<h3>🏭 Fábrica de objetos · '+F.total.toLocaleString('pt-BR')+' itens</h3><p>Itens da loja do XODÓ e corpos do bichinho, desenhados pela fábrica. Escolha, toque no terreno e confirme; as peças ficam editáveis uma a uma. (Corpos N5 abrem na árvore 3D; a inserção simplificada antiga permanece separada.)</p><select id="v34cat" aria-label="Categoria da fábrica"></select><select id="v34rar" aria-label="Raridade"><option value="">Toda raridade</option><option>comum</option><option>incomum</option><option>raro</option><option>épico</option><option>lendário</option></select><input type="search" id="v34q" placeholder="Pesquisar na fábrica" aria-label="Pesquisar na fábrica"><div id="v34cards"></div><div id="v34pg"><button id="v34pv">←</button><span id="v34pi"></span><button id="v34px">→</button></div>';
const shelf=q('v23shelf');if(!shelf)return;shelf.after(sec);
const sc=q('v34cat');sc.add(new Option('Todas as categorias',''));for(const k of Object.keys(F.cats))sc.add(new Option(F.cats[k].emoji+' '+F.cats[k].nome+' ('+F.cats[k].n+')',k));
const st=mk('style');st.textContent='#v34fabrica select,#v34fabrica input{width:100%;margin:3px 0}#v34cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:8px 0}#v34cards .v23card img,#v34cards .v23card canvas{width:100%;aspect-ratio:1/1;object-fit:contain;border-radius:6px;background:#faf7ff}#v34pg{display:flex;gap:8px;align-items:center;justify-content:center}.v34p{font-size:11px;opacity:.75}';document.head.append(st);
function build(row){const id=row[0];if(cache.has(id))return cache.get(id);const k=ESC[row[2]]||1;
 const os=(F.specs[id]||[]).map(p=>({id:'v34p'+(++seq),type:p[0],name:p[9],x:p[1]*k,y:p[2]*k,z:p[3]*k,w:p[4]*k,h:p[5]*k,d:p[6]*k,color:p[7],rot:p[8],textures:{},mass:1,friction:.5,durability:100,body:'static'}));
 const a={id:'v34asset_'+id,name:row[1],category:'Fábrica',objects:os};cache.set(id,a);return a}
function lista(){const t=busca.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return F.itens.filter(r=>(!cat||r[2]===cat)&&(!rar||r[5]===rar)&&(!t||(r[1]+' '+r[3]).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(t)))}
function previa(row){if(row[2]==='corpos')return mk('span','Abrir prévia N5 em 3D');const id=row[0],img=mk('img');img.loading='lazy';img.alt='';img.src=row[2]==='corpos'?'fabrica_saida/corpos_previas/'+id.slice(6)+'.png':'fabrica_saida/itens/previas/'+id+'.webp';
 img.onerror=()=>{try{const c=X.thumb(build(row).objects);img.replaceWith(c)}catch(e){img.remove()}};return img}
function ver(){const L=lista(),N=Math.max(1,Math.ceil(L.length/PP));pg=Math.min(pg,N-1);const host=q('v34cards');host.replaceChildren();
 for(const row of L.slice(pg*PP,pg*PP+PP)){const b=mk('button');b.className='v23card';b.title=row[3]+' · '+row[5];const nm=mk('span',row[1]);b.append(previa(row),nm);if(row[4]){const p=mk('span',row[4]+' X$');p.className='v34p';b.append(p)}
  if(row[2]==='corpos'){b.onclick=()=>{location.href='corpos-n4.html?id='+encodeURIComponent(row[0].slice(6))};const wrap=mk('div'),legacy=mk('button','Inserir versão simplificada antiga');legacy.className='v34p';legacy.onclick=()=>X.beginPlace(build(row));wrap.append(b,legacy);host.append(wrap)}else{b.onclick=()=>X.beginPlace(build(row));host.append(b)}}
 q('v34pi').textContent=(pg+1)+' / '+N+' · '+L.length.toLocaleString('pt-BR');q('v34pv').disabled=pg<=0;q('v34px').disabled=pg>=N-1}
sc.onchange=()=>{cat=sc.value;pg=0;ver()};q('v34rar').onchange=e=>{rar=e.target.value;pg=0;ver()};q('v34q').oninput=e=>{busca=e.target.value;pg=0;ver()};q('v34pv').onclick=()=>{pg--;ver()};q('v34px').onclick=()=>{pg++;ver()};
ver();window.Xodo34={itens:F.itens.length,construir:id=>{const r=F.itens.find(x=>x[0]===id);return r&&build(r)}};
})();
