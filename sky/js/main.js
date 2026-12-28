import { load, S, $, $$, on, connect } from './core.js';
import { init, show } from './sky.js';
import { standalone } from './live.js';
import { tonight } from './tonight.js'; import { atlas, detail } from './atlas.js'; import { space } from './space.js'; import { events } from './events.js'; import { log } from './log.js';
// 月亮页面（../moon/）全屏嵌进来，带上现在的时间和地点；离开就卸掉，不占内存
const moon = () => { const el = $('#moon'); if (el.firstChild) return; window.moonIn = { T: S.t, loc: S.loc, back: () => history.length > 1 ? history.back() : location.hash = 'sky' }; el.innerHTML = '<iframe src="../moon/#look" title="月亮" allow="geolocation; accelerometer; gyroscope; magnetometer"></iframe>'; };
const V = { sky: null, tonight, atlas, space, events, log, moon }, bar = $('#load'), pos = {};
let now = '', byTab = false, keep = false; $$('nav.tabs a').forEach(a => a.addEventListener('click', () => { byTab = a.hash !== location.hash; if (!byTab) scrollTo({ top: 0, behavior: 'smooth' }); }));
function route() {
  let h = location.hash.slice(1); const c = h.match(/^c-([a-z]{3})$/); if (!c && !(h in V)) h = 'sky'; const id = c ? 'detail' : h, same = now === h; if (!same && now) pos[now] = scrollY; const old = now; now = h;
  const NM = { tonight: '今晚', atlas: '星座', space: '太空', events: '天象', log: '笔记' }, bk = $('#back'), tab = byTab; byTab = false; if (id === 'sky') { const src = old && old !== 'sky' && old !== 'moon' && !tab ? old : ''; bk.hidden = !src; if (src) { bk.href = '#' + src; bk.lastElementChild.textContent = '返回' + (NM[src] || '星座'); } } else if (old === 'sky' || old === 'moon' || old.startsWith('c-')) keep = !tab; else keep = false;
  const go = () => { $$('main>section').forEach(s => { s.hidden = s.id !== id; if (s.hidden && !['sky', 'log'].includes(s.id)) s.innerHTML = ''; }); $$('nav.tabs a').forEach(a => a.setAttribute('aria-current', a.hash === '#' + (c ? 'atlas' : h) ? 'page' : 'false')); document.body.classList.toggle('issky', id === 'sky'); show(id === 'sky'); if (c) detail(c[1]); else V[h]?.(); if (!same) { scrollTo(0, keep ? pos[h] || 0 : 0); if (keep && h === 'events') setTimeout(() => scrollTo(0, pos[h] || 0), 260); const s = $('#' + id); s.classList.remove('enter'); void s.offsetWidth; if (id !== 'sky' && id !== 'moon') s.classList.add('enter'); } };
  go();
}
load(p => bar.style.setProperty('--p', p)).then(async () => { $('#loading').classList.add('out'); setTimeout(() => $('#loading')?.remove(), 700); init(); addEventListener('hashchange', route); on(w => { if (w === 'loc' && now !== 'sky') route(); }); route(); connect(); if (standalone && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { }); }).catch(e => { console.error(e); $('#loading').innerHTML = '<p>星图没有加载出来。检查一下网络，然后刷新页面。</p>'; });
