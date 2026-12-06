
const paintMove15=tc.onpointermove;tc.onpointermove=e=>{let r=tc.getBoundingClientRect();if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom){td=null;layerUI();return}paintMove15(e)};tc.addEventListener('pointerleave',()=>{td=null;layerUI()});tc.addEventListener('lostpointercapture',()=>{td=null;layerUI()});window.addEventListener('blur',()=>{td=null;pts.clear();single=null;gesture=null;draftRect=null;draw()});
for(const [t,n] of [['tri','Triângulo'],['cone','Cone'],['sphere','Esfera'],['rounded','Arredondado'],['hexprism','Hexágono'],['octprism','Octógono'],['pentprism','Pentágono'],['starprism','Estrela'],['trapezoid','Trapézio']]){let b=document.createElement('button');b.className='shape';b.textContent=n;b.onclick=()=>{shape=t;modeSet('place');document.querySelectorAll('.shape').forEach(x=>x.classList.toggle('active',x===b))};$('shapes').append(b)}
const piece15=piece;piece=function(...a){if(!a[1])a[1]=a[0];return piece15(...a)};

const localPatterns=(()=>{  const PALETTES={
    lava:['#2b1b13','#523529','#ff6a33','#ff9a4f','#ffca6d'],
    magma:['#30160e','#6a250d','#ff5b19','#ff8d2e','#ffd36c'],
    dirt:['#8e6847','#b4865d','#d1a57a','#e5c3a4','#6f533b'],
    clay:['#a77263','#c38b7d','#dca898','#8f6257','#efc4b6'],
    grass:['#5b7f2d','#7ea142','#95ba4d','#416421','#b9d76b'],
    moss:['#34562d','#507f40','#74a352','#223d20','#98bf62'],
    water:['#2c7fb8','#3ea6d3','#6fd5f0','#c9f1ff','#1f5d8f'],
    ice:['#dff7ff','#b4e6ff','#7cc9ff','#f9fdff','#95b9d9'],
    stone:['#7b6a61','#99847a','#b6a39a','#60544d','#d8cec9'],
    slate:['#444653','#5f6476','#7d849b','#2d3141','#a4acc0'],
    sand:['#c7a06a','#deb77d','#efd29d','#9f7f56','#f6e5c3'],
    brick:['#af5f3d','#cd7a52','#df976e','#8f472e','#f2b592'],
    crystal:['#5ad2ff','#2db4d6','#8ef5ff','#1a89a5','#d6fdff'],
    wood:['#7a4c2f','#9b623c','#bf8352','#5a361f','#d5a06f'],
    neon:['#7d4dff','#b26dff','#ff87c8','#71f4ed','#2a1d4f']
  };

  const V11_TEXTURE_DEFS=[
    ['lava_cracks','Lava Rachada','Lava','cells',PALETTES.lava],
    ['magma_cells','Magma Celular','Lava','cells',PALETTES.magma],
    ['dry_clay','Argila Seca','Terra','pits',PALETTES.clay],
    ['soft_dirt','Terra Fofa','Terra','rocks',PALETTES.dirt],
    ['pebble_mud','Lama com Seixos','Terra','pebbles',PALETTES.dirt],
    ['camo_grass','Musgo Orgânico','Grama','amoeba',PALETTES.grass],
    ['swamp_grass','Pântano Esverdeado','Grama','amoeba',PALETTES.moss],
    ['bubble_water','Água Borbulhante','Água','bubbles',PALETTES.water],
    ['shallow_water','Água Clara','Água','waterlines',PALETTES.ice],
    ['ice_floe','Gelo Azul','Gelo','ice',PALETTES.ice],
    ['cobble_brown','Pedra Marrom','Pedra','cobble',PALETTES.dirt],
    ['cobble_white','Pedra Branca','Pedra','cobble',PALETTES.stone],
    ['cobble_dark','Pedra Escura','Pedra','cobble',PALETTES.slate],
    ['river_stone','Pedras de Rio','Pedra','pebbles',PALETTES.stone],
    ['brick_orange','Tijolo Laranja','Tijolo','brick',PALETTES.brick],
    ['brick_blue','Tijolo Azul','Tijolo','brick', ['#1d4b8a','#2967b9','#4ca1ff','#173560','#8cc4ff']],
    ['tile_hex','Piso Hexagonal','Piso','hex', ['#d27571','#e89e99','#a6504b','#f2c0bc','#7f3a37']],
    ['tile_square','Piso Quebrado','Piso','tile',PALETTES.stone],
    ['parquet_beige','Piso Entrelaçado','Piso','parquet',['#b59b72','#d4c19d','#8d7759','#efe3c2','#6f5d47']],
    ['crystal_field','Cristal Azul','Cristal','crystal',PALETTES.crystal],
    ['neon_mineral','Mineral Neon','Cristal','crystal',PALETTES.neon],
    ['wood_stripes','Madeira Estriada','Madeira','wood',PALETTES.wood],
    ['wood_rings','Madeira Lisa','Madeira','wood2',PALETTES.wood],
    ['marble_violet','Mármore Violeta','Especial','marble',['#6d6b8d','#8e8cb1','#b7b3d4','#514f70','#dbd7f2']],
    ['electric_void','Fissura Elétrica','Especial','veins',['#211f4a','#382e6e','#4dd6ff','#96f4ff','#7d4dff']],
    ['candy_gloss','Doce Pastel','Especial','amoeba',['#d08ee1','#e5b2ef','#f2d0f7','#a96bc6','#ffffff']],
    ['cave_ore','Caverna Metálica','Especial','ore',['#2e3443','#4f5b75','#7d8ca8','#d8e4ff','#8b96a9']],
    ['sand_road','Estrada de Areia','Terra','road',PALETTES.sand],
    ['v33_grass','Grama de terraço','Grama','amoeba',['#719949','#83ab51','#96bc64','#587d3a','#a6c976']],
    ['v33_ice','Gelo dos terraços','Gelo','ice',PALETTES.ice],['v33_moss','Musgo das ruínas','Grama','amoeba',PALETTES.moss],['v33_sand','Areia de dunas','Terra','pits',PALETTES.sand],['v33_stone','Alvenaria monumental','Pedra','brick',['#596577','#748398','#8f9bad','#454f60','#a9b3c2']],['v33_icebrick','Tijolo glacial','Gelo','brick',PALETTES.ice],['v33_ruin','Pedra de ruína','Pedra','cobble',['#595467','#7d7389','#9c91aa','#413e50','#c5b9cf']],['v33_sandstone','Arenito esculpido','Pedra','brick',PALETTES.sand],['v33_metal','Metal modular','Especial','tile',['#526376','#728497','#96a5b2','#3d4956','#b2c3d2']],['v33_wood','Tábuas de passarela','Madeira','wood',PALETTES.wood]
  ];

  function mulberry32(a){return function(){let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
  function hash(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),3432918353),h=h<<13|h>>>19;return (h>>>0)}
  function pick(r,arr){return arr[Math.floor(r()*arr.length)]}
  function lerp(a,b,t){return a+(b-a)*t}
  function hexToRgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return [(n>>16)&255,(n>>8)&255,n&255]}
  function rgba(c,a=1){const [r,g,b]=hexToRgb(c);return `rgba(${r},${g},${b},${a})`}
  function tint(hex,f){const [r,g,b]=hexToRgb(hex);const m=f>=0?255:0, t=Math.abs(f);return '#'+[Math.round(r+(m-r)*t),Math.round(g+(m-g)*t),Math.round(b+(m-b)*t)].map(x=>x.toString(16).padStart(2,'0')).join('')}
  function createCanvas(size=256){const c=document.createElement('canvas');c.width=c.height=size;return c}
  function roundedPoly(ctx,cx,cy,r,pts,jitter,rand){ctx.beginPath();for(let i=0;i<pts;i++){const a=(i/pts)*Math.PI*2;const rr=r*(0.85+rand()*jitter);const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath()}

  function drawTexture(def,size=256){
    const [id,name,cat,kind,pal]=def;
    const rand=mulberry32(hash(id+'|'+size));
    const c=createCanvas(size),ctx=c.getContext('2d');
    ctx.fillStyle=pal[0];ctx.fillRect(0,0,size,size);
    if(kind==='cells'){
      const cols=5,rows=5,w=size/cols,h=size/rows;
      const pts=[];
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)pts.push([i*w+(rand()-.5)*w*.35,j*h+(rand()-.5)*h*.35]);
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const cx=(i+.5)*w+(rand()-.5)*w*.25, cy=(j+.5)*h+(rand()-.5)*h*.25;
        const r=Math.min(w,h)*(.46+.12*rand());
        ctx.fillStyle=pick(rand,[pal[1],pal[1],pal[2]]);
        roundedPoly(ctx,cx,cy,r,6+Math.floor(rand()*4),.35,rand);ctx.fill();
      }
      ctx.strokeStyle=pal[3]||pal[2];ctx.lineWidth=size*0.025;ctx.globalAlpha=.95;
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const cx=(i+.5)*w, cy=(j+.5)*h, r=Math.min(w,h)*.48;roundedPoly(ctx,cx,cy,r,6+Math.floor(rand()*4),.32,rand);ctx.stroke();
      }
      ctx.globalAlpha=1;
    } else if(kind==='pits'){
      ctx.fillStyle=pal[1];ctx.fillRect(0,0,size,size);
      for(let i=0;i<30;i++){const x=rand()*size,y=rand()*size,rx=10+rand()*18,ry=5+rand()*10;ctx.fillStyle=rgba(pal[3],.33);ctx.beginPath();ctx.ellipse(x,y,rx,ry,rand()*Math.PI,0,Math.PI*2);ctx.fill();ctx.strokeStyle=rgba(pal[4]||pal[0],.45);ctx.lineWidth=2;ctx.stroke()}
    } else if(kind==='rocks' || kind==='pebbles' || kind==='ore'){
      ctx.fillStyle=pal[1];ctx.fillRect(0,0,size,size);
      for(let i=0;i<(kind==='pebbles'?42:20);i++){
        const x=rand()*size,y=rand()*size,r= kind==='pebbles' ? (8+rand()*18) : (12+rand()*26);
        ctx.fillStyle=pick(rand,[pal[2],pal[3],pal[4]||pal[0]]);
        roundedPoly(ctx,x,y,r,kind==='pebbles'?8:6,kind==='pebbles'?.18:.25,rand);ctx.fill();
        ctx.strokeStyle=rgba(tint(pal[0],-.25),.55);ctx.lineWidth=2;ctx.stroke();
        if(kind==='ore'&&rand()>.65){ctx.fillStyle=rgba('#ffffff',.45);ctx.beginPath();ctx.arc(x-r*.2,y-r*.15,r*.18,0,Math.PI*2);ctx.fill()}
      }
    } else if(kind==='amoeba' || kind==='marble'){
      ctx.fillStyle=pal[0];ctx.fillRect(0,0,size,size);
      for(let i=0;i<70;i++){
        const x=rand()*size,y=rand()*size,r=18+rand()*32;ctx.fillStyle=rgba(pick(rand,[pal[1],pal[2],pal[3],pal[4]||pal[0]]), kind==='marble'?.18:.32);roundedPoly(ctx,x,y,r,12,.35,rand);ctx.fill();
      }
      if(kind==='marble'){ctx.strokeStyle=rgba('#ffffff',.18);for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(rand()*size,0);for(let y=0;y<=size;y+=size/5)ctx.lineTo(rand()*size,y);ctx.stroke()}}
    } else if(kind==='bubbles' || kind==='waterlines'){
      const g=ctx.createLinearGradient(0,0,size,size);g.addColorStop(0,pal[0]);g.addColorStop(.5,pal[1]);g.addColorStop(1,pal[2]);ctx.fillStyle=g;ctx.fillRect(0,0,size,size);
      ctx.strokeStyle=rgba('#ffffff',.5);ctx.lineWidth=kind==='bubbles'?5:7;
      for(let i=0;i<(kind==='bubbles'?18:12);i++){const x=rand()*size,y=rand()*size,r=12+rand()*36;ctx.beginPath();ctx.ellipse(x,y,r,r*(.6+.6*rand()),rand()*Math.PI,0,Math.PI*2);ctx.stroke();if(kind==='bubbles'){ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(x+r*.2,y-r*.15,2+rand()*5,0,Math.PI*2);ctx.stroke();ctx.lineWidth=5}}
      ctx.globalAlpha=.22;for(let i=0;i<9;i++){ctx.fillStyle=rgba('#fff',.12);ctx.fillRect(0,rand()*size,size,3+rand()*3)}ctx.globalAlpha=1;
    } else if(kind==='ice'){
      const g=ctx.createLinearGradient(0,0,size,size);g.addColorStop(0,pal[0]);g.addColorStop(.5,pal[1]);g.addColorStop(1,pal[2]);ctx.fillStyle=g;ctx.fillRect(0,0,size,size);
      ctx.strokeStyle=rgba('#ffffff',.8);ctx.lineWidth=4;
      for(let i=0;i<7;i++){ctx.beginPath();let x=rand()*size;ctx.moveTo(x,0);for(let y=0;y<=size;y+=size/6)ctx.lineTo(x+=(-.5+rand())*50,y);ctx.stroke()}
    } else if(kind==='cobble'){
      ctx.fillStyle=pal[0];ctx.fillRect(0,0,size,size);const cell=44;
      for(let y=0;y<size+cell;y+=cell){for(let x=0;x<size+cell;x+=cell){const cx=x+(rand()-.5)*10,cy=y+(rand()-.5)*10,r=18+rand()*14;ctx.fillStyle=pick(rand,[pal[1],pal[2],pal[3]]);roundedPoly(ctx,cx,cy,r,7,.28,rand);ctx.fill();ctx.strokeStyle=rgba(pal[4]||pal[0],.8);ctx.lineWidth=3;ctx.stroke();}}
    } else if(kind==='brick'){
      ctx.fillStyle=pal[1];ctx.fillRect(0,0,size,size);const bw=50,bh=24;ctx.strokeStyle=pal[3];ctx.lineWidth=3;
      for(let y=0;y<size;y+=bh){const off=(Math.floor(y/bh)%2)*bw/2;for(let x=-bw;x<size+bw;x+=bw){ctx.fillStyle=pick(rand,[pal[1],pal[2],pal[2],pal[4]||pal[0]]);ctx.fillRect(x+off,y,bw-2,bh-2);ctx.strokeRect(x+off,y,bw-2,bh-2)}}
    } else if(kind==='hex'){
      ctx.fillStyle=pal[0];ctx.fillRect(0,0,size,size);const r=24,w=Math.sqrt(3)*r,h=1.5*r;
      ctx.strokeStyle=pal[3];ctx.lineWidth=3;ctx.fillStyle=pal[1];
      for(let row=-1;row<size/h+2;row++)for(let col=-1;col<size/w+2;col++){
        const cx=col*w+(row%2?w/2:0), cy=row*h;ctx.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3,x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath();ctx.fillStyle=pick(rand,[pal[1],pal[2],pal[1]]);ctx.fill();ctx.stroke();}
    } else if(kind==='tile'){
      ctx.fillStyle=pal[0];ctx.fillRect(0,0,size,size);const s=52;for(let y=0;y<size;y+=s)for(let x=0;x<size;x+=s){ctx.fillStyle=pick(rand,[pal[1],pal[2],pal[1],pal[4]||pal[0]]);ctx.fillRect(x+2,y+2,s-6,s-6);ctx.strokeStyle=rgba(pal[3],.8);ctx.lineWidth=3;ctx.strokeRect(x+2,y+2,s-6,s-6);for(let i=0;i<2;i++){ctx.strokeStyle=rgba('#fff',.18);ctx.beginPath();ctx.moveTo(x+10+rand()*28,y+10+rand()*28);ctx.lineTo(x+14+rand()*26,y+12+rand()*26);ctx.stroke();}}
    } else if(kind==='parquet'){
      ctx.fillStyle=pal[3];ctx.fillRect(0,0,size,size);const s=32;for(let y=0;y<size;y+=s){for(let x=0;x<size;x+=s){const horiz=((x/s)+(y/s))%2===0;ctx.fillStyle=horiz?pal[1]:pal[2];if(horiz)ctx.fillRect(x,y,s*2-2,s-2);else ctx.fillRect(x,y,s-2,s*2-2);ctx.strokeStyle=rgba(pal[4],.35);ctx.lineWidth=2;ctx.strokeRect(x,y,horiz?s*2-2:s-2,horiz?s-2:s*2-2)}}
    } else if(kind==='crystal'){
      const g=ctx.createLinearGradient(0,0,size,size);g.addColorStop(0,pal[0]);g.addColorStop(.4,pal[1]);g.addColorStop(1,pal[2]);ctx.fillStyle=g;ctx.fillRect(0,0,size,size);
      for(let i=0;i<16;i++){const x=rand()*size,y=rand()*size,r=18+rand()*38;ctx.fillStyle=rgba(pick(rand,[pal[2],pal[3],pal[4]||pal[0]]),.8);ctx.beginPath();for(let k=0;k<6;k++){const a=-Math.PI/2+k*Math.PI/3+rand()*.2;const rr=r*(k%2?0.55:1);const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)}ctx.closePath();ctx.fill();ctx.strokeStyle=rgba('#fff',.45);ctx.lineWidth=2;ctx.stroke()}
    } else if(kind==='wood' || kind==='wood2'){
      const g=ctx.createLinearGradient(0,0,size,0);g.addColorStop(0,pal[0]);g.addColorStop(.5,pal[1]);g.addColorStop(1,pal[2]);ctx.fillStyle=g;ctx.fillRect(0,0,size,size);
      ctx.lineWidth=3;for(let i=0;i<10;i++){ctx.strokeStyle=rgba(pick(rand,[pal[3],pal[4]||pal[0]]),.55);ctx.beginPath();let y=rand()*size;for(let x=0;x<=size;x+=24){const yy=y+Math.sin((x/size)*Math.PI*2*(1+rand()*3))*8+(rand()-.5)*8;ctx.lineTo(x,yy)}ctx.stroke()}
      if(kind==='wood2'){ctx.strokeStyle=rgba('#fff',.15);for(let i=0;i<5;i++){ctx.beginPath();const x=rand()*size,y=rand()*size,r=8+rand()*18;ctx.ellipse(x,y,r,r*.5,rand()*Math.PI,0,Math.PI*2);ctx.stroke()}}
    } else if(kind==='veins'){
      const g=ctx.createLinearGradient(0,0,size,size);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);ctx.fillStyle=g;ctx.fillRect(0,0,size,size);ctx.strokeStyle=pal[2];ctx.lineWidth=5;for(let i=0;i<7;i++){ctx.beginPath();let x=rand()*size;ctx.moveTo(x,0);for(let y=0;y<=size;y+=size/5){x+=(-.5+rand())*40;ctx.lineTo(x,y)}ctx.stroke();ctx.strokeStyle=rgba(pal[3],.4);ctx.lineWidth=2;ctx.stroke()}
    } else if(kind==='road'){
      ctx.fillStyle=pal[1];ctx.fillRect(0,0,size,size);for(let i=0;i<8;i++){ctx.fillStyle=rgba(pal[3],.24);ctx.fillRect(0,i*32+rand()*6,size,12+rand()*8)}for(let i=0;i<14;i++){ctx.fillStyle=pick(rand,[pal[2],pal[3],pal[4]||pal[0]]);roundedPoly(ctx,rand()*size,rand()*size,8+rand()*18,6,.22,rand);ctx.fill();}
    }
    return c.toDataURL('image/png');
  }

const cache=new Map();return {defs:V11_TEXTURE_DEFS,get(id){if(!cache.has(id)){const d=V11_TEXTURE_DEFS.find(a=>a[0]===id);if(d)cache.set(id,drawTexture(d,256))}return cache.get(id)||null},draw:drawTexture}})();
const load15=loadLocalCatalog;loadLocalCatalog=function(s){load15(s);for(let o of P.objects){if(o.sourceBlock?.patternId&&!o.textures.top){let t=localPatterns.get(o.sourceBlock.patternId);if(t)o.textures.top=t}}draw()};
const lab15=document.createElement('div');lab15.innerHTML='<h3>Texturas prontas e geração local</h3><div class="bar"><select id="localPattern"></select><button id="localUsePattern">Editar textura</button><button id="localGeneratePattern">Gerar variação</button></div><p>Edite ou combine com suas imagens. Use Salvar textura para aprovar e guardar na biblioteca.</p>';document.getElementById('surface').insertBefore(lab15,document.getElementById('texture'));for(const a of localPatterns.defs)document.getElementById('localPattern').add(new Option(a[1],a[0]));function loadPat15(src,name){if(!src)return;T={bg:'#ffffff',layers:[{kind:'image',name,src,x:0,y:0,w:100,h:100,rx:1,ry:1}]};layer=0;paint();layerUI()}$('localUsePattern').onclick=()=>{let v=$('localPattern').value;loadPat15(localPatterns.get(v),$('localPattern').selectedOptions[0].text)};$('localGeneratePattern').onclick=()=>{let d=localPatterns.defs.find(a=>a[0]===$('localPattern').value),v=[...d];v[0]+='_'+Date.now();v[4]=[...d[4]].sort(()=>Math.random()-.5);loadPat15(localPatterns.draw(v,256),'Variação '+d[1])};
