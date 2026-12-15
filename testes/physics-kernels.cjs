'use strict';
function tests(C){
 let n=0;function test(x,label){if(!x)throw Error(label);n++}
 const close=(a,b)=>Math.abs(a-b)<1e-8, z=[0,0,0],s=[1,1,1];
 test(close(C.sphereSweep([-5,0,0],[5,0,0],1,z,z,1).t,.3),'sphere tunneling');
 test(C.sphereSweep([-5,3,0],[5,3,0],1,z,z,1).hit===false,'sphere miss');
 test(close(C.sphereSweep([-5,2,0],[5,2,0],1,z,z,1).t,.5),'sphere tangent');
 test(C.sphereSweep(z,z,1,z,z,1).t===0,'sphere overlap');
 test(C.sphereSweep([3,0,0],[5,0,0],1,z,z,1).hit===false,'sphere separating');
 test(close(C.sphereSweep([-5,0,0],[0,0,0],1,[5,0,0],z,1).t,.8),'sphere both moving');
 test(close(C.boxSweep([-5,0,0],[5,0,0],s,z,z,s).t,.3),'box tunneling');
 test(!C.boxSweep([-5,3,0],[5,3,0],s,z,z,s).hit,'box miss');
 test(C.boxSweep(z,z,s,z,z,s).t===0,'box overlap');
 test(close(C.boxSweep([-5,2,0],[5,2,0],s,z,z,s).t,.3),'box tangent');
 for(let bend of [-1,1])for(let i=1;i<=20;i++){let p=[Math.cos(i)*1.5,Math.sin(i)*1.5],r=C.ik2(p,1,1,bend);test(r.reachable&&Math.hypot(r.end[0]-p[0],r.end[1]-p[1])<1e-8,'ik target')}
 test(!C.ik2([3,0],1,1).reachable,'ik outside');
 test(!C.ik2([.1,0],2,1).reachable,'ik inside');
 const square=[[-1,-1],[1,-1],[1,1],[-1,1]];
 test(close(C.support(square,[0,0]).margin,1),'support center');
 test(!C.support(square,[2,0]).stable,'support outside');
 test(!C.support([[0,0],[1,0],[2,0]],[0,0]).stable,'support degenerate');
 test(C.support(square,[1,0]).stable,'support boundary');
 test(close(C.differential(2,0,1,.5).left,4),'straight wheel');
 const d=C.differential(0,2,1,.5);test(close(d.left,-2)&&close(d.right,2),'turn in place');
 for(let i=1;i<=1000;i++){let x=2+i*.01,r=C.sphereSweep([-x,0,0],[x,0,0],.5,z,z,.5);test(r.hit&&close(r.t,(x-1)/(2*x)),'sweep generated fixture');let b=C.boxSweep([-x,0,0],[x,0,0],[.5,.5,.5],z,z,[.5,.5,.5]);test(b.hit&&close(b.t,(x-1)/(2*x)),'box generated fixture')}
 for(const f of [()=>C.sphereSweep(z,z,-1,z,z,1),()=>C.boxSweep(z,z,[0,1,1],z,z,s),()=>C.ik2([0,NaN],1,1),()=>C.differential(0,0,0,1)]){let caught=false;try{f()}catch(e){caught=true}test(caught,'invalid input')}
 return {passed:n,failed:0,scope:'linear sphere/AABB CCD, planar IK, static support polygon, differential drive; not integrated into game'};
}
console.log(JSON.stringify(tests(require('../js/xodo-physics-kernels.js')),null,2));
