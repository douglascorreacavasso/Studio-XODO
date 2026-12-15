(function(G){'use strict';
const eq=(a,b,t=.0021)=>Math.abs(a-b)<=t,copy=o=>JSON.parse(JSON.stringify(o)),dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
// A fábrica misturava canto inferior X/Z e centro. As exceções são os quatro auxiliares centrados,
// identificados por nome, dimensões, cor e extremidade do membro; não recentralizar esferas/cápsulas.
function correct(body){if(body.assemblyVersion===5)return copy(body);const b=copy(body);let changed=0;
for(let i=0;i<b.pecas.length;i++){let p=b.pecas[i];if(p.k!=='rbox')continue;const s=p.s,a=p.p;
const centered=p.n==='cabeca'||p.n==='esteira'||(p.c==='#26233a'&&eq(s[2],.01)&&b.pecas.some(q=>q.n==='cabeca'&&eq(q.p[0],a[0])&&eq(q.s[0]*.86,s[0])&&eq(q.s[1]*.5,s[1])))||
(p.c==='$2'&&eq(s[0],.05)&&eq(s[1],.085)&&eq(s[2],.035)&&b.pecas.some(q=>q.n==='cabeca'&&eq(Math.abs(q.p[0]-a[0]),q.s[0]*.84)&&eq(q.p[2],a[2])))||
(p.c==='#3b3f4d'&&b.pecas.some(q=>q.k==='cap'&&q.j===p.j&&eq(q.b[0],a[0])&&eq(q.b[2]+q.s[0]/.9*.5,a[2])&&eq(s[0],q.s[0]/.9*1.3)&&eq(s[1],q.s[0]/.9*.65)));
if(!centered){p.p=[+(a[0]+s[0]).toFixed(4),a[1],+(a[2]+s[2]).toFixed(4)];changed++}}
b.assemblyVersion=5;b.assemblyShiftCount=changed;return b}
const api={correct};if(typeof module==='object'&&module.exports)module.exports=api;else G.XodoAssembly=api;
})(globalThis);
