import sys,os,json,numpy as np,soundfile as sf,soxr
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));LIB=os.environ.get('LIB',os.path.expanduser('~/lemo-opuscar'));sys.path.insert(0,LIB+'/core/audio')
from sfx import *
D=50;n=D*SR;T=np.arange(n)/SR;rng=np.random.default_rng(3)
mus,fx,amb,vox=[np.zeros((n,2)) for _ in range(4)]
mt=lambda m:440*2**((m-69)/12)
def ar(d,a,r):t=t_(d);return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,d-t)/r)
def strings(m,d,a=1.2,r=1.5,cut=700):
    t=t_(d);x=sum(2*((t*mt(m)*(1+c)+rng.random())%1)-1 for c in (-.004,-.0015,.002,.0045));return lp(x,cut)*ar(d,a,r)*.12
def vibe(m,d,a=.5,r=1.5):
    t=t_(d);f=mt(m);return (np.sin(2*np.pi*f*t)+.22*np.sin(2*np.pi*4*f*t)*np.exp(-t)+.1*np.sin(2*np.pi*2*f*t))*(1+.18*np.sin(2*np.pi*4.6*t))*ar(d,a,r)*.12
def stab(m,v=1):
    d=.24;t=t_(d);f=mt(m);x=sum(2*((t*f*k)%1)-1 for k in (1,1.004,2.002));return lp(x,1500)*np.exp(-t/.085)*np.minimum(1,t/.004)*.2*v
def drum(v=1,f=62):
    d=.6;t=t_(d);return (np.sin(2*np.pi*(f*t+f*.09*(1-np.exp(-t/.03))*1.2))*np.exp(-t/.15)+.25*lp(noise(d),900)*np.exp(-t/.03))*v*.6
def ping(v=1,f=1180):
    d=2.2;t=t_(d);o=np.zeros(int(3.4*SR))
    for k,(at,g) in enumerate([(0,1),(.42,.32),(.84,.13)]):
        x=(np.sin(2*np.pi*f*t)+.25*np.sin(2*np.pi*f*2.01*t))*np.exp(-t/.38)*np.minimum(1,t/.003)*g;s=int(at*SR);e=min(len(o),s+len(x));o[s:e]+=x[:e-s]
    return o*.3*v
def ring(v=1):
    d=2.;t=t_(d);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/k) for f,a,k in [(523,.5,.7),(1377,.35,.5),(2210,.25,.3),(3390,.15,.2)])*.35*v
def tone(d,f):t=t_(d);return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*3*f*t))*ar(d,.004,.006)*.12
# --- score, 120 bpm
for m,p in((38,-.3),(45,.3)):add(mus,strings(m,14,3),0,.8,p)
for at,m,d in((1.5,69,4),(4,74,4),(6,76,3.5),(8,77,3),(10,75,2.8),(11.5,74,1.6)):add(mus,vibe(m,d),at,.8,.25)
for at,v in((6,.6),(7.5,1),(10,.7),(11,.7),(12,.8)):add(mus,drum(v,48),at,.8)
for b in range(int((27.5-13)/.25)):
    t=13+b*.25;half=22<=t<25.5;m=[38,38,41,38,44,38,43,41][b%8]+(12 if t>=17 and b%16>11 else 0)
    if not half or b%4==0:add(mus,stab(m,1.1 if b%4==0 else .7),t,1,-.2)
    if t>=17 and not half:add(mus,stab(m+12,.4),t+.125,1,.35)
    if half: hit=b%8==0
    elif t>=25.5: hit=True
    else: hit=b%8 in((0,3,6) if t<17 else (0,2,3,5,6))
    if hit:add(mus,drum(1 if b%8==0 else .65,58 if b%8==0 else 76),t,1,.1)
for t,m in((13,50),(17,51),(19.5,53),(22,56),(24,57)):add(mus,strings(m,3.4,.3,.8,1300),t,.55,.2);add(mus,strings(m+7,3.4,.3,.8,1300),t,.4,-.3)
for m,p in((38,0),(50,-.4),(57,.4),(62,-.2),(66,.2),(69,.5),(76,-.5)):add(mus,strings(m,5.6,.02,1.6,2600),32,.62,p);add(mus,vibe(m+12,5,.01,2),32,.35,-p)
add(mus,drum(1.3,46),32,1)
for b in range(int((36.5-33)/.25)):
    t=33+b*.25;add(mus,stab([38,45,50,45][b%4],.8),t,1,-.15)
    if b%4==0 or t>35 and b%2==0:add(mus,drum(.8,60),t,1)
add(mus,drum(1.4,44),36.5,1.1)
for m,p in((38,0),(45,-.3),(54,.3),(57,.1)):add(mus,strings(m,13,1.5,5),37,.7,p)
for at,m in((38.5,74),(40,69),(42,78),(43.5,76),(45,74),(46.5,69),(47.5,62)):add(mus,vibe(m,3.2,.03,2),at,.9,.2)
mus[(T>=27.98)&(T<32)]*=0   # the blackout is silent
# --- jets: one continuous bed, level / brightness / pan per shot
lo,hi_=brown(D),noise(D);low=lp(lo,420);mid=norm(bp(hi_,250,1400));hs=norm(hp(hi_,2500))
KEY=[(0,0,0,0),(.45,0,0,0),(.6,.8,.5,-.2),(6,.5,.3,.2),(10,.9,.45,.3),(13,1,.8,-.3),(17,1.1,.75,.1),(19.5,1.1,1,.2),(22,1,.5,0),(25.5,1.1,.9,.2),(27.6,.9,.6,0),(28,.05,.0,0),(29.4,.05,0,0),(32,1,.7,.2),(37.5,.7,.4,-.1),(41,.55,.3,0),(46,.3,.15,0),(49.6,0,0,0)]
g=lambda j:lp(np.interp(T,[k[0] for k in KEY],[k[j] for k in KEY]),12,1)
L,B_,P=g(1),g(2),g(3);gust=1+.25*np.sin(T*2.1)*np.sin(T*.73)
jet=(low*.55+mid*.10*B_+hs*.035*B_)*L*gust
amb[:,0]+=jet*np.cos((P+1)*np.pi/4)*1.3;amb[:,1]+=np.roll(jet,300)*np.sin((P+1)*np.pi/4)*1.3
# fly-over in the dark
d=2.6;t=t_(d);c=1.05;e=np.exp(-((t-c)/.42)**2)
fly=(lp(brown(d),500)*1.1+norm(bp(noise(d),200,900))*.35+.12*np.sin(2*np.pi*np.cumsum(170-55*np.tanh((t-c)*4))/SR))*e;add(fx,fly,29.05,.85,.25)
for at,d_,f0 in((28.15,1.0,900),(29.6,.9,650),(31.0,.75,900)):
    q=t_(d_);add(fx,bp(noise(d_),f0*.6,f0*2.2)*np.sin(np.pi*q/d_)**2*.09,at,.8)   # mask breathing
# --- foley
for v in json.load(open(H+'/events.json'))['ev']:
    if v['type']=='ping':add(fx,ping(.75*v['a'] if v['t']<13 or v['t']>=32 else .3*v['a'],1180 if v['who']=='F' else 880),v['t'],1,-.25 if v['who']=='F' else .35)
    else:add(fx,pop(.5)+0,v['t'],.5,.2);add(fx,hp(noise(.9),1800)*env_exp(.9,.25)*.13,v['t'],1,.3)
add(fx,ring(.7),.55,.8,-.1);add(fx,ring(.6),7.55,.8,.3)
for at,d_,v,p in((5.9,.5,.3,0),(6.9,1.1,.4,.4),(12.9,.8,.8,-.4),(14.2,1.0,.6,-.6),(16.8,.6,.6,0),(19.3,.6,.6,.3),(21.8,.5,.5,0),(25.9,1.2,.8,.2),(33,.8,.4,.3),(33.9,.8,.4,-.4),(37.3,.6,.4,0),(40.8,.6,.3,0)):add(fx,whoosh(d_,v),at,.55,p)
for k in range(5):add(fx,tone(.06,980),10.4+k*.125,.7,.3)
for k in range(15):add(fx,tone(.085,1240),11.03+k*.125,.75,.3)
for k in range(17):add(fx,tone(.05,1500),17+k*.29,.28,.4)
for k in range(9):add(fx,lp(creak(.8),900),22.4+k*.34,.3+.05*k,.3*(-1)**k)
at=33.0
while at<36.45:add(fx,tone(.045,1320),at,.55,-.2);at+=max(.05,.30-(at-33)*.075)
d=.38;t=t_(d);add(fx,np.sin(2*np.pi*np.cumsum(1500*np.exp(-t*9)+35)/SR)*ar(d,.01,.02)*.5,27.62,.8);add(fx,click(.7),28.0,.25)
add(fx,ring(1.2),36.5,1,.1);add(fx,thump(1,50),36.5,.8)
# --- radio voices
def voice(l):
    x,sr=sf.read(f"{H}/vo/{l['id']}.wav");x=soxr.resample(x,sr,SR);x=compress(x/np.abs(x).max()*.9,.18,4)
    x=.8*norm(radio(x))+.2*norm(bp(x,200,5000));return l,x/np.sqrt(np.mean(x[np.abs(x)>.02]**2))*.13
act=np.zeros(n)
with ThreadPoolExecutor(4) as ex:
    for l,x in ex.map(voice,json.load(open(H+'/lines.json'))):
        p=-.12 if l['who']=='VIPER' else .15;add(vox,x,l['at'],1,p)
        sq=bp(noise(.07),900,3500)*ar(.07,.004,.02)*.05;add(vox,sq,l['at']-.08,1,p);add(vox,sq,l['at']+len(x)/SR+.02,1,p)
        act[int((l['at']-.1)*SR):int((l['at']+len(x)/SR+.1)*SR)]=1
duck=1-.68*np.clip(lp(act,5,1),0,1)
bed=(mus*.62+amb*.30)*duck[:,None]+fx*.42*(.45+.55*duck)[:,None];out=bed+vox*1.35
out*=np.interp(T,[0,48.5,49.95],[1,1,0])[:,None]
out=np.stack([limit(hp(out[:,c],28),.85) for c in(0,1)],1)
os.makedirs(H+'/out',exist_ok=True);sf.write(H+'/out/mix.wav',out,SR,subtype='PCM_24')
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9)
s=act>0;print('voice vs bed while speaking %.1f dB'%(r((vox*1.35)[s])-r(bed[s])))
for a,b in((0,13),(13,28),(28,29.4),(32,37.5),(41,50)):print(a,b,'%.1f dB'%r(out[int(a*SR):int(b*SR)]))
F=np.abs(np.fft.rfft(out.mean(1)))**2;f=np.fft.rfftfreq(n,1/SR);print('low 20-120 vs rest %.1f dB'%(10*np.log10(F[(f>20)&(f<120)].sum()/F[f>=120].sum())))
