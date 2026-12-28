// node export/export.mjs : writes models/f16.glb, models/f35.glb and a preview sheet, using three.js and Playwright from the Lemo-Opuscar library
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {fileURLToPath} from 'url';
const D=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),LIB=process.env.LIB||process.env.HOME+'/lemo-opuscar',rq=createRequire(LIB+'/x.js');let pw;try{pw=rq('playwright');}catch{pw=createRequire(import.meta.url)('playwright');}
const rd=f=>fs.readFileSync(D+'/'+f,'utf8'),mid=rd('mid.js'),cut=mid.indexOf('const JF=makeJet(');
// record which triangles belong to which part, so each can be oriented and flattened on its own
const jets=()=>rd('jets.js').replace('const Y=V(0,1,0);',`for(const k of ['loft','fin']){const o=B.prototype[k];B.prototype[k]=function(...a){const s=this.p.length/9;o.apply(this,a);(this.parts||=[]).push({k,a:s,b:this.p.length/9});};}{const o=B.prototype.done;B.prototype.done=function(){return Object.assign(o.call(this),{parts:this.parts});};}\nconst Y=V(0,1,0);`);
const imap='<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>';
const T={'.js':'text/javascript','.html':'text/html','.glb':'model/gltf-binary'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const s=(b,t)=>{r.setHeader('content-type',t);r.end(b);};
 if(u.startsWith('/save/')){const c=[];q.on('data',d=>c.push(d)).on('end',()=>{fs.mkdirSync(D+'/models',{recursive:true});fs.writeFileSync(D+'/models/'+path.basename(u),Buffer.concat(c));r.end();});return;}
 if(u=='/bake.html')return s('<!DOCTYPE html>'+imap+rd('index.html').replace('<!DOCTYPE html>','').replace(/film\.js/g,'bake-all.js'),'text/html');
 if(u.endsWith('bake-all.js'))return s(rd('head.js')+mid.slice(0,cut)+rd('export/bake.js'),'text/javascript');
 if(u=='/view.html')return s(rd('export/view.html'),'text/html');
 if(u.endsWith('/jets.js'))return s(jets(),'text/javascript');
 const f=u.startsWith('/node_modules/')||u.startsWith('/core/')?LIB+u:D+u;fs.readFile(f,(e,b)=>{if(e){r.statusCode=404;return r.end();}s(b,T[path.extname(f)]||'application/octet-stream');});}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));const base='http://127.0.0.1:'+srv.address().port;
const br=await pw.chromium.launch({executablePath:fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const open=async(u,vp)=>{const p=await br.newPage({viewport:vp});p.setDefaultTimeout(400000);p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('PAGE',e.message));await p.goto(base+u);await p.waitForFunction('window.OK',null,{timeout:120000});return p;};
try{if(process.argv[2]!='view')await Promise.all(['F-16','F-35'].map(async n=>{const p=await open('/bake.html',{width:640,height:360});console.log(n,await p.evaluate(n=>EXPORT(n),n));await p.close();}));
 const p=await open('/view.html',{width:1920,height:1620});await p.screenshot({path:D+'/models/preview.png'});}finally{await br.close();srv.close();}
