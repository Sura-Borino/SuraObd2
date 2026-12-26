import * as THREE from '/node_modules/three/build/three.module.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
class B{ constructor(){this.p=[];this.n=[];this.l=[];}
  tri(a,b,c,na,nb,nc){const n=na||b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    for(const [v,m] of [[a,na||n],[b,nb||n],[c,nc||n]]){this.p.push(v.x,v.y,v.z);this.n.push(m.x,m.y,m.z);}}
  line(a,b){this.l.push(a.x,a.y,a.z,b.x,b.y,b.z);}
  // sections: [z, cy, halfW, up, down, exponent]; rings = seam indexes; longs = ring vertex indexes drawn lengthwise
  loft(S,{cx=0,rings=[],longs=[],N=32,sub=4}={}){
    const f=[];const at=u=>{const i=Math.min(S.length-2,Math.floor(u)),k=u-i,s=k*k*(3-2*k);return S[i].map((v,j)=>v+(S[i+1][j]-v)*(j==0?k:(k*.5+s*.5)));};
    const M=(S.length-1)*sub;
    for(let i=0;i<=M;i++){const [z,cy,w,u,d,e]=at(i/sub),r=[];
      for(let j=0;j<N;j++){const a=j/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
        r.push(V(cx+w*Math.sign(c)*Math.abs(c)**(2/e),cy+(s>0?u:d)*Math.sign(s)*Math.abs(s)**(2/e),z));}f.push(r);}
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
    const l=new THREE.BufferGeometry();l.setAttribute('position',new THREE.Float32BufferAttribute(this.l,3));return{solid:g,lines:l};}
}
const Y=V(0,1,0);
// proportions measured from the user's reference screenshots (top, side, front, rear); own geometry, gear up, no markings
export function f16(){const b=new B(),d=new B();
  b.loft([[-7.6,-.1,.03,.03,.03,2],[-6.8,-.08,.25,.24,.24,2],[-5.8,-.04,.46,.43,.42,2],[-4.8,0,.57,.5,.52,2],[-3.4,0,.66,.55,.6,2.1],[-1.5,0,.8,.64,.66,2.3],[1.0,0,.84,.64,.74,2.4],[3.4,0,.8,.66,.72,2.2],[5.0,0,.72,.66,.68,2],[6.07,0,.65,.64,.64,2]],{rings:[2,3,5,7,8,9],longs:[4,12,20,28]});
  b.loft([[-8.25,-.1,.012,.012,.012,2],[-7.55,-.1,.03,.03,.03,2]],{longs:[0,8,16,24],sub:1});                                     // nose probe
  b.loft([[6.07,0,.62,.61,.61,2],[6.5,0,.56,.55,.55,2],[6.96,0,.46,.45,.45,2]],{rings:[1,2],longs:[0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30]});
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
    b.loft([[.5,.05,.01,.01,.01,2],[.8,.05,.065,.065,.065,2],[3.57,.05,.065,.065,.065,2]],{cx:s*4.86,rings:[1,2],longs:[0,8,16,24],sub:1});
    for(const q of [0,1])b.fin(V(s*4.86,.05,3.05),V(s*4.86,.05,3.55),V(s*(4.86+(q?0:.24)),.05+(q?.24:0),3.3),V(s*(4.86+(q?0:.24)),.05+(q?.24:0),3.55),q?V(1,0,0):Y,.01,.01,[]);
    for(const [X,z0,z1] of [[3.25,-.05,2.5],[4.2,.65,2.9]]){b.loft([[z0,-.26,.015,.015,.015,2],[z0+.35,-.26,.06,.07,.07,2],[z1,-.26,.05,.06,.06,2]],{cx:s*X,rings:[1,2],longs:[0,16,24],sub:1});
      b.fin(V(s*X,0,z0+.9),V(s*X,0,z1-.2),V(s*X,-.24,z0+.7),V(s*X,-.24,z1-.3),V(1,0,0),.05,.05,[]);}
  });
  b.fin(V(0,.95,3.85),V(0,.95,6.5),V(0,3.2,6.29),V(0,3.2,7.45),V(1,0,0),.1,.04,[.76]);
  b.fin(V(0,.7,1.8),V(0,.7,4.6),V(0,1.12,4.0),V(0,1.12,4.6),V(1,0,0),.07,.05,[]);
  return{body:b.done(),canopy:can.done(),dark:d.done(),noz:6.9,nozR:.42,tip:[4.86,.05,3.57]};}
export function f35(){const b=new B(),d=new B();
  b.loft([[-7.8,-.1,.02,.02,.02,1.6],[-7.0,-.08,.42,.26,.26,1.6],[-5.7,-.04,.82,.46,.5,1.6],[-4.2,0,1.12,.6,.68,1.7],[-2.8,0,1.3,.68,.8,1.9],[0,0,1.4,.72,.86,2.4],[3,0,1.3,.7,.8,2.4],[5.2,0,.92,.66,.7,2.1],[6.1,0,.72,.64,.64,2]],{rings:[1,3,5,7,8],longs:[0,16,8,24]});
  b.loft([[6.1,0,.68,.62,.62,2],[6.7,0,.62,.57,.57,2],[7.2,0,.52,.48,.48,2]],{rings:[1,2],longs:[0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30]});
  b.loft([[-2.6,.55,.55,.5,.3,2],[-.8,.5,.75,.52,.3,2],[1.6,.45,.7,.4,.3,2],[4.8,.4,.4,.25,.2,2]],{rings:[1,2]});
  const can=new B();can.loft([[-5.5,.32,.05,.04,.05,2],[-4.8,.4,.42,.32,.2,2],[-3.7,.46,.52,.6,.2,2],[-2.6,.5,.52,.55,.2,2]],{rings:[1,3],longs:[1,15]});
  b.mir(s=>{
    b.loft([[-2.9,-.05,.4,.46,.56,3.2],[-1.2,-.05,.62,.66,.74,3.4],[2.2,-.05,.6,.6,.72,3.2],[4.6,-.02,.42,.4,.5,3],[6.9,0,.22,.14,.2,2.6]],{cx:s*1.42,rings:[0,1,2,3],longs:[4,12,20,28]});
    d.tri(V(s*1.08,.34,-2.88),V(s*1.76,.34,-2.88),V(s*1.76,-.52,-2.88));d.tri(V(s*1.08,.34,-2.88),V(s*1.76,-.52,-2.88),V(s*1.08,-.52,-2.88));
    b.fin(V(s*1.6,.12,-1.5),V(s*1.6,.12,4.1),V(s*5.35,.05,1.6),V(s*5.35,.05,2.85),Y,.15,.04,[.28,.78]);
    b.fin(V(s*1.45,0,4.6),V(s*1.45,0,7.6),V(s*3.5,-.02,6.3),V(s*3.5,-.02,7.35),Y,.07,.02,[]);
    b.fin(V(s*1.35,.45,2.7),V(s*1.35,.45,5.7),V(s*2.35,2.75,4.75),V(s*2.35,2.75,6.05),V(.92,-.4*s,0),.09,.03,[.75]);
  });
  return{body:b.done(),canopy:can.done(),dark:d.done(),noz:7.1,nozR:.47,tip:[5.35,.05,2.6]};}
