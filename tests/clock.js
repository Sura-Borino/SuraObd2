/* A clock the tests drive themselves, so a 20 minute drive replays in seconds and gives the same result every time.
   Loaded before the app. window.__run(ms, stop) runs every timer that falls due in the next ms, or until stop() is true. */
(()=>{const T0=window.__T0||1766000000000,Real=Date,chan=new MessageChannel(),waiting=[];let now=T0,seq=0;const q=new Map();
 chan.port1.onmessage=()=>waiting.shift()();const tick=()=>new Promise(r=>{waiting.push(r);chan.port2.postMessage(0)});
 window.Date=class extends Real{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}};
 performance.now=()=>now-T0;
 const add=(f,ms,a,every)=>{const id=++seq;q.set(id,{at:now+Math.max(1,+ms||0),id,f:()=>f(...a),every:every?Math.max(1,+ms||0):0});return id};
 window.setTimeout=(f,ms,...a)=>add(f,ms,a);window.setInterval=(f,ms,...a)=>add(f,ms,a,true);
 window.clearTimeout=window.clearInterval=id=>{q.delete(id)};window.requestAnimationFrame=f=>add(()=>f(now-T0),100,[]);window.cancelAnimationFrame=id=>{q.delete(id)};
 let s=12345;Math.random=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
 window.__run=async(ms,stop)=>{const end=now+ms;for(;;){await tick();if(stop&&stop())return true;let n=null;for(const e of q.values())if(!n||e.at<n.at||e.at===n.at&&e.id<n.id)n=e;
  if(!n||n.at>end){now=end;return false}now=Math.max(now,n.at);if(n.every)n.at=now+n.every;else q.delete(n.id);n.f()}};
 window.__real=ms=>{const t=Real.now();return(async()=>{while(Real.now()-t<ms)await tick()})()}})();
