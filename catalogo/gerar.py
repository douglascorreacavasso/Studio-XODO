from pathlib import Path
import json, re, ast, random, math, collections, hashlib
ROOT=Path(__file__).resolve().parent
# Source extracted from the actual V3 review notebook, IDs preserved.
source=ROOT/'fonte.json'
if not source.exists():
 s=Path('/mnt/data/xodo_v3_pack/XODO_Revise_e_Feedback_V3.html').read_text()
 def arr(k): return ast.literal_eval(re.search(r'const '+k+r'=(\[.*?\]);',s).group(1))
 m=re.search(r'const ROOM_SPEC=(\{.*?\}), WORLD_SPEC=(\[.*?\]);',s)
 source.write_text(json.dumps(dict(RT=arr('RT'),RS=arr('RS'),WT=arr('WT'),ROOM_SPEC=json.loads(m[1]),WORLD_SPEC=json.loads(m[2])),ensure_ascii=False,indent=2))
S=json.loads(source.read_text()); RT,RS,WT=S['RT'],S['RS'],S['WT']; specs=S['ROOM_SPEC']; ws=S['WORLD_SPEC']
# Original palettes, not copies of stock textures.
palettes=['e9d9f6 f5b6da a58acb 70d7cf','d9bf9e a9764f 79553e e8c991','222d53 7389d9 97dff9 f5caff','43475b 8e9aaf efac63 73c6cb','69835a a9ce7c 82664c f5c7a0','5a97bb 9ed9ed e0f5f8 4d7da4','f5b9da ffe0ac c18ae0 fef3e7','5e6c9c 82e5df b7a3f3 edfaff','d7c4ba f6e0c3 b58c86 98ab94','d6d9e2 f4f4ed 81909e c9b9d5','b98978 73aba2 f1c96f 643f62','c3a0f3 ffa6bb 72d6ed ffe29a','535866 858c93 c7a56a 313d4c','46305f aa83e2 f4bcff 8ceadd','be9755 f7df83 e98b62 f9edd2','242842 5b5890 9b8add 72dbeb','b3c9ef e9f4ff d3b8ec a3e2e0','5a505b 93808a 76628c b4abb2','c2b09a e7d3c0 9b5b59 718c72','b2a0e9 f7a57f 78c9d2 f0dc85']
P=[['#'+x for x in a.split()] for a in palettes]
# Theme-specific palette indexes; same room style never changes physical scale.
WSTYLE=[4,15,5,6,7,14,16,17,1,12,2,4,13,11,5,3,15,4,9,5,13,12,5,5,19,15,5,11,1,13,19,14,3,13,18,17,1,4,7,2,6,10,16,9,4,5,3,15,12,5,4,12,16,13,19,3,17,14,4,19]
VAR=['coleta com desafio','quebra-cabeça','travessia e clima','encontro/combate','missão rara']

def rnd(x):return round(x,6)
class Scene:
 def __init__(self,id,name,w,d,p):
  self.id=id;self.name=name;self.w=w;self.d=d;self.p=p;self.blocks=[];self.walls={};self.groups={};self.g=None
 def group(self,name):
  self.g='g'+str(len(self.groups));self.groups[self.g]={'id':self.g,'name':name};return self.g
 def add(self,x,y,z,w,h,d,color=None,type='rect',mat='solid',wall=None,**kw):
  b=dict(key=f'{self.id}_p{len(self.blocks)}',x=rnd(x-.5),y=rnd(y),z=rnd(z-.5),sizeX=rnd(w),sizeY=rnd(h),sizeZ=rnd(d),rotation=0,type=type,color=color or self.p[1],materialType=mat,groupId=self.g,**kw)
  if wall:b['wallId']=wall
  self.blocks.append(b);return b
 def wall(self,name,x,y,z,w,h,d):
  self.group(name);self.walls[name]={'name':name,'baseColor':self.p[1],'dataUrl':None};self.add(x,y,z,w,h,d,self.p[1],wall=name)
 def floor(self):self.group('Fundação');self.add(0,0,0,self.w*3,.15,self.d*3,self.p[0])
 def fixture(self,kind,x,z,s=1,y=.15,variant=0):
  # Every module is actual geometry, with local bounding box ~ 2.6s × 2.6s.
  self.group(kind);a,b,c,e=self.p
  def f(X,Y,Z,W,H,D,col=b,t='rect',m='solid',**kw):return self.add(x+X*s,y+Y*s,z+Z*s,W*s,H*s,D*s,col,t,m,**kw)
  def bench():
   for X in [-.78,.78]:
    for Z in [-.42,.42]:f(X,0,Z,.18,.66,.18,c)
   f(0,.66,0,2,.15,1.2,b)
  def shelf():
   for X in [-.92,.92]:f(X,0,0,.13,2,.68,c)
   for Y in [.08,.65,1.23,1.85]:f(0,Y,0,1.71,.12,.68,b)
   for i in range(4):f(-.65+i*.43,.77,0,.26,.4,.45,[a,e,c,b][i])
  def pool():
   f(0,0,0,2.5,.12,2.1,c)
   for X in [-1.18,1.18]:f(X,.12,0,.14,.52,2.1,b)
   for Z in [-.98,.98]:f(0,.12,Z,2.22,.52,.14,b)
   f(0,.12,0,2.22,.32,1.82,'#72cced','water','water',opacity=.64,liquid=True)
   for i in range(3):f(0,0,1.21+i*.32,.65,.55-i*.17,.32,e)
  def tree():
   f(0,0,0,.4,1.05,.4,'#805c43','cylinder');f(0,1.05,0,1.5,1.12,1.4,b,'sphere')
  def stairs():
   for i in range(5):f(-.96+i*.48,0,0,.48,.22*(i+1),1.2,[b,c,e][i%3])
  def tower():
   f(0,0,0,1.7,.24,1.7,c,'cylinder');f(0,.24,0,1.2,1.65,1.2,b,'cylinder');f(0,1.89,0,1.65,.22,1.65,e,'cylinder');f(0,2.11,0,1.5,.82,1.5,c,'cone')
  def bridge():
   for X in [-.94,.94]:f(X,0,0,.22,.52,1.3,c)
   f(0,.52,0,2.45,.16,1.25,b)
   for X in [-1,0,1]:
    for Z in [-.57,.57]:f(X,.68,Z,.1,.38,.1,c)
   for Z in [-.57,.57]:f(0,1.06,Z,2.1,.12,.1,e)
  def gate():
   for X in [-.78,.78]:f(X,0,0,.24,1.7,.35,c)
   f(0,1.7,0,1.8,.25,.35,b);f(0,1.95,0,.55,.23,.35,e,'rect','light',lightIntensity=.4)
  def altar():
   f(0,0,0,1.5,.22,1.4,c);f(0,.22,0,.65,.9,.65,b);f(0,1.12,0,.55,.65,.55,e,'cone','light',lightIntensity=.25)
  def plant():
   f(0,0,0,.72,.38,.72,c,'cylinder');f(0,.38,0,.14,.6,.14,'#668451','cylinder');f(0,.98,0,.7,.4,.7,b,'sphere');f(0,1.38,0,.45,.22,.45,e,'sphere')
  if kind in ('cama','repouso'):
   f(0,0,0,1.55,.23,2.2,c);f(0,.23,0,1.4,.22,2.05,b);f(0,.45,-.65,1.05,.18,.6,e,'rounded',roundness=.07)
   f(0,.23,-1.10,1.55,.75,.08,c)
  elif kind in ('bancada','mesa','oficina','estação','laboratório','arquivo','mercado','bilheteria','controle','oficina de criação'):
   bench();f(0,.81,-.25,.8,.47,.14,c);f(0,1.28,-.25,.65,.16,.14,e,'rect','light',lightIntensity=.25)
  elif kind in ('estante','livros','depósito','estoque','armazém','galeria','museu'):shelf()
  elif kind in ('piscina','tanque','lago','lagoa','mar','canal','rio','oásis','recife','drenagem','bomba'):pool()
  elif kind in ('árvore','bosque','bambu','pomar','floresta','vegetação'):tree()
  elif kind in ('horta','estufa','canteiro','plantas','curral'):
   f(0,0,0,2.4,.18,2.1,c)
   for X in [-.7,0,.7]:
    for Z in [-.65,.55]:f(X,.18,Z,.4,.38,.4,b,'cylinder');f(X,.56,Z,.47,.42,.47,e,'sphere')
  elif kind in ('escada','montanha','duna','pico','terraço','cume','patamar','trilha','cratera'):stairs()
  elif kind in ('torre','silo','antena','cúpula','domo','mirante','farol','telescópio'):tower()
  elif kind in ('ponte','passarela','píer','doca','cais','balsa','atracadouro'):bridge()
  elif kind in ('portal','portão','eclusa','túnel','entrada','saída','gruta','caverna','abrigo','cabana','pavilhão','tenda','refúgio'):gate()
  elif kind in ('altar','núcleo','reator','cristal','mineral','veio','bateria','energia','painel solar','terminal'):altar()
  elif kind in ('rampa','circuito','pista','reta','curva','corrida'):
   f(-.65,0,0,1.1,.65,1.4,b,'ramp');f(.65,0,0,1.2,.18,1.4,c);f(.65,.18,0,.7,.15,.7,e)
  elif kind in ('esteira','trilho','logística','carga','elevador','guincho'):
   f(0,0,0,2.45,.35,1.15,c);f(0,.35,0,2.45,.12,1.15,b,'rect','conveyor',conveyorSpeed=.5+variant*.12,directionAngle=0,conveyorDirection='east');f(-.65,.47,0,.4,.35,.4,e)
  elif kind in ('instrumento','música','teclado','tambor','som','acústica'):
   f(0,0,0,2.1,.36,.9,c)
   for i in range(7):f(-.81+i*.27,.36,0,.22,.22,.72,[b,e,a][i%3])
  elif kind in ('brinquedo','parque','arena','circo','atração','mola'):
   f(-.62,0,0,.84,.85,.84,b,'sphere');f(.63,0,0,.85,.5,.85,c,'cylinder');f(.63,.5,0,.6,.63,.6,e,'cone')
  elif kind in ('coluna','pilar','ruína','templo','castelo','salão','palácio','praça','monumento'):
   for X in [-.83,.83]:f(X,0,0,.44,1.65,.44,c,'cylinder');f(X,1.65,0,.62,.2,.62,b)
   f(0,0,.65,.8,.4,.72,e)
  elif kind in ('parede','labirinto','cruzamento','interruptor','puzzle'):
   f(0,0,-.62,2.2,1.05,.16,b);f(-.94,0,.12,.18,1.05,1.3,c);f(.7,0,.55,.5,.3,.5,e)
  elif kind in ('pedra','sucata','ilha','plataforma','bloco','neve','gelo','areia','recursos','dobra'):
   f(0,0,0,2.15,.22,1.8,c,'rounded',roundness=.08);f(-.6,.22,.25,.66,.52,.64,b,'tri');f(.55,.22,-.2,.72,.38,.7,e,'cylinder')
  elif kind in ('luz','luminária'):
   f(0,0,0,.55,.15,.55,c,'cylinder');f(0,.15,0,.16,.72,.16,b,'cylinder');f(0,.87,0,.6,.43,.6,e,'cone','light',lightIntensity=.4)
  elif kind in ('planta','flor'):plant()
  elif kind=='engrenagem':
   f(0,0,0,1.5,.35,1.5,c,'cylinder');f(0,.35,0,.64,.15,.64,e,'cylinder')
   for i in range(4):
    a0=i*math.pi/2;f(.86*math.cos(a0),0,.86*math.sin(a0),.22,.35,.22,b)
  elif kind in ('triângulo','dobra'):
   f(-.65,0,0,1.05,.9,1.05,b,'tri');f(.65,0,0,1.05,.4,1.05,e,'rounded',roundness=.06)
  elif kind=='lava':
   f(0,0,0,2.4,.15,2.0,c);f(0,.15,0,2.1,.18,1.72,'#f87537','rect','lava',opacity=.84)
  elif kind in ('casa','rua'):
   f(0,0,0,1.8,.18,1.6,c);f(0,.18,0,1.6,1.1,1.4,b);f(0,1.28,0,1.8,.6,1.55,e,'tri')
  
  else:
   f(0,0,0,1.7,.3,1.45,c);f(-.5,.3,0,.55,.7,.65,b);f(.45,.3,0,.55,.45,.65,e,'cylinder')
 def payload(self,meta):return dict(id=self.id,name=self.name,formatVersion=12,workspace={'width':self.w,'depth':self.d,'scale':3},namedWalls=self.walls or {'Parede 1':{'name':'Parede 1','baseColor':self.p[1],'dataUrl':None}},groupDefs=self.groups,blocks=self.blocks,**meta)
# 20 dedicated room functions, fixtures spaced to keep center circulation.
ROOM_KINDS=[['cama','portal','luz','mesa'],['bancada','depósito','mesa','tanque'],['mesa','estante','puzzle','terminal'],['oficina','esteira','depósito','bancada'],['horta','lago','árvore','ponte'],['brinquedo','túnel','rampa','plataforma'],['escada','rampa','ponte','circuito'],['estante','livros','mesa','arquivo'],['teclado','tambor','som','bancada'],['repouso','luz','planta','mesa'],['tanque','passarela','recife','bancada'],['telescópio','cúpula','mirante','terminal'],['laboratório','tanque','terminal','puzzle'],['galeria','altar','museu','luz'],['pista','rampa','mola','túnel'],['piscina','escada','rampa','plataforma'],['torre','escada','patamar','portal'],['ponte','pilar','rampa','mirante'],['labirinto','interruptor','parede','portal'],['doca','trilho','carga','guincho']]
# 60 themes: four theme-specific sectors each. Source descriptions are retained separately.
WK=[['horta','estufa','canal','depósito'],['praça','casa','terraço','estação'],['doca','ilha','ponte','reator'],['portal','esteira','bancada','estoque'],['árvore','trilha','cristal','gruta'],['oásis','duna','templo','painel solar'],['plataforma','ilha','trilho','torre'],['caverna','túnel','arquivo','núcleo'],['praça','estante','casa','arquivo'],['portal','oficina','sucata','saída'],['domo','cratera','estufa','antena'],['lago','passarela','ilha','bomba'],['escada','trilha','instrumento','pico'],['areia','parque','torre','depósito'],['domo','túnel','tanque','mirante'],['portal','engrenagem','patamar','torre'],['estação','plataforma','túnel','terminal'],['curral','horta','silo','oficina'],['portal','galeria','arquivo','praça'],['areia','mar','pedra','píer'],['praça','torre','ponte','salão'],['plataforma','sucata','oficina','depósito'],['portal','gelo','bancada','tanque'],['doca','balsa','tenda','depósito'],['praça','pilar','puzzle','altar'],['praça','trilha','árvore','refúgio'],['eclusa','túnel','domo','doca'],['portal','arena','oficina','torre'],['portal','estante','passarela','arquivo'],['plataforma','lava','ponte','núcleo'],['praça','casa','bloco','parque'],['plataforma','pilar','ponte','mirante'],['portal','bateria','canal','estação'],['portal','laboratório','esteira','núcleo'],['portão','lago','bambu','pavilhão'],['escada','gruta','ponte','pico'],['portal','coluna','escada','cúpula'],['areia','bosque','lagoa','montanha'],['portal','trilho','elevador','cristal'],['portal','doca','passarela','controle'],['portal','labirinto','cruzamento','saída'],['praça','atração','circuito','bilheteria'],['plataforma','gelo','cabana','cume'],['dobra','ponte','triângulo','oficina'],['eclusa','plantas','canal','laboratório'],['rio','luz','ponte','doca'],['portal','engrenagem','esteira','altar'],['lago','trilha','ilha','gruta'],['rua','casa','drenagem','abrigo'],['areia','recife','domo','tanque'],['pomar','terraço','mercado','depósito'],['elevador','túnel','esteira','oficina'],['ilha','ponte','cama','mirante'],['portal','galeria','puzzle','portal'],['estação','reta','curva','altar'],['cais','guincho','trilho','armazém'],['portal','pilar','terminal','núcleo'],['praça','escada','torre','salão'],['praça','canteiro','gruta','refúgio'],['portal','ilha','ruína','saída']]
assert len(WK)==60

def room(ti,si):
 t,style=RT[ti],RS[si];w=2+(ti+si)%5;d=2+(ti*3+si)%5;W=w*3;D=d*3;scene=Scene(f'sala_{ti}_{si}',f'{t} {style}',w,d,P[si]);scene.floor();raised=(ti+si)%6==0;level=.45 if raised else .15;scene.blocks[0]['sizeY']=level;h=2.4+.15*(si%5);th=.15+.025*(si%3)
 scene.wall('Parede norte',0,level,-D/2+th/2,W,h,th);scene.wall('Parede oeste',-W/2+th/2,level,th/2,th,h,D-th)
 # Four fixtures with a clear center passage. Variation changes distribution/scale and furniture finish.
 slots=[(-W*.24,-D*.24),(W*.24,-D*.24),(-W*.24,D*.24),(W*.24,D*.24)]
 scale=min(W,D)/6*.62*(.9+.045*(si%5));scale=min(scale,1.3)
 for k,kind in enumerate(ROOM_KINDS[ti]):
  x,z=slots[(k+si%4)%4];scene.fixture(kind,x,z,scale,y=level,variant=si%5)
 # front access reserved, no enclosing wall; optional raised display along outer edge.
 return scene.payload(dict(kind='room',category=t,style=style,description=f"{t.capitalize()} no estilo {style}, com base de {w} × {d} U Xodó, fundação {'elevada' if raised else 'térrea'} e duas paredes de {h:.2f} blocos e quatro conjuntos editáveis: "+', '.join(ROOM_KINDS[ti])+'. Corredor central e frente abertos.',sourceSpec=specs[t],objective=specs[t][2],construction=f'Fundação, paredes nomeadas, módulos {", ".join(ROOM_KINDS[ti])}; estilo {style}; rotação de distribuição {si%4}.',sourceRule='elevada' if (ti+si)%6==0 else 'térrea'))

def world(ti,v):
 name=WT[ti];p=P[WSTYLE[ti]];scene=Scene(f'm{ti}_{v}',f'{name} — {VAR[v]}',15,15,p);scene.floor()
 # 4 quadrants, each with four fixtures, and a 3-unit-wide cross corridor. No blocking of main paths.
 labels=ws[ti][1].split(', ');kind=WK[ti];centers=[(-11,-11),(11,-11),(-11,11),(11,11)]
 scene.group('Rotas principais');scene.add(0,.15,0,3,.035,44.4,p[2]);scene.add(-12,.15,0,21,.035,3,p[2]);scene.add(12,.15,0,21,.035,3,p[2]);
 for q,(cx,cz) in enumerate(centers):
  scene.group('Setor '+labels[q]);scene.add(cx,.15,cz,17,.1,17,p[1]);
  # main landmark and three secondary modules; the five modes affect actual arrangement.
  scene.fixture(kind[q],cx,cz,2.15+.1*v,y=.25,variant=v)
  positions=[(-5.6,-5.6),(5.6,-5.6),(-5.6,5.6),(5.6,5.6)]
  secondary=[kind[(q+1)%4],['depósito','puzzle','ponte','arena','altar'][v],['recursos','interruptor','escada','brinquedo','cristal'][v]]
  for j,k in enumerate(secondary):
   dx,dz=positions[(j+v+q)%4];scene.fixture(k,cx+dx,cz+dz,1.1+.12*((ti+j+v)%3),y=.25,variant=v)
 # distinct gateways and mission endpoints away from corridor; central path remains open.
 scene.fixture('portal',-4,20,1.0,variant=v);scene.fixture('portal',4,-20,1.0,variant=v)
 # actual variant marker: five modules along an off-route strip, separate from sectors.
 scene.fixture(['depósito','puzzle','rampa','arena','altar'][v],0,0.0,.75,y=.185,variant=v) if False else None
 return scene.payload(dict(kind='world',category=name,variant=v+1,description=f'{name}: {ws[ti][0]}. Mundo de 15 × 15 U, com quatro setores ({ws[ti][1]}), interligados por corredores em cruz. Variante {v+1}: {VAR[v]}, com módulos de {secondary[1]} e {secondary[2]} em cada setor. Entrada sul e retorno norte.',construction=f'Fundação de 45 × 45 blocos internos; quatro plataformas de 17 × 17; módulos centrais {", ".join(kind)}; rota em cruz e dois portais decorativos. Cada conjunto pode ser editado.',objective=ws[ti][2]+'; '+VAR[v],regions=[dict(name=label,center=list(centers[q]),landmark=kind[q]) for q,label in enumerate(labels)],sourceSpec=ws[ti],entry=[-4,20],exit=[4,-20],missionStatus='proposta: interações do jogo não implementadas'))

if __name__=='__main__':
 allsc=[world(t,v) for t in range(60) for v in range(5)]+[room(t,s) for t in range(20) for s in range(20)]
 # assign selected surface patterns by style/theme; image resolution occurs only when a scenario is opened.
 patterns=['tile_square','wood_stripes','neon_mineral','cave_ore','camo_grass','shallow_water','candy_gloss','crystal_field','parquet_beige','tile_hex','brick_orange','candy_gloss','cobble_dark','marble_violet','sand_road','electric_void','ice_floe','cobble_dark','wood_rings','tile_hex']
 for sc in allsc:
  sty=RS.index(sc['style']) if sc['kind']=='room' else WSTYLE[WT.index(sc['category'])]
  sc['blocks'][0]['patternId']=patterns[sty]
  if sc['kind']=='world':
   for b in sc['blocks']:
    if sc['groupDefs'][b['groupId']]['name'].startswith('Setor '): b['patternId']=patterns[(sty+2)%20]
 # Store in separate packs, loaded on demand via classic scripts, also works file://.
 index=[]
 for i in range(0,len(allsc),20):
  pack=allsc[i:i+20];filename=f'pack_{i//20:02}.js';(ROOT/filename).write_text('XodoCatalogRegister('+json.dumps(pack,ensure_ascii=False,separators=(',',':'))+');',encoding='utf8')
  for s in pack:
   entry={k:v for k,v in s.items() if k not in ['blocks','namedWalls','groupDefs']};entry['pieceCount']=len(s['blocks']);entry['pack']=filename;entry['palette']=list(dict.fromkeys(b['color'] for b in s['blocks']))[:6];index.append(entry)
 (ROOT/'indice.json').write_text(json.dumps(index,ensure_ascii=False,indent=2),encoding='utf8');(ROOT/'indice.js').write_text('window.XODO_CATALOG='+json.dumps(index,ensure_ascii=False,separators=(',',':'))+';',encoding='utf8')
 print('total',len(allsc),'pieces',sum(len(s['blocks']) for s in allsc),'min/max',min(len(s['blocks']) for s in allsc),max(len(s['blocks']) for s in allsc))
