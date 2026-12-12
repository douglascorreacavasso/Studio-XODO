/* XODÓ Studio V1.0.2 — independent project library. */
(function(root){const F=typeof module==='object'&&module.exports?require('./v1-foundation.js'):root.XodoFoundation;const api=(function makeLibrary(F){
'use strict';
const LIMIT=8, MAX_RAW=24*1024*1024;
const err=m=>{throw Error(m)};
function idCheck(id){if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(id))err('ID de projeto inválido');return id}
function decode(r){
 if(!r||!Number.isSafeInteger(r.seq)||r.seq<1||typeof r.raw!=='string'||r.raw.length>MAX_RAW||F.digest(r.raw)!==r.checksum)err('Revisão corrompida');
 return F.validate(JSON.parse(r.raw));
}
function recordCheck(r,id){
 if(!r||r.id!==id||!Number.isSafeInteger(r.head)||r.head<1||!Array.isArray(r.revisions)||!r.revisions.length||r.revisions.length>LIMIT||r.revisions[0]?.seq!==r.head)err('Histórico inválido');
 for(let i=0;i<r.revisions.length;i++){if(r.revisions[i].seq!==r.head-i)err('Sequência inválida')}
 return r;
}
function plan(current,id,expected,raw,now){
 idCheck(id);if(typeof raw!=='string'||raw.length>MAX_RAW)err('Projeto excede limite de 24 milhões de caracteres');
 const p=F.validate(JSON.parse(raw));if(!Number.isSafeInteger(now)||now<0)err('Data inválida');
 if(current!==undefined&&current!==null){recordCheck(current,id);if(current.head!==expected)err('Conflito de revisão: abra novamente ou salve como cópia');for(const rev of current.revisions)decode(rev);
 if(current.revisions[0].raw===raw)return {record:current,changed:false};
 }else if(expected!==0)err('Projeto ausente: não sobrescrito');
 const seq=(current?.head||0)+1;if(!Number.isSafeInteger(seq))err('Limite de revisão');
 return {record:{id,name:p.name,head:seq,updated:now,revisions:[{seq,at:now,raw,checksum:F.digest(raw)},...(current?.revisions||[])].slice(0,LIMIT)},changed:true};
}
function read(record,id,seq){
 recordCheck(record,id);let r=record.revisions.find(x=>x.seq===(seq??record.head));if(!r)err('Revisão não encontrada');return {project:decode(r),raw:r.raw,seq:r.seq,head:record.head};
}
function summary(r){recordCheck(r,r.id);return {id:r.id,name:r.name,head:r.head,updated:r.updated,revisions:r.revisions.map(x=>({seq:x.seq,at:x.at}))}}
function format(p){if(p&&p.version===1&&Array.isArray(p.objects)){F.validate(p);return 'native-v1'}if(p&&Array.isArray(p.blocks)&&p.workspace)return 'legacy-blocks';err('Formato não reconhecido')}
function indexedDBBackend(factory){
 let opening;
 function open(){
  if(!factory)return Promise.reject(Error('IndexedDB indisponível; use exportação JSON'));
  if(!opening)opening=new Promise((resolve,reject)=>{
   const req=factory.open('xodo-project-library-v1',1);
   let blocked=false;
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('projects'))req.result.createObjectStore('projects',{keyPath:'id'})};
   req.onerror=()=>reject(req.error||Error('Falha ao abrir biblioteca'));
   req.onblocked=()=>{blocked=true;reject(Error('Biblioteca bloqueada por outra aba'))};
   req.onsuccess=()=>{const db=req.result;if(blocked){db.close();return}db.onversionchange=()=>{db.close();opening=null};resolve(db)};
  }).catch(e=>{opening=null;throw e});
  return opening;
 }
 async function txn(mode,operation){
  const db=await open();return new Promise((resolve,reject)=>{
   let tx, result, failure;
   try{tx=db.transaction('projects',mode);const store=tx.objectStore('projects');
    tx.oncomplete=()=>resolve(result);
    tx.onabort=()=>reject(failure||tx.error||Error('Transação abortada'));
    const done=v=>{result=v};
    const guard=fn=>()=>{try{fn()}catch(e){failure=e;try{tx.abort()}catch{reject(e)}}};
    operation(store,done,guard);
   }catch(e){if(tx){failure=e;try{tx.abort()}catch{}}reject(e)}
  });
 }
 return {
  write:(id,fn)=>txn('readwrite',(s,done,guard)=>{const q=s.get(id);q.onsuccess=guard(()=>{const r=fn(q.result);if(r.changed)s.put(r.record);done(summary(r.record))})}),
  get:id=>txn('readonly',(s,done,guard)=>{const q=s.get(id);q.onsuccess=guard(()=>done(q.result))}),
  list:()=>txn('readonly',(s,done,guard)=>{const out=[];const q=s.openCursor();q.onsuccess=guard(()=>{const c=q.result;if(!c){done(out);return}try{out.push(summary(c.value))}catch(e){out.push({id:String(c.key),error:String(e.message),revisions:[]})}c.continue()})})
 };
}
function library(backend){
 return {async save(id,expected,p,now=Date.now()){idCheck(id);if(!Number.isSafeInteger(expected)||expected<0)err('Revisão esperada inválida');const raw=F.encode(p);return backend.write(id,current=>plan(current,id,expected,raw,now))},async get(id,seq){idCheck(id);return read(await backend.get(id),id,seq)},async list(){return backend.list()}};
}
return Object.freeze({plan,read,summary,format,library,indexedDBBackend,LIMIT});
})(F);if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoProjectLibrary=api;})(globalThis);
