"""Software-rendered orthographic preview of saved geometry (not WebGL capture)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, math, colorsys
R=Path(__file__).resolve().parent; out=R/'miniaturas';out.mkdir(exist_ok=True)
scenes=[]
for p in sorted(R.glob('pack_*.js')):scenes.extend(json.loads(p.read_text()[20:-2]))
def shade(c,f):return tuple(int(int(c[i:i+2],16)*f) for i in (1,3,5))
def preview(s):
 W,H=260,192; im=Image.new('RGB',(W,H),'#211a2f');d=ImageDraw.Draw(im);w=s['workspace']['width']*3;dep=s['workspace']['depth']*3;scale=min(218/(w+dep),145/((w+dep)*.48+max(b['y']+b['sizeY'] for b in s['blocks'])));mx=W/2;my=H*.53
 def proj(x,y,z):return (mx+(x-z)*scale,my+(x+z)*scale*.48-y*scale)
 def mesh(b):
  x,y,z=b['x']+.5,b['y'],b['z']+.5;X,Y,Z=b['sizeX']/2,b['sizeY'],b['sizeZ']/2;t=b['type'];c=b['color'];n=16 if t in ('cylinder','sphere','cone','rounded') else 4
  if n==4:base=[(-X,-Z),(X,-Z),(X,Z),(-X,Z)]
  else:base=[(X*math.cos(i*2*math.pi/n),Z*math.sin(i*2*math.pi/n)) for i in range(n)]
  lo=[proj(x+a,y,z+b) for a,b in base];hi=[proj(x+a,y+Y,z+b) for a,b in base]
  if t=='cone':hi=[proj(x,y+Y,z)]*n
  elif t=='tri':hi=[proj(x-X,y,z-Z),proj(x+X,y,z-Z),proj(x+X,y,z+Z),proj(x-X,y,z+Z)] # triangle prism projected explicitly
  if t=='tri':
   p=[proj(x-X,y,z-Z),proj(x+X,y,z-Z),proj(x,y+Y,z-Z),proj(x-X,y,z+Z),proj(x+X,y,z+Z),proj(x,y+Y,z+Z)]
   d.polygon([p[i] for i in [0,2,5,3]],fill=shade(c,.84));d.polygon([p[i] for i in [1,2,5,4]],fill=shade(c,.73));d.polygon([p[i] for i in [3,4,5]],fill=shade(c,1));return
  if t=='sphere':
   cx,cy=proj(x,y+Y/2,z);r=max(2,scale*max(X,Z));d.ellipse((cx-r,cy-r*.9,cx+r,cy+r*.9),fill=shade(c,.85));d.ellipse((cx-r*.6,cy-r*.65,cx+r*.3,cy+r*.13),fill=shade(c,1));return
  for i in range(n):
   j=(i+1)%n;a0,b0=base[i];a1,b1=base[j]
   if (a0+a1+b0+b1)<-.00001:continue
   d.polygon([lo[i],lo[j],hi[j],hi[i]],fill=shade(c,.68 if a0+a1>b0+b1 else .83))
  if t!='cone':d.polygon(hi,fill=shade(c,1))
  if b['materialType']=='water':d.line([hi[0],hi[1]],fill='#d5f5ff',width=1)
 # bases first, then other objects ordered by depth. Preview schematic, not full GPU lighting.
 ground=[b for b in s['blocks'] if s['groupDefs'][b['groupId']]['name'].startswith(('Fundação','Rotas principais','Setor '))];gids={b['key'] for b in ground}
 for b in sorted(ground,key=lambda b:b['y']):mesh(b)
 for b in sorted([b for b in s['blocks'] if b['key'] not in gids],key=lambda b:(b['x']+b['z']+b['y']*.05)):mesh(b)
 im.save(out/(s['id']+'.webp'),quality=79,method=3)
 return im
for s in scenes:preview(s)
print(len(scenes),'miniaturas')
