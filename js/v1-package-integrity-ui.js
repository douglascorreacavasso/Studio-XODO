/* V1.0.22 — explicit internal preview export/verification; existing runtime export remains. */
(function(){
'use strict';
const anchor=document.getElementById('v30export'),A=window.XodoPackageIntegrity;if(!anchor||!A)return;
const engine=A.engine();let busy=false;
const action=fn=>async()=>{if(busy)return;busy=true;try{await fn()}catch(e){status('Pacote: '+e.message)}finally{busy=false}};
function button(label,fn){let b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action(fn);return b}
const exp=button('Exportar prévia SHA-256',async()=>{const p=JSON.parse(XodoFoundation.encode(P));const e=await engine.create(p);download(JSON.stringify(e),slug(p.name)+'.xodo-preview.json');status('Prévia com integridade exportada; NÃO publicável no jogo')});
const file=document.createElement('input');file.type='file';file.accept='.json,application/json';file.hidden=true;
const check=button('Verificar pacote SHA-256',()=>file.click());
file.onchange=()=>{const f=file.files?.[0];file.value='';if(!f)return;action(async()=>{if(f.size>192*1024*1024)throw Error('Pacote excede limite de leitura');const r=await engine.verify(JSON.parse(await f.text()));const n=r.dependencies.references.filter(x=>x.state==='unresolved').length;status('Integridade OK; '+n+' referências não resolvidas, '+r.dependencies.issues.length+' problemas de inventário. Não autenticado nem publicável.')})()};
anchor.after(exp,check,file);
})();
