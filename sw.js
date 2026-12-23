/* Keeps a copy of the web app on the device, so it opens without a signal (a car park, a tunnel).
   The page itself comes from the network when there is one, so an update is picked up on the next visit; if the network does
   not answer within 4 s, the saved copy opens instead. Fonts and icons come from the copy and are refreshed in the background.
   Only the app's own files are touched: every other request goes straight to the network and is never stored. */
const CACHE='suraobd2-app-1',PAGE='index.html';
const CORE=[PAGE,'manifest.webmanifest'];
const FILES=['favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png',
 'fonts/barlow-400-latin.woff2','fonts/barlow-400-latin-ext.woff2','fonts/barlow-600-latin.woff2','fonts/barlow-600-latin-ext.woff2',
 'fonts/barlow-700-latin.woff2','fonts/barlow-700-latin-ext.woff2','fonts/oswald-500-latin.woff2','fonts/oswald-500-latin-ext.woff2'];
const BASE=new URL('./',self.location).href,OWN=new Set([...CORE,...FILES].map(f=>BASE+f));

self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(CORE.map(f=>new Request(f,{cache:'reload'})));
 /* A missing font or icon must not stop the app from working offline. */
 await Promise.all(FILES.map(f=>c.add(f).catch(()=>{})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('suraobd2-app-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));

async function refresh(req,key){const r=await fetch(req);if(r.ok&&!r.redirected&&r.type==='basic')await(await caches.open(CACHE)).put(key,r.clone());return r}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const url=q.url.split(/[?#]/)[0];
 if(q.mode==='navigate'&&(url===BASE||url===BASE+PAGE)){const net=refresh(q,PAGE);e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{const saved=()=>caches.match(PAGE);
   try{const r=await Promise.race([net,new Promise(ok=>setTimeout(ok,4000,null))]);if(r&&r.ok)return r;return await saved()||r||await net}
   catch(err){const c=await saved();if(c)return c;throw err}})());return}
 if(!OWN.has(url))return;
 e.respondWith((async()=>{const c=await caches.match(url),net=refresh(q,url);if(!c)return net;e.waitUntil(net.catch(()=>{}));return c})())});
