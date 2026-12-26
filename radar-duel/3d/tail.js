// ---- frame
const chanAt=t=>{ // [previous channel, next channel, age]
 if(t<.5)return[-1,-1,-1];if(t<FIN){const i=Math.min(CH.length-1,Math.floor((t-.5)/.35+1e-6));return[i?CH[i-1][0]:-1,CH[i][0],t-CT(i)];}
 if(t<46.3)return[12,0,t-FIN];return[0,1,t-46.3];};
function render(t){t=cl(t,0,DUR-.001);const s=shot(t),mF16=pose(s.F,t),mG=pose(s.G,t),F=s.F(t),G=s.G(t),c=camera(t,s,F,G);
 cam.position.copy(c.p);cam.up.set(0,1,0);if(s.id==6||s.id==8&&t<34.5)cam.up.setFromMatrixColumn(mF16,1);cam.near=s.id==6||s.id==8&&t<34.5?.05:.5;
 cam.lookAt(c.l);if(cam.near>.1)cam.rotateZ(c.roll);cam.fov=c.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();U.uCam.value.copy(c.p);U.uT.value=t;
 const [m0,m1,age]=chanAt(t),fin=seg(t,FIN,FIN+.45),out=t>46.3;U.uM0.value=m0;U.uM1.value=m1;U.uWC.value.copy(out?F:v3(0,0,-7).applyMatrix4(mF16));U.uWR.value=age<0?-1:out?60*age*age*(1+14*age*age)+.2:age>1.6?-1:24*age/.16*Math.min(1,age/.16)+(age>.16?(m1==0&&!out?160000:22000)*(age-.16)**2:0);
 if(age>1.6&&!out){U.uM0.value=m1;U.uWR.value=-1;}
 U.uSky.value=t<FIN?0:out?1-ss(seg(t,46.8,48)):ss(fin);
 // weather: into the cloud on "radar off", out through the top on "there you are"
 const inC=t<28?ss(seg(t,27.15,27.95)):t<32?1:1-ss(seg(t,32,32.55)),above=t>=28,ck=s.id==6||s.id==8&&t<34.5;U.uCloud.value=inC;U.uAbove.value=above?1:0;U.uHF.value=above?0:s.id==5||s.id==5.5?.0017:.0042;TREES.set(c.p.z,F.z,s.id==5||s.id==5.5,s.id==5.5);
 DUST.visible=t>FIN&&!out;DUST.material.uniforms.o.value=(s.id==5||s.id==5.5?.55:above?.30:.35)*(1-inC)*(ck?.4:1);{const a=camera(t+.004,s,s.F(t+.004),s.G(t+.004)).p.sub(c.p).multiplyScalar(1/.004/110);DUST.material.uniforms.vl.value.copy(a);}
 {const pa=EMB.geometry.attributes.position,aa=EMB.geometry.attributes.a;EMB.visible=s.id==5.5;if(EMB.visible){FL.forEach((f,i)=>{for(let k=0;k<NE;k++){const n=i*NE+k,b=f.t+.10*k+.05*hash(n),a=t-b,h=q=>hash(n*3.7+q)-.5;if(a<0||a>.9){aa.setX(n,0);continue;}const m=pose(s.F,f.t),sp=26+22*hash(f.h),vv=v3(f.s*sp,-10+16*hash(f.h+9),0).transformDirection(m).multiplyScalar(sp).add(v3(0,0,-V)),e=(1-Math.exp(-(b-f.t)*1.1))/1.1,p=v3(f.s*.8,-.6,5).applyMatrix4(m).addScaledVector(vv,e).add(v3(0,-5*(b-f.t)**2,0));p.add(v3(h(1)*16*a,h(2)*14*a-6*a*a,h(3)*16*a)).addScaledVector(vv,Math.exp(-(b-f.t)*1.1)*(1-Math.exp(-a*2.5))/2.5);pa.setXYZ(n,p.x,p.y,p.z);aa.setX(n,(1-a/.9)**1.5);}});pa.needsUpdate=aa.needsUpdate=true;}}
 U.uFog.value=mix(s.id==5||s.id==5.5?.00020:.00013,t<28?.050:.034,inC*inC);
 ter.visible=t>=.5&&!above;ter.material.uniforms.uO.value.set(Math.round(c.p.x/10)*10,0,Math.round((c.p.z)/10)*10);dome.visible=U.uSky.value>0;
 for(const [j,m,who] of [[JF,mF16,'F'],[JG,mG,'G']]){const P=s[who],warm=who=='G';j.g.visible=t>=.5&&(warm?t>=6&&s.id!=6:!ck);j.g.matrix.copy(m);j.g.matrixWorldNeedsUpdate=true;j.sg.matrix.copy(m);j.sg.matrixWorldNeedsUpdate=true;
  j.fx=(accel(P,t).length()/70)*(warm?.16:.24)*(1+.10*Math.sin(t*43)+.06*Math.sin(t*71))+.012*Math.sin(t*37);for(const q of j.mats){q.uniforms.uFx.value=j.fx;q.uniforms.uLit.value=(t<FIN?(m1==12?1.2:0):.55+1.5*inC)*(out?0:1);}
  j.nav.forEach((q,i)=>{const on=t>=FIN&&!out&&j.g.visible&&(i<2||(t*1.35+(warm?.4:0))%1<.09);q.visible=on;if(!on)return;q.position.copy(i<2?v3(j.m.tip[0]*(i?1:-1),j.m.tip[1]+j.fx,j.m.tip[2]-.3):v3(0,warm?2.1:3.05,j.m.noz-.9)).applyMatrix4(m);q.scale.setScalar((i<2?.62:1.5)*(1+1.6*inC));q.material.color.setRGB(...(i==0?[4,.18,.1]:i==1?[.15,3.2,1.1]:[5,5,5]));});
  const p=P(t);shCam.position.copy(p).addScaledVector(SUN,20);shCam.up.set(0,1,0);shCam.lookAt(p);shCam.updateMatrixWorld();shCam.updateProjectionMatrix();if(j.g.visible){R.setClearColor(0xffffff,1);R.setRenderTarget(j.rt);R.clear();shMat.uniforms.uFx.value=j.fx;R.render(j.ss,shCam);}
  const vis=out?1-ss(seg(t,46.35,46.9)):t<FIN?(m1==12&&age>.05?1:0):1;
  const ab=(warm?(t<37?1:.35):(t>=27.6&&t<31.9?0:t<13?.4:t<37.5?1:.35))*vis,fk=1+.07*Math.sin(t*71)+.05*Math.sin(t*113);
  for(const q of j.mats){const u=q.uniforms;u.uShT.value=j.rt.texture;u.uShM.value.multiplyMatrices(shCam.projectionMatrix,shCam.matrixWorldInverse);u.uHeat.value=ab;}
  // the simulated hit turns the F-35 to wireframe, then it resolves again
  if(warm){const hit=t>=36.5&&t<40.2;for(const q of j.mats){const u=q.uniforms;if(hit){const a=t<38.6?t-36.5:t-38.6;u.uM0={value:t<38.6?0:1};u.uM1={value:t<38.6?1:0};u.uWC={value:v3(0,0,7).applyMatrix4(m)};u.uWR={value:18*a/.5+.05};}else{u.uM0=U.uM0;u.uM1=U.uM1;u.uWC=U.uWC;u.uWR=U.uWR;}}}
  j.disc.visible=vis>.01;j.disc.material.color.copy(warm?WARM:COLD).multiplyScalar(5*ab*fk+.02);j.pl.visible=ab>.01;j.pl.scale.z=(warm?5.2:5.8)*(.3+ab*.8)*fk;j.pl.material.uniforms.o.value=ab*1.9;
  const np=v3(0,0,j.m.noz+.35).applyMatrix4(m),face=cl(new THREE.Vector3().setFromMatrixColumn(m,2).dot(c.p.clone().sub(np).normalize())*1.4+.2);const cb=U.uCloud.value;
  j.halo.visible=ab>.01&&j.g.visible;j.halo.position.copy(np);j.halo.scale.setScalar((warm?4.6:3.8)*fk*(1+cb*2.2));j.halo.material.color.copy(warm?WARM:COLD).multiplyScalar(ab*(face*.9+cb*.7)*(warm?1.2:.9));
  const acc=accel(P,t).length(),lo=cl((acc-10)/45)*(U.uCloud.value>.6?0:1)*(t<FIN+.3||t>46.3?0:1);
  for(const l of j.tr){l.visible=lo>.02&&j.g.visible;if(!l.visible)continue;const a=l.geometry.attributes.position,q=l.geometry.attributes.a;let pv=null;for(let i=0;i<NT;i++){const w=v3(j.m.tip[0]*l.s,j.m.tip[1]+j.fx*.5,j.m.tip[2]).applyMatrix4(pose(P,t-i*.014)),nx=v3(j.m.tip[0]*l.s,j.m.tip[1],j.m.tip[2]).applyMatrix4(pose(P,t-i*.014-.01)),si=nx.sub(w).cross(c.p.clone().sub(w)).normalize().multiplyScalar(.035+i*.0045);
    a.setXYZ(i*2,w.x+si.x,w.y+si.y,w.z+si.z);a.setXYZ(i*2+1,w.x-si.x,w.y-si.y,w.z-si.z);const k=lo*.8*Math.min(1,i/2)*(1-i/(NT-1))**1.3;q.setXY(i*2,k,1);q.setXY(i*2+1,k,-1);}a.needsUpdate=q.needsUpdate=true;}
  j.vp.forEach((q,i)=>{const k=cl((acc-38)/40)*(lo>0?1:0);q.visible=k>.02&&j.g.visible;if(!q.visible)return;const sd=i%2?1:-1,h=hash(i+Math.floor(t*24)*.37);q.position.copy(v3(sd*(1.2+2.6*hash(i*3.1)),.45+.25*h,.6+2.6*hash(i*7.7)).applyMatrix4(m));q.scale.set(2.6+h,2.2+h,1);q.material.opacity=k*.34*(.6+.4*h);});}
 FL.forEach((f,i)=>{const a=t-f.t,v=s.id==5.5&&a>0&&a<2.4;flS[i].visible=v;flT[i].forEach(q=>q.visible=v);if(!v)return;const m=pose(s.F,f.t),p0=v3(f.s*.8,-.6,5).applyMatrix4(m),sp=26+22*hash(f.h),vv=v3(f.s*sp,-10+16*hash(f.h+9),0).transformDirection(m).multiplyScalar(sp).add(v3(0,0,-V)),
   pos=a=>{a=Math.max(0,a);const e=(1-Math.exp(-a*1.1))/1.1;return p0.clone().addScaledVector(vv,e).add(v3(0,-5*a*a,0));};
   const br=Math.exp(-a*.55)*(1+.2*Math.sin(t*90+i*3));flS[i].position.copy(pos(a));flS[i].scale.setScalar(3.0*br+.4);flS[i].material.color.setRGB(3.4*br,1.9*br,.85*br);flT[i].forEach((q,k)=>{const d=(k+1)*.028;q.visible=a>d;q.position.copy(pos(a-d));q.scale.setScalar(1.9+k*.62);q.material.opacity=.5*(1-k/NS)*Math.exp(-a*.5);});});
 // background, then clouds, then aircraft, then glass and cockpit
 R.setClearColor(0x000000,1);R.setRenderTarget(TB);R.clear();if(t>=.5)R.render(bgS,cam);const cl_=U.uSky.value*(1-inC);
 if(cl_>.004){const u=mV.uniforms;u.bg.value=TB.texture;u.uJ.value.copy(F);u.uK.value.copy(G);u.iv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);u.yb.value.set(above?-260:470,above?(s.id==11?640:660):1150);u.cv.value=above?.12:s.id==5||s.id==5.5?-.40:t<6?-.75:t<13?-.62:-.50;u.gr.value=above?0:s.id==5||s.id==5.5?1.15:.8;pass(mV,TC);}
 mC.uniforms.bg.value=TB.texture;mC.uniforms.cl.value=TC.texture;mC.uniforms.on.value=cl_>.004?cl_:0;pass(mC,T0);R.clearDepth();R.setRenderTarget(T0);R.render(scene,cam);
 const sp=c.p.clone().addScaledVector(SUN,4000).project(cam),inV=sp.z<1&&Math.abs(sp.x)<1.35&&Math.abs(sp.y)<1.35?1:0,SP=v3(sp.x*.5+.5,sp.y*.5+.5,inV);
 if(ck){glM.uniforms.sp.value.copy(SP);glM.uniforms.rain.value=s.id==8?1-ss(seg(t,32,33)):0;R.render(glS,fc);R.clearDepth();cockpit(t,s,mF16,G);R.setRenderTarget(T0);R.render(ckS,cam);}
 mF.uniforms.sp.value.copy(SP);mF.uniforms.sv.value=inV*U.uSky.value*(1-inC)*(ck?.6:.5);mF.uniforms.tl.value=inC*.6;
 // lens: occlusion, shafts, focus
 PU.nr.value=cam.near;{const h=Math.tan(cam.fov*Math.PI/360);PU.pj.value.set(h*W/H,h);}
 const real=t>=FIN&&!out;pass(mAO,A0);const rx=cl(SP.x,-.6,1.6),ry=cl(SP.y,-.6,1.6),off=Math.hypot(SP.x-rx,SP.y-ry),rk=real&&sp.z<1?Math.max(0,1-off*2)*(1-inC)*.85:0;
 if(rk>0){mRy.uniforms.sp.value.set(SP.x,SP.y,0);pass(mRm,R0);mRy.uniforms.a.value=R0.texture;mRy.uniforms.st.value=.75;pass(mRy,R1);mRy.uniforms.a.value=R1.texture;mRy.uniforms.st.value=.22;pass(mRy,R0);mX.uniforms.ry.value=R0.texture;}mX.uniforms.rk.value=rk;mX.uniforms.ak.value=real?1:0;
 const dF=c.p.distanceTo(F),dG=c.p.distanceTo(G),[fo,kn,kf]=!real?[20,0,0]:ck?[.62,3.2,0]:s.id==1?[dF,5,4]:s.id==2?[mix(dF,dG,ss(seg(t,7.1,8.0))),7,6]:s.id==3?[mix(dG,dF,ss(seg(t,10.5,11.4))),7,7]:s.id==4?[dF,4,2.2]:s.id==5?[dF,3,2]:s.id==5.5?[dF,4,3]:s.id==7?[dF,4,3.5]:s.id==8?[mix(dF,dG,ss(seg(t,34.9,35.8))),9,5]:s.id==10?[dG,6,5]:[dF,4,3];
 mX.uniforms.fo.value=fo;mX.uniforms.kn.value=kn;mX.uniforms.kf.value=kf;pass(mX,T1);pass(mD,T2);mF.uniforms.a.value=T2.texture;
 blur(T2,q4[0],2/W,0,1.05);blur(q4[0],q4[1],0,4/H,0);blur(q4[1],q4[2],8/W,0,0);blur(q4[2],q4[3],0,8/H,0);
 mF.uniforms.fl.value=(t>=FIN&&t<6?.5*Math.exp(-(t-FIN)*7):0)+(t>=32&&t<33.5?.45*Math.exp(-(t-32)*4):0)+(t>=36.5&&t<38?.18*Math.exp(-(t-36.5)*8):0);mF.uniforms.ex.value=t<FIN?1:s.id==5||s.id==5.5?.66:mix(.56,.62,inC);pass(mF,TF);pass(mAA,null);
 x.shadowColor='rgba(0,0,0,.65)';x.shadowBlur=t<FIN||t>47?0:9;overlay(t,s,F,G);chanUI(t);}
const EYE=v3(0,1.02,-3.02);
function cockpit(t,s,m,G){ckG.matrix.copy(m).multiply(new THREE.Matrix4().makeTranslation(EYE.x,EYE.y,EYE.z));ckG.matrixWorldNeedsUpdate=true;const L=SUN.clone().transformDirection(m.clone().invert());ckCam.position.copy(L).multiplyScalar(3).add(v3(0,-.4,-.3));ckCam.up.set(0,1,.01);ckCam.lookAt(0,-.4,-.3);ckCam.updateMatrixWorld();ckCam.updateProjectionMatrix();
 R.setClearColor(0xffffff,1);R.setRenderTarget(ckRT);R.clear();R.render(ckSh,ckCam);R.setClearColor(0,1);ckMat.uniforms.uShM.value.multiplyMatrices(ckCam.projectionMatrix,ckCam.matrixWorldInverse);
 const gl=G.clone().sub(s.F(t)).length();ckMat.uniforms.uGlow.value.set(1.,.42,.12).multiplyScalar(s.id==8&&t<32?2.6*Math.exp(-(((t-29.95)/.55)**2))+.12:0);
 const q=DSP.x;q.clearRect(0,0,256,280);const n=s.id==6?load(t):null;q.textAlign='center';q.fillStyle=n>8.6?'#ff4a35':'#22ee55';q.font='300 104px Plex';if(n){q.fillText(n.toFixed(1),128,160);q.font='400 30px Plex';q.fillText('G LOAD',128,212);}else{q.font='400 44px Plex';q.fillText(t<32?'RADAR':'TARGET',128,120);q.font='300 72px Plex';q.fillText(t<32?'OFF':Math.round(gl)+' M',128,196);}DSP.t.needsUpdate=true;shMat.uniforms.uFx.value=0;
 // glowing side displays: attitude and radar
 {const U_=new THREE.Vector3(0,1,0).transformDirection(m.clone().invert()),r=Math.atan2(-U_.x,U_.y),a=MF[0].x;a.save();a.fillStyle='#000';a.fillRect(0,0,200,200);a.beginPath();a.arc(100,100,78,0,7);a.clip();a.translate(100,100);a.rotate(r);a.fillStyle='#0b3a72';a.fillRect(-150,-250,300,250+U_.z*70);a.fillStyle='#4a2a10';a.fillRect(-150,U_.z*70,300,250);a.strokeStyle='#d8f0e0';a.lineWidth=2;for(let i=-3;i<4;i++){a.beginPath();a.moveTo(i?-22:-90,i*22+U_.z*70);a.lineTo(i?22:90,i*22+U_.z*70);a.stroke();}a.restore();a.strokeStyle='#ffb52e';a.lineWidth=4;a.beginPath();a.moveTo(60,100);a.lineTo(88,100);a.lineTo(100,110);a.lineTo(112,100);a.lineTo(140,100);a.stroke();MF[0].t.needsUpdate=true;
  const b=MF[1].x;b.fillStyle='#000';b.fillRect(0,0,200,200);const off=t>=28&&t<32;b.strokeStyle=off?'#0c3a1c':'#1fae52';b.lineWidth=2;for(const q of [30,60,88]){b.beginPath();b.arc(100,100,q,0,7);b.stroke();}b.beginPath();b.moveTo(100,12);b.lineTo(100,188);b.moveTo(12,100);b.lineTo(188,100);b.stroke();if(!off){const w=t*3;b.lineWidth=5;b.strokeStyle='#5dff95';b.beginPath();b.moveTo(100,100);b.lineTo(100+88*Math.cos(w),100+88*Math.sin(w));b.stroke();}MF[1].t.needsUpdate=true;}
 const h=HUD.x;h.clearRect(0,0,512,512);h.strokeStyle=h.fillStyle='#3dff7a';h.lineWidth=4;h.beginPath();h.arc(256,250,17,0,7);h.moveTo(273,250);h.lineTo(310,250);h.moveTo(239,250);h.lineTo(202,250);h.moveTo(256,233);h.lineTo(256,208);h.stroke();
 const up=new THREE.Vector3(0,1,0).transformDirection(m.clone().invert()),ro=Math.atan2(-up.x,up.y);h.save();h.translate(256,250);h.rotate(ro);for(const y of [-150,-75,75,150]){h.beginPath();h.moveTo(-105,y);h.lineTo(-42,y);h.moveTo(42,y);h.lineTo(105,y);h.stroke();}h.restore();HUD.t.needsUpdate=true;}
// the channel list from the model inspector, stepping with the picture
function chanUI(t){if(t>FIN+.7||t<.35)return;const k=eo(seg(t,.35,.8))*(1-ss(seg(t,FIN+.2,FIN+.7))),i=t<.5?-1:t<FIN?Math.floor((t-.5)/.35+1e-6):99;x.save();x.globalAlpha=k;x.textBaseline='alphabetic';
 CH.forEach((c,n)=>{const X=1560,Y=300+n*44,on=n==i;x.font=on?PX(27,500):PX(24,300);x.fillStyle=on?'#fff':n<i?'#8794a3':'#55606d';x.fillText(c[1],X,Y);x.strokeStyle=x.fillStyle;x.lineWidth=on?2.5:1.3;x.beginPath();x.arc(X-28,Y-8,9,0,7);x.stroke();if(n<i||on){x.fillStyle=x.strokeStyle;x.beginPath();x.arc(X-28,Y-8,on?5:3.5,0,7);x.fill();}});x.restore();}
const bgS=new THREE.Scene();bgS.add(dome,ter,...TREES.list.map(o=>o.m));
Object.assign(window,{DUR,EV,render,TEXTS:t=>{render(t);return TX;}});
(async()=>{await Promise.all([200,300,400,500].map(w=>document.fonts.load(w+' 40px Plex')).concat([document.fonts.load('300 16px JB'),document.fonts.load('400 16px JB')]));
 render(0);window.READY=true;})().catch(e=>{console.error(e);throw e;});
