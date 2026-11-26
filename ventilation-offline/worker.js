const cacheName = 'ventilation-offline-v1';
const app = new URL('./index.html',self.location).href;
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache = await caches.open(cacheName);
    const response = await fetch(app,{cache:'reload',redirect:'error'});
    if (!response.ok || !(await response.clone().text()).includes('ventilation-worksheet')) {
      throw new Error('Measurement page unavailable');
    }
    await cache.put(app,response);
    await cache.addAll(['./manifest.webmanifest','./icon.png']);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  if (url.origin!==self.location.origin || url.pathname!==new URL(app).pathname) return;
  event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(app)) || fetch(event.request)));
});
