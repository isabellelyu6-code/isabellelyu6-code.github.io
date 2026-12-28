// 离线可用：先走网络，断网时用缓存。只管 /moon/ 自己的文件，不碰同域名下的其他网站。
const CACHE='moon-v3',FILES=['./','./land.js','./stars.js','./vendor/three-0.160.0.min.js','./vendor/astronomy-2.1.19.min.js','./manifest.webmanifest','./icon-180.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('moon-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 e.respondWith(fetch(r).then(s=>{if(s.ok){const c=s.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put(r,c)))}return s}).catch(()=>caches.open(CACHE).then(k=>k.match(r,{ignoreSearch:true})).then(m=>m||Response.error())))});
