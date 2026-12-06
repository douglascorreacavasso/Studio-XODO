from pathlib import Path
from playwright.sync_api import sync_playwright
import json
r=Path(__file__).resolve().parents[1];results=[]
def save(): (r/'testes/browser-v33.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);
 for label,w,h,m in [('pc',1366,768,False),('mobile',390,844,True),('deitado',844,390,True)]:
  page=b.new_page(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=1);errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.on('dialog',lambda d:d.accept());page.context.set_offline(True)
  def ck(n,v):
   results.append({'device':label,'test':n,'ok':bool(v)});save();assert v,(label,n,errs)
  try:
   page.set_content((r/'offline'/'XODO_V33_Offline.html').read_text(),wait_until='load',timeout=30000);page.wait_for_function('window.Xodo33 && W>0',timeout=12000)
   ck('layout',page.evaluate('document.body.classList.contains("v32desktop")')==(not m));ck('campo numérico',page.evaluate('$("area").type==="number"&&$("v17area").type==="number"'))
   page.evaluate('''()=>{P={version:1,name:'Teste',area:2,objects:[piece('box','Cubo',0,0,0,1,1,1,'#ff99bb')],textures:[],assets:[],plan:[],portal:null};sync();$('v17area').value=100;}''');page.get_by_text('Aplicar dimensão',exact=True).evaluate('(e)=>e.click()');ck('aplicar 100 × 100',page.evaluate('P.area===100&&P.objects[0].w===1&&$("area").value==="100"'))
   page.evaluate('$("v17fill").click()');page.wait_for_function('P.objects.some(o=>o.terrainBase&&o.w===100)',timeout=10000);ck('chão 100 e cubo preservado',page.evaluate('P.objects.length===2&&validProject(P)'))
   page.evaluate('''()=>{P.plan=[{id:'teste',a:[-40,-30],b:[40,-30],kind:'wall',h:2,w:.25,material:'stone'}];$('v17generate').click()}''');page.wait_for_timeout(300);ck('gerar parede de 80u',page.evaluate('P.objects.some(o=>o.planLineId==="teste")&&P.objects.some(o=>o.name==="Cubo")'))
   ck('portal 100',page.evaluate('!!Xodo18Engine.portal(0,50,180,100)'));ck('validar projeto 100',page.evaluate('validProject(P)'));ck('dimensão inválida preserva estado',page.evaluate('!Xodo33.size(-1)&&P.area===100'));ck('redução com peças fora bloqueada',page.evaluate('!Xodo33.size(2)&&P.area===100'))
   page.evaluate('$("v33newFurniture").click()');ck('ateliê isolado',page.evaluate('Xodo33.workspace()&&P.objects.length===0'));page.evaluate('''()=>{P.objects=[piece('box','Assento',0,0,0,1,.2,.8,'#bbaacc')];$('v33fname').value='Banco de teste';$('v33fsave').click()}''');ck('móvel cadastrado',page.evaluate('Xodo33.furniture().some(a=>a.name==="Banco de teste"&&a.furniture.price===35)&&Xodo23.assets.some(a=>a.name==="Banco de teste")'));page.evaluate('$("v33backFurniture").click()');ck('retorno ao mundo preservado',page.evaluate('!Xodo33.workspace()&&P.area===100&&P.objects.some(o=>o.name==="Cubo")'))
   ck('catálogo V33 integrado',page.evaluate('Object.keys(Xodo20Worlds).length===310&&Xodo20Worlds.v23world1.name.includes("20 configurações")&&Object.values(Xodo20Worlds).every(validProject)'))
   page.evaluate('loadLocalCatalog(Xodo20Worlds.v23world1)');page.wait_for_timeout(250);ck('labirinto com 24 muros',page.evaluate('P.objects.filter(o=>o.motionCycle).length===24'));ck('texturas resolvidas',page.evaluate('P.objects.filter(o=>o.patternId).every(o=>!!localPatterns.get(o.patternId))'));page.screenshot(path=str(r/'testes'/f'labirinto-{label}.png'))
   page.evaluate('loadLocalCatalog(Xodo20Worlds.v23world3)');ck('entrada elevada',page.evaluate('Xodo30Runtime.create(P,{...Xodo30Runtime.profiles[2],capabilities:["legs"]}).actor.y>5'));page.wait_for_timeout(150);page.screenshot(path=str(r/'testes'/f'serpente-{label}.png'))
   page.evaluate('loadLocalCatalog(Xodo20Worlds.v31island)');ck('caverna com rampas e passarela',page.evaluate('P.objects.filter(o=>o.type==="ramp").length===4&&P.objects.some(o=>o.name==="Passarela sobre muro")'));page.wait_for_timeout(150);page.screenshot(path=str(r/'testes'/f'caverna-{label}.png'));ck('sem exceções JavaScript',not errs)
  except Exception as e: print('FAIL',label,repr(e),errs,flush=True);results.append({'device':label,'error':str(e),'js':errs});save()
  else: print('OK',label,flush=True)
  page.close()
 b.close()
save()
