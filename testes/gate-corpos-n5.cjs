'use strict';
function releaseGate(catalog,report,catalogBlob){
 const errors=[],ids=new Set(catalog.map(b=>b.id)),seen=new Set();
 if(catalog.length!==197||ids.size!==197)errors.push("CATALOG_ID_COUNT");
 if(!catalogBlob||report.catalogBlob!==catalogBlob)errors.push("STALE_REPORT");
 const flagged=[],unmeasured=[];
 for(const b of report.bodies||[]){
  if(!ids.has(b.id)||seen.has(b.id))errors.push("INVALID_REPORT_ID:"+b.id);
  seen.add(b.id);
  if(!Array.isArray(b.flagged)||!Number.isInteger(b.relativePairs)||b.relativePairs<0){errors.push("INVALID_REPORT_ROW:"+b.id);continue}
  if(b.flagged.length!==b.rest+b.emergent)errors.push("INCONSISTENT_PAIR_COUNTS:"+b.id);
  if(b.flagged.length)flagged.push(b.id);
  if(!b.relativePairs)unmeasured.push(b.id);
 }
 if(seen.size!==ids.size||[...ids].some(id=>!seen.has(id)))errors.push("INCOMPLETE_COVERAGE");
 if(report.total?.flaggedBodies!==flagged.length)errors.push("INCONSISTENT_BODY_COUNT");
 // This version is a deliberately fail-closed diagnostic gate; there is no approved continuous/visual evidence schema yet.
 return {releaseAllowed:false,errors,flaggedBodies:flagged.length,withoutRelativePairs:unmeasured.length,flagged,unmeasured,blockers:[...(flagged.length?["UNREVIEWED_INTERFERENCES"]:[]),...(errors.length?["INVALID_EVIDENCE"]:[]),"CONTINUOUS_COLLISION_AND_VISUAL_EVIDENCE_NOT_IMPLEMENTED"]};
}
if(require.main===module){
 const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),assert=require('node:assert/strict');
 const bytes=fs.readFileSync(path.join(__dirname,'../fabrica_saida/corpos.json'));
 const blob=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 const cat=JSON.parse(bytes),report=JSON.parse(fs.readFileSync(path.join(__dirname,'auditoria-cinematica-n5.json'),'utf8'));
 const result=releaseGate(cat,report,blob);
 if(process.argv.includes('--self-test')){
   assert.equal(result.releaseAllowed,false);
   assert.equal(result.errors.length,0);
   assert.equal(result.flaggedBodies,report.total.flaggedBodies);
   assert.ok(releaseGate(cat,report,'wrong').errors.includes('STALE_REPORT'));
   assert.ok(releaseGate(cat,{...report,bodies:report.bodies.slice(1)},blob).errors.includes('INCOMPLETE_COVERAGE'));
   console.log('5 checks passed'); 
 }else{console.log(JSON.stringify(result,null,2));process.exitCode=result.releaseAllowed?0:1;}
}
module.exports=releaseGate;
