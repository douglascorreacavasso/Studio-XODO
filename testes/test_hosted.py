from playwright.sync_api import sync_playwright
from pathlib import Path
import re,json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1366,'height':768});errs=[];page.on('pageerror',lambda e:errs.append(str(e)));requests=[]
 # emulate same-origin fetch by reading the exact package files; network blocked by managed browser policy
 def fetch_asset(path):
  f=(root/path).resolve();assert root.resolve() in f.parents;requests.append(path);return f.read_text()
 page.expose_function('loadLocalTestAsset',fetch_asset)
 h=(root/'index.html').read_text();scripts=re.findall(r'<script src="([^"]+)"></script>',h);h=re.sub(r'<script src="[^"]+"></script>','',h);h=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',h);page.set_content(h)
 page.evaluate("()=>{window.fetch=async path=>{let s=await window.loadLocalTestAsset(path);return {ok:true,status:200,json:()=>JSON.parse(s)}}}")
 for name in scripts:page.add_script_tag(content=(root/name).read_text())
 page.wait_for_function('window.Xodo32&&Xodo32Render.active',timeout=10000)
 q=page.evaluate('''async()=>{let a=await v12CatalogGet('v31island'),b=await v12CatalogGet('sala_0_0');loadLocalCatalog(a);return {a:a.area,b:b.area,valid:validProject(a),hosted:window.XodoHosted,desktop:document.body.classList.contains('v32desktop')}}''');assert q['a']==30 and q['valid'] and q['hosted'] and q['desktop'] and len(requests)==2 and not errs,(q,errs,requests);q['requests']=requests;q['errors']=errs;q['method']='scripts reais, fetch substituído por leitura dos arquivos; HTTP real bloqueado pelo navegador gerenciado';print('hosted module test',q,flush=True)
 # edit-resume test with same world identity; direct UI to save and continue
 page.evaluate('''()=>{P={version:1,name:'Teste após edição',area:20,objects:[],textures:[],assets:[],plan:[],portal:{spawn:{x:0,z:-4},elevation:0}};let fl=piece('slab','Piso',0,0,0,20,.05,20,'#88bb66');fl.terrainBase=true;P.objects=[fl];sync();Xodo30UI.start(false);let s=Xodo30UI.state();s.actor.x=3;s.actor.z=4;s.actor.y=.05;Xodo30UI.end();mutate(()=>P.objects.push(piece('wall','nova parede',-5,.05,0,4,2,.25,'#999999')));$('v30start').click()}''');assert page.locator('#v32continue').is_enabled();page.locator('#v32continue').click();page.wait_for_timeout(200);z=page.evaluate('''()=>{let a=Xodo30UI.state().actor;return {x:a.x,z:a.z,y:a.y}}''');assert abs(z['x']-3)<.001 and abs(z['z']-4)<.001,z
 page.evaluate('''()=>{Xodo30UI.end();mutate(()=>P.objects.push(piece('box','bloqueio',3,.05,4,2,2,2,'#888888')));$('v30start').click()}''');page.locator('#v32continue').click();page.wait_for_timeout(200);z2=page.evaluate('''()=>{let a=Xodo30UI.state().actor;return {x:a.x,z:a.z,y:a.y}}''');assert abs(z2['x'])<.001 and abs(z2['z']+4)<.001,z2;print('edited resume',z,z2,flush=True);page.close();b.close()
(root/'testes'/'modular-e-retomada.json').write_text(json.dumps({'hosted':q,'editedResume':z,'blockedResumeFallsBack':z2},indent=2))
