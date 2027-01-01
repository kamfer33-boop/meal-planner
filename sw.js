// Newest version when online, saved version when not.
// Other apps on the same github.io address share this cache storage, so only touch our own caches.
const PREFIX='meal-planner-',CACHE=PREFIX+'v10';
const FILES=['./','./index.html','./recipes.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
const keep=(req,res)=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(CACHE).then(x=>x.put(req,c))}return res};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PREFIX)&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  // Offline, or the site has been taken down (404): the saved copy keeps the installed app working
  if(new URL(e.request.url).origin===location.origin)e.respondWith((async()=>{
    const res=await fetch(e.request).catch(()=>null);if(res&&res.ok)return keep(e.request,res);
    const mine=await caches.open(CACHE);
    return await mine.match(e.request)||(e.request.mode==='navigate'&&await mine.match('./index.html'))||res||Response.error()})());
  else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>keep(e.request,x))))});
