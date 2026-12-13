/* XODÓ V1.0.6 — explicit experimental material contract. */
(function(root){const api=(function makeMaterials(){
'use strict';
const g=9.8,forces={ovo:4,base:12,pernas:30,avancado:70};
const presets=Object.freeze({
 foam:{density:.15,staticFriction:.6,rolling:.08,restitution:.4,opacity:1,emission:0,reflectivity:.05},
 wood:{density:.65,staticFriction:.45,rolling:.035,restitution:.3,opacity:1,emission:0,reflectivity:.1},
 stone:{density:2.6,staticFriction:.65,rolling:.04,restitution:.15,opacity:1,emission:0,reflectivity:.15},
 steel:{density:7.8,staticFriction:.4,rolling:.02,restitution:.55,opacity:1,emission:0,reflectivity:.8},
 glass:{density:2.5,staticFriction:.3,rolling:.015,restitution:.45,opacity:.3,emission:0,reflectivity:.45},
 luminous:{density:1.8,staticFriction:.4,rolling:.03,restitution:.3,opacity:1,emission:.8,reflectivity:.2}
});
const assert=(x,m)=>{if(!x)throw Error(m)},finite=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
function volume(o){assert(o&&[o.w,o.h,o.d].every(x=>finite(x,.00001,1000)),'Dimensões inválidas');let v=o.w*o.h*o.d;switch(o.type){case 'box':case 'slab':case 'wall':return v;case 'sphere':return v*Math.PI/6;case 'cylinder':return v*Math.PI/4;case 'cone':return v*Math.PI/12;case 'ramp':case 'tri':return v/2;default:throw Error('Volume não certificado para esta forma')}}
function validate(m){assert(m&&m.version===1&&finite(m.density,.000001,10000)&&finite(m.staticFriction,0,2)&&finite(m.rolling,0,1)&&finite(m.restitution,0,1)&&finite(m.opacity,0,1)&&finite(m.emission,0,1)&&finite(m.reflectivity,0,1),'Material inválido');return m}
function properties(o,m=o?.xodoMaterial){validate(m);let v=volume(o),mass=v*m.density;assert(Number.isFinite(mass)&&mass>0,'Massa inválida');return {volume:v,mass,weight:mass*g,density:m.density}}
function apply(o,m){let p=properties(o,m);return {...o,mass:p.mass,friction:m.staticFriction,xodoMaterial:{...m}}}
function resistance(o,slope=0){assert(finite(slope,0,89),'Inclinação inválida');let m=validate(o.xodoMaterial),p=properties(o),a=slope*Math.PI/180;let round=o.type==='sphere';let coefficient=round?m.rolling:m.staticFriction;return p.weight*(coefficient*Math.cos(a)+Math.sin(a))}
function canPush(o,p){if(!o.xodoMaterial)return true;try{return resistance(o)<= (forces[p.id]??12)+1e-9}catch{return false}}
// Opt-in load calculations: legacy objects keep their original push behavior.
function loadMass(o){if(o?.xodoMaterial)return properties(o).mass;assert(o&&finite(o.mass,0,1e12),'Massa de carga inválida');return o.mass}
function pushLoad(o,p){let mass=loadMass(o),force=forces[p.id]??12,required;
 if(o.xodoMaterial)required=resistance(o);else{assert(finite(o.friction,0,2),'Atrito inválido');required=mass*g*o.friction}
 return {mass,force,required,allowed:required<=force+1e-9};
}
function sphereFloat(o,fluid=1){assert(o.type==='sphere'&&Math.abs(o.w-o.h)<1e-8&&Math.abs(o.w-o.d)<1e-8&&finite(fluid,.000001,10000),'Flutuação requer esfera e fluido válidos');let p=properties(o),r=o.w/2,f=Math.min(1,p.density/fluid),lo=0,hi=2*r;for(let i=0;i<60;i++){let h=(lo+hi)/2,frac=h*h*(r-h/3)*Math.PI/p.volume;if(frac<f)lo=h;else hi=h}return {fraction:f,depth:f===1?2*r:(lo+hi)/2,state:p.density>fluid?'sink':p.density===fluid?'neutral':'float',maxBuoyancy:fluid*g*p.volume}}
function impulse(o,j){assert(Number.isFinite(j),'Impulso inválido');return j/properties(o).mass}
function pressure(force,area){assert(finite(force,0,1e15)&&finite(area,1e-12,1e12),'Pressão inválida');return force/area}
return Object.freeze({g,forces,presets,volume,validate,properties,apply,resistance,canPush,loadMass,pushLoad,sphereFloat,impulse,pressure});
})();if(typeof module==='object'&&module.exports)module.exports=api;else root.XodoMaterials=api;})(globalThis);
