/* ---------- trip page: one trip's days, photos and places on one page ---------- */
const tripList=()=>S.entries.filter(e=>inNbT(e,S.nb)).sort((a,b)=>a.date.localeCompare(b.date));
/* the days themselves: a stray entry far away in time (a plan, a look back) does not stretch the trip */
function tripRange(L){const ds=[...new Set(L.map(e=>e.date.slice(0,10)))].sort();let best=[],c=[];for(const d of ds){if(c.length&&(parseDate(d)-parseDate(c[c.length-1]))/864e5>7){if(c.length>best.length)best=c;c=[]}c.push(d)}if(c.length>best.length)best=c;return best.length?[best[0],best[best.length-1]]:['','']}
const tripDays=(a,b)=>a?Math.round((parseDate(b)-parseDate(a))/864e5)+1:0;
const tripSpan=(a,b)=>!a?'':a===b?a.replace(/-/g,'/'):`${a.replace(/-/g,'/')} – ${(a.slice(0,4)===b.slice(0,4)?b.slice(5):b).replace(/-/g,'/')}`;
function tripThumbs(L,n){const o=[];for(const e of L)for(const p of e.photos){if(e.thumbs[p]){o.push(e.thumbs[p]);if(o.length>=n)return o}}return o}
function tripLink(nb,L){const l=[...L].sort((a,b)=>a.date.localeCompare(b.date)),[a,b]=tripRange(l),th=tripThumbs(l,3);return `<button class="triplk" style="--c:${esc(nb.color)}" data-act="trip"><span class="ti">${th.length?th.map(t=>`<img src="${esc(t)}" alt="">`).join(''):nbSvg('mountain',20)}</span><span class="tt"><b>旅行回忆</b><small>${tripSpan(a,b)} · ${tripDays(a,b)} 天</small></span>${IC.right}</button>`}
const shortPlace=p=>{const x=String(p||'').split(/\s*[·,，]\s*/).filter(Boolean);return x.length>1&&x[x.length-1].length<14?x[0]+' · '+x[x.length-1]:x[0]||''};
function renderTrip(){const nb=nbById(S.nb),L=tripList();if(!nb||!L.length)return '<section class="section"><div class="empty"><h2 class="disp">这里还没有日记</h2><button class="btn line" data-act="tripback">返回</button></div></section>';
  const [a,b]=tripRange(L),ph=L.reduce((n,e)=>n+e.photos.length,0),wd=L.reduce((n,e)=>n+words((e.title||'')+(e.body||'')),0),first=L.find(e=>e.photos.length),by=new Map();
  for(const e of L){const k=e.date.slice(0,10);by.has(k)?by.get(k).push(e):by.set(k,[e])}
  const pl=[...new Set(L.map(e=>(e.place||'').split(/\s*[·,，]\s*/)[0].trim()).filter(Boolean))];
  const day=([k,es])=>{const n=a&&k>=a&&k<=b?tripDays(a,k):0,d=parseDate(k);return `<section class="tday"><header><b>${n?`第 ${n} 天`:'另记'}</b><span>${d.getMonth()+1}月${d.getDate()}日 周${WD[d.getDay()]}</span></header>${es.map(e=>`${e.photos.length?`<div class="tph n${Math.min(e.photos.length,4)}">${e.photos.map(p=>`<button data-tph="${esc(p)}"><img ${e.thumbs[p]?`src="${esc(e.thumbs[p])}"`:''} data-full="${esc(p)}" alt=""></button>`).join('')}</div>`:''}<button class="ttx" data-open="${esc(e.id)}">${e.title&&!/^[\d\s\/.\-年月日]+$/.test(e.title)?`<h4>${esc(e.title)}</h4>`:''}${e.body.trim()?`<p>${esc(mdPlain(e.body).replace(/\s*\n\s*/g,'\n').trim().slice(0,600))}</p>`:''}<small>${e.mood?`<span><i style="background:${MOODS[e.mood-1].c}"></i>${MOODS[e.mood-1].n}</span>`:''}${e.place?`<span>${esc(shortPlace(e.place))}</span>`:''}</small></button>`).join('')}</section>`};
  return `<div class="trip" style="--c:${esc(nb.color)}"><div class="tbar"><button class="btn line" data-act="tripback">返回</button><button class="btn line" data-act="tripexport">导出</button></div>
   <header class="tcov${first?' has':''}">${first?`<img ${first.thumbs[first.photos[0]]?`src="${esc(first.thumbs[first.photos[0]])}"`:''} data-full="${esc(first.photos[0])}" alt="">`:''}<div><h1 class="disp">${esc(nb.name)}</h1><p>${tripSpan(a,b)}</p></div></header>
   <div class="tnum"><span><b>${tripDays(a,b)}</b>天</span><span><b>${L.length}</b>篇</span><span><b>${ph}</b>张照片</span><span><b>${wd.toLocaleString()}</b>字</span></div>
   ${L.some(e=>(e.place||'').trim())?`<div class="fpmap" id="fpMap"></div>${pl.length?`<p class="tpl">${pl.map(esc).join(' → ')}</p>`:''}`:''}
   ${[...by].map(day).join('')}</div>`}
/* sharp photos are fetched only when they come into view */
let tripIO=null;
function tripPhotos(){if(tripIO)tripIO.disconnect();const im=document.querySelectorAll('.trip img[data-full]');if(!im.length)return;tripIO=new IntersectionObserver(es=>{for(const x of es)if(x.isIntersecting){tripIO.unobserve(x.target);const t=x.target;photoData(t.dataset.full).then(d=>{if(d&&t.isConnected)t.src=d})}},{rootMargin:'600px'});im.forEach(i=>tripIO.observe(i))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tph]');if(b)viewPhoto(b.dataset.tph)});
