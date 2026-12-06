from pathlib import Path
import re
r=Path(__file__).resolve().parents[1];s=(r/'index-local.html').read_text();s=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (r/m[1]).read_text()+'</style>',s);s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(r/m[1]).read_text()+'\n</script>',s)
# update visible labels only, not internal functions or CSS identifiers
s=s.replace('XODÓ Studio V32','XODÓ Studio V33')
(r/'offline'/'XODO_V33_Offline.html').write_text(s)
old="function desktop(){return new URLSearchParams(location.search).get('layout')==='desktop'||(new URLSearchParams(location.search).get('layout')!=='mobile'&&matchMedia('(min-width: 1000px) and (pointer: fine)').matches)}"
for name,forced in [('PC','true'),('Celular','false')]:
 assert old in s;(r/'offline'/('XODO_V33_'+name+'.html')).write_text(s.replace(old,"function desktop(){return new URLSearchParams(location.search).get('layout')?new URLSearchParams(location.search).get('layout')==='desktop':"+forced+"}"))
