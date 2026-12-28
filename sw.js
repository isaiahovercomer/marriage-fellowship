/* 僅快取同源靜態檔案，絕不快取 API 或個人資料。 */
const CACHE='mf-v0.5.1';
const ASSETS=['./','index.html','privacy.html','style.css?v=0.5.1','core.js?v=0.5.1','config.js?v=0.5.1','app.js?v=0.5.1','manifest.json','img/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mf-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin)return;
 if(req.mode==='navigate'){
  e.respondWith(fetch(req).then(r=>{if(r.ok){const copy=r.clone();return caches.open(CACHE).then(c=>c.put(req,copy)).then(()=>r)}return r}).catch(()=>caches.match(req).then(r=>r||caches.match('index.html'))));return;
 }
 if(!/\.(?:css|js|png|jpe?g|gif|webp|svg|ico|woff2?)$/i.test(u.pathname)||u.pathname.endsWith('/config.js'))return;
 const update=fetch(req).then(r=>{if(r.ok){const copy=r.clone();return caches.open(CACHE).then(c=>c.put(req,copy)).then(()=>r)}return r});
 e.respondWith(caches.match(req).then(cached=>cached||update));
 e.waitUntil(update.catch(()=>{}));
});
