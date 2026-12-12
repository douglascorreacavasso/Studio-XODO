/* V1.0.21 — opt-in library; recovery and protected copies; no automatic replacement. */
(function(){
'use strict';
const anchor=document.getElementById('open'),A=window.XodoProjectLibrary;if(!anchor||!A)return;
let lib;try{lib=A.library(A.indexedDBBackend(window.indexedDB))}catch(e){return}
let bound=null,busy=false;
const mk=(tag,txt)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;return x};
const button=(txt,fn)=>{let b=mk('button',txt);b.type='button';b.onclick=fn;return b};
const panel=mk('dialog');panel.style.cssText='max-width:min(92vw,620px);max-height:85vh;overflow:auto;padding:16px';
const title=mk('h2','Biblioteca de projetos / Project library'),notice=mk('p','Salvamento local. Exporte JSON para backup permanente.'),msg=mk('p'),select=mk('select'),rev=mk('select'),auto=mk('input'),label=mk('label');select.setAttribute('aria-label','Projeto salvo');rev.setAttribute('aria-label','Revisão');auto.type='checkbox';label.append(auto,document.createTextNode(' Salvamento automático (30 s; apenas cenário vinculado)'));msg.setAttribute('aria-live','polite');
let entries=[];
const tell=t=>{msg.textContent=t;status(t)};
function stop(){bound=null;auto.checked=false}
function refreshRevs(){let r=entries.find(x=>x.id===select.value);rev.replaceChildren();for(const v of r?.revisions||[])rev.add(new Option('Revisão '+v.seq+' · '+new Date(v.at).toLocaleString(),String(v.seq)))}
select.onchange=refreshRevs;
async function refresh(){const old=select.value;entries=await lib.list();select.replaceChildren();for(const x of entries){select.add(new Option(x.error?'Registro danificado: '+x.id:(x.kind==='protected'?'🔒 ':'')+x.name+' · '+x.id.slice(-8),x.id))}if(entries.some(x=>x.id===old))select.value=old;refreshRevs()}
function action(fn){return async()=>{if(busy)return;busy=true;try{await fn()}catch(e){auto.checked=false;tell('Biblioteca: '+e.message)}finally{busy=false}}}
const createId=()=>{const a=new Uint32Array(4);crypto.getRandomValues(a);return 'p_'+Array.from(a,n=>n.toString(16).padStart(8,'0')).join('')};
function allowed(){if(P.id==='furniture-workspace')throw Error('Volte do ateliê de móveis antes de vincular o mundo');if(!validProject(P))throw Error('Projeto incompatível com editor')}
function ensureBound(){if(!bound||bound.ref!==P){stop();throw Error('Cenário não vinculado; salve como novo projeto')}allowed()}
const copy=button('Salvar como novo / Save as new',action(async()=>{allowed();const ref=P,id=createId();const raw=XodoFoundation.encode(P);const r=await lib.save(id,0,JSON.parse(raw));stop();if(P===ref)bound={id,head:r.head,ref,raw};await refresh();select.value=id;refreshRevs();tell('Projeto salvo · revisão '+r.head)}));
async function saveCurrent(){ensureBound();const b=bound,raw=XodoFoundation.encode(P);if(raw===b.raw)return;const r=await lib.save(b.id,b.head,JSON.parse(raw));if(bound===b&&P===b.ref){b.head=r.head;b.raw=raw;tell('Projeto salvo · revisão '+r.head)}else stop()}
const save=button('Salvar revisão / Save revision',action(async()=>{await saveCurrent();await refresh()}));
const load=button('Abrir revisão / Open revision',action(async()=>{allowed();if(!select.value||!rev.value)throw Error('Selecione uma revisão');const before=P,rawBefore=JSON.stringify(P),id=select.value,r=await lib.get(id,Number(rev.value));if(P!==before||JSON.stringify(P)!==rawBefore)throw Error('Cenário mudou durante leitura');if(!validProject(r.project))throw Error('Revisão incompatível');if(!confirm('Abrir '+r.project.name+'? Exporte o cenário atual antes se necessário.'))return;stop();const old=P,ou=undo.slice(),or=redo.slice(),os=sel;try{hist();restore(r.raw)}catch(e){P=old;undo=ou;redo=or;sel=os;try{sync()}catch{}throw e}bound=r.kind==='protected'?null:{id,head:r.head,ref:P,raw:r.seq===r.head?r.raw:null};tell('Revisão '+r.seq+' aberta; autosave desligado'+(r.kind==='protected'?'; cópia protegida, salve como novo':''))}));
const exp=button('Exportar revisão JSON / Export',action(async()=>{if(!select.value||!rev.value)throw Error('Selecione uma revisão');const r=await lib.get(select.value,Number(rev.value));download(r.raw,'xodo_'+select.value+'_r'+r.seq+'.json');tell('Backup JSON exportado')}));
const inspectBtn=button('Verificar histórico / Inspect',action(async()=>{if(!select.value)throw Error('Selecione um projeto');let r=await lib.inspect(select.value);tell(r.revisions.map(x=>'r'+x.seq+': '+(x.ok?'OK':'danificada')).join(' · ')+' | Última íntegra: '+(r.latestIntact??'nenhuma'))}));
const recover=button('Recuperar última íntegra como novo / Recover copy',action(async()=>{if(!select.value)throw Error('Selecione um projeto');const id=createId();const r=await lib.recoverCopy(select.value,id);stop();await refresh();select.value=id;refreshRevs();tell('Cópia recuperada · '+r.name+'; original e cenário aberto preservados')}));
const protect=button('Proteger revisão como cópia / Pin copy',action(async()=>{if(!select.value||!rev.value)throw Error('Selecione uma revisão');const id=createId();const r=await lib.protectCopy(select.value,id,Number(rev.value));await refresh();select.value=id;refreshRevs();tell('Cópia protegida · '+r.name+'; não expira na rotação do original')}));
const backup=button('Exportar backup verificado / Backup',action(async()=>{if(!select.value||!rev.value)throw Error('Selecione uma revisão');const b=await lib.backup(select.value,Number(rev.value));download(JSON.stringify(b),'xodo_'+b.source.id+'_r'+b.source.seq+'.backup.json');tell('Backup exportado; guarde fora do navegador')}));
const file=mk('input');file.type='file';file.accept='.json,application/json';file.hidden=true;
file.onchange=()=>{const f=file.files?.[0];file.value='';if(!f)return;action(async()=>{if(f.size>160*1024*1024)throw Error('Backup excede limite de leitura');const b=JSON.parse(await f.text());const id=createId();const r=await lib.restoreBackup(id,b);stop();await refresh();select.value=id;refreshRevs();tell('Backup restaurado como novo · '+r.name+'; cenário aberto preservado')})()};
const restoreBackupBtn=button('Importar backup como novo / Restore backup',()=>file.click());
auto.onchange=()=>{if(auto.checked){try{ensureBound();tell('Autosave habilitado; exporte backups regularmente')}catch(e){auto.checked=false;tell(e.message)}}};
const close=button('Fechar / Close',()=>panel.close());
panel.append(title,notice,msg,select,rev,copy,save,load,exp,inspectBtn,recover,protect,backup,restoreBackupBtn,file,label,close);document.body.append(panel);
const opener=button('Biblioteca',action(async()=>{if(bound&&bound.ref!==P)stop();panel.showModal();await refresh()}));opener.title='Projetos locais, revisões e backups / Local projects, revisions and backups';anchor.after(opener);
for(const k of ['new','open'])document.getElementById(k)?.addEventListener('click',stop,true);
setInterval(()=>{if(bound&&bound.ref!==P){stop();return}if(auto.checked&&!busy)action(saveCurrent)()},30000);
})();
