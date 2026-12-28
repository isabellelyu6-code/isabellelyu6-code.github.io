/* ---------- render shell ---------- */
const VIEWS=[['journal','日记',IC.book],['calendar','日历',IC.cal],['insights','回顾',IC.chart],['settings','设置',IC.gear]];
/* motion helpers: views cross-fade, then their blocks rise in */
const motionOk=()=>!document.body.classList.contains('nomo');
function vt(fn){if(document.startViewTransition&&motionOk())document.startViewTransition(fn);else fn()}
function enter(){if(!motionOk())return;const els=[...document.querySelectorAll('#main .hero, #main .card, #main .month, #main .section>*, #main .stats>*')].filter(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight+40&&r.bottom>-40}).slice(0,12);
  els.forEach((e,i)=>{e.style.setProperty('--i',i);e.classList.add('rv')});setTimeout(()=>els.forEach(e=>e.classList.remove('rv')),1400)}
function swap(dir){if(!motionOk())return;const m=$('#main');m.classList.remove('swap','swapR','swapL');void m.offsetWidth;m.classList.add(dir<0?'swapL':dir>0?'swapR':'swap');clearTimeout(swap.t);swap.t=setTimeout(()=>m.classList.remove('swap','swapR','swapL'),400)}
function go(v){const ix=k=>VIEWS.findIndex(x=>x[0]===k),d=Math.sign(ix(v)-ix(S.view));nav(()=>{S.view=v});render();window.scrollTo(0,0);swap(d);if(v==='journal'||v==='insights')setTimeout(enter,0)}
/* back: every jump (tab, partition, day, word, tag) is remembered, so 「‹ 返回」 and the phone's back gesture go to the previous page */
S.back=[];
const navSnap=()=>({v:S.view,nb:S.nb,q:S.q||'',day:S.day||null,y:scrollY});
function nav(fn){const b=navSnap();fn();const a=navSnap();if(a.v!==b.v||a.nb!==b.nb||a.q!==b.q||a.day!==b.day){S.back.push(b);if(S.back.length>40)S.back.shift();try{history.pushState({lyra:S.back.length},'')}catch(e){}}vbackUI()}
function goBack(fromPop){if(!$('#modal').hidden){closeModal();return}if(!$('#editor').hidden&&innerWidth<900){closeEditor();return}
  const b=S.back.pop();if(!b){vbackUI();return}S.view=b.v;S.nb=b.nb;S.q=b.q;S.day=b.day;render();const q=$('#q');if(q)q.value=S.q;swap(-1);requestAnimationFrame(()=>scrollTo(0,b.y||0));if(!fromPop)try{S.ignorePop=true;history.back()}catch(e){}}
addEventListener('popstate',()=>{if(S.ignorePop){S.ignorePop=false;return}if(S.back.length||!$('#modal').hidden||(!$('#editor').hidden&&innerWidth<900))goBack(true)});
/* 「‹ Lyra」 in front of the title goes home; swiping right (or the phone/browser back) goes to the previous page */
function vbackUI(){const m=$('#main');if(!m)return;let b=$('#vback'),f=$('#vback2');
  if(S.view==='trip'){vbackUI.io&&vbackUI.io.disconnect();if(b)b.remove();if(f)f.classList.remove('on');return}
  const ch='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
  if(!b){b=document.createElement('button');b.id='vback';b.className='vback';b.dataset.act='gohome';b.setAttribute('aria-label','回到 Lyra 主页');b.innerHTML=ch+'<span>Lyra</span>'}
  const h=m.querySelector('h1,h2.disp');if(h){if(h.firstElementChild!==b)h.prepend(b)}else if(m.firstElementChild!==b)m.prepend(b);
  if(!f){f=document.createElement('button');f.id='vback2';f.className='vback2';f.dataset.act='gohome';f.setAttribute('aria-label','回到 Lyra 主页');f.innerHTML=ch+'<span>Lyra</span>';document.body.appendChild(f)}
  if(!vbackUI.io&&'IntersectionObserver' in window)vbackUI.io=new IntersectionObserver(en=>{const x=$('#vback2');if(x)x.classList.toggle('on',!en[0].isIntersecting)});
  if(vbackUI.io){vbackUI.io.disconnect();vbackUI.io.observe(b)}}
(function swipeBack(){let x0=null,y0=0,dx=0,on=false;const tip=document.createElement('div');tip.id='swTip';tip.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';document.body.appendChild(tip);
  const ok=()=>S.back.length>0&&$('#editor').hidden&&$('#modal').hidden;
  document.addEventListener('touchstart',e=>{if(!ok()||e.touches.length>1||e.target.closest('input,textarea,.chips,.nbtabs,.wcloud,.hmons,[data-noswipe]'))return;const t=e.touches[0];x0=t.clientX;y0=t.clientY;dx=0;on=false},{passive:true});
  document.addEventListener('touchmove',e=>{if(x0==null)return;const t=e.touches[0];dx=t.clientX-x0;const dy=Math.abs(t.clientY-y0);
    if(!on){if(dy>14&&dy>Math.abs(dx)){x0=null;return}if(dx>16)on=true;else return}const p=Math.min(1,dx/110);tip.style.opacity=p;tip.style.transform=`translate(${Math.min(dx*.5,56)-48}px,-50%) scale(${.7+p*.3})`;tip.classList.toggle('go',dx>110)},{passive:true});
  document.addEventListener('touchend',()=>{if(x0==null)return;x0=null;const go=on&&dx>110;on=false;tip.style.opacity=0;tip.style.transform='';tip.classList.remove('go');if(go){haptic();goBack()}},{passive:true});
  /* two-finger swipe on a trackpad */
  let acc=0,t=0;addEventListener('wheel',e=>{if(!ok()||Math.abs(e.deltaX)<Math.abs(e.deltaY)*1.5)return;const now=Date.now();if(now-t>300)acc=0;t=now;acc+=e.deltaX;if(acc<-160){acc=0;t=now+600;goBack()}},{passive:true})})();
function nbFold(){try{return JSON.parse(localStorage.getItem('lyra-nbfold')||'[]')}catch(e){return[]}}
function render(){tidyTrips();autoTravel();
  if(S.view!=='journal'&&S.sel)S.sel=null;setTimeout(renderSel,0);
  $('#tabs').innerHTML=VIEWS.map(([k,n,i])=>`<button data-go="${k}" aria-current="${S.view===k}">${i}<span>${n}</span></button>`).join('');
  const counts=nbCounts();
  const has=n=>counts[n.id]||S.nb===n.id||nbKids(n.id).length,full=nbTops().filter(has),empty=S.notebooks.filter(n=>!has(n)&&!nbPar(n)),fold=nbFold();let showEmpty=false;try{showEmpty=localStorage.getItem('lyra-empty')==='1'}catch(e){}
  const nbBtn=(n,kid)=>`<button class="nb${kid===true?' kid':''}" style="--c:${esc(n.color)}" data-nb="${esc(n.id)}" aria-current="${S.view==='journal'&&S.nb===n.id}"><span class="ico">${nbIco(n)}</span><span class="nm">${esc(n.name)}</span><em>${counts[n.id]||0}</em></button>`;
  $('#rail').innerHTML=`<div class="rtop"><a class="back" href="${esc(HOME_URL)}">← Lyra</a><div class="brand">Lyra <i>日记</i></div>
    <div class="rviews">${VIEWS.map(([k,n,i])=>`<button data-go="${k}" aria-current="${S.view===k}" title="${n}">${i}<span>${n}</span></button>`).join('')}</div></div>
    <div class="rlist"><div class="lab"><span>分区</span><button class="lab-add" data-act="newnb" title="新建分区">＋</button></div>
    <button class="nb all" data-nb="all" aria-current="${S.view==='journal'&&S.nb==='all'}"><span class="ico">${nbSvg('star')}</span><span class="nm">全部</span><em>${S.entries.length}</em></button>
    ${full.map(n=>{const K=nbKids(n.id);if(!K.length)return nbBtn(n);const o=!fold.includes(n.id)||K.some(k=>k.id===S.nb);return `<div class="nbgr">${nbBtn(n)}<button class="nbfold" data-nbfold="${esc(n.id)}" aria-expanded="${o}" aria-label="${o?'收起':'展开'}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button></div>${o?`<div class="nbkids">${K.map(k=>nbBtn(k,true)).join('')}</div>`:''}`}).join('')}
    ${empty.length?`<button class="more" data-act="toggleempty">${showEmpty?'收起':'还有'} ${empty.length} 个空分区 ${showEmpty?'▴':'▾'}</button>${showEmpty?empty.map(n=>nbBtn(n)).join(''):''}`:''}</div>
    <div class="rfoot"><span>${esc(S.account?.name||'')}</span><button data-act="logout">退出</button></div>`;
  $('#fab').hidden=S.view==='settings'||S.view==='trip';
  const m=$('#main');
  if(S.view==='journal'){const on=asideOn();m.innerHTML=`<div class="jwrap${on?'':' noside'}"><div class="jmain">${renderJournal()}</div>${on?`<aside class="jside" aria-label="概览"><div class="as-head"><span>概览</span><button data-act="asideoff" title="收起">收起 ⇥</button></div>${renderAside()}</aside>`:'<button class="as-open" data-act="asideon" title="打开概览">概览</button>'}</div>`}
  else if(S.view==='trip')m.innerHTML=renderTrip();
  else if(S.view==='calendar')m.innerHTML=renderCalendar();
  else if(S.view==='insights')m.innerHTML=renderInsights();
  else m.innerHTML=renderSettings();
;document.querySelectorAll('.nbchips').forEach(r=>{const b=r.querySelector('[aria-pressed=true]');if(b)r.scrollLeft=Math.max(0,b.offsetLeft-r.offsetLeft-r.clientWidth/2+b.offsetWidth/2)});vbackUI();MAPF=S.view==='trip'?tripList():null;if(S.view==='insights'||S.view==='trip')setTimeout(initMap,0);if(S.view==='trip')setTimeout(tripPhotos,0)}
function banner(){return S.banner?`<div class="banner">${esc(S.banner)}</div>`:''}

/* ---------- right-hand overview (wide screens) ---------- */
/* the side panel next to the list: streak ring, this week, a sentence from your past self, on this day, this month's words */
let asQ=null,asWords=null;
function pickQuote(){const pool=S.entries.filter(e=>(e.body||'').length>30);for(let t=0;t<30&&pool.length;t++){const e=pool[Math.floor(Math.random()*pool.length)];
    const ss=mdPlain(e.body).replace(/\s+/g,' ').split(/(?<=[。！？!?…])/).map(x=>x.trim()).filter(x=>x.length>=10&&x.length<=60&&!/^[#\-\d]/.test(x));
    if(ss.length){asQ={id:e.id,date:e.date,t:ss[Math.floor(Math.random()*ss.length)]};return}}asQ=null}
function monthWords(){const now=new Date(),mk=`${now.getFullYear()}-${pad(now.getMonth()+1)}`;const L=S.entries.filter(e=>e.date.startsWith(mk));const key=mk+':'+L.length+':'+L.reduce((a,e)=>a+(e.body||'').length,0);
  if(asWords&&asWords.key===key)return asWords.w;let w=[];try{if(window.Intl&&Intl.Segmenter){const seg=new Intl.Segmenter('zh',{granularity:'word'}),c=new Map();
    for(const e of L)for(const x of seg.segment(mdPlain(e.body||''))){if(!x.isWordLike)continue;const t=x.segment.toLowerCase();if(t.length<2||STOPW.has(t)||/^\d+$/.test(t))continue;c.set(t,(c.get(t)||0)+1)}
    w=[...c.entries()].filter(x=>x[1]>=2).sort((a,b)=>b[1]-a[1]).slice(0,8)}}catch(e){}asWords={key,w};return w}
function quoteCard(cls=''){if(!asQ||!S.entries.find(e=>e.id===asQ.id))pickQuote();return asQ?`<div class="as-card as-quote${cls}"><h4>以前的你说<button data-act="asq" title="换一句" aria-label="换一句"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg></button></h4><button class="qt" data-open="${esc(asQ.id)}">“${esc(asQ.t)}”<span>${longDate(asQ.date)}</span></button></div>`:''}
function renderAside(){const now=new Date(),st=streaks();
  /* streak ring toward the next milestone */
  const ms=[7,30,50,100,200,300,365,400,500,600,700,730,800,900,1000,1500,2000];const next=ms.find(x=>x>st.cur)||Math.ceil((st.cur+1)/500)*500;const prev=[...ms].reverse().find(x=>x<=st.cur)||0;
  const pr=(st.cur-prev)/Math.max(1,next-prev),R=34,C=2*Math.PI*R;
  const ring=`<div class="as-card as-ring"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="${R}" class="rbg"/><circle cx="42" cy="42" r="${R}" class="rfg" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-pr)).toFixed(1)}"/></svg>
    <div><b>${st.cur}<i>天</i></b><span>连续在写</span><em>${st.cur?`再写 ${next-st.cur} 天就到 ${next} 天`:'今天写一篇就开始'}</em></div></div>`;
  /* this week: one bar a day, height = words, colour = mood */
  const days=[...Array(7)].map((_,i)=>{const d=new Date(now);d.setDate(d.getDate()-6+i);return d});
  const wk=days.map(d=>{const k=dayKey(d),es=S.entries.filter(e=>e.date.startsWith(k)),w=es.reduce((a,e)=>a+words((e.title||'')+(e.body||'')),0),md=es.filter(e=>e.mood);return {d,k,n:es.length,w,m:md.length?Math.round(md.reduce((a,e)=>a+e.mood,0)/md.length):0}});
  const wmx=Math.max(1,...wk.map(x=>x.w));
  const week=`<div class="as-card"><h4>这一周</h4><div class="as-week">${wk.map(x=>`<button ${x.n?`data-day="${x.k}"`:'disabled'} title="${x.d.getMonth()+1}/${x.d.getDate()} · ${x.n} 篇 · ${x.w} 字"><i style="height:${x.n?Math.max(10,x.w/wmx*100):4}%;${!x.n?'background:var(--line)':x.m?`background:${MOODS[x.m-1].c}`:''}"></i><span>${'日一二三四五六'[x.d.getDay()]}</span></button>`).join('')}</div>
    <p class="as-note">这周写了 ${wk.reduce((a,x)=>a+x.w,0).toLocaleString()} 字${wk.some(x=>x.m)?' · 颜色是心情':''}</p></div>`;
  /* a sentence from the past */
  if(!asQ||!S.entries.find(e=>e.id===asQ.id))pickQuote();
  const q=quoteCard();
  const otd=onThisDay().slice(0,4);
  const otdH=otd.length?`<div class="as-card"><h4>那年今日</h4>${otd.map(e=>`<button class="as-row" data-open="${esc(e.id)}"><b>${e.date.slice(0,4)}</b><span>${esc(e.title||snippet(e.body,[]).slice(0,24)||'无标题')}</span></button>`).join('')}</div>`:'';
  const mw=monthWords();
  const words_=mw.length?`<div class="as-card"><h4>${now.getMonth()+1} 月常写的词</h4><div class="as-words">${mw.map(([w,n])=>`<button data-place="${esc(w)}" title="${n} 次">${esc(w)}</button>`).join('')}</div></div>`:'';
  return ring+week+q+otdH+words_}
/* ---------- journal view ---------- */
/* the list is drawn in pieces: the first screenfuls right away, the rest as you scroll, so opening and switching never stalls */
const LIST_STEP=36;
/* entries still waiting to be uploaded carry a small mark */
const UPIC='<span class="upl" title="还没上传" aria-label="还没上传"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A5.5 5.5 0 0 1 17 9.5 4.25 4.25 0 0 1 17.5 18"/><path d="M12 20v-7M9.3 15.4L12 12.7l2.7 2.7"/></svg></span>';
function markPending(){document.querySelectorAll('.card[data-open]').forEach(c=>{const p=isPending('entries',c.dataset.open),m=c.querySelector('.meta'),u=m&&m.querySelector('.upl');if(p&&m&&!u)m.insertAdjacentHTML('afterbegin',UPIC);else if(!p&&u)u.remove()});if(typeof edSaved==='function')edSaved()}
/* a title that only repeats the entry's own date adds nothing next to the date; one that names another day stays */
function dateTitle(e){if(!/^[\d\s\/.\-年月日号]+$/.test(e.title||''))return false;const n=e.title.match(/\d+/g)||[],d=e.date.slice(0,10).split('-').map(Number),t=n.map(Number);return t.length===3?(t[0]===d[0]||t[0]===d[0]%100)&&t[1]===d[1]&&t[2]===d[2]:t.length===2&&t[0]===d[1]&&t[1]===d[2]}
/* the partition being looked at, or one that most entries are in, is not worth a tag on every card */
function commonNb(list){const c={};for(const e of list)for(const id of nbsOf(e))c[id]=(c[id]||0)+1;const r=new Set(S.nb!=='all'?[S.nb]:[]);for(const id in c)if(!nbPar(nbById(id)||{})&&c[id]>list.length*.5)r.add(id);return r}
function listChunk(list,from,to,toks){const plain=commonNb(list);const parts=[];let cur=from>0?(d=>`${d.getFullYear()}年${d.getMonth()+1}月`)(parseDate(list[from-1].date)):'';
  const mcount={};for(const x of list){const k=x.date.slice(0,7);mcount[k]=(mcount[k]||0)+1}
  for(const e of list.slice(from,to)){
      const d=parseDate(e.date),mk=`${d.getFullYear()}年${d.getMonth()+1}月`;
      if(mk!==cur){cur=mk;const n=mcount[e.date.slice(0,7)];parts.push(`<div class="month">${mk} · ${n} 篇</div>`)}
      const nb=nbById(e.nb);
      const th=e.photos.slice(0,5).map(p=>e.thumbs[p]?`<img src="${esc(e.thumbs[p])}" alt="">`:'').join('');
      parts.push(`<button class="card${S.sel&&S.sel.has(e.id)?' picked':''}${S.ed&&S.ed.id===e.id&&!$('#editor').hidden?' active':''}" style="--c:${esc(nbColor(e.nb))}" data-open="${esc(e.id)}"><div class="d"><b>${d.getDate()}</b><span>周${WD[d.getDay()]}</span></div><div>
        ${e.title&&(toks.length||!dateTitle(e))?`<h3>${hl(e.title,toks)}</h3>`:''}<p>${hl(snippet(e.body,toks),toks)||`<i>${e.photos.length?'只有照片':(e.files||[]).length?'只有附件':'还没有正文'}</i>`}</p>
        <div class="meta">${isPending('entries',e.id)?UPIC:''}${nbsOf(e).filter(id=>!plain.has(id)).map(nbById).filter(Boolean).map(n=>`<span class="pill" style="--c:${esc(n.color)}">${nbLabel(n)}</span>`).join('')}
        ${e.mood?`<span><i class="dot" style="background:${MOODS[e.mood-1].c}"></i>${MOODS[e.mood-1].n}</span>`:''}
        ${e.tags.slice(0,4).map(t=>`<span>#${hl(t,toks)}</span>`).join('')}
        ${e.fav?`<span style="width:15px;height:15px">${IC.starF}</span>`:''}<span>${pad(d.getHours())}:${pad(d.getMinutes())}</span></div>
        ${th?`<div class="thumbs">${th}</div>`:''}</div></button>`);
  }
  return parts.join('')}
function moreList(){const L=S._list;if(!L)return;const el=$('#more');if(!el)return;const from=S.listN,to=Math.min(L.length,from+LIST_STEP*2);S.listN=to;
  el.insertAdjacentHTML('beforebegin',listChunk(L,from,to,S._toks));if(to>=L.length)el.remove()}
let moreIO=null;function watchMore(){const el=$('#more');if(!el)return;if(!moreIO)moreIO=new IntersectionObserver(en=>{if(en.some(x=>x.isIntersecting))requestAnimationFrame(moreList)},{rootMargin:'1200px 0px'});moreIO.disconnect();moreIO.observe(el)}
/* one small card: a question to write about, or a line from your past self; the arrow switches */
function miniCard(){const aside=asideOn()&&matchMedia('(min-width:1240px)').matches;if(S.mini===undefined)S.mini=new Date().getDate()%2?'p':'q';if(S.mini==='p'&&!asQ)pickQuote();const past=S.mini==='p'&&!aside&&asQ&&S.entries.find(e=>e.id===asQ.id);
  return `<div class="mini"><button class="mini-t" ${past?`data-open="${esc(asQ.id)}"`:'data-act="new-prompt"'}><small>${past?'以前的你说 · '+asQ.date.slice(0,10).replace(/-/g,'/'):'今天的问题'}</small><span>${past?'“'+esc(asQ.t)+'”':esc(PROMPTS[S.prompt])}</span></button><button class="mini-n" data-act="mini" aria-label="换一个"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg></button></div>`}
function renderJournal(){
  const t=new Date(),st=streaks(),otd=onThisDay();
  const toks=tokens(),list=visible();
  const searching=toks.length||S.day||S.f.fav||S.f.photo||S.f.mood;
  const hero=searching?'':`<section class="hero"><h1 class="disp">${t.getMonth()+1}月${t.getDate()}日 · 星期${WD[t.getDay()]}</h1>
    <div class="sub">${esc(S.account?.name||'')} · ${st.cur?`已连续写了 <b>${st.cur}</b> 天`:'今天还没有写'} · 共 <b>${S.entries.length}</b> 篇</div>
    ${miniCard()}
    ${caps.sample&&S.entries.filter(e=>!e.ai).length>=5?`<div class="otd">有 ${S.entries.filter(e=>!e.ai).length} 篇日记还没整理：<button data-act="aiorg">让 AI 自动分区、加心情和地点</button></div>`:''}
    ${otd.length?`<div class="otd">那年今日：${otd.slice(0,3).map(e=>`<button data-open="${esc(e.id)}">${e.date.slice(0,4)}年 · ${esc(e.title||snippet(e.body,[]).slice(0,18)||'无标题')}</button>`).join('，')}</div>`:''}
  </section>`;
  const counts=nbCounts();
  let showE=false;try{showE=localStorage.getItem('lyra-empty')==='1'}catch(e){}const hasN=n=>counts[n.id]||S.nb===n.id||nbKids(n.id).length,emptyN=nbTops().filter(n=>!hasN(n)).length,cur=nbById(S.nb),grp=cur&&(nbPar(cur)||(nbKids(cur.id).length?cur:null));
  const nbchips=`<div class="nbtabs nbchips"><button class="nbtab" style="--c:var(--acc)" data-nb="all" aria-pressed="${S.nb==='all'}">全部<span>${S.entries.length}</span></button>${nbTops().filter(n=>hasN(n)||showE).map(n=>`<button class="nbtab" style="--c:${esc(n.color)}" data-nb="${esc(n.id)}" aria-pressed="${S.nb===n.id||!!grp&&grp.id===n.id}">${nbLabel(n)}<span>${counts[n.id]||0}</span></button>`).join('')}${emptyN?`<button class="nbtab add" data-act="toggleempty">${showE?'收起空分区':`+${emptyN} 空分区`}</button>`:''}<button class="nbtab add" data-act="newnb">＋</button></div>${grp?`<div class="nbtabs nbchips nbsub">${nbKids(grp.id).map(n=>`<button class="nbtab" style="--c:${esc(n.color)}" data-nb="${esc(n.id)}" aria-pressed="${S.nb===n.id}">${nbLabel(n)}<span>${counts[n.id]||0}</span></button>`).join('')}</div>`:''}`;
  const filt=`<div class="chips">${S.day?`<button class="chip" aria-pressed="true" data-act="clearday">${esc(S.day)} ✕</button>`:''}
    <button class="chip" data-act="selmode" aria-pressed="${!!S.sel}">${S.sel?'退出多选':'多选'}</button><button class="chip" data-f="fav" aria-pressed="${S.f.fav}">收藏</button>
    <button class="chip" data-f="photo" aria-pressed="${S.f.photo}">有照片</button>
    <button class="chip" data-mood="good" aria-pressed="${S.f.mood==='good'}"><span class="dot" style="background:${MOODS[5].c}"></span>愉快</button>
    <button class="chip" data-mood="calm" aria-pressed="${S.f.mood==='calm'}"><span class="dot" style="background:${MOODS[3].c}"></span>平静</button>
    <button class="chip" data-mood="bad" aria-pressed="${S.f.mood==='bad'}"><span class="dot" style="background:${MOODS[1].c}"></span>不愉快</button></div>`;
  const bar=`<div class="bar"><label class="search">${IC.search}<input type="search" id="q" placeholder="搜索" value="${esc(S.q)}" aria-label="搜索日记"></label>${nbchips}${filt}</div>`;
  let body='';const trip=cur&&(cur.parent==='grp-travel'||nbIconKey(cur)==='plane')&&cur.id!=='grp-travel'&&!searching&&list.length?tripLink(cur,list):'';
  if(!S.entries.length){body=`<div class="empty"><h2 class="disp">日记本还是空的</h2><div class="row"><button class="btn pri" data-act="import">导入过去的日记</button><button class="btn line" data-act="new">写第一篇</button></div></div>`}
  else if(!list.length){body=`<div class="empty"><h2 class="disp">没有找到</h2><p>换个关键词，或清除筛选。</p><div class="row"><button class="btn line" data-act="clearall">清除筛选</button></div></div>`}
  else{
    const parts=[];
    if(searching)parts.push(`<div class="month">找到 ${list.length} 篇</div>`);
    const keep=S._list&&S._listKey===S.view+S.nb+S.q+S.day+JSON.stringify(S.f);S._listKey=S.view+S.nb+S.q+S.day+JSON.stringify(S.f);
    S._list=list;S._toks=toks;S.listN=Math.min(list.length,Math.max(LIST_STEP,keep?S.listN||0:0));
    parts.push(listChunk(list,0,S.listN,toks));if(S.listN<list.length)parts.push('<div id="more" class="more"></div>');setTimeout(watchMore,0);
    body=parts.join('');
  }
  return hero+banner()+bar+trip+`<div class="list lay-${esc(S.settings.listLay||'tl')}">${body}</div>`;
}

/* ---------- calendar ---------- */
function renderCalendar(){
  const c=S.cal,y=c.getFullYear(),mo=c.getMonth();
  const first=new Date(y,mo,1),start=new Date(first);start.setDate(1-((first.getDay()+6)%7));
  const by={};S.entries.forEach(e=>{if(S.nb==='all'||inNbT(e,S.nb))(by[e.date.slice(0,10)]||(by[e.date.slice(0,10)]=[])).push(e)});
  const today=dayKey(new Date());const cells=[];
  const ncell=Math.ceil((((first.getDay()+6)%7)+new Date(y,mo+1,0).getDate())/7)*7;
  for(let i=0;i<ncell;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=dayKey(d),es=by[k]||[];
    cells.push(`<button class="day ${d.getMonth()!==mo?'out':''} ${k===today?'today':''} ${es.length?'has':''}" data-day="${k}" aria-label="${k} ${es.length} 篇">${d.getDate()}<span class="dots">${es.slice(0,3).map(e=>`<i style="background:${e.mood?MOODS[e.mood-1].c:esc(nbColor(e.nb))}"></i>`).join('')}</span></button>`)}
  const inMonth=S.entries.filter(e=>e.date.startsWith(`${y}-${pad(mo+1)}`)&&(S.nb==='all'||inNbT(e,S.nb))).length;
  return banner()+`<section class="section"><div class="cal-head"><button class="icon" data-act="calprev" aria-label="上个月">${IC.left}</button><b>${y}年${mo+1}月</b><button class="icon" data-act="calnext" aria-label="下个月">${IC.right}</button></div>
  <div class="chips">${(()=>{const c=nbById(S.nb),g=c&&(nbPar(c)||c);return ['all',...nbTops().flatMap(n=>[n,...(g&&g.id===n.id?nbKids(n.id):[])]).map(n=>n.id)]})().map(id=>{const n=nbById(id);return `<button class="chip" data-calnb="${esc(id)}" aria-pressed="${S.nb===id}">${n?`<span class="dot" style="background:${esc(n.color)}"></span>${esc(n.name)}`:'全部分区'}</button>`}).join('')}</div>
  <div class="grid7">${WD.slice(1).concat(WD[0]).map(w=>`<div class="wd">${w}</div>`).join('')}${cells.join('')}</div>
  <p class="muted">这个月 ${inMonth} 篇</p>
  <div class="row" style="display:flex;gap:10px"><button class="btn line" data-act="caltoday">回到本月</button></div></section>`;
}
