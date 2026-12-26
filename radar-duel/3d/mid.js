// ---- renderer, generated textures, physically based materials
const R=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);R.autoClear=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,W/H,.5,16000),SUN=v3(-.62,.60,-.62).normalize();
const tex=(d,w,srgb)=>{const t=new THREE.DataTexture(d,w,w,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;};
// tileable noise: r soft fbm, g fine fbm, b ridged, a cells
const NZ=(()=>{const n=512,d=new Uint8Array(n*n*4),g=(s,p)=>{const a=new Float32Array(p*p);for(let i=0;i<p*p;i++)a[i]=hash(i*1.37+s*91.7);return(x,y)=>{const X=x*p,Y=y*p,i=Math.floor(X),j=Math.floor(Y),u=ss(X-i),v=ss(Y-j),q=(a_,b_)=>a[((b_%p+p)%p)*p+(a_%p+p)%p];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v);};};
 const o=[4,8,16,32,64,128].map((p,i)=>g(i,p)),f=[24,48,96,192].map((p,i)=>g(i+9,p)),rr=[5,10,20,40].map((p,i)=>g(i+20,p));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,k=(y*n+x)*4;let a=0,b=0,c=0,w=.5;for(const q of o){a+=q(u,v)*w;w*=.55;}w=.5;for(const q of f){b+=q(u,v)*w;w*=.6;}w=.5;for(const q of rr){c+=(1-Math.abs(q(u,v)*2-1))*w;w*=.5;}
  d[k]=a/1.08*255;d[k+1]=b/1.09*255;d[k+2]=c/.94*255;d[k+3]=255;}return tex(d,n);})();
// skin sheet, 16 x 16 m: one layout covers the whole aircraft, so no panel repeats: rg normal map, b wear/roughness, a panel mask
function skin(seed,lines,saw){const n=4096,h=new Float32Array(n*n).fill(1),w=new Float32Array(n*n),d=new Uint8Array(n*n*4);let s=seed;const r=()=>hash(s+=1.13);
 const px=(x,y,v)=>{const i=((y%n+n)%n)*n+(x%n+n)%n;h[i]=Math.min(h[i],v);};
 const hl=(x0,x1,y)=>{for(let x=x0;x<x1;x++){const o=saw?Math.round(Math.abs((x%48)-24)*.8):0;px(x,y+o,.15);px(x,y+o+1,.35);if(!saw&&(x-x0)%14==7)for(const q of [-7,8]){px(x,y+q,.45);px(x+1,y+q,.45);px(x,y+q+1,.45);px(x+1,y+q+1,.6);}}};
 const vl=(y0,y1,x)=>{for(let y=y0;y<y1;y++){const o=saw?Math.round(Math.abs((y%48)-24)*.8):0;px(x+o,y,.15);px(x+o+1,y,.35);if(!saw&&(y-y0)%14==7)for(const q of [-7,8]){px(x+q,y,.45);px(x+q+1,y,.45);px(x+q,y+1,.45);}}};
 const div=(x0,y0,x1,y1,k)=>{const t=.86+.14*r();for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)w[y*n+x]=t;if(k==0||x1-x0<70||y1-y0<70)return;if(x1-x0>y1-y0){const m=Math.round(mix(x0,x1,.3+.4*r()));vl(y0,y1,m);div(x0,y0,m,y1,k-1);div(m,y0,x1,y1,k-1);}else{const m=Math.round(mix(y0,y1,.3+.4*r()));hl(x0,x1,m);div(x0,y0,x1,m,k-1);div(x0,m,x1,y1,k-1);}};
 hl(0,n,0);vl(0,n,0);div(0,0,n,n,lines);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4,q=(a,b)=>h[((b+n)%n)*n+(a+n)%n];d[k]=cl(.5+(q(x-1,y)-q(x+1,y))*.42)*255;d[k+1]=cl(.5+(q(x,y-1)-q(x,y+1))*.42)*255;d[k+2]=w[y*n+x]*255;d[k+3]=h[y*n+x]*255;}return tex(d,n);}
const SK16=skin(3,10,false),SK35=skin(40,9,true);
const U={uCam:{value:v3(0,0,0)},uSun:{value:SUN},uNz:{value:NZ},uT:{value:0},uM0:{value:0},uM1:{value:0},uWR:{value:-1},uWC:{value:v3(0,0,0)},uFog:{value:.00008},uCloud:{value:0},uAbove:{value:0},uSky:{value:1},uHF:{value:0}};
const G0=`
// texture lookup without visible tiling: blends differently shifted copies, chosen by a slow noise
vec4 nt(sampler2D s,vec2 u){float k=texture2D(s,u*.137+.21).r*9.,i=floor(k),f=smoothstep(.2,.8,k-i);vec2 a=sin(vec2(3.,7.)*i)*.5,b=sin(vec2(3.,7.)*(i+1.))*.5,dx=dFdx(u),dy=dFdy(u);return mix(textureGrad(s,u+a,dx,dy),textureGrad(s,(u+b),dx,dy),f);}
uniform vec3 uCam,uSun,uWC;uniform sampler2D uNz;uniform float uT,uWR,uFog,uCloud,uAbove,uSky,uHF;uniform int uM0,uM1;
const vec3 SC=vec3(5.6,5.25,4.7);
vec3 sky(vec3 d,float r){float s=max(dot(d,uSun),0.),y=max(d.y,0.);vec3 c=mix(vec3(.50,.66,.86),vec3(.105,.255,.56),1.-exp(-y*mix(7.,3.,r)));c=mix(c,vec3(.018,.075,.27),smoothstep(.12,.95,y)*(1.-.5*r));
 c+=vec3(1.,.92,.80)*(pow(s,mix(60.,4.,r))*mix(.35,.55,r)+pow(s,8.)*.10);vec3 g=mix(vec3(.23,.19,.15),vec3(.50,.55,.62),uAbove);c=mix(c,g,smoothstep(.02+.25*r,-.12-.3*r,d.y));return mix(c,vec3(.085,.150,.158)*(1.+.25*d.y),uCloud);}
vec3 fogc(vec3 d){return mix(mix(vec3(.46,.61,.80),vec3(.80,.84,.88),pow(max(dot(d,uSun),0.),3.)*.6),vec3(.095,.165,.172),uCloud);}
vec3 fog(vec3 c,vec3 P){vec3 v=P-uCam;float D=length(v);float a=1.-exp(-D*uFog);c=mix(c,fogc(v/D),a);if(uHF>0.){float dy=v.y/42.,e0=exp(-max(uCam.y-12.,-20.)/42.);float od=uHF*D*(abs(dy)<.02?e0*(1.-dy*.5):(e0-exp(-max(P.y-12.,-20.)/42.))/dy);od*=.55+.9*texture2D(uNz,P.xz/900.+uT*.002).r;float sc=pow(max(dot(v/D,uSun),0.),4.);c=mix(c,mix(vec3(.40,.51,.62),vec3(1.10,.94,.72),.18+.7*sc),1.-exp(-max(od,0.)));}return c;}
vec3 env(vec3 d,float r){vec3 c=sky(d,r);if(r<.6&&uCloud<.5){float k=(1.-r/.6);if(d.y>.02){vec2 q=d.xz/(d.y+.25)*.23+uCam.xz/5200.;float n=texture2D(uNz,q).r*.7+texture2D(uNz,q*3.1).r*.3;c=mix(c,vec3(1.25,1.22,1.18),smoothstep(.50,.60,n)*.75*k*smoothstep(.02,.2,d.y));}else{float n=texture2D(uNz,d.xz/(.15-d.y)*.35+uCam.xz/2600.).g;c*=mix(1.,.55+.9*n,k);}}return c;}
float D_(float a,float nh){float q=nh*nh*(a*a-1.)+1.;return a*a/(3.14159*q*q);}
vec3 pbr(vec3 b,float ro,float me,vec3 f0,vec3 n,vec3 v,float sh,float ao){vec3 h=normalize(v+uSun);float nl=max(dot(n,uSun),0.),nv=max(dot(n,v),.04),nh=max(dot(n,h),0.),vh=max(dot(v,h),0.),a=ro*ro;
 vec3 F=f0+(1.-f0)*pow(1.-vh,5.);float k=(ro+1.)*(ro+1.)/8.,g=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 S=SC*(1.-uCloud*.95);
 vec3 c=(b*(1.-me)/3.14159*(1.-F)+F*min(D_(max(a,.02),nh)*g,24.))*S*nl*sh*1.25;
 vec3 up=mix(sky(vec3(0.,-1.,0.),1.),sky(normalize(vec3(n.x,.55,n.z)),1.),n.y*.5+.5);c+=b*(1.-me)*up*ao*.85;
 vec3 r=reflect(-v,n);vec3 Fe=f0+(max(vec3(1.-ro),f0)-f0)*pow(1.-nv,5.);c+=env(r,ro)*Fe*ao*mix(.6,1.,sh);return c;}
vec3 matcap(vec3 n){vec3 q=normalize((viewMatrix*vec4(n,0.)).xyz);float r=length(q.xy);vec3 c=mix(vec3(.62,.60,.60),vec3(.10,.10,.13),smoothstep(.2,1.,r));c+=vec3(1.)*smoothstep(.22,.0,length(q.xy-vec2(-.35,.45)))*.8;c+=vec3(.25,.4,.7)*smoothstep(.75,1.,dot(q.xy,vec2(.6,-.7))+.25)*.6;return c;}
vec3 chk(vec2 u){vec2 c=floor(u);float k=mod(c.x+c.y,2.);vec2 f=abs(fract(u*.25)-.5);vec3 t=mix(vec3(.05,.16,.62),vec3(.75,.12,.08),step(.5,fract(floor(u.x*.25)*.5)));t=mix(t,vec3(.08,.45,.14),step(.5,fract(floor(u.y*.25)*.5+.25*floor(u.x*.25))));return mix(t*.45,t*1.2+.1,k)+smoothstep(.485,.5,max(f.x,f.y))*.5;}
float edge(vec3 P){float d=uWR-length(P-uWC);return uWR<0.?0.:exp(-d*d/(.02+uWR*uWR*.0012));}
int mode(vec3 P){return uWR>=0.&&length(P-uWC)<uWR?uM1:uM0;}
`;
const jet=(o)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:!!o.glass,depthWrite:!o.glass,uniforms:{...U,uSk:{value:o.skin},uK:{value:o.kind},uGl:{value:o.glass?1:0},uShM:{value:new THREE.Matrix4()},uShT:{value:null},uFx:{value:0},uLit:{value:1},uHeat:{value:1},uInv:{value:new THREE.Matrix4()}},
 vertexShader:`attribute vec2 aUV;attribute vec3 aB,aE;attribute float aM;uniform float uFx;varying vec3 P,N,O,B,E;varying vec2 T;varying float M;void main(){float fx=uFx*pow(max(abs(position.x)-.9,0.)/4.,2.);E=aE;vec4 w=modelMatrix*vec4(position+vec3(0.,fx,0.),1.);P=w.xyz;O=position;N=normal;T=aUV;B=aB;M=aM;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:G0+`varying vec3 P,N,O,B,E;varying vec2 T;varying float M;uniform sampler2D uSk,uShT;uniform float uK,uGl,uHeat,uLit;uniform mat4 uShM,modelMatrix;
 float shad(vec3 p){vec4 q=uShM*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.))))return 1.;float a=0.;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):i==1?vec2(1.,.4):i==2?vec2(-.4,1.):i==3?vec2(-1.,-.4):vec2(.4,-1.);a+=step(s.z-.0035,texture2D(uShT,s.xy+o/1024.).r);}return a/5.;}
 void main(){int m=mode(P);mat3 R3=mat3(modelMatrix);vec3 v=normalize(uCam-P),on=normalize(N);vec3 g=normalize(cross(dFdx(O),dFdy(O)));float fl=dot(R3*on,v)<0.?-1.:1.;on*=fl;
 vec2 K=T*.0625+(abs(g.y)>.62&&on.y<0.?vec2(.37,.53):vec2(0.));vec4 s=texture2D(uSk,K);vec2 nm=(s.rg-.5)*2.;vec3 ax=abs(g);vec3 bn=ax.y>.62?vec3(nm.x,0.,nm.y):ax.x>=ax.z?vec3(0.,nm.y,nm.x):vec3(nm.x,nm.y,0.);
 int id=int(M+.5);float px=1.-smoothstep(.004,.03,length(fwidth(T)));vec3 n=normalize(on-(id==0||id==2?bn*.55*mix(.35,1.,px):vec3(0.)));
 vec4 z=nt(uNz,T*vec2(.071,.053)+O.xz*.011);float grime=z.r;vec3 b;float ro,me;vec3 f0=vec3(.04);vec3 em=vec3(0.);
 if(uK<.5){ // F-16: two greys, light radome, red fin cap
  float dk=smoothstep(.08,-.05,abs(O.x)*.55+abs(O.z-1.)*.28-1.35+.3*z.g)*step(-.05,on.y+.35);b=mix(vec3(.27,.325,.39),vec3(.12,.155,.20),dk);b=mix(b,vec3(.27,.29,.31),smoothstep(-5.75,-5.85,O.z));
  if(O.y>2.86&&abs(O.x)<.2)b=vec3(.62,.05,.035);if(abs(O.y-2.72)<.05&&abs(O.x)<.2)b=vec3(.75);ro=.42;me=.15;}
 else{ // F-35: dark metallic coating, lighter saw-tooth seams
  b=vec3(.105,.115,.13);b=mix(b,vec3(.19,.205,.22),(1.-s.a)*.9);b=mix(b,vec3(.17,.18,.195),smoothstep(-6.55,-6.6,O.z));ro=.5;me=.45;f0=vec3(.06);}
 b*=s.b*mix(.72,1.12,grime);if(uK<.5)b*=mix(.45,1.,s.a);ro=clamp(ro+(grime-.5)*.45,.18,.9);
 if(id==0||id==2){float cv=1.-texture2D(uSk,K,2.6).a,stk=nt(uNz,vec2(T.x*.23,T.y*1.7)).g;float dirt=clamp(cv*2.6*mix(.35,1.3,grime)+smoothstep(.60,.80,stk)*.28,0.,1.);b=mix(b,vec3(.045,.036,.028),dirt*.62);ro=mix(ro,.88,dirt*.7);
  vec3 e3=mix(E*max(B,0.),vec3(9.),step(50.,E));float ed=min(e3.x,min(e3.y,e3.z)),wn1=nt(uNz,T*.61).g,wn2=nt(uNz,T*2.9+.3).g;float we=smoothstep(.055,.004,ed+(.62-wn1)*.10+(.5-wn2)*.05);we=max(we,smoothstep(.70,.76,wn2*.55+wn1*.5)*smoothstep(.5,.0,s.a)*.8);we*=smoothstep(-6.2,-5.3,O.z);b=mix(b,uK<.5?vec3(.62,.63,.64):vec3(.40,.38,.34),we*.85);ro=mix(ro,.30,we);me=mix(me,.92,we);
  // imperfections: oil film, water stains, hand smudges, fine scratches, touched-up patches, soot
  float o1=nt(uNz,T*vec2(.055,.62)+.4).r,o2=nt(uNz,T*.33+.7).r,o3=nt(uNz,T*1.35).r;float film=smoothstep(.52,.72,o1);b*=mix(1.,.74,film);ro=mix(ro,.24,film*.55);
  float ring=smoothstep(.035,.0,abs(o2-.52))*.6+smoothstep(.02,.0,abs(o2-.60))*.4;b=mix(b,b*1.22+.015,ring*.55);ro+=ring*.12;ro-=smoothstep(.56,.70,o3)*.16;
  vec2 q1=mat2(.966,.259,-.259,.966)*T,q2=mat2(.819,-.574,.574,.819)*T;float sc=smoothstep(.735,.80,texture2D(uNz,q1*vec2(.31,13.)).g)+smoothstep(.75,.81,texture2D(uNz,q2*vec2(.43,17.)+.3).g);sc*=smoothstep(.42,.62,o2)*px;b=mix(b,b*1.7+.05,clamp(sc,0.,1.)*.55);ro=mix(ro,.26,clamp(sc,0.,1.)*.5);
  vec2 pc=floor(T/vec2(.83,.57)+vec2(.3*floor(T.y/.57),0.)),pf=fract(T/vec2(.83,.57)+vec2(.3*floor(T.y/.57),0.));float ph_=fract(sin(dot(pc,vec2(41.3,289.1)))*4375.5);float pt=step(.90,ph_)*step(.12,pf.x)*step(pf.x,.80)*step(.15,pf.y)*step(pf.y,.78);b=mix(b,b*(ph_>.95?1.22:.80),pt*.7);ro+=pt*.07;
  float soot=smoothstep(2.6,6.2,O.z)*(.35+.65*o1);b=mix(b,vec3(.035,.032,.03),soot*.42*smoothstep(.35,.65,z.g+.12));
  // sheet metal is never flat: shallow dents between the frames
  float h0=nt(uNz,T*.41).r,hx=nt(uNz,T*.41+vec2(.012,0.)).r,hy=nt(uNz,T*.41+vec2(0.,.012)).r;vec2 dn=vec2(h0-hx,h0-hy)*1.5+vec2(sc*.05);vec3 dv=ax.y>.62?vec3(dn.x,0.,dn.y):ax.x>=ax.z?vec3(0.,dn.y,dn.x):vec3(dn.x,dn.y,0.);n=normalize(n+dv);ro=clamp(ro,.16,.92);
  float stp=uK<.5?step(abs(O.y-.05),.055)*step(abs(O.z+3.95),.42)+step(abs(O.y-2.25),.05)*step(abs(O.z-5.6),.40):step(abs(O.y-.12),.05)*step(abs(O.z+4.9),.42);em+=vec3(.55,1.,.42)*stp*step(.6,abs(on.x))*uLit;}
 if(id==1){b=mix(vec3(.30,.26,.24),vec3(.22,.20,.30),z.g);float rb=abs(fract(atan(O.y,O.x)*4.775)-.5);b*=.55+.9*smoothstep(.0,.12,rb);ro=.34;me=1.;em+=vec3(1.,.30,.07)*uHeat*smoothstep(uK<.5?6.3:5.7,uK<.5?7.:6.4,O.z)*.45;}
 else if(id==2){b=vec3(.46,.48,.50)*s.b;ro=.4;me=.1;}else if(id==3){b=vec3(.018,.02,.022);ro=.8;me=0.;}
 else if(id==4){b=O.y>(uK<.5?.72:.78)?vec3(.55,.56,.56):vec3(.11,.13,.075);ro=.6;me=0.;}else if(id==5){b=vec3(.02,.015,.01);ro=.08;me=0.;f0=vec3(.12);}
 if(uGl>.5){float sm=smoothstep(.50,.68,nt(uNz,T*.8).r);b=uK<.5?vec3(.03,.035,.04):vec3(.20,.11,.03);ro=.05+.22*sm;me=uK<.5?0.:.6;f0=uK<.5?vec3(.08):vec3(.75,.48,.18);n=on;}
 vec3 F0=mix(f0,b,me);if(uGl>.5)F0=f0;n=normalize(R3*n);vec3 wn=normalize(R3*on);float al=1.;
 float w=1.;vec3 fw=fwidth(B);vec3 e=smoothstep(vec3(0.),fw*1.25,B);w=1.-min(e.x,min(e.y,e.z));vec3 c;
 if(m==0){float sh=uCloud>.5?1.:shad(P+wn*.035);float ao=.55+.45*smoothstep(-1.,.35,on.y+.3);if(id==3)ao*=.3;c=pbr(b,ro,me,F0,n,v,sh,ao)+em;
  if(uGl>.5){float fr=pow(1.-max(dot(n,v),0.),2.6);al=mix(uK<.5?.58:.82,1.,fr);if(uK<.5?abs(O.z+2.45)<.055||O.z>-1.72||O.z<-4.95:abs(O.z+5.1)<.03||O.z>-3.15){al=1.;c=fog(pbr(vec3(.10,.12,.14),.5,.2,vec3(.04),n,v,shad(P+wn*.05),1.),P);}}c=fog(c,P);}
 else if(m==1){c=vec3(.55,.80,1.)*w*.8+vec3(.006,.010,.016);if(uGl>.5)al=.25+w*.75;}
 else if(m==2)c=pow(wn*.5+.5,vec3(2.2));else if(m==3)c=chk(T*4.);else if(m==4)c=matcap(wn);else if(m==5)c=matcap(n)*(.35+b*2.4);
 else if(m==6)c=b*2.1;else if(m==7)c=vec3(pow(ro,2.2))*1.1;else if(m==8)c=vec3(pow(me,2.2))+.012;else if(m==9){vec2 q=nm*px;c=pow(vec3(q.x*.5+.5,q.y*.5+.5,1.),vec3(2.2))*.75;if(uGl>.5)c=vec3(.16,.16,.75);}
 else if(m==10)c=F0*1.6+.01;else if(m==11){c=vec3(uGl>.5?.10:.75);}else c=em*4.+vec3(.004);
 if(m>1&&m!=0&&uGl>.5)al=m==11?.9:1.;c+=vec3(.7,.88,1.)*edge(P)*1.6;gl_FragColor=vec4(c,al);}`.replace('uniform mat4 uShM,modelMatrix;','uniform mat4 uShM;uniform mat4 modelMatrix;')});
// sun shadow maps, one per jet
const shCam=new THREE.OrthographicCamera(-9.5,9.5,9.5,-9.5,1,41),shRT=()=>new THREE.WebGLRenderTarget(1024,1024,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
const shMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uFx:{value:0}},vertexShader:`uniform float uFx;varying float z;void main(){float fx=uFx*pow(max(abs(position.x)-.9,0.)/4.,2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,fx,0.),1.);z=gl_Position.z*.5+.5;}`,fragmentShader:`varying float z;void main(){gl_FragColor=vec4(z,0.,0.,1.);}`});
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.55)');g.addColorStop(.45,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})();
const sprite=(col,smoke)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,blending:smoke?THREE.NormalBlending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));scene.add(s);return s;};
const WARM=new THREE.Color(1.0,.42,.13),COLD=new THREE.Color(1.,.56,.26),NT=60;
function makeJet(m,col,kind,sk){const j={m,g:new THREE.Group(),sg:new THREE.Group(),ss:new THREE.Scene(),rt:shRT()};j.g.matrixAutoUpdate=false;j.sg.matrixAutoUpdate=false;
 const body=jet({kind,skin:sk}),can=jet({kind,skin:sk,glass:1});j.mats=[body,can];
 const cm=new THREE.Mesh(m.canopy.solid,can);cm.renderOrder=2;j.g.add(new THREE.Mesh(m.body.solid,body),new THREE.Mesh(m.dark.solid,body),cm);
 j.sg.add(new THREE.Mesh(m.body.solid,shMat),new THREE.Mesh(m.canopy.solid,shMat));j.ss.add(j.sg);
 j.disc=new THREE.Mesh(new THREE.CircleGeometry(m.nozR,28),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));j.disc.position.z=m.noz-.12;j.g.add(j.disc);
 j.pl=new THREE.Mesh(new THREE.CylinderGeometry(m.nozR*.3,m.nozR*.86,1,28,12,true).rotateX(Math.PI/2).translate(0,0,.5),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:col},o:{value:1}},
  vertexShader:`varying float k,e;void main(){k=position.z;vec3 n=normalize(normalMatrix*normal);e=abs(n.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float k,e;uniform vec3 c;uniform float o;void main(){float d=.5+.5*pow(.5+.5*cos(k*30.),2.);vec3 q=mix(c*1.5+vec3(.2,.2,.35),c*vec3(1.,.6,.5),k);gl_FragColor=vec4(q*o*pow(1.-k,1.6)*d*e*1.5,1.);}`}));
 j.pl.position.z=m.noz-.05;j.pl.renderOrder=3;j.g.add(j.pl);scene.add(j.g);j.halo=sprite(col);
 // wingtip vapour ribbons and condensation over the wing under load
 j.tr=[1,-1].map(s=>{const g=new THREE.BufferGeometry(),ix=[];for(let i=0;i<NT-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NT*6),3));g.setAttribute('a',new THREE.BufferAttribute(new Float32Array(NT*4),2));
  const l=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec2 a;varying vec2 q;void main(){q=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 q;void main(){gl_FragColor=vec4(1.05,.93,.86,q.x*(1.-q.y*q.y));}`}));l.frustumCulled=false;l.s=s;l.renderOrder=4;scene.add(l);return l;});
 j.vp=[];for(let i=0;i<14;i++){const s=sprite(new THREE.Color(1.1,1,.95),1);s.renderOrder=4;j.vp.push(s);}return j;}
const JF=makeJet(f16(),COLD,0,SK16),JG=makeJet(f35(),WARM,1,SK35);
// sky dome
const dome=new THREE.Mesh(new THREE.SphereGeometry(9000,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:`uniform vec3 uCam;varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+uCam,1.);}`,
 fragmentShader:G0+`varying vec3 d;void main(){vec3 q=normalize(d);vec3 c=sky(q,0.);float s=dot(q,uSun);c+=vec3(60.,56.,48.)*smoothstep(.99955,.9998,s)+vec3(1.6,1.5,1.35)*pow(max(s,0.),420.);
 if(uAbove<.5)c=mix(c,fogc(q),smoothstep(.035,-.01,q.y));
 if(uAbove>.5&&q.y<-.004){vec2 g=uCam.xz+q.xz*(2600./-q.y);float l=texture2D(uNz,g/41000.+.13).r+.25*(texture2D(uNz,g/6000.).g-.5),f=texture2D(uNz,g/2100.).g;vec3 sea=vec3(.018,.075,.15),ld=mix(vec3(.10,.13,.075),vec3(.20,.18,.12),f);vec3 b=mix(sea,ld,smoothstep(.52,.54,l));vec3 h=normalize(uSun-q);b+=vec3(1.,.95,.85)*pow(max(h.y,0.),90.)*.5*(1.-smoothstep(.52,.54,l));c=mix(fogc(q),b,exp(-1.1*(260./-q.y)/2600.*2.2));}
 gl_FragColor=vec4(mix(c,vec3(.085,.150,.158)*(1.+.25*q.y),uCloud)*uSky,30000.);}`}));dome.renderOrder=-5;dome.frustumCulled=false;scene.add(dome);
// ground: canyon country, or the top of the cloud deck
const TN=400,tg=new THREE.PlaneGeometry(1,1,TN,TN).rotateX(-Math.PI/2);
const HC=HG+`uniform float uDeck;uniform sampler2D uNz;float hh(vec2 q){if(uDeck<.5)return height(q);float a=texture2D(uNz,q/2600.).r,b=texture2D(uNz,q/760.+.2).r,c=texture2D(uNz,q/250.).r;return 250.+a*230.+b*110.+c*30.;}`;
const ter=new THREE.Mesh(tg,new THREE.ShaderMaterial({uniforms:{...U,uO:{value:v3(0,0,0)},uS:{value:9000},uDeck:{value:0}},
 vertexShader:HC+`uniform vec3 uO,uSun;uniform float uS;varying vec3 P,N;varying vec2 G;varying float S;void main(){vec2 q=position.xz;G=(q+.5)*${TN}.;float k=2.*max(abs(q.x),abs(q.y));q=q*(.16+.84*k*k)*uS+uO.xz;float h=hh(q);P=vec3(q.x,h,q.y);float e=4.+k*k*24.;N=normalize(vec3(h-hh(q+vec2(e,0.)),e,h-hh(q+vec2(0.,e))));
 S=1.;if(uDeck<.5){float t=14.;for(int i=0;i<9;i++){vec3 r=P+uSun*t;S=min(S,.5+(r.y-hh(r.xz))/(t*.09+3.));t*=1.62;}S=clamp(S,0.,1.);}gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:G0+`varying vec3 P,N;varying vec2 G;varying float S;uniform float uDeck;`+HG+`
 void main(){int m=mode(P);vec3 v=normalize(uCam-P),n=normalize(N);float D=length(uCam-P),st=1.-n.y;vec3 c;
 vec2 pw=P.xz+14.*vec2(sin(P.z/83.),sin(P.x/71.));vec4 z1=nt(uNz,pw/463.),z2=nt(uNz,pw/67.),z3=nt(uNz,vec2(P.x*.8+P.z*.6,P.y*1.9)/83.);float zf=nt(uNz,P.xz/19.).g;float near=exp(-D/900.);
 float fy=P.y+9.*z1.r+3.*z2.r,bl=texture2D(uNz,vec2(fy/211.,P.x/5100.+P.z/6300.)).r,bh=texture2D(uNz,vec2(fy/67.+.3,P.z/3900.)).g,bd=smoothstep(.36,.62,bl)*.95+(bh-.5)*1.5*mix(.45,1.,z1.g);bd=clamp(bd+(zf-.5)*.35*near,0.,1.4);vec3 rock=mix(vec3(.235,.135,.09),vec3(.42,.285,.195),clamp(bd*.7,0.,1.));rock=mix(rock,vec3(.50,.41,.32),smoothstep(.55,.8,z3.b)*.28);
 vec3 sand=mix(vec3(.33,.25,.17),vec3(.13,.155,.075),smoothstep(.45,.62,z1.r+(z2.g-.5)*.25));vec3 b=mix(sand,rock,smoothstep(.10,.34,st+.12*(z2.g-.5)));b*=.7+.6*mix(.5,z3.g,near);float ro=.86,me=0.;vec3 f0=vec3(.035);
 vec3 d=vec3(z2.r-nt(uNz,pw/67.+vec2(.012,0.)).r,0.,z2.r-nt(uNz,pw/67.+vec2(0.,.012)).r)*4.2+vec3(z3.g-.5,(z3.b-.5)*.8,z1.g-.5)*.5*st*2.;vec3 nn=normalize(n+d*(.25+.75*near));
 float rv=smoothstep(24.,20.,abs(P.x-cx(P.z)+5.*sin(P.z/37.)));if(rv>0.){b=mix(b,vec3(.03,.055,.055),rv);ro=mix(ro,.12,rv);f0=mix(f0,vec3(.05),rv);vec3 wv=vec3(texture2D(uNz,P.xz/22.+uT*.02).g-.5,0.,texture2D(uNz,P.zx/17.-uT*.02).g-.5);nn=normalize(mix(nn,normalize(vec3(0.,1.,0.)+wv*.10),rv));}
 vec2 fw=fwidth(G);vec2 g2=abs(fract(G-.5)-.5)/fw;float dg=abs(fract(G.x-G.y-.5)-.5)/fwidth(G.x-G.y);float w=(1.-smoothstep(0.,1.3,min(min(g2.x,g2.y),dg)))*(1.-smoothstep(.2,.7,max(fw.x,fw.y)));float fd=exp(-D/2600.);
 if(m==0){c=pbr(b,ro,me,f0,nn,v,smoothstep(.15,.85,S)*(1.-.62*smoothstep(.50,.60,texture2D(uNz,(P.xz+uSun.xz/uSun.y*(620.-P.y))/5200.).r*.62+texture2D(uNz,(P.xz+uSun.xz/uSun.y*(620.-P.y))/1500.+.3).r*.38)),.55+.45*smoothstep(0.,150.,P.y)*n.y+.2);if(rv>.01){vec3 r=reflect(-v,normalize(mix(vec3(0.,1.,0.),nn,.45)));r.y=abs(r.y)+.02;r=normalize(r);float t=8.,ht=0.;for(int i=0;i<16;i++){vec3 q=P+r*t;float k=height(q.xz)-q.y;if(k>0.){ht=1.;break;}t+=max(-k*.45,5.);}vec3 q=P+r*t;float ff=.04+.96*pow(1.-max(dot(nn,v),0.),5.);float bq=.5+.5*sin((q.y+4.*texture2D(uNz,q.xz/60.).r)*.33);vec3 rf=ht>.5?fog(mix(vec3(.22,.13,.09),vec3(.42,.29,.20),bq)*1.35,q):env(r,.05);c=mix(b*1.6,rf,clamp(ff*1.5+.12,0.,1.)*rv+0.)*rv+c*(1.-rv);}c=fog(c,P);}
 else if(m==1)c=vec3(.30,.52,.78)*w*.55*fd;else if(m==2)c=pow(n*.5+.5,vec3(2.2))*.7*fd;else if(m==3)c=chk(P.xz/14.)*.55*fd;else if(m==4)c=matcap(n)*.6*fd;else if(m==5)c=matcap(nn)*(.2+b)*fd;
 else if(m==6)c=b*1.1*fd;else if(m==7)c=vec3(pow(ro,2.2))*.7*fd;else if(m==8)c=vec3(.008);else if(m==9)c=pow(vec3(d.x*.6+.5,d.z*.6+.5,1.),vec3(2.2))*.55*fd;else if(m==10)c=f0*fd;else if(m==11)c=vec3(.5)*fd;else c=vec3(0.);
 c+=vec3(.5,.75,1.)*edge(P)*.7*fd*step(uSky,.999);gl_FragColor=vec4(c,D);}`}));ter.frustumCulled=false;ter.renderOrder=-4;scene.add(ter);
// volumetric cumulus, ray-marched at low resolution
const VT=(()=>{const n=64,d=new Uint8Array(n*n*n*2),pts=[4,8,16].map((c,q)=>{const a=[];for(let i=0;i<c*c*c;i++)a.push([hash(i*1.31+q*77),hash(i*2.17+q*31),hash(i*3.71+q*13)]);return[c,a];});
 const wo=(x,y,z,[c,a])=>{const X=x*c,Y=y*c,Z=z*c,i=Math.floor(X),j=Math.floor(Y),k=Math.floor(Z);let m=9;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(let w=-1;w<2;w++){const p=a[((k+w+c)%c)*c*c+((j+v+c)%c)*c+(i+u+c)%c],A=i+u+p[0]-X,B=j+v+p[1]-Y,C=k+w+p[2]-Z;m=Math.min(m,A*A+B*B+C*C);}return 1-Math.min(1,Math.sqrt(m));};
 for(let z=0,o=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=wo(x/n,y/n,z/n,pts[0]),b=wo(x/n,y/n,z/n,pts[1]),c=wo(x/n,y/n,z/n,pts[2]);d[o++]=(a*.58+b*.28+c*.14)*255;d[o++]=(b*.6+c*.4)*255;}
 const t=new THREE.Data3DTexture(d,n,n,n);t.format=THREE.RGFormat;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t;})();
// flares: burning head, smoke trail
const NS=16,flS=FL.map(()=>sprite(new THREE.Color(1,1,1))),flT=FL.map(()=>Array.from({length:NS},()=>{const s=sprite(new THREE.Color(1,.85,.75),1);s.renderOrder=3;return s;}));flS.forEach(s=>s.renderOrder=5);
// ---- post: bloom, filmic curve
const rt=(w,h,s=0)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s});
const T0=rt(W,H,4),TB=rt(W,H,4),TC=rt(Math.round(W/2.5),Math.round(H/2.5)),q4=[rt(W>>2,H>>2),rt(W>>2,H>>2),rt(W>>3,H>>3),rt(W>>3,H>>3)];
const fq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fs=new THREE.Scene();fs.add(fq);fq.frustumCulled=false;const fc=new THREE.Camera();
const FM=(f,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 u;`+f});
const mB=FM(`uniform sampler2D a;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)/9.);vec3 c=min(texture2D(a,u+d*float(i)).rgb,vec3(9.));s+=max(c-th,0.)*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`,{a:{value:null},d:{value:new THREE.Vector2()},th:{value:0}});
const mV=FM(`precision highp sampler3D;`+HG+`uniform float gr;uniform sampler3D uV;uniform sampler2D uNz,bg;uniform vec3 uCam,uSun,uJ,uK;uniform mat4 iv;uniform vec2 yb;uniform float cv,uT;
 float base(vec3 p){float h=(p.y-yb.x)/(yb.y-yb.x);if(h<=0.||h>=1.)return -1.;float c=texture2D(uNz,p.xz/5200.).r*.62+texture2D(uNz,p.xz/1500.+.3).r*.38;return (c-.5)*5.2+cv-h*h*1.15-.12-.7*smoothstep(.10,0.,h);}
 float dn(vec3 p,bool fine){float b=base(p);if(b<-.85)return 0.;float a=texture(uV,p/vec3(760.,640.,760.)).r;b+=(a-.42)*2.5;if(fine&&b>-.3){vec2 e=texture(uV,p/vec3(210.,190.,210.)).rg;float q=exp(-length(p-uCam)/2600.);b+=(e.r-.45)*.75*q+(texture(uV,p/71.).g-.4)*.26*q*q;}
  float k=min(length(p-uCam),length((p-uJ)*vec3(1.,1.,.55)));k=min(k,length((p-uK)*vec3(1.,1.,.55)));return clamp(b*1.35,0.,1.)*smoothstep(60.,190.,k);}
 void main(){vec4 q=iv*vec4(u*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w-uCam);float far=min(texture2D(bg,u).a,11000.);float a=(yb.x-uCam.y)/d.y,b=(yb.y-uCam.y)/d.y,t0=max(min(a,b),0.),t1=min(max(a,b),far);bool in_=uCam.y>yb.x&&uCam.y<yb.y;if(in_)t0=0.;
  vec3 C=vec3(0.);float T=1.,wd=0.,ww=0.;if(t1>t0){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float t=t0+40.+n*(12.+t0*.02);float cs=dot(d,uSun),ph=.55+.55*pow(max(cs*.5+.5,0.),2.)+1.5*pow(max(cs,0.),12.);bool fine=false;int miss=0;
   for(int i=0;i<112;i++){if(t>t1||T<.02)break;float big=16.+t*.030,sm=9.+t*.010;vec3 p=uCam+d*t;float D=dn(p,fine);if(!fine){if(D>0.){t-=big*(.5+.5*n);t=max(t,t0);fine=true;miss=0;continue;}t+=big;continue;}
    if(D>.003){float l=0.;l+=dn(p+uSun*18.,true)*28.;l+=dn(p+uSun*62.,false)*62.;l+=dn(p+uSun*165.,false)*120.;float h=clamp((p.y-yb.x)/(yb.y-yb.x),0.,1.);float ex=D*.034;float sl=exp(-l*.036)*.84+exp(-l*.0080)*.24;sl*=mix(.62,1.,1.-exp(-D*4.));
     vec3 L=vec3(2.75,2.62,2.42)*sl*ph+mix(vec3(.15,.19,.25),vec3(.36,.44,.57),h)*.80;float e=exp(-ex*sm);float w=T*(1.-e);C+=L*w;wd+=t*w;ww+=w;T*=e;miss=0;}else{miss++;if(miss>5)fine=false;}t+=sm;}}
  if(ww>0.){float f=1.-exp(-(wd/ww)*.00011);C=mix(C,mix(vec3(.46,.61,.80),vec3(.85,.88,.90),pow(max(dot(d,uSun),0.),3.)*.6)*(1.-T),f);}if(gr>0.){float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+.31)),L=min(texture2D(bg,u).a,1500.),st=L/18.,s=0.,tr=0.;for(int i=0;i<18;i++){vec3 p=uCam+d*(float(i)+n)*st;float de=exp(-max(p.y-20.,0.)/210.);vec2 q=p.xz+uSun.xz/uSun.y*(620.-p.y);float cl=smoothstep(.50,.62,texture2D(uNz,q/700.+vec2(.3,uT*.0006)).r*.6+texture2D(uNz,q/210.).r*.4+.02);if(p.y<430.){vec3 a=p+uSun*70.;cl*=smoothstep(-6.,10.,a.y-height(a.xz));a=p+uSun*210.;cl*=smoothstep(-10.,16.,a.y-height(a.xz));}s+=cl*de*st;tr+=de*st;}
   float cs=dot(d,uSun),ph=.60+1.9*pow(max(cs*.5+.5,0.),4.);C+=T*vec3(1.,.90,.72)*s*.0019*ph*gr+vec3(0.);T*=exp(-tr*.00030*gr);}
  gl_FragColor=vec4(C,T);}`,{gr:{value:0},uV:{value:VT},uNz:{value:NZ},bg:{value:null},uCam:U.uCam,uSun:U.uSun,uJ:{value:v3(0,0,0)},uK:{value:v3(0,0,0)},iv:{value:new THREE.Matrix4()},yb:{value:new THREE.Vector2(380,1050)},cv:{value:0},uT:U.uT});
const mC=FM(`uniform sampler2D bg,cl;uniform vec2 px;uniform float on;void main(){vec3 b=texture2D(bg,u).rgb;vec4 c=vec4(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(cl,u+vec2(float(i),float(j))*px*.9)*(i==0?.5:.25)*(j==0?.5:.25);gl_FragColor=vec4(mix(b,b*c.a+c.rgb,on),1.);}`,{bg:{value:null},cl:{value:null},px:{value:new THREE.Vector2(2.5/W,2.5/H)},on:{value:1}});
const mF=FM(`uniform sampler2D a,b,c;uniform float fl,ex,sv,tl;uniform vec3 sp;void main(){vec3 x=texture2D(a,u).rgb+texture2D(b,u).rgb*.30+texture2D(c,u).rgb*.42;x+=fl*vec3(.9,1.,1.05);
 if(sv>0.){vec2 q=(u-sp.xy)*vec2(1.7778,1.);float r=length(q),th=atan(q.y,q.x);float st=pow(abs(cos(th*3.+.5)),40.)*.7+pow(abs(cos(th*7.+1.3)),24.)*.25+pow(abs(cos(th*2.-.4)),120.)*.8;x+=sv*(vec3(1.,.97,.92)*(.045/(r*r*9.+.03)+st*.075/(r*2.2+.05)*exp(-r*2.4))+vec3(.55,.75,1.)*.10*exp(-r*1.5));
  vec2 g=vec2(.5)-(sp.xy-.5)*.55;float k=length((u-g)*vec2(1.7778,1.));x+=sv*vec3(.10,.28,.20)*.35*smoothstep(.065,.05,k);g=vec2(.5)-(sp.xy-.5)*1.05;k=length((u-g)*vec2(1.7778,1.));x+=sv*vec3(.30,.14,.32)*.22*smoothstep(.13,.02,k);}
 x=mix(x,x*vec3(.74,1.08,1.05),tl);vec2 v=(u-.5)*vec2(1.,.8);x*=(1.-.9*dot(v,v))*ex;
 x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=pow(clamp(x,0.,1.),vec3(1./2.2));x=mix(x,x*x*(3.-2.*x),.32);x=mix(vec3(dot(x,vec3(.3,.59,.11))),x,1.10);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));gl_FragColor=vec4(x+(n-.5)/255.,1.);}`,{a:{value:null},b:{value:q4[1].texture},c:{value:q4[3].texture},fl:{value:0},ex:{value:.78},sv:{value:0},tl:{value:0},sp:{value:new THREE.Vector3()}});
const pass=(m,o)=>{fq.material=m;R.setRenderTarget(o);R.render(fs,fc);};
const blur=(src,dst,x,y,th)=>{mB.uniforms.a.value=src.texture;mB.uniforms.d.value.set(x,y);mB.uniforms.th.value=th;pass(mB,dst);};
