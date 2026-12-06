import json,math,random,shutil,os,collections
from pathlib import Path
from PIL import Image,ImageDraw
src=dst=Path(__file__).resolve().parents[1] # execute em uma cópia do projeto
(dst/'testes').mkdir(exist_ok=True); (dst/'offline').mkdir(exist_ok=True)
cat=json.loads((src/'catalogo.json').read_text()); worlds={}; stats=[]
PAL=[('#78a45a','#85918e','#c49b64','#6ec8d7','#d6a1b2'),('#7e899b','#a5c4d2','#9bb7ec','#75e6ed','#cab9e6'),('#786d91','#676582','#bc9adb','#f1a66e','#65d9d0'),('#b19a65','#9c7860','#e7ba73','#e76c45','#75d7cc'),('#639c7c','#697b81','#d0b378','#50c4d0','#e9a9b2'),('#6f7d8d','#657581','#e3b46a','#62cfe5','#d48bb7')]
PAT=['v33_grass','v33_ice','v33_moss','v33_sand','v33_grass','v33_metal']
WALL=['v33_stone','v33_icebrick','v33_ruin','v33_sandstone','v33_stone','v33_metal']
def intersects(a,b):
 return abs(a['x']-b['x'])<(a['w']+b['w'])/2-1e-6 and abs(a['z']-b['z'])<(a['d']+b['d'])/2-1e-6 and a['y']<b['y']+b['h']-1e-6 and b['y']<a['y']+a['h']-1e-6
class Build:
 def __init__(self,m,k,kind):
  self.m=m;self.k=k;self.kind=kind;self.r=random.Random(7313+k*193);self.area=20 if kind=='simple' else 30;self.n=self.area/2;self.os=[];self.pal=PAL[k%6];self.pattern=PAT[k%6];self.wall=WALL[k%6];self.portal=None;self.reg=[];self.routes=[];self.reject=0;self.difficulty=1 if kind=='simple' else 2+k%5
 def add(self,t,n,x,y,z,w,h,d,c=None,pat=None,rule=None,**kw):
  o=dict(id=f"{self.m['id']}_33_{len(self.os)+1}",type=t,name=n,x=round(x,5),y=round(y,5),z=round(z,5),w=round(w,5),h=round(h,5),d=round(d,5),color=c or self.pal[1],rot=0,textures={},mass=1,friction=.5,durability=100,body='static',tileSize=1,tileMode='repeat',**kw)
  if pat:o['patternId']=pat
  if rule:o['rule']=rule
  if abs(x)+w/2>self.n+1e-6 or abs(z)+d/2>self.n+1e-6 or y<0 or any(intersects(o,b) for b in self.os):self.reject+=1;return None
  self.os.append(o);return o
 def box(self,n,x,y,z,w,h,d,**kw):return self.add('box',n,x,y,z,w,h,d,**kw)
 def slab(self,n,x,y,z,w,d,h=.2,**kw):return self.add('slab',n,x,y,z,w,h,d,**kw)
 def floor(self):self.slab('Terreno de base',0,0,0,self.area,self.area,.3,c=self.pal[0],pat=self.pattern,terrainBase=True)
 def border(self,y=.3,h=1.2,gap=True):
  n=self.n; t=.25
  for x,z,w,d in [(0,-n+t/2,2*n,t),(-n+t/2,0,t,2*n-2*t),(n-t/2,0,t,2*n-2*t)]+([(-n/2-.55,n-t/2,n-1.1,t),(n/2+.55,n-t/2,n-1.1,t)] if gap else [(0,n-t/2,2*n,t)]): self.box('Proteção do perímetro',x,y,z,w,h,d,pat=self.wall)
 def gate(self,x,z,y,edge=None):
  # independent frame, above support; portal elevation relative to base top
  self.portal=dict(id='world-entry',name='Entrada e saída',kind='bidirectional',destination='home',edge=edge,x=x,z=z,angle=180,width=1.65,height=2.1,thickness=.18,elevation=round(y-.3,4),spawn=dict(x=x,z=z-.55,y=y,yaw=180),boundary=False)
  for q in [-.91,.91]:self.box('Portal · ombreira',x+q,y,z,.18,2.1,.18,c='#75d9de')
  self.box('Portal · verga',x,y+2.1,z,2,.18,.18,c='#75d9de')
 def chest(self,x,y,z,l=0):
  self.add('rounded','Baú · '+str(12+self.k%38)+' X$',x,y,z,.64,.48,.5,c='#bc793e',pat='v33_wood',rule={'action':'collect','trigger':'touch','solid':False,'rewardCoins':12+self.k%38},economy={'coins':12+self.k%38,'once':True},availability={'minLevel':l})
 def book(self,x,y,z,l=8):self.box('Livro · conhecimento '+str(self.k%400+1),x,y,z,.42,.12,.55,c='#a993e2',rule={'action':'collect','solid':False},availability={'minLevel':l},knowledge={'bookId':f'LIVRO-{self.k%400+1:03}','requiresReading':True})
 def creature(self,x,y,z,l=3):self.add('sphere','Criatura exploradora',x,y,z,.65,.66,.65,c=self.pal[4],rule={'action':'creature','solid':False,'damage':5,'rewardCoins':8},availability={'minLevel':l},creature={'disposition':'hostile' if self.k%3==0 else 'friendly','rewardCoins':8})
 def tree(self,x,y,z):
  if self.add('cylinder','Tronco',x,y,z,.23,.85,.23,c='#8e6547',pat='v33_wood'):
   self.add('cone' if self.k%2 else 'sphere','Copa',x,y+.85,z,.85,1.15,.85,c=self.pal[0]);self.add('sphere','Flor / fruto',x+.5,y+.05,z,.22,.24,.22,c=self.pal[4])
 def lamp(self,x,y,z):
  if self.add('cylinder','Poste',x,y,z,.13,.95,.13,c='#6e829a'):self.add('sphere','Luz',x,y+.95,z,.32,.32,.32,c='#f7dc9b',rule={'action':'light','solid':False})
 def column(self,x,y,z,h):self.add('cylinder','Pilar esculpido',x,y,z,.62,h,.62,pat=self.wall)
 def detail(self,x,y,z,style):
  if style==0:self.tree(x,y,z)
  elif style==1:self.lamp(x,y,z)
  elif style==2:self.add('hexprism','Cristal / marco',x,y,z,.5,.85,.5,c=self.pal[3])
  elif style==3:self.chest(x,y,z,0 if self.k%2 else 5)
  elif style==4:self.book(x,y,z,6+self.k%30)
  elif style==5:self.creature(x,y,z,4+self.k%12)
  else:self.box('Peça de enigma',x,y,z,.5,.5,.5,c=self.pal[4],rule={'action':'push','solid':True})
 def pavilion(self,x,y,z,style):
  # Atomic architectural assembly: solid plinth, four supports, roof and small details.
  before=len(self.os);reject=self.reject;ww=2.8;dd=2.3;hh=1.65 if style%2 else 1.85
  parts=[self.slab('Base de santuário',x,y,z,ww,dd,.15,c=self.pal[2],pat=self.wall)]
  for dx in [-1.15,1.15]:
   for dz in [-.85,.85]:parts.append(self.add('cylinder','Coluna de santuário',x+dx,y+.15,z+dz,.30,hh,.30,c=self.pal[1],pat=self.wall))
  parts.append(self.slab('Cobertura ornamentada',x,y+.15+hh,z,ww,dd,.18,c=self.pal[2],pat='v33_wood'))
  if not all(parts):self.os=self.os[:before];self.reject=reject+1;return
  self.box('Pedestal',x,y+.15,z,.60,.40,.60,c=self.pal[2],pat=self.wall)
  self.add('hexprism','Cristal do pedestal',x,y+.55,z,.42,.70,.42,c=self.pal[3])
  for dx in [-.78,.78]:self.add('sphere','Ornamento de cobertura',x+dx,y+.33+hh,z,.30,.30,.30,c=self.pal[4])
 def foliage(self,x,y,z):
  if not self.add('cylinder','Tronco antigo',x,y,z,.30,1.0,.30,c='#765237',pat='v33_wood'):return
  self.add('cone','Copa inferior',x,y+1,z,1.10,.7,1.10,c=self.pal[0]);self.add('cone','Copa superior',x,y+1.7,z,.76,.62,.76,c=self.pal[0]);
  for dx in [-.65,.65]:self.add('sphere','Flor rara',x+dx,y,z,.25,.24,.25,c=self.pal[4])
 def simple(self):
  self.floor();self.border();self.gate(0,self.n-.35,.3,'south')
  for x,z in [(-4,-4),(4,-4),(-4,4),(4,4)]:self.detail(x,.3,z,self.r.randrange(7))
  self.chest(0,.3,-5);self.box('Muro de descoberta',0,.3,-2,4,1.2,.25,pat=self.wall)
 def maze(self):
  self.floor();self.border(h=2.5);self.gate(0,14.5,.3,'south')
  # Six moving rows, four long walls each. Their gaps move and contract, with fixed cross-partitions creating a maze.
  for j,z in enumerate([-11,-7,-3,1,5,9]):
   for i,x in enumerate([-10.5,-3.5,3.5,10.5]):
    a=(i*3+j*7+self.k)*.37;w=5.45+.15*((i+j+self.k)%3);h=2.5+.3*((i+j+self.k)%3)
    poses=[[0,0,0]]+[[round(.30*(math.sin(2*math.pi*q/20+a)-math.sin(a)),4),0,round(.16*(math.cos(2*math.pi*q/20+a)-math.cos(a)),4)] for q in range(1,20)]
    o=self.box('Muro móvel '+str(i+4*j+1),x,.3,z,w,h,.28,pat=self.wall,rule={'action':'cycle33','solid':True},motionCycle={'mode':'clock','period':300,'transition':8,'poses':poses})
    if o:self.routes.append(o['id'])
   # Partitions across rows, but stop short of the full swept envelopes of all animated walls.
   if j<5:
    for i,x in enumerate([-7,0,7]):
     zz=z+2+(.25 if (i+j+self.k)%2 else -.25)
     self.box('Divisória de galeria',x,.3,zz,.28,2.55,1.9,pat=self.wall)
    for i,x in enumerate([-12,-4.5,4.5,12]):
     self.detail(x,.3,z+2,(i+j+self.k)%7)
  self.chest(0,.3,-13);self.reg=['Seis galerias de muros altos; 24 muros móveis de 5,45–5,75 u; passagens que se deslocam e se estreitam; 20 estados de 5 minutos']
 def snake(self):
  self.floor();self.border();start=(-11,11);base=5.8;deck=1.8;self.slab('Mirante de chegada',*([start[0],base-.2,start[1]]),3.1,3.1,c=self.pal[2],pat='v33_wood');self.column(start[0],.3,start[1],base-.5);self.gate(-11,11.85,base)
  # Continuous serpentine: four parallel columns, linked at end by adjacent pads. Final lane clear at z=11.
  pts=[(-11,z) for z in [8,5.5,3,0.5,-2,-4.5,-7,-9.5]]+[(x,-9.5) for x in [-8.5,-6,-3.5,-1,1.5,4,6.5,9]]+[(9,z) for z in [-7,-4.5,-2,.5,3,5.5,8]]
  # second winding branch inside: actual overall snake shape is a U with two turns, alternate heights.
  for i,(x,z) in enumerate(pts):
   yy=base+.24*math.sin(i*.65);self.slab('Salto '+str(i+1),x,yy-.22,z,1.85,1.85,.22,c=self.pal[3] if i%3==0 else self.pal[2],pat='v33_metal' if i%3==0 else 'v33_wood');self.column(x,.3,z,yy-.52)
   if i%6==3:self.chest(x,yy,z,0)
  o=self.slab('Plataforma de retorno por embarque',9,base-.22,11,1.85,1.85,.22,c='#e5be66',pat='v33_metal',rule={'action':'cycle33','solid':True},motionCycle={'mode':'rider','speed':1.7,'poses':[[0,0,0],[-17.2,0,0]]})
  if o:self.routes.append(o['id'])
  for x in [-5,0,5]:
   for z in [-5,0,5]:self.detail(x,.3,z,(self.k+int(x)+int(z))%7)
  for x,z in [(-3,-8),(3,-8),(-3,8),(3,8)]:self.pavilion(x,.3,z,self.k);
  for x,z in [(-13,-7),(12,-4),(-13,2),(12,4)]:self.foliage(x,.3,z)
  self.reg=['Chegada elevada a 5,8 u; circuito de 23 saltos; plataforma de retorno acionada por embarque'];self.chest(9,base,11,10)
 def deck_with_hole(self,y,hole,label):
  # split into four slabs around rectangular opening, no overlapping floors
  x1,x2,z1,z2=hole;N=13.8
  for a,b,c,d in [(-N,x1,-N,N),(x2,N,-N,N),(x1,x2,-N,z1),(x1,x2,z2,N)]:
   self.slab(label,(a+b)/2,y-.24,(c+d)/2,b-a,d-c,.24,c=self.pal[0] if y>5 else self.pal[1],pat=self.pattern if y>5 else self.wall)
 def cave(self):
  self.floor();self.border(h=2.7,gap=False)
  # underground levels represented with positive coordinates: bottom .30, middle 3.30, surface 6.30
  self.deck_with_hole(3.3,(7,11,-4,4),'Piso caverna intermediária');self.deck_with_hole(6.3,(-11,-7,-4,4),'Terraço superior')
  self.add('ramp','Descida para caverna I',-9,3.3,0,3.9,3,8,pat=self.wall);self.add('ramp','Descida para caverna II',9,.3,0,3.9,3,8,pat=self.wall)
  # middle deck needs open ceiling above ramp exit; upper surface hole is already at x=-9
  self.gate(0,12.6,6.3)
  # walled courtyard surface reachable via raised bridge (ramp up to wall-top deck, descent at far side)
  # independent crossing structures at +z: ramps and bridge align in x, reserve clear span
  self.box('Divisória alta da área secreta',0,6.3,-7.5,27.05,1.5,.25,pat=self.wall)
  self.add('ramp','Rampa de acesso à passarela',0,6.3,-4.55,1.5,1.7,4.9,pat='v33_wood')
  self.slab('Passarela sobre muro',0,7.8,-7.5,1.5,1.0,.2,c=self.pal[2],pat='v33_wood')
  o=self.add('ramp','Descida à área escondida',0,6.3,-10.5,1.5,1.7,5.0,pat='v33_wood');
  if o:o['rot']=180
  for y in [.3,3.3,6.3]:
   for x in [-13.65,13.65]:self.box('Limite lateral do andar',x,y,0,.25,1.8,27.6,pat=self.wall)
   for z in [-13.65,13.65]:self.box('Limite do andar',0,y,z,27.1,1.8,.25,pat=self.wall)
   # avoid shafts and keep a transversal corridor; different layouts per world and level
   for j,z in enumerate([-10,-6,6,10]):
    for i,x in enumerate([-5,0,5]):
     if (j+i+self.k+int(y))%3==0:self.box('Parede de galeria',x,y,z,2.4,1.65,.25,pat=self.wall)
     else:self.detail(x,y,z,(j+i+self.k+int(y))%7)
   for x in [-12,12]:
    for z in [-9,9]:self.detail(x,y,z,(self.k+int(y)+int(z))%7)
   self.chest(0,y,-12,0 if y>5 else 8 if y>2 else 15)
  for x,z in [(-7.5,10),(7.5,10),(-6,-11),(6,-11)]:self.pavilion(x,6.3,z,self.k)
  for x,z in [(-12,3),(12,3),(-12,-5),(12,-5)]:self.foliage(x,6.3,z)
  self.reg=['Superfície 6,30 u; caverna I 3,30 u; caverna II 0,30 u; duas descidas reais e passarela'];
 def terrace(self):
  self.floor();self.border(h=1.6);self.gate(0,14.5,.3,'south')
  # Four independent terraced routes on quadrants, each rising via 2 ramps and connected platforms.
  for q,(x,z) in enumerate([(-9,-6),(9,-6),(-9,5),(9,5)]):
   h=1.1+.15*((self.k+q)%4);w=3.6;d=3.2;self.slab('Terraço baixo',x,.3+h-.2,z,w,d,.2,c=self.pal[0],pat=self.pattern);self.column(x,.3,z,h-.2)
   self.add('ramp','Rampa de chegada',x,.3,z+3.6,1.6,h,4,pat='v33_wood')
   self.slab('Terraço alto',x,.3+2*h-.2,z-4.8,w,2.4,.2,c=self.pal[2],pat=self.wall);self.column(x,.3,z-4.8,2*h-.2)
   self.add('ramp','Rampa superior',x,.3+h,z-2.4,1.5,h,3.2,pat='v33_wood')
   self.chest(x,.3+2*h,z-4.8,q*4);self.lamp(x+1.25,.3+h,z);self.book(x-1.25,.3+h,z,10+q*5)
  for z in [-11,-7,-3,1,5,9,12]:
   for x in [-4,0,4]:
    if x==0 and z in [9,12]:continue
    self.detail(x,.3,z,(int(x)+int(z)+self.k)%7)
  for x in [-12.5,12.5]:
   for z in [-12,-8,-4,0,4,8,12]:self.detail(x,.3,z,(self.k+int(z))%7)
  # themed central structures, distinct combinations per category
  if self.k%3==0:
   for z in [-9,-2,5]:self.box('Muro alto com setor oculto',0,.3,z,3,2.8,.28,pat=self.wall)
  elif self.k%3==1:
   for z in [-9,-2,5]:self.slab('Esteira de processamento',0,.3,z,2.4,1.5,.15,c=self.pal[3],rule={'action':'conveyor','direction':90,'speed':.8})
  else:
   for z in [-9,-2,5]:self.slab('Sensor de enigma',0,.3,z,1.5,1.5,.12,c=self.pal[3],rule={'action':'sensor','solid':False,'channel':'A'})
  for x,z in [(-5,-12),(5,-12),(-5,12),(5,12)]:self.pavilion(x,.3,z,self.k)
  for x,z in [(-13,-6),(13,-6),(-13,5),(13,5)]:self.foliage(x,.3,z)
  self.reg=['Quatro setores elevados, rotas de subida, objetos e enigmas temáticos']
 def finish(self):
  name=self.m['name'].split(' · ')[0];desc='; '.join(self.reg) or 'Área introdutória com objetos de descoberta.'
  if self.kind=='maze':name+=' · Labirinto mutável';desc+='; 20 estados de 300 s com transição de 8 s.'
  if self.kind=='snake':name+=' · Travessia serpenteante';desc+='; chegada elevada e retorno móvel.'
  if self.kind=='cave':name+=' · Três estratos';desc+='; níveis inferiores conectados.'
  return dict(version=1,id=self.m['id'],name=name,area=self.area,objects=self.os,textures=[],assets=[],plan=[],portal=self.portal,terrain={'base':'grass','patches':[]},worldRules={'edgePolicy':'barrier','difficulty':self.difficulty,'entryCoins':0 if self.kind=='simple' else 5*self.difficulty,'exitFree':True,'camera':'follow-discovery','rewardPolicy':'once-per-id','architecture33':self.kind,'layers33':([.3,3.3,6.3] if self.kind=='cave' else []),'routeDesign':self.reg},catalogMeta={'id':self.m['id'],'description':desc,'objective':'Explorar, descobrir rotas e recompensas; testar conforme a anatomia.','construction':'Geometria modular editável; mecanismos com trajetórias e camadas.'})
# 310 original IDs, ten introductory worlds, 300 complex. Prioritize 3 explicit examples.
wm=[m for m in cat if m['kind']=='world']; priority=['v31island','v23world1','v23world3']; simple=set(m['id'] for m in wm[-10:] if m['id'] not in priority);simple.update(m['id'] for m in wm[-20:] if m['id'] not in priority and len(simple)<10)
for k,m in enumerate(wm):
 mid=m['id'];kind='simple' if mid in simple else 'maze' if mid=='v23world1' else 'snake' if mid=='v23world3' else 'cave' if mid=='v31island' else ('maze' if 'Labirinto' in m['category'] else 'snake' if 'Saltos' in m['category'] or 'Observatório' in m['category'] else 'cave' if 'Cavern' in m['category'] or 'Túneis' in m['category'] or 'Biblioteca' in m['category'] else ['terrace','terrace','cave','maze','snake'][k%5])
 b=Build(m,k,kind);getattr(b,kind)();p=b.finish();
 if mid=='v31island':p['name']='Cidadela subterrânea · três níveis e passagem secreta'
 if mid=='v23world1':p['name']='Labirinto vivo · 20 configurações'
 if mid=='v23world3':p['name']='Serpente das alturas · retorno móvel'
 worlds[mid]=p; (dst/'mundos'/f'{mid}.json').write_text(json.dumps(p,ensure_ascii=False,separators=(',',':')));m.update(name=p['name'],description=p['catalogMeta']['description'],construction=p['catalogMeta']['construction'],objective=p['catalogMeta']['objective'],workspace={'width':p['area'],'depth':p['area'],'scale':3},pieceCount=len(p['objects']),priority31=300-priority.index(mid) if mid in priority else 0,regions=[],difficulty=p['worldRules']['difficulty']);stats.append({'id':mid,'family':kind,'pieces':len(p['objects']),'optionalRejected':b.reject,'cycles':len(b.routes)})
# draw previews from actual geometry using simple orthographic projection and face depth (not game renderer)
def thumb(p,path):
 im=Image.new('RGB',(320,240),'#211c31');dr=ImageDraw.Draw(im);os=p['objects'];area=p['area'];s= min(270/(area*1.42),170/(area*.72+max(o['y']+o['h'] for o in os)))
 def proj(x,y,z):return (160+(x-z)*.707*s,132+(x+z)*.39*s-y*s)
 def shade(c,v):return tuple(min(255,round(int(c[i:i+2],16)*v)) for i in [1,3,5])
 fs=[]
 for o in os:
  x,y,z,w,h,d=[o[a] for a in ['x','y','z','w','h','d']];a=x-w/2;b=x+w/2;c=z-d/2;e=z+d/2;t=y+h;V=[(a,y,c),(b,y,c),(b,y,e),(a,y,e),(a,t,c),(b,t,c),(b,t,e),(a,t,e)];
  if o['type']=='ramp':V[6]=(b,y,e);V[7]=(a,y,e)
  for f,v in [([3,2,6,7],.7),([1,2,6,5],.84),([4,5,6,7],1.12)]:
   ps=[V[i] for i in f];fs.append((sum(a+b+z for a,b,z in ps)/4,[proj(*q) for q in ps],shade(o['color'],v)))
 for _,ps,c in sorted(fs,key=lambda q:q[0]):dr.polygon(ps,fill=c,outline=tuple(max(0,x-16) for x in c))
 im.save(path,quality=86)
for mid,p in worlds.items():thumb(p,dst/'miniaturas'/f'{mid}.jpg')
cat.sort(key=lambda m:-m.get('priority31',0));(dst/'catalogo.json').write_text(json.dumps(cat,ensure_ascii=False,separators=(',',':')));(dst/'js/05-catalog-index.js').write_text('window.XODO_CATALOG='+json.dumps(cat,ensure_ascii=False,separators=(',',':'))+';');(dst/'js/07-priority-index.js').write_text('// V33: integrated index\n');(dst/'js/13-world-data.js').write_text('window.Xodo20Worlds='+json.dumps(worlds,ensure_ascii=False,separators=(',',':'))+';');(dst/'js/24-priority-v31.js').write_text('// V33 integrated worlds\n');
# offline thumbs replace for worlds, preserve room thumbs from prior js files
import base64
thumbs={mid:'data:image/jpeg;base64,'+base64.b64encode((dst/'miniaturas'/f'{mid}.jpg').read_bytes()).decode() for mid in worlds};(dst/'js/25-thumbnails-v31.js').write_text('Object.assign(window.XodoLocalThumbs,'+json.dumps(thumbs,separators=(',',':'))+');')
(dst/'testes/catalogo-v33.json').write_text(json.dumps(stats,indent=2));print(collections.Counter(x['family'] for x in stats),sum(x['pieces'] for x in stats), min(x['pieces'] for x in stats), max(x['pieces'] for x in stats),sum(x['optionalRejected'] for x in stats));print([(x['id'],x['pieces'],x['optionalRejected']) for x in stats if x['id'] in priority]);
