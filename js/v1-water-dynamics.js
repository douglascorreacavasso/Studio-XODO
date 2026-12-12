/* V1.0.8 — isolated vertical sphere buoyancy bench, fixed step. */
(function(root){const api=(function makeFloat(){
'use strict';const g=9.8,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),assert=(ok,msg)=>{if(!ok)throw Error(msg)};
function config(c){assert(c&&[c.radius,c.density,c.fluidDensity,c.depth,c.drag].every(Number.isFinite)&&c.radius>=.05&&c.radius<=10&&c.density>=.05&&c.density<=100&&c.fluidDensity>=.05&&c.fluidDensity<=100&&c.depth>=2*c.radius&&c.depth<=100&&c.drag>=.1&&c.drag<=20,'Parâmetros inválidos: profundidade deve comportar esfera');return c}
function fraction(c,y){config(c);assert(Number.isFinite(y),'Altura inválida');let r=c.radius,h=clamp(c.depth-y+r,0,2*r);return h*h*(3*r-h)/(4*r*r*r)}
function step(c,state,dt=1/120){config(c);assert(state&&[state.y,state.v,dt].every(Number.isFinite)&&state.y>=c.radius-1e-9&&dt>0&&dt<=1/120,'Estado ou passo inválido');let f=fraction(c,state.y),acc=g*(c.fluidDensity/c.density*f-1)-c.drag*f*state.v;let v=state.v+acc*dt,y=state.y+v*dt;if(y<c.radius){y=c.radius;v=Math.max(0,v)}return {y,v}}
function run(c,seconds=20){config(c);assert(Number.isFinite(seconds)&&seconds>0&&seconds<=120,'Duração inválida');let s={y:c.depth+c.radius,v:0},samples=[],n=Math.ceil(seconds*120);for(let i=0;i<n;i++){s=step(c,s);if(i%12===0||i===n-1)samples.push({t:(i+1)/120,...s,fraction:fraction(c,s.y)})}return {final:s,samples}}
return Object.freeze({config,fraction,step,run});
})();if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoFloatBench=api;})(globalThis);
