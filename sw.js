// Opens from the saved copy when there is no internet or the connection is dead.
// Online: gets the newest version, but never waits more than 3 seconds for it.
const C="bpsc-prep-v12";
const SHELL=["./", "./index.html", "./manifest.json", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./hardening.js"];
const SKIP=[];
const WAIT=3000;
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin||SKIP.some(s=>url.pathname.endsWith(s)))return;
  const nav=req.mode==='navigate';
  const net=fetch(req,{cache:'no-store'}).then(r=>{
    if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(nav?'./index.html':req,cp));}
    return r;
  });
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match(nav?'./index.html':req,{ignoreSearch:true}).then(hit=>{
    if(!hit)return net.catch(()=>Response.error());
    const timer=new Promise(res=>setTimeout(()=>res(hit),WAIT));
    return Promise.race([net.then(r=>r&&r.ok?r:hit,()=>hit),timer]);
  }));
});
