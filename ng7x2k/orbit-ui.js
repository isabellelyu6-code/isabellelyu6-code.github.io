'use strict';
/* ui: everything visible, built from Framework7 components. See ../DESIGN.md */
let app=null;
const sealed=l=>!!(l.openOn&&l.openOn>todayStr());
const render=()=>UI.render();

/* ---- component helpers (return DOM built with F7 class names) ---- */
const list=(...li)=>h('div',{class:'list list-strong-ios list-outline-ios inset'},h('ul',{},li.flat().filter(Boolean)));
const row=(label,input,sel)=>h('li',{class:'item-content item-input'},h('div',{class:'item-inner'},h('div',{class:'item-title item-label'},label),h('div',{class:'item-input-wrap'+(sel?' input-dropdown-wrap':'')},input)));
const foot=t=>h('div',{class:'block-footer'},t);
/* 纯享模式：编辑窗口变成只读，去掉保存、删除、添加这类按钮 */
function lockView(el){
  const bad=/保存|删除|取消|清除|＋|添加|导入|批量|写好|发送|存好|完成|编辑/;
  const sweep=()=>{
    el.querySelectorAll('input,textarea,select').forEach(n=>{if(!n.readOnly)n.readOnly=true;if((n.tagName==='SELECT'||n.type==='file'||n.type==='checkbox')&&!n.disabled)n.disabled=true});
    el.querySelectorAll('a,button,label').forEach(n=>{if(n.closest('.navbar .left'))return;const t=(n.textContent||'').trim();if(t&&t.length<=40&&bad.test(t)&&!n.classList.contains('popup-close')&&n.style.display!=='none')n.style.display='none'});
    const r=el.querySelector('.navbar .right');if(r&&!r.querySelector('.popup-close')){r.replaceChildren(h('a',{class:'link popup-close',href:'#'},'关闭'))}
    const l=el.querySelector('.navbar .left .popup-close');if(l&&l.textContent!=='关闭')l.textContent='关闭';
  };
  let q=0;sweep();new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;sweep()})}).observe(el,{childList:true,subtree:true});
}
function popup({title,body,right,cls,left}){
  const el=h('div',{class:'popup popup-tablet-fullscreen '+(cls||'')},h('div',{class:'page'},
    h('div',{class:'navbar'},h('div',{class:'navbar-bg'}),h('div',{class:'navbar-inner'},
      h('div',{class:'left'},left||h('a',{class:'link popup-close',href:'#'},'取消')),
      h('div',{class:'title'},title),h('div',{class:'right'},right||null))),
    h('div',{class:'page-content'},body)));
  if(VIEW&&!/\bst\b|nest-pop/.test(cls||''))lockView(el);
  $('#app').append(el);
  const p=app.popup.create({el,on:{closed(){try{p.destroy()}catch(e){}el.remove()}}});p.open();return p;
}
function sheet(...kids){
  const el=h('div',{class:'sheet-modal us-sheet'},h('div',{class:'toolbar'},h('div',{class:'toolbar-inner'},h('div',{class:'left'}),h('div',{class:'right'},h('a',{class:'link sheet-close',href:'#'},'关闭')))),h('div',{class:'sheet-modal-inner'},h('div',{class:'block'},kids)));
  $('#app').append(el);
  const s=app.sheet.create({el,swipeToClose:true,backdrop:true,on:{closed(){try{s.destroy()}catch(e){}el.remove()}}});s.open();return s;
}
const confirmDel=(txt,fn)=>app.dialog.confirm(txt,'确认删除',fn);
const tap=fn=>e=>{e.preventDefault();fn(e)};

/* ---- 看大图：只有三个格子轮流用（上一张 | 这一张 | 下一张），两边只放缩略图，关掉就全部释放 ---- */
function openLB(ids,start,caps){
  ids=(ids||[]).filter(Boolean);const N=ids.length;if(!N||$('.us-viewer'))return;
  let i=Math.min(N-1,Math.max(0,start|0)),busy=false,alive=true,Z=1,X=0,Y=0,g=null,lastTap=0;
  const mk=()=>{const im=h('img',{alt:'',draggable:'false'});return{el:h('div',{class:'lb-p'},im),im,id:null,url:'',big:false,t:0}};
  const P=[mk(),mk(),mk()],tr=h('div',{class:'lb-tr'},P.map(p=>p.el)),st=h('div',{class:'lb-st'},tr);
  const cap=h('div',{class:'us-vcap'}),cnt=h('div',{class:'lb-n'});
  const flip=h('button',{class:'back-switch',onclick:()=>CardBack.open(ids[i])},'背后的故事');
  const el=h('div',{class:'us-viewer'},st,cnt,cap,flip,h('button',{class:'us-vx',type:'button','aria-label':'关闭',onclick:()=>close()},h('i',{class:'f7-icons'},'xmark')));
  const drop=p=>{p.im.removeAttribute('src');if(p.url)URL.revokeObjectURL(p.url);p.url='';p.big=false};
  const put=(p,u,big)=>{const old=p.url;p.url=blobURL(u);p.big=big;p.im.src=p.url;if(old)URL.revokeObjectURL(old)};
  const thumb=(p,id)=>{const t=++p.t;if(p.id!==id)drop(p);p.id=id;if(!id)return;
    fetchPhoto('th',id).then(u=>{if(alive&&u&&p.t===t&&!p.big)put(p,u,false)}).catch(()=>{})};
  const full=(p,id)=>{const t=p.t;fetchPhoto('ph',id).then(u=>u&&u.length>3e6?shrink(u):u).then(u=>{if(alive&&u&&p.t===t&&p.id===id)put(p,u,true)}).catch(()=>{})};
  const place=(x,anim)=>{tr.style.transition=anim?'transform .26s ease-out':'none';tr.style.transform='translateX(calc(-100% + '+x+'px))'};
  const zoom=anim=>{const m=P[1].im;m.style.transition=anim?'transform .2s':'none';m.style.transform=Z>1?'translate('+X+'px,'+Y+'px) scale('+Z+')':''};
  const reset=()=>{Z=1;X=Y=0;P.forEach(p=>{p.im.style.transition='none';p.im.style.transform=''})};
  const show=()=>{
    cnt.textContent=(i+1)+' / '+N;cap.textContent=caps&&caps[i]||'';
    flip.textContent=CardBack.find(ids[i])?.star?'★ 背后的故事':'背后的故事';flip.style.display=VIEW&&!PhotoStory.has(ids[i])?'none':'';
    [[P[0],ids[i-1]],[P[2],ids[i+1]]].forEach(([p,id])=>{if(p.id!==(id||null)||p.big){if(p.big)drop(p);thumb(p,id||null)}});
    if(P[1].id!==ids[i])thumb(P[1],ids[i]);full(P[1],ids[i])};
  const go=d=>{
    if(busy)return;if(i+d<0||i+d>=N){place(0,true);return}
    busy=true;place(d>0?-st.clientWidth:st.clientWidth,true);
    setTimeout(()=>{if(!alive)return;
      if(d>0){const f=P.shift();P.push(f);tr.append(f.el)}else{const l=P.pop();P.unshift(l);tr.prepend(l.el)}
      i+=d;reset();place(0,false);show();busy=false},270)};
  const key=e=>{if(e.key==='Escape')close();else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)};
  function close(){if(!alive)return;alive=false;document.removeEventListener('keydown',key);P.forEach(drop);el.remove()}
  /* 手势：左右翻，往下拉关闭，两指放大，双击放大 */
  const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  const clamp=()=>{const w=st.clientWidth*(Z-1)/2,hh=st.clientHeight*(Z-1)/2;X=Math.max(-w,Math.min(w,X));Y=Math.max(-hh,Math.min(hh,Y))};
  const down=(x,y)=>{if(!busy)g={x,y,X,Y,dx:0,dy:0,ax:''}};
  const move=(x,y)=>{if(!g||g.d)return;g.dx=x-g.x;g.dy=y-g.y;
    if(Z>1){X=g.X+g.dx;Y=g.Y+g.dy;clamp();zoom();return}
    if(!g.ax&&Math.hypot(g.dx,g.dy)>9)g.ax=Math.abs(g.dx)>Math.abs(g.dy)?'x':'y';
    if(g.ax==='x')place((g.dx>0&&i===0)||(g.dx<0&&i===N-1)?g.dx/3:g.dx,false);
    else if(g.ax==='y'&&g.dy>0)st.style.transform='translateY('+g.dy+'px)'};
  const up=()=>{const q=g;g=null;if(!q)return;
    if(q.d){if(Z<1.05)reset();return}
    if(Z<=1){
      if(q.ax==='x'){Math.abs(q.dx)>50?go(q.dx<0?1:-1):place(0,true);return}
      if(q.ax==='y'){if(q.dy>110){close();return}st.style.transform='';return}}
    if(Math.hypot(q.dx,q.dy)<9){const n=Date.now();if(n-lastTap<300){lastTap=0;if(Z>1){Z=1;X=Y=0}else Z=2.5;zoom(true)}else lastTap=n}};
  st.addEventListener('touchstart',e=>{const t=e.touches;if(t.length===2){if(busy)return;place(0,false);st.style.transform='';g={d:dist(t),z:Z}}else if(t.length===1)down(t[0].clientX,t[0].clientY)},{passive:true});
  st.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault();const t=e.touches;if(g&&g.d&&t.length===2){Z=Math.max(1,Math.min(4,g.z*dist(t)/g.d));clamp();zoom()}else if(t.length===1)move(t[0].clientX,t[0].clientY)},{passive:false});
  st.addEventListener('touchend',e=>{if(!e.touches.length)up()});
  st.addEventListener('touchcancel',()=>{g=null;st.style.transform='';place(0,false)});
  st.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){down(e.clientX,e.clientY);const m=v=>move(v.clientX,v.clientY),u=()=>{removeEventListener('pointermove',m);removeEventListener('pointerup',u);up()};addEventListener('pointermove',m);addEventListener('pointerup',u)}});
  document.addEventListener('keydown',key);document.body.append(el);place(0,false);show();
}

/* ---- slideshow (Ken Burns) ---- */
function openShow(items){
  if(!items.length){toast('先传几张照片吧 📷');return}
  const sh=$('#show');sh.hidden=false;let i=0,timer=0,paused=false,alive=true,front=0;
  const L=[h('div',{class:'sl'}),h('div',{class:'sl'})],cap=h('div',{class:'scap'}),fill=h('i'),bar=h('div',{class:'sbar'},fill);
  const close=()=>{alive=false;clearTimeout(timer);sh.hidden=true;sh.replaceChildren();document.onkeydown=null};
  sh.replaceChildren(...L,bar,cap,h('a',{class:'x',href:'#',onclick:e=>{e.preventDefault();e.stopPropagation();close()}},h('i',{class:'f7-icons'},'xmark')));
  sh.onclick=()=>{paused=!paused;toast(paused?'已暂停':'继续播放');if(!paused)next()};
  document.onkeydown=e=>{if(e.key==='Escape')close()};
  async function play(){
    const it=items[i],u=await fetchPhoto('ph',it.id).catch(()=>null);if(!alive)return;
    if(u){const nf=1-front,a=L[nf],b=L[front];a.className='sl k'+Math.floor(Math.random()*3);a.style.backgroundImage='url('+u+')';void a.offsetWidth;a.classList.add('on');b.classList.remove('on');front=nf}
    cap.replaceChildren(it.cap||it.date,h('small',{},it.cap?it.date:''));cap.style.animation='none';void cap.offsetWidth;cap.style.animation='';
    fill.classList.remove('run');void fill.offsetWidth;fill.classList.add('run');
    const nx=items[(i+1)%items.length];fetchPhoto('ph',nx.id).catch(()=>{});
    timer=setTimeout(()=>{if(!paused)next()},6000);
  }
  function next(){clearTimeout(timer);i=(i+1)%items.length;play()}
  play();
}
function randomMem(){
  const t=todayStr(),pool=S.dates.filter(d=>d.date<=t);if(!pool.length){toast('还没有记录的见面日期');return}
  const x=pool[Math.floor(Math.random()*pool.length)],ps=x.photos||[],sp=dateSpan(x);
  const s=sheet(h('h3',{style:'margin:0 0 4px'},'🎲 '+fmtDate(x.date)+(sp.b>sp.a?' – '+fmtDate(sp.b):'')),
    h('div',{style:'font:700 20px var(--ser);color:var(--plum);margin:0 0 4px'},dateTitle(x)||'一次见面'),
    h('div',{class:'block-footer',style:'margin:0 0 8px'},x.place?'📍 '+x.place:(dayNum(t)-dayNum(x.date))+' 天前'),
    ps.length&&h('div',{class:'us-big'},photoEl(ps[0],()=>{s.close();openLB(ps,0,ps.map(()=>dateTitle(x)||fmtDate(x.date)))})),
    x.text&&h('div',{class:'txt',style:'white-space:pre-wrap'},x.text),
    h('div',{class:'row',style:'margin-top:14px'},h('div',{class:'col'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>{s.close();setTimeout(randomMem,350)})},'再来一个 🎲')),h('div',{class:'col'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>{s.close();setTimeout(()=>openDate(x),350)})},'补照片和文字'))));
}

/* ---- timeline ---- */
function together(){return S.cfg.since?dayNum(todayStr())-dayNum(S.cfg.since)+1:null}
function ymd3(){
  const[y,m,d]=S.cfg.since.split('-').map(Number),n=new Date();let Y=n.getFullYear()-y,M=n.getMonth()+1-m,D=n.getDate()-d;
  if(D<0){M--;D+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}if(M<0){Y--;M+=12}
  return [Y&&Y+' 年',M&&M+' 个月',D+' 天'].filter(Boolean).join(' ');
}
function mosaic(x){
  const ps=x.photos||[];if(!ps.length)return null;
  const show=ps.slice(0,4),open=i=>openLB(ps,i,ps.map(()=>x.title||fmtDate(x.date)));
  return h('div',{class:'us-mos n'+show.length},show.map((id,i)=>photoEl(id,e=>{e.stopPropagation();open(i)},i===3&&ps.length>4?h('div',{class:'us-more'},'+'+(ps.length-4)):null)));
}
function memCard(x){
  const c=h('div',{class:'card us-card card-outline',onclick:()=>openMem(x)},
    (x.title||x.who!=null)&&h('div',{class:'card-header'},h('span',{},cleanTitle(x.title)||fmtDate(x.date)),h('span',{class:'badge color-pink'},nameOf(x.who??2))),
    h('div',{class:'card-content card-content-padding'},x.text&&h('div',{class:'txt'},x.text),mosaic(x)),
    x.place&&h('div',{class:'card-footer'},'📍 '+x.place));
  rio.observe(c);return c;
}
function storyTitle(){const t=S.story&&S.story.intro&&S.story.intro.title;return !t||/^我们的(第)?一年$/.test(t)?'一路走来':t}
function dailyPool(){
  /* 只用我们自己说过的话：已经能打开的信里的句子、回忆录里的留言、你自己写的纸条 */
  const a=[],seen=new Set(),add=(t,w)=>{t=String(t||'').trim();if(t.length<5||t.length>60||seen.has(t))return;seen.add(t);a.push({t,w:w||''})},td=todayStr();
  (S.letters||[]).filter(l=>!l.openOn||l.openOn<=td).forEach(l=>String(l.text||'').split(/[。！？!?\n]+/).forEach(x=>add(subst(x.replace(/^[\s，,、…·]+|[\s，,、]+$/g,'')),l.from!=null?nameOf(l.from):'')));
  ((S.story&&S.story.voices)||[]).forEach(v=>add(subst(v.text),nameOf(v.who)));
  (S.cfg.notes||[]).forEach(t=>add(subst(t),''));
  return a}
let dlK=null;
const nextBday=sp=>{const d=new Date(),t=todayStr(),yr=d.getFullYear();let k=yr+'-'+sp.md;if(k<t)k=(yr+1)+'-'+sp.md;return dayNum(k)-dayNum(t)};
function coverPhoto(){const L=sortDates().filter(x=>(x.photos||[]).length),f=L.find(x=>x.date===S.cfg.since),d=f||L.pop();return d?d.photos[d.photos.length-1]:null}
function renderTop(){
  const top=$('#tlTop'),n=together(),bd=S.bday,tdy=todayStr();
  const num=h('span',{class:'hn'},n!=null?'0':'—');
  const petals=h('div',{class:'petals'},Array.from({length:7},(_,i)=>h('i',{style:'left:'+(8+Math.random()*84)+'%;--s:'+(13+Math.random()*8)+'px;--d:'+(12+Math.random()*8)+'s;--l:'+(-Math.random()*16)+'s;--x:'+(Math.random()*50-25)+'px'},['❀','✿'][i%2])));
  const hero=h('div',{class:'hero',onclick:e=>burstHearts(e.clientX,e.clientY)},petals,h('div',{class:'eyebrow'},'我们已经在一起'),h('div',{class:'hero-n'},num,n!=null&&h('span',{class:'hu'},'天')),
    h('div',{class:'hero-s'},n!=null?ymd3():'去设置里填写在一起的日期'),n!=null&&h('div',{class:'hero-w'},nameOf(0),ndImg('heart',22,'inl'),nameOf(1)));
  if(n!=null)setTimeout(()=>countUp(num,n,1400),30);
  /* countdown row: birthdays + next trip */
  const chips=[];
  (S.cfg.specials||[]).filter(x=>/^\d\d-\d\d$/.test(x.md||'')).forEach(x=>{const d=nextBday(x);chips.push({d,t:nameOf(x.who)+' 生日',e:'🎂',sp:x})});
  const nt=nextTrip();if(nt)chips.push({d:nt.d,t:'北欧',e:'✈️'});
  chips.sort((a,b)=>a.d-b.d);
  const cd=chips.length&&h('div',{class:'cd'},...chips.map(c=>h('div',{class:'cd-i'+(c.d===0?' now':''),onclick:()=>{if(c.sp)showBirthday(prep(c.sp,c.d!==0))}},h('span',{class:'cd-e'},c.e),h('span',{class:'cd-t'},c.t),h('b',{},c.d===0?'今天':c.d+' 天'))));
  const bdc=bd&&h('div',{class:'us-bdcard',onclick:()=>showBirthday(bd)},h('span',{},'今天是 '+specialTitle(bd)),h('b',{},'打开 ›'));
  const pool=dailyPool();let note=null;
  if(pool.length){
    dlK=Math.floor(Math.random()*pool.length);
    const t=h('div',{class:'dl-t'}),w=h('span',{class:'dl-w'}),show=()=>{const o=pool[dlK%pool.length];t.textContent=o.t;w.textContent=o.w?'— '+o.w:''};show();
    note=h('div',{class:'dl',onclick:()=>{let k;do{k=Math.floor(Math.random()*pool.length)}while(pool.length>1&&k%pool.length===dlK%pool.length);dlK=k;t.style.opacity=0;setTimeout(()=>{show();t.style.opacity=1},220)}},h('div',{class:'dl-k'},'今日一句 · 轻点换一句'),t,w);
  }
  const nd=S.dates.filter(d=>d.date<=tdy).length,cp=coverPhoto();
  const cnt=S.story?(S.story.chapters||[]).length:0;
  const sd=S.cfg.since?S.cfg.since.slice(2).replace(/-/g,'.'):'';
  const cov=h('div',{class:'ar-cov'},h('i',{class:'ar-tape'}),h('div',{class:'ar-ph'},cp?null:h('span',{class:'ar-heart'},'♥')),h('small',{},sd||'♡'));if(cp)fetchPhoto('th',cp).then(u=>{if(u){const e=cov.querySelector('.ar-ph');e.style.setProperty('--ph','url('+u+')')}}).catch(()=>{});
  const story=h('div',{class:'arch',onclick:()=>(S.story||STORY_EDIT)?openStory():openSettings()},cov,h('div',{class:'ar-l'},h('div',{class:'ar-k'},'THE STORY SO FAR'),h('div',{class:'ar-t'},S.story?storyTitle():'一路走来')),h('div',{class:'ar-go'},h('i',{class:'f7-icons'},'arrow_right')));
  top.replaceChildren(...[hero,bdc,cd,note,story].filter(Boolean));
}
/* save in the background: the screen updates at once; if the cloud write fails twice, roll back and say so */
async function bgPut(kind,o,undo){
  for(let k=0;k<3;k++){try{await Store.put(kind,o);return}catch(e){if(k<2)await new Promise(r=>setTimeout(r,1200*(k+1)))}}
  try{undo&&undo()}catch(e){}toast('没存上，网络不好，请再保存一次');
}
/* one entry on the timeline: a memory or a デート */
function entryRow(x,isDate,no,fut,extra){
  const p=dateParts(x.date),wd=WD[new Date(+p.y,p.m-1,p.d).getDay()],ph=(x.photos||[]).concat(extra||[]);
  const body=h('div',{class:'er-body'},
    h('div',{class:'er-tag'+(isDate?' dt':'')},isDate?(fut?'出発 · 即将':'デート · '+no):nameOf(x.who??2)),
    (()=>{const t=isDate?(lowTitle(x)&&ph.length?'':dateTitle(x)):cleanTitle(x.title);return t&&h('div',{class:'er-t'},t)})(),
    x.place&&!(isDate&&ph.length)&&h('div',{class:'er-p'},h('i',{class:'f7-icons'},'location_fill'),x.place),
    x.text&&h('div',{class:'er-x'},x.text),mosaic(extra&&extra.length?Object.assign({},x,{photos:ph}):x));
  const row=h('div',{class:'er'+(ph.length||x.text||x.place?'':' slim')+(isDate?' isdate':'')+(fut?' fut':''),onclick:()=>isDate?openDate(x):openMem(x)},h('div',{class:'er-d'},h('b',{},p.d),h('small',{},wd),(()=>{if(!isDate)return null;const sp=dateSpan(x);if(!(sp.b>sp.a))return null;const q=dateParts(sp.b);return h('small',{class:'er-e'},'→ '+q.m+'.'+q.d)})()),body);
  rio.observe(row);return row;
}
function renderTL(){
  const box=$('#tlList'),q='',dasc=sortDates(),no=new Map(dasc.map((d,i)=>[d.id,i+1])),tdy=todayStr();
  let ms=S.mem.map(x=>({x,d:0})).concat(S.dates.map(x=>({x,d:1})));
  if(q)ms=ms.filter(o=>[o.x.title,o.x.text,o.x.place,o.x.date,o.d?'デート 约会 见面':''].join(' ').toLowerCase().includes(q));
  /* photo-only memories go under the matching date (出かけ) instead of a block of their own; only unmatched ones stay separate */
  const fold=new Map(),lv=liveStart(),lr=lv?liveRec():null;
  if(!q)ms=ms.filter(o=>{
    const m=o.x;if(o.d||m.title||m.text||m.place||!(m.photos||[]).length)return true;
    const hit=S.dates.find(x=>{const sp=dateSpan(x);return m.date>=sp.a&&m.date<=sp.b})||(lr&&m.date>=lv&&m.date<=tdy?lr:null);
    if(!hit)return true;
    (fold.get(hit.id)||fold.set(hit.id,[]).get(hit.id)).push(...m.photos);return false});
  ms.sort((a,b)=>(b.x.date||'').localeCompare(a.x.date||'')||(b.x.created||0)-(a.x.created||0));
  if(!ms.length){box.replaceChildren(h('div',{class:'us-empty'},h('div',{class:'e'},ndImg('idle',84)),q?'没有找到相关的回忆':(VIEW?'还没有回忆':'还没有回忆 点右上角的 ＋ 记下第一笔')));return}
  const wrap=h('div',{class:'tl'});let cy='',cm='';
  for(const o of ms){
    const[y,m]=(o.x.date||'0000-00-00').split('-');
    if(y!==cy){cy=y;cm='';wrap.append(h('div',{class:'er-y'},h('b',{},y),h('i')))}
    if(m!==cm){cm=m;wrap.append(h('div',{class:'er-m'},h('b',{},MONEN[+m]),h('span',{},MCN[+m])))}
    wrap.append(entryRow(o.x,o.d,no.get(o.x.id),o.d&&o.x.date>tdy,o.d?fold.get(o.x.id):null));
  }

  for(const y of wrap.querySelectorAll('.er-y')){
    y.setAttribute('role','button');y.tabIndex=0;y.title='跳转年份';
    const jump=()=>sheet(h('div',{class:'block'},h('div',{class:'jump-years'},[...wrap.querySelectorAll('.er-y')].map(t=>h('button',{onclick:()=>{app.sheet.close();t.scrollIntoView({block:'center'})}},t.textContent)))));
    y.onclick=jump;y.onkeydown=e=>{if(e.key==='Enter')jump()}
  }
  box.replaceChildren(wrap,mascotFoot());
}
let albumMode='all';
function renderAlbum(){
  const m=$('#bd-album'),ids=[],caps=[];
  for(const p of allPhotos().sort((a,b)=>b.day.localeCompare(a.day)||b.c-a.c)){ids.push(p.id);caps.push((p.cap?p.cap+' · ':'')+fmtDate(p.day))}
  if(!ids.length){m.replaceChildren(h('div',{class:'us-empty'},h('div',{class:'e'},ndImg('heart',84)),(VIEW?'还没有照片':'还没有照片 点右上角的 ＋ 或到相册点「导入照片」')));return}
  m.replaceChildren(
    h('div',{class:'block-title'},ids.length+' 张照片',h('button',{class:'album-filter',onclick:()=>{albumMode=albumMode==='all'?'star':'all';renderAlbum()}},albumMode==='all'?'☆ 收藏':'全部')),
    h('div',{class:'us-quick'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>openShow(slides()))},h('i',{class:'f7-icons'},'play_rectangle'),'放映'),h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(bulkImport)},h('i',{class:'f7-icons'},'photo_on_rectangle'),'导入照片')),
    (()=>{const shown=ids.map((id,i)=>i).filter(i=>albumMode==='all'||CardBack.find(ids[i])?.star);
        if(!shown.length)return h('div',{class:'block'},'打开照片 → 翻面 → 收藏并保存');
        const filtered=shown.map(i=>ids[i]),labels=shown.map(i=>caps[i]);
        return h('div',{class:'us-grid',style:'margin-top:12px'},filtered.map((id,i)=>photoEl(id,()=>openLB(filtered,i,labels))))})(),
    mascotFoot());
}
/* ---- 信封：一封一个大信封，左右滑；点开有拆信动画，再进去读 ---- */
const HEART='<svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor"><path d="M12 20.8C5.4 15.600 2.600 12 2.600 8.600a4.800 4.800 0 0 1 9.400-1.400 4.800 4.800 0 0 1 9.400 1.400c0 3.400-2.800 7-9.400 12.200z"/></svg>'.replace(/\.600/g,'.6').replace(/\.800/g,'.8').replace(/\.400/g,'.4').replace(/\.200/g,'.2');
function envEl(l,withPaper){
  const him=l.from===1,sl=sealed(l);
  const e=h('div',{class:'lv-env '+(him?'him':'her')+(sl?' locked':'')},
    h('div',{class:'lv-back'}),
    h('div',{class:'lv-paper'},h('i'),h('i'),h('i'),h('i')),
    h('div',{class:'lv-front'}),h('div',{class:'lv-pocket'}),
    h('div',{class:'lv-to'},h('small',{},'to'),nameOf(l.from===0?1:0)),
    h('div',{class:'lv-flap'}),
    h('div',{class:'lv-seal'}));
  e.querySelector('.lv-seal').innerHTML=sl?'<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="11" width="12" height="9" rx="2" fill="currentColor" stroke="none"/><path d="M8.500 11V8.500a3.500 3.500 0 0 1 7 0V11"/></svg>':HEART;
  return e;
}
function renderLetters(){
  const m=$('#bd-letters'),ls=S.letters.slice().sort((a,b)=>(b.openOn||'')<(a.openOn||'')?-1:1);
  if(!ls.length){m.replaceChildren(h('div',{class:'us-empty'},h('div',{class:'e'},'💌'),(VIEW?'还没有信':'还没有信 点右上角的 ＋ 写一封 可以设「到某一天才能打开」')));return}
  const cnt=h('div',{class:'lv-cnt'},'1 / '+ls.length);
  const track=h('div',{class:'lv-track'},ls.map((l,i)=>{
    const sl=sealed(l),to=nameOf(l.from===0?1:0),env=envEl(l);
    const slide=h('div',{class:'lv-slide'},
      h('div',{class:'lv-card',onclick:tap(()=>{if(sl){env.classList.remove('shake');void env.offsetWidth;env.classList.add('shake');toast('还要 '+(dayNum(l.openOn)-dayNum(todayStr()))+' 天，到 '+fmtDate(l.openOn)+' 才能打开');return}readLetter(l,env)})},env),
      h('div',{class:'lv-cap'},h('b',{},l.title||'一封信'),h('span',{},nameOf(l.from)+' 写给 '+to+(l.openOn?' · '+fmtDate(l.openOn):'')),sl&&!VIEW&&h('a',{href:'#',onclick:tap(()=>openLetterEditor(l))},'编辑')));
    return slide}));
  const fit=()=>{const c=track.getBoundingClientRect(),mid=c.top+c.height/2;let best=0,bd=1e9;
    [...track.children].forEach((s,i)=>{const r=s.getBoundingClientRect(),d=(r.top+r.height/2-mid)/r.height,a=Math.abs(d);if(a<bd){bd=a;best=i}
      const k=Math.min(1,a);s.firstChild.style.transform='scale('+(1-k*.2)+') translateY('+(d*-18)+'px)';s.style.opacity=1-k*.7});
    cnt.textContent=(best+1)+' / '+ls.length};
  let raf=0;track.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(fit)},{passive:true});
  m.replaceChildren(h('div',{class:'lv-wrap'},track,cnt));
  requestAnimationFrame(fit);
}
function readLetter(l){
  const him=l.from===1,env=envEl(l),paras=(l.text||'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
  const close=()=>{ov.classList.remove('read','on');setTimeout(()=>ov.remove(),450)};
  const card=h('div',{class:'lv-sheet paper-'+(l.sheet||0)+' '+(him?'him':'her')},
    h('div',{class:'lv-sh-top'},h('span',{},nameOf(l.from)+' → '+nameOf(l.from===0?1:0)+(l.openOn?'　'+fmtDate(l.openOn):'')),!VIEW&&h('a',{href:'#',onclick:tap(()=>{close();setTimeout(()=>openLetterEditor(l),480)})},'编辑')),
    l.title&&h('h2',{},l.title),
    h('div',{class:'lv-body'},paras.map((t,i)=>h('p',{style:'--d:'+Math.min(i,14)*70+'ms'},t))),
    l.photo&&photoEl(l.photo,()=>{close();setTimeout(()=>openLB([l.photo],0,[]),500)}),
    l.ink?.startsWith('data:image/png;base64,')&&h('img',{src:l.ink,alt:'手写签名',style:'display:block;width:68%;margin-left:auto'}),l.sign&&h('div',{class:'hand-sign'},l.sign),h('div',{class:'lv-end'},mascotFoot({w:70})));
  const ov=h('div',{class:'lv-read'},h('div',{class:'lv-stage'},env),card,h('a',{class:'lv-x',href:'#',onclick:tap(close)},h('i',{class:'f7-icons'},'xmark')));
  document.body.append(ov);
  let stage=0;const go=()=>{ov.classList.add('read');stage=9};
  const T=[setTimeout(()=>{if(!stage)env.classList.add('open')},450),setTimeout(()=>{if(!stage){env.classList.add('lift');const r=env.getBoundingClientRect();buddyBurst(r.left+r.width/2,r.top+r.height*.3,5)}},1250),setTimeout(()=>{if(!stage)go()},2250)];
  ov.addEventListener('click',e=>{if(!stage&&!e.target.closest('.lv-x')){T.forEach(clearTimeout);env.classList.add('open','lift');setTimeout(go,260);const r=env.getBoundingClientRect();buddyBurst(r.left+r.width/2,r.top+r.height*.3,4)}});
  requestAnimationFrame(()=>ov.classList.add('on'));
}

/* ---- forms ---- */
function openMem(x){
  const isNew=!x;x=x||{id:uid(),date:todayStr(),who:0,photos:[],created:Date.now()};
  const photos=x.photos.slice(),pending=[];let touched=!isNew;
  const date=h('input',{type:'date',value:x.date,oninput:()=>touched=true}),title=h('input',{type:'text',value:x.title||'',placeholder:'可以不写',maxlength:80}),text=h('textarea',{class:'resizable',placeholder:'今天发生了什么…',style:'min-height:120px'},x.text||''),place=h('input',{type:'text',value:x.place||'',placeholder:'可选',maxlength:60});
  const who=h('select',{},[0,1,2].map(i=>h('option',{value:i,selected:(x.who??0)===i},i===2?'我们一起':nameOf(i)+' 写的')));
  const pv=h('div',{class:'us-pv'});
  const drawPv=()=>{pv.replaceChildren(...photos.map((id,i)=>{const e=h('div',{},h('i',{onclick:()=>{photos.splice(i,1);drawPv()}},'×'));fetchPhoto('th',id).then(u=>{if(u)e.style.backgroundImage='url('+u+')'}).catch(()=>{});return e}),...pending.map((p,i)=>h('div',{style:'background-image:url('+p.url+')'},h('i',{onclick:()=>{pending.splice(i,1);drawPv()}},'×'))))};
  const file=h('input',{type:'file',accept:'image/*',multiple:true,hidden:true,onchange:e=>{for(const f of e.target.files){pending.push({f,url:URL.createObjectURL(f)});if(!touched&&pending.length===1&&f.lastModified)date.value=ymd(new Date(f.lastModified))}e.target.value='';drawPv()}});
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    if(!text.value.trim()&&!title.value.trim()&&!photos.length&&!pending.length){toast('写点什么或放张照片吧');return}
    if(save.dataset.b)return;save.dataset.b=1;
    try{
      for(let i=0;i<pending.length;i++){save.textContent=(i+1)+'/'+pending.length;photos.push(await uploadPhoto(pending[i].f))}
      save.textContent='保存中';
      const o=Object.assign({},x,{date:date.value||todayStr(),title:title.value.trim(),text:text.value,place:place.value.trim(),who:+who.value,photos,updated:Date.now()});
      const i=S.mem.findIndex(m=>m.id===o.id),prev=i>=0?S.mem[i]:null;if(i>=0)S.mem[i]=o;else S.mem.push(o);
      app.popup.close();render();toast('已保存');
      bgPut('mem',o,()=>{if(prev){const j=S.mem.findIndex(m=>m.id===o.id);if(j>=0)S.mem[j]=prev}else S.mem=S.mem.filter(m=>m.id!==o.id);render()});
      for(const id of (x.photos||[]).filter(id=>!photos.includes(id))){Store.del('ph',id).catch(()=>{});Store.del('th',id).catch(()=>{})}
    }catch(e){toast('保存失败：'+(e.message||e));delete save.dataset.b;save.textContent='保存'}
  })},'保存');
  popup({title:isNew?'记一笔':'编辑回忆',right:save,body:h('div',{},
    list(row('日期',date),row('谁写的',who,true)),
    list(row('标题',title),row('内容',text),row('地点',place)),
    h('div',{class:'block'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>file.click())},h('i',{class:'f7-icons',style:'font-size:18px;margin-right:6px'},'photo_on_rectangle'),'添加照片'),file),pv,
    !isNew&&h('div',{class:'block'},h('a',{class:'button button-round color-red',href:'#',onclick:tap(()=>confirmDel('这条回忆会移到保管箱，照片仍会保留。',async()=>{try{await Store.del('mem',x.id);for(const id of x.photos||[]){Store.del('ph',id).catch(()=>{});Store.del('th',id).catch(()=>{})}S.mem=S.mem.filter(m=>m.id!==x.id);app.popup.close();render()}catch(e){toast('删除失败')}}))},'删除这条回忆')))});
  drawPv();
}
function openLetterEditor(l){
  const isNew=!l;l=l||{id:uid(),from:0,created:Date.now(),openOn:''};
  const title=h('input',{type:'text',value:l.title||'',placeholder:'比如：给 19 岁的你',maxlength:60}),text=h('textarea',{style:'min-height:300px;font-family:var(--us-serif);line-height:1.9',placeholder:'亲爱的…'},l.text||''),on=h('input',{type:'date',value:l.openOn||''});
  const pad=h('canvas',{width:600,height:160,style:'display:block;width:100%;height:90px;touch-action:none;background:#fffcf7;border:1px dashed #bd9274'}),pen=pad.getContext('2d');
  let ink=l.ink||'',drawing=false;
  if(ink&&ink.startsWith('data:image/png;base64,')){const old=new Image();old.onload=()=>{if(ink===l.ink)pen.drawImage(old,0,0)};old.src=ink}
  const point=e=>{const r=pad.getBoundingClientRect();return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*160/r.height]};
  pad.onpointerdown=e=>{drawing=true;pad.setPointerCapture(e.pointerId);pen.beginPath();pen.moveTo(...point(e));pen.lineWidth=3;pen.lineCap='round';pen.strokeStyle='#604338'};
  pad.onpointermove=e=>{if(drawing){pen.lineTo(...point(e));pen.stroke()}};
  pad.onpointerup=pad.onpointercancel=()=>{drawing=false;ink=pad.toDataURL()};
  const clear=h('button',{type:'button',class:'button',onclick:()=>{ink='';pen.clearRect(0,0,600,160)}},'清除手写签名');
  const sign=h('input',{value:l.sign||'',maxlength:45,placeholder:'落款'}),
    sheet=h('select',{},['奶油纸','蓝格纸','玫瑰纸'].map((s,i)=>h('option',{value:i,selected:l.sheet===i},s))),
    photo=h('select',{},h('option',{value:''},'不附照片'),allPhotos().map((x,i)=>h('option',{value:x.id,selected:x.id===l.photo},x.day+' · '+(x.cap||'照片')+' #'+(i+1))));
  const from=h('select',{},[0,1].map(i=>h('option',{value:i,selected:l.from===i},nameOf(i)+' 写的')));
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    if(save.dataset.b)return;save.dataset.b=1;
    try{const o=Object.assign({},l,{title:title.value.trim(),text:text.value,openOn:on.value,ink,sign:sign.value,sheet:+sheet.value,photo:photo.value,from:+from.value});await Store.put('letter',o);const i=S.letters.findIndex(x=>x.id===o.id);if(i>=0)S.letters[i]=o;else S.letters.push(o);app.popup.close();render();toast('已保存 💌')}catch(er){toast('保存失败');delete save.dataset.b}
  })},'保存');
  popup({title:isNew?'写一封信':'编辑信',right:save,body:h('div',{},
    list(row('谁写的',from,true),row('哪天才能打开（可留空）',on)),list(row('标题',title),row('正文',text),row('信纸',sheet,true),row('附件照片',photo,true),row('落款',sign)),h('div',{class:'block'},'手写签名（可选）',pad,clear),
    foot('到日期之前，信只会显示成一个信封。这是小小的仪式感，不是真正的加密，所以对方点「编辑」仍然能看到内容。'),
    !isNew&&h('div',{class:'block'},h('a',{class:'button button-round color-red',href:'#',onclick:tap(()=>confirmDel('确定删除这封信吗？',async()=>{await Store.del('letter',l.id);S.letters=S.letters.filter(x=>x.id!==l.id);app.popup.close();render()}))},'删除这封信')))});
}
function openSettings(first){
  const n0=h('input',{type:'text',value:S.cfg.names[0]||'',placeholder:'第一个人'}),n1=h('input',{type:'text',value:S.cfg.names[1]||'',placeholder:'第二个人'}),since=h('input',{type:'date',value:S.cfg.since||''}),live=h('input',{type:'date',value:S.cfg.live||liveStart()||''});
  const item=(ic,t,sub,fn,cls,after)=>h('li',{},h('a',{class:'item-link item-content st-item '+(cls||''),href:'#',onclick:tap(fn)},h('div',{class:'item-media'},h('i',{class:'f7-icons'},ic)),h('div',{class:'item-inner'},h('div',{class:'item-title'},t,sub&&h('div',{class:'item-footer'},sub)),after?h('div',{class:'item-after'},after):null)));
  /* 把填过的内容存起来（返回、点「完成」、去别的功能之前都会存） */
  const commit=async()=>{
    S.cfg.names=[n0.value.trim()||'我',n1.value.trim()||'你'];S.cfg.since=since.value;S.cfg.live=live.value;S.cfg._seen=true;
    await saveCfg();checkSpecial(true);render()};
  const safe=async()=>{if(VIEW)return true;try{await commit();return true}catch(er){toast('保存失败');return false}};
  const go=fn=>async()=>{if(await safe()){app.popup.close();setTimeout(fn,350)}};
  const done=h('a',{class:'link',href:'#',onclick:tap(async()=>{if(VIEW||Store.offline||!Store.ready){app.popup.close();return}if(await safe()){app.popup.close();toast('已保存')}})},'完成');
  const p=popup({title:'设置',right:done,cls:'st',left:h('span'),body:h('div')});
  const q=c=>p.el.querySelector(c),titleEl=q('.navbar .title'),leftEl=q('.navbar .left'),rightEl=q('.navbar .right'),pc=q('.page-content');
  const group=(t,...k)=>[t&&h('div',{class:'st-h'},t),...k].filter(Boolean);
  const box=(...li)=>h('div',{class:'list inset st-list'},h('ul',{},...li));
  const item_mode=()=>group('模式',box(item(VIEW?'eye':'pencil','当前：'+(VIEW?'纯享模式':'编辑模式'),VIEW?'只能看，不能改。点这里切换到编辑':'可以编辑。点这里切换到纯享（只看，不能改）',()=>{
    app.dialog.confirm(VIEW?'切换到编辑模式？之后这台设备可以修改所有内容。':'切换到纯享模式？这台设备将只能浏览，不能修改任何内容，设置里也只留下必要的几项。',VIEW?'编辑模式':'纯享模式',()=>setMode(VIEW?'edit':'view'))
  }))).flat();
  const show=(t,kids,back)=>{titleEl.textContent=t;
    leftEl.replaceChildren(back?h('a',{class:'link',href:'#',onclick:tap(async()=>{if(await safe())hub()})},'‹ 设置'):h('span'));
    rightEl.replaceChildren(back?h('span'):done);
    pc.replaceChildren(h('div',{class:'st-body'},...kids));pc.scrollTop=0};
  /* 子页面 */
  const pgWe=()=>show('我们的资料',[...group('',list(row('第一个人',n0),row('第二个人',n1),row('在一起的日子',since),row('住在一起的第一天',live))),foot('名字和日期之后都可以改。这些内容和照片一样加密保存，只有你们两个人看得到。')],true);
  const pgPhoto=()=>show('整理照片',[...group('',box(
      item('arrow_right_arrow_left','合并某天的照片','比如把 6.9 的并到 6.10',go(movePhotos)),
      item('rectangle_stack','合并住在一起以来的照片','不再按天分开',go(mergeLive)),
      item('eye_slash','不想显示的标题','有照片的约会只让照片说话',go(hideTitles)),
      item('photo_on_rectangle','还没有照片的约会','点进去补照片',go(noPhotoDates)))),
    foot('批量放照片请在「相册」里点「导入照片」。')],true);
  let hc=0,hct=0;
  function hub(){
    const nm=nameOf(0)+' ♡ '+nameOf(1),tdy=todayStr(),bits=[];
    if(since.value)bits.push('在一起第 '+(dayNum(tdy)-dayNum(since.value)+1)+' 天');
    if(live.value&&live.value<=tdy)bits.push('住在一起第 '+(dayNum(tdy)-dayNum(live.value)+1)+' 天');
    show('设置',[
      h('a',{class:'st-hero',href:'#',onclick:tap(()=>{clearTimeout(hct);hc++;if(hc>=5){hc=0;mascotParty();return}hct=setTimeout(()=>{hc=0},900)})},h('b',{},n0.value.trim()||'我',ndImg('heart',30,'inl'),n1.value.trim()||'你'),h('span',{},bits.join(' · ')||'在下面的「我们的资料」里填上名字和纪念日')),
      ...item_mode(),
      ...(VIEW?[]:[
        ...group('我们',box(item('person_2','我们的资料','名字、纪念日',pgWe),item('gift','生日','惊喜、小纸条，可以预览',go(()=>openBirthdayEditor(0,true)),'',(S.cfg.specials||[]).length?(S.cfg.specials||[]).length+' 个':''))),
        ...group('内容',box(item('book',S.story?'重新导入回忆录':'导入回忆录',null,importStory),item('envelope','导入信件',null,go(importLetters)),item('photo_on_rectangle','整理照片',null,pgPhoto),item('doc_on_doc','约会去重','合并重复的约会记录',go(dedupeDates)))),
        ...group('安全',box(item('lock','第二道密码',S.cfg.g2?'已开启，新设备登录后还要再输一次':'登录后再输一个密码才能进',()=>setupGate2(),'',S.cfg.g2?'开':'关'))),
        ...group('备份',box(item('tray_arrow_down','导出备份','全部文字、照片和网站文件',()=>{show('导出备份',exportBackupPage(),true)}))),
        ...group('更多',box(item('square_grid_2x2','更多功能','纸条、问答、愿望、时间胶囊',()=>{p.close();setTimeout(()=>Nest.open(),380)})))
      ]),
      ...group('这台设备',box(item('airplane','为离线做准备','存到这台设备里，飞机上也能看',go(prepOffline)),item('music_note','背景音乐',null,openMusicSheet,'',Music.mode()==='off'?'关':'开'))),
      h('div',{class:'list inset st-list st-out'},h('ul',{},item('square_arrow_right','退出登录',null,go(logout),'st-red'))),mascotFoot({faint:1,w:46})]);
  }
  if(first){hub();pgWe();pc.querySelector('.st-body').prepend(foot('先填上名字和日子，点左上角「设置」返回，再点「完成」。'))}else hub();
}

/* 住在一起以来的照片：全都放进同一条「同居」记录，不按天拆开 */
/* 选出哪些标题不想在有照片的约会上显示（只是不显示，不会删掉内容） */
function hideTitles(){
  const cnt=new Map();S.dates.forEach(x=>{const t=dateTitle(x);if(t&&(x.photos||[]).length)cnt.set(t,(cnt.get(t)||0)+1)});
  const hid=new Set([...cnt.keys()].filter(t=>lowTitle({title:t})));const rows=h('ul');
  const draw=()=>rows.replaceChildren(...[...cnt].map(([t,n])=>{const on=hid.has(t);return h('li',{},h('a',{class:'item-link item-content',href:'#',onclick:tap(()=>{if(on)hid.delete(t);else hid.add(t);S.cfg.hideTitles=[...hid];saveCfg();render();draw()})},h('div',{class:'item-inner'},h('div',{class:'item-title'},t,h('div',{class:'item-footer'},n+' 次')),h('div',{class:'item-after'},on?'已隐藏':'显示'))))}));
  draw();popup({title:'不想显示的标题',body:h('div',{},h('div',{class:'block',style:'font-size:14px;opacity:.7'},'有照片的约会，点一下就不再显示这个标题，只让照片说话。再点一下恢复。'),h('div',{class:'list inset st-list'},rows))});
}
/* 把某一天的照片并到另一天（该天有约会就并进约会，没有就并进那天的回忆） */
function movePhotos(){
  const a=h('input',{type:'date',value:'2026-06-09'}),b=h('input',{type:'date',value:'2026-06-10'});
  const p=popup({title:'合并某天的照片',right:h('a',{class:'link',href:'#',onclick:tap(async()=>{
    const from=a.value,to=b.value;if(!from||!to||from===to){toast('选两个不一样的日子');return}
    const src=S.mem.filter(m=>m.date===from&&(m.photos||[]).length);
    if(!src.length){toast(from.replace(/-/g,'.')+' 没有单独的照片可以搬');return}
    const dt=S.dates.find(x=>{const sp=dateSpan(x);return to>=sp.a&&to<=sp.b});
    let tg=dt||S.mem.find(m=>m.date===to),kind=dt?'date':'mem',made=false;
    if(!tg){tg={id:uid(),date:to,title:'',text:'',place:'',who:2,photos:[],srcs:[],created:Date.now()};made=true}
    const ids=[].concat(...src.map(m=>m.photos)),sr=[].concat(...src.map(m=>m.srcs||[]));
    p.close();const dlg=app.dialog.progress('合并中…');
    try{
      tg.photos=(tg.photos||[]).concat(ids);if(sr.length&&(tg.srcs||[]).length===(tg.photos.length-ids.length))tg.srcs=(tg.srcs||[]).concat(sr);
      tg.pd=tg.pd||{};ids.forEach(id=>{tg.pd[id]=to});
      await Store.put(kind,tg);if(made)S.mem.push(tg);
      for(const m of src){m.photos=[];m.srcs=[];m.pd=undefined;if(!m.title&&!m.text&&!m.place){await Store.del('mem',m.id);S.mem=S.mem.filter(x=>x!==m)}else await Store.put('mem',m)}
      dlg.close();render();toast('已把 '+ids.length+' 张并到 '+to.replace(/-/g,'.'));
    }catch(e){dlg.close();render();toast('出错：'+(e.message||e))}
  })},'合并'),body:h('div',{},h('div',{class:'block',style:'font-size:14px;opacity:.7'},'把「从」那天单独放着的照片，全部并到「到」那天。那天有约会就进约会里，没有就进那天的回忆。'),h('div',{class:'list inset st-list'},h('ul',{},
    h('li',{},h('div',{class:'item-content'},h('div',{class:'item-inner'},h('div',{class:'item-title'},'从'),h('div',{class:'item-after'},a)))),
    h('li',{},h('div',{class:'item-content'},h('div',{class:'item-inner'},h('div',{class:'item-title'},'并到'),h('div',{class:'item-after'},b)))))))});
}
/* 导入信件：选一个 json 文件，里面每一封变成一个信封（已有的不会重复） */
function importLetters(){
  const f=h('input',{type:'file',accept:'application/json,.json'});
  f.onchange=async()=>{
    const file=f.files[0];if(!file)return;
    try{
      const arr=JSON.parse(await file.text());if(!Array.isArray(arr)||!arr.length)throw new Error('文件里没有信');
      const key=l=>(l.title||'')+'|'+(l.text||'').slice(0,30);
      const have=new Map(S.letters.map(l=>[key(l),l]));let n=0,sk=0,fx=0;
      const dlg=app.dialog.progress('正在放进信封…');
      try{for(const x of arr){
        const o={id:uid(),from:x.from===1?1:0,title:x.title||'',text:x.text||'',openOn:x.openOn||'',created:x.created||Date.now()};
        const ex=have.get(key(o));
        if(ex){if(ex.from!==o.from){ex.from=o.from;await Store.put('letter',ex);fx++}else sk++;continue}
        await Store.put('letter',o);S.letters.push(o);have.set(key(o),o);n++}
      }finally{dlg.close()}
      render();toast('放进了 '+n+' 个信封'+(fx?'；改正了 '+fx+' 封的作者':'')+(sk?'；跳过已有的 '+sk+' 封':''));
    }catch(e){toast('导入失败：'+(e.message||e))}
  };
  f.click();
}
/* 为飞机做准备：把所有照片和内容存到这台设备里，没网也能看 */
async function prepOffline(){
  if(isOff()){toast('先连上网，再点这个');return}
  const ids=new Set();[].concat(S.mem,S.dates).forEach(x=>(x.photos||[]).forEach(i=>ids.add(i)));
  ((S.story&&S.story.chapters)||[]).forEach(c=>(c.imgs||[]).forEach(i=>ids.add(i)));
  for(const a of [...S.home,...S.letters])if(a.photo)ids.add(a.photo);
    const present=await Cache.keys('ph'),have={ph:[...ids].filter(i=>present.has(i)).length};
  app.dialog.confirm('一共 '+ids.size+' 张照片，这台设备里已经存了 '+Math.min(have.ph,ids.size)+' 张大图。接下来把剩下的都下载下来，建议连着 Wi‑Fi，下载时请保持这个页面开着。',h('b',{},'为离线做准备').textContent,async()=>{
    const d=app.dialog.progress('正在保存到这台设备…',0);let ok=false;
    try{
      await loadAll();
      const r=await Store.prefetch([...ids],(a,b)=>{try{d.setProgress(Math.round(a/b*100));d.setText('已保存 '+Math.floor(a/2)+' / '+ids.size+' 张')}catch(e){}});
      ok=true;d.close();
      toast(r.fail?'存好了，有 '+r.fail+' 张没下载成功，再点一次可以补上':'都存好了，没有网络也能看 ✈️');
    }catch(e){if(!ok)d.close();toast('没存完：'+(e.message||e)+'，再点一次会接着存')}
  });
}
/* 约会里还没有照片的，列出来，点一下就能去补 */
function noPhotoDates(){
  const live=liveRec(),lv=liveStart(),td=todayStr();
  const has=x=>(x.photos||[]).length||S.mem.some(m=>(m.photos||[]).length&&!m.title&&!m.text&&!m.place&&((()=>{const sp=dateSpan(x);return m.date>=sp.a&&m.date<=sp.b})()||(x===live&&m.date>=lv&&m.date<=td)));
  const miss=sortDates().filter(x=>x.date<=td&&!has(x)).reverse();
  const body=miss.length?h('div',{class:'list inset st-list'},h('ul',{},miss.map(x=>h('li',{},h('a',{class:'item-link item-content',href:'#',onclick:tap(()=>{app.popup.close();setTimeout(()=>openDate(x),350)})},h('div',{class:'item-inner'},h('div',{class:'item-title'},fmtDate(x.date)+'　'+(dateTitle(x)||'（没有标题）'),x.place&&h('div',{class:'item-footer'},x.place)))))))):h('div',{class:'us-empty'},h('div',{class:'e'},'♡'),'每次约会都有照片啦');
  popup({title:miss.length?'还没有照片 · '+miss.length+' 次':'都有照片了',body,right:null});
}
function liveRec(){return S.dates.find(x=>x.date===liveStart()&&/同居/.test(x.title||''))||sortDates().find(x=>/同居/.test(x.title||''))||null}
function mergeLive(){
  const lv=liveStart(),rec=liveRec();
  if(!lv||!rec){toast('先在「见面」里记一条标题带「同居」的日期');return}
  const td=todayStr(),cand=S.mem.filter(m=>m.date>=lv&&m.date<=td&&!m.title&&!m.text&&!m.place&&(m.photos||[]).length);
  if(!cand.length){toast('没有需要合并的：已经在一起了');return}
  const n=cand.reduce((a,m)=>a+m.photos.length,0);
  app.dialog.confirm('把 '+lv.replace(/-/g,'.')+' 以来按天分开的 '+cand.length+' 天、共 '+n+' 张照片，合到「'+dateTitle(rec)+'」这一条里？','合并照片',async()=>{
    const dlg=app.dialog.progress('合并中…');
    try{
      rec.pd=Object.assign(rec.pd||{});cand.forEach(m=>m.photos.forEach(id=>{rec.pd[id]=m.date}));rec.photos=(rec.photos||[]).concat(...cand.map(m=>m.photos));rec.srcs=(rec.srcs||[]).concat(...cand.map(m=>m.srcs||[]));
      await Store.put('date',rec);
      for(const m of cand)await Store.del('mem',m.id);
      const ids=new Set(cand.map(m=>m.id));S.mem=S.mem.filter(m=>!ids.has(m.id));
      dlg.close();render();toast('已合并 '+n+' 张');
    }catch(e){dlg.close();render();toast('合并出错：'+(e.message||e))}
  });
}

/* ---- bulk import: read the real shot time (EXIF), put each photo into the matching date; hundreds at once ---- */
async function shotDay(file){
  try{
    const buf=await file.slice(0,262144).arrayBuffer(),v=new DataView(buf);
    if(v.getUint16(0)===0xFFD8){
      let o=2;
      while(o<v.byteLength-4){
        const mk=v.getUint16(o),len=v.getUint16(o+2);
        if(mk===0xFFE1&&v.getUint32(o+4)===0x45786966){
          const t=o+10,le=v.getUint16(t)===0x4949,g16=x=>v.getUint16(x,le),g32=x=>v.getUint32(x,le);
          const rd=(ifd,want)=>{const n=g16(ifd);for(let i=0;i<n;i++){const e=ifd+2+i*12;if(g16(e)===want)return{v:g32(e+8),c:g32(e+4)}}return null};
          const str=(off,c)=>{let r='';for(let i=0;i<c-1;i++)r+=String.fromCharCode(v.getUint8(t+off+i));return r};
          const i0=t+g32(t+4);let tag=null;
          const ex=rd(i0,0x8769);
          if(ex){const x=rd(t+ex.v,0x9003)||rd(t+ex.v,0x9004);if(x)tag=str(x.v,x.c)}
          if(!tag){const x=rd(i0,0x0132);if(x)tag=str(x.v,x.c)}
          const m=tag&&/^(\d{4}):(\d\d):(\d\d)/.exec(tag);if(m)return m[1]+'-'+m[2]+'-'+m[3];
          break;
        }
        if((mk&0xFF00)!==0xFF00)break;o+=2+len;
      }
    }
  }catch(e){}
  return ymd(new Date(file.lastModified||Date.now()));
}
const fileKey=f=>f.name+'|'+f.size;
function bulkImport(){
  const f=h('input',{type:'file',accept:'image/*',multiple:true});
  f.onchange=async()=>{
    const all=[...f.files];if(!all.length)return;
    const seen=new Set();S.dates.concat(S.mem).forEach(x=>(x.srcs||[]).forEach(k=>seen.add(k)));
    const files=all.filter(x=>!seen.has(fileKey(x))),skipped=all.length-files.length;
    const dlg=app.dialog.progress('正在读取拍摄时间…',0);
    /* photos imported before: fill in their shot day so each can go to its own chapter */
    let filled=0;
    if(skipped){
      const recOf=new Map();S.dates.concat(S.mem).forEach(x=>(x.srcs||[]).forEach((k,i)=>recOf.set(k,[x,i])));
      const dirty=new Set();let n=0;
      for(const f of all){if(seen.has(fileKey(f))){const r=recOf.get(fileKey(f));if(r){const[x,i]=r,id=(x.photos||[])[i];if(id&&(x.photos||[]).length===(x.srcs||[]).length&&!(x.pd&&x.pd[id])){x.pd=x.pd||{};x.pd[id]=await shotDay(f);dirty.add(x);filled++}}}if(++n%20===0)dlg.setProgress(Math.round(n/all.length*20))}
      for(const x of dirty)await Store.put(S.dates.includes(x)?'date':'mem',x);
    }
    if(!files.length){dlg.close();render();toast(filled?'补全了 '+filled+' 张照片的拍摄日期':'这些照片之前都导入过了');return}
    const groups={};let k=0;
    for(const x of files){const d=await shotDay(x);(groups[d]=groups[d]||[]).push(x);if(++k%20===0)dlg.setProgress(Math.round(k/files.length*20))}
    const days=Object.keys(groups).sort(),total=files.length;let done=0,toDates=0,toNew=0;
    try{
      for(const d of days){
        const list=groups[d],ids=[];
        for(let i=0;i<list.length;i+=4){
          const part=await Promise.all(list.slice(i,i+4).map(uploadPhoto));ids.push(...part);done+=part.length;
          dlg.setProgress(20+Math.round(done/total*80));dlg.setTitle('正在导入 '+done+'/'+total+'（请保持屏幕常亮）');
        }
        const srcs=list.map(fileKey);
        const hit=S.dates.find(x=>{const sp=dateSpan(x);return d>=sp.a&&d<=sp.b})||((lv=>lv&&d>=lv&&d<=todayStr()?liveRec():null)(liveStart()));
        if(hit){hit.pd=hit.pd||{};ids.forEach(id=>{hit.pd[id]=d});hit.photos=(hit.photos||[]).concat(ids);hit.srcs=(hit.srcs||[]).concat(srcs);await Store.put('date',hit);toDates+=ids.length}
        else{
          const mm=S.mem.find(x=>x.date===d);
          if(mm){mm.photos=(mm.photos||[]).concat(ids);mm.srcs=(mm.srcs||[]).concat(srcs);await Store.put('mem',mm)}
          else{const o={id:uid(),date:d,title:'',text:'',place:'',who:2,photos:ids,srcs,created:Date.now()};await Store.put('mem',o);S.mem.push(o)}
          toNew+=ids.length;
        }
      }
      dlg.close();render();toast((filled?'补全 '+filled+' 张日期；':'')+'导入 '+total+' 张：'+toDates+' 张进了对应的约会'+(toNew?'，'+toNew+' 张按日期放进回忆':'')+(skipped?'；跳过已导入 '+skipped+' 张':''));
    }catch(e){dlg.close();render();toast('中途出错：'+(e.message||e)+'（已导入的会保留，重新选一次会自动跳过）')}
  };
  f.click();
}

/* ---- public hooks used by core.js ---- */
const UI={
  init(){
    app=new Framework7({el:'#app',name:'App',theme:'ios',darkMode:false,touch:{tapHold:false},toast:{closeTimeout:2400},dialog:{buttonOk:'好',buttonCancel:'取消'}});
    window.app=app;
    $('#btnSettings').onclick=tap(()=>openSettings());
    $('#btnRefresh').onclick=tap(()=>UI.refresh(true));
    document.querySelectorAll('.ptr-content').forEach(el=>el.addEventListener('ptr:refresh',()=>{UI.refresh().finally(()=>app.ptr.done(el))}));
    $('#btnAdd').onclick=tap(()=>S.view==='letters'?openLetterEditor():S.view==='dates'?openDate():openMem());
    document.querySelectorAll('.tabbar .tab-link').forEach(a=>a.addEventListener('click',()=>{S.view=a.dataset.t}));
    $('#tab-tl').append(h('div',{id:'tlTop'}),h('div',{id:'tlList'}));
    $('#tab-dates').addEventListener('tab:show',()=>{const sc=document.querySelector('.dm-sc');if(sc)sc.scrollLeft=sc.scrollWidth});

  },
  async refresh(manual){const b=$('#btnRefresh i');b&&b.classList.add('spin');try{await loadAll();UI.render();if(manual)toast('已刷新')}catch(e){if(manual)toast('刷新失败，稍后再试')}b&&b.classList.remove('spin')},
  render(){Nest.refresh();renderTop();renderTL();renderDates();renderAlbum();renderLetters()},
  goLetters(){app.tab.show('#tab-letters');S.view='letters'},
  enter(){UI.render();Nest.begin();checkSpecial(true);if(!S.cfg._seen&&!S.mem.length&&!(S.cfg.specials||[]).length&&!S.cfg.since)setTimeout(()=>openSettings(true),600)}
};

/* Read-only archive. One encrypted row per line keeps large albums manageable. */
const ArchiveKit=(()=>{
  const kinds=['sys','cfg','mem','date','story','letter','ph','th','au','home'];
  const header='{"format":"orbit-archive","version":1}';
  const fail=msg=>{throw new Error(msg)};
  const digest=async s=>b64(await crypto.subtle.digest('SHA-256',TE.encode(s)));
  function scanner(password){
    let key=KEY,n=0;
    const keys=new Set(),refs=new Set(),sums=[],counts={};
    async function accept(line){
      const r=JSON.parse(line),k=r.kind,id=k+'|'+r.id;
      if(!kinds.includes(k)||typeof r.id!=='string'||keys.has(id)||!r.ct)fail('记录重复或格式异常');
      keys.add(id);counts[k]=(counts[k]||0)+1;
      if(!n&&id!=='sys|account')fail('找不到加密账号信息');
      if(id==='sys|account'){
        const w=JSON.parse(r.ct);
        if(!w.s||!w.iv||!w.ct||!Number.isInteger(w.i)||w.i<1||w.i>2000000)fail('账号信息异常');
        if(password)key=await importKey(await open_(await deriveKek(password,ub64(w.s),w.i),w));
      }else if(k!=='sys'){
        const bytes=await open_(key,r);
        if(!bytes.length)fail('发现空记录');
        if(!['ph','th','au'].includes(k)){
          const obj=JSON.parse(TD.decode(bytes));
          const photo=id=>{refs.add('ph|'+id);refs.add('th|'+id)};
          if(k==='mem'||k==='date')(obj.photos||[]).forEach(photo);
          if(k==='home'&&obj.photo)photo(obj.photo);if(k==='letter'&&obj.photo)photo(obj.photo);if(k==='story')for(const c of obj.chapters||[])(c.imgs||[]).forEach(photo);
          if(k==='cfg'&&obj.musicChunks)for(let j=0;j<obj.musicChunks;j++)refs.add('au|m'+j);
        }
      }
      sums.push(await digest(line));n++;
    }
    async function finish(){
      if(!keys.has('cfg|main')||!keys.has('sys|account'))fail('缺少配置或账号信息');
      const missing=[...refs].filter(x=>!keys.has(x)).length;
      const summary=['大图','缩略图','回忆','约会','信件','故事','音乐分片','设置','家与回收站'].map((t,i)=>t+' '+(counts[['ph','th','mem','date','letter','story','au','cfg','home'][i]]||0)).join(' · ');
      return {n,hash:await digest(sums.join('')),summary,missing};
    }
    return {accept,finish};
  }
  async function pack(progress){
    if(!KEY||!sb||isOff())fail('请联网并登录后再试');
    const who=(await sb.auth.getUser()).data?.user;
    if(!who?.id||who.email?.toLowerCase()!==ACCOUNT_EMAIL.toLowerCase())fail('登录账号不匹配，请重新登录小宇宙');
    const meta='kind,id,updated_at';
    async function read(full,consume){
      let offset=0,total;
      const size=full?5:400,marks=[];
      do{
        const r=await T().select(meta+(full?',iv,ct':''),{count:'exact'}).eq('user_id',who.id).in('kind',kinds)
          .order('kind',{ascending:false}).order('id').range(offset,offset+size-1);
        if(r.error||!Number.isInteger(r.count)||!r.data?.length)fail('云端读取不完整，请检查网络');
        if(total!==undefined&&total!==r.count)fail('数据发生变化，请暂停编辑再试');
        total=r.count;
        for(const row of r.data){
          marks.push([row.kind,row.id,row.updated_at]);
          if(consume)await consume(row);
        }
        offset+=r.data.length;
        if(full)progress('正在核对 '+offset+' / '+total);
      }while(offset<total);
      if(offset!==total)fail('数量不一致');
      return JSON.stringify(marks);
    }
    const before=await read(false),parts=[header+'\n'],scan=scanner();
    
    async function add(row){
      const s=JSON.stringify(row);
      await scan.accept(s);parts.push(new Blob([s+'\n']));
    }
    const account=await T().select(meta+',iv,ct').eq('user_id',who.id).eq('kind','sys').eq('id','account').single();
    if(account.error||!account.data)fail('未读取到账号信息');
    await add(account.data);
    let found=false;
    const actual=await read(true,async row=>{
      if(row.kind==='sys'&&row.id==='account'){
        if(row.ct!==account.data.ct)fail('账号信息发生变化');
        found=true;
      }else await add(row);
    });
    if(!found||actual!==before||before!==await read(false))fail('数据发生变化或不完整，请暂停编辑再试');
    const report=await scan.finish();
    parts.push(JSON.stringify({end:report.n,sha256:report.hash})+'\n');
    return {...report,blob:new Blob(parts,{type:'application/octet-stream'})};
  }
  async function check(file,password,progress){
    const scan=scanner(password),decoder=new TextDecoder('utf-8',{fatal:true});
    let tail='',lineNo=0,end=null;
    for(let pos=0;pos<file.size;pos+=524288){
      const data=await file.slice(pos,pos+524288).arrayBuffer();
      const lines=(tail+decoder.decode(data,{stream:true})).split('\n');
      tail=lines.pop();
      if(tail.length>64000000)fail('文件格式不符');
      for(const line of lines){
        if(end)fail('文件末尾异常');
        if(!lineNo++){if(line!==header)fail('请选择网站导出的 .orbit 文件');continue}
        if(line.startsWith('{"end":'))end=JSON.parse(line);
        else await scan.accept(line);
      }
      progress('正在验证 '+Math.min(100,Math.round((pos+data.byteLength)*100/file.size))+'%');
    }
    if(tail||decoder.decode()||!end)fail('文件被截断');
    const report=await scan.finish();
    if(end.end!==report.n||end.sha256!==report.hash)fail('文件校验不一致');
    return report;
  }
  return {pack,check};
})();

function archivePanel(){
  const state=h('div',{role:'status',style:'line-height:1.8;white-space:pre-wrap;margin:16px 0;overflow-wrap:anywhere'});
  const btn=(label,fn)=>h('button',{type:'button',class:'button button-fill',style:'margin:12px 0;height:44px',onclick:fn},label);
  const actions=h('div',{}),progress=t=>state.textContent=t;
  const file=h('input',{type:'file',style:'display:none'});
  const verify=btn('验证已保存的副本',()=>file.click());
  const create=btn('生成加密备份',()=>run());
  let url,busy=false;
  const clean=()=>{if(url)URL.revokeObjectURL(url);url=null;actions.replaceChildren()};
  file.onchange=()=>{const f=file.files[0];file.value='';if(f)run(f)};
  async function run(f){
    if(busy)return;
    busy=true;verify.disabled=create.disabled=true;
    try{
      if(!f)clean();
      progress(f?'正在检查文件…':'正在核对云端账号…');
      const r=f?await ArchiveKit.check(f,null,progress):await ArchiveKit.pack(progress);
      if(!state.isConnected)return;
      const warn=r.missing?'\n缺少 '+r.missing+' 个引用文件，副本不完整，请保留旧备份。':'\n缺失引用 0';
      progress((f?'文件校验和解密通过':'已生成，尚未保存')+' · '+r.n+' 条\n'+r.summary+warn);
      if(!f){
        url=URL.createObjectURL(r.blob);
        const name='archive-'+Date.now()+'.orbit';
        actions.append(h('a',{class:'button button-fill external',href:url,download:name,style:'height:44px;line-height:44px'},'保存副本 · '+(r.blob.size/1048576).toFixed(1)+' MB'));
        if(typeof File==='function'&&navigator.canShare){
          const files=[new File([r.blob],name,{type:r.blob.type})];
          if(navigator.canShare({files}))actions.append(btn('分享菜单 · 存储到文件',()=>navigator.share({files}).catch(()=>{})));
        }
      }
    }catch(e){progress('未完成。'+(e.name==='Error'?e.message:'请检查网络、文件或当前登录账号。')+'\n云端内容没有改动。')}
    finally{busy=false;verify.disabled=create.disabled=false}
  }
  const panel=h('div',{class:'block'},h('p',{},'联网读取当前账号已同步的回忆、约会、照片、信件、故事、音乐和设置。备份期间请保持页面打开，暂停编辑。'),create,state,actions,verify,file,h('p',{},'保存后重新选取 .orbit 文件，用本机当前密钥核对。验证不会写回云端。请保管好备份时的网站密码和文件。'),btn('返回网站（不保存设置）',()=>{if(!busy)app.popup.close()}));
  const watcher=new MutationObserver(()=>{if(!panel.isConnected){watcher.disconnect();clean()}});
  watcher.observe(document.body,{childList:true,subtree:true});
  return panel;
}


/* 照片背后的故事：相册、约会、回忆里同一张照片共用一份（存在 back-<照片id> 里），回忆章节里的小字也同步 */
const PhotoStory={
  text(id){const r=CardBack.find(id);if(r&&r.text!=null)return r.text;for(const c of (S.story&&S.story.chapters)||[])if(c.notes&&c.notes[id])return c.notes[id];return ''},
  has(id){const r=CardBack.find(id);return !!(PhotoStory.text(id)||(r&&(r.voice||r.ink)))},
  async syncStory(id,t,chapter){
    let ch=false;
    for(const c of (S.story&&S.story.chapters)||[]){
      const mine=c===chapter||(c.notes&&id in c.notes);if(!mine)continue;
      c.notes=c.notes||{};if(t){if(c.notes[id]!==t){c.notes[id]=t;ch=true}}else if(id in c.notes){delete c.notes[id];ch=true}
    }
    if(ch)await saveStory()
  },
  async setText(id,t,chapter){
    const prev=CardBack.find(id)||{},row=Object.assign({voice:'',ink:'',star:false},prev,{id:'back-'+id,type:'photoBack',photo:id,text:t,at:Date.now()});
    await Store.put('home',row);S.home=[row,...S.home.filter(x=>x.id!==row.id)];
    await PhotoStory.syncStory(id,t,chapter)
  }
};
const CardBack=(()=>{
 const find=id=>S.home.find(x=>x.id==='back-'+id);
 function open(id,chapter){
   if(!id||document.querySelector('.photo-reverse'))return;
   const prev=find(id)||{},fallback=chapter?.notes?.[id]||S.story?.chapters?.find(c=>c.notes?.[id])?.notes[id]||'';
   const meta=allPhotos().find(x=>x.id===id);
   let starred=!!prev.star,voice=prev.voice||'',ink=prev.ink||'',rec,stream,timer,active=true,busy=false,waiting=false;
   const button=(text,fn)=>h('button',{type:'button',onclick:fn},text);
   const state=h('small',{role:'status'}),sound=h('div',{}),star=button(starred?'★ 已收藏':'☆ 收藏',()=>{starred=!starred;star.textContent=starred?'★ 已收藏':'☆ 收藏'});
   const note=h('textarea',{placeholder:'写下这张照片背后的故事…',maxlength:1500,'aria-label':'照片背后的故事'},prev.text??fallback);
   const canvas=h('canvas',{width:800,height:220,'aria-label':'手写留言'}),ctx=canvas.getContext('2d');
   if(ink.startsWith('data:image/png;base64,')){const im=new Image();im.onload=()=>{if(ink===prev.ink)ctx.drawImage(im,0,0)};im.src=ink}
   const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*220/r.height]};
   let pen=false;
   canvas.onpointerdown=e=>{pen=true;canvas.setPointerCapture(e.pointerId);ctx.lineCap='round';ctx.strokeStyle='#733e52';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(...point(e))};
   canvas.onpointermove=e=>{if(pen){ctx.lineTo(...point(e));ctx.stroke()}};
   canvas.onpointerup=canvas.onpointercancel=()=>{if(pen)ink=canvas.toDataURL();pen=false};
   function audio(){sound.replaceChildren();if(/^data:audio\//.test(voice))sound.append(h('audio',{controls:true,src:voice}),button('移除语音',()=>{voice='';audio()}))}
   audio();
   const stop=()=>{clearTimeout(timer);if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop())};
   const mic=button('录音 · 15 秒',async()=>{
     if(rec?.state==='recording'){stop();return}
     if(waiting||busy)return;
     if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia){state.textContent='此浏览器不支持录音';return}
     waiting=true;
     try{
       stream=await navigator.mediaDevices.getUserMedia({audio:true});
       if(!active){stop();return}
       const chunks=[];rec=new MediaRecorder(stream,{audioBitsPerSecond:32000});
       rec.ondataavailable=e=>chunks.push(e.data);
       rec.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());mic.textContent='录音 · 15 秒';
         try{const blob=new Blob(chunks,{type:rec.mimeType});if(!blob.size||blob.size>450000)throw Error();
           voice='data:'+blob.type+';base64,'+b64(await blob.arrayBuffer());audio();state.textContent='保存后可在其他设备播放'
         }catch{state.textContent='录音未保存，请缩短重试'}finally{waiting=false}};
       rec.start();mic.textContent='停止录音';state.textContent='正在录音，15 秒后自动停止';timer=setTimeout(stop,15000)
     }catch{stop();waiting=false;state.textContent='录音不可用，请检查麦克风授权'}
   });
   const close=()=>{active=false;stop();sound.querySelector('audio')?.pause();box.remove();document.removeEventListener('keydown',key,true)};
   const cancel=()=>{if(busy)return;if((waiting||starred!==!!prev.star||voice!==(prev.voice||'')||ink!==(prev.ink||'')||note.value!==(prev.text??fallback))&&!confirm('放弃这次修改？'))return;close()};
   const key=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();cancel()}};
   const save=button('保存',async()=>{
     if(waiting||busy){state.textContent='请先结束录音';return}
     const row={id:'back-'+id,type:'photoBack',photo:id,text:note.value,voice,ink,star:starred,at:Date.now()};
     busy=true;save.disabled=true;
     try{
       if(find(id)!==undefined&&find(id).at!==prev.at)throw Error('这张照片刚刚有更新，请重新打开');
       await Store.put('home',row);S.home=[row,...S.home.filter(x=>x.id!==row.id)];try{await PhotoStory.syncStory(id,note.value.trim(),chapter)}catch(e){}close();renderAlbum();toast('已保存')
     }catch{state.textContent='未保存，请检查网络或重新打开后重试'}finally{busy=false;save.disabled=false}
   });
   const box=h('div',{class:'photo-reverse',role:'dialog','aria-modal':'true','aria-label':'照片背面'},
    h('div',{class:'back-paper'},h('header',{},h('small',{},meta?.day||'这一刻'),star),note,canvas,
    h('footer',{},button('清除笔迹',()=>{ink='';ctx.clearRect(0,0,800,220)}),mic),sound,state,h('footer',{},button('翻回正面',cancel),save)));
   box.addEventListener('click',e=>e.stopPropagation());document.addEventListener('keydown',key,true);document.body.append(box);
   if(VIEW){/* 纯享：只能看背面的字、手写和语音 */
     note.readOnly=true;canvas.style.pointerEvents='none';if(!ink)canvas.style.display='none';if(!(prev.text??fallback))note.style.display='none';if(!voice)sound.style.display='none';
     box.querySelectorAll('button').forEach(b=>{if(!/翻回正面/.test(b.textContent))b.style.display='none'});
     }
 }
 return {open,find}
})();

/* 导出所有文字（明文 json，不含照片）：回忆录、信、回忆、约会、生日设置里的文字 */
async function exportText(){
  const strip=o=>{if(Array.isArray(o))return o.map(strip);if(o&&typeof o==='object'){const r={};for(const k of Object.keys(o)){if(/^(photos|imgs|pd|cover|blob|data|iv|ct)$/.test(k))continue;r[k]=strip(o[k])}return r}return o};
  const out={exportedAt:new Date().toISOString(),story:strip(S.story),letters:strip(S.letters),memories:strip(S.mem),dates:strip(S.dates),config:strip({names:S.cfg.names,notes:S.cfg.notes,specials:S.cfg.specials})};
  const blob=new Blob([JSON.stringify(out,null,1)],{type:'application/json'}),name='我们的文字-'+Date.now()+'.json';
  try{if(typeof File==='function'&&navigator.canShare){const f=new File([blob],name,{type:blob.type});if(navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}}catch(e){if(e&&e.name==='AbortError')return}
  const a=h('a',{href:URL.createObjectURL(blob),download:name});document.body.append(a);a.click();a.remove();toast('已导出文字')
}

/* 第二道密码：设置 / 修改 / 关闭 */
async function setupGate2(){
  const pw=(t,title,cb)=>app.dialog.password(t,title,v=>{if(v)cb(v)});
  const create=()=>pw('输入新的第二道密码','第二道密码',a=>pw('再输一次确认','第二道密码',b=>{
    if(a!==b){toast('两次不一样');return}
    app.dialog.prompt('给个提示（可以不填，别写密码本身）','第二道密码',async hint=>{
      try{S.cfg.g2=await G2.make(a,(hint||'').trim());await saveCfg();G2.remember();toast('第二道密码开好了');UI.render()}catch(e){delete S.cfg.g2;toast('没存上，再试一次')}
    },async()=>{try{S.cfg.g2=await G2.make(a,'');await saveCfg();G2.remember();toast('第二道密码开好了')}catch(e){delete S.cfg.g2;toast('没存上，再试一次')}})
  }));
  if(!S.cfg.g2){create();return}
  pw('先输入现在的第二道密码','第二道密码',async v=>{
    if(!await G2.check(v)){toast('不对哦');return}
    app.dialog.create({title:'第二道密码',text:'已开启。要做什么？',buttons:[
      {text:'改密码',onClick:create},
      {text:'关闭',color:'red',onClick:async()=>{const old=S.cfg.g2;try{delete S.cfg.g2;await saveCfg();try{localStorage.removeItem('orbit-g2')}catch(e){}toast('已关闭')}catch(e){S.cfg.g2=old;toast('没存上，再试一次')}}},
      {text:'取消'}]}).open()
  })
}
