from playwright.sync_api import sync_playwright
from pathlib import Path
import json, threading, http.server, functools, re
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for name,w,h,touch in [('Desktop',1366,768,False),('Celular vertical',390,844,True),('Celular horizontal',844,390,True)]:
  page=b.new_page(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1)
  page.route('https://**/*',lambda route:route.abort())
  # Use the real local markup and modules inline, because direct navigation is blocked in this test environment.
  html=(root/'index.html').read_text()
  html=re.sub(r'<script[^>]+src="https://[^"]+"[^>]*></script>', '', html)
  html=re.sub(r'<link[^>]+href="https://[^"]+"[^>]*>', '', html)
  html=re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>', lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html)
  html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text().replace('</script>','<\\/script>')+'</script>',html)
  page.set_content(html,wait_until='load')
  status=page.locator('#m9status').inner_text(); warning=page.locator('#m9error').is_visible()
  data=page.evaluate('''()=>{let c=document.createElement('canvas');c.width=c.height=16;let x=c.getContext('2d');x.fillStyle='#ff0000';x.fillRect(0,0,8,16);x.fillStyle='#0000ff';x.fillRect(8,0,8,16);let out=document.createElement('canvas');out.width=out.height=8;let d=out.getContext('2d');d.drawImage(c,8,0,8,16,0,0,8,8);let pixel=Array.from(d.getImageData(4,4,1,1).data);let gl=document.createElement('canvas').getContext('webgl');return {cropPixel:pixel,webglContext:!!gl,viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,qa:!!window.XodoQA}}''')
  assert data['cropPixel']==[0,0,255,255] and data['qa'] and warning and 'falhou' in status
  results.append({'device':name,'width':w,'height':h,'externalDependencies':'bloqueadas propositalmente para teste de falha','diagnostic':status,'warningVisible':warning,**data})
  page.close()
 b.close()
server.shutdown();(root/'testes'/'browser.json').write_text(json.dumps(results,ensure_ascii=False,indent=2));print(json.dumps(results,ensure_ascii=False))
