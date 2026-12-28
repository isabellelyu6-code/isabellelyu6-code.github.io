// 实时部分：定位与地址、指南针、卫星、彗星、天气、极光、日历文件、环境音乐
import { S, CITIES, D2R, clamp, setLoc, LS, obs, rotHor, altaz, sunAlt, unit, norm, dot, hm, md, wd, dirName } from './core.js';
const A = window.Astronomy, sat = window.satellite;
export const standalone = window.top === window.self && location.protocol.startsWith('http') && !/claude/.test(location.hostname);
export const SITE = 'https://isabellelyu6-code.github.io/sky/';
let D = null; export async function loadLive() { const [o, d] = await Promise.all(['orbits', 'decl'].map(f => fetch(`data/${f}.json`).then(r => r.json()))); D = { ...o, decl: d }; const c = LS.get('tle', null); setTle(c && Date.now() - c.at < 5 * 864e5 && c.at > o.at ? c : { at: o.at, tle: o.tle }); if (standalone && Date.now() - D.tleAt > 6 * 36e5) refreshTle(); }

// ---------- 定位 ----------
export const me = { at: 0, lat: null, lon: null, acc: null, alt: null, addr: '', city: '' };
const dms = (x, p, n) => { const a = Math.abs(x), d = Math.floor(a), m = Math.floor((a - d) * 60), s = Math.round(((a - d) * 60 - m) * 60); return `${x < 0 ? n : p} ${d}°${String(m).padStart(2, 0)}′${String(s).padStart(2, 0)}″`; }; export const coords = l => `${dms(l.lat, '北纬', '南纬')}，${dms(l.lon, '东经', '西经')}`;
export function locate() {
  return new Promise((ok, no) => {
    if (!navigator.geolocation || !standalone) return no(new Error('frame'));
    navigator.geolocation.getCurrentPosition(async p => { const c = p.coords; Object.assign(me, { at: Date.now(), lat: c.latitude, lon: c.longitude, acc: c.accuracy, alt: c.altitude, addr: '', city: '' }); const tz = Intl.DateTimeFormat().resolvedOptions().timeZone; setLoc({ n: '我的位置', lat: +c.latitude.toFixed(4), lon: +c.longitude.toFixed(4), tz, gps: 1 }); ok(me); try { await address(); setLoc({ ...S.loc, n: near() || me.city || '我的位置' }); } catch { } }, e => no(e), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
}
const near = () => CITIES.find(c => dot(unit(c.lon, c.lat), unit(me.lon, me.lat)) > Math.cos(.0045))?.n; // 28 公里内用中文城市名
async function address() {
  const q = `lat=${me.lat.toFixed(5)}&lon=${me.lon.toFixed(5)}`;
  try { const r = await fetch(`https://nominatim.openstreetmap.org/reverse?${q}&format=jsonv2&zoom=18&accept-language=zh-CN,zh-Hans,en`); if (!r.ok) throw 0; const j = await r.json(), a = j.address || {}; me.city = a.city || a.town || a.village || a.municipality || a.county || a.state || ''; me.addr = [[a.road, a.house_number].filter(Boolean).join(' '), a.suburb || a.neighbourhood, me.city, a.state !== me.city && a.state, a.postcode, a.country].filter((x, i, L) => x && L.indexOf(x) === i).join('，'); }
  catch { const j = await (await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${me.lat.toFixed(4)}&longitude=${me.lon.toFixed(4)}&localityLanguage=zh`)).json(); me.city = j.city || j.locality || ''; me.addr = [j.locality, j.city, j.principalSubdivision, j.countryName].filter((x, i, L) => x && L.indexOf(x) === i).join('，'); }
}
export function declination(lat = S.loc.lat, lon = S.loc.lon) { if (!D) return 0; const y = (clamp(lat, -89.9, 89.9) + 90) / 5, x = (((lon + 180) % 360 + 360) % 360) / 10, i = Math.floor(y), j = Math.floor(x), a = y - i, b = x - j, G = D.decl; return (G[i][j] * (1 - b) + G[i][j + 1] * b) * (1 - a) + (G[i + 1][j] * (1 - b) + G[i + 1][j + 1] * b) * a; }

// ---------- 方向传感器：陀螺仪负责快，罗盘慢慢校正，画面不抖 ----------
export const aim = { on: false, r: null, u: null, cal: LS.get('cal', 0), acc: null, head: null };
let off = null, raw = null, onAim = null, got = false;
function orient(e) {
  if (e.beta == null) return; let al = e.alpha || 0, tgt = null; if (e.webkitCompassHeading != null && (e.webkitCompassAccuracy ?? 0) >= 0) { tgt = 360 - e.webkitCompassHeading - al; aim.acc = e.webkitCompassAccuracy; } else if (e.absolute || e.type === 'deviceorientationabsolute') tgt = 0; if (tgt == null && off == null) return; got = true;
  if (tgt != null) { const d = ((tgt - (off ?? tgt) + 540) % 360) - 180; off = off == null ? tgt : off + d * (Math.abs(d) > 40 ? .2 : .02); }
  const a = (al + off - declination() + aim.cal) * D2R, b = e.beta * D2R, g = (e.gamma || 0) * D2R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  const X = [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg], Y = [-sa * cb, ca * cb, sb], th = (screen.orientation?.angle ?? window.orientation ?? 0) * D2R, c = Math.cos(th), s = Math.sin(th);
  const w = v => [v[1], -v[0], v[2]]; raw = [w(X.map((x, i) => c * x - s * Y[i])), w(X.map((x, i) => s * x + c * Y[i]))];
}
export function aimStep(dt) { // 每帧平滑一次
  if (!aim.on || !raw) return false; if (!aim.r) { aim.r = raw[0]; aim.u = raw[1]; } const e = Math.acos(clamp(dot(aim.u, raw[1]), -1, 1)) + Math.acos(clamp(dot(aim.r, raw[0]), -1, 1)), k = 1 - Math.exp(-dt / (e > .12 ? 45 : 110)); if (e < .0004) return false;
  const mix = (a, b) => a.map((x, i) => x + (b[i] - x) * k); const r = norm(mix(aim.r, raw[0])); let u = mix(aim.u, raw[1]); const q = dot(u, r); u = norm(u.map((x, i) => x - q * r[i])); aim.r = r; aim.u = u; return true;
}
export async function aimOn() {
  if (!('DeviceOrientationEvent' in window) || !standalone) throw new Error('none'); if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') throw new Error('denied');
  off = null; raw = null; got = false; aim.r = aim.u = null; const abs = 'ondeviceorientationabsolute' in window && !('webkitCompassHeading' in (window.DeviceOrientationEvent?.prototype || {})); onAim = abs ? 'deviceorientationabsolute' : 'deviceorientation'; addEventListener(onAim, orient); await new Promise(r => setTimeout(r, 1200)); if (!got) { removeEventListener(onAim, orient); throw new Error('silent'); } aim.on = true;
}
export function aimOff() { if (onAim) removeEventListener(onAim, orient); aim.on = false; raw = null; aim.r = aim.u = null; }
export const nudge = d => { aim.cal = ((aim.cal + d + 540) % 360) - 180; LS.set('cal', aim.cal); };

// ---------- 卫星 ----------
export const SAT_ZH = { 25544: '国际空间站', 48274: '中国空间站', 20580: '哈勃望远镜' }; export let sats = [];
function setTle({ at, tle }) { D.tleAt = at; sats = tle.map(([n, a, b]) => { const id = +a.slice(2, 7); return { k: 'sat', id, en: n, zh: SAT_ZH[id] || n, rec: sat.twoline2satrec(a, b), v: null }; }); }
async function refreshTle() { try { const g = async n => { const r = await fetch(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${n}&FORMAT=tle`); if (!r.ok) throw 0; const L = (await r.text()).trim().split(/\r?\n/), o = []; for (let i = 0; i + 2 < L.length; i += 3) o.push([L[i].trim(), L[i + 1], L[i + 2]]); return o; }; const st = (await g('stations')).filter(x => ['25544', '48274'].includes(x[1].slice(2, 7))), v = await g('visual'), ids = new Set(st.map(x => x[1].slice(2, 7))), t = [...st, ...v.filter(x => !ids.has(x[1].slice(2, 7)))]; if (t.length < 20 || !/^1 /.test(t[0][1])) return; const c = { at: Date.now(), tle: t }; LS.set('tle', c); setTle(c); } catch { } }
export const tleAge = () => D ? (Date.now() - D.tleAt) / 864e5 : null;
function satLook(s, ms, gd, sv) { const d = new Date(ms), p = sat.propagate(s.rec, d); if (!p || !p.position) return null; const g = sat.gstime(d), l = sat.ecfToLookAngles(gd, sat.eciToEcf(p.position, g)); const r = [p.position.x, p.position.y, p.position.z], q = dot(r, sv), lit = q > 0 || Math.hypot(...r.map((x, i) => x - q * sv[i])) > 6378; return { alt: l.elevation / D2R, az: (l.azimuth / D2R + 360) % 360, km: l.rangeSat, lit, h: Math.hypot(...r) - 6371 }; }
const sunDir = ms => { const v = A.GeoVector('Sun', new Date(ms), false); return norm([v.x, v.y, v.z]); }, gdOf = l => ({ latitude: l.lat * D2R, longitude: l.lon * D2R, height: .05 });
export function satNow(ms, R) { const far = Math.abs(ms - (D?.tleAt || 0)) > 14 * 864e5; if (!sat || far) { sats.forEach(s => s.v = null); return; } const sv = sunDir(ms), gd = gdOf(S.loc); for (const s of sats) { const l = satLook(s, ms, gd, sv); if (!l || l.alt < -2) { s.v = null; continue; } const a = l.az * D2R, h = l.alt * D2R, c = Math.cos(h), w = [c * Math.cos(a), -c * Math.sin(a), Math.sin(h)]; Object.assign(s, l); s.v = [0, 1, 2].map(j => w[0] * R[0][j] + w[1] * R[1][j] + w[2] * R[2][j]); } }
export function satTrack(s, ms, R) { const sv = sunDir(ms), gd = gdOf(S.loc), o = []; for (let i = -10; i <= 45; i++) { const l = satLook(s, ms + i * 15e3, gd, sv); if (!l || l.alt < 0) { o.push(null); continue; } const a = l.az * D2R, h = l.alt * D2R, c = Math.cos(h), w = [c * Math.cos(a), -c * Math.sin(a), Math.sin(h)]; o.push([0, 1, 2].map(j => w[0] * R[0][j] + w[1] * R[1][j] + w[2] * R[2][j])); } return o; }
export async function passes(id = 25544, days = 10) { // 肉眼可见的过境：站在暗处、它还被太阳照着
  const s = sats.find(x => x.id === id); if (!s) return []; const t0 = Date.now(), gd = gdOf(S.loc), out = []; let cur = null; const n = days * 2880; for (let i = 0; i < n; i++) { if (i % 1400 === 0) await new Promise(r => setTimeout(r)); const t = t0 + i * 3e4; if (!cur && i % 4) continue; const sv = i % 20 ? cur?.sv || sunDir(t) : sunDir(t), l = satLook(s, t, gd, sv), ok = l && l.alt > 10 && l.lit; if (ok) { cur ??= { a: t, da: l.az, mx: 0, sv, id }; if (l.alt > cur.mx) { cur.mx = l.alt; cur.tm = t; cur.dm = l.az; cur.km = l.km; } cur.b = t; cur.db = l.az; } else if (cur) { if (sunAlt(cur.tm) < -5 && cur.mx > 15 && cur.b > cur.a) out.push(cur); cur = null; } }
  return out;
}

// 全部卫星：一万多颗，分批算，每帧只算一小段
export const swarm = { n: 0, a: null, rec: [] }; let swI = 0, swL = false; export async function moreSats(msg) { if (swarm.n || swL) return; swL = true; try { msg('正在取全部在轨卫星…', 20000); const U = 'https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=tle', C = await caches?.open('sky-sat').catch(() => null); let hit = await C?.match(U); if (hit && Date.now() - LS.get('swAt', 0) > 12 * 36e5) hit = null; let tx = hit && await hit.text(); if (!tx) { const q = await fetch(U); if (!q.ok) throw 0; tx = await q.text(); if (tx.length < 1e5) throw 0; await C?.put(U, new Response(tx)).catch(() => { }); LS.set('swAt', Date.now()); } const L = tx.split(/\r?\n/), rec = []; for (let i = 0; i + 2 < L.length; i += 3) { if (L[i + 1]?.[0] !== '1') continue; rec.push(sat.twoline2satrec(L[i + 1], L[i + 2])); if (rec.length % 400 === 0) await new Promise(r => setTimeout(r)); } swarm.a = new Float32Array(rec.length * 3).fill(-1); swarm.rec = rec; swarm.n = rec.length; msg(`头顶上飞着 ${rec.length.toLocaleString()} 颗在用的卫星。`); } catch { msg('卫星数据没有取到，过一会儿再打开这个开关。'); } swL = false; }
export function swarmStep(ms) { const d = new Date(ms), g = sat.gstime(d), gd = gdOf(S.loc); for (let k = 0; k < 420; k++) { const i = swI++ % swarm.n, p = sat.propagate(swarm.rec[i], d); if (!p?.position) { swarm.a[i * 3 + 2] = -1; continue; } const l = sat.ecfToLookAngles(gd, sat.eciToEcf(p.position, g)), c = Math.cos(l.elevation); swarm.a.set([c * Math.cos(l.azimuth), -c * Math.sin(l.azimuth), Math.sin(l.elevation)], i * 3); } return swI % 2100 < 420; }

// ---------- 彗星与小行星：由轨道根数解开普勒方程 ----------
const ce = Math.cos(23.4392911 * D2R), se = Math.sin(23.4392911 * D2R);
export function kepler([n, tp, q, e, w, O, i], jd) { const dt = jd - tp, k = .01720209895; let nu, r;
  if (Math.abs(e - 1) < 1e-4) { const W = 1.5 * k * dt / (Math.SQRT2 * q ** 1.5), Y = Math.cbrt(W + Math.sqrt(W * W + 1)), s = Y - 1 / Y; nu = 2 * Math.atan(s); r = q * (1 + s * s); }
  else if (e < 1) { const a = q / (1 - e); let M = (k / a ** 1.5 * dt) % (2 * Math.PI); if (M > Math.PI) M -= 2 * Math.PI; if (M < -Math.PI) M += 2 * Math.PI; let E = e > .8 ? Math.PI * Math.sign(M || 1) : M; for (let j = 0; j < 60; j++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-10) break; } nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)); r = a * (1 - e * Math.cos(E)); }
  else { const a = q / (e - 1), M = k / a ** 1.5 * dt; let F = Math.asinh(M / e); for (let j = 0; j < 60; j++) { const d = (e * Math.sinh(F) - F - M) / (e * Math.cosh(F) - 1); F -= d; if (Math.abs(d) < 1e-10) break; } nu = 2 * Math.atan(Math.sqrt((e + 1) / (e - 1)) * Math.tanh(F / 2)); r = a * (e * Math.cosh(F) - 1); }
  const u = nu + w * D2R, o = O * D2R, I = i * D2R, x = r * (Math.cos(o) * Math.cos(u) - Math.sin(o) * Math.sin(u) * Math.cos(I)), y = r * (Math.sin(o) * Math.cos(u) + Math.cos(o) * Math.sin(u) * Math.cos(I)), z = r * Math.sin(u) * Math.sin(I); return { p: [x, y * ce - z * se, y * se + z * ce], r }; }
export function minor(ms, list = D) { if (!list) return []; const t = A.MakeTime(new Date(ms)), E = A.HelioVector('Earth', t), e = [E.x, E.y, E.z], jd = t.tt + 2451545, R = Math.hypot(...e); const f = (o, com) => { const { p, r } = kepler(o, jd), g = p.map((x, i) => x - e[i]), d = Math.hypot(...g); let mag; if (com) mag = o[7] + 5 * Math.log10(d) + 2.5 * o[8] * Math.log10(r); else { const c = clamp((r * r + d * d - R * R) / (2 * r * d), -1, 1), a = Math.acos(c), T = Math.tan(a / 2), f1 = Math.exp(-3.33 * T ** .63), f2 = Math.exp(-1.87 * T ** 1.22); mag = o[7] + 5 * Math.log10(r * d) - 2.5 * Math.log10((1 - o[8]) * f1 + o[8] * f2); } return { k: 'minor', com, zh: o[0], id: o[0], v: g.map(x => x / d), dist: d, r, mag }; }; return [...list.ast.map(o => f(o, false)), ...list.com.map(o => f(o, true))]; }

// ---------- 天气与极光 ----------
const cache = {}; const get = async (u, min) => { const c = cache[u]; if (c && Date.now() - c.t < min * 6e4) return c.d; const r = await fetch(u); if (!r.ok) throw new Error(r.status); const d = await r.json(); cache[u] = { t: Date.now(), d }; return d; };
export const weather = () => get(`https://api.open-meteo.com/v1/forecast?latitude=${S.loc.lat.toFixed(2)}&longitude=${S.loc.lon.toFixed(2)}&hourly=cloud_cover,temperature_2m,visibility,relative_humidity_2m,wind_speed_10m&timeformat=unixtime&forecast_days=7`, 30);
export const kpNow = () => get('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json', 30);
export function magLat(l = S.loc) { const v = unit(l.lon, l.lat), p = unit(-72.8, 80.8); return Math.asin(dot(v, p)) / D2R; }
export const kpNeed = () => clamp(Math.ceil((66.5 - Math.abs(magLat())) / 2), 0, 10); // 北方低空能看到所需的 Kp，粗估

// ---------- 加到日历 ----------
export function ics(list) { const f = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), e = s => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); const b = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//sky//zh', ...list.flatMap((x, i) => ['BEGIN:VEVENT', `UID:${f(x.a)}-${i}@sky`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(x.a)}`, `DTEND:${f(x.b || x.a + 36e5)}`, `SUMMARY:${e(x.n)}`, `DESCRIPTION:${e(x.d || '')}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(x.n)}`, `TRIGGER:-PT${x.m || 15}M`, 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type: 'text/calendar' })); a.download = 'sky.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

// ---------- 环境音乐：现场合成的缓慢和弦 ----------
let ac = null, tm = null; export function music(on) { if (!on) { clearInterval(tm); tm = null; ac?.close(); ac = null; return; } if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)(); const out = ac.createGain(), dl = ac.createDelay(2), fb = ac.createGain(); out.gain.value = .5; dl.delayTime.value = .62; fb.gain.value = .48; out.connect(ac.destination); out.connect(dl); dl.connect(fb); fb.connect(dl); fb.connect(ac.destination); const C = [[57, 64, 69, 71, 76], [53, 60, 67, 69, 76], [48, 55, 64, 67, 74], [55, 62, 67, 69, 74]]; let n = 0; const hz = m => 440 * 2 ** ((m - 69) / 12), note = (m, t, d, g, ty) => { const o = ac.createOscillator(), a = ac.createGain(), f = ac.createBiquadFilter(); o.type = ty; o.frequency.value = hz(m); f.type = 'lowpass'; f.frequency.value = 900; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + d * .35); a.gain.linearRampToValueAtTime(0, t + d); o.connect(f); f.connect(a); a.connect(out); o.start(t); o.stop(t + d); }; const bar = () => { const c = C[n++ % 4], t = ac.currentTime + .05; note(c[0] - 12, t, 11, .16, 'sine'); c.slice(0, 3).forEach(m => note(m, t, 11, .06, 'triangle')); for (let i = 0; i < 3; i++) note(c[Math.random() * 5 | 0] + 12, t + Math.random() * 7, 2.6, .045, 'sine'); }; bar(); tm = setInterval(bar, 8000); }
export { D as liveData };
