// Lyra service worker: makes the app installable and lets the pages open offline.
// Pages come from the network when it answers within a moment (so a new version shows up right away),
// and from the cache when offline or the network is slow. Data never goes through here.
const CACHE = 'lyra-v16';
const SHELL = ['./', './journal/', './manifest.webmanifest', './icon.svg', './icons/icon-192.png', './icons/icon-512.png', './vendor/supabase.js'].concat(
  ['./css/app.css', './css/ux.css', './journal/css/app.css', './journal/css/ux.css', './journal/js/accounts.js', './journal/js/boot.js', './journal/js/changes.js', './journal/js/core.js', './journal/js/data.js', './journal/js/editor.js', './journal/js/export.js', './journal/js/review.js', './journal/js/settings.js', './journal/js/tools.js', './journal/js/ux.js', './journal/js/views.js', './js/accounts.js', './js/boot.js', './js/changes.js', './js/core.js', './js/hubdata.js', './js/menu.js', './js/school.js', './js/sites.js', './js/ui.js', './js/ux.js', './js/widgets.js']);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const same = u.origin === self.location.origin;
  const cdn = /(^|\.)(jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  if (!same && !cdn) return; // Supabase, weather etc. go straight to the network
  // only Lyra's own pages: other sites on this address (like /christmas-nordic/) are left to themselves
  const base = new URL('./', self.location).pathname;
  if (same && !(u.pathname === base || u.pathname.startsWith(base + 'journal') || u.pathname.startsWith(base + 'icons/') || u.pathname.startsWith(base + 'vendor/') || u.pathname.startsWith(base + 'css/') || u.pathname.startsWith(base + 'js/') || /^(index\.html|manifest\.webmanifest|icon\.svg|sw\.js)$/.test(u.pathname.slice(base.length)))) return;
  if (same) {
    const net = fetch(r.url, {cache: 'no-store', credentials: 'same-origin'}).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(u.origin + u.pathname, copy)); }
      return res;
    });
    const slow = new Promise(ok => setTimeout(ok, 2500)).then(() => caches.match(r, {ignoreSearch: true}));
    e.respondWith(Promise.race([net.catch(() => null), slow]).then(res => res || net.catch(() => null)).then(res => res || caches.match(r, {ignoreSearch: true})).then(res => res || caches.match('./')));
  } else {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    })));
  }
});
