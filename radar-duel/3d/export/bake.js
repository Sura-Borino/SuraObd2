// appended to head.js + mid.js (up to makeJet): bakes the film's jet paint into textures and packs one GLB per jet
import {GLTFExporter} from '/node_modules/three/examples/jsm/exporters/GLTFExporter.js';
import {mergeVertices} from '/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
const S=4096,PAD=6;
// outward winding and normals, then flat islands: one per part, facing direction and connected patch
function prep(geo,parts,surf){const p=geo.attributes.position.array,n=geo.attributes.normal.array,nT=p.length/9,tri=[];
 const at=(a,f,q)=>v3(a[f*9+q*3],a[f*9+q*3+1],a[f*9+q*3+2]);const islands=[];const own=new Int32Array(nT).fill(-1);parts.forEach((q,i)=>{for(let f=q.a;f<q.b;f++)own[f]=i;});
 const list=parts.map(q=>[...Array(q.b-q.a)].map((_,i)=>q.a+i));for(let f=0;f<nT;f++)if(own[f]<0)list.push([f]);
 list.forEach((fs,pi)=>{const part=parts[pi],T=fs.map(f=>{const v=[0,1,2].map(q=>at(p,f,q)),m=[0,1,2].map(q=>at(n,f,q)),g=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));return{f,v,m,g,c:v[0].clone().add(v[1]).add(v[2]).divideScalar(3)};}).filter(t=>t.g.length()>1e-7);
  if(!T.length)return;
  if(part&&part.k=='fin'){const c=v3(0,0,0);T.forEach(t=>c.add(t.c));c.divideScalar(T.length);T.forEach(t=>t.fl=t.g.dot(t.c.clone().sub(c))<0);}
  else if(part){let s=0;const by={};T.forEach(t=>{const k=Math.round(t.c.z*4);(by[k]||=[]).push(t);});for(const l of Object.values(by)){const c=v3(0,0,0);l.forEach(t=>c.add(t.c));c.divideScalar(l.length);l.forEach(t=>{const d=t.c.clone().sub(c);d.z=0;s+=t.g.dot(d);});}T.forEach(t=>t.fl=s<0);}
  else T.forEach(t=>t.fl=t.g.z>0);                                        // lone faces are the intake blanks: they face the nose
  const cls={};T.forEach(t=>{if(t.fl){t.g.negate();}t.o=t.fl?[0,2,1]:[0,1,2];const g=t.g.clone().normalize();t.m=t.m.map(m=>m.lengthSq()<.01||!isFinite(m.x)?g.clone():m.dot(g)<0?m.clone().negate():m);
   const y=Math.abs(g.y)>.62,x=!y&&Math.abs(g.x)>=Math.abs(g.z);t.ax=y?'y':x?'x':'z';(cls[t.ax+(g[t.ax]>0)]||=[]).push(t);});
  for(const l of Object.values(cls)){const par=l.map((_,i)=>i),fd=i=>{while(par[i]!=i)i=par[i]=par[par[i]];return i;},mp=new Map();
   l.forEach((t,i)=>t.v.forEach(v=>{const k=[v.x,v.y,v.z].map(q=>Math.round(q*2000)).join();if(mp.has(k))par[fd(i)]=fd(mp.get(k));else mp.set(k,i);}));
   const gr={};l.forEach((t,i)=>(gr[fd(i)]||=[]).push(t));for(const ts of Object.values(gr)){const A=ts[0].ax,uv=v=>A=='y'?[v.z,v.x]:A=='x'?[v.z,v.y]:[v.x,v.y];let a=[1e9,1e9],b=[-1e9,-1e9];ts.forEach(t=>{t.q=t.v.map(uv);t.q.forEach(q=>{for(const i of [0,1]){a[i]=Math.min(a[i],q[i]);b[i]=Math.max(b[i],q[i]);}});});
    let w=b[0]-a[0],h=b[1]-a[1];const rot=h>w;if(rot)[w,h]=[h,w];islands.push({ts,a,w,h,rot,surf,geo});}}});
 return islands;}
function pack(I){I.sort((a,b)=>b.h-a.h);const tr=k=>{const sh=[];let y=0;for(const i of I){const w=Math.ceil(i.w*k)+PAD*2,h=Math.ceil(i.h*k)+PAD*2;if(w>S)return 0;let s=sh.find(s=>s.x+w<=S&&h<=s.h);if(!s){if(y+h>S)return 0;s={x:0,y,h};y+=h;sh.push(s);}i.X=s.x+PAD;i.Y=s.y+PAD;s.x+=w;}return 1;};
 let a=10,b=600;for(let i=0;i<24;i++){const m=(a+b)/2;tr(m)?a=m:b=m;}tr(a);return a;}
const LAY={body:0,dark:1,canopy:2};
function unwrap(m){let I=[];for(const s of ['body','dark','canopy'])I.push(...prep(m[s].solid,m[s].parts,s));const k=pack(I);const out={};
 for(const s of ['body','dark','canopy']){const P=[],N=[],T=[],Q=[],B=[],E=[],M=[];for(const i of I)if(i.surf==s)for(const t of i.ts)for(const o of t.o){const g=i.geo.attributes,j=t.f*3+o;P.push(...t.v[o].toArray());N.push(...t.m[o].toArray());
   let u=t.q[o][0]-i.a[0],v=t.q[o][1]-i.a[1];if(i.rot)[u,v]=[v,u];Q.push((i.X+u*k)/S,(i.Y+v*k)/S);T.push(g.aUV.getX(j),g.aUV.getY(j));B.push(...[0,1,2].map(c=>g.aB.array[j*3+c]));E.push(...[0,1,2].map(c=>g.aE.array[j*3+c]));M.push(g.aM.getX(j));}
  const G=new THREE.BufferGeometry(),A=(n,a,c)=>G.setAttribute(n,new THREE.Float32BufferAttribute(a,c));A('position',P,3);A('normal',N,3);A('uv',Q,2);A('aUV',T,2);A('aB',B,3);A('aE',E,3);A('aM',M,1);out[s]=G;}
 return{geo:out,k,n:I.length};}
function bake(U_,kind,sk){R.setSize(S,S,false);const mats=[0,1].map(gl=>{const m=jet({kind,skin:sk,glass:gl});m.transparent=false;m.depthTest=false;m.depthWrite=false;m.blending=THREE.NoBlending;m.uniforms.uPass={value:0};
  m.vertexShader=m.vertexShader.replace('attribute vec2 aUV;','attribute vec2 aUV;').replace(/gl_Position=.*$/,'gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);}');
  let f=m.fragmentShader;const need=[['on*=fl;',''],['mat3 R3=mat3(modelMatrix);','mat3 R3=mat3(1.);']];for(const [a,b] of need){if(!f.includes(a))throw Error('shader changed: '+a);f=f.replace(a,b);}
  const cut=f.indexOf(' vec3 F0=mix(f0,b,me);');if(cut<0)throw Error('shader changed: F0');
  f='uniform int uPass;\n'+f.slice(0,cut)+` float al=1.;n=normalize(n);
  if(uGl>.5){b=uK<.5?vec3(.03,.035,.04):vec3(.42,.26,.08);al=uK<.5?.50:.72;me=uK<.5?0.:.75;if(uK<.5?abs(O.z+2.45)<.055||O.z>-1.72||O.z<-4.95:abs(O.z+5.1)<.03||O.z>-3.15){al=1.;b=vec3(.10,.12,.14);ro=.5;me=.2;}}
  vec3 tg=dFdx(O);tg=normalize(tg-on*dot(tg,on));vec3 bt=cross(on,tg);if(dot(bt,dFdy(O))<0.)bt=-bt;
  if(uPass==0)gl_FragColor=vec4(mix(b*12.92,1.055*pow(max(b,0.),vec3(1./2.4))-.055,step(.0031308,b)),al);
  else if(uPass==1)gl_FragColor=vec4(1.,clamp(ro,.04,1.),clamp(me,0.,1.),1.);
  else if(uPass==2)gl_FragColor=vec4(normalize(vec3(dot(n,tg),dot(n,bt),max(dot(n,on),.05)))*.5+.5,1.);
  else gl_FragColor=vec4(pow(clamp(em,0.,1.),vec3(1./2.2)),1.);}`;m.fragmentShader=f;return m;});
 const sc=new THREE.Scene();for(const s in U_.geo){const m=new THREE.Mesh(U_.geo[s],mats[s=='canopy'?1:0]);m.frustumCulled=false;sc.add(m);}
 const rt=new THREE.WebGLRenderTarget(S,S,{depthBuffer:false}),px=[];
 for(let k=0;k<4;k++){mats.forEach(m=>m.uniforms.uPass.value=k);R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(sc,cam);const d=new Uint8Array(S*S*4);R.readRenderTargetPixels(rt,0,0,S,S,d);const o=new Uint8ClampedArray(S*S*4);for(let y=0;y<S;y++)o.set(d.subarray((S-1-y)*S*4,(S-y)*S*4),y*S*4);px.push(new Uint32Array(o.buffer));}
 R.setRenderTarget(null);
 const cov=new Uint8Array(S*S);let c=0;for(let i=0;i<S*S;i++)if(px[1][i]>>>24){cov[i]=1;c++;}
 for(let r=0;r<PAD;r++){const nx=[];for(let i=S+1;i<S*S-S-1;i++)if(!cov[i]){const j=cov[i-1]?i-1:cov[i+1]?i+1:cov[i-S]?i-S:cov[i+S]?i+S:0;if(j)nx.push(i,j);}for(let q=0;q<nx.length;q+=2){for(const a of px)a[nx[q]]=a[nx[q+1]];cov[nx[q]]=1;}}
 const fill=[0xff383838,0xff0080ff,0xffff8080,0xff000000];return{fill:c/S/S,cv:px.map((a,k)=>{for(let i=0;i<S*S;i++)if(!cov[i])a[i]=fill[k];const c=document.createElement('canvas');c.width=c.height=S;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(a.buffer),S,S),0,0);return c;})};}
window.EXPORT=async(name)=>{const f=name=='F-16',m=(f?f16:f35)(),u=unwrap(m),b=bake(u,f?0:1,f?SK16:SK35);
 const tx=(c,srgb,n)=>{const t=new THREE.CanvasTexture(c);t.flipY=false;t.name=n;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;return t;};
 const [bc,orm,nr,em]=[tx(b.cv[0],1,'basecolor'),tx(b.cv[1],0,'metallic_roughness'),tx(b.cv[2],0,'normal'),tx(b.cv[3],1,'emissive')];
 const mk=(n,o)=>Object.assign(new THREE.MeshStandardMaterial({map:bc,roughnessMap:orm,metalnessMap:orm,normalMap:nr,roughness:1,metalness:1,...o}),{name:n});
 const body=mk(name+' paint',{side:THREE.DoubleSide,emissiveMap:em,emissive:0xffffff}),glass=mk(name+' canopy',{transparent:true,depthWrite:false,side:THREE.DoubleSide});
 const root=new THREE.Group();root.name=name;let tris=0;
 for(const [s,n,mt] of [['body','Airframe',body],['dark','Cockpit',body],['canopy','Canopy',glass]]){const g=u.geo[s];for(const a of ['aUV','aB','aE','aM'])g.deleteAttribute(a);g.rotateY(Math.PI);const w=mergeVertices(g,1e-4);tris+=w.index.count/3;const q=new THREE.Mesh(w,mt);q.name=n;root.add(q);}
 const glow=new THREE.Mesh(new THREE.CircleGeometry(m.nozR,28).rotateY(Math.PI).translate(0,0,-(m.noz-.12)),new THREE.MeshStandardMaterial({color:0x100804,emissive:f?0xff8f42:0xff6b21,roughness:1,name:'Engine glow'}));glow.name='Engine glow';root.add(glow);
 const buf=await new GLTFExporter().parseAsync(root,{binary:true,maxTextureSize:S});
 await fetch('/save/'+name.toLowerCase().replace('-','')+'.glb',{method:'POST',body:buf});return{tris,islands:u.n,pxPerM:u.k,fill:b.fill,MB:buf.byteLength/1e6};};
window.OK=1;
