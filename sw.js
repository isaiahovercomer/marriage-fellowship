/* 適婚聖徒交通平台：離線快取。版本號和網站一致，改版時一起改。 */
const CACHE='mf-0.3.1';
const ASSETS=['./','index.html','privacy.html','style.css?v=0.3.1','core.js?v=0.3.1','config.js?v=0.3.1','app.js?v=0.3.1','i18n.js?v=0.3.1','manifest.json','img/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// 一律先連網路拿最新的；沒有網路時才用快取
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
