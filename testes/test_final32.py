from playwright.sync_api import sync_playwright
from pathlib import Path
import json,math
r=Path(__file__).resolve().parents[1];h=(Path(__file__).resolve().parents[1]/'offline'/'XODO_V32_Offline.html').read_text();results=[]
def save(): (r/'testes'/'selecao-apoio-camadas.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);
 for label,w,hh,m in [('pc',1366,768,False),('mobile',390,844,True),('deitado',844,390,True)]:
  page=b.new_page(viewport={'width':w,'height':hh},has_touch=m,is_mobile=m,device_scale_factor=1);errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.context.set_offline(True);page.set_content(h,wait_until='load',timeout=90000);page.wait_for_function('window.Xodo32Selection && W>0 && Xodo32Render.active',timeout=15000)
  def ck(n,v):
   results.append({'device':label,'test':n,'ok':bool(v)});save();assert v,(label,n,errs)
  ck('ovo padrão 0.35',page.evaluate('Xodo30UI.profile().id==="ovo" && Xodo30UI.profile().diameter===.35 && Xodo30UI.profile().height===.35'))
  ck('câmera e névoa desligadas por padrão',page.evaluate('!$("v31fog").checked && !$("v31follow").checked'))
  page.evaluate('''()=>{P={version:1,name:'Cubo de teste',area:30,objects:[piece('box','Meu cubo',5,0,-3,1,1,1,'#eb80c5')],textures:[],assets:[],plan:[],portal:null};undo=[];redo=[];sync();setView('iso');zoom=1;panX=panY=0;draw()}''')
  page.evaluate('$("v30start").click()');page.locator('#v32fresh').click();page.wait_for_timeout(200)
  ck('cubo sozinho: ovo nasce sobre cubo',page.evaluate('''()=>{let s=Xodo30UI.state();return s&&s.spawnFound&&s.actor.x===5&&s.actor.z===-3&&Math.abs(s.actor.y-1)<.001&&s.objects.length===1&&!s.actor.dead}'''))
  ck('modelo de ovo sem pernas',page.evaluate('Xodo32.actorPieces(Xodo30UI.state()).length===4 && Xodo32.actorPieces(Xodo30UI.state()).every(o=>o.w<=.35&&o.h<=.35)'))
  ck('zoom não muda com tamanho do território',page.evaluate('zoom===1'))
  page.locator('#v30exit').click();page.evaluate('$("v17fill").click()');page.wait_for_function('P.objects.some(o=>o.terrainBase)&&P.objects.length===2',timeout=12000)
  ck('cobrir chão preserva cubo e apoia no chão',page.evaluate('P.objects.find(o=>o.name==="Meu cubo").y===P.objects.find(o=>o.terrainBase).h'))
  page.evaluate('$("v17generate").click()');page.wait_for_timeout(200);ck('gerar 3D preserva cubo',page.evaluate('P.objects.some(o=>o.name==="Meu cubo")'))
  page.evaluate('$("v30start").click()');page.locator('#v32fresh').click();page.wait_for_timeout(200);ck('mundo 30x30: cubo visível e ovo tamanho fixo',page.evaluate('Xodo30UI.state().objects.some(o=>o.name==="Meu cubo") && Xodo30UI.state().profile.diameter===.35&&zoom===1 && hits.some(f=>f.o.name==="Meu cubo")'));page.screenshot(path=str(r/'testes'/f'cubo-ovo-{label}.png'));page.locator('#v30exit').click()
  page.locator('#ctx16area').click();ck('menu Área seleciona território inteiro',page.evaluate('Xodo32Selection.scope()==="area"&&!selected()&&$("territory").classList.contains("active")'))
  page.evaluate('select(P.objects.find(o=>o.terrainBase),"top")');ck('terreno abre território',page.evaluate('Xodo32Selection.scope()==="terrain"&&!selected()&&$("territory").classList.contains("active")'))
  page.evaluate('tab("object")');ck('menu peça limpa terreno',page.evaluate('Xodo32Selection.scope()==="piece"&&!selected()&&$("object").classList.contains("active")'))
  page.evaluate('select(P.objects.find(o=>o.name==="Meu cubo"),"top")');ck('cubo abre peça e camadas',page.evaluate('selected().name==="Meu cubo"&&$("object").classList.contains("active")&&!$("v32layerhelp").hidden'))
  page.evaluate('$("v31min").value=10;$("v31apply").click()');ck('camada bloqueada até nível 10',page.evaluate('Xodo30Runtime.create(P,Xodo30UI.profile()).objects.every(o=>o.name!=="Meu cubo")'));page.evaluate('$("v31level").value=10');ck('camada liberada no nível 10',page.evaluate('Xodo30Runtime.create(P,Xodo30UI.profile()).objects.some(o=>o.name==="Meu cubo")'))
  ck('ajuda contextual',page.evaluate('$("v31min").title.includes("Zero")&&$("ctx16area").title.includes("território")'))
  page.evaluate('''()=>{P.objects=[];P.portal=null;sync();$('v30start').click()}''');page.locator('#v32fresh').click();ck('sem piso ou peça: não solta no vazio',page.evaluate('!Xodo30UI.state()&&$("v32resume").open&&$("v32resumeinfo").textContent.includes("apoio seguro")'));page.locator('#v32resumeCancel').click();ck('sem erros JS',not errs)
  print(label,'ok',flush=True);page.close()
 b.close()
save()
