// 离线可用：页面和数据先用存好的，同时在后台更新
const C = 'sky-v10', CORE = ['./', 'style.css', 'js/main.js', 'js/core.js', 'js/sky.js', 'js/gl.js', 'js/live.js', 'js/plus.js', 'js/hips.js', 'js/icons.js', 'js/lab.js', 'js/tonight.js', 'js/atlas.js', 'js/space.js', 'js/events.js', 'js/log.js', 'data/lore.js', 'data/stars.json', 'data/constellations.json', 'data/xingguan.json', 'data/messier.json', 'data/near.json', 'data/ngc.json', 'data/exo.json', 'data/vars.json', 'data/doubles.json', 'data/sprites.json', 'data/orbits.json', 'data/decl.json', 'data/deep.json', 'img/mw.jpg', 'img/mw4.jpg', 'img/art.jpg', 'img/dark.jpg', 'img/dso.jpg', 'img/planets.jpg', 'vendor/astronomy.browser.min.js', 'vendor/satellite.min.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^sky-v/.test(n) && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return; const own = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (!own && !font) return; // 天气、极光、卫星、地址直接走网络
  if (own && (r.mode === 'navigate' || /\.(js|css)$/.test(u.pathname))) { // 代码优先用新的，断网才用旧的，避免新旧混用
    const net = fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(r.mode === 'navigate' ? './' : u.pathname, y)); } return x; });
    e.respondWith(net.catch(() => caches.match(r.mode === 'navigate' ? './' : u.pathname, { ignoreSearch: true }).then(m => m || Response.error()))); return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => { if (x.ok || x.type === 'opaque') { const y = x.clone(); caches.open(C).then(c => c.put(r, y)); } return x; })));
});
