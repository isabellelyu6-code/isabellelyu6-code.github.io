// WebGL 画面：天空、银河、恒星、星座插画、深空照片、行星圆面。星星全部交给显卡，拖动时不卡
import { D2R, unit, norm, cross, dot } from './core.js';
const PRE = 'precision highp float;\n';
const HILL = `float hill(float a){return 1.5+1.2*sin(a*.052+1.)+.9*sin(a*.13+2.)+.45*sin(a*.31)+.22*abs(sin(a*1.7))+.16*abs(sin(a*4.3+1.));}
float hillAt(float a){float k=smoothstep(174.,180.,abs(a));return mix(hill(a),mix(hill(-180.),hill(180.),.5),k);}`;
const VS = {
  bg: `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,
  star: `attribute vec3 v;attribute float m,c;uniform mat3 M;uniform vec3 Z;uniform vec2 res;uniform float sa,sc,lim,limU,dpr,ms,cs,t,gnd,zf;varying vec3 col;varying float a,big;
void main(){float mag=m*ms,ci=c*cs-(cs<1.?.4:0.);vec3 q=M*v;float al=dot(v,Z),LM=al<0.?limU:lim,b=LM-mag;
if(b<0.||q.z<-.7||(gnd>.75&&al<-.004)){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=0.;return;}
float b0=b;b=max(min(LM,7.2)-mag,.32*b0);float k=2.*sc/(1.+q.z);gl_Position=vec4(q.xy*k/(res*.5),0.,1.);float tw=1.+.28*sin(t*(3.+mod(v.x*991.,4.))+v.y*777.)*sin(t*1.7+v.z*555.)*(1.-.75*clamp(al,0.,1.));
big=smoothstep(2.2,4.8,b);gl_PointSize=min((3.4+3.2*pow(b,.96)*zf*mix(1.,tw,.35))*dpr,84.);a=clamp(.34+.27*b,0.,1.)*mix(1.,tw,.6)*(al<0.&&gnd>.1?.62:1.)*sa;
vec3 B=vec3(.66,.77,1.),W=vec3(.97,.98,1.),Y=vec3(1.,.93,.79),O=vec3(1.,.79,.56),R=vec3(1.,.6,.42);
col=ci<.25?mix(B,W,clamp((ci+.25)/.5,0.,1.)):ci<.65?mix(W,Y,(ci-.25)/.4):ci<1.25?mix(Y,O,(ci-.65)/.6):mix(O,R,clamp((ci-1.25)/.7,0.,1.));}`,
  spr: `attribute vec3 v;attribute vec2 uv;uniform mat3 M;uniform vec3 Z;uniform vec2 res;uniform float sc;varying vec2 U;varying float z,al2;void main(){U=uv;al2=dot(v,Z);vec3 q=M*v;z=q.z;float k=2.*sc/(1.+max(q.z,-.9));gl_Position=vec4(q.xy*k/(res*.5),0.,1.);}`,
  disc: `attribute vec2 p;uniform vec2 c,res;uniform float r;varying vec2 q;void main(){q=p;gl_Position=vec4((c+p*r)/(res*.5),0.,1.);}`,
};
const FS = {
  bg: `uniform mat3 M;uniform vec3 Z,Nn,Sun;uniform vec2 res;uniform float sc,dpr,mw,mwU,bandK,gnd,ar,tw,glow,sunA;uniform vec3 c0,c1;uniform sampler2D tex,band;${HILL}
void main(){vec2 x=(gl_FragCoord.xy/dpr-res*.5)/sc;float q=dot(x,x)*.25;vec3 d=vec3(x/(1.+q),(1.-q)/(1.+q));vec3 e=d*M;
float s=dot(e,Z);vec2 u=vec2(.5-atan(e.y,e.x)/6.2831853,.5-asin(clamp(e.z,-1.,1.))/3.14159265);
float h=pow(1.-clamp(s,0.,1.),2.6);vec3 col=mix(c0,c1,h);
vec3 sh=normalize(Sun-Z*dot(Sun,Z)+1e-5);vec3 eh=normalize(e-Z*s+1e-5);float az=max(dot(sh,eh),0.);
col+=tw*(vec3(.62,.36,.42)*pow(az,2.5)*exp(-max(s,0.)*7.)+vec3(.12,.1,.2)*exp(-max(s,0.)*4.));
if(sunA>-.02)col+=vec3(1.,.9,.7)*pow(max(dot(e,Sun),0.),180.)*.35;
vec3 g=texture2D(tex,u).rgb;float mk=s<0.?mwU:mw;col+=g*g*mk*.98+g*mk*.2;vec3 sk=vec3(.03,.07,.12)+g*g*mwU*.8+g*mwU*.16;sk=mix(sk,texture2D(band,u).rgb*.6,bandK);col=mix(col,texture2D(band,u).rgb,bandK);
col+=glow*vec3(.30,.34,.38)*exp(-max(s,0.)*5.);
if(gnd>.1){float A=asin(clamp(s,-1.,1.))*57.29578,az2=atan(dot(e,cross(Nn,Z)),dot(e,Nn))*57.29578;float px=57.3/sc;
float h1=hillAt(az2)*1.15,h2=hillAt(mod(az2+250.,360.)-180.)*.45;
vec3 far=mix(vec3(.066,.125,.205),c1*.62,.35),nr=mix(vec3(.032,.066,.115),c1*.3,.25);
float se=gnd>.75?0.:1.;vec3 deep=nr*mix(1.,.55,clamp(-A/40.,0.,1.));deep=mix(deep,sk,se*smoothstep(.3,-7.,A)*.8);col=mix(col,far,smoothstep(px,-px,A-h1));col=mix(col,deep,smoothstep(px,-px,A-h2));col+=se*vec3(.1,.17,.155)*exp(-abs(A)*max(1.6,sc/57.3*.55));}
gl_FragColor=ar>.5?vec4(0.):vec4(col,1.);}`,
  star: `varying vec3 col;varying float a,big;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;float r=sqrt(d);
float core=exp(-d*mix(9.,26.,big)),halo=big*.42*pow(1.-r,3.);float ray=big*.35*(exp(-abs(p.x)*26.)+exp(-abs(p.y)*26.))*pow(1.-r,4.);float i=(core*1.5+halo+ray)*a;gl_FragColor=vec4(mix(col,vec3(1.),core*.55)*i,i);}`,
  spr: `uniform sampler2D tex;uniform float al,mono,gnd;uniform vec4 box;varying vec2 U;varying float z,al2;void main(){if(z<-.5||(gnd>.75&&al2<.018))discard;float dm=gnd>.1&&al2<0.?.6:1.;vec3 c=texture2D(tex,U).rgb;vec2 q=(U-box.xy)/box.zw*2.-1.;
if(mono>.5){float l=c.r;gl_FragColor=vec4(vec3(.62,.93,.86)*l*al*dm,0.);}else{float f=smoothstep(1.,.62,length(q));gl_FragColor=vec4(max(c-.045,0.)*f*al*dm,0.);}}`,
  disc: `uniform sampler2D tex;uniform vec4 box;uniform vec3 R,U_,F,N,P,S;uniform float amb,ring,k,px,isSun,dim;varying vec2 q;
void main(){vec2 p=q*k;float d=dot(p,p);vec3 col=vec3(0.);float al=0.;float zs=1e3;
if(isSun>.5){float r=sqrt(d);float e=smoothstep(1.+px,1.-px,r);float g=exp(-max(r-1.,0.)*1.6)*.8*smoothstep(k,k*.4,r);gl_FragColor=vec4(vec3(1.,.93,.76)*e+vec3(1.,.8,.5)*g*(1.-e),max(e,g*.6))*dim;return;}
if(d<1.+px*2.){float dd=min(d,.9999);vec3 n=normalize(R*p.x+U_*p.y-F*sqrt(1.-dd));zs=-sqrt(1.-dd);vec3 Q=cross(N,P);float la=asin(clamp(dot(n,N),-1.,1.)),lo=atan(dot(n,Q),dot(n,P));
vec2 t=vec2(fract(.5+lo/6.2831853),.5-la/3.14159265);col=texture2D(tex,box.xy+clamp(t,.004,.996)*box.zw).rgb;float l=dot(n,S);col*=mix(amb,1.,smoothstep(-.04,.22,l)*(.55+.45*clamp(l,0.,1.)));al=smoothstep(1.+px,1.-px,sqrt(d));}
if(ring>.5){float fn=dot(F,N);if(abs(fn)>.004){float t=-(p.x*dot(R,N)+p.y*dot(U_,N))/fn;float rr=length(R*p.x+U_*p.y+F*t);float in_=smoothstep(1.24,1.3,rr)*smoothstep(2.27,2.24,rr);float cas=1.-.9*smoothstep(1.93,1.96,rr)*smoothstep(2.05,2.02,rr);float a=in_*cas*(rr<1.52?.35:.88);if(a>0.&&(al<.5||t<zs)){vec3 rc=vec3(.87,.79,.63)*(.75+.25*sin(rr*60.));col=mix(col,rc,a);al=max(al,a);}}}
gl_FragColor=vec4(col*al,al)*vec4(vec3(dim),1.);}`,
};
export function makeGL(cv) {
  const gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const prog = n => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, PRE + VS[n]], [gl.FRAGMENT_SHADER, PRE + FS[n]]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(n + ' ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const q = gl.getActiveAttrib(p, i); a[q.name] = gl.getAttribLocation(p, q.name); } return { p, u, a }; };
  const P = { bg: prog('bg'), star: prog('star'), spr: prog('spr'), disc: prog('disc') };
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const blank = (() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3)); return t; })();
  const HD = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096; const T = {}, wait = {}; let changed = () => { };
  function tex(n) { // 需要时才下载，后台解码，不卡主线程
    if (T[n] || (n === 'mw4' && wait[n])) return T[n]; if (!wait[n]) wait[n] = (async () => { const b = await (await fetch(`img/${n}.jpg`)).blob(); let im; try { im = await createImageBitmap(b); } catch { im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(b); }); } const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); const f = n === 'art' ? gl.LUMINANCE : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, im); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); im.close?.(); if (n === 'mw4') { const o = T.mw; T.mw = t; if (o) gl.deleteTexture(o); } else { T[n] = t; born[n] = performance.now(); if (n === 'mw' && HD) setTimeout(() => tex('mw4'), 1500); } changed(); })().catch(() => { wait[n] = null; }); return null;
  }
  const born = {}, fade = n => T[n] ? Math.min(1, (performance.now() - born[n]) / 700) : 0;
  let stars = null, deep = null, art = null, dso = null;
  const mesh = (items, N) => { const d = [], ix = []; for (const f of items) { const o = d.length / 5; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const r = f(i / N, j / N); d.push(...r); } const s = ix.length; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = o + j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } f.s = s; f.n = ix.length - s; } const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return { b: buf(new Float32Array(d)), ib, items }; };
  const api = {
    gl, tex, onChange: f => changed = f, busy: () => ['mw', 'art', 'dso', 'planets', api.band].some(n => n && T[n] && performance.now() - born[n] < 750), band: null, bandK: 0,
    setStars(L) { const f = new Float32Array(L.length * 5); L.forEach((s, i) => { f.set(s.v, i * 5); f[i * 5 + 3] = s.mag; f[i * 5 + 4] = s.ci; }); stars = { b: buf(f), mags: L.map(s => s.mag) }; },
    setDeep(u8, n, mags) { deep = { b: buf(u8), n, mags }; },
    setArt(list) { const S = 2560, H = 2304; art = mesh(list.map(([id, k, an]) => { // 三颗锚星定出仿射变换
        const V = an.map(a => unit(a[2], a[3])), [a, b, c] = an, det = a[0] * (b[1] - c[1]) - b[0] * (a[1] - c[1]) + c[0] * (a[1] - b[1]); const inv = [[(b[1] - c[1]) / det, (c[1] - a[1]) / det, (a[1] - b[1]) / det], [(c[0] - b[0]) / det, (a[0] - c[0]) / det, (b[0] - a[0]) / det], [(b[0] * c[1] - c[0] * b[1]) / det, (c[0] * a[1] - a[0] * c[1]) / det, (a[0] * b[1] - b[0] * a[1]) / det]];
        const f = (x, y) => { const w = [0, 1, 2].map(j => x * inv[0][j] + y * inv[1][j] + inv[2][j]); return [...norm([0, 1, 2].map(q => w[0] * V[0][q] + w[1] * V[1][q] + w[2] * V[2][q])), ((k % 10) * 256 + 2 + x * 252) / S, ((k / 10 | 0) * 256 + 2 + y * 252) / H]; }; f.id = id; const m = f(.5, .5); f.c = m.slice(0, 3); return f; }), 8); },
    setDso(list) { dso = mesh(list.map(([id, ra, de, fov], k) => { const c = unit(ra, de), e = norm([-Math.sin(ra * D2R), Math.cos(ra * D2R), 0]), n = cross(c, e), s = Math.tan(fov * D2R / 2), bx = [(k % 11) * 192 / 2112, (k / 11 | 0) * 192 / 2112, 192 / 2112, 192 / 2112]; const f = (x, y) => [...norm([0, 1, 2].map(q => c[q] + e[q] * s * (1 - 2 * x) + n[q] * s * (1 - 2 * y))), bx[0] + (x * .99 + .005) * bx[2], bx[1] + (y * .99 + .005) * bx[3]]; f.id = id; f.c = c; f.fov = fov; f.box = bx; return f; }), 2); },
    dsoItems: () => dso?.items, artItems: () => art?.items,
    draw(o) {
      const { W, H, dpr } = o, M = o.M.flat(), Mc = [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]]; gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); const bnd = (p, n, sz, st, of, ty = gl.FLOAT, nz = false) => { if (p.a[n] == null || p.a[n] < 0) return; gl.enableVertexAttribArray(p.a[n]); gl.vertexAttribPointer(p.a[n], sz, ty, nz, st, of); };
      const on = p => { gl.useProgram(p.p); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); return p.u; }, T0 = (u, t, i = 0) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t || blank); gl.uniform1i(u, i); };
      let p = P.bg, u = on(p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); bnd(p, 'p', 2, 0, 0); gl.uniformMatrix3fv(u.M, false, Mc); gl.uniform3fv(u.Z, o.Z); gl.uniform3fv(u.Nn, o.N); gl.uniform3fv(u.Sun, o.sun); gl.uniform2f(u.res, W, H); for (const k of ['sc', 'dpr', 'gnd', 'ar', 'tw', 'glow', 'sunA']) gl.uniform1f(u[k], +o[k]); gl.uniform3fv(u.c0, o.c0); gl.uniform3fv(u.c1, o.c1);
      const bt = api.band && tex(api.band); gl.uniform1f(u.bandK, bt ? fade(api.band) * .96 : 0); T0(u.tex, o.mw + o.mwU > .01 ? tex('mw') : null, 0); gl.uniform1f(u.mw, o.mw * fade('mw')); gl.uniform1f(u.mwU, o.mwU * fade('mw')); T0(u.band, bt, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      if (art && o.art > .01 && tex('art')) { p = P.spr; u = on(p); gl.bindBuffer(gl.ARRAY_BUFFER, art.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, art.ib); bnd(p, 'v', 3, 20, 0); bnd(p, 'uv', 2, 20, 12); gl.uniformMatrix3fv(u.M, false, Mc); gl.uniform2f(u.res, W, H); gl.uniform1f(u.sc, o.sc); T0(u.tex, T.art); gl.uniform1f(u.mono, 1); gl.uniform3fv(u.Z, o.Z); gl.uniform1f(u.gnd, +o.gnd); gl.uniform4f(u.box, 0, 0, 1, 1); for (const f of art.items) { if (dot(o.M[2], f.c) < -.25 || (o.gnd > .75 && dot(o.Z, f.c) < -.3)) continue; gl.uniform1f(u.al, o.artA(f.id) * o.art * fade('art')); gl.drawElements(gl.TRIANGLES, f.n, gl.UNSIGNED_SHORT, f.s * 2); } }
      if (dso && o.dso) { let go = null; for (const f of dso.items) { const px = f.fov * D2R * o.sc; if (px < 26 || dot(o.M[2], f.c) < .2 || (o.gnd > .75 && dot(o.Z, f.c) < 0)) continue; const c = 2 * o.sc / (1 + dot(o.M[2], f.c)); if (Math.abs(dot(o.M[0], f.c) * c) > W / 2 + px || Math.abs(dot(o.M[1], f.c) * c) > H / 2 + px) continue; if (go === null) { go = !!tex('dso'); if (!go) break; p = P.spr; u = on(p); gl.bindBuffer(gl.ARRAY_BUFFER, dso.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dso.ib); bnd(p, 'v', 3, 20, 0); bnd(p, 'uv', 2, 20, 12); gl.uniformMatrix3fv(u.M, false, Mc); gl.uniform2f(u.res, W, H); gl.uniform1f(u.sc, o.sc); T0(u.tex, T.dso); gl.uniform1f(u.mono, 0); gl.uniform3fv(u.Z, o.Z); gl.uniform1f(u.gnd, +o.gnd); } gl.uniform4fv(u.box, f.box); gl.uniform1f(u.al, Math.min(.82, (px - 26) / 60) * fade('dso')); gl.drawElements(gl.TRIANGLES, f.n, gl.UNSIGNED_SHORT, f.s * 2); } }
      o.under?.(Mc); gl.blendFunc(gl.ONE, gl.ONE);
      const nL = (a, m) => { let l = 0, h = a.length; while (l < h) { const k = (l + h) >> 1; a[k] <= m ? l = k + 1 : h = k; } return l; };
      const LX = Math.max(o.lim, o.limU); if (stars && LX > -2) { p = P.star; u = on(p); gl.uniformMatrix3fv(u.M, false, Mc); gl.uniform3fv(u.Z, o.Z); gl.uniform2f(u.res, W, H); for (const k of ['sa', 'sc', 'lim', 'limU', 'dpr', 't', 'gnd', 'zf']) gl.uniform1f(u[k], +o[k]); gl.bindBuffer(gl.ARRAY_BUFFER, stars.b); bnd(p, 'v', 3, 20, 0); bnd(p, 'm', 1, 20, 12); bnd(p, 'c', 1, 20, 16); gl.uniform1f(u.ms, 1); gl.uniform1f(u.cs, 1); gl.drawArrays(gl.POINTS, 0, nL(stars.mags, LX));
        if (deep && LX > 6.3) { gl.bindBuffer(gl.ARRAY_BUFFER, deep.b); bnd(p, 'v', 3, 10, 0, gl.SHORT, true); bnd(p, 'm', 1, 10, 6, gl.UNSIGNED_BYTE); bnd(p, 'c', 1, 10, 7, gl.UNSIGNED_BYTE); gl.uniform1f(u.ms, 1 / 12); gl.uniform1f(u.cs, .01); gl.drawArrays(gl.POINTS, 0, nL(deep.mags, LX * 12)); } }
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); p = P.disc; u = on(p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); bnd(p, 'p', 2, 0, 0); gl.uniform2f(u.res, W, H); for (const d of o.discs) { const t = d.sun ? blank : tex('planets'); if (!t) continue; T0(u.tex, t); gl.uniform4fv(u.box, d.box || [0, 0, 1, 1]); gl.uniform2f(u.c, d.x - W / 2, H / 2 - d.y); const k = d.sun ? 5 : d.ring ? 2.4 : 1.06; gl.uniform1f(u.k, k); gl.uniform1f(u.r, d.r * k); gl.uniform1f(u.px, .8 / d.r); gl.uniform1f(u.isSun, d.sun ? 1 : 0); gl.uniform1f(u.ring, d.ring ? 1 : 0); gl.uniform1f(u.amb, d.amb ?? .06); gl.uniform1f(u.dim, d.low ? .55 : 1); for (const [n, v] of [['R', d.R], ['U_', d.U], ['F', d.F], ['N', d.N], ['P', d.P], ['S', d.S]]) if (v && u[n]) gl.uniform3fv(u[n], v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    },
  };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); }); return api;
}
