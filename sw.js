/* DESCENT 4.0 — version-consistent offline cache. */
const CACHE='descent-pwa-4.0.3-v1';
const ASSETS=['index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'];
const scope=self.registration.scope;
const absolute=p=>new URL(p,scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 try {
  const responses=await Promise.all(ASSETS.map(async path=>{
   const response=await fetch(absolute(path),{cache:'reload'});
   if(!response.ok)throw Error('Asset unavailable: '+path);
   if(path==='index.html'&&!(await response.clone().text()).includes('<meta name="descent-release" content="4.0.3">'))throw Error('Release mismatch');
   return response;
  }));
  const cache=await caches.open(CACHE);
  for(let i=0;i<ASSETS.length;i++)await cache.put(absolute(ASSETS[i]),responses[i].clone());
  await cache.put(absolute('./'),responses[0].clone());
 }catch(error){await caches.delete(CACHE);throw error;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('descent-pwa-')&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_DESCENT_UPDATE')event.waitUntil(self.skipWaiting());});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(scope))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(req.mode==='navigate')return await cache.match(absolute('index.html'))||fetch(req);
  return await cache.match(req,{ignoreSearch:true})||fetch(req);
 })());
});
