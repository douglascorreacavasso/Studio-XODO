from playwright.sync_api import sync_playwright
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]; res=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for label,w,h,m in [('pc',1366,768,False),('mobile',390,844,True),('landscape',844,390,True)]:
  page=b.new_page(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=1,accept_downloads=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.context.set_offline(True);page.set_content((Path(__file__).resolve().parents[1]/'offline'/'XODO_V32_Offline.html').read_text(),wait_until='load',timeout=90000);page.wait_for_function('window.Xodo32 && W>0 && Xodo32Render.active',timeout=10000)
  print(label,'boot',page.evaluate('({w:W,h:H,gl:Xodo32Render.active,desk:document.body.classList.contains("v32desktop")})'),flush=True)
  def ck(name,cond):
   res.append({'device':label,'test':name,'ok':bool(cond)});(root/'testes'/'navegador.json').write_text(json.dumps(res,indent=2));assert cond,(label,name,errors)
  ck('layout',page.evaluate('document.body.classList.contains("v32desktop")')== (not m));ck('webgl',page.evaluate('Xodo32Render.active'))
  page.evaluate('''()=>{P={version:1,name:'V32 regressão',area:20,objects:[],textures:[],assets:[],plan:[],portal:{spawn:{x:0,z:-4},elevation:0}};let fl=piece('slab','Grama',0,0,0,20,.05,20,'#8abb60');fl.terrainBase=true;P.objects=[fl,piece('wall','Muro longo',0,.05,1,10,2.4,.25,'#9198a8'),piece('wall','Muro vertical',-3,.05,-3,.25,2.4,6,'#a9b3c4'),piece('ramp','Rampa',2,.05,-.5,1.3,1.2,2,'#5a9bcf')];undo=[];redo=[];sync();setView('iso');zoom=1;panX=panY=0;draw()}''');page.wait_for_timeout(400)
  page.evaluate('sel=P.objects[3].id;refresh();draw()');orig=page.evaluate('selected().rot');page.locator('#v32rright').click();ck('rotate90',page.evaluate('selected().rot')==90)
  if m:page.locator('#v32undo').tap()
  else:page.keyboard.press('Control+z')
  ck('undo',page.evaluate('P.objects[3].rot')==orig);page.locator('#v32redo').click();ck('redo',page.evaluate('P.objects[3].rot')==90)
  page.evaluate('sel=P.objects[3].id;refresh();Xodo32.rotateSelection(30,true)');ck('rotate30',page.evaluate('P.objects[3].rot')==30)
  page.evaluate('''()=>{let o=piece('box','teste',6,.05,0,2,1,.25,'#dddddd');let q=piece('box','bloqueio',6,.05,.8,.25,1,.25,'#aaaaaa');P.objects.push(o,q);sel=o.id;refresh();}''');ck('rotation_collision',page.evaluate('Xodo32.rotateSelection(90)===undefined && selected().rot===0'))
  page.evaluate('P.objects.splice(-2);sel=null;sync()');page.wait_for_timeout(250);page.screenshot(path=str(root/'testes'/f'editor-{label}.png'))
  page.evaluate('document.getElementById("v30start").click()');page.locator('#v32fresh').click();page.wait_for_timeout(200);ck('fresh',page.evaluate('!!Xodo30UI.state()'));page.evaluate('''()=>{let s=Xodo30UI.state();s.actor.x=1;s.actor.z=-3;s.actor.y=.05;s.actor.health=76;s.coins=19;document.getElementById('v30pause').click()}''');page.wait_for_timeout(150);page.locator('#v30exit').click();page.evaluate('document.getElementById("v30start").click()');ck('continue_enabled',page.locator('#v32continue').is_enabled());page.locator('#v32continue').click();page.wait_for_timeout(250);ck('checkpoint',page.evaluate('Math.abs(Xodo30UI.state().actor.x-1)<.001 && Math.abs(Xodo30UI.state().actor.z+3)<.001 && Xodo30UI.state().actor.health===76 && Xodo30UI.state().coins===19'));ck('depth_actor',page.evaluate('Xodo32Render.active && !hits.some(f=>f.o._v32actor)'));page.screenshot(path=str(root/'testes'/f'sim-{label}.png'));page.locator('#v30exit').click()
  page.evaluate('''()=>{P.objects=P.objects.filter(o=>o.terrainBase);P.plan=[{id:'a',a:[-7,-3],b:[7,-3],w:.25,h:2,kind:'wall',material:'stone'},{id:'b',a:[0,-7],b:[0,7],w:.25,h:2,kind:'wall',material:'stone'}];P.portal=Xodo18Engine.portal(0,10,180,20,{edge:'south'});sync();Xodo17.generate()}''');page.wait_for_timeout(350);ck('generator',page.evaluate('P.objects.filter(o=>o.planLineId==="a"||o.planLineId==="b").length>=2 && Xodo32Render.active'));ck('no_overlap',page.evaluate('P.objects.every((o,i)=>P.objects.slice(i+1).every(q=>!Xodo32Geometry.overlap(o,q)))'));page.screenshot(path=str(root/'testes'/f'gerador-{label}.png'));ck('no_js_errors',not errors);print(label,'ok',flush=True);page.close()
 b.close()
print('checks',len(res))
