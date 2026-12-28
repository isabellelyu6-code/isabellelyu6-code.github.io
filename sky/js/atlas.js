// 星座图鉴与详情
import { DB, S, $, $$, esc, unit, dot, norm, cross, radec, altOf, sunAlt, rotHor, altaz, local, parts, riseSet, bestMonth, conArea, isZodiac, starName, starColor, lyText, store, toggleSeen, hm, clamp, D2R } from './core.js';
import { SRC, TIMELINE, XG, DSO_TYPE } from '../data/lore.js';
import { lab } from './lab.js';
import { select, jumpTo } from './sky.js';
import { icon } from './icons.js';
export const seg = (el, n) => { $$('.jump [data-j]', el).forEach((b, i) => b.setAttribute('aria-pressed', i === n)); $$('.band', el).forEach((b, i) => b.hidden = i !== n); scrollTo(0, 0); };
export function figure(c, w = 120, h = 96, names = false) { // 切面投影的小图
  const f = c.v, r = norm(cross(f, [0, 0, 1])), u = cross(r, f), P = v => { const z = 1 + dot(v, f); return [dot(v, r) / z, -dot(v, u) / z]; };
  const pts = c.st.map(s => P(s.v)), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), m = 13, k = Math.min((w - 2 * m) / (x1 - x0 || .01), (h - 2 * m) / (y1 - y0 || .01), 900), q = v => { const p = P(v); return [(w / 2 + (p[0] - (x0 + x1) / 2) * k).toFixed(1), (h / 2 + (p[1] - (y0 + y1) / 2) * k).toFixed(1)]; };
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${c.l.map(l => 'M' + l.map(i => q(DB.stars[i].v).join(' ')).join('L')).join('')}"/>${c.st.map(s => { const p = q(s.v); return `<circle cx="${p[0]}" cy="${p[1]}" r="${clamp(3.8 - s.mag * .55, .9, 4.2).toFixed(1)}" fill="${starColor(s.ci)}"/>`; }).join('')}</svg>`;
}
const artTile = id => { const a = DB.art?.find(x => x[0] === id); return a ? `<div class="art" style="background-position:${(a[1] % 10) / 9 * 100}% ${(a[1] / 10 | 0) / 8 * 100}%"></div>` : ''; };
const F = { all: '全部', now: '今晚可见', zod: '黄道十二宫', T: '古希腊', K: '大航海', L: '拉卡伊', etc: '近代', un: '未看过' }; let view = 0, cur = 'all', q = '', rank;
const upTonight = c => { const p = parts(S.t), h0 = local(p.year, p.month, p.day, 18) - (p.hour < 9 ? 864e5 : 0); for (let h = 0; h < 12; h += 1.5) { const t = h0 + h * 36e5; if (sunAlt(t) < -8 && altOf(c.v, t) > 20) return true; } return false; };
export function atlas() {
  const el = $('#atlas'); rank ??= new Map(conArea().map((c, i) => [c.id, i + 1]));
  el.innerHTML = `<div class="jump scroll">${['八十八星座', '历史', '中国星官'].map((t, i) => `<button data-j="${i}" aria-pressed="${i === view}">${t}</button>`).join('')}</div><div class="band" ${view ? 'hidden' : ''}><h2 class="vh">八十八星座</h2>
  <div class="tools"><input id="aq" type="search" placeholder="搜索星座" value="${esc(q)}" aria-label="搜索星座"><div class="chips scroll">${Object.entries(F).map(([k, t]) => `<button data-f="${k}" aria-pressed="${k === cur}">${t}</button>`).join('')}</div></div>
  <p class="dim" id="acount"></p><div class="grid" id="agrid"></div></div>
  <div class="band" ${view === 1 ? '' : 'hidden'}><h2 class="vh">星座历史</h2><ol class="tl">${TIMELINE.map(t => `<li><b>${t[0]}</b><em>${t[1]}</em><p>${t[2]}</p></li>`).join('')}</ol></div>
  <div class="band" ${view === 2 ? '' : 'hidden'}><h2 class="vh">中国星官</h2><p class="lead">中央三垣，四周二十八宿，月亮每晚住一宿。</p><div class="xg">${Object.entries(XG).map(([k, t]) => `<button data-x="${k}">${icon(DB.xg.find(x => x.zh === k))}<b>${k}</b><span>${t}</span></button>`).join('')}</div></div>`;
  const paint = () => { const s = q.trim().toLowerCase(); const L = DB.cons.filter(c => (!s || c.zh.includes(s) || c.la.toLowerCase().includes(s)) && ({ all: 1, zod: isZodiac(c.id), T: c.src === 'T', K: c.src === 'K', L: c.src === 'L', etc: 'PHAO'.includes(c.src), un: !store.seen[c.id] }[cur] ?? upTonight(c))).sort((a, b) => a.rank - b.rank || radec(a.v)[0] - radec(b.v)[0]); $('#acount').textContent = `${L.length} 个${cur === 'now' ? '，按' + S.loc.n + '计算' : ''}`; $('#agrid').innerHTML = L.map(c => `<a href="#c-${c.id.toLowerCase()}" class="${store.seen[c.id] ? 'seen' : ''}">${figure(c)}<b>${c.zh}</b><span>${c.la}</span></a>`).join('') || '<p>没有符合的星座。</p>'; };
  paint(); $('#aq').oninput = e => { q = e.target.value; paint(); };
  el.onclick = e => { const j = e.target.closest('[data-j]'); if (j) return seg(el, view = +j.dataset.j); const f = e.target.closest('[data-f]'), x = e.target.closest('[data-x]'); if (f) { cur = f.dataset.f; $$('[data-f]', el).forEach(b => b.setAttribute('aria-pressed', b === f)); paint(); } if (x) { location.hash = 'sky'; setTimeout(() => select(DB.xg.find(g => g.zh === x.dataset.x), true), 60); } };
}
export function detail(id) {
  const c = DB.cons.find(c => c.id.toLowerCase() === id), el = $('#detail'); if (!c) { location.hash = 'atlas'; return; } rank ??= new Map(conArea().map((c, i) => [c.id, i + 1]));
  const st = [...c.st].filter(s => s.ly).sort((a, b) => a.mag - b.mag).slice(0, 7), mx = Math.max(...st.map(s => s.ly)), ds = DB.dso.filter(d => d.con === c.id && d.mag < 10).sort((a, b) => a.mag - b.mag).slice(0, 8);
  const cn = DB.xg.filter(x => x.l.length && window.Astronomy.Constellation(radec(x.v)[0] / 15, radec(x.v)[1]).symbol === c.id).sort((a, b) => a.rank - b.rank).slice(0, 8);
  const r = riseSet(c.v, S.t), y = parts(S.t).year, hrs = [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29], cells = [...Array(12)].map((_, m) => hrs.map(h => { const t = local(y, m + 1, 15, 0) + h * 36e5, a = sunAlt(t) > -8 ? null : altOf(c.v, t); return a; }));
  const any = cells.flat().some(a => a > 10), idx = DB.cons.indexOf(c), next = DB.cons[(idx + 1) % 88], prev = DB.cons[(idx + 87) % 88];
  el.innerHTML = `<div class="band"><p class="crumb"><a href="#atlas">全部星座</a></p><div class="head">${artTile(c.id)}<div class="ht"><h2>${c.zh}</h2><p class="sub">${c.la} · 第 ${rank.get(c.id)} 大，占 ${Math.round(c.area)} 平方度 · ${isZodiac(c.id) ? '黄道星座' : SRC[c.src][0]}</p></div><div class="acts"><button class="hot" data-go>在星空中查看</button><button data-seen aria-pressed="${!!store.seen[c.id]}">${store.seen[c.id] ? '已看过' : '标记看过'}</button></div></div>
  <div class="two"><div id="labr"></div><div class="prose"><h3>故事</h3><p>${c.story}</p><p class="dim">${SRC[c.src][0]}，${SRC[c.src][1]}。</p><h3>寻找方法</h3><p>${c.find}</p><h3>看点</h3><p>${c.see}</p></div></div></div>
  <div class="band alt"><div class="cols"><section><h3>${S.loc.n}可见时间</h3><p>${!any ? '这里几乎看不到，要去更' + (radec(c.v)[1] < S.loc.lat ? '南' : '北') + '的地方。' : `${bestMonth(c)} 月晚上九点左右最高。${r.never ? '' : r.up ? '终年不落。' : ''}`}</p><div class="heat" role="img" aria-label="全年各月每小时的高度">${cells.map((row, m) => `<b>${m + 1} 月</b>${row.map(a => `<i style="background:${a == null ? '#5d7596' : a < 0 ? '#0f1d32' : `color-mix(in srgb,#0f1d32,#86d9c3 ${Math.round(clamp(a / 65, .08, 1) * 100)}%)`}" title="${a == null ? '天还亮' : Math.round(a) + '°'}"></i>`).join('')}`).join('')}<b></b>${hrs.map((h, i) => `<span>${i % 3 ? '' : h % 24 + '时'}</span>`).join('')}</div><p class="dim">越绿越高；深色在地平线下；灰蓝色天还亮。</p></section>
  <section><h3>恒星距离</h3><div class="bars">${st.map(s => `<button data-s="${s.i}"><b>${esc(starName(s))}</b><span><i style="width:${Math.max(1, s.ly / mx * 100)}%;background:${starColor(s.ci)}"></i></span><em>${lyText(s.ly)}</em></button>`).join('')}</div><p class="dim">几百光年以上误差可达一两成，超巨星更大。</p></section></div></div>
  <div class="band"><div class="cols"><section><h3>中国星官</h3>${cn.length ? `<div class="list">${cn.map(x => `<button class="row" data-x="${x.zh}">${icon(x)}<b>${x.zh}</b><span>${XG[x.zh] || esc(x.en)}</span></button>`).join('')}</div>` : '<p>这片天区在中原终年不升，古代星官没有覆盖。明末徐光启等人才据西方星图补上南极附近的星官。</p>'}</section>
  <section><h3>深空天体</h3>${ds.length ? `<div class="list">${ds.map(d => `<button class="row" data-d="${esc(d.id)}">${icon(d)}<b>${esc(d.zh || d.id)}</b><span>${DSO_TYPE[d.type]}，约 ${lyText(d.ly)}，${d.mag} 等</span></button>`).join('')}</div>` : '<p>没有梅西耶天体。</p>'}</section></div>
  <nav class="pn"><a href="#c-${prev.id.toLowerCase()}">${prev.zh}</a><a href="#c-${next.id.toLowerCase()}">${next.zh}</a></nav></div>`;
  lab($('#labr'), c);
  const go = (o) => { location.hash = 'sky'; setTimeout(() => { altOf(o.v, S.t) < 8 || sunAlt(S.t) > -8 ? jumpTo(o.v, () => select(o, true)) : 0; select(o, true); }, 60); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if ('go' in d) go(c); if ('seen' in d) { toggleSeen(c.id); b.textContent = store.seen[c.id] ? '已看过' : '标记看过'; b.setAttribute('aria-pressed', !!store.seen[c.id]); } if (d.s) go(DB.stars[d.s]); if (d.x) go(DB.xg.find(x => x.zh === d.x)); if (d.d) go(DB.dso.find(x => x.id === d.d)); };
}
