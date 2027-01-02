// Lyra service worker: makes the app installable and lets the pages open offline.
// Scripts and styles carry their version (?v=…), so a saved copy is always the right one and is used at once, without the network.
// The pages themselves come from the network when it answers within about a second, otherwise from the saved copy.
// Data never goes through here.
const CACHE = 'lyra-v71', V = '1798886963', CDN = 'lyra-cdn';
const PAGES = ['./', './journal/', './manifest.webmanifest', './icon.svg', './icons/icon-192.png', './icons/icon-512.png', './vendor/supabase.js'];
const CODE = ['./css/app.css', './css/ux.css', './journal/css/app.css', './journal/css/ux.css', './journal/js/accounts.js', './journal/js/boot.js', './journal/js/changes.js', './journal/js/core.js', './journal/js/data.js', './journal/js/editor.js', './journal/js/export.js', './journal/js/review.js', './journal/js/rich.js', './journal/js/trip.js', './journal/js/versions.js', './journal/js/backups.js', './journal/js/settings.js', './journal/js/tools.js', './journal/js/ux.js', './journal/js/views.js', './js/accounts.js', './js/boot.js', './js/changes.js', './js/cloud.js', './js/core.js', './js/find.js', './js/fold.js', './js/place.js', './js/hubdata.js', './js/menu.js', './js/school.js', './js/sites.js', './js/ui.js', './js/ux.js', './js/widgets.js'];
self.addEventListener('install', e => {
  const L = PAGES.concat(CODE.map(f => f + '?v=' + V)).map(u => new Request(u, {cache: 'no-cache'}));
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(L)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // only Lyra's own old caches: other apps on this address keep things here that are not uploaded yet
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^lyra-v\d+$/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const keep = (name, key, res) => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(name).then(c => c.put(key, copy)).catch(() => {}); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const same = u.origin === self.location.origin;
  const cdn = /(^|\.)(jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  if (!same && !cdn) return; // Supabase, weather etc. go straight to the network
  // only Lyra's own pages: other sites on this address (like /christmas-nordic/) are left to themselves
  const base = new URL('./', self.location).pathname;
  if (same && !(u.pathname === base || u.pathname.startsWith(base + 'journal') || u.pathname.startsWith(base + 'icons/') || u.pathname.startsWith(base + 'vendor/') || u.pathname.startsWith(base + 'css/') || u.pathname.startsWith(base + 'js/') || /^(index\.html|manifest\.webmanifest|icon\.svg|sw\.js)$/.test(u.pathname.slice(base.length)))) return;
  if (!same) { e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => keep(CDN, r, res)))); return; }
  if (u.searchParams.has('v') && /\.(js|css)$/.test(u.pathname)) {
    e.respondWith(caches.match(r.url).then(m => m || fetch(r.url).then(res => keep(CACHE, r.url, res)).catch(() => caches.match(r.url, {ignoreSearch: true})).then(res => res || Response.error())));
    return;
  }
  if (/\/(vendor|icons)\//.test(u.pathname)) { e.respondWith(caches.match(r.url).then(m => m || fetch(r).then(res => keep(CACHE, r.url, res)))); return; }
  const key = u.origin + u.pathname;
  const net = fetch(r.url, {cache: 'no-store', credentials: 'same-origin'}).then(res => keep(CACHE, key, res));
  if (/[?&](v|u|r)=/.test(u.search) && r.mode !== 'navigate') { e.respondWith(net); return; } // update checks need the real answer
  const slow = new Promise(ok => setTimeout(ok, 1200)).then(() => caches.match(key));
  e.respondWith(Promise.race([net.catch(() => null), slow]).then(res => res || net.catch(() => null)).then(res => res || caches.match(key)).then(res => res || Response.error()));
});
