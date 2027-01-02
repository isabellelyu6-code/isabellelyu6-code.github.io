// 数据加载、天文计算、地点时间、存档
import { LORE, MDIST, DSO_NAME, DSO_EXTRA, ZODIAC } from '../data/lore.js';
const A = window.Astronomy;
export const D2R = Math.PI / 180, R2D = 180 / Math.PI;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const unit = (ra, de) => { ra *= D2R; de *= D2R; const c = Math.cos(de); return [c * Math.cos(ra), c * Math.sin(ra), Math.sin(de)]; };
export const radec = v => [(Math.atan2(v[1], v[0]) * R2D + 360) % 360, Math.asin(v[2] / Math.hypot(...v)) * R2D];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = v => { const n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n, v[2] / n]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- 数据 ----------
export const DB = { stars: [], cons: [], con: {}, xg: [], dso: [], cut: [], near: [], hip: new Map() };
export async function load(onProgress) {
  const files = ['stars', 'constellations', 'xingguan', 'messier', 'near'];
  let got = 0; const total = 832000;
  const get = async f => {
    const r = await fetch(`data/${f}.json`);
    if (!r.ok) throw new Error(f);
    if (!r.body) return r.json();
    const rd = r.body.getReader(), parts = [];
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProgress?.(Math.min(1, got / total)); }
    return JSON.parse(await new Blob(parts).text());
  };
  const [stars, cons, xg, mes, near] = await Promise.all(files.map(get));
  DB.stars = stars.map((s, i) => ({ i, k: 'star', hip: s[0], ra: s[1], de: s[2], mag: s[3], ci: s[4], ly: s[5], pmr: s[6], pmd: s[7], rv: s[8], sp: s[9], con: s[10], by: s[11], en: s[12], zh: s[13], v: unit(s[1], s[2]) }));
  DB.stars.forEach(s => s.hip && !DB.hip.has(s.hip) && DB.hip.set(s.hip, s));
  DB.cons = cons.map(c => {
    const o = { ...c, k: 'con', ...LORE[c.id] };
    o.v = norm(c.c.map(p => unit(...p)).reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]));
    o.labels = c.c.map(p => unit(...p));
    o.bv = c.b.map(r => r.map(p => unit(...p)));
    o.st = [...new Set(c.l.flat())].map(i => DB.stars[i]);
    // 边界围出的面积（平方度）
    o.area = c.b.reduce((s, r) => { let a = 0; for (let i = 0; i < r.length - 1; i++) { let d = r[i + 1][0] - r[i][0]; if (d > 180) d -= 360; if (d < -180) d += 360; a += d * D2R * (Math.sin(r[i][1] * D2R) + Math.sin(r[i + 1][1] * D2R)) / 2; } a = Math.abs(a); if (c.id === 'UMi' || c.id === 'Oct') a = Math.abs(2 * Math.PI - a); return s + a; }, 0) * R2D * R2D;
    DB.con[c.id] = o; return o;
  });
  DB.xg = xg.map(x => ({ k: 'xg', zh: x[0], py: x[1], en: x[2], rank: x[3], v: unit(...x[4]), l: x[5].map(l => l.map(p => unit(...p))) }));
  DB.dso = [...mes.map((m, i) => ({ k: 'dso', id: m[0], des: m[1], type: m[2], mag: m[3], dim: m[4], ra: m[5], de: m[6], ly: MDIST[i], zh: DSO_NAME[m[0]] || '' })),
    ...DSO_EXTRA.map(m => ({ k: 'dso', id: m[0], des: m[1], type: m[2], mag: m[3], dim: m[4], ra: m[5], de: m[6], ly: m[7], zh: m[0] }))];
  DB.dso.forEach(d => { d.v = unit(d.ra, d.de); d.con = A.Constellation(((d.ra + 360) % 360) / 15, d.de).symbol; });
  DB.near = near.map(n => ({ k: 'near', en: n[0], ra: n[1], de: n[2], mag: n[3], ci: n[4], ly: n[5], sp: n[6], v: unit(n[1], n[2]) }));
}
export const starName = s => s.zh || s.en || (s.by ? `${s.by} ${DB.con[s.con]?.gen ?? s.con}` : s.hip ? 'HIP ' + s.hip : '无名星');
export const conArea = () => [...DB.cons].sort((a, b) => b.area - a.area);
export const isZodiac = id => ZODIAC.includes(id);

// ---------- 地点与时间 ----------
export const CITIES = [
  ['伦敦', 51.51, -.13, 'Europe/London'], ['奥斯陆', 59.91, 10.75, 'Europe/Oslo'], ['特罗姆瑟', 69.65, 18.96, 'Europe/Oslo'], ['纳尔维克', 68.44, 17.43, 'Europe/Oslo'], ['罗弗敦', 68.23, 14.57, 'Europe/Oslo'], ['阿比斯库', 68.35, 18.83, 'Europe/Stockholm'], ['基律纳', 67.86, 20.23, 'Europe/Stockholm'], ['罗瓦涅米', 66.5, 25.73, 'Europe/Helsinki'], ['斯德哥尔摩', 59.33, 18.07, 'Europe/Stockholm'], ['雷克雅未克', 64.15, -21.94, 'Atlantic/Reykjavik'],
  ['上海', 31.23, 121.47, 'Asia/Shanghai'], ['北京', 39.9, 116.4, 'Asia/Shanghai'], ['广州', 23.13, 113.26, 'Asia/Shanghai'], ['成都', 30.57, 104.07, 'Asia/Shanghai'], ['拉萨', 29.65, 91.1, 'Asia/Shanghai'], ['乌鲁木齐', 43.83, 87.62, 'Asia/Shanghai'], ['香港', 22.32, 114.17, 'Asia/Hong_Kong'], ['台北', 25.03, 121.57, 'Asia/Taipei'], ['新加坡', 1.35, 103.82, 'Asia/Singapore'], ['东京', 35.68, 139.69, 'Asia/Tokyo'],
  ['巴黎', 48.86, 2.35, 'Europe/Paris'], ['开罗', 30.04, 31.24, 'Africa/Cairo'], ['纽约', 40.71, -74.01, 'America/New_York'], ['洛杉矶', 34.05, -118.24, 'America/Los_Angeles'], ['莫纳克亚山', 19.82, -155.47, 'Pacific/Honolulu'], ['阿塔卡马', -24.63, -70.4, 'America/Santiago'], ['开普敦', -33.92, 18.42, 'Africa/Johannesburg'], ['悉尼', -33.87, 151.21, 'Australia/Sydney'],
].map(c => ({ n: c[0], lat: c[1], lon: c[2], tz: c[3] }));
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
export const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('sky-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('sky-' + k, JSON.stringify(v)); } catch { } } };
export const S = { t: Date.now(), live: true, loc: LS.get('loc') || CITIES.find(c => c.tz === TZ) || CITIES[0] };
const subs = [];
export const on = f => subs.push(f);
export const emit = why => subs.forEach(f => f(why));
export function setLoc(l) { S.loc = l; LS.set('loc', l); emit('loc'); }
export function setTime(ms, live = false) { S.t = ms; S.live = live; emit('time'); }
const dtf = {};
const fmtr = (o, tz) => dtf[JSON.stringify(o) + tz] ??= new Intl.DateTimeFormat('zh-CN', { timeZone: tz, hourCycle: 'h23', ...o });
export const hm = (ms, tz = S.loc.tz) => ms == null ? '—' : fmtr({ hour: '2-digit', minute: '2-digit' }, tz).format(+ms);
export const md = (ms, tz = S.loc.tz) => fmtr({ month: 'long', day: 'numeric' }, tz).format(+ms);
export const wd = (ms, tz = S.loc.tz) => fmtr({ weekday: 'short' }, tz).format(+ms);
export function parts(ms, tz = S.loc.tz) { const o = {}; for (const p of fmtr({ year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }, tz).formatToParts(+ms)) o[p.type] = +p.value; return o; }
export function local(y, m, d, h = 0, mi = 0, tz = S.loc.tz) { // 当地时间 → 时间戳
  const want = Date.UTC(y, m - 1, d, h, mi); let g = want;
  for (let i = 0; i < 3; i++) { const p = parts(g, tz); g += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); }
  return g;
}
export const noonBefore = ms => { const p = parts(ms); const n = local(p.year, p.month, p.day, 12); if (ms >= n) return n; const q = parts(n - 864e5); return local(q.year, q.month, q.day, 12); };

// ---------- 天文 ----------
export const obs = (l = S.loc) => new A.Observer(l.lat, l.lon, 0);
export function rotHor(ms, l = S.loc) { const r = A.Rotation_EQJ_HOR(A.MakeTime(new Date(ms)), obs(l)).rot; return [[r[0][0], r[1][0], r[2][0]], [r[0][1], r[1][1], r[2][1]], [r[0][2], r[1][2], r[2][2]]]; } // 行：北、西、天顶
export const altaz = (R, v) => { const x = dot(R[0], v), y = dot(R[1], v), z = dot(R[2], v); return [Math.asin(clamp(z, -1, 1)) * R2D, (Math.atan2(-y, x) * R2D + 360) % 360]; };
export const altOf = (v, ms, l) => altaz(rotHor(ms, l), v)[0];
export const dirName = az => ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][Math.round(az / 45) % 8];
export const BODIES = [['Sun', '太阳', '#ffd98a'], ['Moon', '月亮', '#f4efe0'], ['Mercury', '水星', '#cfc4b4'], ['Venus', '金星', '#fff3cf'], ['Mars', '火星', '#f0a79a'], ['Jupiter', '木星', '#ffe2b8'], ['Saturn', '土星', '#f0d79a'], ['Uranus', '天王星', '#a9e2e6'], ['Neptune', '海王星', '#8fb0ff']];
export function bodyVec(b, ms, l = S.loc) { const e = A.Equator(b, A.MakeTime(new Date(ms)), obs(l), false, true); return { v: unit(e.ra * 15, e.dec), dist: e.dist, ra: e.ra * 15, de: e.dec }; }
export function bodies(ms, l) {
  return BODIES.map(([id, zh, col]) => { const p = bodyVec(id, ms, l); let mag = -26.7, frac = 1, ph = 0; if (id !== 'Sun') { const i = A.Illumination(id, new Date(ms)); mag = i.mag; frac = i.phase_fraction; if (id === 'Moon') ph = A.MoonPhase(new Date(ms)); } return { k: 'body', id, zh, col, ...p, mag, frac, ph }; });
}
export const sunAlt = (ms, l) => altOf(bodyVec('Sun', ms, l).v, ms, l);
export const phaseName = p => p < 7 || p > 353 ? '新月' : p < 83 ? '蛾眉月' : p < 97 ? '上弦月' : p < 173 ? '盈凸月' : p < 187 ? '满月' : p < 263 ? '亏凸月' : p < 277 ? '下弦月' : '残月';
// 恒星升、中天、落（取 ms 所在的那一夜，正午到正午）
export function riseSet(v, ms, l = S.loc) {
  const n = noonBefore(ms), out = { rise: null, set: null, top: null, max: -90 }; let pa = altOf(v, n, l);
  for (let i = 1; i <= 96; i++) { const t = n + i * 9e5, a = altOf(v, t, l); if (a > out.max) { out.max = a; out.top = t; } if (pa < 0 && a >= 0) out.rise = t - 9e5 * a / (a - pa); if (pa >= 0 && a < 0) out.set = t - 9e5 * a / (a - pa); pa = a; }
  out.up = out.rise == null && out.max > 0; out.never = out.max < 0; return out;
}
// 下一次在黑夜里升到 minAlt 以上的时间
export function nextVisible(v, from = S.t, minAlt = 20, l = S.loc) {
  const dec = radec(v)[1], best = 90 - Math.abs(l.lat - dec); if (best < 3) return null;
  const need = Math.min(minAlt, best * .8);
  for (let i = 0; i < 366 * 24; i++) { const t = from + i * 36e5; if (altOf(v, t, l) > need && sunAlt(t, l) < -10) return t; }
  return null;
}
// 星座最佳月份：晚上九点上中天
export const bestMonth = c => { const sun = radec(c.v)[0] / 15 - 9; return Math.floor((((2.68 + sun / 2) % 12) + 12) % 12) + 1; }; // 太阳 3 月 21 日在赤经 0
export const lyText = d => !d ? '距离未知' : d >= 1e8 ? (d / 1e8).toFixed(1) + ' 亿光年' : d >= 1e4 ? (d / 1e4 >= 100 ? Math.round(d / 1e4) : +(d / 1e4).toFixed(1)) + ' 万光年' : d >= 100 ? Math.round(d) + ' 光年' : (+d).toFixed(1) + ' 光年';
export function era(d) { // 光出发时地球上
  const y = new Date(S.t).getFullYear() - Math.round(d);
  if (d > 3e8) return '那时陆地上还没有恐龙'; if (d > 66e6) return '那时恐龙还在'; if (d > 3e6) return '那时还没有人类'; if (d > 3e5) return '那时现代人还没有出现'; if (d > 12000) return '那时人类还在冰河时代'; 
  const E = [[1912, ''], [1644, '清朝'], [1368, '明朝'], [1271, '元朝'], [960, '宋朝'], [907, '五代十国'], [618, '唐朝'], [581, '隋朝'], [220, '魏晋南北朝'], [-202, '汉朝'], [-221, '秦朝'], [-770, '春秋战国'], [-1046, '西周'], [-1600, '商朝'], [-2070, '夏代前后']];
  const e = E.find(x => y >= x[0]); return `光约在${y > 0 ? `公元 ${y} 年` : `公元前 ${1 - y} 年`}出发${e ? (e[1] && '，' + e[1]) : '，新石器时代'}`;
}
export const starColor = ci => { const T = 4600 * (1 / (.92 * ci + 1.7) + 1 / (.92 * ci + .62)); const c = [[2500, [255, 150, 90]], [3500, [255, 185, 125]], [4500, [255, 214, 165]], [5800, [255, 244, 225]], [7500, [240, 243, 255]], [10000, [205, 220, 255]], [30000, [165, 192, 255]]]; let i = 1; while (i < c.length - 1 && T > c[i][0]) i++; const k = clamp((T - c[i - 1][0]) / (c[i][0] - c[i - 1][0]), 0, 1); return `rgb(${c[i - 1][1].map((a, j) => Math.round(a + (c[i][1][j] - a) * k))})`; };
export const temp = ci => Math.round(4600 * (1 / (.92 * ci + 1.7) + 1 / (.92 * ci + .62)) / 100) * 100;

// ---------- 存档：先写本机，有云端就同步 ----------
export const store = { seen: LS.get('seen', {}), logs: LS.get('logs', []), quiz: LS.get('quiz', 0), cloud: null };
let cloudDoc = null, chain = Promise.resolve(), dirty = false;
const snap = () => ({ seen: store.seen, logs: store.logs, quiz: store.quiz });
export function save() {
  for (const k of ['seen', 'logs', 'quiz']) LS.set(k, store[k]);
  if (cloudDoc) { LS.set('synced', store.logs.map(x => x.id)); const s = JSON.parse(JSON.stringify(snap())); chain = chain.then(() => cloudDoc.set(s)).then(() => { store.cloud = true; }, () => { store.cloud = false; }).then(() => emit('cloud')); } else dirty = true;
  emit('store');
}
export async function connect() {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); const id = await user?.id?.(); if (!db || !id) return;
    const ref = db.doc(`data/users/${id}/sky`);
    const s = await ref.get(); const first = !s.exists; if (first && s.metadata?.fromCache) return;
    const d = first ? {} : s.data(); cloudDoc = ref;
    // 合并：看过的取并集，笔记按 id 合并，删掉的不复活
    const gone = new Set([...(LS.get('gone', []))]);
    store.seen = { ...(d.seen || {}), ...(dirty || first ? store.seen : {}) };
    const m = new Map((d.logs || []).map(x => [x.id, x])); store.logs.forEach(x => m.has(x.id) || (LS.get('synced', []).includes(x.id) ? 0 : m.set(x.id, x))); store.logs = [...m.values()].filter(x => !gone.has(x.id)).sort((a, b) => b.at - a.at);
    store.quiz = Math.max(store.quiz, d.quiz || 0); store.cloud = true; LS.set('synced', store.logs.map(x => x.id));
    if (dirty || first && (store.logs.length || Object.keys(store.seen).length)) save(); else { for (const k of ['seen', 'logs', 'quiz']) LS.set(k, store[k]); emit('store'); }
  } catch { store.cloud = null; }
}
export const toggleSeen = id => { if (store.seen[id]) { const s = { ...store.seen }; delete s[id]; store.seen = s; } else store.seen = { ...store.seen, [id]: Date.now() }; save(); };

// “今晚”从哪个正午算起：天亮以后到中午之前，指的是接下来的那一夜，不是刚过去的
export const nightNoon = t => { const n = noonBefore(t); return t - n > 15 * 36e5 && sunAlt(t) > -6 ? n + 864e5 : n; };
