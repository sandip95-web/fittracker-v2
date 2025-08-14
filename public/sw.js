// FitTrack PWA Service Worker
const VERSION='v1.0.2';
const SHELL_CACHE=`fittrack-shell-${VERSION}`;
const RUNTIME_CACHE=`fittrack-runtime-${VERSION}`;
const GIF_CACHE=`fittrack-gif-${VERSION}`;
const MAX_GIFS=80;
const APP_SHELL=['/','/manifest.webmanifest','/logo.png','/icons/icon-192.png','/icons/icon-512.png','/icons/apple-touch-icon.png'];

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(SHELL_CACHE).then(c=>c.addAll(APP_SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.map(n=>{
      if ((n.startsWith('fittrack-shell-')||n.startsWith('fittrack-runtime-')||n.startsWith('fittrack-gif-'))
          && ![SHELL_CACHE,RUNTIME_CACHE,GIF_CACHE].includes(n)) return caches.delete(n);
    }));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);

  if(req.mode==='navigate'){
    event.respondWith((async()=>{
      try{
        const net=await fetch(req);
        const cache=await caches.open(SHELL_CACHE);
        cache.put('/', net.clone()).catch(()=>{});
        return net;
      }catch(e){
        const cache=await caches.open(SHELL_CACHE);
        const cached=await cache.match('/') || await caches.match('/');
        if(cached) return cached;
        return new Response('<h1>Offline</h1><p>Open once online.</p>',{headers:{'Content-Type':'text/html'}});
      }
    })());
    return;
  }

  if (url.pathname.endsWith('.gif') || req.destination==='image'){
    event.respondWith((async()=>{
      const cache=await caches.open(GIF_CACHE);
      const cached=await cache.match(req);
      if(cached) return cached;
      try{
        const net=await fetch(req,{cache:'no-store'});
        if(net && net.ok){
          await cache.put(req, net.clone());
          const keys=await cache.keys();
          if(keys.length>MAX_GIFS) await cache.delete(keys[0]);
        }
        return net;
      }catch(e){
        return cached || Response.error();
      }
    })());
    return;
  }

  if (url.pathname.endsWith('.js') || url.pathname.endsWith('.css') || req.destination==='font'){
    event.respondWith((async()=>{
      const cache=await caches.open(RUNTIME_CACHE);
      const cached=await cache.match(req);
      const fetchP=fetch(req).then(net=>{ if(net&&net.ok) cache.put(req, net.clone()).catch(()=>{}); return net; }).catch(()=>cached);
      return cached || fetchP;
    })());
    return;
  }
});
self.addEventListener('message',e=>{ if(e.data&&e.data.type==='SKIP_WAITING') self.skipWaiting(); });
