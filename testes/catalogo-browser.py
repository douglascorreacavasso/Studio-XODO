from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,base64
root=Path(__file__).resolve().parents[1]
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for label,w,h,touch in [('PC',1366,768,False),('Celular vertical',390,844,True),('Celular horizontal',844,390,True)]:
  page=b.new_page(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1,accept_downloads=True)
  errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
  # Administrator blocks direct file:// navigation here. Run the exact local modules
  # inline and supply the real lazy-pack and thumbnail bytes via a test bridge.
  html=(root/'catalogo.html').read_text()
  html=re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',html)
  html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m[1]).read_text().replace('</script>','<\\/script>')+'</script>',html)
  packs={f.name:f.read_text() for f in (root/'catalogo').glob('pack_*.js')}
  images={f.name:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'catalogo'/'miniaturas').glob('*.webp')}
  bridge="<script>const testPacks="+json.dumps(packs)+",testImages="+json.dumps(images)+";const ap=document.head.append.bind(document.head);document.head.append=function(s){let k=s.src?.split('/').pop();if(testPacks[k]){s.removeAttribute('src');s.textContent=testPacks[k];ap(s);queueMicrotask(()=>s.onload?.());}else ap(s)};let ip=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{get:ip.get,set(v){ip.set.call(this,testImages[v.split('/').pop()]||v)}});</script>"
  html=html.replace('</head>',bridge+'</head>');page.set_content(html,wait_until='load');page.wait_for_selector('#v12cards .v12card')
  assert page.locator('#v12cards .v12card').count()==12
  assert '300 de 300' in page.locator('#v12count').inner_text()
  page.locator('#v12search').fill('Floresta de Cristal');assert page.locator('#v12cards .v12card').count()==5
  data=page.evaluate("async()=>{let p=await v12CatalogGet('m4_0');return {id:p.id,count:p.blocks.length,workspace:p.workspace,first:p.blocks[0].type}}")
  assert data['id']=='m4_0' and data['count']>20 and data['workspace']['width']==15
  with page.expect_download() as download:page.locator('#v12cards button').filter(has_text='Baixar JSON').first.click()
  downloaded=json.loads(Path(download.value.path()).read_text());assert downloaded['id']=='m4_0' and len(downloaded['blocks'])==data['count']
  page.locator('#v12search').fill('');page.locator('#v12modeRoom').click();assert '400 de 400' in page.locator('#v12count').inner_text()
  page.locator('#v12theme').select_option('piscina');assert '20 de 400' in page.locator('#v12count').inner_text()
  page.locator('#v12next').click();assert page.locator('#v12cards .v12card').count()==8
  page.evaluate("Promise.all(Array.from(document.images).map(i=>i.decode().catch(()=>{})))")
  sizes=page.evaluate("()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,images:[...document.images].filter(i=>i.naturalWidth>0).length,dialog:document.getElementById('v12cat').getBoundingClientRect().width})")
  assert sizes['scroll']<=sizes['w']+1 and sizes['images']==8 and sizes['dialog']<=sizes['w']
  assert not errors,errors
  results.append(dict(device=label,viewport=[w,h],search=True,filters=True,pagination=True,packLoad=True,download=True,images=sizes['images'],horizontalOverflow=False,errors=errors,scope='Catálogo em Chromium com módulos e arquivos reais incorporados pelo harness; navegação file:// bloqueada; sem WebGL'))
  page.close()
 b.close()
(root/'testes'/'catalogo-browser.json').write_text(json.dumps(results,ensure_ascii=False,indent=2));print(json.dumps(results,ensure_ascii=False))
