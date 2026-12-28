/* ---------- time / greeting ---------- */
/* ---------- fonts (shared by Lyra and the journal; saved in the account) ---------- */
const FONTS={
  sans:['黑体','"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif','https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=block'],
  serif:['宋体','"Noto Serif SC","Songti SC",serif',''],
  wenkai:['文楷','"LXGW WenKai Screen","Kaiti SC","KaiTi",serif','https://cdn.jsdelivr.net/npm/lxgw-wenkai-screen-webfont@1.7.0/style.css'],
  xiaowei:['小薇','"ZCOOL XiaoWei","Noto Serif SC",serif','https://fonts.googleapis.com/css2?family=ZCOOL+XiaoWei&display=swap'],
  kuaile:['快乐体','"ZCOOL KuaiLe","Noto Sans SC",sans-serif','https://fonts.googleapis.com/css2?family=ZCOOL+KuaiLe&display=swap'],
  brush:['毛笔','"Ma Shan Zheng","Kaiti SC",serif','https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&display=swap'],
  hand:['手写','"Long Cang","Kaiti SC",cursive','https://fonts.googleapis.com/css2?family=Long+Cang&display=swap'],
  system:['系统','system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif','']
};
const BODY_FONTS=['sans','serif','wenkai','xiaowei','system'];
const HEAD_FONTS=['serif','sans','wenkai','xiaowei','kuaile','brush','hand'];
function loadFont(k){const f=FONTS[k];if(!f||!f[2]||document.querySelector(`link[data-font="${k}"]`))return;const l=document.createElement('link');l.rel='stylesheet';l.href=f[2];l.dataset.font=k;document.head.appendChild(l)}
loadFont('sans'); // default body font: built in on Apple devices, fetched elsewhere (files only download if the font is actually used)
function applyFonts(st){const r=document.documentElement.style;const b=FONTS[st&&st.bodyFont]?st.bodyFont:'sans',h=FONTS[st&&st.headFont]?st.headFont:'serif';loadFont(b);loadFont(h);r.setProperty('--bf',FONTS[b][1]);r.setProperty('--hf',FONTS[h][1])}
function fontChips(cur,list,attr,sample){return `<div class="chips wrapc fontc">${list.map(k=>{loadFont(k);return `<button class="chip" ${attr}="${k}" aria-pressed="${cur===k}" style="font-family:${FONTS[k][1].replace(/"/g,'&quot;')}">${FONTS[k][0]}${sample?` <small style="opacity:.6">${sample}</small>`:''}</button>`}).join('')}</div>`}

/* custom background: any colour becomes a full dark palette (kept dark so text stays readable) */
function hexHsl(h){const n=parseInt(h.slice(1),16);let r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let H=0,S=0;if(mx!==mn){const d=mx-mn;S=l>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60}return[H,S*100,l*100]}
const hsl=(h,s,l)=>`hsl(${h.toFixed(0)} ${Math.min(s,60).toFixed(0)}% ${l.toFixed(1)}%)`;
function bgPalette(hex){if(!/^#[0-9a-f]{6}$/i.test(hex||''))hex='#13233a';const [h,s0,l0]=hexHsl(hex),s=Math.min(s0,55);
  if(l0>55){const L=Math.min(Math.max(l0,84),97),sl=Math.min(s0,45);
    return{light:true,'--bg':hsl(h,sl,L),'--bg2':hsl(h,sl,L-4),'--card':hsl(h,sl,Math.min(99,L+(100-L)*.65)),'--card2':hsl(h,sl,L-2.5),'--line':hsl(h,sl*.8,L-13),'--bgG':hsl((h+38)%360,sl,L-5),'--ink':hsl(h,25,13),'--ink2':hsl(h,18,28),'--mut':hsl(h,12,42)}}
  const L=Math.min(Math.max(l0,5),24);
  return{'--bg':hsl(h,s,L),'--bg2':hsl(h,s,Math.max(3,L-3)),'--card':hsl(h,s,L+5),'--card2':hsl(h,s,L+8.5),'--line':hsl(h,s*.9,L+16),'--bgG':hsl((h+38)%360,s,Math.max(4,L-2))}}
function darkAcc(hex){const [h,s,l]=hexHsl(hex);return hsl(h,Math.max(s,45),Math.min(l,36))}
function shiftHex(h,d){const [H,S,L]=hexHsl(h);return `hsl(${H.toFixed(1)} ${S.toFixed(1)}% ${Math.max(2,Math.min(92,L+d)).toFixed(1)}%)`}
const bgAdjOf=st=>(st.bgAdj&&st.bgAdj[st.bg])||0;
function bgPaletteOf(st){if(st.bg==='custom')return bgPalette(st.bgColor);return null}
/* ---------- settings (saved in the encrypted account, synced) ---------- */
const ACCENTS=[['极光绿','#86d9c3'],['玫瑰','#e9b0c2'],['暖金','#e8c98e'],['冰蓝','#8fb8f0'],['薰衣草','#b9a4f0'],['珊瑚','#f0a08a']];
const BGS={night:['夜空',{'--bg':'#13233a','--bg2':'#0f1d32','--card':'#1a2c46','--card2':'#1f3452','--line':'#2b4364'}],
 deep:['深夜',{'--bg':'#0a0f1a','--bg2':'#070b14','--card':'#111827','--card2':'#162033','--line':'#22304a'}],
 slate:['石板',{'--bg':'#151a22','--bg2':'#10141b','--card':'#1d232d','--card2':'#242b37','--line':'#323b4a'}],
 ocean:['海洋',{'--bg':'#0c2230','--bg2':'#081a25','--card':'#112d3d','--card2':'#163a4d','--line':'#22506a'}],
 forest:['森林',{'--bg':'#0f1f1c','--bg2':'#0a1715','--card':'#16302a','--card2':'#1b3a33','--line':'#28524a'}],
 plum:['夜紫',{'--bg':'#1a1428','--bg2':'#130e1f','--card':'#231b36','--card2':'#2c2242','--line':'#3d3159'}]};
const MODS=[['sky','天气 · 日出日落'],['terminal','指令框'],['today','课表'],['trip','旅行倒计时'],['sites','我的'],['plans','计划'],['work','DDL'],['grades','成绩']];
const LOWER=['sites','plans','work','grades'];
const zoomOf=st=>Math.min(130,Math.max(75,+st.zoom||({s:92,m:100,l:110}[st.size]||100)));
const DEF_SET={id:'settings',accent:'#86d9c3',bg:'night',size:'m',headFont:'serif',bodyFont:'sans',loc:{name:'London',lat:51.5246,lng:-0.134,tz:'Europe/London'},clock24:true,unit:'C',name:'Lyra',order:LOWER.slice(),hidden:[]};
document.querySelectorAll('link[rel=stylesheet][media=print]').forEach(l=>{if(l.sheet)l.media='all';else l.addEventListener('load',()=>l.media='all')});
let SET=structuredClone(DEF_SET);
function inkFor(hex){const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return'#08261b';const n=parseInt(m[1],16),r=n>>16&255,g=n>>8&255,b=n&255;return(0.299*r+0.587*g+0.114*b)>150?'#0b1a24':'#ffffff'}
function cacheTheme(){try{const st=document.documentElement.style,v={};for(let i=0;i<st.length;i++){const k=st[i];if(k.startsWith('--'))v[k]=st.getPropertyValue(k)}
  localStorage.setItem('lyra-theme',JSON.stringify({v,c:['light','nostars','bggrad','sk-glass','sk-mag','sk-term','sk-paper','lay-auto','ss-card','lay-single','lay-panels','lay-compact','ss-icon','ss-list'].filter(c=>document.body.classList.contains(c)).join(' '),z:document.body.style.zoom||'',f:[...document.querySelectorAll('link[data-font]')].map(l=>l.href)}))}catch(e){}}
function applySettings(){
  const bc=document.body.classList;['lay-auto','lay-even','lay-single','lay-panels','lay-compact','ss-card','ss-icon','ss-list'].forEach(c=>bc.remove(c));bc.add('lay-'+(SET.layout||'auto'),'ss-'+(SET.siteStyle||'card'));bc.toggle('nomo',SET.motion==='off');['sk-glass','sk-mag','sk-term','sk-paper'].forEach(c=>bc.remove(c));if(SET.skin&&SET.skin!=='def')bc.add('sk-'+SET.skin);
  const st=document.documentElement.style;const a=/^#[0-9a-f]{6}$/i.test(SET.accent)?SET.accent:DEF_SET.accent;st.setProperty('--acc',a);st.setProperty('--accInk',inkFor(a));
  const P0=bgPaletteOf(SET);const B=P0||{...(BGS[SET.bg]||BGS.night)[1]};if(!P0){const ad=bgAdjOf(SET);if(ad)['--bg','--bg2','--card','--card2','--line'].forEach(k=>{B[k]=shiftHex(B[k],ad)});B['--hero']=B['--bg']}B['--bgG']=B['--bgG']||B['--bg2'];for(const k in B)if(k.startsWith('--'))st.setProperty(k,B[k]);if(!B.light)['--ink','--ink2','--mut'].forEach(k=>st.removeProperty(k));
  document.body.classList.toggle('light',!!B.light);if(B.light){st.setProperty('--acc',darkAcc(a));st.setProperty('--accInk','#ffffff')}if(SET.skin==='paper'){st.setProperty('--acc',darkAcc(a));st.setProperty('--accInk','#ffffff')}
  document.body.classList.toggle('nostars',SET.bgStars===false);document.body.classList.toggle('bggrad',!!SET.bgGrad);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',SET.bg==='custom'?(SET.bgColor||'#13233a'):B['--bg']);
  applyFonts(SET);
  const sz=(SET.skyZoom||100)/100;['#sky','#skymini'].forEach(q=>{const e=$(q);if(e)e.style.zoom=sz});
  const shw=$('#skyshow');if(shw){shw.hidden=!(SET.hidden||[]).includes('sky');shw.innerHTML=WX?`${wxSvg(wxDesc(WX.c,WX.day)[0])}${deg(WX.t)}`:'☁ 天气'}
  document.body.style.zoom=zoomOf(SET)/100;
  const hid=new Set(SET.hidden||[]);
  const el={sky:$('#sky'),terminal:$('#mod-terminal'),today:$('#mod-today'),trip:$('#trip'),sites:$('#sites-s'),plans:$('#plans-s'),work:$('#work-s'),grades:$('#grades-s')};
  for(const [k,e] of Object.entries(el))if(e)e.classList.toggle('modoff',hid.has(k));
  $('.hello')?.classList.toggle('nosky',hid.has('sky'));
  $('.top')?.classList.toggle('noterm',hid.has('terminal'));$('.top')?.classList.toggle('noside',hid.has('today')&&hid.has('trip'));
  const order=(SET.order||LOWER).filter(k=>LOWER.includes(k));for(const k of LOWER)if(!order.includes(k))order.push(k);
  order.forEach((k,i)=>{if(el[k])el[k].style.order=i});
  $('#lower')?.classList.toggle('nowork',hid.has('work'));
  applyFold();
  if(S.account)cacheTheme();
  $('#lower')?.setAttribute('data-plans-work',order.indexOf('work')===order.indexOf('plans')+1&&!hid.has('plans')&&!hid.has('work')?'pair':'');
}
/* entrance: the page's blocks rise in one after another */
/* the trip number counts up when the page opens; the score bars grow to their length */
function countIn(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const t=$('#trip .big')?.firstChild,m=t&&t.nodeType===3&&/^(\D*)(\d+)(.*)$/.exec(t.data);
  if(m){const N=+m[2],t0=performance.now(),D=Math.min(1100,450+N*30),full=t.data;t.data=m[1]+0+m[3];const f=n=>{if(!t.isConnected)return;const p=Math.min(1,(n-t0)/D);if(p<1){t.data=m[1]+Math.round(N*(1-(1-p)**3))+m[3];requestAnimationFrame(f)}else t.data=full};requestAnimationFrame(f);setTimeout(()=>{t.data=full},D+200)}
  document.querySelectorAll('#grades .gbar').forEach(b=>b.animate&&b.animate([{clipPath:'inset(0 100% 0 0 round 4px)'},{clipPath:'inset(0 0 0 0 round 4px)'}],{duration:900,delay:200,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}
function reveal(){if(SET.motion==='off')return;countIn();const els=[...document.querySelectorAll('.hello .hl>*, .hello>*:not(.hl):not(.lyra-bg), #mod-terminal, .side>.tile, #lower>section')].filter(e=>e.offsetParent);
  els.forEach((e,i)=>{e.style.setProperty('--i',Math.min(i,10));e.classList.remove('rv');void e.offsetWidth;e.classList.add('rv')});setTimeout(()=>els.forEach(e=>e.classList.remove('rv')),1600)}
let setT=null;
function saveSettings(){saveSettings.at=Date.now();const ev=window.event;if(ev&&ev.type==='click'&&document.startViewTransition&&SET.motion!=='off')document.startViewTransition(()=>applySettings());else applySettings();const i=S.meta.findIndex(m=>m.id==='settings');if(i<0)S.meta.push(SET);else S.meta[i]=SET;clearTimeout(setT);setT=setTimeout(()=>{saveSettings.at=Date.now();DB.put('meta',SET)},500)}
let setTab='look';try{setTab=localStorage.getItem('lyra-stab')||'look'}catch(e){}
function settingsModal(){
  const hid=new Set(SET.hidden||[]),order=(SET.order||LOWER);
  const modRow=(k,n,mv='')=>`<label class="sr"><span>${n}</span>${mv}<input type="checkbox" data-mod="${k}" ${hid.has(k)?'':'checked'}></label>`;
  const lowerRows=order.map((k,i)=>modRow(k,MODS.find(m=>m[0]===k)[1],`<button class="ib2" data-up="${k}" ${i?'':'disabled'} aria-label="上移">↑</button><button class="ib2" data-down="${k}" ${i<order.length-1?'':'disabled'} aria-label="下移">↓</button>`)).join('');
  const topRows=MODS.filter(m=>!LOWER.includes(m[0])).map(([k,n])=>modRow(k,n)).join('');
  modal(`<div class="sethd"><h3>设置</h3><button data-a="no">完成</button></div>
  <div class="stabs" role="tablist"><button data-stab="look" role="tab" aria-selected="${setTab==='look'}">外观</button><button data-stab="lay" role="tab" aria-selected="${setTab==='lay'}">版式</button><button data-stab="text" role="tab" aria-selected="${setTab==='text'}">文字</button><button data-stab="gen" role="tab" aria-selected="${setTab==='gen'}">通用</button><button data-stab="acct" role="tab" aria-selected="${setTab==='acct'}">账号</button></div>
  <div class="stab" data-p="look">
<div class="setg"><h4>风格</h4><div class="skinpick"><button data-skin="def" aria-pressed="${(SET.skin||'def')==='def'}"><i style="background:linear-gradient(160deg,#16243a,#0f1a2b);color:#8fd6c0">Aa</i><span>默认</span></button><button data-skin="glass" aria-pressed="${(SET.skin||'def')==='glass'}"><i style="background:radial-gradient(circle at 25% 30%,#7fe0c4aa,transparent 55%),radial-gradient(circle at 80% 70%,#b49cffaa,transparent 55%),#121c2e;color:#fff">◐</i><span>玻璃</span></button><button data-skin="mag" aria-pressed="${(SET.skin||'def')==='mag'}"><i style="background:#111a28;color:#fff;font-family:var(--hf);font-style:italic;font-size:24px;font-weight:900">01</i><span>杂志</span></button><button data-skin="term" aria-pressed="${(SET.skin||'def')==='term'}"><i style="background:#08110d;color:#6dfcb0;font-family:JetBrains Mono,monospace;font-size:15px">&gt;_</i><span>终端</span></button><button data-skin="paper" aria-pressed="${(SET.skin||'def')==='paper'}"><i style="background:#f2ece0 radial-gradient(circle at 1px 1px,rgba(80,60,30,.2) 1px,transparent 0) 0 0/10px 10px;color:#2b2620;font-family:var(--hf)">纸</i><span>纸张</span></button></div></div>
  <div class="setg"><h4>主题色</h4><div class="sw2">${ACCENTS.map(([n,c])=>`<button data-acc="${c}" style="--c:${c}" aria-pressed="${SET.accent===c}" title="${n}"><i></i><span>${n}</span></button>`).join('')}<label class="cust"><input type="color" id="accC" value="${esc(SET.accent)}"><span>自定义</span></label></div></div>
  <div class="setg"><h4>背景</h4><div class="chips wrapc">${Object.entries(BGS).map(([k,[n,v]])=>`<button class="chip" data-bg="${k}" aria-pressed="${SET.bg===k}"><span class="dot" style="background:${v['--card2']};outline:1px solid ${v['--line']}"></span>${n}</button>`).join('')}${[['米白','#f4f1ea'],['雾蓝','#e6edf6'],['樱粉','#f8ebee'],['薄荷','#e6f3ec'],['奶茶','#eee3d6']].map(([n,c])=>`<button class="chip" data-bgc="${c}" aria-pressed="${SET.bg==='custom'&&SET.bgColor===c}"><span class="dot" style="background:${c};outline:1px solid #0003"></span>${n}</button>`).join('')}<label class="chip cbg" aria-pressed="${SET.bg==='custom'}"><input type="color" id="bgC" value="${esc(SET.bgColor||'#1a2440')}">自定义颜色</label></div>
    <div class="chips wrapc" style="margin-top:4px"><button class="chip" data-bgstars="1" aria-pressed="${SET.bgStars!==false}">星点</button><button class="chip" data-bggrad="1" aria-pressed="${!!SET.bgGrad}">渐变</button></div>${SET.bg!=='custom'&&BGS[SET.bg]?`<h4 style="margin-top:12px">亮度 <span class="sethint" id="bgAdjV" style="font-weight:400">${bgAdjOf(SET)>0?'+':''}${bgAdjOf(SET)}</span> <button class="chip" data-bgadjreset="1" style="margin-left:8px">恢复</button></h4><input type="range" id="bgAdj" min="-8" max="14" step="1" value="${bgAdjOf(SET)}" style="width:100%;accent-color:var(--acc)" aria-label="背景亮度">`:''}
    </div>
  </div>
  <div class="stab" data-p="lay">
  <div class="setg"><h4>版式</h4><div class="laypick"><button data-lay="auto" aria-pressed="${(SET.layout||'auto')==='auto'}"><svg viewBox="0 0 60 40"><rect x="4" y="4" width="24" height="21" rx="3" fill="currentColor" opacity="0.8"/><rect x="32" y="4" width="24" height="9" rx="2" fill="currentColor" opacity="0.55"/><rect x="32" y="16" width="24" height="9" rx="2" fill="currentColor" opacity="0.55"/><rect x="4" y="28" width="52" height="9" rx="2" fill="currentColor" opacity="0.55"/></svg>拼贴</button><button data-lay="even" aria-pressed="${SET.layout==='even'}"><svg viewBox="0 0 60 40"><rect x="4" y="4" width="24" height="9" rx="2" fill="currentColor" opacity="0.55"/><rect x="32" y="4" width="24" height="9" rx="2" fill="currentColor" opacity="0.55"/><rect x="4" y="16" width="24" height="9" rx="2" fill="currentColor" opacity="0.55"/><rect x="32" y="16" width="24" height="9" rx="2" fill="currentColor" opacity="0.55"/><rect x="4" y="28" width="24" height="9" rx="2" fill="currentColor" opacity="0.55"/><rect x="32" y="28" width="24" height="9" rx="2" fill="currentColor" opacity="0.55"/></svg>整齐</button><button data-lay="single" aria-pressed="${(SET.layout||'auto')==='single'}"><svg viewBox="0 0 60 40"><rect x="14" y="4" width="32" height="7" rx="2" fill="currentColor" opacity="0.8"/><rect x="14" y="14" width="32" height="7" rx="2" fill="currentColor" opacity="0.55"/><rect x="14" y="24" width="32" height="6" rx="2" fill="currentColor" opacity="0.55"/><rect x="14" y="33" width="32" height="4" rx="2" fill="currentColor" opacity="0.55"/></svg>单栏</button><button data-lay="panels" aria-pressed="${(SET.layout||'auto')==='panels'}"><svg viewBox="0 0 60 40"><rect x="3" y="3" width="54" height="15" rx="4" fill="none" stroke="currentColor" opacity=".7"/><rect x="7" y="7" width="12" height="7" rx="2" fill="currentColor" opacity="0.55"/><rect x="22" y="7" width="12" height="7" rx="2" fill="currentColor" opacity="0.55"/><rect x="37" y="7" width="12" height="7" rx="2" fill="currentColor" opacity="0.55"/><rect x="3" y="21" width="26" height="16" rx="4" fill="none" stroke="currentColor" opacity=".7"/><rect x="31" y="21" width="26" height="16" rx="4" fill="none" stroke="currentColor" opacity=".7"/></svg>卡片</button><button data-lay="compact" aria-pressed="${(SET.layout||'auto')==='compact'}"><svg viewBox="0 0 60 40"><rect x="4" y="4" width="12" height="5" rx="2" fill="currentColor" opacity="0.8"/><rect x="18" y="4" width="12" height="5" rx="2" fill="currentColor" opacity="0.8"/><rect x="32" y="4" width="12" height="5" rx="2" fill="currentColor" opacity="0.8"/><rect x="46" y="4" width="12" height="5" rx="2" fill="currentColor" opacity="0.8"/><rect x="4" y="12" width="52" height="4" rx="2" fill="currentColor" opacity="0.45"/><rect x="4" y="18" width="52" height="4" rx="2" fill="currentColor" opacity="0.45"/><rect x="4" y="24" width="52" height="4" rx="2" fill="currentColor" opacity="0.45"/><rect x="4" y="30" width="52" height="4" rx="2" fill="currentColor" opacity="0.45"/><rect x="4" y="36" width="52" height="4" rx="2" fill="currentColor" opacity="0.45"/></svg>紧凑</button></div><h4 style="margin-top:14px">网站样式</h4><div class="laypick"><button data-ss="card" aria-pressed="${(SET.siteStyle||'card')==='card'}"><svg viewBox="0 0 60 40"><rect x="4" y="8" width="16" height="10" rx="2" fill="currentColor" opacity="0.55"/><rect x="22" y="8" width="16" height="10" rx="2" fill="currentColor" opacity="0.55"/><rect x="40" y="8" width="16" height="10" rx="2" fill="currentColor" opacity="0.55"/><rect x="4" y="22" width="16" height="10" rx="2" fill="currentColor" opacity="0.55"/><rect x="22" y="22" width="16" height="10" rx="2" fill="currentColor" opacity="0.55"/><rect x="40" y="22" width="16" height="10" rx="2" fill="currentColor" opacity="0.55"/></svg>卡片</button><button data-ss="icon" aria-pressed="${(SET.siteStyle||'card')==='icon'}"><svg viewBox="0 0 60 40"><rect x="6" y="6" width="9" height="9" rx="3" fill="currentColor" opacity=".7"/><rect x="5" y="17" width="11" height="2" rx="2" fill="currentColor" opacity="0.4"/><rect x="6" y="22" width="9" height="9" rx="3" fill="currentColor" opacity=".7"/><rect x="5" y="33" width="11" height="2" rx="2" fill="currentColor" opacity="0.4"/><rect x="19" y="6" width="9" height="9" rx="3" fill="currentColor" opacity=".7"/><rect x="18" y="17" width="11" height="2" rx="2" fill="currentColor" opacity="0.4"/><rect x="19" y="22" width="9" height="9" rx="3" fill="currentColor" opacity=".7"/><rect x="18" y="33" width="11" height="2" rx="2" fill="currentColor" opacity="0.4"/><rect x="32" y="6" width="9" height="9" rx="3" fill="currentColor" opacity=".7"/><rect x="31" y="17" width="11" height="2" rx="2" fill="currentColor" opacity="0.4"/><rect x="32" y="22" width="9" height="9" rx="3" fill="currentColor" opacity=".7"/><rect x="31" y="33" width="11" height="2" rx="2" fill="currentColor" opacity="0.4"/><rect x="45" y="6" width="9" height="9" rx="3" fill="currentColor" opacity=".7"/><rect x="44" y="17" width="11" height="2" rx="2" fill="currentColor" opacity="0.4"/><rect x="45" y="22" width="9" height="9" rx="3" fill="currentColor" opacity=".7"/><rect x="44" y="33" width="11" height="2" rx="2" fill="currentColor" opacity="0.4"/></svg>图标</button><button data-ss="list" aria-pressed="${(SET.siteStyle||'card')==='list'}"><svg viewBox="0 0 60 40"><rect x="6" y="6" width="5" height="5" rx="1.5" fill="currentColor" opacity=".7"/><rect x="14" y="7" width="38" height="3" rx="2" fill="currentColor" opacity="0.45"/><rect x="6" y="14" width="5" height="5" rx="1.5" fill="currentColor" opacity=".7"/><rect x="14" y="15" width="38" height="3" rx="2" fill="currentColor" opacity="0.45"/><rect x="6" y="22" width="5" height="5" rx="1.5" fill="currentColor" opacity=".7"/><rect x="14" y="23" width="38" height="3" rx="2" fill="currentColor" opacity="0.45"/><rect x="6" y="30" width="5" height="5" rx="1.5" fill="currentColor" opacity=".7"/><rect x="14" y="31" width="38" height="3" rx="2" fill="currentColor" opacity="0.45"/></svg>列表</button></div><h4 style="margin-top:14px">动画</h4><div class="chips wrapc"><button class="chip" data-mo="on" aria-pressed="${SET.motion!=='off'}">开</button><button class="chip" data-mo="off" aria-pressed="${SET.motion==='off'}">关</button></div></div>
  <div class="setg"><h4>模块</h4><div class="slist">${topRows}</div><div class="slist">${lowerRows}</div></div>
  </div>
  <div class="stab" data-p="text">
  <div class="setg"><h4>字体</h4><p class="sethint" style="margin:0 0 4px">正文</p>${fontChips(SET.bodyFont||'sans',BODY_FONTS,'data-bf','今天')}<p class="sethint" style="margin:8px 0 4px">标题</p>${fontChips(SET.headFont||'serif',HEAD_FONTS,'data-hf','你好')}</div>
  <div class="setg"><h4>缩放 <span class="sethint" id="zoomV" style="font-weight:400">${zoomOf(SET)}%</span></h4><input type="range" id="zoomR" min="75" max="130" step="5" value="${zoomOf(SET)}" style="width:100%;accent-color:var(--acc)" aria-label="缩放">
    <h4 style="margin-top:12px">天气模块 <span class="sethint" id="skyzV" style="font-weight:400">${SET.skyZoom||100}%</span></h4><input type="range" id="skyzR" min="70" max="140" step="5" value="${SET.skyZoom||100}" style="width:100%;accent-color:var(--acc)" aria-label="天气模块缩放"></div>
  </div>
  <div class="stab" data-p="gen">
  <div class="setg"><h4>地点</h4><div class="slist"><div class="sr"><span>现在</span><em>${esc(loc().name)}</em></div>${herePlace()?`<div class="sr"><span>平时</span><em>${esc((SET.loc||DEF_SET.loc).name)}</em></div>`:''}<label class="sr"><span>跟着我走</span><input type="checkbox" data-follow="1" ${followOn()?'checked':''}></label><button class="sr go" data-act="geo" type="button">定位到现在的城市</button></div>
    <form class="addrow" id="locF" style="margin-top:10px"><input type="text" id="locQ" placeholder="搜索城市" aria-label="搜索城市"><button class="btn line" type="submit">搜索</button></form><div id="locR"></div></div>
  <div class="setg"><h4>显示</h4><div class="slist"><div class="sr"><span>时间</span><span class="sseg"><button data-c24="1" aria-pressed="${SET.clock24}">24 小时</button><button data-c24="0" aria-pressed="${!SET.clock24}">12 小时</button></span></div><div class="sr"><span>温度</span><span class="sseg"><button data-unit="C" aria-pressed="${SET.unit!=='F'}">°C</button><button data-unit="F" aria-pressed="${SET.unit==='F'}">°F</button></span></div><label class="sr"><span>怎么称呼你</span><input type="text" id="setName" value="${esc(SET.name||'')}" maxlength="20"></label></div></div>
  </div>
  <div class="stab" data-p="acct">
  <div class="setg"><h4>${esc(S.account?.name||'账号')}</h4><div class="slist"><div class="sr"><span>同步</span><button class="sync" id="syncM" data-act="sync" type="button"></button></div><label class="sr"><span>自动锁定</span>${AutoLock.html()}</label><button class="sr go" data-a="pw">修改密码</button></div></div>
  <div class="setg"><h4>备份</h4><div class="slist"><button class="sr go" data-a="backups"><span>自动备份</span><em>每周</em></button><button class="sr go" data-a="export">导出</button><button class="sr go" data-a="import">导入</button></div></div>
  <div class="setg"><h4>关于</h4><div class="slist"><button class="sr go" data-a="log">更新日志</button><button class="sr go" data-a="upd"><span>检查更新</span><em>${buildLabel()}</em></button><button class="sr go" data-a="reset">恢复默认外观</button></div></div>
  <div class="slist"><button class="sr bad" data-a="out">退出登录</button></div><input type="file" id="impF" accept=".json,application/json" hidden>
  </div>`);
  $('#box').classList.add('wide');$('#box').dataset.tab=setTab;renderSync();
  const re=()=>{const y=$('#box').scrollTop;settingsModal();$('#box').scrollTop=y};
  $('#box').onclick=async e=>{const t=e.target.closest('button,input[type=checkbox]');if(!t)return;const d=t.dataset;
    if(d.stab){setTab=d.stab;try{localStorage.setItem('lyra-stab',setTab)}catch(e){}$('#box').dataset.tab=setTab;$('#box').querySelectorAll('[data-stab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.stab===setTab));$('#box').scrollTop=0;return}
    if(d.a==='no')return closeModal();if(['pw','backups','export','import','out'].includes(d.a))return acctAct(d.a);if(d.a==='log')return changelog();if(d.a==='upd')return forceUpdate();
    if(d.a==='reset'){if(!(await askConfirm('外观和版式都恢复默认？','恢复')))return settingsModal();SET={...structuredClone(DEF_SET)};saveSettings();renderAll();loadWeather(true);return re()}
    if(d.acc){SET.accent=d.acc;saveSettings();return re()}
    if(d.bg){SET.bg=d.bg;saveSettings();return re()}
    if(d.bgc){SET.bg='custom';SET.bgColor=d.bgc;saveSettings();return re()}
    if(d.skin){SET.skin=d.skin;saveSettings();return re()}if(d.lay){SET.layout=d.lay;saveSettings();return re()}if(d.ss){SET.siteStyle=d.ss;saveSettings();return re()}if(d.mo){SET.motion=d.mo;saveSettings();return re()}
    if(d.bgstars){SET.bgStars=SET.bgStars===false;saveSettings();return re()}
    if(d.bgadjreset){if(SET.bgAdj)delete SET.bgAdj[SET.bg];saveSettings();return re()}
    if(d.bggrad){SET.bgGrad=!SET.bgGrad;saveSettings();return re()}
    if(d.hf){SET.headFont=d.hf;saveSettings();return re()}
    if(d.bf){SET.bodyFont=d.bf;saveSettings();return re()}
    if(d.size){SET.size=d.size;saveSettings();return re()}
    if(d.c24){SET.clock24=d.c24==='1';saveSettings();tick();renderSky();return re()}
    if(d.unit){SET.unit=d.unit;saveSettings();renderSky();return re()}
    if(d.mod){const h=new Set(SET.hidden||[]);t.checked?h.delete(d.mod):h.add(d.mod);SET.hidden=[...h];saveSettings();return}
    if(d.up||d.down){const k=d.up||d.down,o=(SET.order||LOWER).slice(),i=o.indexOf(k),j=d.up?i-1:i+1;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];SET.order=o;saveSettings();return re()}
    if(d.follow){try{followOn()?localStorage.setItem('lyra-follow','0'):localStorage.removeItem('lyra-follow')}catch(e){}WX=null;tick();renderSky();loadWeather();followTz();return re()}
    if(d.pick){const r=JSON.parse(d.pick);SET.loc=r;if(herePlace()||r.tz!==devTz())try{localStorage.setItem('lyra-follow','0')}catch(e){}WX=null;saveSettings();tick();renderSky();loadWeather(true);toast('地点已改为 '+r.name);return re()}
    if(d.act==='geo')return locateMe(false,()=>{if($('#locF'))re()});
  };
  $('#bgAdj')&&($('#bgAdj').oninput=e=>{(SET.bgAdj=SET.bgAdj||{})[SET.bg]=+e.target.value;$('#bgAdjV').textContent=(+e.target.value>0?'+':'')+e.target.value;saveSettings()});
  $('#accC').oninput=e=>{SET.accent=e.target.value;saveSettings()};
  $('#bgC').oninput=e=>{SET.bg='custom';SET.bgColor=e.target.value;saveSettings();document.querySelectorAll('[data-bg]').forEach(b=>b.setAttribute('aria-pressed','false'));$('.cbg')?.setAttribute('aria-pressed','true')};
  $('#skyzR').oninput=e=>{SET.skyZoom=+e.target.value;$('#skyzV').textContent=SET.skyZoom+'%';saveSettings()};
  $('#zoomR').oninput=e=>{SET.zoom=+e.target.value;$('#zoomV').textContent=SET.zoom+'%';saveSettings()};
  $('#setName').oninput=e=>{SET.name=e.target.value.trim().slice(0,20);saveSettings();tick()};
  $('#locF').onsubmit=async e=>{e.preventDefault();const q=$('#locQ').value.trim();if(!q)return;$('#locR').innerHTML='<div class="empty"><span class="spin"></span> 搜索中…</div>';
    try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);const j=await r.json();const L=(j.results||[]).filter(x=>x.timezone);
      $('#locR').innerHTML=L.length?L.map(x=>`<button class="locr" data-pick="${esc(JSON.stringify({name:x.name,lat:+x.latitude.toFixed(4),lng:+x.longitude.toFixed(4),tz:x.timezone}))}"><b>${esc(x.name)}</b> <span>${esc([x.admin1,x.country].filter(Boolean).join(', '))}</span></button>`).join(''):'<div class="empty">没找到</div>'}
    catch(err){$('#locR').innerHTML='<div class="empty">暂时搜不了</div>'}};
}

/* ---------- sync status + realtime ---------- */
const SY={pending:0,last:null,err:false,retry:[]};
function track(fn){SY.pending++;renderSync();return fn().then(r=>{SY.last=Date.now();SY.err=false;return r},e=>{SY.err=true;SY.retry.push(fn);throw e}).finally(()=>{SY.pending--;renderSync()})}
async function retrySync(){const q=SY.retry.splice(0);SY.err=false;renderSync();for(const fn of q){try{await track(fn)}catch(e){}}}
function renderSync(){const el=$('#sync');if(!el)return;const local=S.mode==='local'||S.mode==='memory';
  let t,c='';if(!navigator.onLine||OFFLINE){t='离线 · 联网后自动同步';c='warn'}else if(SY.err){t='同步失败 · 点这里重试';c='bad'}else if(SY.pending||pendingCount()){t='同步中…';c='busy'}
  else t=local?'只存在这台设备':`已同步${SY.last?' · '+new Date(SY.last).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):''}`;
  const m=$('#syncM');if(m){m.className='sync '+c;m.textContent=t}el.className='sync '+c;el.textContent=t;el.title=S.mode==='supa'?'云端（Supabase），内容加密':S.mode==='cloud'?'Claude 账户里的私人数据库，内容加密':'只保存在这个浏览器'}
addEventListener('online',()=>{OFFLINE=false;renderSync();retrySync();if(S.account)enterAccount(S.account,S.key,false,true)});addEventListener('offline',renderSync);
let RT=null;
async function startRealtime(){if(S.mode!=='supa'||!sb||RT)return;let uid=null;try{uid=(await sb.auth.getUser()).data.user.id}catch(e){}if(!uid)return;S.uid=uid;
  const kinds=Object.fromEntries(Object.entries(HK).map(([k,v])=>[v,k]));
  RT=sb.channel('lyra-'+uid).on('postgres_changes',{event:'*',schema:'public',table:'records',filter:'user_id=eq.'+uid},async p=>{
      const row=p.eventType==='DELETE'?p.old:p.new;const k=kinds[row&&row.kind];if(!k)return;
      if(k==='meta'&&row.id==='settings'&&Date.now()-(saveSettings.at||0)<4000)return;
      if(p.eventType==='DELETE')S[k]=S[k].filter(x=>x.id!==row.id);
      else{const o=await Store.dec(p.new);if(!o)return;const i=S[k].findIndex(x=>x.id===o.id);if(i<0)S[k].push(o);else if(JSON.stringify(S[k][i])===JSON.stringify(o))return;else S[k][i]=o}
      SY.last=Date.now();deriveMeta();applySettings();renderAll();renderSync()})
    .on('postgres_changes',{event:'*',schema:'public',table:'inbox',filter:'user_id=eq.'+uid},()=>loadInbox())
    .subscribe()}
