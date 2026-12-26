import * as THREE from '/node_modules/three/build/three.module.js';
import {f16,f35} from './jets.js';
const W=innerWidth,H=innerHeight,DUR=50,V=230;
const v3=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const ss=k=>{k=cl(k);return k*k*(3-2*k);},seg=(t,a,b)=>cl((t-a)/(b-a)),eo=k=>1-(1-cl(k))**3;
const hash=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x);};
// natural cubic spline (C2, so banking stays smooth)
function spline(ts,ys){const n=ts.length,h=[],al=[],l=[1],mu=[0],z=[0],c=Array(n).fill(0),b=[],d=[];
  for(let i=0;i<n-1;i++)h[i]=ts[i+1]-ts[i];for(let i=1;i<n-1;i++)al[i]=3/h[i]*(ys[i+1]-ys[i])-3/h[i-1]*(ys[i]-ys[i-1]);
  for(let i=1;i<n-1;i++){l[i]=2*(ts[i+1]-ts[i-1])-h[i-1]*mu[i-1];mu[i]=h[i]/l[i];z[i]=(al[i]-h[i-1]*z[i-1])/l[i];}
  for(let j=n-2;j>=0;j--){c[j]=z[j]-mu[j]*c[j+1];b[j]=(ys[j+1]-ys[j])/h[j]-h[j]*(c[j+1]+2*c[j])/3;d[j]=(c[j+1]-c[j])/(3*h[j]);}
  return t=>{let i=0;while(i<n-2&&t>ts[i+1])i++;const x=t-ts[i];if(t<ts[0])return ys[0]+b[0]*x;if(t>ts[n-1]){const q=h[n-2];return ys[n-1]+(b[n-2]+2*c[n-2]*q+3*d[n-2]*q*q)*(t-ts[n-1]);}return ys[i]+x*(b[i]+x*(c[i]+x*d[i]));};}
const off=K=>{const T=K.map(k=>k[0]),f=[1,2,3].map(j=>spline(T,K.map(k=>k[j])));return t=>v3(f[0](t),f[1](t),f[2](t));};

// ---- terrain: same formula in JS and GLSL
const cx=z=>150*Math.sin(z/520)+55*Math.sin(z/230+1);
const rg=x=>1-Math.abs(Math.sin(x));
function height(x,z){const d=Math.abs(x-cx(z)),w=ss((d-75)/260);const a=x+60*Math.sin(z/170),b=z+70*Math.sin(x/210);
  return w*(130+150*rg(a/310+b/520)*rg(b/420-a/700+.6)*1.3+85*rg(a/140-b/190)+34*rg(a/61+b/83)+12*rg(a/27-b/22))+6*Math.sin(x/31)*Math.sin(z/43)+9;}
const HG=`float cx(float z){return 150.*sin(z/520.)+55.*sin(z/230.+1.);}float rg(float x){return 1.-abs(sin(x));}
float height(vec2 q){float x=q.x,z=q.y,d=abs(x-cx(z)),w=smoothstep(75.,335.,d);float a=x+60.*sin(z/170.),b=z+70.*sin(x/210.);
return w*(130.+150.*rg(a/310.+b/520.)*rg(b/420.-a/700.+.6)*1.3+85.*rg(a/140.-b/190.)+34.*rg(a/61.+b/83.)+12.*rg(a/27.-b/22.))+6.*sin(x/31.)*sin(z/43.)+9.;}`;

// ---- flight paths, per shot
const A=560,lead=(t,x=0,y=A)=>v3(x,y,-V*t);
const canyon=s=>{const z=-V*s;return v3(cx(z)*.97,88+20*Math.sin(s*1.7),z);};
const o4=off([[12.4,0,0,0],[13.1,0,0,0],[13.7,-9,2,0],[14.5,-62,6,6],[15.3,-160,4,30],[16.2,-300,-14,80],[17.2,-470,-40,150]]);
const g9=off([[27,3,9,60],[28.5,4,9,46],[29.6,4,9.5,12],[30.6,3,9,-22],[32,2,7,-44],[33,20,4,-50],[34,-14,9,-50],[35,8,1,-44],[36,2,4,-36],[37.5,4,5,-33],[38.5,4,5,-33]]);
const f9=off([[27,0,0,0],[31.8,0,0,0],[32.6,3,0,0],[33.4,12,1,0],[34.4,-5,3,0],[35.4,4,1,0],[36.4,1,1,0],[37.5,1,1,0],[38.5,1,1,0]]);
const SH=[ // id, start, F-16 path, F-35 path
 {id:1,t:0,F:t=>lead(t,8*Math.sin(t*.8)),G:t=>lead(t,16,A+9).add(v3(0,0,60))},
 {id:2,t:6,F:t=>lead(t,6*Math.sin(t*.8)),G:t=>lead(t,13+3*Math.sin(t*.9),A+7).add(v3(0,0,mix(52,34,ss(seg(t,6,10)))))},
 {id:3,t:10,F:t=>lead(t,14*Math.sin(t*1.5),A+4*Math.sin(t*1.1)),G:t=>lead(t,12*Math.sin((t-.4)*1.5),A+1).add(v3(0,0,95))},
 {id:4,t:13,F:t=>lead(t).add(o4(t)),G:t=>lead(t-.0,3,A+5).add(o4(t-.42)).add(v3(0,0,44))},
 {id:5,t:17,F:t=>canyon(t),G:t=>canyon(t-.2).add(v3(2,3,0))},
 {id:5.5,t:19.5,F:t=>canyon(t),G:t=>canyon(t-.17).add(v3(-13,11,0))},
 {id:6,t:22,F:t=>{const q=Math.max(0,t-21.7);return lead(t).add(v3(-(38*q*q/2+13.2*q*q*q/6),0,0));},G:t=>lead(t).add(v3(0,0,300))},
 {id:7,t:25.5,F:t=>{const q=Math.max(0,t-26);return lead(t).add(v3(0,100*q*q/2,88*q*q/2));},G:t=>lead(t,-1,A+1).add(v3(9,0,70-10*(t-25.5)))},
 {id:8,t:28,F:t=>lead(t).add(f9(t)),G:t=>lead(t).add(g9(t))},
 {id:10,t:37.5,F:t=>lead(t).add(v3(15,2.5,mix(44,7,eo(seg(t,37,41))))),G:t=>lead(t)},
 {id:11,t:41,F:t=>lead(t,0,A+130).add(v3(0,Math.sin(t)*.5,0)),G:t=>lead(t,0,A+130).add(v3(15,-1.5+Math.sin(t*.8+1)*.5,11))}];
const shot=t=>{let s=SH[0];for(const q of SH)if(t>=q.t-1e-6)s=q;return s;};
const accel=(P,t,h=.16)=>P(t+h).add(P(t-h)).addScaledVector(P(t),-2).multiplyScalar(1/h/h);
function pose(P,t){const p=P(t),vel=P(t+.04).sub(P(t-.04)).normalize(),up=accel(P,t).add(v3(0,9.8,0));
  up.addScaledVector(vel,-up.dot(vel));if(up.length()<3)up.lerp(v3(0,1,0),.6);up.normalize();
  const z=vel.clone().negate(),x=up.clone().cross(z).normalize(),y=z.clone().cross(x);
  const m=new THREE.Matrix4().makeBasis(x,y,z);m.setPosition(p);return m;}
const LIM=9,load=t=>accel(SH[6].F,t).add(v3(0,9.8,0)).length()/9.8;
// ---- radar pings: [time, source, strength]
const PINGS=[[.5,'F',1],[2.5,'F',1],[4.5,'F',1],[6,'F',.9],[7.5,'G',1.15],[9,'G',.8],[10.5,'G',.9],[12,'G',1],[13,'G',1],[14.5,'F',1],[16,'G',1],[17,'G',1],[18,'G',1],[19,'F',1],[20,'G',1],[21,'G',1],[22,'F',1],[23.5,'F',1],[25,'F',.9],[26,'F',.9],[32,'F',1.5],[33,'F',1],[34,'F',1],[35,'F',1],[36.5,'G',1.7],[38.5,'F',.8],[41,'F',.9],[43.5,'F',.7],[46,'F',.55]];
const pr=a=>a<0?-1:15*a/.16*Math.min(1,a/.16)+(a>.16?620*(a-.16)**1.25:0);
const FL=[];for(let i=0;i<14;i++)FL.push({t:19.55+Math.floor(i/2)*.16,s:i%2?1:-1,h:i});
const EV=[...PINGS.map(p=>({t:p[0],type:'ping',who:p[1],a:p[2]})),...FL.filter(f=>f.s<0).map(f=>({t:f.t,type:'flare'}))];

// ---- renderer and materials
const R=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);R.autoClear=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,W/H,.5,9000);
const U={uC:{value:[v3(0,0,0),v3(0,0,0),v3(0,0,0)]},uR:{value:[-1,-1,-1]},uA:{value:[0,0,0]},uAge:{value:[0,0,0]},uM:{value:1},uCam:{value:v3(0,0,0)}};
const SC=`uniform vec3 uC[3];uniform float uR[3],uA[3],uAge[3],uM;uniform vec3 uCam;const vec3 E=vec3(.62,.80,1.);
vec3 scan(vec3 p,float w,float l1,float l2){vec3 o=vec3(0.);for(int i=0;i<3;i++){float d=uR[i]-length(p-uC[i]);if(uR[i]<=0.||d<-w*3.)continue;
 float k=uA[i];o.x=max(o.x,k*exp(-d*d/(w*w))*exp(-uAge[i]*.55));if(d>0.){float a=exp(-uAge[i]*.45);o.y=max(o.y,k*a*exp(-d/l1));o.z=max(o.z,k*exp(-uAge[i]*.32)*exp(-d/l2));}}return o;}`;
const jetMat=o=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,uB:{value:0},uDark:{value:o.dark||0},uGlass:{value:o.glass||0},uTone:{value:o.tone||1},uKey:{value:1}},
 vertexShader:`varying vec3 P,N;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:SC+`varying vec3 P,N;uniform float uB,uDark,uGlass,uTone,uKey;void main(){vec3 v=normalize(uCam-P),n=normalize(N);if(dot(n,v)<0.)n=-n;
 vec3 s=scan(P,1.1,14.,900.);float rim=pow(1.-abs(dot(n,v)),3.),key=max(dot(n,normalize(vec3(-.45,.8,-.35))),0.),fil=max(dot(n,normalize(vec3(.7,-.3,.5))),0.);
 vec3 h=normalize(v+normalize(vec3(-.45,.8,-.35)));float sp=pow(max(dot(n,h),0.),uGlass>.5?90.:26.);
 vec3 c=vec3(.004,.006,.009);c+=E*uB*uTone*uKey*(.03+.30*key+.07*fil+sp*(.16+uGlass*.9));if(uGlass>.5)c*=.55;
 c+=E*uB*rim*.75;c+=E*(s.y*.35*(.3+key)+s.x*1.3*(.35+.65*max(key,rim)));c*=1.-.8*uDark;gl_FragColor=vec4(c*uM,1.);}`});
const lineMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...U,uB:{value:1},uO:{value:1}},
 vertexShader:`varying vec3 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;vec4 q=viewMatrix*w;q.xyz*=.9985;gl_Position=projectionMatrix*q;}`,
 fragmentShader:SC+`varying vec3 P;uniform float uB,uO;void main(){vec3 s=scan(P,1.2,25.,900.);gl_FragColor=vec4(E*(uB*.22+s.y*.5+s.x)*uO*uM,1.);}`});
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.55)');g.addColorStop(.45,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})();
const sprite=col=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));scene.add(s);return s;};
const WARM=new THREE.Color(1.0,.52,.2),COLD=new THREE.Color(.55,.75,1);
const NG=9,NT=70;
function makeJet(m,col,tone){const j={m,g:new THREE.Group()};j.g.matrixAutoUpdate=false;
 j.mats=[jetMat({tone}),jetMat({glass:1,tone:1.2}),jetMat({dark:1})];j.lm=lineMat();
 j.g.add(new THREE.Mesh(m.body.solid,j.mats[0]),new THREE.Mesh(m.canopy.solid,j.mats[1]),new THREE.Mesh(m.dark.solid,j.mats[2]),new THREE.LineSegments(m.body.lines,j.lm),new THREE.LineSegments(m.canopy.lines,j.lm));
 j.disc=new THREE.Mesh(new THREE.CircleGeometry(m.nozR,28),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));j.disc.position.z=m.noz-.1;j.g.add(j.disc);
 j.pl=new THREE.Mesh(new THREE.CylinderGeometry(m.nozR*.25,m.nozR*.85,1,24,8,true).rotateX(Math.PI/2).translate(0,0,.5),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:col},o:{value:1}},
  vertexShader:`varying float k;varying float e;void main(){k=position.z;vec3 n=normalize(normalMatrix*normal);e=abs(n.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float k,e;uniform vec3 c;uniform float o;void main(){float d=.65+.35*cos(k*32.);gl_FragColor=vec4(c*o*pow(1.-k,1.8)*d*e*1.1,1.);}`}));
 j.pl.position.z=m.noz-.05;j.g.add(j.pl);scene.add(j.g);j.halo=sprite(col);
 j.gh=[];for(let i=0;i<NG;i++){const mt=lineMat(),l=new THREE.LineSegments(m.body.lines,mt);l.matrixAutoUpdate=false;l.frustumCulled=false;scene.add(l);j.gh.push(l);}
 j.tr=[1,-1].map(s=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NT*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(NT*3),3));
  const l=new THREE.Line(g,new THREE.LineBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));l.frustumCulled=false;l.s=s;scene.add(l);return l;});return j;}
const JF=makeJet(f16(),COLD,1),JG=makeJet(f35(),WARM,.62);
// terrain
const tg=new THREE.PlaneGeometry(1,1,430,430).rotateX(-Math.PI/2);
const ter=new THREE.Mesh(tg,new THREE.ShaderMaterial({uniforms:{...U,uO:{value:v3(0,0,0)},uS:{value:5200},uE:{value:1}},extensions:{derivatives:true},
 vertexShader:HG+`uniform vec3 uO;uniform float uS;varying vec3 P;void main(){vec2 q=position.xz;q=q*(.35+.65*2.*max(abs(q.x),abs(q.y)))*uS+uO.xz;P=vec3(q.x,height(q),q.y);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:SC+`varying vec3 P;uniform float uE;float ln(float x,float w){float f=fwidth(x),a=abs(fract(x-.5)-.5)/max(f,1e-5);return (1.-smoothstep(w*.5,w*.5+1.,a))*(1.-smoothstep(.22,.6,f));}
 void main(){vec3 s=scan(P,9.,110.,1500.);vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(n.y<0.)n=-n;float D=length(P-uCam),fog=exp(-D/1900.)*smoothstep(2.,30.,D);
 float c=ln(P.y/18.,.9),c5=ln(P.y/90.,1.7),g=max(ln(P.x/250.,.8),ln(P.z/250.,.8)),r=ln(length(P-uC[0])/200.,1.);
 float lam=max(dot(n,normalize(vec3(-.55,.6,-.4))),0.);float e=s.y*1.3+s.z*1.05;
 float o=e*(c*.30+c5*.34+g*.07+r*.10+lam*.11)+s.x*(.55+.6*c)*.9;gl_FragColor=vec4(E*o*fog*uM*uE,1.);}`}));ter.frustumCulled=false;scene.add(ter);
// stars, air streaks
{const p=[],a=[];for(let i=0;i<1300;i++){const y=hash(i*3+.1)*.95+.03,th=hash(i*3+1.7)*6.2832,r=Math.sqrt(1-y*y);p.push(r*Math.cos(th),y,r*Math.sin(th));a.push(.25+.75*hash(i*3+2.2)**4);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('a',new THREE.Float32BufferAttribute(a,1));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...U,uS:{value:1}},vertexShader:`attribute float a;varying float b;uniform vec3 uCam;void main(){b=a;gl_Position=projectionMatrix*viewMatrix*vec4(uCam+position*7000.,1.);gl_PointSize=3.+2.*a;}`,
 fragmentShader:`varying float b;uniform float uS;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.75,.86,1.)*b*uS*.42*exp(-d*d*4.),1.);}`});
 const o=new THREE.Points(g,m);o.frustumCulled=false;scene.add(o);scene.stars=m;}
{const n=900,p=[],e=[];for(let i=0;i<n;i++)for(const k of [0,1]){p.push(hash(i+.3),hash(i+500.6),hash(i+900.9));e.push(k);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('e',new THREE.Float32BufferAttribute(e,1));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...U,uO:{value:1}},vertexShader:`attribute float e;varying float a;uniform vec3 uCam;void main(){const float B=170.;vec3 q=uCam+mod(position*B-uCam,B)-B*.5;float d=length(q-uCam);a=(1.-smoothstep(45.,85.,d))*smoothstep(7.,18.,d);q.z+=e*4.5;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
 fragmentShader:`varying float a;uniform float uO;void main(){gl_FragColor=vec4(vec3(.62,.8,1.)*a*uO,1.);}`});const o=new THREE.LineSegments(g,m);o.frustumCulled=false;scene.add(o);scene.air=m;}
const flS=FL.map(()=>sprite(new THREE.Color(.85,.93,1)));
const flT=FL.map(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3));const c=new Float32Array(36);for(let i=0;i<12;i++)c.fill(.5*(1-i/11)**2,i*3,i*3+3);g.setAttribute('color',new THREE.BufferAttribute(c,3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));l.frustumCulled=false;scene.add(l);return l;});

// ---- post
const rt=(w,h,s=0)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s});
const T0=rt(W,H,4),q4=[rt(W>>2,H>>2),rt(W>>2,H>>2),rt(W>>3,H>>3),rt(W>>3,H>>3)];
const fq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fs=new THREE.Scene();fs.add(fq);fq.frustumCulled=false;const fc=new THREE.Camera();
const FM=(f,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 u;`+f});
const mB=FM(`uniform sampler2D a;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)/9.);vec3 c=texture2D(a,u+d*float(i)).rgb;c=min(c,vec3(6.));s+=max(c-th,0.)*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`,{a:{value:null},d:{value:new THREE.Vector2()},th:{value:0}});
const mF=FM(`uniform sampler2D a,b,c;uniform float k,fl;void main(){vec2 q=u;float edge=1.;if(k>0.){float s=max(1.-k,.002);q.y=.5+(u.y-.5)/s;edge=step(abs(q.y-.5),.5);}
 vec3 x=texture2D(a,q).rgb+texture2D(b,q).rgb*.55+texture2D(c,q).rgb*.6;x*=edge*(1.+k*2.);if(k>0.){float y=(u.y-.5)*1080.;x+=vec3(.8,.92,1.)*exp(-y*y/6.)*smoothstep(.75,.95,k)*step(abs(u.x-.5),.5*(1.-smoothstep(.95,1.,k)))*step(k,.999);}
 x+=fl*vec3(.7,.85,1.);vec2 v=(u-.5)*vec2(1.,.8);x*=1.-.75*dot(v,v)*1.6;x=1.-exp(-x*1.45);x=pow(x,vec3(.80));
 float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));gl_FragColor=vec4(x+(n-.5)/255.,1.);}`,{a:{value:T0.texture},b:{value:q4[1].texture},c:{value:q4[3].texture},k:{value:0},fl:{value:0}});
const pass=(m,o)=>{fq.material=m;R.setRenderTarget(o);R.render(fs,fc);};
const blur=(src,dst,x,y,th)=>{mB.uniforms.a.value=src.texture;mB.uniforms.d.value.set(x,y);mB.uniforms.th.value=th;pass(mB,dst);};

// ---- cameras
const sh=(t,a,f=9)=>v3(Math.sin(t*f*1.9)+.6*Math.sin(t*f*4.3+1),Math.sin(t*f*2.3+2)+.6*Math.sin(t*f*5.1),0).multiplyScalar(a);
function camera(t,s,F,G){let p,l,fov=40,roll=0;const f=F.clone(),g=G.clone();
 switch(s.id){
 case 1:{const k=ss(seg(t,0,6)),a=mix(-.95,-2.0,k),d=mix(17,21,k);p=f.clone().add(v3(Math.sin(a)*d,mix(3.5,7,k),Math.cos(a)*d));l=f.clone().add(v3(1.5,.6,0));fov=42;break;}
 case 2:{const k=ss(seg(t,6.9,8.2));p=f.clone().add(v3(mix(-7,-3,seg(t,6,10)),3.2,mix(-15,-10,seg(t,6,10))));l=f.clone().add(v3(1,0,2)).lerp(g.clone().add(v3(-2,-1,0)),k*.92);fov=mix(44,23,k);break;}
 case 3:p=g.clone().add(v3(mix(-9,-6,seg(t,10,13)),5,33));l=g.clone().lerp(f,.35).add(v3(0,.8,0));fov=mix(34,27,ss(seg(t,10,13)));break;
 case 4:{const k=ss(seg(t,13,17));p=f.clone().add(v3(mix(-17,-24,k),mix(5,9,k),mix(-17,4,k)));l=f.clone().lerp(g,.13);fov=46;roll=-.12*k;break;}
 case 5:p=canyon(t-.36).add(v3(mix(-3,4,seg(t,17,19.5)),8,0)).add(sh(t,.16));l=canyon(t-.08).add(v3(0,-1,0));fov=52;roll=.0035*(canyon(t+.3).x-2*canyon(t).x+canyon(t-.3).x);break;
 case 5.5:{const k=ss(seg(t,19.5,22));p=canyon(t+mix(.12,.075,k)).add(v3(mix(7,4,k),mix(-1,4,k),0)).add(sh(t,.1));l=canyon(t-.05).add(v3(0,1,0));fov=48;break;}
 case 6:{const m=pose(s.F,t),k=seg(t,22,25.5);p=v3(mix(-7.6,-6.2,k),mix(2.9,3.4,k),mix(-9.5,-8,k)).applyMatrix4(m).add(sh(t,mix(.02,.11,k),12));l=v3(1.2,.2,-1.6).applyMatrix4(m);fov=46;roll=1.0;break;}
 case 7:{const k=ss(seg(t,25.8,28));p=f.clone().add(v3(mix(-22,-30,k),mix(3,-9,k),mix(-9,8,k)));l=f.clone().add(v3(0,mix(0,-1.5,k),0));fov=mix(48,36,k);break;}
 case 8:{const k=ss(seg(t,28,32)),q=ss(seg(t,34.6,36.4));p=f.clone().add(v3(mix(-6,-7.5,k),mix(1.2,4.2,k),mix(19,17,k)-q*3)).add(sh(t,t>36.5?.25*Math.exp(-(t-36.5)*4):.02));l=f.clone().add(v3(0,mix(4.5,2.2,k),-14)).lerp(g,.32*ss(seg(t,32,33)));l.lerp(g,q*.62);fov=mix(46,25,q);break;}
 case 10:{const k=ss(seg(t,37.5,41));p=g.clone().add(v3(mix(-13,-9,k),mix(2.5,4.5,k),mix(-13,-17,k)));l=g.clone().add(v3(mix(1,6,k),.3,2));fov=44;break;}
 case 11:{const k=ss(seg(t,41,49.5));p=f.clone().add(v3(mix(-15,-22,k),mix(4,46,k),mix(-15,78,k)));if(k>0){const a=mix(-2.35,-.28,k),d=mix(21,84,k);p=f.clone().add(v3(Math.sin(a)*d,mix(4,38,k),Math.cos(a)*d));}l=f.clone().lerp(g,.45).add(v3(0,mix(0,3,k),mix(0,-20,k)));fov=44;break;}}
 // never under the terrain
 p.y=Math.max(p.y,height(p.x,p.z)+6);return{p,l,fov,roll};}

// ---- overlay
const ov=document.getElementById('ov');ov.width=W;ov.height=H;const x=ov.getContext('2d');
const C1='#EEF2F6',C2='#C4CED8',C3='#96A2B0',EC='#B3DBFF',WC='#F2C48D',RC='#FF8C78';
const JB=(s,w=300)=>`${w} ${s}px JB`,PX=(s,w=200)=>`${w} ${s}px Plex`;
let TX=[];
function wr(id,txt,X,Y,font,col,t,a,b,{sp=0,al='left',live=0}={}){if(t<a||t>b)return;x.save();x.font=font;x.letterSpacing=sp+'px';x.textBaseline='alphabetic';const w=x.measureText(txt).width,sz=+font.match(/ (\d+)px/)[1];
 if(al=='right')X-=w;const k=eo((t-a)/.55),q=id?ss((t-(b-.35))/.35):0;x.beginPath();x.rect(X-4+(w+8)*q,Y-sz*1.05,(w+8)*Math.max(0,k-q),sz*1.45);x.clip();x.fillStyle=col;x.fillText(txt,X,Y);x.restore();
 if((k<1&&k>0)||(q>0&&q<1)){x.fillStyle='#fff';x.fillRect(X-4+(w+8)*(q>0?q:k),Y-sz*.95,1,sz*1.25);}
 if(!live)TX.push({id,text:txt,x0:X,y0:Y-sz,x1:X+w,y1:Y+sz*.3});}
const pj=p=>{const q=p.clone().project(cam);return{x:(q.x*.5+.5)*W,y:(-q.y*.5+.5)*H,ok:q.z<1&&q.z>-1};};
function line(a,b,c,d,col,al=1,w=1){x.globalAlpha=al;x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();x.globalAlpha=1;}
function bracket(q,r,col,a=1,w=2){x.globalAlpha=a;x.strokeStyle=col;x.lineWidth=w;const c=r*.38;for(const i of [-1,1])for(const j of [-1,1]){x.beginPath();x.moveTo(q.x+i*r,q.y+j*(r-c));x.lineTo(q.x+i*r,q.y+j*r);x.lineTo(q.x+i*(r-c),q.y+j*r);x.stroke();}x.globalAlpha=1;}
function tag(id,p,dx,dy,l1,l2,t,a,b,col=C2){if(t<a||t>b)return;const q=pj(p);if(!q.ok)return;const k=eo((t-a)/.4)*(1-ss((t-b+.3)/.3)),X=cl(q.x+dx,70,W-330),Y=cl(q.y+dy,70,H-190);
 line(q.x+(X-q.x)*.18,q.y+(Y+6-q.y)*.18,q.x+(X-q.x)*mix(.18,1,k),q.y+(Y+6-q.y)*mix(.18,1,k),EC,.5*k);line(X,Y+6,X+190*k,Y+6,EC,.5*k);
 wr(id,l1,X+6,Y-4,JB(20,400),col,t,a,b,{sp:2});if(l2)wr(id+'b',l2,X+6,Y+28,JB(16),C2,t,a,b,{sp:1.6,live:1});}
let LINES=[];
function subs(t){for(const l of LINES){const a=l.at-.12,b=l.end;if(t<a||t>b)continue;const X=118,Y=962,g=x.createLinearGradient(0,0,820,0);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.6,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=ss((t-a)/.2)*(1-ss((t-b+.2)/.2));x.fillStyle=g;x.fillRect(80,Y-68,860,96);x.globalAlpha=1;
 const k=eo((t-a)/.4);line(X-18,Y-56,X-18,Y-56+72*k,EC,.9);
 wr('',l.who+(l.who=='VIPER'?' · F-16':' · F-35'),X,Y-38,JB(16,400),l.who=='GHOST'?WC:EC,t,a,b,{sp:2.2,live:1});wr('',l.text,X,Y+6,PX(36,400),C1,t,a,b,{live:1});}}

function overlay(t,s,F,G){x.clearRect(0,0,W,H);TX=[];const dist=F.distanceTo(G),D=Math.round(dist)+' M';
 // title
 wr('title','Blind Side',118,250,PX(68),C1,t,1.4,5.95);wr('sub','F-16 VERSUS F-35 · A TRAINING DUEL',122,292,JB(17),C2,t,1.8,5.95,{sp:2.4});
 if(s.id==1)tag('c0',F.clone().add(v3(0,1,0)),520,-250,'F-16','RADAR CONTACTS 0',t,2.6,5.95);
 if(s.id==2){tag('c1',G.clone().add(v3(3,1,0)),200,-170,'F-35','UNSEEN BY THE F-16',t,7.9,9.95);}
 if(s.id==3){const q=pj(F),k=eo(seg(t,10.3,11));if(t>10.3)bracket(q,mix(150,46,k),EC,.95);if(t>11&&Math.floor((t-11)*8)%2==0)bracket(q,58,'#fff',.9,2);
  if(t>10.4){line(q.x-48,q.y-40,q.x-110,q.y-88,EC,.5);wr('lk',t<11?'F-16':'F-16 · LOCKED',q.x-116,q.y-92,JB(20,400),C1,t,10.4,12.95,{sp:2,live:1,al:'right'});wr('r3','RANGE '+D,q.x-116,q.y-64,JB(16),C2,t,10.5,12.95,{sp:1.6,live:1,al:'right'});}}
 if(s.id==5||s.id==4&&t>14.4){const q=pj(G);if(q.ok&&s.id==5){tag('r5',F,170,-150,'F-16','RANGE '+D,t,17.15,19.45);}}
 if(s.id==6){const X=1500,Y=330,r=150,n=load(t),an=g=>Math.PI*(1-.0)+Math.PI*1.25*(g-1)/9-.3,k=eo(seg(t,22,22.6));
  x.lineWidth=1.5;x.strokeStyle=EC;x.globalAlpha=.45;x.beginPath();x.arc(X,Y,r,an(1),an(1)+(an(10)-an(1))*k);x.stroke();
  for(let g=1;g<=10;g++){if((g-1)/9>k)break;const a=an(g),L=g==9?26:12;line(X+Math.cos(a)*(r-L),Y+Math.sin(a)*(r-L),X+Math.cos(a)*r,Y+Math.sin(a)*r,g==9?RC:EC,g==9?1:.7,g==9?2.5:1.5);}
  const over=n>8.6;x.globalAlpha=1;x.strokeStyle=over?RC:'#fff';x.lineWidth=4;x.beginPath();x.arc(X,Y,r+9,an(1),an(cl(n,1,9.4))*k+an(1)*(1-k));x.stroke();
  wr('g',n.toFixed(1),X-62,Y+26,PX(88),over?RC:C1,t,22.1,25.45,{live:1});wr('gu','G LOAD',X-46,Y+62,JB(17),C2,t,22.2,25.45,{sp:2.2});const a9=an(9);wr('gl','9 G LIMIT',X+Math.cos(a9)*r+24,Y+Math.sin(a9)*r+4,JB(17,400),RC,t,22.5,25.45,{sp:1.6});}
 if(s.id==8&&t>30.15){const q=pj(G.clone().add(v3(0,.3,0)));if(t<32)tag('h',G.clone().add(v3(0,0,7)),150,-110,'HEAT',null,t,30.2,33.4,WC);
  if(t>=32){const k=eo(seg(t,32.3,33)),c=ss(seg(t,34.9,36.4)),r=mix(mix(260,118,k),250,c);if(t>32.3&&t<37.4)bracket(q,r,WC,1,2.5);
   if(t>33&&t<37.4){const aim=pj(F.clone().add(v3(0,0,-1).multiplyScalar(48))),ax=mix(aim.x,q.x,ss(seg(t,33.6,35.2))),ay=mix(aim.y,q.y,ss(seg(t,33.6,35.2)));x.strokeStyle='#fff';x.lineWidth=1.8;x.beginPath();x.arc(ax,ay,30,0,7);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(ax,ay,2.6,0,7);x.fill();}
   line(q.x+r,q.y-r,q.x+r+60,q.y-r-34,WC,.6*k);wr('t8',t<36.5?'F-35':'F-35 · HIT',q.x+r+68,q.y-r-40,JB(20,400),WC,t,32.4,37.45,{sp:2,live:1});wr('r8','RANGE '+D,q.x+r+68,q.y-r-12,JB(16),C2,t,32.5,37.45,{sp:1.6,live:1});}}
 if(s.id==10)tag('k',G.clone().add(v3(-1,1.5,0)),380,-300,'SIMULATED KILL','F-35 OUT OF THE FIGHT',t,37.8,40.95);
 if(s.id==11){const a=43.4,b=49.7;wr('e1','F-16 wins',118,250,PX(68),C1,t,a,b);wr('e2','A FICTIONAL TRAINING DUEL',122,292,JB(17),C2,t,a+.4,b,{sp:2.4});}
 subs(t);if(t>49.2){x.fillStyle=`rgba(0,0,0,${ss(seg(t,49.2,49.9))})`;x.fillRect(0,0,W,H);}}

// ---- frame
const wps=new THREE.Vector3();
function render(t){t=cl(t,0,DUR-.001);const s=shot(t),mF16=pose(s.F,t),mG=pose(s.G,t),F=s.F(t),G=s.G(t);
 const dark=t>=28&&t<32,c=camera(t,s,F,G);cam.position.copy(c.p);cam.up.set(0,1,0);
 if(s.id==6)cam.up.set(0,1,0).lerp(new THREE.Vector3().setFromMatrixColumn(mF16,1),.55).normalize();
 cam.lookAt(c.l);if(s.id!=6)cam.rotateZ(c.roll);cam.fov=c.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();U.uCam.value.copy(c.p);
 const ps=dark?[]:PINGS.filter(p=>p[0]<=t&&!(t>=32&&p[0]<32)).slice(-3).reverse();
 for(let i=0;i<3;i++){const q=ps[i];if(q){U.uC.value[i].copy(q[1]=='F'?F:G);U.uR.value[i]=pr(t-q[0]);U.uA.value[i]=q[2];U.uAge.value[i]=t-q[0];}else{U.uR.value[i]=-1;U.uA.value[i]=0;U.uAge.value[i]=99;}}
 const fade=1-ss(seg(t,45.5,49.4)),on32=seg(t,32,32.25);U.uM.value=t>45?mix(.0,1,fade):1;
 // how much of each jet the radar has made exist
 const bF=t<.5?0:t<1?seg(t,.52,.9):dark?.13:t>=32&&t<33?mix(.13,1,on32):1,bG=t<7.5?0.0:t<8?seg(t,7.52,7.8):dark?.02:t<33&&t>=32?seg(t,32.05,32.35):1;
 for(const [j,m,b,who] of [[JF,mF16,bF,'F'],[JG,mG,bG,'G']]){const P=s[who];j.g.matrix.copy(m);j.g.matrixWorldNeedsUpdate=true;
  for(const q of j.mats){q.uniforms.uB.value=b;q.uniforms.uKey.value=dark?.12:1;}j.lm.uniforms.uB.value=dark?b*.6:b;
  const warm=who=='G',ab=(warm?(dark?1.5:t<7.5?0:t<37?1:.5):(t<.5?0:dark||t>27.5&&t<28?.0:t<13?.45:t<37.5?.9:.4)),fk=1+.08*Math.sin(t*71)+.05*Math.sin(t*113);
  j.disc.material.color.copy(warm?WARM:COLD).multiplyScalar((warm?2.6:1.5)*ab*fk*U.uM.value+.004);j.pl.scale.z=(warm?5.5:6)*(.4+ab*.7)*fk;j.pl.material.uniforms.o.value=ab*1.5*U.uM.value;
  const np=v3(0,0,j.m.noz+.35).applyMatrix4(m),face=cl(new THREE.Vector3().setFromMatrixColumn(m,2).dot(c.p.clone().sub(np).normalize())*1.4+.25);
  j.halo.position.copy(np);j.halo.scale.setScalar((warm?5.2:3.6)*fk);j.halo.material.color.copy(warm?WARM:COLD).multiplyScalar(ab*face*(warm?1.1:.6)*U.uM.value);
  // motion echoes
  const ga=who=='F'?(s.id==4?ss(seg(t,13.3,14))*.55:s.id==7?ss(seg(t,26.2,26.8))*.6*(t<27.6?1:0):0):(s.id==8&&t>32.4&&t<37?.22:0);
  j.gh.forEach((l,i)=>{const dt=(i+1)*(s.id==8?.05:.032);l.visible=ga>0;if(!ga)return;const mm=pose(P,t-dt);if(1){ // keep echoes in the lead frame so they fan out instead of streaming away
    const e=new THREE.Vector3().setFromMatrixPosition(mm);e.z-=V*dt*(s.id==4?.8:s.id==7?.62:.97);mm.setPosition(e);}l.matrix.copy(mm);l.matrixWorldNeedsUpdate=true;l.material.uniforms.uB.value=1.6;l.material.uniforms.uO.value=ga*(1-i/NG)**1.4*(j.gh.length?1:0);});
  // wingtip vapour, longer under load
  const lo=cl((accel(P,t).length()-12)/50)*(dark?0:1)*b;for(const l of j.tr){l.visible=lo>.01;if(lo<=.01)continue;const a=l.geometry.attributes.position,cc=l.geometry.attributes.color;for(let i=0;i<NT;i++){const q=t-i*.014,w=v3(j.m.tip[0]*l.s,j.m.tip[1],j.m.tip[2]).applyMatrix4(pose(P,q));a.setXYZ(i,w.x,w.y,w.z);const k=lo*.75*(1-i/(NT-1))**1.5*U.uM.value;cc.setXYZ(i,k*.7,k*.86,k);}a.needsUpdate=cc.needsUpdate=true;}}
 ter.visible=!dark;ter.material.uniforms.uO.value.set(Math.round(c.p.x/8)*8,0,Math.round(c.p.z/8)*8);ter.material.uniforms.uE.value=s.id==5||s.id==5.5?1.25:1;
 scene.stars.uniforms.uS.value=(t<.5?0:dark?.55:t<1.5?seg(t,.6,1.5):1)*U.uM.value;scene.air.uniforms.uO.value=(t<.8?0:dark?.05:s.id==5||s.id==4?.3:.17)*U.uM.value;
 FL.forEach((f,i)=>{const a=t-f.t,v=s.id==5.5&&a>0&&a<2.4;flS[i].visible=flT[i].visible=v;if(!v)return;const m=pose(s.F,f.t),p0=v3(f.s*.8,-.6,5).applyMatrix4(m),vv=v3(f.s*(26+22*hash(f.h)),-10+16*hash(f.h+9),0).transformDirection(m).multiplyScalar(26+22*hash(f.h)).add(v3(0,0,-V)),
   pos=a=>{a=Math.max(0,a);const e=(1-Math.exp(-a*1.1))/1.1;return p0.clone().addScaledVector(vv,e).add(v3(0,-5*a*a,0));};
   flS[i].position.copy(pos(a));const br=Math.exp(-a*.9)*(1+.25*Math.sin(t*90+i*3));flS[i].scale.setScalar(5*br+1);flS[i].material.color.setRGB(1.5*br,1.7*br,1.9*br);const q=flT[i].geometry.attributes.position;for(let k=0;k<12;k++){const w=pos(a-k*.035);q.setXYZ(k,w.x,w.y,w.z);}q.needsUpdate=true;});
 R.setClearColor(0x000000,1);R.setRenderTarget(T0);R.clear();R.render(scene,cam);
 blur(T0,q4[0],1/W*2,0,.55);blur(q4[0],q4[1],0,4/H,0);blur(q4[1],q4[2],8/W,0,0);blur(q4[2],q4[3],0,8/H,0);
 mF.uniforms.k.value=t>=27.62&&t<28?Math.min(1,((t-27.62)/.36)**1.6):0;mF.uniforms.fl.value=(t>=36.5?.16*Math.exp(-(t-36.5)*9):0)+(t>=32&&t<33?.18*Math.exp(-(t-32)*7):0);pass(mF,null);
 overlay(t,s,F,G);}
const MV=new URLSearchParams(location.search).get('model');
if(MV){const J=MV=='f35'?JG:JF,O=MV=='f35'?JF:JG;window.__model=t=>{const v=[[0,30,.01],[0,-30,.01],[-30,0,0],[0,0,-30],[0,0,30],[-15,9,-20]][Math.round(t)];scene.children.forEach(c=>c.visible=c===J.g);
 J.g.matrix.identity();J.g.matrixWorldNeedsUpdate=true;J.mats.forEach(m=>m.uniforms.uB.value=1);J.lm.uniforms.uB.value=1.4;cam.position.set(...v);cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.fov=33;cam.updateProjectionMatrix();U.uCam.value.copy(cam.position);U.uM.value=1;U.uR.value.fill(-1);
 R.setClearColor(0x060a10,1);R.setRenderTarget(T0);R.clear();R.render(scene,cam);blur(T0,q4[0],0,0,9);blur(q4[0],q4[1],0,0,9);blur(q4[1],q4[3],0,0,9);mF.uniforms.k.value=0;mF.uniforms.fl.value=0;pass(mF,null);x.clearRect(0,0,W,H);};}
Object.assign(window,{DUR,EV,render:MV?window.__model:render,TEXTS:t=>{render(t);return TX;}});
(async()=>{const [L,D]=await Promise.all(['lines.json','vo/dur.json'].map(f=>fetch(f).then(r=>r.json())));
 LINES=L.map(l=>({...l,end:l.at+Math.max(1.8,D[l.id]+.6)}));for(let i=0;i<LINES.length-1;i++)LINES[i].end=Math.min(LINES[i].end,LINES[i+1].at-.15);
 await Promise.all([document.fonts.load('200 60px Plex'),document.fonts.load('400 36px Plex'),document.fonts.load('300 16px JB'),document.fonts.load('400 16px JB')]);
 window.render(0);window.READY=true;})().catch(e=>{console.error(e);throw e;});
