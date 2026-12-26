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
const C1='#FFFFFF',C2='#E6ECF2',C3='#96A2B0',EC='#FFFFFF',WC='#FF9A55',RC='#FF8068';
const JB=(s,w=300)=>`${w} ${s}px JB`,PX=(s,w=200)=>`${w} ${s}px Plex`;
let TX=[];
function wr(id,txt,X,Y,font,col,t,a,b,{sp=0,al='left',live=0}={}){if(t<a||t>b)return;x.save();x.font=font;x.letterSpacing=sp+'px';x.textBaseline='alphabetic';const w=x.measureText(txt).width,sz=+font.match(/ (\d+)px/)[1];
 if(al=='right')X-=w;const k=eo((t-a)/.55),q=id?ss((t-(b-.35))/.35):0;x.beginPath();x.rect(X-4+(w+8)*q,Y-sz*1.05,(w+8)*Math.max(0,k-q),sz*1.45);x.clip();if(t>FIN&&sz<30&&t<46.5&&id[0]!='g'){x.shadowBlur=0;x.fillStyle='rgba(8,12,20,.62)';x.fillRect(X-4,Y-sz*1.05,w+8,sz*1.45);}x.fillStyle=col;x.fillText(txt,X,Y);x.restore();
 if((k<1&&k>0)||(q>0&&q<1)){x.fillStyle='#fff';x.fillRect(X-4+(w+8)*(q>0?q:k),Y-sz*.95,1,sz*1.25);}
 if(!live)TX.push({id,text:txt,x0:X,y0:Y-sz,x1:X+w,y1:Y+sz*.3});}
const pj=p=>{const q=p.clone().project(cam);return{x:(q.x*.5+.5)*W,y:(-q.y*.5+.5)*H,ok:q.z<1&&q.z>-1};};
function line(a,b,c,d,col,al=1,w=1){x.globalAlpha=al;x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();x.globalAlpha=1;}
function bracket(q,r,col,a=1,w=3.2){x.globalAlpha=a;x.strokeStyle=col;x.lineWidth=w;const c=r*.38;for(const i of [-1,1])for(const j of [-1,1]){x.beginPath();x.moveTo(q.x+i*r,q.y+j*(r-c));x.lineTo(q.x+i*r,q.y+j*r);x.lineTo(q.x+i*(r-c),q.y+j*r);x.stroke();}x.globalAlpha=1;}
function tag(id,p,dx,dy,l1,l2,t,a,b,col=C2){if(t<a||t>b)return;const q=pj(p);if(!q.ok)return;const k=eo((t-a)/.4)*(1-ss((t-b+.3)/.3)),X=cl(q.x+dx,70,W-330),Y=cl(q.y+dy,70,H-190);
 line(q.x+(X-q.x)*.18,q.y+(Y+6-q.y)*.18,q.x+(X-q.x)*mix(.18,1,k),q.y+(Y+6-q.y)*mix(.18,1,k),EC,.5*k);line(X,Y+6,X+190*k,Y+6,EC,.5*k);
 wr(id,l1,X+6,Y-4,JB(20,400),col,t,a,b,{sp:2});if(l2)wr(id+'b',l2,X+6,Y+28,JB(16),C2,t,a,b,{sp:1.6,live:1});}

function overlay(t,s,F,G){x.clearRect(0,0,W,H);TX=[];const dist=F.distanceTo(G),D=Math.round(dist)+' M';
 // title
 if(t>4.6&&t<6){const g=x.createLinearGradient(0,0,900,0);g.addColorStop(0,'rgba(8,12,20,.62)');g.addColorStop(1,'rgba(8,12,20,0)');x.shadowBlur=0;x.globalAlpha=ss(seg(t,4.6,4.8))*(1-ss(seg(t,5.7,5.95)));x.fillStyle=g;x.fillRect(0,160,900,165);x.globalAlpha=1;x.shadowBlur=9;}
 wr('title','Blind Side',118,250,PX(68),C1,t,1.0,5.95);wr('sub','F-16 VERSUS F-35 · A TRAINING DUEL',122,292,JB(17),C2,t,1.3,5.95,{sp:2.4});
 if(s.id==1)tag('c0',F.clone().add(v3(0,1,0)),520,-250,'F-16','RADAR CONTACTS 0',t,40,40);
 if(s.id==2){tag('c1',G.clone().add(v3(3,1,0)),230,-190,'F-35','NOT ON RADAR',t,7.9,9.95);}
 if(s.id==3){const q=pj(F),k=eo(seg(t,10.3,11));if(t>10.3)bracket(q,mix(150,46,k),EC,.95);if(t>11&&Math.floor((t-11)*8)%2==0)bracket(q,58,'#fff',.9,2);
  if(t>10.4){line(q.x-48,q.y-40,q.x-110,q.y-88,EC,.5);wr('lk',t<11?'F-16':'F-16 · LOCKED',q.x-116,q.y-92,JB(20,400),C1,t,10.4,12.95,{sp:2,live:1,al:'right'});wr('r3','RANGE '+D,q.x-116,q.y-64,JB(16),C2,t,10.5,12.95,{sp:1.6,live:1,al:'right'});}}
 if(s.id==5||s.id==4&&t>14.4){const q=pj(G);if(q.ok&&s.id==5){tag('r5',F,170,-150,'F-16','RANGE '+D,t,17.15,19.45);}}
 if(s.id==6){const X=1500,Y=330,r=150,n=load(t),an=g=>Math.PI*(1-.0)+Math.PI*1.25*(g-1)/9-.3,k=eo(seg(t,22,22.6));
  x.save();x.shadowBlur=0;x.globalAlpha=k*(1-ss(seg(t,25.1,25.45)));x.fillStyle='rgba(8,12,20,.58)';x.beginPath();x.roundRect(X-190,Y-190,510,300,14);x.fill();x.restore();
  x.lineWidth=1.5;x.strokeStyle=EC;x.globalAlpha=.45;x.beginPath();x.arc(X,Y,r,an(1),an(1)+(an(10)-an(1))*k);x.stroke();
  for(let g=1;g<=10;g++){if((g-1)/9>k)break;const a=an(g),L=g==9?26:12;line(X+Math.cos(a)*(r-L),Y+Math.sin(a)*(r-L),X+Math.cos(a)*r,Y+Math.sin(a)*r,g==9?RC:EC,g==9?1:.7,g==9?2.5:1.5);}
  const over=n>8.6;x.globalAlpha=1;x.strokeStyle=over?RC:'#fff';x.lineWidth=4;x.beginPath();x.arc(X,Y,r+9,an(1),an(cl(n,1,9.4))*k+an(1)*(1-k));x.stroke();
  wr('g',n.toFixed(1),X-62,Y+26,PX(88),over?RC:C1,t,22.1,25.45,{live:1});wr('gu','G LOAD',X-46,Y+62,JB(17),C2,t,22.2,25.45,{sp:2.2});const a9=an(9);wr('gl','9 G LIMIT',X+Math.cos(a9)*r+24,Y+Math.sin(a9)*r+4,JB(17,400),RC,t,22.5,25.45,{sp:1.6});}
 if(s.id==8&&t>30.15){const q=pj(G.clone().add(v3(0,.3,0)));if(t<32)tag('h',G.clone().add(v3(0,0,7)),150,-110,'HEAT',null,t,30.2,33.4,WC);
  if(t>=32){const k=eo(seg(t,32.3,33)),c=ss(seg(t,34.9,36.4)),r=mix(mix(260,130,k),325,c);if(t>32.3&&t<37.4)bracket(q,r,WC,1,2.5);
   if(t>33&&t<37.4){const aim=pj(F.clone().add(v3(0,0,-1).multiplyScalar(48))),ax=mix(aim.x,q.x,ss(seg(t,33.6,35.2))),ay=mix(aim.y,q.y,ss(seg(t,33.6,35.2)));x.strokeStyle='#fff';x.lineWidth=1.8;x.beginPath();x.arc(ax,ay,30,0,7);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(ax,ay,2.6,0,7);x.fill();}
   line(q.x+r,q.y-r,q.x+r+60,q.y-r-34,WC,.6*k);wr('t8',t<36.5?'F-35':'F-35 · HIT',q.x+r+68,q.y-r-40,JB(20,400),WC,t,32.4,37.45,{sp:2,live:1});wr('r8','RANGE '+D,q.x+r+68,q.y-r-12,JB(16),C2,t,32.5,37.45,{sp:1.6,live:1});}}
 if(s.id==10)tag('k',G.clone().add(v3(-1,1.5,0)),380,-300,'SIMULATED KILL','F-35 OUT OF THE FIGHT',t,37.8,40.95);
 if(s.id==11){const a=43.4,b=49.7;{const g=x.createLinearGradient(0,0,900,0);g.addColorStop(0,'rgba(8,12,20,.66)');g.addColorStop(1,'rgba(8,12,20,0)');x.save();x.shadowBlur=0;x.globalAlpha=ss(seg(t,a-.2,a+.1))*(1-ss(seg(t,47,48)));x.fillStyle=g;x.fillRect(0,160,900,165);x.restore();}wr('e1','F-16 wins',118,250,PX(68),C1,t,a,b);wr('e2','A FICTIONAL TRAINING DUEL',122,292,JB(17),C2,t,a+.4,b,{sp:2.4});}
 if(s.id==7)tag('ro',F.clone().add(v3(0,1,0)),300,-190,'F-16','RADAR OFF',t,25.6,27.95);if(s.id==8)tag('hd',F.clone().add(v3(0,1,0)),-560,-60,'F-16','HIDDEN IN CLOUD',t,28.2,31.2);if(t>49.2){x.fillStyle=`rgba(0,0,0,${ss(seg(t,49.2,49.9))})`;x.fillRect(0,0,W,H);}}

