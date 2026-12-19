// Only the public customer shell and product artwork. Never cache orders, codes, chats or staff routes.
const version='jieyin-public-20261219-appearance-2';
const core=['/','/shop.js','/painter.js','/shared.js','/shop.css','/ui.css'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version);
 await c.addAll(core);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('jieyin-public-')&&k!==version)await caches.delete(k);
 await self.clients.claim();
 const c=await caches.open(version);
 const images=['/assets/tote.svg','/assets/bottle.svg','/assets/shape.svg'];
 for(let i=0;i<images.length;i+=5)await Promise.allSettled(images.slice(i,i+5).map(async path=>{if(!await c.match(path))await c.add(path)}));
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.search||e.request.headers.has('range'))return;
 const asset=u.pathname.startsWith('/assets/');
 if(!asset&&!core.includes(u.pathname))return;
 e.respondWith((async()=>{
 const cache=await caches.open(version);
 const saved=await cache.match(u.pathname);
 if(saved&&asset)return saved;
 try{
 const r=await fetch(e.request);
 if(r.ok&&!r.redirected)await cache.put(u.pathname,r.clone()).catch(()=>{});
 return saved&&r.status>=500?saved:r
 }catch(err){if(saved)return saved;throw err}
 })())
})
