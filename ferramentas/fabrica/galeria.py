# -*- coding: utf-8 -*-
"""Gera galeria_itens.html (autônoma, abre sem servidor) a partir de fabrica_saida/itens/catalogo_itens.json."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.normpath(os.path.join(AQUI, '..', '..', 'fabrica_saida', 'itens'))
cat = json.load(open(os.path.join(SAIDA, 'catalogo_itens.json'), encoding='utf-8'))
ind = [[i['id'], i['nome'], i['cat'], i['sub'], i['preco'], i['revenda'], i['raridade'], i['fase'], i['durabilidade'], i['pal'][0], i['pal'][1], i['tipo']] for i in cat['itens']]
dados = dict(total=cat['total'], gerado=cat['gerado'], cats=cat['categorias'], itens=ind, nota=cat['regras']['nota'])
HTML = r'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Catálogo da loja do XODÓ — galeria da Oficina</title><style>
:root{--bg:#f7f3fb;--card:#fff;--tx:#4a4260;--mut:#8c85a3;--bd:#e6def2;--ac:#b79cf0;--ac2:#ffb8d9}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.4 system-ui,Segoe UI,sans-serif}
header{padding:14px 18px;background:linear-gradient(90deg,#efe6ff,#ffe8f3);border-bottom:1px solid var(--bd);display:flex;gap:12px;align-items:center;flex-wrap:wrap}
h1{font-size:18px;margin:0}header small{color:var(--mut)}.sp{flex:1}
input,select,button{font:inherit;padding:7px 10px;border:1px solid var(--bd);border-radius:10px;background:#fff;color:var(--tx)}button{cursor:pointer}button:hover{background:#f3ecff}
main{display:grid;grid-template-columns:230px 1fr;gap:14px;padding:14px;max-width:1500px;margin:auto}
aside{position:sticky;top:8px;align-self:start;background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:10px;max-height:92vh;overflow:auto}
aside button{display:flex;justify-content:space-between;width:100%;margin:2px 0;text-align:left;border-color:transparent;background:transparent}
aside button.on{background:#efe6ff;border-color:var(--ac)}aside b{color:var(--mut);font-weight:500}
.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px}
.it{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:6px;text-align:center;cursor:pointer;position:relative}
.it:hover{border-color:var(--ac);box-shadow:0 4px 14px #b79cf033}.it img{width:100%;aspect-ratio:1;display:block;border-radius:10px;background:#faf7ff}
.it .n{font-size:12.5px;min-height:34px;margin-top:4px}.it .p{font-size:12px;color:var(--mut)}
.r{position:absolute;top:8px;left:8px;width:10px;height:10px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px var(--bd)}
.r.comum{background:#cfd6e6}.r.incomum{background:#9fe0b5}.r.raro{background:#6aa8ff}.r.épico{background:#b98aff}.r.lendário{background:#ffc94a}
.pg{display:flex;gap:8px;align-items:center;justify-content:center;margin:14px 0}
#det{position:fixed;inset:0;background:#4a42608c;display:none;align-items:center;justify-content:center;z-index:9}#det.on{display:flex}
#det .c{background:#fff;border-radius:18px;padding:18px;max-width:560px;width:92%;display:grid;grid-template-columns:200px 1fr;gap:16px}
#det img{width:200px;height:200px;border-radius:14px;background:#faf7ff}#det h2{margin:0 0 6px;font-size:18px}#det table{border-collapse:collapse;width:100%}#det td{padding:3px 0;border-bottom:1px dashed var(--bd);font-size:13.5px}#det td:first-child{color:var(--mut)}
.chip{display:inline-block;width:18px;height:18px;border-radius:6px;border:1px solid var(--bd);vertical-align:middle;margin-right:4px}
#aj{position:fixed;inset:0;background:#4a42608c;display:none;align-items:center;justify-content:center;z-index:10}#aj.on{display:flex}#aj .c{background:#fff;border-radius:18px;padding:20px;max-width:620px;width:92%}
.nota{font-size:12.5px;color:var(--mut);margin:8px 0}
@media(max-width:760px){main{grid-template-columns:1fr}aside{position:static;max-height:none}#det .c{grid-template-columns:1fr}}
</style></head><body>
<header><h1>🛍️ Catálogo da loja do XODÓ</h1><small id="cnt"></small><span class="sp"></span>
<input id="q" placeholder="Buscar item…" style="min-width:200px"><select id="rar"><option value="">Toda raridade</option><option>comum</option><option>incomum</option><option>raro</option><option>épico</option><option>lendário</option></select>
<select id="ord"><option value="">Ordem do catálogo</option><option value="pa">Preço ↑</option><option value="pd">Preço ↓</option><option value="n">Nome</option></select><button id="bj">❔ Como usar</button></header>
<main><aside id="cats"></aside><section><div class="grade" id="gr"></div><div class="pg"><button id="pv">← Anterior</button><span id="pi"></span><button id="px">Próxima →</button></div><p class="nota" id="nt"></p></section></main>
<div id="det"><div class="c"><img id="di" alt=""><div><h2 id="dn"></h2><table id="dt"></table><p style="margin:10px 0 0"><button id="dx">Fechar</button></p></div></div></div>
<div id="aj"><div class="c"><h2 style="margin-top:0">Como usar esta galeria</h2><ol><li>Escolha uma <b>categoria</b> na lista da esquerda (ou deixe “Tudo”).</li><li>Use a <b>busca</b>, a <b>raridade</b> e a <b>ordem</b> para filtrar.</li><li>Clique em um item para ver <b>preço, revenda (no máximo 75 %), durabilidade, fase e cores</b>.</li><li>Os desenhos são gerados pela <b>fábrica de objetos</b> da Oficina (família de modelo + paleta/tamanho). Preços são <b>propostas</b> para você ajustar.</li></ol><button id="ajx">Entendi</button></div></div>
<script>
const D=__DADOS__;const C=D.cats;let cat='',pg=0;const PP=96;
const $=i=>document.getElementById(i);
$('cnt').textContent=D.total.toLocaleString('pt-BR')+' itens · gerado em '+D.gerado;$('nt').textContent=D.nota;
function menu(){const n={};D.itens.forEach(i=>n[i[2]]=(n[i[2]]||0)+1);let h='<button data-c="" class="'+(cat?'':'on')+'">Tudo <b>'+D.total+'</b></button>';
 Object.keys(C).forEach(k=>{h+='<button data-c="'+k+'" class="'+(cat===k?'on':'')+'">'+C[k].emoji+' '+C[k].nome+' <b>'+(n[k]||0)+'</b></button>'});$('cats').innerHTML=h;
 $('cats').querySelectorAll('button').forEach(b=>b.onclick=()=>{cat=b.dataset.c;pg=0;menu();ver()})}
function lista(){const q=$('q').value.trim().toLowerCase(),r=$('rar').value,o=$('ord').value;
 let L=D.itens.filter(i=>(!cat||i[2]===cat)&&(!r||i[6]===r)&&(!q||(i[1]+' '+i[3]).toLowerCase().includes(q)));
 if(o==='pa')L.sort((a,b)=>a[4]-b[4]);else if(o==='pd')L.sort((a,b)=>b[4]-a[4]);else if(o==='n')L.sort((a,b)=>a[1].localeCompare(b[1],'pt'));return L}
function ver(){const L=lista(),N=Math.max(1,Math.ceil(L.length/PP));pg=Math.min(pg,N-1);const S=L.slice(pg*PP,pg*PP+PP);
 $('gr').innerHTML=S.map(i=>'<div class="it" data-i="'+i[0]+'"><span class="r '+i[6]+'" title="'+i[6]+'"></span><img loading="lazy" src="previas/'+i[0]+'.webp" alt=""><div class="n">'+i[1]+'</div><div class="p">🪙 '+i[4]+'</div></div>').join('');
 $('pi').textContent='Página '+(pg+1)+' de '+N+' · '+L.length.toLocaleString('pt-BR')+' itens';$('pv').disabled=pg<=0;$('px').disabled=pg>=N-1;
 $('gr').querySelectorAll('.it').forEach(e=>e.onclick=()=>abrir(e.dataset.i))}
function abrir(id){const i=D.itens.find(x=>x[0]===id);$('di').src='previas/'+id+'.webp';$('dn').textContent=i[1];
 $('dt').innerHTML=[['Categoria',(C[i[2]]||{}).nome],['Família',i[3]],['Raridade',i[6]],['Preço',i[4]+' X$'],['Revenda',i[5]+' X$ ('+Math.round(i[5]/i[4]*100)+' %)'],['Durabilidade',i[8]==null?'não gasta':(i[8]===1?'uso único':i[8]+' usos')],['Fase de liberação',i[7]],['Tipo',i[11]],['Cores','<span class="chip" style="background:'+i[9]+'"></span><span class="chip" style="background:'+i[10]+'"></span>'],['Código',id]].map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('');$('det').classList.add('on')}
$('dx').onclick=()=>$('det').classList.remove('on');$('det').onclick=e=>{if(e.target.id==='det')$('det').classList.remove('on')};
$('bj').onclick=()=>$('aj').classList.add('on');$('ajx').onclick=()=>$('aj').classList.remove('on');
['q','rar','ord'].forEach(k=>$(k).oninput=()=>{pg=0;ver()});$('pv').onclick=()=>{pg--;ver();scrollTo(0,0)};$('px').onclick=()=>{pg++;ver();scrollTo(0,0)};
menu();ver();
</script></body></html>'''
open(os.path.join(SAIDA, 'galeria_itens.html'), 'w', encoding='utf-8').write(HTML.replace('__DADOS__', json.dumps(dados, ensure_ascii=False, separators=(',', ':'))))
print('galeria ok', os.path.getsize(os.path.join(SAIDA, 'galeria_itens.html')) // 1024, 'KB')
