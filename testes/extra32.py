from playwright.sync_api import sync_playwright
from pathlib import Path
import json,mimetypes, time
root=Path(__file__).resolve().parents[1];res={}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1000,'height':700});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.context.set_offline(True);page.set_content((Path(__file__).resolve().parents[1]/'offline'/'XODO_V32_Offline.html').read_text(),wait_until='load');page.wait_for_timeout(300)
 # actual pixel-level occlusion, no shadows, whole frame comparison
 out=page.evaluate('''()=>{P={version:1,name:'Oclusão',area:10,objects:[],textures:[],assets:[],environment:{shadows:false}};let floor=piece('slab','Piso',0,0,0,10,.05,10,'#82bc74'),wall=piece('wall','Parede',0,.05,0,6,3,.3,'#9999aa');floor.terrainBase=true;P.objects=[floor,wall];sel=null;yaw=0;pitch=.62;zoom=1;panX=panY=0;render();let base=ctx.getImageData(0,0,cv.width,cv.height).data;let profile=Xodo30Runtime.profiles[1];function diff(z){P.objects=[floor,wall,...Xodo32.actorPieces({actor:{x:0,y:.05,z},profile})];render();let a=ctx.getImageData(0,0,cv.width,cv.height).data,n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==base[i]||a[i+1]!==base[i+1]||a[i+2]!==base[i+2])n++;return n}let hidden=diff(-1),visible=diff(1);P.objects=[floor,wall];return {hidden,visible,backend:Xodo32Render.backend}}''');print('occlusion',out,flush=True);assert out['hidden']==0 and out['visible']>30;res['occlusion']=out
 # actual generator: crosses, edge and random line lengths; use actual compiler and portal.
 out=page.evaluate('''()=>{let seed=12345,rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),r=0,pairs=0,bad=[];for(let k=0;k<300;k++){let a=k%2?20:30,n=a/2;P.area=a;let p=Xodo18Engine.portal(0,n,180,a,{edge:'south'}),ls=[];for(let j=0;j<6;j++){let x=Math.round((rand()-.5)*(a-4)*4)/4,z=Math.round((rand()-.5)*(a-4)*4)/4,t=Math.round((rand()-.5)*(a-4)*4)/4;ls.push({id:'l'+j,a:[x,z],b:j%2?[x,t]:[t,z],h:1.5+j*.2,w:.25,kind:'wall',material:'stone'})}let os=[...Xodo20.perimeterPieces(a,.05,p),...Xodo20.portalPieces(p,.05),...Xodo20.compile(ls,a,.05,p)];for(let i=0;i<os.length;i++){if(!within(os[i]))bad.push([k,'outside']);for(let j=i+1;j<os.length;j++){pairs++;if(Xodo32Geometry.overlap(os[i],os[j]))bad.push([k,'overlap',os[i].name,os[j].name])}}r+=os.length}return {cases:300,pairs,pieces:r,bad:bad.slice(0,20),failures:bad.length}}''');print('generator',out,flush=True);res['generator']=out;assert not out['failures']
 # A wall interrupted by a manually placed ramp must not disappear entirely.
 out=page.evaluate('''()=>{P={version:1,name:'Recorte',area:20,objects:[],textures:[],assets:[],plan:[{id:'wall',a:[-7,0],b:[7,0],w:.25,h:2,kind:'wall',material:'stone'}],portal:null};let fl=piece('slab','Piso',0,0,0,20,.05,20,'#88bb66');fl.terrainBase=true;let ramp=piece('ramp','Rampa',0,.05,0,2,1.2,2,'#99bbdd',90);P.objects=[fl,ramp];sync();Xodo17.generate();let os=P.objects.filter(o=>o.planLineId==='wall');return {pieces:os.length,span:os.reduce((n,o)=>n+o.w,0),ramp:!!P.objects.find(o=>o.id===ramp.id),overlap:os.some(o=>overlap(o,ramp)),message:$('status').textContent}}''');print('partial',out,flush=True);res['partial']=out;assert out['pieces']>=2 and out['span']>8 and out['ramp'] and not out['overlap']
 # sky change, undo, export
 out=page.evaluate('''()=>{let old=Xodo32.environment().sky;$('v32sky').value='#334488';$('v32lightapply').click();let w=Xodo30Runtime.exportWorld(P),changed=w.world.environment.sky;$('v32undo').click();return {changed,restored:Xodo32.environment().sky===old,exported:!!w.world.environment}}''');assert out['changed']=='#334488' and out['restored'];res['light']=out
 # representative catalog screenshot on desktop
 page.evaluate('''async()=>{loadLocalCatalog(await v12CatalogGet('v31island'));setView('iso');zoom=1.1;panX=panY=0;draw()}''');page.wait_for_timeout(400);page.screenshot(path=str(root/'testes'/'ilha-pc.png'));res['errors']=errors;assert not errors;page.close()
 # hosted edition: routes serve the real files locally without a remote server. Browser policy may block navigation.
 page=b.new_page(viewport={'width':1366,'height':768});requests=[];errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def handler(route):
  from urllib.parse import urlparse,unquote
  path=unquote(urlparse(route.request.url).path).lstrip('/') or 'index.html';f=root/path
  if f.is_file():requests.append(path);route.fulfill(status=200,content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream',body=f.read_bytes())
  else:route.fulfill(status=404,body='not found')
 page.route('http://localhost:8765/**',handler)
 try:
  page.goto('http://localhost:8765/index.html',wait_until='load',timeout=15000);page.wait_for_function('window.Xodo32 && Xodo32Render.active',timeout=10000)
  q=page.evaluate('''async()=>{let a=await v12CatalogGet('v31island'),b=await v12CatalogGet('sala_0_0');loadLocalCatalog(a);return {a:a.area,b:b.area,valid:validProject(a),hosted:window.XodoHosted,desktop:document.body.classList.contains('v32desktop')}}''');q['actualRequests']=requests;q['errors']=errors;assert q['valid'] and q['a']==30 and q['hosted'] and any(x.startswith('mundos/') for x in requests) and any(x.startswith('comodos/') for x in requests) and not errors;res['hosted']=q;print('hosted OK',flush=True)
 except Exception as e:res['hosted']={'notValidated':str(e)[:500],'requests':requests,'errors':errors};print('hosted blocked',str(e)[:200],flush=True)
 page.close();b.close()
(root/'testes'/'extras.json').write_text(json.dumps(res,indent=2));print('done')
