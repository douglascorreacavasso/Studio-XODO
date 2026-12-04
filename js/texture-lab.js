
(function(){
  const STORAGE_TEXTURES_KEY='xodo_studio_3d_textures_v5';
  const V11_BUILTIN_COUNT = 28;
  let v11BuiltinTextures=[];
  let v11GeneratedTexture=null;
  let v11Filter='Todos';

  const PALETTES={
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
    ['sand_road','Estrada de Areia','Terra','road',PALETTES.sand]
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

  function ensureBuiltins(){
    if(v11BuiltinTextures.length) return v11BuiltinTextures;
    v11BuiltinTextures = V11_TEXTURE_DEFS.slice(0,V11_BUILTIN_COUNT).map(def=>({id:def[0],name:def[1],category:def[2],kind:def[3],dataUrl:drawTexture(def,256)}));
    return v11BuiltinTextures;
  }

  function safeHtml(s){ return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) }
  function byId(id){return document.getElementById(id)}
  function drawPreview(dataUrl){const cv=byId('v11GeneratedTexturePreview'); if(!cv) return; const ctx=cv.getContext('2d'); ctx.clearRect(0,0,cv.width,cv.height); if(!dataUrl){ctx.fillStyle='#1d172a';ctx.fillRect(0,0,cv.width,cv.height); return;} const img=new Image(); img.onload=()=>{ctx.clearRect(0,0,cv.width,cv.height); ctx.drawImage(img,0,0,cv.width,cv.height)}; img.src=dataUrl; }
  function getAllTextureSources(){ ensureBuiltins(); const saved=(typeof getSavedTextures==='function'?getSavedTextures():[]).map(t=>({id:t.id,name:t.name,category:'Salvas',kind:'saved',dataUrl:t.dataUrl})); return [...v11BuiltinTextures,...saved].filter(t=>t.dataUrl); }
  function loadImage(url){ return new Promise((resolve,reject)=>{ const img=new Image(); img.crossOrigin='anonymous'; img.onload=()=>resolve(img); img.onerror=()=>reject(new Error('Falha ao carregar imagem')); img.src=url;}); }
  async function generateVariant(){
    const sources=getAllTextureSources(); if(!sources.length){showToast('Nenhuma textura disponível.'); return null}
    const rand=mulberry32((Date.now()^sources.length)>>>0);
    const a=pick(rand,sources), b=pick(rand,sources);
    const method=pick(rand,['blend','tint','grid','poster','offset','cracks','bands']);
    const size=256, c=createCanvas(size), ctx=c.getContext('2d');
    try{
      const ia=await loadImage(a.dataUrl); ctx.drawImage(ia,0,0,size,size);
      if(method==='blend'){
        const ib=await loadImage(b.dataUrl); ctx.globalAlpha=.33; ctx.globalCompositeOperation='overlay'; ctx.drawImage(ib,0,0,size,size); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
      } else if(method==='tint'){
        ctx.fillStyle=rgba(pick(rand,PALETTES.neon),.25); ctx.fillRect(0,0,size,size);
      } else if(method==='grid'){
        ctx.strokeStyle=rgba('#ffffff',.16); ctx.lineWidth=2; const s=32; for(let x=0;x<=size;x+=s){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,size);ctx.stroke()} for(let y=0;y<=size;y+=s){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size,y);ctx.stroke()}
      } else if(method==='poster'){
        const d=ctx.getImageData(0,0,size,size); for(let i=0;i<d.data.length;i+=4){for(let k=0;k<3;k++) d.data[i+k]=Math.round(d.data[i+k]/48)*48;} ctx.putImageData(d,0,0);
      } else if(method==='offset'){
        const temp=createCanvas(size),tctx=temp.getContext('2d'); tctx.drawImage(c,0,0); ctx.clearRect(0,0,size,size); const ox=Math.floor(rand()*size), oy=Math.floor(rand()*size); ctx.drawImage(temp,ox,oy); ctx.drawImage(temp,ox-size,oy); ctx.drawImage(temp,ox,oy-size); ctx.drawImage(temp,ox-size,oy-size);
      } else if(method==='cracks'){
        ctx.strokeStyle=rgba('#ffffff',.22); ctx.lineWidth=3; for(let i=0;i<7;i++){ctx.beginPath(); let x=rand()*size; ctx.moveTo(x,0); for(let y=0;y<=size;y+=size/5){x+=(-.5+rand())*40;ctx.lineTo(x,y)} ctx.stroke();}
      } else if(method==='bands'){
        const colors=[pick(rand,PALETTES.water),pick(rand,PALETTES.grass),pick(rand,PALETTES.dirt)]; colors.forEach((col,i)=>{ctx.fillStyle=rgba(col,.14+.1*i); ctx.fillRect(0,(i+1)*size/5,size,size/8)})
      }
      const dataUrl=c.toDataURL('image/png');
      v11GeneratedTexture={ id:'gen_'+Date.now(), name:`Auto ${a.name} ${method}`, category:'Geradas', dataUrl, meta:`Base: ${a.name}${b?` + ${b.name}`:''} · método: ${method}` };
      drawPreview(dataUrl);
      const meta=byId('v11GeneratedTextureMeta'); if(meta) meta.innerHTML=`<strong>${safeHtml(v11GeneratedTexture.name)}</strong><br><span class="text-[10px] text-[#c9bad9]">${safeHtml(v11GeneratedTexture.meta)}</span>`;
      return v11GeneratedTexture;
    } catch(err){ showToast('Falha ao gerar textura: '+err.message); return null; }
  }

  function saveTextureItem(item){
    const list=(typeof getSavedTextures==='function'?getSavedTextures():[]);
    list.unshift({id:item.id||('tex_'+Date.now()),name:item.name||('Textura '+(list.length+1)),dataUrl:item.dataUrl,snapshot:null});
    try{localStorage.setItem(STORAGE_TEXTURES_KEY,JSON.stringify(list.filter((t,i,a)=>a.findIndex(q=>q.id===t.id)===i)));}catch(e){showToast('Biblioteca cheia; exporte a textura em PNG.');return false;}
    if(typeof renderSavedLibraries==='function') renderSavedLibraries();
    showToast(`Textura "${item.name}" salva na biblioteca.`);
  }

  function applyTextureData(item){
    if(!item?.dataUrl) return;
    selectedSurfaceTextureDataUrl=item.dataUrl;
    const keys=(typeof v6keys==='function'?v6keys():[]);
    if(keys.length){
      if(typeof v6snapshot==='function') v6snapshot();
      keys.forEach(k=>v6applyPaint(worldBlocks.get(k), item.dataUrl));
      rebuildAll3DMeshes();
      showToast(`Textura "${item.name}" aplicada na seleção.`);
    } else if(namedWalls?.[activeWallId]) {
      namedWalls[activeWallId].dataUrl=item.dataUrl;
      worldBlocks.forEach((blk)=>{ if(blk.wallId===activeWallId) blk.customDataUrl=item.dataUrl; });
      rebuildAll3DMeshes();
      showToast(`Textura "${item.name}" aplicada em ${activeWallId}.`);
    } else {
      showToast('Selecione uma parede ou peça para aplicar a textura.');
    }
  }

  function renderBuiltinTextures(){
    const host=byId('v11BuiltinTextures'); if(!host) return;
    ensureBuiltins();
    const categories=['Todos', ...new Set(v11BuiltinTextures.map(t=>t.category))];
    const filter=byId('v11BuiltinTextureFilters');
    if(filter){ filter.innerHTML=categories.map(c=>`<button class="px-2 py-1 rounded-full border text-[10px] ${c===v11Filter?'bg-[#71f4ed]/20 text-[#71f4ed] border-[#71f4ed]/50':'bg-[#1d172a] text-[#c9bad9] border-[#3d3154]'}" onclick="v11SetTextureFilter('${safeHtml(c)}')">${safeHtml(c)}</button>`).join(''); }
    const list=v11BuiltinTextures.filter(t=>v11Filter==='Todos'||t.category===v11Filter);
    host.innerHTML=list.map(t=>`<div class="bg-[#1d172a] border border-[#3d3154] rounded-xl p-1.5 flex flex-col gap-1"><img src="${t.dataUrl}" class="w-full aspect-square object-cover rounded-lg border border-[#3d3154]"/><div class="text-[10px] font-semibold truncate text-white">${safeHtml(t.name)}</div><div class="text-[10px] text-[#c9bad9] truncate">${safeHtml(t.category)}</div><div class="grid grid-cols-2 gap-1"><button onclick="v11UseBuiltinTexture('${t.id}')" class="bg-[#71f4ed]/20 text-[#71f4ed] text-[10px] font-bold py-1 rounded">Usar</button><button onclick="v11SaveBuiltinTexture('${t.id}')" class="bg-[#ffd879]/20 text-[#ffd879] text-[10px] font-bold py-1 rounded">Salvar</button></div></div>`).join('');
  }

  function findBuiltin(id){ return ensureBuiltins().find(t=>t.id===id); }
  window.v12GetPattern=id=>findBuiltin(id)?.dataUrl||null;
  window.v11UseBuiltinTexture=function(id){ const item=findBuiltin(id); if(item) applyTextureData(item); }
  window.v11SaveBuiltinTexture=function(id){ const item=findBuiltin(id); if(item) saveTextureItem({id:'tex_'+id+'_'+Date.now(),name:item.name,dataUrl:item.dataUrl}); }
  window.v11SetTextureFilter=function(cat){ v11Filter=cat; renderBuiltinTextures(); }
  window.v11GenerateTextureVariant=function(){ generateVariant(); }
  window.v11UseGeneratedTexture=function(){ if(v11GeneratedTexture) applyTextureData(v11GeneratedTexture); else showToast('Gere uma textura primeiro.'); }
  window.v11SaveGeneratedTexture=function(){ if(v11GeneratedTexture) saveTextureItem(v11GeneratedTexture); else showToast('Gere uma textura primeiro.'); }
  window.v11ImportTextureFile=function(event){ const file=event.target.files[0]; if(!file) return; const reader=new FileReader(); reader.onload=()=>{ const item={id:'imp_'+Date.now(),name:file.name.replace(/\.[^.]+$/,''),dataUrl:reader.result}; saveTextureItem(item); drawPreview(item.dataUrl); const meta=byId('v11GeneratedTextureMeta'); if(meta) meta.textContent=`Importada: ${item.name}`; v11GeneratedTexture=item;}; reader.readAsDataURL(file); event.target.value=''; }
  window.v11ImportTextureURL=async function(){ const input=byId('v11TextureUrl'); const url=(input?.value||'').trim(); if(!url) return showToast('Cole um link de imagem primeiro.'); try{ const img=await loadImage(url); const c=createCanvas(Math.min(1024,Math.max(img.naturalWidth||img.width, img.naturalHeight||img.height))); c.getContext('2d').drawImage(img,0,0,c.width,c.height); const item={id:'url_'+Date.now(),name:'Imagem externa',dataUrl:c.toDataURL('image/png')}; saveTextureItem(item); v11GeneratedTexture=item; drawPreview(item.dataUrl); if(input) input.value=''; }catch(err){showToast('Não consegui importar pelo link. Use arquivo local se necessário.');} }

  // Floor-plan helpers
  window.v11enterFloorplan=function(){ switchTab('construir'); if(typeof v6view==='function') v6view('top'); if(byId('v6shape')) byId('v6shape').value='line'; setInteractionMode('guide'); showToast('Modo planta baixa: desenhe por cima e depois clique em "Erguer paredes da planta".'); }
  window.v11raiseFloorplan=function(){ if(typeof v6wall==='function') v6wall(); if(typeof v6view==='function') v6view('iso'); showToast('Paredes geradas a partir da planta baixa.'); }

  // Extra editable primitives: hexagon and octagon prisms.
  // Add buttons for extra shapes after UI is ready.
  function addShapeButtons(){ const host=byId('advancedShapeGrid'); if(!host || host.dataset.v11done) return; host.dataset.v11done='1'; host.insertAdjacentHTML('beforeend', '<button class="piece-btn p-2 rounded-xl border border-[#57466b]" data-piece="hexprism" onclick="selectBuildPiece(\'hexprism\')">Hexágono</button><button class="piece-btn p-2 rounded-xl border border-[#57466b]" data-piece="octprism" onclick="selectBuildPiece(\'octprism\')">Octógono</button><button class="piece-btn p-2 rounded-xl border border-[#57466b]" data-piece="pentprism" onclick="selectBuildPiece(\'pentprism\')">Pentágono</button><button class="piece-btn p-2 rounded-xl border border-[#57466b]" data-piece="starprism" onclick="selectBuildPiece(\'starprism\')">Estrela</button><button class="piece-btn p-2 rounded-xl border border-[#57466b]" data-piece="trapezoid" onclick="selectBuildPiece(\'trapezoid\')">Trapézio</button>'); }

  // Promote reusable library wording.
  function renameGroupsPanel(){ const sel=byId('v6groupList'); if(sel && sel.parentElement && !byId('v11groupsHelp')){ const help=document.createElement('p'); help.id='v11groupsHelp'; help.className='text-[11px] text-[#c9bad9]'; help.textContent='Tudo o que você salvar como grupo reutilizável vira parte da sua biblioteca de objetos desenvolvidos e pode ser misturado em qualquer mundo ou sala.'; sel.parentElement.appendChild(help);} }

  // Auto-save hint when saving scenario.
  const oldSaveScenario=saveCurrentScenarioToDevice;
  saveCurrentScenarioToDevice=function(){ oldSaveScenario(); renameGroupsPanel(); }

  // Extend renderSavedLibraries to keep texture lab visible.
  const oldRender=renderSavedLibraries;
  renderSavedLibraries=function(){ oldRender(); renderBuiltinTextures(); }

  function init(){ ensureBuiltins(); renderBuiltinTextures(); addShapeButtons(); renameGroupsPanel(); drawPreview(null); const meta=byId('v11GeneratedTextureMeta'); if(meta) meta.textContent='A biblioteca agora inclui dezenas de texturas base e um gerador automático de novas texturas.'; }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init,0);
})();
