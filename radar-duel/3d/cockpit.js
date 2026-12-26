// ---- F-16 style cockpit seen from the pilot's eye. Local metres, eye at the origin, forward -z
class K{constructor(){this.p=[];this.n=[];this.c=[];this.r=[];}
 add(g,[x=0,y=0,z=0]=[],[a=0,b=0,c=0]=[],col=[.03,.032,.035],ro=.6,me=0,ty=0){g=(g.index?g.toNonIndexed():g).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(a,b,c,'YXZ')).setPosition(x,y,z));
  const P=g.attributes.position.array,N=g.attributes.normal.array;for(let i=0;i<P.length;i+=3){this.p.push(P[i],P[i+1],P[i+2]);this.n.push(N[i],N[i+1],N[i+2]);this.c.push(...col);this.r.push(ro,me,ty);}return this;}
 box(w,h,d,...a){return this.add(new THREE.BoxGeometry(w,h,d),...a);}
 cyl(r0,r1,l,...a){return this.add(new THREE.CylinderGeometry(r0,r1,l,18,1),...a);}
 // limb between two points
 limb(A,B_,r0,r1,col,ro,ty,seg=10){const a=v3(...A),b=v3(...B_),d=b.clone().sub(a),l=d.length(),pr=[];for(let i=0;i<=seg;i++){const k=i/seg;pr.push(new THREE.Vector2(mix(r0,r1,k)*(1+.05*Math.sin(k*9+A[0]*20)),(k-.5)*l));}
  pr.unshift(new THREE.Vector2(.001,-.5*l-r0*.55),new THREE.Vector2(r0*.7,-.5*l-r0*.38));pr.push(new THREE.Vector2(r1*.75,.5*l+r1*.4),new THREE.Vector2(.001,.5*l+r1*.62));
  const g=new THREE.LatheGeometry(pr,22).toNonIndexed(),q=new THREE.Quaternion().setFromUnitVectors(v3(0,1,0),d.normalize());g.applyQuaternion(q);const m=a.add(b).multiplyScalar(.5);return this.add(g,[m.x,m.y,m.z],[],col,ro,0,ty);}
 geo(){const g=new THREE.BufferGeometry();for(const [k,a] of [['position',this.p],['normal',this.n],['col',this.c],['rm',this.r]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,3));return g;}}
const CK=(()=>{const k=new K(),BL=[.018,.019,.021],GR=[.055,.058,.062],LG=[.30,.31,.31],OL=[.115,.120,.075],GL=[.34,.215,.16];
 for(const s of [-1,1]){
  // canopy sill: two rails running forward and in, with fasteners and seal
  const a=v3(s*.47,-.25,.55),b=v3(s*.245,-.215,-1.12),d=b.clone().sub(a),L=d.length(),ry=Math.atan2(-d.x,-d.z),rx=Math.asin(d.y/L),m=a.clone().add(b).multiplyScalar(.5);
  k.box(.075,.035,L,[m.x,m.y,m.z],[rx,ry,0],GR,.42,.35);k.box(.022,.05,L,[m.x-s*.045,m.y+.014,m.z],[rx,ry,0],BL,.35,.2);k.box(.05,.012,L,[m.x+s*.045,m.y+.03,m.z],[rx,ry,0],[.10,.105,.10],.5,.5);
  for(let i=0;i<19;i++){const p=a.clone().addScaledVector(d,(i+.5)/19);k.cyl(.0065,.0065,.008,[p.x+s*.012,p.y+.021,p.z],[],[.24,.24,.23],.35,.9);}
  // side wall, console with switch panels
  k.box(.03,.40,1.5,[s*.40,-.46,-.12],[0,s*.133,s*.12],BL,.7);k.box(.21,.03,1.12,[s*.325,-.60,-.05],[0,s*.10,0],GR,.6);
  for(let i=0;i<9;i++){const z=.36-i*.112,X=s*(.355-i*.008);k.box(.155,.012,.10,[X,-.578,z],[0,s*.1,0],BL,.5);for(let q=0;q<7;q++){const h=hash(i*13.1+q*3.7+s),x0=X+(q%4-1.5)*.034,z0=z+(q<4?.022:-.022);
    if(h<.45)k.cyl(.009,.011,.022,[x0,-.562,z0],[],h<.2?LG:BL,.45,.1);else if(h<.8){k.cyl(.0025,.0035,.028,[x0,-.558,z0],[.4*(h-.6)*4,0,0],[.45,.45,.43],.3,.9);}else k.box(.02,.01,.016,[x0,-.568,z0],[],h>.95?[.45,.03,.02]:[.22,.22,.21],.5);}}
  // vertical side panels beside the instrument panel with small dials
  for(let i=0;i<3;i++)for(let q=0;q<2;q++)k.cyl(.021,.021,.012,[s*(.225+q*.052),-.39-i*.055,-.742],[Math.PI/2,0,0],GR,.4,.3).cyl(.017,.017,.014,[s*(.225+q*.052),-.39-i*.055,-.740],[Math.PI/2,0,0],[.006,.006,.007],.15);
  // multifunction display with bezel keys
  k.box(.165,.165,.03,[s*.165,-.40,-.755],[-.1,0,0],GR,.5);k.box(.118,.118,.004,[s*.165,-.40,-.738],[-.1,0,0],[.004,.006,.006],.1);
  for(let i=0;i<5;i++)for(const [u,v] of [[(i-2)*.023,.071],[(i-2)*.023,-.071],[.071,(i-2)*.023],[-.071,(i-2)*.023]])k.box(.014,.014,.010,[s*.165+u,-.40+v,-.738-v*.1],[-.1,0,0],[.13,.135,.135],.5);
  // legs in flight suit: thigh, strap, pocket, shin
  k.limb([s*.115,-.60,.30],[s*.185,-.475,-.36],.098,.074,OL,.9,1);k.limb([s*.185,-.475,-.37],[s*.15,-.85,-.62],.072,.055,OL,.9,1);
  k.add(new THREE.TorusGeometry(.0885,.011,8,24),[s*.151,-.535,-.05],[.19,-s*.105,0],[.02,.022,.018],.8,0,1);k.box(.085,.012,.15,[s*.165,-.418,-.19],[.19,-s*.105,-s*.12],[.10,.105,.068],.95,0,1);
 }
 k.box(1.0,.03,2.4,[0,-.93,-.2],[],BL,.9);k.box(1.0,.62,.03,[0,-.63,-.99],[],BL,.9);for(const s of [-1,1])k.box(.03,.6,2.2,[s*.47,-.72,-.1],[0,s*.10,0],BL,.9);
 // panel, centre pedestal and black display for the green read-out
 k.box(.72,.34,.03,[0,-.46,-.78],[-.1,0,0],BL,.7);k.box(.165,.19,.05,[0,-.515,-.735],[-.12,0,0],GR,.5);k.box(.138,.150,.004,[0,-.512,-.708],[-.12,0,0],[.003,.004,.004],.12);
 k.box(.12,.30,.30,[0,-.76,-.62],[],BL,.7);for(let i=0;i<6;i++)k.cyl(.004,.004,.012,[(i%2-.5)*.150,-.45-Math.floor(i/2)*.062,-.707],[Math.PI/2,0,0],[.3,.3,.29],.35,.9);
 // up-front control keypad under the head-up display
 k.box(.175,.115,.09,[0,-.345,-.735],[-.35,0,0],[.045,.047,.048],.5);for(let r=0;r<4;r++)for(let c=0;c<5;c++)k.box(.022,.017,.014,[(c-2)*.030,-.312-r*.0235,-.693+r*.0088],[-.35,0,0],c==4?[.13,.135,.13]:LG,.45);
 for(const s of [-1,1])for(let i=0;i<2;i++)k.cyl(.011,.012,.03,[s*.098,-.32-i*.045,-.70],[Math.PI/2-.35,0,0],[.02,.02,.02],.4);
 // head-up display body, lens and glare shield
 k.box(.19,.07,.24,[0,-.255,-.83],[-.06,0,0],[.025,.026,.027],.55);k.cyl(.074,.080,.016,[0,-.214,-.835],[-.06,0,0],[.05,.05,.045],.3,.6);k.cyl(.064,.064,.018,[0,-.213,-.835],[-.06,0,0],[.06,.04,.015],.05,.4);
 for(const s of [-1,1]){k.box(.010,.135,.022,[s*.103,-.165,-.90],[-.42,0,0],[.02,.02,.02],.4,.4);k.box(.03,.03,.05,[s*.125,-.225,-.80],[],BL,.5);}
 {const g=new THREE.SphereGeometry(1,40,12,0,Math.PI*2,0,Math.PI/2);g.scale(.40,.085,.36);k.add(g,[0,-.315,-.98],[],[.014,.0145,.015],.92,0,1);}
 // gloved hands: throttle left, side-stick right
 const hand=(x,y,z,s)=>{k.limb([x+s*.11,y-.10,z+.42],[x+s*.015,y+.005,z+.085],.056,.036,OL,.92,1);k.limb([x+s*.014,y+.006,z+.09],[x+s*.012,y+.007,z+.062],.040,.039,[.03,.032,.03],.8,1);k.limb([x+s*.008,y+.018,z+.055],[x-s*.006,y+.024,z-.012],.037,.034,GL,.85,1);
  for(let i=0;i<4;i++){const yy=y+.034-i*.019;k.limb([x+s*.012,yy+.006,z-.022],[x-s*.022,yy,z-.058],.0125,.0115,GL,.85,1,4);k.limb([x-s*.022,yy,z-.058],[x-s*.048,yy-.004,z-.030],.0115,.0098,GL,.85,1,4);}
  k.limb([x-s*.022,y+.04,z+.022],[x-s*.043,y+.056,z-.018],.014,.011,GL,.85,1,4);};
 hand(.345,-.42,-.30,1);k.cyl(.019,.024,.15,[.325,-.445,-.335],[.12,0,.05],BL,.5).cyl(.026,.020,.035,[.323,-.365,-.345],[.12,0,.05],BL,.45).cyl(.006,.006,.012,[.318,-.345,-.338],[],[.5,.02,.015],.4);
 hand(-.345,-.45,-.22,-1);k.box(.05,.06,.12,[-.33,-.475,-.26],[0,.1,0],BL,.5).box(.03,.12,.03,[-.33,-.53,-.24],[],GR,.5);
 k.limb([-.40,-.50,.42],[-.36,-.52,.10],.012,.012,[.02,.10,.095],.7,1);
 return k.geo();})();
const ckS=new THREE.Scene(),ckG=new THREE.Group();ckG.matrixAutoUpdate=false;ckS.add(ckG);const ckRT=shRT(),ckSh=new THREE.Scene();ckSh.add(new THREE.Mesh(CK,shMat));const ckCam=new THREE.OrthographicCamera(-1,1,1,-1,.1,6);
const ckMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,uShT:{value:ckRT.texture},uShM:{value:new THREE.Matrix4()},uGlow:{value:v3(0,0,0)}},vertexShader:`attribute vec3 col,rm;varying vec3 O,N,C,M;void main(){O=position;N=normal;C=col;M=rm;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:G0+`varying vec3 O,N,C,M;uniform sampler2D uShT;uniform mat4 uShM,modelMatrix;uniform vec3 uGlow;void main(){mat3 R3=mat3(modelMatrix);vec3 v=normalize(-O),n=normalize(N);if(dot(n,v)<0.)n=-n;vec4 a=texture2D(uNz,O.xz*2.3+O.y),b=texture2D(uNz,O.zy*1.7+O.x);
  if(M.z>.5){float e=.015;vec2 q=vec2(O.x*2.1+O.y*1.3,O.z*2.6);float w=texture2D(uNz,q).r;vec3 d=vec3(w-texture2D(uNz,q+vec2(e,0.)).r,0.,w-texture2D(uNz,q+vec2(0.,e)).r);vec2 th=sin(vec2(O.x+O.y,O.z)*2600.);n=normalize(n+d*3.2+vec3(th.x,0.,th.y)*.03);}
  else n=normalize(n+vec3(a.g-.5,b.g-.5,0.)*.05);
  vec4 s4=uShM*vec4(O+n*.004,1.);vec3 s=s4.xyz*.5+.5;float sh=0.;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):i==1?vec2(1.,.4):i==2?vec2(-.4,1.):i==3?vec2(-1.,-.4):vec2(.4,-1.);sh+=step(s.z-.002,texture2D(uShT,s.xy+o*1.6/1024.).r);}sh/=5.;
  float ao=mix(.42,1.,smoothstep(-.70,-.12,O.y))*(M.z>.5?1.15:1.);vec3 bc=C*mix(.65,1.25,a.r)*(1.+.5*step(.72,a.g)*(1.-M.z));float ro=clamp(M.x+(b.r-.5)*.3,.08,1.);if(M.z<.5){vec3 aN=abs(N);vec2 q=aN.y>.6?O.xz:aN.x>.6?O.zy:O.xy;float gr_=nt(uNz,q*2.7).r,s1=smoothstep(.72,.79,texture2D(uNz,mat2(.94,.34,-.34,.94)*q*vec2(3.1,71.)).g)+smoothstep(.74,.80,texture2D(uNz,mat2(.77,-.64,.64,.77)*q*vec2(4.3,83.)).g);s1=clamp(s1*smoothstep(.40,.60,gr_),0.,1.);
   float du=smoothstep(.48,.70,nt(uNz,q*7.1).g)*max(n.y,0.),chp=smoothstep(.70,.74,nt(uNz,q*9.7).g*.6+gr_*.45);bc=mix(bc,vec3(.26,.27,.27),s1*.5);bc=mix(bc,vec3(.30,.30,.28),chp*.7);bc=mix(bc,vec3(.16,.145,.12),du*.30);ro=clamp(ro-smoothstep(.5,.66,nt(uNz,q*5.3+.4).r)*.22+du*.2-s1*.15,.1,1.);}
  vec3 c=pbr(bc,ro,M.y,mix(vec3(.04),bc,M.y),normalize(R3*n),normalize(R3*v),sh,ao*mix(1.9,1.1,uCloud));if(M.z>.5){ // light bleeding under skin and through cloth
   vec3 wn=normalize(R3*n);float nl=dot(wn,uSun),sk=step(.3,C.r);vec3 sc=mix(vec3(.25,.24,.15),vec3(.75,.30,.17),sk);c+=bc*sc*SC*(1.-uCloud*.95)*(max((nl+.55)/1.55,0.)-max(nl,0.))*mix(.25,.42,sk)*mix(.35,1.,sh);c+=bc*sc*pow(1.-max(dot(n,v),0.),3.)*.35*sky(vec3(0.,1.,0.),1.);}
  c+=bc*uGlow*max(n.y*.6+.4,0.)*ao;gl_FragColor=vec4(c,1.);}`.replace('uniform mat4 uShM,modelMatrix;','uniform mat4 uShM;uniform mat4 modelMatrix;')});
{const m=new THREE.Mesh(CK,ckMat);m.frustumCulled=false;ckG.add(m);}
// green read-out and head-up symbology
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.anisotropy=4;return{c,x:c.getContext('2d'),t};},DSP=mk(256,280),HUD=mk(512,512);
const lit=(t,o)=>new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:o});
{const m=new THREE.Mesh(new THREE.PlaneGeometry(.134,.147),lit(DSP.t,1));m.position.set(0,-.512,-.7035);m.rotation.x=-.12;ckG.add(m);}
const MF=[mk(200,200),mk(200,200)];MF.forEach((q,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.115,.115),lit(q.t,1.5));m.position.set((i?1:-1)*.165,-.40,-.7345);m.rotation.x=-.1;ckG.add(m);});
const comb=new THREE.CylinderGeometry(.30,.30,.17,28,1,true,Math.PI-.345,.69);comb.translate(0,0,.30);
{const g=new THREE.Mesh(comb,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...U,h:{value:HUD.t}},vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;uniform sampler2D h;uniform float uCloud;void main(){float top=smoothstep(.955,.965,q.y),sd=smoothstep(.485,.492,abs(q.x-.5));float e=max(top,sd);vec3 g=vec3(.10,.24,.17)*mix(.8,.25,uCloud);vec3 s=texture2D(h,vec2(1.-q.x,q.y)).rgb;vec3 c=mix(g+s*2.2,vec3(.62,.60,.22)*mix(1.,.45,uCloud),e);gl_FragColor=vec4(c,max(mix(.16,.95,e),s.g*.95));}`}));g.position.set(0,-.090,-.92);g.rotation.x=-.42;ckG.add(g);}
// canopy glass: scratches, dust and soft reflections, strongest towards the sun; rain in the storm
const SCR=(()=>{const q=mk(1920,1080),c=q.x;c.fillStyle='#000';c.fillRect(0,0,1920,1080);for(let i=0;i<150;i++){const h=hash(i+.7),X=hash(i*2.3)*1920,Y=hash(i*5.1)*800,L=30+h*h*330,a=hash(i*7.7)*6.28;c.strokeStyle=`rgba(255,255,255,${.08+.5*hash(i*3.3)**3})`;c.lineWidth=.6+1.3*hash(i*9.1)**3;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+Math.cos(a)*L*.5+40*(h-.5),Y+Math.sin(a)*L*.5+40*(h-.5),X+Math.cos(a+.2)*L,Y+Math.sin(a+.2)*L);c.stroke();}
 for(let i=0;i<420;i++){c.fillStyle=`rgba(255,255,255,${.1+.5*hash(i*1.9)**2})`;c.beginPath();c.arc(hash(i*4.4)*1920,hash(i*6.6)*1080,.5+1.2*hash(i*8.2)**2,0,7);c.fill();}return q.t;})();
const glM=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{...U,sc:{value:SCR},sp:{value:new THREE.Vector3()},rain:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 u;uniform sampler2D sc,uNz;uniform vec3 sp;uniform float rain,uT,uCloud;void main(){vec2 a=vec2(1.7778,1.);float d=length((u-sp.xy)*a);float g=sp.z*(1.-uCloud);vec3 c=texture2D(sc,u).rgb*(.03+1.0*g*exp(-d*3.2))*(1.-uCloud*.6);
  float b=texture2D(uNz,vec2(u.x*.35+u.y*.2,u.y*.12)).r;c+=vec3(.55,.70,.95)*smoothstep(.50,.68,b)*(.035+.10*g*exp(-d*1.6))*(1.-uCloud*.5);float al=0.;
  if(rain>.01){vec2 q=(u-vec2(.5,.40))*a;float r=length(q),th=atan(q.y,q.x);float n1=texture2D(uNz,vec2(th*2.6,r*.10-uT*.9)).g,n2=texture2D(uNz,vec2(th*5.3+.4,r*.22-uT*1.7)).g,w=texture2D(uNz,vec2(th*1.4,r*.05-uT*.25)).r;
   float s=smoothstep(.56,.82,n1)*.8+smoothstep(.64,.84,n2)*.6+smoothstep(.5,.7,w)*.35;s*=smoothstep(.05,.45,r);c+=vec3(.42,.62,.60)*s*rain*.13*(1.-.55*smoothstep(.3,.95,u.y));c-=vec3(.10,.13,.13)*smoothstep(.5,.35,w)*rain*.16;c-=vec3(.05,.06,.06)*rain*smoothstep(.35,1.,u.y);
   vec2 cell=u*vec2(112.,63.),id=floor(cell);vec2 h=fract(sin(vec2(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3))))*43758.5453);float dr=length(fract(cell)-.25-.5*h),rr=.05+.13*h.x*h.y;float dp=smoothstep(rr,rr*.6,dr)*step(.45,fract(h.x*7.+floor(uT*1.3+h.y)*.37));c+=vec3(.30,.45,.44)*dp*rain*(.06+.5*smoothstep(0.,rr,fract(cell).y-.25-.5*h.y+.02));}
  gl_FragColor=vec4(max(c,vec3(-.2)),al);}`});
const glS=new THREE.Scene();{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),glM);m.frustumCulled=false;glS.add(m);}
