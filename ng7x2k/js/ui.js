'use strict';
/* ui: everything visible, built from Framework7 components. See ../DESIGN.md */
let app=null;
const sealed=l=>!!(l.openOn&&l.openOn>todayStr());
const render=()=>UI.render();

/* ---- component helpers (return DOM built with F7 class names) ---- */
const list=(...li)=>h('div',{class:'list list-strong-ios list-outline-ios inset'},h('ul',{},li.flat().filter(Boolean)));
const row=(label,input,sel)=>h('li',{class:'item-content item-input'},h('div',{class:'item-inner'},h('div',{class:'item-title item-label'},label),h('div',{class:'item-input-wrap'+(sel?' input-dropdown-wrap':'')},input)));
const foot=t=>h('div',{class:'block-footer'},t);
function popup({title,body,right,cls,left}){
  const el=h('div',{class:'popup popup-tablet-fullscreen '+(cls||'')},h('div',{class:'page'},
    h('div',{class:'navbar'},h('div',{class:'navbar-bg'}),h('div',{class:'navbar-inner'},
      h('div',{class:'left'},left||h('a',{class:'link popup-close',href:'#'},'取消')),
      h('div',{class:'title'},title),h('div',{class:'right'},right||null))),
    h('div',{class:'page-content'},body)));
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

/* ---- photo viewer: popup + Swiper zoom ---- */
function openLB(ids,start,caps){
  const imgs=ids.map(id=>h('img',{alt:''}));
  const slidesEl=ids.map((id,i)=>h('div',{class:'swiper-slide'},h('div',{class:'swiper-zoom-container'},imgs[i])));
  const cap=h('div',{class:'us-vcap'}),pg=h('div',{class:'swiper-pagination'});
  const el=h('div',{class:'popup us-viewer popup-tablet-fullscreen'},h('div',{class:'swiper'},h('div',{class:'swiper-wrapper'},slidesEl),pg),cap,h('a',{class:'us-vx popup-close',href:'#'},h('i',{class:'f7-icons'},'xmark')));
  $('#app').append(el);
  const load=i=>{for(const k of [i-1,i,i+1]){if(k<0||k>=ids.length||imgs[k].dataset.l)continue;imgs[k].dataset.l='1';fetchPhoto('th',ids[k]).then(u=>{if(u&&!imgs[k].dataset.f)imgs[k].src=u}).catch(()=>{});fetchPhoto('ph',ids[k]).then(u=>{if(u){imgs[k].dataset.f='1';imgs[k].src=u}}).catch(()=>{})}};
  let sw;
  const p=app.popup.create({el,swipeToClose:'to-bottom',on:{opened(){sw=app.swiper.create(el.querySelector('.swiper'),{zoom:{maxRatio:4},pagination:{el:pg,type:'fraction'},initialSlide:start,spaceBetween:12,on:{slideChange(s){cap.textContent=caps&&caps[s.activeIndex]||'';load(s.activeIndex)}}});cap.textContent=caps&&caps[start]||'';load(start)},closed(){try{sw&&sw.destroy();p.destroy()}catch(e){}el.remove()}}});
  p.open();load(start);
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
  const pool=S.mem.filter(x=>(x.photos&&x.photos.length)||x.text||x.title);if(!pool.length){toast('还没有回忆，先记一笔吧 💗');return}
  const x=pool[Math.floor(Math.random()*pool.length)],ps=x.photos||[];
  const s=sheet(h('h3',{style:'margin:0 0 4px;font-family:var(--us-serif)'},'🎲 '+fmtDate(x.date)+(x.title?' · '+x.title:'')),
    h('div',{class:'block-footer',style:'margin:0 0 8px'},nameOf(x.who??2)+(x.place?' · 📍'+x.place:'')),
    ps.length&&h('div',{class:'us-big'},photoEl(ps[0],()=>{s.close();openLB(ps,0,ps.map(()=>x.title||fmtDate(x.date)))})),
    x.text&&h('div',{class:'txt',style:'white-space:pre-wrap'},x.text),
    h('div',{class:'row',style:'margin-top:14px'},h('div',{class:'col'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>{s.close();setTimeout(randomMem,350)})},'再来一个 🎲'))));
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
    (x.title||x.who!=null)&&h('div',{class:'card-header'},h('span',{},x.title||fmtDate(x.date)),h('span',{class:'badge color-pink'},nameOf(x.who??2))),
    h('div',{class:'card-content card-content-padding'},x.text&&h('div',{class:'txt'},x.text),mosaic(x)),
    x.place&&h('div',{class:'card-footer'},'📍 '+x.place));
  rio.observe(c);return c;
}
function storyTitle(){const t=S.story&&S.story.intro&&S.story.intro.title;return !t||/^我们的(第)?一年$/.test(t)?'一路走来':t}
const ECG='<svg viewBox="0 0 320 44" preserveAspectRatio="none"><path class="bg" d="M0 22H112l10-2 8-16 12 38 10-22H320"/><path class="fg" d="M0 22H112l10-2 8-16 12 38 10-22H320"/></svg>';
function dailyPool(){const a=[];((S.story&&S.story.voices)||[]).forEach(v=>a.push({t:subst(v.text),w:nameOf(v.who)}));(S.cfg.notes||[]).forEach(t=>a.push({t:subst(t),w:''}));return a}
let dlK=null;
function renderTop(){
  const top=$('#tlTop'),n=together(),bd=S.bday;
  const num=h('span',{class:'hn'},n!=null?'0':'—');
  const petals=h('div',{class:'petals'},Array.from({length:16},(_,i)=>h('i',{style:'left:'+(Math.random()*100)+'%;--s:'+(15+Math.random()*15)+'px;--d:'+(10+Math.random()*9)+'s;--l:'+(-Math.random()*16)+'s;--x:'+(Math.random()*70-35)+'px'},['❀','♡','✿','♥'][i%4])));
  const ecg=h('div',{class:'ecg'});ecg.innerHTML=ECG;
  const hero=h('div',{class:'hero',onclick:e=>burstHearts(e.clientX,e.clientY)},petals,h('div',{class:'eyebrow'},'我们已经在一起'),h('div',{class:'hero-n'},num,n!=null&&h('span',{class:'hu'},'天')),ecg,
    h('div',{class:'hero-s'},n!=null?ymd3():'去设置里填写在一起的日期'),n!=null&&h('div',{class:'hero-w'},nameOf(0)+'  ♡  '+nameOf(1)));
  if(n!=null)setTimeout(()=>countUp(num,n,1600),30);
  const pool=dailyPool();let note=null;
  if(pool.length){
    if(dlK==null)dlK=dayNum(todayStr())%pool.length;
    const t=h('div',{class:'dl-t'}),w=h('div',{class:'dl-w'}),show=()=>{const o=pool[dlK%pool.length];t.textContent=o.t;w.textContent=o.w?'— '+o.w:''};show();
    note=h('div',{class:'dl',onclick:()=>{dlK++;t.style.opacity=0;setTimeout(()=>{show();t.style.opacity=1},220)}},h('div',{class:'dl-k'},'今日一句'),h('div',{class:'dl-q'},'“'),t,w,h('div',{class:'dl-h'},'轻点换一句'));
  }
  const cnt=S.story?(S.story.chapters||[]).length:0;
  const story=h('div',{class:'arch',onclick:()=>(S.story||STORY_EDIT)?openStory():openSettings()},h('div',{class:'sun'}),h('div',{class:'sp s1'},'✦'),h('div',{class:'sp s2'},'✧'),h('div',{class:'sp s3'},'✦'),
    h('div',{class:'ar-k'},'THE STORY SO FAR'),h('div',{class:'ar-t'},S.story?storyTitle():'一路走来'),
    h('div',{class:'ar-s'},S.story?'从第一通电话，到现在':(STORY_EDIT?'点开，写下你们的故事':'在设置里导入故事文件')),S.story&&h('div',{class:'ar-c'},cnt+' 个章节'),h('div',{class:'ar-go'},'开始回看',h('i',{class:'f7-icons'},'arrow_right')));
  const quick=h('div',{class:'us-quick'},
    h('a',{class:'button',href:'#',onclick:tap(randomMem)},h('i',{class:'f7-icons'},'shuffle'),'随机回忆'),
    h('a',{class:'button',href:'#',onclick:tap(()=>openShow(slides()))},h('i',{class:'f7-icons'},'play_rectangle'),'回忆放映'),
    h('a',{class:'button',href:'#',onclick:tap(bulkImport)},h('i',{class:'f7-icons'},'photo_on_rectangle'),'导入照片'));
  top.replaceChildren(...[hero,bd&&h('div',{class:'us-bdcard'},h('span',{},'🎂 今天是 '+specialTitle(bd)),h('a',{class:'button button-small',href:'#',onclick:tap(()=>showBirthday(bd))},'打开')),note,story,quick].filter(Boolean));
}
/* one entry on the timeline: a memory or a デート */
function entryRow(x,isDate,no,fut){
  const p=dateParts(x.date),wd=WD[new Date(+p.y,p.m-1,p.d).getDay()],ph=x.photos||[];
  const body=h('div',{class:'er-body'},
    h('div',{class:'er-tag'+(isDate?' dt':'')},isDate?(fut?'出発 · 即将':'デート · '+no):nameOf(x.who??2)),
    h('div',{class:'er-t'},x.title||fmtDate(x.date)),
    x.place&&h('div',{class:'er-p'},h('i',{class:'f7-icons'},'location_fill'),x.place),
    x.text&&h('div',{class:'er-x'},x.text),mosaic(x));
  const row=h('div',{class:'er'+(ph.length||x.text||x.place?'':' slim')+(isDate?' isdate':'')+(fut?' fut':''),onclick:()=>isDate?openDate(x):openMem(x)},h('div',{class:'er-d'},h('b',{},p.d),h('small',{},wd)),body);
  rio.observe(row);return row;
}
function renderTL(){
  const box=$('#tlList'),q=S.q.trim().toLowerCase(),dasc=sortDates(),no=new Map(dasc.map((d,i)=>[d.id,i+1])),tdy=todayStr();
  let ms=S.mem.map(x=>({x,d:0})).concat(S.dates.map(x=>({x,d:1})));
  if(q)ms=ms.filter(o=>[o.x.title,o.x.text,o.x.place,o.x.date,o.d?'デート 约会 见面':''].join(' ').toLowerCase().includes(q));
  ms.sort((a,b)=>(b.x.date||'').localeCompare(a.x.date||'')||(b.x.created||0)-(a.x.created||0));
  if(!ms.length){box.replaceChildren(h('div',{class:'us-empty'},h('div',{class:'e'},'♡'),q?'没有找到相关的回忆':'还没有回忆，点右上角的 ＋ 记下第一笔'));return}
  const wrap=h('div',{class:'tl'});let cy='',cm='';
  for(const o of ms){
    const[y,m]=(o.x.date||'0000-00-00').split('-');
    if(y!==cy){cy=y;cm='';wrap.append(h('div',{class:'er-y'},h('b',{},y),h('i')))}
    if(m!==cm){cm=m;wrap.append(h('div',{class:'er-m'},h('b',{},MONEN[+m]),h('span',{},MCN[+m])))}
    wrap.append(entryRow(o.x,o.d,no.get(o.x.id),o.d&&o.x.date>tdy));
  }
  box.replaceChildren(wrap);
}
function renderAlbum(){
  const m=$('#bd-album'),ids=[],caps=[];
  for(const x of sortMem())for(const id of x.photos||[]){ids.push(id);caps.push((x.title?x.title+' · ':'')+fmtDate(x.date))}
  if(!ids.length){m.replaceChildren(h('div',{class:'us-empty'},h('div',{class:'e'},'📷'),'还没有照片。点右上角的 ＋，或到时间线点「导入照片」'));return}
  m.replaceChildren(
    h('div',{class:'block-title'},ids.length+' 张照片'),
    h('div',{class:'us-quick'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>openShow(slides()))},h('i',{class:'f7-icons'},'play_rectangle'),'放映'),h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(bulkImport)},h('i',{class:'f7-icons'},'photo_on_rectangle'),'批量导入')),
    h('div',{class:'us-grid',style:'margin-top:12px'},ids.map((id,i)=>photoEl(id,()=>openLB(ids,i,caps)))));
}
function renderLetters(){
  const m=$('#bd-letters'),ls=S.letters.slice().sort((a,b)=>(b.openOn||'')<(a.openOn||'')?-1:1);
  if(!ls.length){m.replaceChildren(h('div',{class:'us-empty'},h('div',{class:'e'},'💌'),'还没有信。点右上角的 ＋ 写一封，可以设置「到某一天才能打开」'));return}
  m.replaceChildren(h('div',{class:'list media-list inset list-strong-ios list-outline-ios'},h('ul',{},ls.map(l=>{
    const s=sealed(l),to=nameOf(l.from===0?1:0);
    return h('li',{},h('a',{class:'item-link item-content',href:'#',onclick:tap(()=>s?openLetterEditor(l):readLetter(l))},
      h('div',{class:'item-media',style:'font-size:30px'},s?'💌':'📨'),
      h('div',{class:'item-inner'},h('div',{class:'item-title-row'},h('div',{class:'item-title'},l.title||'一封信'),s&&h('div',{class:'item-after'},h('span',{class:'badge color-pink'},'还有 '+(dayNum(l.openOn)-dayNum(todayStr()))+' 天'))),
        h('div',{class:'item-subtitle'},nameOf(l.from)+' 写给 '+to),h('div',{class:'item-text'},s?fmtDate(l.openOn)+' 才能打开':l.openOn?fmtDate(l.openOn)+' 开启':''))));
  }))));
}
function readLetter(l){
  const paper=h('div',{class:'us-paper'});let t=0;const full=l.text||'';
  paper.onclick=()=>{clearInterval(t);paper.textContent=full};
  popup({title:l.title||'一封信',cls:'us-letter',left:h('a',{class:'link popup-close',href:'#'},'关闭'),right:h('a',{class:'link',href:'#',onclick:tap(()=>{app.popup.close();setTimeout(()=>openLetterEditor(l),350)})},'编辑'),
    body:h('div',{class:'block'},h('div',{class:'block-footer',style:'margin:0 0 10px'},nameOf(l.from)+(l.openOn?' · '+fmtDate(l.openOn):'')),paper)});
  t=typeText(paper,full,32);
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
      await Store.put('mem',o);
      for(const id of (x.photos||[]).filter(id=>!photos.includes(id))){Store.del('ph',id).catch(()=>{});Store.del('th',id).catch(()=>{})}
      const i=S.mem.findIndex(m=>m.id===o.id);if(i>=0)S.mem[i]=o;else S.mem.push(o);
      app.popup.close();render();toast('已保存 💗');
    }catch(e){toast('保存失败：'+(e.message||e));delete save.dataset.b;save.textContent='保存'}
  })},'保存');
  popup({title:isNew?'记一笔':'编辑回忆',right:save,body:h('div',{},
    list(row('日期',date),row('谁写的',who,true)),
    list(row('标题',title),row('内容',text),row('地点',place)),
    h('div',{class:'block'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>file.click())},h('i',{class:'f7-icons',style:'font-size:18px;margin-right:6px'},'photo_on_rectangle'),'添加照片'),file),pv,
    !isNew&&h('div',{class:'block'},h('a',{class:'button button-round color-red',href:'#',onclick:tap(()=>confirmDel('这条回忆和里面的照片会一起删掉，不能恢复。',async()=>{try{await Store.del('mem',x.id);for(const id of x.photos||[]){Store.del('ph',id).catch(()=>{});Store.del('th',id).catch(()=>{})}S.mem=S.mem.filter(m=>m.id!==x.id);app.popup.close();render()}catch(e){toast('删除失败')}}))},'删除这条回忆')))});
  drawPv();
}
function openLetterEditor(l){
  const isNew=!l;l=l||{id:uid(),from:0,created:Date.now(),openOn:''};
  const title=h('input',{type:'text',value:l.title||'',placeholder:'比如：给 19 岁的你',maxlength:60}),text=h('textarea',{style:'min-height:300px;font-family:var(--us-serif);line-height:1.9',placeholder:'亲爱的…'},l.text||''),on=h('input',{type:'date',value:l.openOn||''});
  const from=h('select',{},[0,1].map(i=>h('option',{value:i,selected:l.from===i},nameOf(i)+' 写的')));
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    if(save.dataset.b)return;save.dataset.b=1;
    try{const o=Object.assign({},l,{title:title.value.trim(),text:text.value,openOn:on.value,from:+from.value});await Store.put('letter',o);const i=S.letters.findIndex(x=>x.id===o.id);if(i>=0)S.letters[i]=o;else S.letters.push(o);app.popup.close();render();toast('已保存 💌')}catch(er){toast('保存失败');delete save.dataset.b}
  })},'保存');
  popup({title:isNew?'写一封信':'编辑信',right:save,body:h('div',{},
    list(row('谁写的',from,true),row('哪天才能打开（可留空）',on)),list(row('标题',title),row('正文',text)),
    foot('到日期之前，信只会显示成一个信封。这是小小的仪式感，不是真正的加密，所以对方点「编辑」仍然能看到内容。'),
    !isNew&&h('div',{class:'block'},h('a',{class:'button button-round color-red',href:'#',onclick:tap(()=>confirmDel('确定删除这封信吗？',async()=>{await Store.del('letter',l.id);S.letters=S.letters.filter(x=>x.id!==l.id);app.popup.close();render()}))},'删除这封信')))});
}
function openSettings(first){
  const n0=h('input',{type:'text',value:S.cfg.names[0]||'',placeholder:'第一个人'}),n1=h('input',{type:'text',value:S.cfg.names[1]||'',placeholder:'第二个人'}),since=h('input',{type:'date',value:S.cfg.since||''});
  const sp=(S.cfg.specials||[]).map(s=>Object.assign({},s)),rows=h('div');
  const draw=()=>{rows.replaceChildren(...sp.map((s,i)=>h('div',{},list(
    row('月-日（如 12-27）',h('input',{type:'text',value:s.md||'',maxlength:5,oninput:e=>s.md=e.target.value.trim()})),
    row('出生年',h('input',{type:'number',value:s.year||'',oninput:e=>s.year=+e.target.value})),
    row('是谁',h('select',{onchange:e=>s.who=+e.target.value},[0,1].map(k=>h('option',{value:k,selected:s.who===k},nameOf(k)))),true),
    row('结局的惊喜（可选）',h('input',{type:'text',value:s.gift||'',placeholder:'比如：礼物藏在背包夹层里 🎁',maxlength:120,oninput:e=>s.gift=e.target.value}))),
    h('div',{class:'row',style:'padding:0 16px'},h('div',{class:'col'},h('a',{class:'button button-small button-tonal button-round',href:'#',onclick:tap(()=>{if(!/^\d\d-\d\d$/.test(s.md||'')||!s.year){toast('先填好 月-日 和出生年');return}app.popup.close();setTimeout(()=>showBirthday(prep(s,true)),350)})},'预览生日页')),h('div',{class:'col'},h('a',{class:'button button-small button-round color-red',href:'#',onclick:tap(()=>{sp.splice(i,1);draw()})},'删除'))))))};
  draw();
  const notes=h('textarea',{style:'min-height:110px',placeholder:'每行一条，生日页戳气球时随机出现。留空就用默认祝福，可以写你们的小秘密。'},(S.cfg.notes||[]).join('\n'));
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    try{S.cfg.names=[n0.value.trim()||'我',n1.value.trim()||'你'];S.cfg.since=since.value;S.cfg.specials=sp.filter(s=>/^\d\d-\d\d$/.test(s.md||'')&&s.year);S.cfg.notes=notes.value.split('\n').map(t=>t.trim()).filter(Boolean);S.cfg._seen=true;await saveCfg();app.popup.close();checkSpecial(true);render();toast('已保存')}catch(er){toast('保存失败')}
  })},'保存');
  popup({title:first?'先看看设置 💗':'设置',right:save,body:h('div',{},
    first&&foot('名字和日期可以改。这些信息和照片一样加密保存，只有你们两个人看得到。'),
    list(row('第一个人',n0),row('第二个人',n1),row('在一起的日期',since)),
    h('div',{class:'block-title'},'生日（到那天整个网站会变成生日派对）'),rows,
    h('div',{class:'block'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>{sp.push({id:uid(),md:'',year:2000,who:0});draw()})},'＋ 添加生日')),
    h('div',{class:'block'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(importStory)},S.story?'重新导入「一路走来」':'导入「一路走来」故事文件')),
    h('div',{class:'block'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(openMusicSheet)},'🎵 背景音乐')),
    h('div',{class:'block-title'},'生日小纸条'),list(h('li',{class:'item-content item-input'},h('div',{class:'item-inner'},h('div',{class:'item-input-wrap'},notes)))),
    h('div',{class:'block'},h('a',{class:'button button-round color-red',href:'#',onclick:tap(()=>{app.popup.close();logout()})},'退出登录')))});
}

/* ---- bulk import: group by photo date, one memory per day ---- */
function bulkImport(){
  const f=h('input',{type:'file',accept:'image/*',multiple:true});
  f.onchange=async()=>{
    const files=[...f.files];if(!files.length)return;
    const groups={};for(const x of files){const d=ymd(new Date(x.lastModified||Date.now()));(groups[d]=groups[d]||[]).push(x)}
    const days=Object.keys(groups).sort(),total=files.length;let done=0;
    const dlg=app.dialog.progress('正在导入 0/'+total,0);
    try{
      for(const d of days){
        const ids=[];for(const file of groups[d]){ids.push(await uploadPhoto(file));done++;dlg.setProgress(Math.round(done/total*100));dlg.setTitle('正在导入 '+done+'/'+total)}
        const o={id:uid(),date:d,title:'',text:'',place:'',who:2,photos:ids,created:Date.now()};await Store.put('mem',o);S.mem.push(o);
      }
      dlg.close();render();toast('导入完成：'+total+' 张');
    }catch(e){dlg.close();render();toast('中途出错：'+(e.message||e)+'（已导入的会保留）')}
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
    $('#tab-tl').append(h('div',{id:'tlTop'}),h('form',{class:'searchbar us-search'},h('div',{class:'searchbar-inner'},h('div',{class:'searchbar-input-wrap'},h('input',{type:'search',placeholder:'搜索回忆'}),h('i',{class:'searchbar-icon'}),h('span',{class:'input-clear-button'})))),h('div',{id:'tlList'}));
    const sbEl=$('#tab-tl .searchbar');app.searchbar.create({el:sbEl,customSearch:true,on:{search(sb,q){S.q=q;renderTL()},clear(){S.q='';renderTL()}}});
    app.loginScreen.open('#lock',false);
  },
  async refresh(manual){const b=$('#btnRefresh i');b&&b.classList.add('spin');try{await loadAll();UI.render();if(manual)toast('已刷新')}catch(e){if(manual)toast('刷新失败，稍后再试')}b&&b.classList.remove('spin')},
  render(){renderTop();renderTL();renderDates();renderAlbum();renderLetters()},
  goLetters(){app.tab.show('#tab-letters');S.view='letters'},
  enter(){UI.render();checkSpecial(true);if(!S.cfg._seen&&!S.mem.length)setTimeout(()=>openSettings(true),600)}
};
