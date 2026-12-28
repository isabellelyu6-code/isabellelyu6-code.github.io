/* ---------- insights ---------- */
/* ---------- fun bits in 回顾: heat map, when you write, favourite words, records, random memory ---------- */
const STOPW=new Set('一个 一下 一些 一样 一直 一点 一起 不是 不会 不过 不要 东西 为什么 之后 也是 了一 什么 今天 他们 以后 但是 你们 其实 出来 别的 到了 只是 可以 可能 然后 现在 我们 所以 时候 是不是 有点 有些 没有 然后 真的 自己 觉得 还是 这个 这么 这样 那个 那么 那些 就是 因为 如果 已经 感觉 知道 怎么 起来 还有 不能 不知道 一天 这些 而且 虽然 应该 开始 这种 他的 我的 你的 她的 一次 好像 好多 很多 比较 非常 特别 哈哈 哈哈哈 时间 不行 不了 不了 这是 那是 还在 一直在 一个人 的话 的时候 以前 之前 后来 最后 每天 明天 昨天 早上 晚上 中午 下午 上午'.split(' '));
/* days from the first entry to today (for the 全部 view) */
const spanDays=ys=>{if(!ys.length)return 1;const f=ys.reduce((a,e)=>e.date<a?e.date:a,ys[0].date);return Math.max(1,Math.round((new Date()-parseDate(f))/864e5)+1)};
let funCache=null;
function funBits(ys){if(!ys.length)return'';const key=S.year+':'+ys.length+':'+ys.reduce((a,e)=>a+(e.body||'').length,0);
  if(funCache&&funCache.key===key)return funCache.html;
  /* the heavy part (word counts over every entry) is built a moment later so the page itself appears at once */
  clearTimeout(funBits.t);funBits.t=setTimeout(()=>{funCache={key,html:funBuild(ys)};const el=$('#funSlot');if(el&&S.view==='insights')el.outerHTML=funCache.html},40);
  return '<div id="funSlot" style="min-height:220px"></div>'}
function funBuild(ys){
  const ALL=S.year==='all';
  const wd=e=>words((e.title||'')+(e.body||''));
  /* heat map */
  const per={};ys.forEach(e=>{const k=e.date.slice(0,10);per[k]=(per[k]||0)+wd(e)});const vals=Object.values(per).sort((a,b)=>a-b);const q=p=>vals[Math.floor((vals.length-1)*p)]||1;
  const lv=n=>!n?0:n<=q(.25)?1:n<=q(.5)?2:n<=q(.8)?3:4;
  const heatYear=y=>{const start=new Date(y,0,1),end=y===new Date().getFullYear()?new Date():new Date(y,11,31);
  /* one strip, a column per week; on narrow screens the same year is split into two half-year rows */
  const strip=(s0,e0,cls)=>{const o=(s0.getDay()+6)%7,nc=Math.ceil((o+Math.round((e0-s0)/864e5)+1)/7);let ml='',cs='';
    for(let m=s0.getMonth();m<12;m++){const d1=new Date(y,m,1);if(d1>e0)break;const col=Math.floor((o+Math.round((d1-s0)/864e5))/7);if(col<=nc-3||m===s0.getMonth())ml+=`<span style="grid-column:${col+1}/span 3">${m+1}月</span>`}
    for(let i=0;i<o;i++)cs+='<i class="hx"></i>';
    for(let d=new Date(s0);d<=e0;d.setDate(d.getDate()+1)){const k=dayKey(d),n=per[k]||0;cs+=n?`<button class="hl${lv(n)}" data-day="${k}" title="${d.getMonth()+1}/${d.getDate()} · ${n} 字"></button>`:`<i class="h0" title="${d.getMonth()+1}/${d.getDate()}"></i>`}
    return`<div class="hs ${cls}" style="--n:${nc}"><div class="heatm">${ml}</div><div class="heat">${cs}</div></div>`};
  const mid=new Date(y,6,1),h1e=end<mid?end:new Date(y,5,30);
  const halves=strip(start,h1e,'hhalf')+(end>=mid?strip(mid,end,'hhalf'):'');
  return `${ALL?`<div class="muted" style="margin:10px 0 2px;font-size:13px">${y}</div>`:''}${strip(start,end,'hfull')}${halves}`};
  const hyears=ALL?[...new Set(ys.map(e=>+e.date.slice(0,4)))].sort((a,b)=>b-a):[S.year];
  const heat=`<h3>${ALL?'每一年':'一整年'}</h3><div class="heatw">${hyears.map(heatYear).join('')}<div class="heatlg"><span>少</span><i class="h0"></i><i class="hl1"></i><i class="hl2"></i><i class="hl3"></i><i class="hl4"></i><span>多</span></div></div>`;
  /* favourite words */
  let wordsHtml='';try{if(window.Intl&&Intl.Segmenter){const seg=new Intl.Segmenter('zh',{granularity:'word'}),cnt=new Map();
    for(const e of ys){const t=mdPlain(e.body||'');for(const x of seg.segment(t)){if(!x.isWordLike)continue;const w=x.segment.toLowerCase();if(w.length<2||STOPW.has(w)||/^\d+$/.test(w))continue;cnt.set(w,(cnt.get(w)||0)+1)}}
    const L=[...cnt.entries()].filter(x=>x[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,28);if(L.length){const mx=L[0][1],mn=L[L.length-1][1];
      wordsHtml=`<h3>${ALL?'':'今年'}最常写的词</h3><div class="wcloud">${L.map(([w,n],i)=>`<button data-place="${esc(w)}" style="--s:${(.85+((n-mn)/Math.max(1,mx-mn))*1.25).toFixed(2)};--o:${(.55+((n-mn)/Math.max(1,mx-mn))*.45).toFixed(2)}" title="${n} 次">${esc(w)}</button>`).join('')}</div>`}}}catch(e){}
  /* records */
  const by=(f)=>ys.reduce((a,e)=>!a||f(e)>f(a)?e:a,null);const longest=by(wd),pics=by(e=>e.photos.length);
  const late=by(e=>{const h=+e.date.slice(11,13),m=+e.date.slice(14,16);return ((h+20)%24)*60+m});const first=[...ys].sort((a,b)=>a.date.localeCompare(b.date))[0];
  const bigDay=Object.entries(per).sort((a,b)=>b[1]-a[1])[0];
  const tl=e=>esc(e.title||snippet(e.body,[]).slice(0,16)||'无题');
  const rec=[[longest,'最长的一篇',`${wd(longest).toLocaleString()} 字`],[first,ALL?'第一篇':'今年第一篇',longDate(first.date)],[late,'写得最晚的一篇',late.date.slice(11,16)],pics&&pics.photos.length?[pics,'照片最多的一篇',`${pics.photos.length} 张`]:null].filter(Boolean);
  const total=ys.reduce((a,e)=>a+wd(e),0);
  const recs=`<h3>纪录</h3><div class="recs">${rec.map(([e,l,v])=>`<button class="rec" data-open="${esc(e.id)}"><span>${l}</span><b>${tl(e)}</b><em>${v}</em></button>`).join('')}${bigDay?`<button class="rec" data-day="${bigDay[0]}"><span>写得最多的一天</span><b>${+bigDay[0].slice(5,7)}月${+bigDay[0].slice(8)}日</b><em>${bigDay[1].toLocaleString()} 字</em></button>`:''}
   <div class="rec"><span>${ALL?'':'今年'}写的字</span><b>≈ ${Math.max(1,Math.round(total/800)).toLocaleString()} 篇作文</b><em>按一篇 800 字算</em></div></div>
   <button class="btn line" data-act="randmem" style="margin-top:12px">随机翻一篇</button>`;
    /* one line from each month: the opening of that month's longest entry */
  const bym={};ys.forEach(e=>{const m=ALL?e.date.slice(0,7):+e.date.slice(5,7);if(!bym[m]||wd(e)>wd(bym[m]))bym[m]=e});
  const line=e=>{const t=mdPlain(e.body||'').replace(/\s+/g,' ').trim();const m=t.match(/^.{6,60}?[。！？!?…]/);return (m?m[0]:t.slice(0,40)+(t.length>40?'…':''))};
  const months=Object.keys(bym).sort((a,b)=>ALL?b.localeCompare(a):b-a);
  const mline=months.length?`<h3>每月一句</h3><div class="mlines">${months.map(m=>`<button data-open="${esc(bym[m].id)}"><b>${ALL?m.slice(0,4)+'年'+(+m.slice(5))+'月':m+'月'}</b><span>${esc(line(bym[m]))}</span></button>`).join('')}</div>`:'';
  /* words piling up over the year */
  const sorted=[...ys].sort((a,b)=>a.date.localeCompare(b.date));let acc=0;const t0=ALL?parseDate(sorted[0].date):new Date(S.year,0,1),t1=ALL?parseDate(sorted[sorted.length-1].date):new Date(S.year+1,0,1);const pts=sorted.map(e=>{acc+=wd(e);const d=parseDate(e.date);return [(d-t0)/Math.max(1,t1-t0),acc]});
  const grow=pts.length>2?`<h3>字数一点点堆起来</h3><div class="grow"><svg viewBox="0 0 300 90" preserveAspectRatio="none"><path class="ga" d="M0 90 ${pts.map(([x,y])=>`L${(x*300).toFixed(1)} ${(90-y/acc*84).toFixed(1)}`).join(' ')} L${(pts[pts.length-1][0]*300).toFixed(1)} 90Z"/><path class="gl" d="${pts.map(([x,y],i)=>`${i?'L':'M'}${(x*300).toFixed(1)} ${(90-y/acc*84).toFixed(1)}`).join(' ')}"/></svg><div class="gax"><span>1月</span><span>4月</span><span>7月</span><span>10月</span><span>12月</span></div><p class="muted" style="margin:6px 0 0;font-size:12.5px">今年一共 ${acc.toLocaleString()} 字</p></div>`:'';
  /* happiest days */
  const happy=ys.filter(e=>e.mood>=6).sort((a,b)=>b.mood-a.mood||wd(b)-wd(a)).slice(0,6);
  const hp=happy.length?`<h3>开心的日子</h3><div class="recs">${happy.map(e=>`<button class="rec" data-open="${esc(e.id)}"><span>${ALL?e.date.slice(0,4)+'年':''}${+e.date.slice(5,7)}月${+e.date.slice(8,10)}日 · ${MOODS[e.mood-1].n}</span><b>${tl(e)}</b><em>${esc(line(e)).slice(0,22)}</em></button>`).join('')}</div>`:'';
  return heat+wordsHtml+recs+mline+grow+hp}
function randomMemory(){const L=S.entries;if(!L.length)return;const e=L[Math.floor(Math.random()*L.length)];haptic();openEditor(e)}
/* ---------- footprints: every place you have written from, on one map (OpenStreetMap tiles, drawn by hand) ---------- */
const GEO_KEY='lyra-geo';
function geoCache(){try{return JSON.parse(localStorage.getItem(GEO_KEY)||'{}')}catch(e){return{}}}
function geoSave(c){try{localStorage.setItem(GEO_KEY,JSON.stringify(c))}catch(e){}}
let MAPF=null; /* only these entries on the map (trip page) */
function mapPins(){const gc=geoCache(),g=new Map(),add=(e,name,ll)=>{const k=ll[0].toFixed(2)+','+ll[1].toFixed(2);let o=g.get(k);if(!o){o={lat:0,lng:0,n:0,pl:{},ids:new Set()};g.set(k,o)}o.lat+=ll[0];o.lng+=ll[1];o.n++;o.pl[name]=(o.pl[name]||0)+1;o.ids.add(e.id)};
  for(const e of MAPF||S.entries){const p=(e.place||'').trim(),seen=new Set();
    if(p){const ll=Array.isArray(e.geo)&&e.geo.length===2?e.geo:(Array.isArray(gc[p])?gc[p]:null);if(ll){add(e,p,ll);seen.add(ll[0].toFixed(2)+','+ll[1].toFixed(2))}}
    for(const m of !MAPF&&Array.isArray(e.ment)?e.ment:[]){const ll=e.mll&&Array.isArray(e.mll[m])?e.mll[m]:(Array.isArray(gc[m])?gc[m]:null);if(!ll)continue;const k=ll[0].toFixed(2)+','+ll[1].toFixed(2);if(seen.has(k))continue;seen.add(k);add(e,m,ll)}}
  return [...g.values()].map(o=>({lat:o.lat/o.n,lng:o.lng/o.n,n:o.ids.size,name:Object.entries(o.pl).sort((a,b)=>b[1]-a[1])[0][0].split(/\s*[,，]\s*/)[0],ids:[...o.ids]}))}
const hasPlaces=()=>S.entries.some(e=>(e.place||'').trim()||(e.ment&&e.ment.length));
let mapSt=null,geoBusy=false;
const wx=(lng,z)=>(lng+180)/360*256*2**z,wy=(lat,z)=>{const r=lat*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*256*2**z};
const ux=(x,z)=>x/(256*2**z)*360-180,uy=(y,z)=>{const n=Math.PI-2*Math.PI*y/(256*2**z);return 180/Math.PI*Math.atan(.5*(Math.exp(n)-Math.exp(-n)))};
function initMap(){const el=$('#fpMap');if(!el)return;mapSt=null;
  el.innerHTML='<div class="fp-tiles"></div><div class="fp-pins"></div><div class="fp-ctl"><button data-fp="in" aria-label="放大">+</button><button data-fp="out" aria-label="缩小">−</button><button data-fp="fit" aria-label="看全部">◎</button></div><div class="fp-pop" hidden></div><span class="fp-cr">© OpenStreetMap</span>';
  const st=mapSt={el,tiles:el.querySelector('.fp-tiles'),pins:el.querySelector('.fp-pins'),pop:el.querySelector('.fp-pop'),z:3,cx:0,cy:0,imgs:new Map(),P:[],ptr:new Map(),raf:0};
  const size=()=>({w:el.clientWidth||320,h:el.clientHeight||360});
  st.fit=()=>{st.P=mapPins();const {w,h}=size();if(!st.P.length){st.z=2;st.cx=wx(0,2);st.cy=wy(20,2);return}
    const la=st.P.map(p=>p.lat),lo=st.P.map(p=>p.lng),a=[Math.min(...la),Math.max(...la)],b=[Math.min(...lo),Math.max(...lo)];
    let z=15;for(;z>2;z--){if(wx(b[1],z)-wx(b[0],z)<=w-90&&wy(a[0],z)-wy(a[1],z)<=h-110)break}
    st.z=Math.min(z,st.P.length===1||z===15?13:z);st.cx=(wx(b[0],st.z)+wx(b[1],st.z))/2;st.cy=(wy(a[0],st.z)+wy(a[1],st.z))/2};
  st.draw=()=>{st.raf=0;const {w,h}=size(),z=st.z,n=2**z,x0=st.cx-w/2,y0=st.cy-h/2,keep=new Set();
    for(let ty=Math.floor(y0/256);ty<=Math.floor((y0+h)/256);ty++)for(let tx=Math.floor(x0/256);tx<=Math.floor((x0+w)/256);tx++){if(ty<0||ty>=n)continue;const X=((tx%n)+n)%n,k=`${z}/${X}/${ty}/${tx}`;keep.add(k);
      let im=st.imgs.get(k);if(!im){im=new Image();im.alt='';im.draggable=false;im.decoding='async';im.src=`https://tile.openstreetmap.org/${z}/${X}/${ty}.png`;im.onerror=()=>im.remove();st.tiles.appendChild(im);st.imgs.set(k,im)}
      im.style.transform=`translate(${Math.round(tx*256-x0)}px,${Math.round(ty*256-y0)}px)`}
    for(const [k,im] of st.imgs)if(!keep.has(k)){im.remove();st.imgs.delete(k)}
    st.pins.innerHTML=st.P.map((p,i)=>{const x=wx(p.lng,z)-x0,y=wy(p.lat,z)-y0;if(x<-30||y<-30||x>w+30||y>h+30)return'';const r=Math.min(16,9+Math.sqrt(p.n)*2);
      return`<button class="fp-pin" data-pin="${i}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${r*2}px;height:${r*2}px;margin:${-r}px 0 0 ${-r}px" aria-label="${esc(p.name)} ${p.n} 篇"><b>${p.n}</b></button>`}).join('')};
  st.go=()=>{if(!st.raf)st.raf=requestAnimationFrame(st.draw)};
  st.zoom=(d,fx,fy)=>{const {w,h}=size(),nz=Math.max(2,Math.min(18,st.z+d));if(nz===st.z)return;fx=fx??w/2;fy=fy??h/2;const k=2**(nz-st.z),ax=st.cx-w/2+fx,ay=st.cy-h/2+fy;
    st.cx=ax*k-fx+w/2;st.cy=ay*k-fy+h/2;st.z=nz;for(const im of st.imgs.values())im.remove();st.imgs.clear();st.pop.hidden=true;st.go()};
  el.addEventListener('pointerdown',e=>{if(e.target.closest('.fp-ctl,.fp-pop'))return;st.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});st.moved=false;st.d0=0});
  el.addEventListener('pointermove',e=>{const q=st.ptr.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;
    if(st.ptr.size===1){st.cx-=dx;st.cy-=dy;if(!st.moved&&Math.abs(e.clientX-q.x0)+Math.abs(e.clientY-q.y0)>6){st.moved=true;try{el.setPointerCapture(e.pointerId)}catch(_){}}q.x=e.clientX;q.y=e.clientY;st.go()}
    else if(st.ptr.size===2){q.x=e.clientX;q.y=e.clientY;const [a,b]=[...st.ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(!st.d0)st.d0=d;st.moved=true;if(d/st.d0>1.6){st.d0=d;const r=el.getBoundingClientRect();st.zoom(1,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top)}else if(d/st.d0<.62){st.d0=d;const r=el.getBoundingClientRect();st.zoom(-1,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top)}}});
  const up=e=>{st.ptr.delete(e.pointerId);st.d0=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();const r=el.getBoundingClientRect();st.zoom(e.deltaY<0?1:-1,e.clientX-r.left,e.clientY-r.top)},{passive:false});
  el.addEventListener('dblclick',e=>{if(e.target.closest('.fp-pin,.fp-ctl,.fp-pop'))return;const r=el.getBoundingClientRect();st.zoom(1,e.clientX-r.left,e.clientY-r.top)});
  el.addEventListener('click',e=>{const c=e.target.closest('[data-fp]');if(c){const k=c.dataset.fp;if(k==='in')st.zoom(1);else if(k==='out')st.zoom(-1);else{st.fit();for(const im of st.imgs.values())im.remove();st.imgs.clear();st.pop.hidden=true;st.go()}return}
    const pn=e.target.closest('[data-pin]');if(pn&&!st.moved){const p=st.P[+pn.dataset.pin];st.pop.hidden=false;
      const es=p.ids.map(id=>S.entries.find(x=>x.id===id)).filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
      st.pop.innerHTML=`<div class="fp-ph"><b>${esc(p.name)}</b><span>${p.n} 篇</span></div>${es.map(x=>`<button data-open="${esc(x.id)}"><i>${x.date.slice(0,10)}</i>${esc(x.title||snippet(x.body,[]).slice(0,16)||'无标题')}</button>`).join('')}`;
      const {w}=size(),px=parseFloat(pn.style.left),py=parseFloat(pn.style.top);st.pop.style.left=Math.max(8,Math.min(w-st.pop.offsetWidth-8,px-st.pop.offsetWidth/2))+'px';st.pop.style.top=Math.max(8,Math.min(size().h-st.pop.offsetHeight-8,py+20))+'px'}
    else if(!e.target.closest('.fp-pop'))st.pop.hidden=true});
  st.fit();st.draw();new ResizeObserver(()=>st.go()).observe(el);geoFill();}
/* places typed by hand (or imported) have no coordinates yet: look them up once, slowly, and remember */
async function geoFill(){if(geoBusy)return;geoBusy=true;try{const gc=geoCache(),names=new Set();let seeded=false;
  for(const e of S.entries){if(e.mll)for(const [k,v] of Object.entries(e.mll))if(!(k in gc)){gc[k]=v;seeded=true}if((e.place||'').trim()&&Array.isArray(e.geo)&&e.geo.length===2&&!(e.place.trim() in gc)){gc[e.place.trim()]=e.geo;seeded=true}}
  if(seeded){geoSave(gc);if(mapSt&&$('#fpMap')){mapSt.P=mapPins();mapSt.go()}}
  for(const e of S.entries){const p=(e.place||'').trim();if(p&&!(Array.isArray(e.geo)&&e.geo.length===2))names.add(p);for(const m of Array.isArray(e.ment)?e.ment:[])names.add(m)}
  /* coordinates found on this device but not yet saved on the entries: save them so every device sees the same map */
  for(const e of S.entries){let ch=false;const ms=Array.isArray(e.ment)?e.ment:[];for(const m of ms)if(Array.isArray(gc[m])&&!(e.mll&&Array.isArray(e.mll[m]))){e.mll=Object.assign({},e.mll,{[m]:gc[m]});ch=true}
    const pl=(e.place||'').trim();if(pl&&Array.isArray(gc[pl])&&!(Array.isArray(e.geo)&&e.geo.length===2)){e.geo=gc[pl];ch=true}
    if(ch)try{await Store.put('entries',structuredClone(e))}catch(err){}}
  const todo=[...names].filter(p=>p&&!(p in gc)).slice(0,200),meta=()=>{const m=$('#fpMeta');if(m)m.textContent=left>0?`正在定位 ${left} 个地方…`:''};let left=todo.length;meta();
  for(const p of todo){if(!$('#fpMap'))break;const parts=p.split(/\s*[·,，]\s*/).filter(Boolean);let hit=null;
    const qs=p.includes('·')?[parts.slice().reverse().join(', '),parts.slice(0,-1).reverse().join(', ')]:[p,parts.slice(0,2).join(', ')];
    for(const q of qs){if(!q||hit)continue;
      try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q='+encodeURIComponent(q));const j=r.ok?await r.json():[];if(j[0])hit=[+(+j[0].lat).toFixed(5),+(+j[0].lon).toFixed(5)]}catch(e){}
      await new Promise(r=>setTimeout(r,1100))}
    gc[p]=hit||0;geoSave(gc);left--;
    for(const e of S.entries){let ch=false;if(Array.isArray(e.ment)&&e.ment.includes(p)&&!(e.mll&&p in e.mll)){e.mll=Object.assign({},e.mll,{[p]:hit||0});ch=true}
      if(hit&&(e.place||'').trim()===p&&!(Array.isArray(e.geo)&&e.geo.length===2)){e.geo=hit;ch=true}
      if(ch)try{await Store.put('entries',structuredClone(e))}catch(err){}}meta();if(hit&&mapSt&&$('#fpMap')){mapSt.P=mapPins();mapSt.go()}}
  if(mapSt&&$('#fpMap')&&todo.length){mapSt.fit();for(const im of mapSt.imgs.values())im.remove();mapSt.imgs.clear();mapSt.go();meta()}}finally{geoBusy=false}}
/* AI reads every diary and lists the real places it mentions; they are saved on the entry (ment) and located by geoFill */
async function aiFindPlaces(){
  if(!caps.sample)return toast('这个功能要在 Claude 里打开这个 App 才能用');
  const list=S.entries.filter(e=>!Array.isArray(e.ment));if(!list.length)return toast('所有日记都看过了');
  let stop=false;modal(`<h3>正在从日记里找地点</h3><p class="muted" id="fpMsg">准备中…</p><div class="progress"><i id="fpBar" style="width:3%"></i></div><p class="muted">可以离开这个窗口去做别的，但请别关掉页面。</p><div class="row"><button class="btn line" data-a="stop">停止</button></div>`);
  $('#modalBox').onclick=e=>{if(e.target.closest('[data-a=stop]')){stop=true;const m=$('#fpMsg');if(m)m.textContent='正在停下…'}};
  const msg=t=>{const m=$('#fpMsg');if(m)m.textContent=t};
  const call=async pr=>{for(let i=0;i<4;i++){try{return await askJSON(pr)}catch(e){if(e&&e.code==='not_granted')throw e;if(e&&e.code==='rate_limited'){msg('AI 有点忙，等一会儿继续…');await new Promise(r=>setTimeout(r,15000*(i+1)));continue}if(i>=1)throw e}}throw new Error('AI 暂时不可用')};
  let done=0,found=0;const B=10;
  try{for(let i=0;i<list.length&&!stop;i+=B){const batch=list.slice(i,i+B);msg(`正在看第 ${i+1}–${Math.min(i+B,list.length)} 篇，共 ${list.length} 篇`);
      const items=batch.map((e,j)=>`#${j}\n${e.date.slice(0,10)} ${e.title||''}\n${(e.body||'').replace(/\s+/g,' ').slice(0,1100)}`).join('\n\n');
      let res;try{res=await call(`下面是几篇日记。请找出每篇里明确提到的真实地点（城市、国家、学校、车站、景点、街区、商场、餐厅、酒店、机场等，能在地图上找到的）。不要游戏、动漫、梦里的虚构地点，也不要「家」「学校」这类泛指。每个地点写成能被地图搜索到的全称，带上城市和国家，例如 "UCL, London, UK"、"King's Cross Station, London"、"上海虹桥站, 上海"、"Abisko, Sweden"。返回 JSON 数组，每篇一项：{"i":序号,"places":["地点",...]}，没有就给空数组。只返回 JSON。\n\n${items}`)}catch(e){if(e&&e.code==='not_granted')throw e;res=null}
      if(res===null){continue}
      for(const r of Array.isArray(res)?res:[]){const e=batch[r&&r.i];if(!e)continue;const L=(Array.isArray(r.places)?r.places:[]).filter(x=>typeof x==='string').map(x=>x.trim().slice(0,80)).filter(Boolean).slice(0,6);
        e.ment=L;found+=L.length;e.updated=Date.now();try{await Store.put('entries',structuredClone(e));done++}catch(err){}}
      const bar=$('#fpBar');if(bar)bar.style.width=Math.min(100,Math.round((i+B)/list.length*100))+'%'}
    closeModal();render();toast(stop?`已停止，看了 ${done} 篇`:`看完了 ${done} 篇，找到 ${found} 处地点，正在放到地图上`,5000)}
  catch(e){closeModal();render();toast(e&&e.code==='not_granted'?'没有允许使用 AI':`没做完${done?`（已看 ${done} 篇）`:''}：${e.message||'请稍后再试'}`,5000)}}
function renderInsights(){
  const ALL=S.year==='all';const years=[...new Set(S.entries.map(e=>+e.date.slice(0,4)))].sort((a,b)=>b-a);
  if(!ALL&&!years.includes(S.year))years.unshift(S.year);
  const ys=ALL?S.entries.slice():S.entries.filter(e=>+e.date.slice(0,4)===S.year);
  const YL=ALL?'全部':S.year+' 年';
  const st=streaks(),w=ys.reduce((a,e)=>a+words(e.title+e.body),0),days=daySet(ys).size,ph=ys.reduce((a,e)=>a+e.photos.length,0);
  const mc=Array(7).fill(0);ys.forEach(e=>{if(e.mood)mc[e.mood-1]++});const mmax=Math.max(1,...mc);
  const months=Array(12).fill(0);ys.forEach(e=>months[+e.date.slice(5,7)-1]++);const mx=Math.max(1,...months);
  const tags={};ys.forEach(e=>e.tags.forEach(t=>tags[t]=(tags[t]||0)+1));const top=Object.entries(tags).sort((a,b)=>b[1]-a[1]).slice(0,20);
  const nbc=S.notebooks.filter(n=>!nbKids(n.id).length||S.entries.some(e=>inNb(e,n.id))).map(n=>[n,ys.filter(e=>inNb(e,n.id)).length]);const nmax=Math.max(1,...nbc.map(x=>x[1]));
  return banner()+`<section class="section"><h2 class="disp">回顾</h2><h3>${YL}数据</h3>
  <div class="chips"><button class="chip" data-year="all" aria-pressed="${ALL}">全部</button>${years.map(y=>`<button class="chip" data-year="${y}" aria-pressed="${y===S.year}">${y}</button>`).join('')}</div>
  <p class="muted" style="margin:8px 0 0;font-size:13px">${ALL?'所有年份加在一起':'这里只算 '+S.year+' 年的 '+ys.length+' 篇'}。一共 ${S.entries.length} 篇：${years.map(y=>`${y} 年 ${S.entries.filter(e=>+e.date.slice(0,4)===y).length}`).join(' · ')}</p>
  ${(()=>{const yd=ALL?spanDays(ys):S.year===new Date().getFullYear()?Math.round((new Date()-new Date(S.year,0,1))/864e5)+1:(S.year%4?365:366);const wf=w>=10000?[(w/10000).toFixed(w>=100000?0:1),'万字']:[w.toLocaleString(),'字'];
  return `<div class="stats" style="margin-top:10px">
  <div class="stat" role="button" tabindex="0" data-stat="n"><span>日记</span><b>${ys.length}<i>篇</i></b><em>平均每天 ${(ys.length/Math.max(1,days)).toFixed(1)} 篇</em></div>
  <div class="stat" role="button" tabindex="0" data-stat="d"><span>有记录</span><b>${days}<i>天</i></b><em>占 ${ALL?'这段时间':S.year+' 年'}的 ${Math.round(days/yd*100)}%</em></div>
  <div class="stat" role="button" tabindex="0" data-stat="w"><span>写了</span><b>${wf[0]}<i>${wf[1]}</i></b><em>每篇约 ${ys.length?Math.round(w/ys.length).toLocaleString():0} 字</em></div>
  <div class="stat" role="button" tabindex="0" data-stat="s"><span>连续</span><b>${st.cur}<i>天</i></b><em>最长 ${st.best} 天</em></div></div>`})()}
  <h3>每月篇数</h3><div class="months">${months.map((n,i)=>`<div title="${i+1}月 ${n} 篇"><span>${n||''}</span><i style="height:${n/mx*100}%"></i><span>${i+1}</span></div>`).join('')}</div>
  ${funBits(ys)}
  <h3>心情</h3>${mc.some(Boolean)?MOODS.map((m,i)=>`<div class="hbar"><span>${m.n}</span><div class="t"><i style="width:${mc[i]/mmax*100}%;background:${m.c}"></i></div><em>${mc[i]}</em></div>`).join(''):'<p class="muted">还没有心情记录</p>'}
  ${(()=>{const pm=Array.from({length:12},()=>Array(7).fill(0));ys.forEach(e=>{if(e.mood)pm[+e.date.slice(5,7)-1][e.mood-1]++});if(!pm.some(r=>r.some(Boolean)))return'';
    const avg=r=>{const n=r.reduce((a,b)=>a+b,0);return n?r.reduce((a,c,i)=>a+c*(i+1),0)/n:null};
    return `<h3>心情变化</h3><div class="mtrend">${pm.map((r,i)=>{const n=r.reduce((a,b)=>a+b,0),av=avg(r);return `<div title="${i+1}月${n?' · 平均 '+MOODS[Math.round(av)-1].n:''}"><div class="mstack">${n?r.map((c,j)=>c?`<i style="flex:${c};background:${MOODS[j].c}"></i>`:'').reverse().join(''):''}</div><span>${i+1}</span></div>`}).join('')}</div>`})()}
  ${(()=>{const pl={};ys.forEach(e=>{const p=(e.place||'').trim();if(p)pl[p]=(pl[p]||0)+1});const L=Object.entries(pl).sort((a,b)=>b[1]-a[1]);if(!L.length&&!hasPlaces()&&!caps.sample)return'';
    return `<h3>去过的地方${L.length?' · '+L.length+' 个':''}</h3><div class="fpmap" id="fpMap"></div><div class="fp-row"><span id="fpMeta" class="muted"></span>${caps.sample&&S.entries.some(e=>!Array.isArray(e.ment))?`<button class="btn line" data-act="aifind">从日记里找地点</button>`:''}</div><div class="tagcloud" style="margin-top:12px">${L.slice(0,30).map(([p,n])=>`<button class="chip" data-place="${esc(p)}">${esc(p)} <span style="color:var(--mut)">${n}</span></button>`).join('')}</div>`})()}
  <h3>分区</h3>${nbc.filter(([,c])=>c).sort((x,y)=>y[1]-x[1]).map(([n,c])=>`<div class="hbar"><span>${nbLabel(n)}</span><div class="t"><i style="width:${c/nmax*100}%;background:${esc(n.color)}"></i></div><em>${c}</em></div>`).join('')}
  <h3>常用标签</h3>${top.length?`<div class="tagcloud">${top.map(([t,n])=>`<button class="chip" data-tag="${esc(t)}">#${esc(t)} ${n}</button>`).join('')}</div>`:'<p class="muted">还没有标签。</p>'}
  <p class="muted" style="margin-top:18px">${ALL?'':'今年'}拍进日记的照片：${ph} 张</p><div class="reportbox">${renderReportPanel()}</div></section>`;
}


/* ---------- stat details ---------- */
const WDN=['日','一','二','三','四','五','六'];
function bars(rows,fmt=v=>v){const mx=Math.max(1,...rows.map(r=>r[1]));return `<div class="dbars">${rows.map(([l,v,t])=>`<div class="dbar" title="${esc(t||'')}"><span>${l}</span><i style="width:${v/mx*100}%"></i><em>${fmt(v)}</em></div>`).join('')}</div>`}
function vbars(rows){const mx=Math.max(1,...rows.map(r=>r[1]));return `<div class="vbars">${rows.map(([l,v])=>`<div title="${l}：${v}"><em>${v||''}</em><i style="height:${v/mx*100}%"></i><span>${l}</span></div>`).join('')}</div>`}
function entryRows(list,extra){return list.map(e=>`<button class="drow" data-dopen="${esc(e.id)}"><b>${e.date.slice(0,10).replace(/-/g,'/')}</b><span>${esc(e.title||snippet(e.body,[]).slice(0,28)||'无标题')}</span><em>${extra(e)}</em></button>`).join('')}
function heatmap(year,per){const first=new Date(year,0,1),last=new Date(year,11,31),today=new Date();let h='<div class="heat">';const lead=(first.getDay()+6)%7;for(let i=0;i<lead;i++)h+='<i class="pad"></i>';
  const mx=Math.max(1,...Object.values(per));for(const d=new Date(first);d<=last;d.setDate(d.getDate()+1)){const k=dayKey(d),n=per[k]||0,fut=d>today;h+=`<button ${n?`data-dday="${k}"`:'disabled'} class="${fut?'fut':''}" style="--a:${n?.25+.75*n/mx:0}" title="${k}${n?' · '+n+' 篇':''}"></button>`}
  return h+'</div><div class="heatm">'+['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'].map(m=>`<span>${m}</span>`).join('')+'</div>'}
function runsOf(ds){const k=[...ds].sort();const out=[];let st=null,pv=null,n=0;for(const x of k){const t=parseDate(x);if(pv&&(t-pv)/864e5<1.5){n++}else{if(st)out.push({from:st,to:dayKey(pv),n});st=x;n=1}pv=t}if(st)out.push({from:st,to:dayKey(pv),n});return out}
function statDetail(kind){const ALL=S.year==='all',y=S.year,ys=ALL?S.entries.slice():S.entries.filter(e=>+e.date.slice(0,4)===y);const YL=ALL?'全部':y+' 年';let h='';
  const per={};ys.forEach(e=>{const k=e.date.slice(0,10);per[k]=(per[k]||0)+1});
  if(kind==='n'){const mo=Array(12).fill(0),wd=Array(7).fill(0),hr=Array(8).fill(0);ys.forEach(e=>{const d=parseDate(e.date);mo[d.getMonth()]++;wd[d.getDay()]++;hr[Math.floor(d.getHours()/3)]++});
    const top=Object.entries(per).sort((a,b)=>b[1]-a[1]).slice(0,5);
    h=`<h3>${YL} · ${ys.length} 篇日记</h3><h4>每个月</h4>${vbars(mo.map((v,i)=>[i+1,v]))}
     <div class="dgrid"><div><h4>星期几写得多</h4>${bars([1,2,3,4,5,6,0].map(i=>['周'+WDN[i],wd[i]]))}</div><div><h4>几点写</h4>${bars(hr.map((v,i)=>[`${i*3}–${i*3+3}点`,v]))}</div></div>
     <h4>一天写最多的</h4>${top.map(([k,n])=>`<button class="drow" data-dday="${k}"><b>${k.replace(/-/g,'/')}</b><span>周${WDN[parseDate(k).getDay()]}</span><em>${n} 篇</em></button>`).join('')}`}
  if(kind==='d'){const yd=ALL?spanDays(ys):y===new Date().getFullYear()?Math.round((new Date()-new Date(y,0,1))/864e5)+1:(y%4?365:366);const days=Object.keys(per).length;
    const miss=[];const f0=ALL?(ys.length?parseDate(ys.reduce((a,e)=>e.date<a?e.date:a,ys[0].date)):new Date()):new Date(y,0,1);for(const d=new Date(f0.getFullYear(),f0.getMonth(),f0.getDate());dayKey(d)<=dayKey(new Date())&&(ALL||d.getFullYear()===y);d.setDate(d.getDate()+1)){const k=dayKey(d);if(!per[k])miss.push(k)}
    h=`<h3>${YL} · ${days} 天有记录</h3><p class="muted" style="margin:0 0 10px">到今天为止 ${yd} 天，有 ${Math.round(days/yd*100)}% 的日子写了日记。</p>${ALL?[...new Set(ys.map(e=>+e.date.slice(0,4)))].sort((a,b)=>b-a).map(yy=>`<div class="muted" style="margin:10px 0 2px;font-size:13px">${yy}</div>`+heatmap(yy,per)).join(''):heatmap(y,per)}
     <h4>没写的日子 · ${miss.length} 天</h4><div class="missl">${miss.slice(-120).map(k=>`<button class="chip" disabled>${+k.slice(5,7)}/${+k.slice(8)}</button>`).join('')||'<span class="muted">没有</span>'}</div>`}
  if(kind==='w'){const mo=Array(12).fill(0);ys.forEach(e=>mo[+e.date.slice(5,7)-1]+=words(e.title+e.body));const tot=mo.reduce((a,b)=>a+b,0);
    const longest=[...ys].sort((a,b)=>words(b.title+b.body)-words(a.title+a.body)).slice(0,8);
    const fmt=v=>v>=10000?(v/10000).toFixed(1)+'万':v.toLocaleString();
    h=`<h3>${YL} · ${fmt(tot)} 字</h3><p class="muted" style="margin:0 0 10px">差不多是 ${Math.max(1,Math.round(tot/80000))} 本小说的长度。平均每篇 ${ys.length?Math.round(tot/ys.length).toLocaleString():0} 字。</p>
     <h4>每个月写了多少</h4>${bars(mo.map((v,i)=>[(i+1)+'月',v]),fmt)}
     <h4>写得最长的</h4>${entryRows(longest,e=>words(e.title+e.body).toLocaleString()+' 字')}`}
  if(kind==='s'){const real=runsOf(daySet()).sort((a,b)=>b.n-a.n);const st=streaks();
    h=`<h3>连续 ${st.cur} 天 · 最长 ${st.best} 天</h3>${S.settings.streakFill?`<p class="muted" style="margin:0 0 10px">从 ${S.settings.streakFill.from.replace(/-/g,'/')} 起按每天都写算。</p>`:''}
     <h4>按实际日记算，最长的几段</h4>${real.slice(0,10).map(r=>`<button class="drow" data-dday="${r.from}"><b>${r.n} 天</b><span>${r.from.replace(/-/g,'/')} – ${r.to.slice(5).replace('-','/')}</span><em></em></button>`).join('')}`}
  modal(`<div class="dhead"><span></span><button class="btn line" data-a="no">关闭</button></div>${h}`);$('#modalBox').classList.add('wide');
  $('#modalBox').onclick=ev=>{const t=ev.target.closest('[data-a=no],[data-dopen],[data-dday]');if(!t)return;$('#modalBox').onclick=null;$('#modalBox').classList.remove('wide');closeModal();
    if(t.dataset.dopen){const e=S.entries.find(x=>x.id===t.dataset.dopen);if(e)openEditor(e)}else if(t.dataset.dday){S.day=t.dataset.dday;S.view='journal';render();window.scrollTo(0,0)}}}
document.addEventListener('click',ev=>{const c=ev.target.closest('[data-stat]');if(c&&!ev.target.closest('#modal'))statDetail(c.dataset.stat)});
document.addEventListener('keydown',ev=>{const c=ev.target.closest&&ev.target.closest('[data-stat]');if(c&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();statDetail(c.dataset.stat)}});
