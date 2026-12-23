/* Replays real drive logs through the app's own live data code, in a browser, and checks what the detectors say.
   The logs in logs/ are drives in a 2006 Volvo S40 1.8, without the VIN, the date or the time of day.
   Run: cd tests && npm install && npx playwright install chromium && npm test */
import {createRequire} from 'node:module';import fs from 'node:fs';import http from 'node:http';import path from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright'),HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.join(HERE,'..');
const KEYS={load:4,coolant:5,stft:6,ltft:7,map:11,rpm:12,speed:13,timing:14,intake:15,throttle:17,volt:'volt'};
const load=n=>{const[h,...L]=fs.readFileSync(path.join(HERE,'logs',n+'.csv'),'utf8').trim().split('\n').map(l=>l.split(','));
 return L.map(v=>{const r={t:Math.round(+v[0]*1000)};h.slice(1).forEach((k,i)=>{if(v[i+1]!=='')r[KEYS[k]]=+v[i+1]});return r})};
/* The app keeps its code in one block, out of reach of the tests; here that block is opened. Nothing else is changed. */
const open=s=>{const a=s.replace('<script>\n{\nlet LANG','<script>\n\nlet LANG'),b=a.replace(/\n}\n<\/script>\n<script>\/\* Start-up guard/,'\n\n</script>\n<script>/* Start-up guard');if(a===s||a===b)throw new Error('index.html is laid out differently; update open() in run.mjs');return b};
const srv=http.createServer((q,r)=>{const f=q.url.split('?')[0].slice(1)||'index.html';try{const b=fs.readFileSync(path.join(ROOT,f));r.setHeader('content-type',f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'application/octet-stream');r.end(f==='index.html'?open(b.toString()):b)}catch{r.statusCode=404;r.end()}});
await new Promise(r=>srv.listen(0,r));const URL_=`http://localhost:${srv.address().port}/index.html`;
const browser=await chromium.launch();let fails=0,done=0;
const page=async(ctx,T0)=>{const c=ctx||await browser.newContext({serviceWorkers:'block'}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 if(T0)await p.addInitScript(t=>{window.__T0=t},T0);await p.addInitScript({path:path.join(HERE,'clock.js')});await p.goto(URL_);return p};
/* Plays rows as if they were the car, from connecting to the end of the log. Returns every event with its time in the log. */
const drive=async(p,rows,o={})=>p.evaluate(async([rows,o])=>{const HOLD=30000;await __run(1000);replayLog({id:Date.now(),rows});DEMOS.replay.replay.skip=-HOLD;
  const t0=Date.now();$('#btnConn').click();if(!await __run(HOLD,()=>S.conn&&!busyNow))throw new Error('did not connect: '+$('#stat').textContent);
  rec=true;recRows=[];if(!liveOn)startLive();const end=rows[rows.length-1].t+HOLD+4500;await __run((o.stopAt??end)-(Date.now()-t0),()=>!liveOn);const was=liveOn;if(liveOn&&!o.keep){liveOn=false;await __run(5000)}await __real(100);
  const cars=recRows.filter(carRow),dt=cars.slice(1).map((r,i)=>r.t-cars[i].t).sort((a,b)=>a-b);
  return{ended:!was,ev:recRows.filter(r=>r.event).map(r=>({s:Math.round((r.t-t0-HOLD)/100)/10,e:r.event})),n:cars.length,med:dt[dt.length>>1],baro:S.baro,sum:csvSummary(recRows),th:thermoCheck(recRows),csv:csv(recRows,{meta:logMeta()})}},[rows,o]);
const has=(r,re)=>r.ev.filter(x=>re.test(x.e));
const test=async(name,f)=>{const t=Date.now(),out=[];try{await f((ok,what)=>{if(!ok)out.push(what)})}catch(e){out.push('stopped: '+e.message)}done++;if(out.length)fails++;console.log((out.length?'FAIL ':'ok   ')+name+' ('+((Date.now()-t)/1000).toFixed(1)+' s)'+out.map(x=>'\n       '+x).join(''))};
const show=r=>'\n         events: '+r.ev.filter(x=>!/^Timing swing/.test(x.e)).map(x=>x.s+' s '+x.e.slice(0,120)).join('\n                 ');
/* An accelerator pedal for a car that has none in its log: foot follows the throttle, or moves on its own from a to b seconds. */
const pedal=(rows,a,b)=>rows.map(r=>r[17]==null?r:{...r,73:a!=null&&r.t>=a*1000&&r.t<=b*1000?30+25*Math.sin(r.t/700):Math.max(15,r[17]+3)});

const jobs=[
 ['limp-home drive: one limp-home, with the stall and restart after it',async ok=>{const p=await page(),r=await drive(p,load('limp')),l=has(r,/Limp-home started/);
  ok(l.length===1,'expected 1 limp-home, got '+l.length+show(r));ok(l[0]&&Math.abs(l[0].s-355)<8,'limp-home not near 355 s'+show(r));ok(has(r,/Limp-home ended/).length===1,'no end'+show(r));
  ok(has(r,/Fuel limiting active/).length===1,'fuel limiting not seen'+show(r));ok(has(r,/Risk of limp mode/).some(x=>x.s<355),'no warning before it'+show(r));ok(has(r,/Engine restarted/).length>=1,'restart not seen'+show(r));
  ok(r.med<=260,'rows every '+r.med+' ms');ok(r.th?.v==='ok','thermostat: '+JSON.stringify(r.th));ok(!p.errs.length,p.errs.join())}],
 ['drive that once gave a false limp-home: none',async ok=>{const p=await page(),r=await drive(p,load('no-limp'));
  ok(!has(r,/Limp-home/).length,'false limp-home'+show(r));ok(has(r,/Engine switched off/).length===1,'key-off not seen'+show(r));ok(!has(r,/[Pp]ossible stall/).length,'false stall'+show(r));ok(r.ended,'log did not end');
  const sw=has(r,/Timing swing/).length;ok(sw>=105&&sw<=150,'timing swings '+sw+', the car logged 128');ok(r.th?.v==='ok','thermostat: '+JSON.stringify(r.th));ok(!p.errs.length,p.errs.join())}],
 ['key-off: logged as switched off, not as a stall',async ok=>{const p=await page(),r=await drive(p,load('key-off'));
  ok(has(r,/Engine switched off/).length===1,'key-off not seen'+show(r));ok(!has(r,/[Pp]ossible stall/).length,'false stall'+show(r));ok(r.ended,'log did not end')}],
 ['engine switched off, then silence: the log ends there',async ok=>{const p=await page(),r=await drive(p,load('engine-off-gap'));
  ok(r.ended&&has(r,/[Ee]ngine (switched )?off/).length===1,'engine off not seen'+show(r))}],
 ['ignition on, engine off: outside air pressure comes from the manifold sensor',async ok=>{const L=load('no-limp').filter(r=>r.t<60000),off=[];for(let t=0;t<20000;t+=300)off.push({...L[0],t,11:97,12:0});const p=await page(),r=await drive(p,[...off,...L.map(x=>({...x,t:x.t+20000}))],{stopAt:80000});
  ok(r.baro===97&&/vacuum measured against 97 kPa \(outside air, read by the manifold sensor/.test(r.csv),'outside air pressure '+r.baro)}],
 /* The simulated car holds its last reading for 3 s, so 14 s cut out of the log is 11 s without an answer. */
 ['silence in the middle of a drive: logged as a gap with a cause',async ok=>{const L=load('no-limp').filter(r=>r.t<400000&&!(r.t>200000&&r.t<214000)),p=await page(),r=await drive(p,L,{stopAt:425000}),g=has(r,/No data for/);
  ok(g.length===1&&/No data for 1[01] s \(adapter answering, but no readings from the car: NO DATA\)/.test(g[0].e),'gap'+show(r));ok(!has(r,/switched off|stall/).length,'taken for a stop'+show(r));ok(/no data 0 min 1[0-2] s/.test(r.sum),r.sum)}],
 ['limp-home with a pedal reading: pedal moves, throttle does not',async ok=>{const L=load('limp').filter(r=>r.t<420000),p=await page(),r=await drive(p,pedal(L,350,415),{stopAt:445000}),l=has(r,/Limp-home started/);
  ok(l.length===1&&/pedal moved between/.test(l[0].e),'limp-home'+show(r));ok(/accelerator pedal position reported/.test(r.csv),'pedal not noted')}],
 ['pedal and throttle still, engine speed changing: no limp-home',async ok=>{const L=load('limp').filter(r=>r.t<405000),p=await page(),r=await drive(p,pedal(L),{stopAt:430000});ok(!has(r,/Limp-home started/).length,'false limp-home'+show(r))}],
 ['app closed while logging: the same log goes on',async ok=>{const L=load('no-limp'),ctx=await browser.newContext({serviceWorkers:'block'}),T=1766000000000;let p=await page(ctx,T);await drive(p,L,{stopAt:120000,keep:true});await p.close({runBeforeUnload:true});
  p=await page(ctx,T+240000);const r=await p.evaluate(async rows=>{await __real(300);await __run(1500);const cut=!!slogCut;replayLog({id:Date.now(),rows});DEMOS.replay.replay.skip=60000;$('#btnConn').click();await __run(30000,()=>liveOn);const on=liveOn;await __run(30000);await __real(100);await slogFlush();const all=await slogTx('readonly',s=>s.getAll());
   return{cut,on,n:all.length,ev:all.flatMap(l=>l.rows).filter(r=>r.event).map(r=>r.event)}},L);
  ok(r.cut,'cut log not found');ok(r.on,'live data did not start again by itself');ok(r.n===1,r.n+' logs instead of 1');ok(r.ev.filter(e=>/Logging started/.test(e)).length===1&&r.ev.some(e=>/Logging continues/.test(e))&&r.ev.some(e=>/No data for \d+ s \(.*the app was closed/.test(e)),r.ev.filter(e=>!/^Timing/.test(e)).join(' | '))}],
 /* Made-up stalls: 60 s at 60 km/h, then the engine dies in four different ways while the car rolls on. */
 ['stall while driving: saved with the likely cause, and the pattern counted',async ok=>{const mk=f=>{const R=[];for(let t=0;t<80000;t+=250){const d=t-60000,on=d<0;R.push({t,4:30,5:91,6:1,7:2,11:on?45:99,12:on?2400:0,13:on?60:Math.max(0,60-d/500),14:20,15:30,17:20,volt:on?14.2:12.3,...f(t,d,on)})}return R};
  const cases={signal:()=>({}),lean:(t,d,on)=>on&&d>-6000?{6:1+(d+6000)/300,12:2400+(d>-3000?-(d+3000)/2.5:0)}:{},volt:(t,d,on)=>on&&d>-6000?{volt:11.6}:{},sag:(t,d,on)=>on&&d>-3000?{12:2400-(d+3000)/1.6}:{}};
  const p=await page();for(const[c,f]of Object.entries(cases)){const r=await drive(p,mk(f),{stopAt:30000+78000}),q=await p.evaluate(()=>({c:stallRecs[0]?.c,ect:stallRecs[0]?.ect,n:stallRecs.length,span:stallRecs[0]?.rows?(stallRecs[0].rows.at(-1).t-stallRecs[0].rows[0].t)/1000:0,toast:!$('#stallToast').hidden}));
   ok(has(r,/stopped while moving/).length===1,c+': stall not seen'+show(r));ok(q.c===c,c+': taken for '+q.c);ok(r.ev.map(x=>x.e).join().match(/possible stall/gi).length===1,c+': stall counted more than once'+show(r));if(c==='signal')ok(!has(r,/Limp-home/).length,'a stall taken for limp-home'+show(r));ok(q.ect===91&&q.span>=60&&q.span<=71&&q.toast,c+': '+JSON.stringify(q));await p.evaluate(async()=>{$('#stX').click();$('#btnConn').click();await __run(3000)})}
  const s=await p.evaluate(()=>[stallRecs.length,stallRecs.filter(x=>x.rows).length,stallPattern(stallRecs)[0]]);ok(s[0]===4&&s[1]===3&&/^4 stalls, all with the coolant at 91/.test(s[2]),'pattern '+s);ok(!p.errs.length,p.errs.join())}],
 ['normal key-off: no stall saved',async ok=>{const p=await page();await drive(p,load('key-off'));const n=await p.evaluate(()=>stallRecs.length);ok(n===0,n+' stalls saved')}],
 ['small checks',async ok=>{const p=await page(),r=await p.evaluate(async()=>{const o={};await __run(500);
   /* thermostat, on made-up drives: [minutes, km/h, coolant] */
   const mk=S=>{const R=[];let t=0;for(const[m,v,a,b]of S)for(let s=0;s<m*60;s++,t+=1000)R.push({t,12:2000,13:v,5:a+(b-a)*s/(m*60)});return R};
   o.p0128=(r=>{const a=reportChecks(r)[0]?.[1];r[5].event='Codes: P0128 (stored)';return[a,reportChecks(r)[0]?.[1]]})(mk([[6,50,20,88],[5,110,88,90]]));
   o.th=[mk([[6,50,20,88],[5,110,88,90]]),mk([[8,50,20,88],[6,110,88,66]]),mk([[20,60,10,68]]),mk([[4,50,20,55]])].map(x=>thermoCheck(x)?.v);
   const be=(...n)=>n.flatMap(x=>[x>>8,x&255]);o.ipt=decodeIpt(be(520,1304,410,498,0,0,455,502),false);
   S.supported=new Set([1,4,5,6,7,11,12,13,14,15,17,33]);elm.proto=7;S.noMulti=false;const ps=[5,13,12,11,4,33,6,7,17,15,14];o.plan=[0,1,2,3].map(i=>livePlan(ps,i));elm.proto=4;o.kl=[0,1,2,3].map(i=>livePlan(ps,i));elm.proto=7;
   S.vin='YV1MS999999123456';o.vin=hideVin('VIN YV1MS999999123456');o.log=hideVinLog(['[1s] > 0902','[1s] 18 DA F1 10 10 14 49 02 01 59 56 31','[1s] > 010C','[1s] 18 DA F1 10 04 41 0C 1A F8']);
   S.supported=new Set([5]);const real=elm.send,bad=new Set(['ATCRA','ATFCSM0','ATPPS']);let n=0;elm.send=async c=>{n++;return bad.has(c)?'?':'OK'};S.conn=true;S.name='OBDII';S.elmVer='ELM327 v1.5';await adpCheck();o.adp=S.adp;o.txt=adpText();const m=n;await adpCheck();o.again=n-m;
   S.name='Good';bad.clear();S.adp=null;await adpCheck();o.good=adpText();elm.send=real;S.conn=false;o.copy=['ELM327 v1.4b','ELM327 v2.3','ELM327 v1.5','ELM327 v2.5'].map(adpCopy);return o});
  ok(r.p0128.join()==='ok,warn','thermostat with P0128 stored '+r.p0128);  ok(r.th.join()==='ok,bad,bad,','thermostat '+r.th);ok(r.ipt.cond===520&&r.ipt.ign===1304&&r.ipt.list.length===2&&r.ipt.list[0].done===410,'counters '+JSON.stringify(r.ipt));
  ok(r.plan[0].length===11&&r.plan[1].length===6&&r.plan[3].length===11&&[12,13,17,14,11,6].every(k=>r.plan[1].includes(k)),'plan '+JSON.stringify(r.plan));
  ok(r.kl.every(x=>x[0]===12&&x[1]===13&&x.length<=5)&&new Set(r.kl.flat()).size===11,'K-line plan '+JSON.stringify(r.kl));ok(r.vin==='VIN YV1MS999999******',r.vin);ok(/hidden/.test(r.log[1])&&/1A F8/.test(r.log[3]),r.log.join());
  ok(r.adp.need.join()==='ATFCSM0,ATCRA'&&r.txt[0]==='warn'&&r.again===0,'adapter '+JSON.stringify([r.adp,r.txt,r.again]));ok(r.good[0]===''&&/copy/.test(r.good[1]),r.good[1]);ok(r.copy.join()==='false,false,true,true','copy '+r.copy);ok(!p.errs.length,p.errs.join())}],
 ['verdict, trends, VIN and reminders',async ok=>{const p=await page(),L={a:load('no-limp'),b:load('limp'),c:load('key-off')},r=await p.evaluate(async L=>{const o={};await __run(500);
   const log=(rows,id,app='1.7.0')=>({id,t1:id+rows.at(-1).t,n:rows.length,rows:[...rows.map(r=>({...r,t:r.t+id})),{t:id+rows.at(-1).t,event:'Logging stopped: ignition off'}],meta:{src:'car',app,adapter:'X',vin:'YV1MS214262123456'}});
   const D=864e5,t=Date.now()-9*D,steady=f=>Array.from({length:400},(_,i)=>({t:i*250,5:88,12:760,13:0,14:12,17:11.8,6:1,7:2,11:32,volt:14.2,...f(i)}));
   o.v=[L.a,L.c,steady(()=>({})),steady(()=>({12:1700,14:-10})),steady(()=>({12:1700,14:9})),steady(()=>({6:9,7:8})),steady(()=>({volt:12.3})),steady(i=>({5:i>300?115:90}))].map((x,i)=>vSay(driveVerdict(log(x,t+i))));
   MAINT=[{t:1,d:dtStr(t+2*D).slice(0,10),km:1000,what:'PCV valve',vin:''}];trendSync([log(steady(()=>({12:1700,14:-10,11:50})),t),log(steady(()=>({12:1710,14:-10,11:50})),t+D,'1.4.0'),log(steady(()=>({})),t+4*D)]);show('graph');openSecOf($('#trBox'));trendRender();
   o.tr=[$('#trBox').querySelectorAll('circle').length,$('#trBox .note')?.textContent,TREND.map(p=>p.leak)];
   o.vin=['YV1MS214262123456','WVWZZZ1KZBW123456','1FAFP404X1F123456',''].map(v=>vinInfo(v));
   const day=n=>dtStr(Date.now()+n*D).slice(0,10);MAINT=[{t:2,d:day(-355),km:100000,what:'Olieskift og filter',vin:''},{t:3,d:day(-5),km:116000,what:'Bremser',vin:''},{t:4,d:day(-2),km:null,what:'Gearkasseolie',vin:''}];CFG.insp={_:day(23)};renderRem();o.rem=[...document.querySelectorAll('#homeRem .note')].map(x=>x.textContent);CFG.insp={_:day(200)};MAINT=[];renderRem();o.none=$('#homeRem').hidden;return o},L);
  ok(/^Idle 1,7\d\d rpm with the timing pinned at −10°: consistent with an air leak/.test(r.v[0]),'real drive: '+r.v[0]);ok(/consistent with an air leak/.test(r.v[1]),r.v[1]);ok(/^Nothing stood out on this drive. Warm idle 760/.test(r.v[2]),r.v[2]);ok(/pinned at −10°/.test(r.v[3]),r.v[3]);ok(/high for a warm engine/.test(r.v[4])&&!/leak/.test(r.v[4]),r.v[4]);ok(/\+17 %: the engine runs lean/.test(r.v[5]),r.v[5]);ok(/Only 12\.3 V/.test(r.v[6]),r.v[6]);ok(/too hot/.test(r.v[7]),r.v[7]);
  ok(/idle 1705 → 760 rpm, manifold pressure 50 → 32 kPa/.test(r.tr[1]),'trend '+JSON.stringify(r.tr));
  ok(r.vin[0].eng==='1.8 L (B4184S11)'&&r.vin[0].plant==='Ghent, Belgium'&&/Saloon/.test(r.vin[0].body)&&/Wolfsburg/.test(r.vin[1].plant)&&!Object.keys(r.vin[2]).length,'VIN '+JSON.stringify(r.vin));
  ok(r.rem.length===2&&/overdue by 1,000 km/.test(r.rem[0])&&/Inspection in 23 days/.test(r.rem[1])&&r.none,'reminders '+JSON.stringify(r.rem));ok(!p.errs.length,p.errs.join())}],
 ['code guide: air leak, throttle, limp-home, no pedal, cold, lean',async ok=>{const p=await page(),r=await p.evaluate(async()=>{const o={};await __run(500);replayLog({id:Date.now(),rows:Array.from({length:4000},(_,i)=>({t:i*250,5:88,12:1700,13:0,14:-10,17:11.8,6:1,7:-8,11:50,4:7}))});$('#btnConn').click();await __run(40000,()=>S.conn&&!busyNow);if(liveOn){liveOn=false;await __run(4000)}
   let F=null,t0=0;S.supported=new Set([4,5,6,7,11,12,13,14,17,73,76]);readMany=async P=>{await sleep(150);const t=(Date.now()-t0)/1000,r=F(t),x={};for(const p of P)if(r[p]!=null&&ENC[p])x[p]=ENC[p](r[p]);return x};
   const go=async(k,codes,f)=>{S.codes={stored:codes.map(code=>({code,ecu:'7E8'})),pending:[],perm:[]};cgCards();F=f;t0=Date.now();const d=cgRun(k);await __run(60000,()=>!CG.run);await d;return CG.res[k].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')};
   const w=(t,a)=>t>15?Math.max(0,Math.sin(t))*a:0,B=t=>({5:88,12:1690+w(t,900),13:0,14:-10,17:11.8+w(t,12),73:15+w(t,20),76:w(t,12),6:1,7:-8,11:50});
   o.leak=await go('thr',['P2110'],B);o.noPedal=await go('thr',['P2110'],t=>({...B(t),73:null,76:null}));o.stuck=await go('thr',['P0507'],t=>({...B(t),14:8,17:12}));o.parked=await go('thr',['P2110'],t=>({...B(t),17:17.3}));
   o.fine=await go('thr',['P0507'],t=>({...B(t),12:760+w(t,1500),14:12}));o.cold=await go('thr',['P2110'],t=>({...B(t),5:30}));
   o.lean=await go('lean',['P0171'],t=>({5:88,12:t>15?2500:800,13:0,14:10,17:12,6:t>15?1:8,7:t>15?2:10}));o.pump=await go('lean',['P0171'],t=>({5:88,12:t>15?2500:800,13:0,14:10,17:12,6:8,7:10}));o.free=!busyNow;return o});
  for(const[k,re]of[['leak',/^ ?Likely air leak/],['noPedal',/^ ?Likely air leak.*does not report the pedal/],['stuck',/^ ?Likely throttle body/],['parked',/^ ?The throttle is parked in limp-home/],['fine',/^ ?Nothing wrong/],['cold',/not warm yet/],['lean',/^ ?Likely air leak/],['pump',/^ ?Likely fuel supply/]])ok(re.test(r[k]),k+': '+r[k]);ok(r.free,'buttons still locked');ok(!p.errs.length,p.errs.join())}],
 ['fuel calibration, backup and restore',async ok=>{const T=Date.now()-1000,p=await page(null,T),r=await p.evaluate(async()=>{const o={};await __run(500);S.vin='YV1MS214262123456';S.conn=true;S.name='X';S.supported=new Set([11,12,15]);Object.assign(cur,{11:50,12:2000,13:100,15:20});o.d=dispL();o.a0=airflow();
   const tank=(h,lph)=>{for(let i=0;i<h*3600;i++){cur.fuel=lph*fuelK();tankTick(1)}},fill=(l,km)=>{$('#fillL').value=l;$('#fillKm').value=km;$('#fillForm').onsubmit({preventDefault(){}});return $('#fillMsg').textContent};
   tank(4,8);o.m1=fill('38,4','400');o.k1=fuelK();o.a1=airflow();tank(4,8);fill('38.4','400');o.k2=fuelK();tank(1,8);o.m3=fill('38','400');tank(4,8);o.m4=fill('90','400');o.k4=fuelK();
   /* backup, wipe, restore into the same app */
   MAINT=[{t:5,d:'2026-01-02',km:1,what:'Oil',vin:''}];store.set('maint',MAINT);const id=1766000000000;await slogTx('readwrite',s=>s.put({id,t1:id+9000,n:10,rows:Array.from({length:10},(_,i)=>({t:id+i*1000,12:800})),meta:{app:'1.7.0'}}));
   store.set('cfg',CFG);let file='';saveIntercept=(n,t)=>{file=t};await $('#bkSave').onclick();const b=JSON.parse(file);b.data.maint.push({t:'"><img src=x onerror=alert(1)>',d:'x',what:'bad'},{t:6,d:'2026-01-03',what:'Good'});b.data.cfg.cur='<img src=x>';b.data.cfg.units='imperial';b.data.evil=1;b.data.stallrec=[{t:7,spd:50,ect:91,rpm:2400,c:'signal',car:'',demo:false,rows:[{t:7,12:0}]},{t:8,spd:'<b>',c:'lean'},{t:9,spd:1,c:'<b>',car:''}];b.logs.push({id:'<b>',rows:[]},{id:id+1,rows:[{t:1,x:'<b>'},{t:2,12:'<b>',event:'ok'}]});
   S.conn=false;S.vin='';o.keys=Object.keys(b.data);await slogTx('readwrite',s=>s.clear());localStorage.removeItem('obd.maint');ask=async()=>true;setTimeout=()=>0;
   await $('#bkIn').onchange({target:{files:[new File([JSON.stringify(b)],'b.json')],value:''}});o.msg=$('#bkMsg').textContent;o.maint=store.get('maint',[]);o.cfg=store.get('cfg',{});o.stall=store.get('stallrec',[]);o.evil=localStorage.getItem('obd.evil');o.logs=await slogTx('readonly',s=>s.getAll());
   await $('#bkIn').onchange({target:{files:[new File(['{}'],'b.json')],value:''}});o.bad=$('#bkMsg').textContent;return o});
  ok(r.d===1.8,'engine size '+r.d);ok(/calibrated/.test(r.m1)&&Math.abs(r.k1-1.2)<.01&&Math.abs(r.k2-1.2)<.01&&Math.abs(r.a1/r.a0-1.2)<.01,'calibration '+JSON.stringify([r.m1,r.k1,r.k2]));ok(/only 25 %/.test(r.m3)&&/do not fit/.test(r.m4)&&Math.abs(r.k4-1.2)<.01,r.m3+' / '+r.m4+' '+r.k4);
  ok(/Restored/.test(r.msg),r.msg);ok(r.maint.length===2&&r.maint.every(m=>Number.isFinite(m.t)),'maintenance '+JSON.stringify(r.maint));ok(r.cfg.units==='imperial'&&!/</.test(r.cfg.cur||''),'settings '+JSON.stringify(r.cfg));ok(r.stall.map(x=>x.t+x.c).join()==='9none,7signal'&&r.stall[1].rows.length===1,'stalls '+JSON.stringify(r.stall));ok(r.evil===null,'unknown key restored');
  ok(r.logs.length===2&&r.logs[0].rows.length===10&&!JSON.stringify(r.logs).includes('<b>'),'logs '+JSON.stringify(r.logs).slice(0,300));ok(/not a SuraObd2 backup/.test(r.bad),r.bad);ok(!p.errs.length,p.errs.join())}],
 ['version on the home screen, with the update time on the web app only',async ok=>{const p=await page(),txt=()=>p.locator('#homeVer').innerText().then(t=>t.replace(/[\u2066\u2069]/g,'')),v=await p.evaluate(()=>APP_VERSION);
  ok(await txt()==='Version '+v,'without a date: '+await txt());await p.locator('#homeVer').click();ok(await p.locator('#wnCard').isVisible(),"What's new did not open");
  await p.route(URL_,async r=>{const a=await r.fetch();await r.fulfill({response:a,body:(await a.text()).replace('name="app-updated" content=""','name="app-updated" content="2026-12-23T07:04:35+01:00"')})});await p.reload();
  const t=await p.evaluate(()=>dtStr(Date.parse('2026-12-23T06:04:35Z')).slice(0,16));ok(await txt()==='Version '+v+' · Updated '+t,'with a date: '+await txt());
  await p.evaluate(()=>setLang('da'));ok(await txt()==='Version '+v+' · Opdateret '+t,'Danish: '+await txt());ok(!p.errs.length,p.errs.join())}],
 ['the 11 languages: every table complete, with the same {fields}, and the new texts on screen',async ok=>{const p=await page(),r=await p.evaluate(()=>{const bad=[],o={};for(const[n,K,T]of[['A',I18N_AK,I18N_A],['P',I18N_PK,I18N_P],['L',I18N_LK,I18N_L],['C',I18N_CK,I18N_C],['N',I18N_NK,I18N_N],['H',I18N_HK,I18N_H],['V',I18N_VK,I18N_V],['Q',I18N_QK,I18N_Q],['main',I18N_K,I18N]])for(const l of LANGS.map(x=>x[0]).filter(x=>x!=='en')){if(T[l]?.length!==K.length){bad.push(n+' '+l+' '+T[l]?.length+'/'+K.length);continue}
   const f=s=>(s.match(/\{\w\}/g)||[]).sort().join();K.forEach((k,i)=>{if(!T[l][i]||f(k)!==f(T[l][i]))bad.push(n+' '+l+' '+k)})}
   const F={f:[['Limp-home {n} time(s).',{n:1}],['Only {v} V with the engine running: check the charging. See Battery and charging.',{v:'12.3'}]]};for(const l of['da','de','ar']){setLang(l);o[l]=vSay(F)+' '+trf('{n} day(s)',{n:2})}setLang('en');return{bad,o}});
  ok(!r.bad.length,r.bad.slice(0,8).join('; '));ok(r.o.da==='Nødløb 1 gang. Kun 12.3 V med motoren i gang: tjek opladningen. Se Batteri og opladning. 2 dage','Danish: '+r.o.da);ok(/ 2 Tagen$/.test(r.o.de)&&/فولت/.test(r.o.ar),JSON.stringify(r.o));ok(!p.errs.length,p.errs.join())}]];
const only=process.argv[2];await Promise.all(jobs.filter(j=>!only||j[0].includes(only)).map(j=>test(...j)));
await browser.close();srv.close();console.log(fails?fails+' of '+done+' failed':'All '+done+' passed');process.exit(fails?1:0);
