import { load, S, $, $$, on, connect } from './core.js';
import { init, show } from './sky.js';
import { standalone } from './live.js';
import { tonight } from './tonight.js'; import { atlas, detail } from './atlas.js'; import { space } from './space.js'; import { events } from './events.js'; import { log } from './log.js';
const V = { sky: null, tonight, atlas, space, events, log }, bar = $('#load'), pos = {};
let now = '';
function route() {
  let h = location.hash.slice(1); const c = h.match(/^c-([a-z]{3})$/); if (!c && !(h in V)) h = 'sky'; const id = c ? 'detail' : h, same = now === h; if (!same && now) pos[now] = scrollY; const old = now; now = h;
  const go = () => { $$('main>section').forEach(s => { s.hidden = s.id !== id; if (s.hidden && !['sky', 'log'].includes(s.id)) s.innerHTML = ''; }); $$('nav.tabs a').forEach(a => a.setAttribute('aria-current', a.hash === '#' + (c ? 'atlas' : h) ? 'page' : 'false')); document.body.classList.toggle('issky', id === 'sky'); show(id === 'sky'); if (c) detail(c[1]); else V[h]?.(); if (!same) { scrollTo(0, h === 'atlas' && old.startsWith('c-') ? pos.atlas || 0 : 0); const s = $('#' + id); s.classList.remove('enter'); void s.offsetWidth; if (id !== 'sky') s.classList.add('enter'); } };
  go();
}
load(p => bar.style.setProperty('--p', p)).then(async () => { $('#loading').classList.add('out'); setTimeout(() => $('#loading')?.remove(), 700); init(); addEventListener('hashchange', route); on(w => { if (w === 'loc' && now !== 'sky') route(); }); route(); connect(); if (standalone && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { }); }).catch(e => { console.error(e); $('#loading').innerHTML = '<p>星图没有加载出来。检查一下网络，然后刷新页面。</p>'; });
