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
const rg=x=>1.06-Math.sqrt(Math.sin(x)**2+.02);
function height(x,z){const d=Math.abs(x-cx(z)),w=ss((d-75)/260);const a=x+60*Math.sin(z/170),b0=z+70*Math.sin(x/210),wa=a+46*Math.sin(z/97+1.7*Math.sin(x/143))+21*Math.sin(x/53+z/71+2*Math.sin(z/211)),b=b0+49*Math.sin(x/89+1.3*Math.sin(z/131))+19*Math.sin(z/47-x/67+2*Math.sin(x/173)),m1=.55+.45*Math.sin(x/391+2*Math.sin(z/277)),m2=.5+.5*Math.sin(z/163+2.3*Math.sin(x/119));
  return w*(130+150*rg(wa/310+b/520)*rg(b/420-wa/700+.6)*1.3+85*rg(wa/140-b/190)*(.45+.6*m2)+34*rg(wa/61+b/83)*(.3+.8*m1)+13*rg(wa/31-b/37)*m2*(1.2-m1))+6*Math.sin(x/31)*Math.sin(z/43)+9;}
const HG=`float cx(float z){return 150.*sin(z/520.)+55.*sin(z/230.+1.);}float rg(float x){float s=sin(x);return 1.06-sqrt(s*s+.02);}
float height(vec2 q){float x=q.x,z=q.y,d=abs(x-cx(z)),w=smoothstep(75.,335.,d);float a=x+60.*sin(z/170.),b0=z+70.*sin(x/210.),wa=a+46.*sin(z/97.+1.7*sin(x/143.))+21.*sin(x/53.+z/71.+2.*sin(z/211.)),b=b0+49.*sin(x/89.+1.3*sin(z/131.))+19.*sin(z/47.-x/67.+2.*sin(x/173.)),m1=.55+.45*sin(x/391.+2.*sin(z/277.)),m2=.5+.5*sin(z/163.+2.3*sin(x/119.));
return w*(130.+150.*rg(wa/310.+b/520.)*rg(b/420.-wa/700.+.6)*1.3+85.*rg(wa/140.-b/190.)*(.45+.6*m2)+34.*rg(wa/61.+b/83.)*(.3+.8*m1)+13.*rg(wa/31.-b/37.)*m2*(1.2-m1))+6.*sin(x/31.)*sin(z/43.)+9.;}`;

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
const PINGS=[[7.5,'G',.5],[10.5,'G',.6],[12,'G',.7],[32,'F',1],[33.5,'F',.5],[35,'F',.6],[36.5,'G',1.1]];
const FL=[];for(let i=0;i<14;i++)FL.push({t:19.55+Math.floor(i/2)*.16,s:i%2?1:-1,h:i});
const CH=[[1,'Wireframe'],[2,'Vertex Normals'],[3,'UV Checker'],[4,'Matcap'],[5,'Matcap+Surface'],[6,'Base Color'],[9,'Normal Map'],[7,'Roughness'],[8,'Metalness'],[10,'Specular F0'],[11,'Opacity'],[12,'Emission']];
const CT=i=>.5+.35*i,FIN=4.75;
const EV=[...CH.map((c,i)=>({t:CT(i),type:'chan',i})),{t:FIN,type:'final'},{t:46.3,type:'wire'},...PINGS.map(p=>({t:p[0],type:'ping',who:p[1],a:p[2]})),...FL.filter(f=>f.s<0).map(f=>({t:f.t,type:'flare'}))];

