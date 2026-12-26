import * as THREE from '/node_modules/three/build/three.module.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
class B{ constructor(){this.p=[];this.n=[];this.l=[];this.u=[];this.b=[];this.m=[];this.id=0;}
  tri(a,b,c,na,nb,nc){const n=na||b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    for(const [v,m] of [[a,na||n],[b,nb||n],[c,nc||n]]){this.p.push(v.x,v.y,v.z);this.n.push(m.x,m.y,m.z);}
    const g=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),ay=Math.abs(g.y),ax=Math.abs(g.x),az=Math.abs(g.z);
    for(const v of [a,b,c])this.u.push(...(ay>.62?[v.x,v.z]:ax>=az?[v.z,v.y]:[v.x,v.y]));this.b.push(1,0,0,0,1,0,0,0,1);this.m.push(this.id,this.id,this.id);}
  line(a,b){this.l.push(a.x,a.y,a.z,b.x,b.y,b.z);}
  // sections: [z, cy, halfW, up, down, exponent]; rings = seam indexes; longs = ring vertex indexes drawn lengthwise
  loft(S,{cx=0,rings=[],longs=[],N=32,sub=4,warp=null}={}){
    const f=[];const at=u=>{const i=Math.min(S.length-2,Math.floor(u)),k=u-i,s=k*k*(3-2*k);return S[i].map((v,j)=>v+(S[i+1][j]-v)*(j==0?k:(k*.5+s*.5)));};
    const M=(S.length-1)*sub;
    for(let i=0;i<=M;i++){const [z,cy,w,u,d,e]=at(i/sub),r=[];
      for(let j=0;j<N;j++){const a=j/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
        r.push(V(cx+w*Math.sign(c)*Math.abs(c)**(2/e),cy+(s>0?u:d)*Math.sign(s)*Math.abs(s)**(2/e),z));}if(warp)r.forEach(warp);f.push(r);}
    const nm=(i,j)=>{const a=f[Math.min(M,i+1)][j],b=f[Math.max(0,i-1)][j],c=f[i][(j+1)%N],d=f[i][(j+N-1)%N];
      return c.clone().sub(d).cross(a.clone().sub(b)).normalize().multiplyScalar(1);};
    const ns=f.map((r,i)=>r.map((_,j)=>nm(i,j)));
    for(let i=0;i<M;i++)for(let j=0;j<N;j++){const k=(j+1)%N;
      this.tri(f[i][j],f[i+1][j],f[i][k],ns[i][j],ns[i+1][j],ns[i][k]);this.tri(f[i][k],f[i+1][j],f[i+1][k],ns[i][k],ns[i+1][j],ns[i+1][k]);}
    for(const q of rings)for(let j=0;j<N;j++)this.line(f[q*sub][j],f[q*sub][(j+1)%N]);
    for(const j of longs)for(let i=0;i<M;i++)this.line(f[i][j],f[i+1][j]);
  }
  // lifting surface: root LE/TE, tip LE/TE, thickness direction
  fin(rl,rt,tl,tt,n,hr=.11,ht=.03,seams=[.72]){
    const L=(a,b,k)=>a.clone().lerp(b,k),r=L(rl,rt,.4),t=L(tl,tt,.4);
    for(const s of [1,-1]){const R=r.clone().addScaledVector(n,s*hr),T=t.clone().addScaledVector(n,s*ht);
      this.tri(rl,tl,R);this.tri(R,tl,T);this.tri(R,T,rt);this.tri(rt,T,tt);this.tri(tl,tt,T);
      for(const k of seams){const kk=(k-.4)/.6;this.line(L(R,rt,kk).addScaledVector(n,s*.01),L(T,tt,kk).addScaledVector(n,s*.01));}
      const a=.55;this.line(L(rl,tl,a).addScaledVector(n,s*.02),L(R,T,a).addScaledVector(n,s*.012));this.line(L(R,T,a).addScaledVector(n,s*.012),L(rt,tt,a));}
    this.line(rl,tl);this.line(tl,tt);this.line(tt,rt);
  }
  mir(fn){for(const s of [1,-1])fn(s);}
  done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    const pp=this.p,nT=pp.length/9,ek=(i)=>[0,1,2].map(q=>Math.round(pp[i*3+q]*500)).join(),mp=new Map(),fn=[],E=[];
  for(let f=0;f<nT;f++){const a=[0,1,2].map(q=>new THREE.Vector3(pp[f*9+q*3],pp[f*9+q*3+1],pp[f*9+q*3+2])),c=a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])),ar=c.length();fn.push({n:c.normalize(),a,ar});for(let q=0;q<3;q++){const u=ek(f*3+(q+1)%3),v=ek(f*3+(q+2)%3);if(u==v)continue;const k=u<v?u+'|'+v:v+'|'+u;(mp.get(k)||mp.set(k,[]).get(k)).push([f,q]);}}
  const H=new Float32Array(nT*3).fill(99);for(const l of mp.values()){if(l.length<2)continue;let sh=0;const dr=([f,q])=>{const a=fn[f].a,o=a[(q+1)%3],e=a[(q+2)%3].clone().sub(o).normalize(),w=a[q].clone().sub(o);return w.addScaledVector(e,-w.dot(e)).normalize();};for(let i=0;i<l.length;i++)for(let k=0;k<i;k++)if(fn[l[i][0]].ar>1e-5&&fn[l[k][0]].ar>1e-5){const c=dr(l[i]).dot(dr(l[k]));if(c>-.72&&c<.9999)sh=1;}if(sh)for(const [f,q] of l){const a=fn[f].a,L=a[(q+1)%3].distanceTo(a[(q+2)%3]);H[f*3+q]=fn[f].ar/Math.max(L,1e-4);}}
  for(let f=0;f<nT;f++)for(let q=0;q<3;q++)E.push(H[f*3],H[f*3+1],H[f*3+2]);g.setAttribute('aE',new THREE.Float32BufferAttribute(E,3));
  g.setAttribute('aUV',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('aB',new THREE.Float32BufferAttribute(this.b,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(this.m,1));const l=new THREE.BufferGeometry();l.setAttribute('position',new THREE.Float32BufferAttribute(this.l,3));return{solid:g,lines:l};}
}
const Y=V(0,1,0);
// proportions measured from the user's reference screenshots (top, side, front, rear); own geometry, gear up, no markings
export function f16(){const b=new B(),d=new B();d.id=3;
  // cockpit: tub, seat, pilot
  const crew=(z,y)=>{d.id=3;d.loft([[z-.9,y-.12,.3,.1,.1,3],[z+.75,y-.1,.32,.1,.1,3]],{sub:1});d.loft([[z+.2,y+.12,.2,.34,.3,4],[z+.36,y+.16,.2,.36,.3,4]],{sub:1});
    d.id=4;d.loft([[z-.28,y-.02,.12,.08,.1,2],[z-.05,y+.02,.25,.16,.2,2.4],[z+.2,y+.04,.24,.18,.2,2.4]],{sub:2});d.loft([[z-.17,y+.33,.02,.02,.02,2],[z-.12,y+.33,.1,.1,.1,2],[z,y+.34,.155,.16,.15,2],[z+.12,y+.33,.11,.11,.11,2],[z+.17,y+.33,.02,.02,.02,2]],{sub:2});
    d.id=5;d.loft([[z-.185,y+.34,.03,.02,.02,2],[z-.13,y+.345,.112,.07,.07,2],[z-.03,y+.35,.162,.09,.06,2]],{sub:2});d.id=3;};crew(-3.15,.56);
  b.loft([[-7.6,-.1,.03,.03,.03,2],[-6.8,-.08,.25,.24,.24,2],[-5.8,-.04,.46,.43,.42,2],[-4.8,0,.57,.5,.52,2],[-3.4,0,.66,.55,.6,2.1],[-1.5,0,.8,.64,.66,2.3],[1.0,0,.84,.64,.74,2.4],[3.4,0,.8,.66,.72,2.2],[5.0,0,.72,.66,.68,2],[6.07,0,.65,.64,.64,2]],{rings:[2,3,5,7,8,9],longs:[4,12,20,28]});
  b.loft([[-8.25,-.1,.012,.012,.012,2],[-7.55,-.1,.03,.03,.03,2]],{longs:[0,8,16,24],sub:1});                                     // nose probe
  b.id=1;b.loft([[6.07,0,.62,.61,.61,2],[6.5,0,.56,.55,.55,2],[6.96,0,.46,.45,.45,2]],{rings:[1,2],longs:[0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30]});b.id=0;
  // blended body: strakes flare out from beside the canopy into the wing root, then narrow to the tail shelves
  b.loft([[-5.1,.04,.5,.03,.03,1.25],[-3.6,.05,.74,.12,.1,1.25],[-2.45,.05,1.0,.22,.14,1.25],[-1.4,.05,1.28,.3,.18,1.3],[-.65,.05,1.46,.34,.22,1.35],[1.4,.05,1.36,.4,.26,1.5],[3.3,.05,1.18,.42,.28,1.8],[4.75,.03,1.08,.3,.26,2.2]],{rings:[3,4,6,7],longs:[0,16]});
  b.loft([[-1.75,.5,.42,.46,.2,2],[.2,.45,.36,.36,.2,2],[2.6,.45,.24,.34,.2,2],[4.0,.6,.19,.4,.2,2],[6.55,.72,.15,.3,.2,2]],{rings:[1,3,4]});   // spine and fin-root housing
  b.loft([[-3.3,-.62,.8,.2,.4,2.5],[-2.2,-.6,.84,.36,.44,2.5],[-.2,-.56,.82,.4,.48,2.5],[1.8,-.45,.74,.35,.46,2.3],[3.4,-.3,.6,.3,.42,2.1]],{rings:[0,1,2,3],longs:[24,19,29]});   // wide chin intake
  d.loft([[-3.33,-.62,.72,.14,.32,2.5],[-3.28,-.62,.72,.14,.32,2.5]]);for(let i=0;i<24;i++){const p=j=>{const a=j/24*Math.PI*2,c=Math.cos(a),q=Math.sin(a);return V(.72*Math.sign(c)*Math.abs(c)**.8,-.62+(q>0?.14:.32)*Math.sign(q)*Math.abs(q)**.8,-3.335);};d.tri(V(0,-.66,-3.335),p(i),p(i+1));}
  const can=new B();can.loft([[-5.18,.3,.04,.03,.05,2],[-4.5,.38,.33,.38,.2,2],[-3.5,.42,.43,.62,.2,2],[-2.5,.46,.43,.58,.2,2],[-1.6,.5,.4,.46,.2,2]],{rings:[1,3,4],longs:[1,15]});
  b.mir(s=>{
    b.fin(V(s*1.2,.05,-.85),V(s*1.0,.05,3.29),V(s*4.78,.05,2.0),V(s*4.78,.05,3.27),Y,.13,.04,[.28,.78]);
    b.loft([[3.2,0,.21,.16,.16,3],[5.4,0,.2,.13,.13,3],[6.8,0,.15,.04,.04,3]],{cx:s*.9,rings:[1,2],longs:[4,12],sub:2});              // tail shelf / airbrake
    b.fin(V(s*1.08,0,4.6),V(s*1.08,0,7.0),V(s*2.62,-.27,6.08),V(s*2.62,-.27,7.02),Y,.07,.03,[]);
    b.fin(V(s*2.62,-.27,6.08),V(s*2.62,-.27,7.02),V(s*2.87,-.31,6.3),V(s*2.87,-.31,6.76),Y,.03,.02,[]);                               // clipped tip
    b.fin(V(s*.55,-.55,2.9),V(s*.55,-.55,4.27),V(s*.9,-1.5,3.35),V(s*.9,-1.5,4.27),V(.94,.34*s,0),.04,.02,[]);
    b.id=2;b.loft([[.5,.05,.01,.01,.01,2],[.8,.05,.065,.065,.065,2],[3.57,.05,.065,.065,.065,2]],{cx:s*4.86,rings:[1,2],longs:[0,8,16,24],sub:1});
    for(const q of [0,1])b.fin(V(s*4.86,.05,3.05),V(s*4.86,.05,3.55),V(s*(4.86+(q?0:.24)),.05+(q?.24:0),3.3),V(s*(4.86+(q?0:.24)),.05+(q?.24:0),3.55),q?V(1,0,0):Y,.01,.01,[]);
    for(const [X,z0,z1] of [[3.25,-.05,2.5],[4.2,.65,2.9]]){b.loft([[z0,-.26,.015,.015,.015,2],[z0+.35,-.26,.06,.07,.07,2],[z1,-.26,.05,.06,.06,2]],{cx:s*X,rings:[1,2],longs:[0,16,24],sub:1});
      b.fin(V(s*X,0,z0+.9),V(s*X,0,z1-.2),V(s*X,-.24,z0+.7),V(s*X,-.24,z1-.3),V(1,0,0),.05,.05,[]);}b.id=0;
  });
  b.fin(V(0,.95,3.85),V(0,.95,6.5),V(0,3.2,6.29),V(0,3.2,7.45),V(1,0,0),.1,.04,[.76]);
  b.fin(V(0,.7,1.8),V(0,.7,4.6),V(0,1.12,4.0),V(0,1.12,4.6),V(1,0,0),.07,.05,[]);
  return{body:b.done(),canopy:can.done(),dark:d.done(),noz:6.9,nozR:.42,tip:[4.86,.05,3.57]};}
// F-35C (long wing, fold line), proportions measured from the user's second reference set; own geometry, gear up, no markings
export function f35(){const b=new B(),d=new B();d.id=3;
  // cockpit: tub, seat, pilot
  const crew=(z,y)=>{d.id=3;d.loft([[z-.9,y-.12,.3,.1,.1,3],[z+.75,y-.1,.32,.1,.1,3]],{sub:1});d.loft([[z+.2,y+.12,.2,.34,.3,4],[z+.36,y+.16,.2,.36,.3,4]],{sub:1});
    d.id=4;d.loft([[z-.28,y-.02,.12,.08,.1,2],[z-.05,y+.02,.25,.16,.2,2.4],[z+.2,y+.04,.24,.18,.2,2.4]],{sub:2});d.loft([[z-.17,y+.33,.02,.02,.02,2],[z-.12,y+.33,.1,.1,.1,2],[z,y+.34,.155,.16,.15,2],[z+.12,y+.33,.11,.11,.11,2],[z+.17,y+.33,.02,.02,.02,2]],{sub:2});
    d.id=5;d.loft([[z-.185,y+.34,.03,.02,.02,2],[z-.13,y+.345,.112,.07,.07,2],[z-.03,y+.35,.162,.09,.06,2]],{sub:2});d.id=3;};crew(-4.1,.62);
  b.loft([[-7.8,-.1,.03,.03,.03,1.7],[-7.3,-.08,.25,.19,.19,1.7],[-6.6,-.05,.48,.37,.36,1.7],[-5.2,0,.68,.52,.58,1.7],[-4.0,0,.84,.68,.8,1.75],[-3.0,0,1.0,.84,.95,1.9],[-.5,0,1.1,.95,1.02,2.1],[2.8,0,1.02,.85,1.12,2.1],[4.7,0,.82,.7,.82,2],[5.76,0,.67,.64,.64,2]],{rings:[2,4,5,6,7,8,9],longs:[0,16,8,20,28]});
  b.id=1;b.loft([[5.76,0,.64,.61,.61,2],[6.05,0,.58,.55,.55,2],[6.35,0,.49,.47,.47,2]],{rings:[1,2],longs:Array.from({length:16},(_,i)=>i*2)});b.id=0;
  b.loft([[-3.15,.52,.52,.6,.3,2],[-1.6,.5,.66,.57,.3,2],[1.5,.45,.66,.5,.3,2],[4.6,.4,.4,.3,.2,2]],{rings:[1,2]});
  const can=new B();can.loft([[-5.98,.26,.05,.04,.05,2],[-5.2,.38,.44,.44,.2,2],[-4.3,.48,.56,.66,.2,2],[-3.6,.5,.56,.66,.2,2],[-3.05,.5,.5,.6,.2,2]],{rings:[1,4],longs:[1,15]});
  b.mir(s=>{
    // side ducts: narrower at the bottom, lips swept forward to an outer point
    const wp=p=>{const q=Math.min(1,Math.max(0,(-1.5-p.z)/1.6));p.x-=s*Math.max(0,-p.y-.05)*.5;p.z-=(Math.abs(p.x)-.95)*.8*q;return p;};
    b.loft([[-3.1,-.15,.5,.48,.74,4.5],[-2,-.12,.56,.5,.8,3.8],[-.6,-.08,.62,.44,.84,3],[2.5,-.06,.62,.4,.86,2.6],[4.6,-.02,.55,.3,.55,2.4],[6.2,0,.42,.15,.24,2.4],[7.7,0,.16,.05,.05,2.4]],{cx:s*1.2,rings:[0,1,2,3,4,5],longs:[4,12,20,28],warp:wp});
    const c=[[.8,.27],[1.62,.27],[1.62,-.82],[.8,-.82]].map(([X,Yy])=>wp(V(s*X,Yy,-3.06)));d.tri(c[0],c[1],c[2]);d.tri(c[0],c[2],c[3]);
    b.fin(V(s*1.62,.06,-.72),V(s*1.62,.06,5.2),V(s*6.58,.2,2.63),V(s*6.58,.2,4.03),Y,.16,.03,[.8]);
    for(const e of [.13,-.05])b.line(V(s*4.52,.14+e,1.36),V(s*4.52,.14+e,4.5));                                                         // wing fold
    b.fin(V(s*1.5,0,4.72),V(s*1.06,0,7.9),V(s*4.02,.03,6.4),V(s*4.02,.03,7.36),Y,.07,.02,[]);
    b.fin(V(s*1.42,.35,3.8),V(s*1.42,.35,6.1),V(s*2.28,2.8,6.27),V(s*2.28,2.8,7.58),V(.943,-.33*s,0),.09,.03,[.74]);
  });
  return{body:b.done(),canopy:can.done(),dark:d.done(),noz:6.3,nozR:.45,tip:[6.58,.2,4.0]};}
