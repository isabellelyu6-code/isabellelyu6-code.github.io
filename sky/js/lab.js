// 星座实验台：从地球上看是平的，拉开真实距离、绕过去看、把时间拨到十万年前后
import { DB, D2R, clamp, dot, norm, cross, unit, starName, starColor, lyText, esc } from './core.js';
const lerp = (a, b, k) => a + (b - a) * k, sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export function vel(s) { // 光年/年
  const d = s.ly || 500, a = s.ra * D2R, e = s.de * D2R, er = [-Math.sin(a), Math.cos(a), 0], ed = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)];
  const k = d / 206264806, r = s.ly ? s.rv / 299792.458 : 0; return [0, 1, 2].map(i => k * (s.pmr * er[i] + s.pmd * ed[i]) + r * s.v[i]);
}
export function lab(root, con) {
  root.innerHTML = `<div class="labbox"><canvas tabindex="0" aria-label="${con.zh}的三维图，可拖动旋转"></canvas><p class="labcap"></p></div>
  <div class="sliders"><label><span>离开地球，绕过去看</span><input type="range" min="0" max="100" value="0" class="s1"><output></output></label>
  <label><span>把时间拨动</span><input type="range" min="-100" max="100" value="0" class="s2"><output></output></label></div>
  <div class="acts"><button class="go">看它散开</button><button class="rs">回到地球视角</button></div>`;
  const cv = root.querySelector('canvas'), cx = cv.getContext('2d'), s1 = root.querySelector('.s1'), s2 = root.querySelector('.s2'), [o1, o2] = root.querySelectorAll('output'), cap = root.querySelector('.labcap');
  const st = con.st.map(s => ({ s, d: s.ly || 500, p: s.v.map(x => x * (s.ly || 500)), w: vel(s), col: starColor(s.ci) })), ix = new Map(con.st.map((s, i) => [s.i, i]));
  const ds = st.map(x => x.d).sort((a, b) => a - b), med = ds[ds.length >> 1], mx = ds[ds.length - 1];
  let W = 0, H = 0, dpr = 1, pitch = .16, yawx = 0, raf = 0, dead = false, playing = 0;
  // 图形中心：让切平面上的包围盒居中
  let ax = norm(st.reduce((a, x) => a.map((q, i) => q + x.s.v[i]), [0, 0, 0])), up0, right0; const frame = () => { up0 = norm(cross(cross(ax, [0, 0, 1]), ax)); right0 = norm(cross(ax, up0)); };
  for (let i = 0; i < 5; i++) { frame(); const q = st.map(x => { const z = Math.max(.15, dot(x.s.v, ax)); return [dot(x.s.v, right0) / z, dot(x.s.v, up0) / z]; }), m = j => (Math.max(...q.map(p => p[j])) + Math.min(...q.map(p => p[j]))) / 2; ax = norm(ax.map((x, k) => x + right0[k] * m(0) * .8 + up0[k] * m(1) * .8)); } frame();
  const spread = Math.max(...st.map(x => Math.acos(clamp(dot(x.s.v, ax), -1, 1)))); con = { ...con, v: ax };
  const size = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ask(); };
  const ask = () => { if (!raf && !dead) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
  function draw() {
    if (!cv.isConnected) { dead = true; ro.disconnect(); return; } if (!W) return;
    const u = s1.value / 100, yr = s2.value * 1000, k = sm(u * 1.6), rot = sm((u - .12) / .88);
    const pos = st.map(x => { const p = x.p.map((c, i) => c + x.w[i] * yr), d = Math.hypot(...p), r = lerp(med, d, k); return { p: p.map(c => c / d * r), d }; });
    const far = lerp(med, mx, k), mid = lerp(med, (mx + ds[0]) / 2, k), piv = con.v.map(x => x * lerp(mid, far * .5, rot));
    const yaw = rot * 1.45 + yawx * rot, pit = pitch * rot, dist = lerp(mid, far * 1.02 + far * Math.sin(spread) * .7, rot);
    // 相机从太阳出发，绕着星座中心转
    const back = con.v.map((x, i) => -x * Math.cos(yaw) * Math.cos(pit) + right0[i] * Math.sin(yaw) * Math.cos(pit) + up0[i] * Math.sin(pit)), cam = piv.map((x, i) => x + back[i] * dist);
    const f = back.map(x => -x), R = norm(cross(f, up0)), U = cross(R, f);
    const fov0 = Math.min(2.5, spread * 2.25 + .06), fov = lerp(fov0, 1.0, rot), foc = Math.min(W, H * 1.25) / 2 / Math.tan(fov / 2) * .92;
    const pr = v => { const q = v.map((x, i) => x - cam[i]), z = dot(q, f); return z < far * 1e-3 ? null : [W / 2 + dot(q, R) / z * foc, H / 2 - dot(q, U) / z * foc, z]; };
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#0f1d32'; cx.fillRect(0, 0, W, H);
    const rings = [], sun = rot > .02 ? pr([0, 0, 0]) : null, pp = pos.map(x => pr(x.p));
    if (sun) { cx.strokeStyle = `rgba(238,243,250,${.16 * rot})`; cx.lineWidth = 1; cx.beginPath(); pp.forEach(p => p && (cx.moveTo(sun[0], sun[1]), cx.lineTo(p[0], p[1]))); cx.stroke();
      const step = [10, 20, 50, 100, 200, 500, 1000, 2000].find(x => far / x <= 5) || 5000; cx.fillStyle = 'rgba(159,177,201,.85)'; cx.font = '13px "Noto Sans SC",sans-serif'; for (let d = step; d <= far * 1.02; d += step) { cx.beginPath(); cx.strokeStyle = `rgba(120,150,190,${.22 * rot})`; let go = false; for (let i = -14; i <= 14; i++) { const a = i / 14 * Math.max(spread * 1.15, .16), p = pr(con.v.map((x, j) => (x * Math.cos(a) + right0[j] * Math.sin(a)) * d)); if (!p) { go = false; continue; } go ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); go = true; } cx.stroke(); const p = pr(con.v.map((x, j) => (x * Math.cos(-Math.max(spread * 1.15, .16)) + right0[j] * Math.sin(-Math.max(spread * 1.15, .16))) * d)); if (p && rot > .5) rings.push([d + (d === step ? ' 光年' : ''), p[0] + 3, p[1] + 14]); } }
    cx.strokeStyle = 'rgba(134,217,195,.9)'; cx.lineWidth = 1.8; cx.beginPath(); con.l.forEach(l => { let on = false; l.forEach(i => { const p = pp[ix.get(i)]; if (!p) { on = false; return; } on ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); on = true; }); }); cx.stroke();
    if (sun) { const g = cx.createRadialGradient(sun[0], sun[1], 0, sun[0], sun[1], 22); g.addColorStop(0, 'rgba(232,201,142,.9)'); g.addColorStop(1, 'rgba(232,201,142,0)'); cx.globalAlpha = rot; cx.fillStyle = g; cx.fillRect(sun[0] - 22, sun[1] - 22, 44, 44); cx.fillStyle = '#e8c98e'; cx.beginPath(); cx.arc(sun[0], sun[1], 4, 0, 7); cx.fill(); cx.font = '500 14px "Noto Sans SC",sans-serif'; const t = '太阳和我们'; cx.fillText(t, clamp(sun[0] - 34, 6, W - 78), sun[1] + 24); cx.globalAlpha = 1; }
    const boxes = sun && rot > .3 ? [[sun[0] - 34, sun[1] + 10, sun[0] + 44, sun[1] + 28]] : []; st.map((x, i) => [x, pp[i], pos[i].d]).sort((a, b) => a[0].s.mag - b[0].s.mag).forEach(([x, p, d], n) => { if (!p) return; const r = clamp(5.4 - x.s.mag * .85, 1.6, 6.5); cx.fillStyle = x.col; cx.beginPath(); cx.arc(p[0], p[1], r, 0, 7); cx.fill(); if (n > 8 || !(x.s.zh || x.s.en || x.s.by)) return; const t = starName(x.s) + (x.s.ly ? ` ${lyText(d).replace(' 光年', '')}` : ' ?'); cx.font = '13px "Noto Sans SC",sans-serif'; const w = cx.measureText(t).width; let X = p[0] + r + 5; if (X + w > W - 4) X = p[0] - r - 5 - w; const b = [X, p[1] - 11, X + w, p[1] + 5]; if (boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) return; boxes.push(b); cx.fillStyle = 'rgba(238,243,250,.92)'; cx.fillText(t, X, p[1] + 4); });
    cx.fillStyle = 'rgba(159,177,201,.8)'; for (const [t, a, y] of rings) { const b = [a, y - 11, a + cx.measureText(t).width, y + 4]; if (boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue; boxes.push(b); cx.fillText(t, a, y); }
    const nr = st.filter(x => x.s.ly).sort((a, b) => a.d - b.d); o1.textContent = u < .02 ? '在地球上' : u > .98 ? '从侧面看' : Math.round(u * 100) + '%'; o2.textContent = yr ? `${Math.abs(yr / 1e4)} 万年${yr < 0 ? '前' : '后'}` : '现在';
    cap.textContent = u < .1 ? (yr ? '每颗星都在各自飞行，连线会慢慢变形。' : '数字是距离（光年）。看着像在同一个平面上，拖第一条滑杆试试。') : nr.length > 1 ? `最近的${starName(nr[0].s)}约 ${lyText(nr[0].d)}，最远的${starName(nr[nr.length - 1].s)}约 ${lyText(nr[nr.length - 1].d)}，相差 ${Math.round(nr[nr.length - 1].d / nr[0].d * 10) / 10} 倍。` : '';
  }
  s1.oninput = s2.oninput = () => { playing = 0; ask(); };
  const run = to => { const a = +s1.value, t0 = performance.now(), me = ++playing, d = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 3400; if (!to) { s2.value = 0; yawx = 0; pitch = .16; } const f = n => { if (me !== playing || dead) return; const k = sm((n - t0) / d); s1.value = lerp(a, to, k); ask(); k < 1 && requestAnimationFrame(f); }; requestAnimationFrame(f); };
  root.querySelector('.go').onclick = () => run(100); root.querySelector('.rs').onclick = () => run(0);
  let dn = null; cv.onpointerdown = e => { dn = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); if (+s1.value < 15) run(100); }; cv.onpointermove = e => { if (!dn) return; yawx += (e.clientX - dn[0]) * -.008; pitch = clamp(pitch + (e.clientY - dn[1]) * .006, -1.3, 1.3); dn = [e.clientX, e.clientY]; ask(); }; cv.onpointerup = cv.onpointercancel = () => dn = null;
  const ro = new ResizeObserver(size); ro.observe(cv); size(); document.fonts?.ready.then(ask);
  return { el: root, play: () => run(100) };
}
// 太阳邻居：20 光年内的恒星，可转
export function neighbours(cv, onPick) {
  const cx = cv.getContext('2d'); let W, H, yaw = .6, pit = .42, zoom = 1, hits = [], raf = 0, sel = null; const N = DB.near.filter(n => n.ly < 20.3);
  // 双星并成一个标签
  const lab = new Set(); N.forEach((n, i) => { if (!N.slice(0, i).some(m => Math.hypot(...m.v.map((x, j) => x * m.ly - n.v[j] * n.ly)) < .35)) lab.add(n); });
  const zh = { 'Proxima Centauri': '比邻星', 'Rigil Kentaurus': '南门二', Toliman: '南门二 B', "Barnard's Star": '巴纳德星', Sirius: '天狼星', Procyon: '南河三', Altair: '牛郎星', '61 Cyg': '天鹅座 61', Ran: '天苑四', Vega: '织女星' }; N.forEach(n => n.zh = zh[n.en] || n.en.replace('Gl ', '格利泽 ').replace('GJ ', '格利泽 '));
  const ask = () => raf ||= requestAnimationFrame(() => { raf = 0; draw(); });
  function draw() {
    if (!W) return; const s = Math.min(W, H * 1.35) / 46 * zoom, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit); const pr = (x, y, z) => { const a = x * cy - y * sy, b = x * sy + y * cy; const Y = z * cp - b * sp, Z = z * sp + b * cp, k = 60 / (60 - Z * -1); return [W / 2 + a * s * k, H / 2 - Y * s * k, Z]; };
    cx.setTransform(cv._d, 0, 0, cv._d, 0, 0); cx.fillStyle = '#0f1d32'; cx.fillRect(0, 0, W, H); cx.font = '13px "Noto Sans SC",sans-serif';
    for (const r of [5, 10, 15, 20]) { cx.strokeStyle = 'rgba(120,150,190,.32)'; cx.beginPath(); for (let i = 0; i <= 72; i++) { const p = pr(r * Math.cos(i * 5 * D2R), r * Math.sin(i * 5 * D2R), 0); i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); } cx.stroke(); const p = pr(r * Math.cos(-yaw - 1.57), r * Math.sin(-yaw - 1.57), 0); cx.fillStyle = '#9fb1c9'; cx.fillText(r + (r === 20 ? ' 光年' : ''), p[0] - 8, p[1] + 15); }
    hits = []; const L = [[{ sun: 1, zh: '太阳', ci: .65, mag: -5, ly: 0 }, [0, 0, 0]], ...N.map(n => [n, n.v.map(x => x * n.ly)])].map(([n, v]) => [n, pr(...v), pr(v[0], v[1], 0)]).sort((a, b) => b[1][2] - a[1][2]);
    for (const [n, p, q] of L) { cx.strokeStyle = 'rgba(159,177,201,.28)'; cx.beginPath(); cx.moveTo(q[0], q[1]); cx.lineTo(p[0], p[1]); cx.stroke(); const abs = n.sun ? 4.8 : n.mag - 5 * Math.log10(n.ly / 32.6), r = clamp(6.2 - abs * .33, 2, 7); cx.fillStyle = starColor(n.ci); cx.beginPath(); cx.arc(p[0], p[1], r, 0, 7); cx.fill(); hits.push([p[0], p[1], n]); if (n === sel) { cx.strokeStyle = '#86d9c3'; cx.lineWidth = 2; cx.beginPath(); cx.arc(p[0], p[1], r + 6, 0, 7); cx.stroke(); cx.lineWidth = 1; } }
    const bx = []; for (const [n, p] of [...L].sort((a, b) => (a[0].sun ? -99 : a[0].mag) - (b[0].sun ? -99 : b[0].mag))) { if (!n.sun && !lab.has(n) && n !== sel) continue; const w = cx.measureText(n.zh).width, b = [p[0] + 8, p[1] - 10, p[0] + 8 + w, p[1] + 5]; if (n !== sel && bx.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue; bx.push(b); cx.fillStyle = n.sun ? '#e8c98e' : n.mag < 6 ? '#eef3fa' : 'rgba(159,177,201,.85)'; cx.fillText(n.zh, p[0] + 9, p[1] + 4); }
  }
  let dn = null, mv = 0; cv.onpointerdown = e => { dn = [e.clientX, e.clientY]; mv = 0; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (!dn) return; const dx = e.clientX - dn[0], dy = e.clientY - dn[1]; mv += Math.abs(dx) + Math.abs(dy); yaw += dx * .008; pit = clamp(pit + dy * .006, -1.5, 1.5); dn = [e.clientX, e.clientY]; ask(); };
  cv.onpointerup = e => { dn = null; if (mv < 7) { const h = hits.map(h => [Math.hypot(h[0] - e.offsetX, h[1] - e.offsetY), h[2]]).sort((a, b) => a[0] - b[0])[0]; if (h && h[0] < 24) { sel = h[1]; onPick(sel); ask(); } } };
  const ro = new ResizeObserver(() => { const r = cv.getBoundingClientRect(); if (!r.width) return; cv._d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * cv._d; cv.height = H * cv._d; ask(); }); ro.observe(cv);
}
