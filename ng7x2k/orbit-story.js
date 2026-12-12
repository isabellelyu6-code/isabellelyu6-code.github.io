'use strict';
/* story: 「一路走来」 cinematic scroll view. Data = S.story (encrypted record, imported from a private JSON file; never stored in the repo).
   Text tokens: {{ME}} = first person's name, {{TA}} = second person's name. */
/* 制作阶段：STORY_EDIT=true 时，故事页每一页都能编辑文字、换主题、增删章节、插入图片。做完把它改成 false 即可全部关掉。 */
const STORY_EDIT=true;
const THEMES={dusk:['#3b1f6b','#0e0b1c','#b98bff'],rose:['#6b1f4d','#170a1a','#ff5c93'],snow:['#1d3b63','#0a1020','#9fd8ff'],night:['#12204f','#05060f','#6f8cff'],spring:['#1f5a46','#0a1612','#9be07a'],sakura:['#7a2a55','#1a0b17','#ffb3d1'],warm:['#6b3a14','#160d08','#ffc470'],sky:['#1b4a78','#081420','#7fd0ff'],london:['#3a2a55','#0f0a18','#ff8fb1'],gold:['#6b4f14','#160f05','#ffd98a'],aurora:['#0b4a45','#04080f','#3dffb0']};
// Schedule only the visible film, and only while it's actually moving.
function watchFilm(page,signal){
  const rail=page.querySelector('.film:not(.pair) .rail');
  if(!rail||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let last=0,x=0,end=0,dir=1,frame=0,resume=0,held=false,inView=false;
  function pause(){
    clearTimeout(resume);cancelAnimationFrame(frame);last=0;
  }
  function schedule(wait=1800){
    pause();
    if(signal.aborted||document.hidden||held||!inView)return;
    resume=setTimeout(()=>{
      end=rail.scrollWidth-rail.clientWidth;x=rail.scrollLeft;
      if(end>1)frame=requestAnimationFrame(step)
    },wait);
  }
  function step(now){
    const dt=last?Math.min(50,now-last):0;
    last=now;
    const before=Math.round(x);
    x=Math.max(0,Math.min(end,x+dir*dt*.022));
    if(Math.round(x)!==before)rail.scrollLeft=Math.round(x);
    if(dt&&(x===0||x===end)){dir*=-1;schedule(900);return}
    frame=requestAnimationFrame(step)
  }
  const observer=new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;schedule(450)
  },{root:page});
  observer.observe(rail);
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal,passive:true});
  on(document,'visibilitychange',()=>schedule(350));
  on(page,'touchstart',()=>{held=true;pause()});
  for(const event of ['touchend','touchcancel'])on(page,event,()=>{held=false;schedule(1500)});
  on(rail,'pointerdown',e=>{if(e.pointerType==='mouse'){held=true;pause()}});
  for(const event of ['pointerup','pointerleave','pointercancel'])on(rail,event,e=>{if(e.pointerType==='mouse'){held=false;schedule()}});
  for(const event of ['wheel','keydown'])on(rail,event,()=>schedule());
  on(window,'resize',()=>schedule(450));
  signal.addEventListener('abort',()=>{pause();observer.disconnect()},{once:true})
}
function subst(t){return String(t||'').replace(/\{\{ME\}\}/g,nameOf(0)).replace(/\{\{TA\}\}/g,nameOf(1))}
function daysTo(s){return dayNum(s)-dayNum(todayStr())}

// Bundled fonts fall back to installed faces for uncommon characters.
const memoirFaces=new Map([
 ['song',['宋体',"'Diary-song','Songti SC','STSong','Source Han Serif SC','Noto Serif CJK SC','SimSun',serif"]],
 ['kai',['楷体',"'Diary-kai','Kaiti SC','STKaiti','KaiTi','DFKai-SB','Songti SC',serif"]],
 ['xing',['行楷',"'Diary-xing','Xingkai SC','STXingkai','HanziPen SC','Kaiti SC','STKaiti','KaiTi',cursive"]],
 ['round',['趣圆',"'Diary-round','Yuanti SC','YouYuan','Hiragino Maru Gothic ProN','PingFang SC',ui-rounded,sans-serif"]],
 ['sans',['黑体',"'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',system-ui,sans-serif"]],
 ['pen',['手写',"'Diary-pen','Snell Roundhand','Segoe Script','Bradley Hand','HanziPen SC','Hannotate SC','STXingkai','Kaiti SC','KaiTi',cursive"]]
]);
const memoirParts=[
 ['title','标题','h2','xing'],['body','正文','.ln, .voice, .sub','song'],
 ['note','引言','.q .t','kai'],['date','日期','.kick','kai'],['sign','落款','.q .w','pen']
];
/* 字体是全局设置：存在 S.story.fonts，所有页面一起变。旧版本按页保存的字体只在全局没设置那一项时才用 */
function storyFonts(D,sec){const legacy=(sec&&sec.c?sec.c.fonts:D.pageFonts?.[sec&&sec.kind])||{};return {...legacy,...(S.story&&S.story.fonts||D.fonts||{})}}
function setStoryFonts(page,fonts){
  for(const [role] of memoirParts){
    const face=memoirFaces.get(fonts[role]),key='--memo-'+role;
    if(face)page.style.setProperty(key,face[1]);else page.style.removeProperty(key)
  }
}
function fontPanel(D,sec,done){
  if(document.querySelector('dialog.memoir-fonts'))return;
  const saved=(S.story&&S.story.fonts)||{},draft={};
  let previewId=0;
  const parts=memoirParts.slice();
  if(!parts.length)return;
  for(const [role] of memoirParts)if(memoirFaces.has(saved[role]))draft[role]=saved[role];
  const dlg=h('dialog',{class:'memoir-fonts','aria-label':'全部页面的字体'});
  const palette=THEMES[sec.theme]||THEMES.rose;
  dlg.style.setProperty('--wash',palette[0]);dlg.style.setProperty('--night',palette[1]);
  const button=(label,fn,cls='')=>h('button',{type:'button',class:cls,onclick:fn},label);
  let part=parts[0],saving=false;
  const tabs=h('div',{class:'mf-tabs',role:'group','aria-label':'选择文字位置'});
  const sample=h('div',{class:'mf-sample','aria-live':'polite'});
  const choices=h('div',{class:'mf-choices',role:'group','aria-label':'选择字体'});
  const error=h('div',{class:'mf-error',role:'alert'});
  function draw(){
    const [role,,selector,defaultFace]=part;
    const selected=draft[role]||defaultFace;
    const content=sec.el.querySelector(selector);
    const phrase=content?(content.classList.contains('voice')?content.lastChild?.textContent:content.textContent):'';
    sample.dataset.role=role;
    sample.textContent=phrase?.trim()||'与你一起，慢慢走过四季';
    sample.style.fontFamily=memoirFaces.get(selected)[1];
    const id=++previewId;
    const status=dlg.querySelector('.mf-status');
    if(status){
      status.textContent='修改会应用到全部页面';
      if(selected!=='sans'&&document.fonts){
        const spec="18px 'Diary-"+selected+"'";
        status.textContent='正在载入字体…';
        document.fonts.load(spec,'你').then(faces=>{
          if(id===previewId)status.textContent=faces.length?'修改会应用到全部页面':'字体未载入，暂用系统字体'
        }).catch(()=>{if(id===previewId)status.textContent='字体未载入，暂用系统字体'})
      }
    }
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.role===role));
    for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.face===selected))
  }
  for(const entry of parts){
    const b=button(entry[0]==='date'&&!sec.c?'小标题':entry[1],()=>{part=entry;draw()});
    b.dataset.role=entry[0];tabs.append(b)
  }
  for(const [id,[label,font]] of memoirFaces){
    const b=button(label,()=>{draft[part[0]]=id;draw()});
    b.dataset.face=id;choices.append(b)
  }
  const cancel=button('取消',()=>dlg.close());
  const reset=button('恢复默认',()=>{for(const k of Object.keys(draft))delete draft[k];draw()},'mf-reset');
  const save=button('保存全部',async()=>{
    if(saving)return;
    saving=true;error.textContent='';
    const controls=dlg.querySelectorAll('button');
    for(const el of controls)el.disabled=true;

    const value={...draft};
    const current=S.story;
    if(!current){
      error.textContent='回忆录还没有准备好，请稍后再试';
      for(const el of controls)el.disabled=false;
      saving=false;return
    }
    /* 全局保存，同时清掉旧的按页字体，让所有页面保持一致 */
    const prev={fonts:current.fonts,pageFonts:current.pageFonts,per:(current.chapters||[]).map(c=>c.fonts)};
    current.fonts=value;delete current.pageFonts;(current.chapters||[]).forEach(c=>{delete c.fonts});
    try{await saveStory()}catch(e){
      current.fonts=prev.fonts;if(prev.pageFonts)current.pageFonts=prev.pageFonts;
      (current.chapters||[]).forEach((c,i)=>{if(prev.per[i])c.fonts=prev.per[i]});
      error.textContent=/只读|登录/.test(e.message)?e.message:'字体没有保存成功，请重试';
      for(const el of controls)el.disabled=false;
      saving=false;return
    }
    D.fonts=value;delete D.pageFonts;
    saving=false;dlg.close();
    document.querySelectorAll('#story section').forEach(el=>setStoryFonts(el,value));
    setStoryFonts(sec.el,value);done();toast('字体已应用到所有页面')
  },'mf-save');
  dlg.append(h('div',{class:'mf-head'},cancel,h('strong',{},'全部页面字体'),save),tabs,sample,choices,
    h('div',{class:'mf-foot'},reset,h('small',{class:'mf-status'},'修改会应用到全部页面')),error);
  dlg.addEventListener('cancel',ev=>{if(saving)ev.preventDefault()});
  dlg.addEventListener('close',()=>dlg.remove(),{once:true});
  document.body.append(dlg);draw();dlg.showModal()
}
function openStory(start){
  if(!S.story&&STORY_EDIT){S.story={id:'main',v:1,intro:{kicker:'',title:'一路走来',sub:''},chapters:[{date:'',title:'新的一章',theme:'rose',lines:['在这里写点什么…']}],voices:[],ending:{kicker:'下一章',title:'未完待续',trip:'2026-12-23',lines:[]}}}
  const D=S.story;
  if(!D||!(D.chapters||[]).length){toast('还没有故事。到「设置」里导入故事文件');return}
  const root=$('#story');root.hidden=false;root.scrollTop=0;document.body.classList.add('story-open');window.setBar&&setBar('#150d22');
  let alive=true,curIdx=0;const timers=[];
  const bg=h('div',{class:'bgfx'}),pt=h('div',{class:'pt'}),prog=h('div',{class:'prog'}),dots=h('div',{class:'dots'});
  const close=()=>{Music.chapter=0;thumbs.disconnect();film?.abort();stopMotion();cancelAnimationFrame(fitFrame);resizePages.disconnect();controls.abort();alive=false;timers.forEach(clearInterval);root.hidden=true;root.replaceChildren();document.onkeydown=null;document.body.classList.remove('story-open');window.setBar&&setBar()};
  const x=h('a',{class:'x',href:'#',onclick:e=>{e.preventDefault();close()}},h('i',{class:'f7-icons'},'xmark'));
  const thumbs=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
      const b=e.target;thumbs.unobserve(b);
      const id=b.parentElement?.dataset.id;
      if(id)fetchPhoto('th',id).then(url=>{if(alive&&url)b.style.backgroundImage='url('+url+')'}).catch(()=>{})
    }
  },{rootMargin:'300px'});
  const secs=[];
  const titleEl=t=>{
    const title=subst(t);
    return h('h2',{},/^[㐀-鿿、，。！·]{2,14}$/u.test(title)?Array.from(title,c=>h('span',{class:'ink-glyph'},c)):title)
  };
  const n=together();
  /* intro */
  const intro=D.intro||{};
  const big=h('div',{class:'big rv',style:'--d:.9s'},'0');
  secs.push({theme:'rose',kind:'intro',el:h('section',{class:'hero'},
    h('div',{class:'kick rv'},subst(intro.kicker||'')),titleEl(/^我们的(第)?一年$/.test(intro.title||'')?'一路走来':(intro.title||'一路走来')),
    h('div',{class:'sub rv',style:'--d:.5s'},'我们在一起的第'),big,h('div',{class:'sub rv',style:'--d:1.2s'},subst(intro.sub||'')),
    h('div',{class:'hint'},'向上滑动 ↑')),on(){if(n!=null)countUp(big,n,2200);else big.replaceChildren(ndImg('heart',72))}});
  /* chapters */
  /* which chapter a photo belongs to: before moving in = by date range; since moving in = the chapter of that exact day if there is one (11.1, 12.1 …), otherwise the home chapter */
  const lv=liveStart(),homeCh=lv?D.chapters.find(x=>x.from&&x.from>lv):null;
  const oneDay=D.chapters.filter(x=>x.from&&(x.to||x.from)===x.from);
  const rangeCh=day=>D.chapters.filter(x=>x.from&&day>=x.from&&day<=(x.to||x.from)).sort((a,b)=>b.from.localeCompare(a.from)||((a.to||a.from).localeCompare(b.to||b.from)))[0]||null;
  const chFor=day=>{if(lv&&day>=lv){const o=oneDay.find(x=>x.from===day);if(o)return o;if(homeCh)return homeCh}return rangeCh(day)};
  const dayOf=(m,id)=>(m.pd&&m.pd[id])||m.date;
  for(const c of D.chapters){
    const lines=(c.lines||[]).map((t,i)=>h('p',{class:'ln rv',style:'--d:'+(.28+Math.min(i,6)*.23)+'s'},subst(t)));
    let qEl=null,qt=null;
    if(c.quote){qt=h('div',{class:'t'},subst(c.quote.text));qEl=h('div',{class:'q rv',style:'--d:'+(.6+Math.min(lines.length,6)*.23)+'s'},qt,h('div',{class:'w'},'— '+(c.quote.who===2?'我们':nameOf(c.quote.who))));}
    const ids=[...(c.imgs||[])],dayBy={};
    for(const m of S.mem.concat(S.dates))for(const id of (m.photos||[]))if(chFor(dayOf(m,id))===c&&!ids.includes(id)){ids.push(id);dayBy[id]=dayOf(m,id)}
    /* 手动插入的图放最前，其余这段时间的照片全部放进来，按拍的那天从早到晚 */
    ids.sort((a,b)=>(dayBy[a]||'').localeCompare(dayBy[b]||''));
    let mq=null;
    const setCap=(id,t)=>root.querySelectorAll('.mc[data-id="'+id+'"]').forEach(e=>{const o=e.querySelector('.mc-n');if(o)o.remove();e.classList.toggle('has',!!t);if(t)e.append(h('span',{class:'mc-n'},t))});
    if(ids.length){
      const card=(id,i)=>{const b=h('b'),note=(c.notes||{})[id];
        thumbs.observe(b);
        return h('div',{class:'mc'+(note?' has':''),style:'--r:'+[-5,4,-3,6,-6,3][i%6]+'deg;--dl:-'+(i%5)*.9+'s;--y:'+[0,10,-6,8,-2,12][i%6]+'px','data-id':id,onclick:()=>openChPhoto(c,ids,ids.indexOf(id),setCap)},b,note&&h('span',{class:'mc-n'},note))};
      const track=h('div',{class:'mq-t'},ids.map(card));
      const rail=h('div',{class:'rail',tabindex:0,'aria-label':'本章照片，左右滑动浏览'},track);
      
      mq=h('div',{class:'mq film rv'+(ids.length<=2?' pair':''),style:'--d:.2s'},rail)

    }
    const el=h('section',{style:'--fc:'+(THEMES[c.theme||'rose']||THEMES.rose)[2]},h('div',{class:'kick rv'},c.date||''),titleEl(c.title),lines,mq,qEl);

    secs.push({theme:c.theme||'rose',el,c,kind:'ch',ci:D.chapters.indexOf(c),on(){
      
    }});
  }
  /* voices */
  if((D.voices||[]).length){
    secs.push({theme:'warm',kind:'voices',el:h('section',{},h('div',{class:'kick rv'},D.voicesKicker||'写给彼此的话'),titleEl(D.voicesTitle||'你们写下的'),
      D.voices.map((v,i)=>h('div',{class:'voice rv '+(v.who===0?'me':'him'),style:'--d:'+(.5+i*.6)+'s'},h('small',{},nameOf(v.who)),subst(v.text))))});
  }
  /* ending: Nordic countdown */
  const e=D.ending||{},trip=e.trip||'2026-12-23',tl=daysTo(trip);
  const cd=h('div',{class:'cd rv',style:'--d:.9s'},
    tl>0?[h('div',{},h('b',{},'0'),h('small',{},'天后出发')),h('div',{},h('b',{},''+Math.max(0,daysTo('2026-12-27'))),h('small',{},nameOf(0)+' 19 岁')),h('div',{},h('b',{},''+Math.max(0,daysTo('2027-01-02'))),h('small',{},nameOf(1)+' 19 岁'))]:null);
  const cdN=cd.firstChild&&cd.firstChild.querySelector&&cd.querySelector('b');
  secs.push({theme:'aurora',kind:'end',el:h('section',{class:'end'},h('div',{class:'aur'},h('i'),h('i'),h('i')),
    h('div',{class:'kick rv'},subst(e.kicker||'下一章')),titleEl(e.title||'北欧，极光，和两个 19 岁'),
    (e.lines||[]).map((t,i)=>h('p',{class:'ln rv',style:'--d:'+(.5+i*.45)+'s'},subst(t))),tl>0?cd:null,
    h('div',{class:'btns rv',style:'--d:1.6s'},
      h('a',{class:'button button-large button-round button-fill',href:'#',onclick:tap(()=>{close();openMem()})},'写下新的一页'),
      h('a',{class:'button button-large button-round',href:'#',onclick:tap(()=>openDateShow())},'▶ 点点回忆'),
      h('a',{class:'button button-large button-round',href:'#',onclick:tap(()=>{turn(0,true)})},'再看一遍'),
      h('a',{class:'button button-large button-round',href:'#',onclick:tap(close)},'回到相册'))),
    on(){const b=cd.querySelector&&cd.querySelector('b');if(b&&tl>0)countUp(b,tl,1800)}});
  secs.forEach((s,i)=>{dots.append(h('i'))});
  const previousSky=h('div',{class:'bgfx old-sky','aria-hidden':'true'});
  const stage=h('div',{class:'story-stage'},...secs.map(s=>s.el));
  pt.setAttribute('aria-hidden','true');
  for(let n=0;n<12;n++)pt.append(h('span',{style:
    'left:'+((n*37+5)%96)+'%;font-size:'+(10+n%4*3)+'px;--dx:'+(n%2?-22:32)+'px;--r:'+(n%3*60)+'deg;animation-duration:'+(12+n%6)+'s;animation-delay:-'+(n*2.83)+'s'}));
  root.replaceChildren(bg,previousSky,pt,prog,dots,x,Music.button(),stage);Music.sync();

  let curTheme='';
  function setTheme(t){
    if(t===curTheme)return;curTheme=t;
    const shapes=({snow:'❅✦·',sakura:'✿✧·',aurora:'❅✧·',rose:'✦✧·',spring:'✿✦·'})[t]||'✧✦·';
    pt.classList.toggle('up',['rose','dusk','warm','gold'].includes(t));
    [...pt.children].forEach((el,i)=>el.textContent=shapes[i%3]);
    const c=THEMES[t]||THEMES.rose;root.style.setProperty('--c1',c[0]);root.style.setProperty('--c2',c[1]);root.style.setProperty('--c3',c[2]);
  }
  const bookmark='orbit-bookmark';
  if(start===undefined){try{const b=JSON.parse(localStorage.getItem(bookmark)||'null');if(b)start=Math.max(0,Number(b.index)||0)}catch{}}

  let last=-1;
  const activate=i=>{
    if(!alive||!secs[i]||i===last)return;
    last=i;curIdx=i;secs[i].el.classList.add('in');
    try{const c=secs[i].c;if(c)localStorage.setItem(bookmark,JSON.stringify({index:i}));else if(i===0||i===secs.length-1)localStorage.removeItem(bookmark)}catch{}
    Music.chapter=Number(secs[i].c?.score)||0;setTheme(secs[i].theme);[...dots.children].forEach((d,k)=>d.classList.toggle('on',k===i));if(secs[i].on&&!secs[i].done){secs[i].done=1;secs[i].on()}};
  setTheme('rose');
  const reopen=()=>{const k=curIdx;close();openStory(k)};
  if(STORY_EDIT){
    secs.forEach((sec,index)=>{
    const cur=()=>sec;
    const menu=h('details',{class:'story-tools'},h('summary',{},'编辑'),h('div',{class:'edbar'},
      h('a',{class:'button button-small button-round',href:'#',onclick:tap(()=>{curIdx=index;const c=cur();c.kind==='ch'?editChapter(c.ci,reopen):editMeta(reopen)})},'✎ 编辑本页'),
      h('a',{class:'button button-small button-round choose-font',href:'#',onclick:tap(()=>{
        fontPanel(D,sec,()=>{
          menu.open=false;
          const leaf=sec.el.querySelector('.leaf');delete leaf.dataset.measured;
          compose(sec.el);sec.el.scrollTop=0
        })
      })},'Aa 字体'),
      h('a',{class:'button button-small button-round',href:'#',onclick:tap(()=>{curIdx=index;const c=cur();const at=c.kind==='ch'?c.ci+1:(c.kind==='intro'?0:D.chapters.length);D.chapters.splice(at,0,{date:'',title:'新的一章',theme:'rose',lines:['在这里写点什么…']});saveStory().then(()=>{curIdx=1+at;reopen()})})},'＋ 新章节'),
      h('a',{class:'button button-small button-round',href:'#',onclick:tap(()=>editMeta(reopen))},'⚙ 开场·话语·结尾')));sec.el.append(menu);

    menu.addEventListener('toggle',()=>{
      if(!alive||!sec.el.classList.contains('reading'))return;
      if(menu.open)sec.el.scrollTop=sec.el.scrollHeight;
      else compose(sec.el)
    });});
  }

  for(const section of secs){
    const {el,kind}=section;setStoryFonts(el,storyFonts(D,section));
    el.dataset.kind=kind;
    const content=[...el.children].filter(e=>!e.classList.contains('aur'));
    const leaf=h('div',{class:'leaf'});leaf.append(...content);el.append(leaf);
  }
  // One independent native vertical scroll area per chapter. Only a new
  // gesture starting at an edge can turn the page.
  const controls=new AbortController();
  const listen=(type,fn,passive=true)=>root.addEventListener(type,fn,{passive,capture:true,signal:controls.signal});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const atEdge=(el,dir)=>dir>0?el.scrollHeight-el.clientHeight-el.scrollTop<=3:el.scrollTop<=3;
  let gesture=null,wheelLast=-1000,wheelDir=0,total=0,canTurn=false,film;
  const pageNow=()=>secs[curIdx].el;
  const move=y=>'translate3d(0,'+y+'px,0)';
  const canMove=()=>!reduced.matches&&typeof root.animate==='function';
  let pair=null,dragFrame=0,shade=null,entrances=[];
  function clearEntrance(){
    for(const a of entrances)a.cancel();
    entrances=[]
  }
  function releasePair(){
    cancelAnimationFrame(dragFrame);dragFrame=0;
    if(!pair)return;
    const {old,next,animations}=pair;pair=null;
    for(const anim of animations)anim.cancel();
    for(const el of [old,next]){
      el.style.transform='';el.classList.remove('moving');
      el.inert=!el.classList.contains('reading')
    }
  }
  function stopMotion(){
    releasePair();clearEntrance();shade?.cancel();shade=null
  }
  function prepare(dir){
    if(pair&&!pair.committed&&!pair.animations.length&&pair.dir===dir)return pair;
    releasePair();
    const old=pageNow(),next=secs[curIdx+dir]?.el;
    if(!next)return null;
    clearEntrance();
    const h=old.clientHeight-parseFloat(getComputedStyle(old).paddingTop);
    next.inert=true;next.classList.add('moving','in');
    next.style.transform=move(dir*h);
    compose(next);next.scrollTop=dir>0?0:next.scrollHeight;
    pair={old,next,dir,h,y:0,committed:false,animations:[]};
    return pair
  }
  function paintDrag(){
    dragFrame=0;
    if(!gesture||gesture.horizontal||!gesture.dir||gesture.page!==pageNow())return;
    const s=prepare(gesture.dir);if(!s)return;
    s.y=-s.dir*Math.min(s.h*.94,Math.abs(gesture.dy));
    s.old.style.transform=move(s.y);s.next.style.transform=move(s.y+s.dir*s.h)
  }
  function settle(commit){
    const s=pair;if(!s)return;
    const dy=commit?-s.dir*s.h:0;
    const duration=commit?Math.round(235+165*Math.abs(dy-s.y)/s.h):210;
    const opt={duration,easing:'cubic-bezier(.21,.73,.24,1)',fill:'both'};
    s.committed=commit;
    for(const [page,add] of [[s.old,0],[s.next,s.dir*s.h]]){
      s.animations.push(page.animate([{transform:move(s.y+add)},{transform:move(dy+add)}],opt))
    }
    s.animations[0].onfinish=()=>{if(pair===s)releasePair()}
  }
  function reveal(page,first,dragged=false){
    clearEntrance();
    if(!canMove())return;
    const backwards=page.scrollTop>3;
    const items=[...page.querySelectorAll('.leaf > :is(.rv,h2)')];
    if(backwards)items.reverse();
    let line=0;
    for(const item of items){
      const film=item.matches('.film'),heading=item.matches('h2');
      const delay=(first||dragged?0:155)+Math.min(line++,10)*(first?88:52);
      const distance=(backwards?-1:1)*(film?12:heading?17:9);
      if(heading&&!dragged&&item.children.length){
        [...item.children].forEach((glyph,j)=>entrances.push(glyph.animate([
          {opacity:0,transform:'translateY(.4em) rotate(-3deg)'},{opacity:1,transform:'none'}
        ],{duration:460,delay:delay+Math.min(j,11)*35,easing:'cubic-bezier(.19,.75,.19,1)',fill:'backwards'})));
        continue
      }
      const from={opacity:first?0:dragged?.77:.16,transform:move(distance)+(film?' scale(.96)':'')};
      entrances.push(item.animate([from,{opacity:1,transform:'none'}],
        {delay,duration:film?560:445,easing:'cubic-bezier(.17,.67,.26,1)',fill:'backwards'}))
    }
  }
  function turn(i,instant=false){
    if(!alive||!secs[i]||(!instant&&i===curIdx))return;
    const old=pageNow(),page=secs[i].el,dir=i>=curIdx?1:-1;
    gesture=null;cancelAnimationFrame(dragFrame);dragFrame=0;film?.abort();
    const animate=!instant&&canMove()&&Math.abs(i-curIdx)===1;
    if(animate){prepare(dir);old.classList.add('moving')}
    else stopMotion();
    old.classList.remove('reading');old.inert=true;
    const menu=old.querySelector('details[open]');if(menu)menu.open=false;
    page.classList.add('reading','in');page.inert=false;
    if(animate&&secs[i].theme!==curTheme){
      const palette=THEMES[curTheme]||THEMES.rose;
      palette.forEach((c,n)=>previousSky.style.setProperty('--c'+(n+1),c));
      shade?.cancel();shade=previousSky.animate([{opacity:1},{opacity:0}],{duration:630,easing:'ease-out'})
    }
    activate(i);
    if(animate)settle(true);
    else {compose(page);page.scrollTop=(dir>0||instant)?0:page.scrollHeight}
    if(!animate||Math.abs(pair.y)<pair.h*.18)reveal(page,!animate);else reveal(page,false,true);
    prog.style.width=(100*i/Math.max(1,secs.length-1))+'%';
    film=new AbortController();watchFilm(page,film.signal)
  }
  function cancelSwipe(){
    gesture=null;cancelAnimationFrame(dragFrame);dragFrame=0;
    if(pair&&!pair.committed&&!pair.animations.length)settle(false)
  }
  listen('touchstart',e=>{
    cancelSwipe();
    if(e.touches.length!==1||e.target.closest('a,button,summary,input,textarea,.edbar'))return;
    const point=e.touches[0],page=pageNow();
    gesture={x:point.clientX,y:point.clientY,top:atEdge(page,-1),bottom:atEdge(page,1),page,horizontal:false}
  });
  listen('touchmove',e=>{
    const g=gesture;
    if(!g||e.touches.length!==1){cancelSwipe();return}
    const x=Math.abs(e.touches[0].clientX-g.x),dy=g.y-e.touches[0].clientY,y=Math.abs(dy);
    if(!g.dir&&x>8&&x>y)g.horizontal=true;
    if(g.horizontal||!canMove())return;
    if(!g.dir){
      if(y<9||y<x*1.25||!(dy>0?g.bottom:g.top)||!secs[curIdx+Math.sign(dy)])return;
      g.dir=Math.sign(dy)
    }
    if(e.cancelable)e.preventDefault();
    g.dy=g.dir*Math.max(0,g.dir*dy);
    if(!dragFrame)dragFrame=requestAnimationFrame(paintDrag)
  },false);
  listen('touchcancel',cancelSwipe);
  listen('touchend',e=>{
    const g=gesture;
    if(!g||g.horizontal||g.page!==pageNow()||!e.changedTouches.length){cancelSwipe();return}
    const point=e.changedTouches[0],dy=g.y-point.clientY,dx=g.x-point.clientX,dir=Math.sign(dy);
    if(Math.abs(dy)<Math.max(g.top&&g.bottom?32:52,Math.abs(dx)*1.28)||(g.dir&&dir!==g.dir)||
       !(dir>0?g.bottom:g.top)||!atEdge(g.page,dir)||!secs[curIdx+dir]){cancelSwipe();return}
    turn(curIdx+dir)
  });
  listen('wheel',e=>{
    if(e.ctrlKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
    const now=performance.now(),dir=Math.sign(e.deltaY),page=pageNow();
    if(now-wheelLast>115||dir!==wheelDir){
      total=0;canTurn=atEdge(page,dir)
    }
    wheelLast=now;wheelDir=dir;
    if(!atEdge(page,dir))return;
    e.preventDefault();
    if(!canTurn)return;
    total+=Math.abs(e.deltaY)*(e.deltaMode===1?20:e.deltaMode===2?page.clientHeight:1);
    if(total>=44){canTurn=false;turn(curIdx+dir)}
  },false);
  document.onkeydown=e=>{
    if(e.target.closest('input,textarea,select,[contenteditable=true]')||document.querySelector('.popup.modal-in,.cpv,dialog.memoir-fonts[open]'))return;
    if(e.key==='Escape'){close();return}
    if(!['PageDown','PageUp','ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='Home'||e.key==='End'){turn(e.key==='Home'?0:secs.length-1,true);return}
    const dir=e.key.endsWith('Down')?1:-1,page=pageNow();
    if(atEdge(page,dir))turn(curIdx+dir);
    else page.scrollBy({top:dir*(e.key.startsWith('Page')?page.clientHeight*.8:90),behavior:reduced.matches?'instant':'smooth'})
  };
  
  // Cache measured layouts by available viewport. The other chapters stay out of layout.
  let sizeKey='',fitFrame=0,fontRev=0;
  function compose(page){
    if(!alive||!page.clientHeight||page.querySelector('details[open]'))return;
    const leaf=page.querySelector('.leaf');
    const key=[page.clientWidth,page.clientHeight,fontRev].join('/');
    sizeKey=key;
    if(leaf.dataset.measured===key)return;
    const cs=getComputedStyle(page);
    const available=page.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
    for(const form of ['air','book','neat','small','mini','folio']){
      leaf.dataset.form=form;
      if(leaf.offsetHeight<=Math.ceil(available)){leaf.dataset.measured=key;return}
    }
    leaf.dataset.form='book';leaf.dataset.measured=key
  }
  function fitVisible(){
    if(!alive||fitFrame)return;
    fitFrame=requestAnimationFrame(()=>{
      fitFrame=0;if(!alive)return;
      const page=pageNow(),key=[page.clientWidth,page.clientHeight,fontRev].join('/');
      if(key!==sizeKey)compose(page)
    })
  }
  const resizePages=new ResizeObserver(fitVisible);
  turn(secs[start]?start:0,true);
  resizePages.observe(root);
  document.fonts?.addEventListener('loadingdone',()=>{fontRev++;fitVisible()},{signal:controls.signal});
  reduced.addEventListener?.('change',()=>{stopMotion();film?.abort();film=new AbortController();watchFilm(pageNow(),film.signal)},{signal:controls.signal});
}
async function saveStory(){S.story.id='main';await Store.put('story',S.story)}
function pickImages(onDone){
  const f=h('input',{type:'file',accept:'image/*',multiple:true});
  f.onchange=async()=>{const files=[...f.files];if(!files.length)return;const ids=[];toast('上传中…');try{for(const x of files)ids.push(await uploadPhoto(x))}catch(e){toast('上传失败：'+(e.message||e))}if(ids.length)onDone(ids)};
  f.click();
}
/* tap a photo in a chapter: full-screen viewer, swipe or arrows between the chapter's photos, a note under each; saves by itself, nothing reloads */
function openChPhoto(c,ids,at,onNote){
  const N=ids.length,wrap=k=>((k%N)+N)%N;
  let i=Math.max(0,at),dirty=false,busy=false,x0=null,y0=null,dx=0,drag=false;
  const cnt=h('div',{class:'cpv-c'}),ta=h('textarea',{placeholder:'写点什么…这张照片背后的小事',oninput:()=>{dirty=true}});
  const save=async()=>{if(!dirty)return;dirty=false;const id=ids[i];c.notes=c.notes||{};const t=ta.value.trim();if(t)c.notes[id]=t;else delete c.notes[id];onNote&&onNote(id,t);try{await saveStory()}catch(e){toast('没存上：'+(e.message||e))}};
  /* three panes side by side (prev | current | next); sliding moves them, nothing is reloaded so there is no flash */
  const mk=()=>{const im=h('img',{class:'cpv-img',alt:''});return{el:h('div',{class:'cpv-p'},im),im,id:null}};
  const P=[mk(),mk(),mk()],track=h('div',{class:'cpv-tr'},P.map(x=>x.el));
  const fill=(pn,id)=>{if(pn.id===id)return;pn.id=id;pn.im.removeAttribute('src');
    fetchPhoto('th',id).then(t=>{if(pn.id===id&&t&&!pn.full)pn.im.src=t}).catch(()=>{});
    pn.full=false;fetchPhoto('ph',id).then(u=>{if(pn.id===id&&u){pn.full=true;pn.im.src=u}}).catch(()=>{})};
  const place=(x,anim)=>{track.style.transition=anim?'transform .3s cubic-bezier(.22,.8,.3,1)':'none';track.style.transform='translate3d(calc(-100% + '+x+'px),0,0)'};
  const show=()=>{cnt.textContent=(i+1)+' / '+N;ta.value=(c.notes||{})[ids[i]]||'';fill(P[1],ids[i]);if(N>1){fill(P[0],ids[wrap(i-1)]);fill(P[2],ids[wrap(i+1)])}};
  const go=d=>{
    if(busy||N<2)return;busy=true;save();place(d>0?-track.clientWidth:track.clientWidth,true);
    setTimeout(()=>{
      if(d>0){const f=P.shift();P.push(f);track.append(f.el)}else{const l=P.pop();P.unshift(l);track.prepend(l.el)}
      i=wrap(i+d);place(0,false);show();busy=false},310)};
  const close=async()=>{await save();ov.remove()};
  const st=h('div',{class:'cpv-st',
    ontouchstart:e=>{if(busy||N<2)return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;drag=false},
    ontouchmove:e=>{if(x0==null)return;const mx=e.touches[0].clientX-x0,my=e.touches[0].clientY-y0;if(!drag&&Math.abs(mx)>10&&Math.abs(mx)>Math.abs(my)*1.2)drag=true;if(drag){dx=mx;place(dx,false)}},
    ontouchend:()=>{if(x0==null)return;const d=dx,was=drag;x0=null;drag=false;if(was&&Math.abs(d)>56){go(d<0?1:-1)}else place(0,true)}},
    track,N>1&&h('a',{class:'cpv-a l',href:'#',onclick:tap(()=>go(-1))},'‹'),N>1&&h('a',{class:'cpv-a r',href:'#',onclick:tap(()=>go(1))},'›'));
  const ov=h('div',{class:'cpv'},h('div',{class:'cpv-top'},cnt,h('button',{class:'back-switch',onclick:async()=>{if(busy)return;await save();CardBack.open(ids[i],c)}},'翻面'),h('a',{class:'cpv-x',href:'#',onclick:tap(close)},h('i',{class:'f7-icons'},'xmark'))),st,h('div',{class:'cpv-n'},ta));
  document.body.append(ov);place(0,false);show();
}
function editChapter(i,after){
  const c=S.story.chapters[i];const imgs=(c.imgs||[]).slice();
  const date=h('input',{type:'text',value:c.date||'',placeholder:'如 2025.11.1'}),title=h('input',{type:'text',value:c.title||''}),
    score=h('select',{},['原调','晴天','夜色','晨光'].map((s,k)=>h('option',{value:k,selected:(c.score||0)===k},s))),
    theme=h('select',{},Object.keys(THEMES).map(k=>h('option',{value:k,selected:(c.theme||'rose')===k},k))),
    lines=h('textarea',{style:'min-height:150px',placeholder:'每行一段文字'},(c.lines||[]).join('\n')),
    qt=h('textarea',{style:'min-height:70px',placeholder:'引用的话（可留空）'},c.quote?c.quote.text:''),
    qw=h('select',{},[[0,'0 第一个人'],[1,'1 第二个人'],[2,'2 我们']].map(([v,t])=>h('option',{value:v,selected:c.quote&&c.quote.who===v},t))),
    from=h('input',{type:'date',value:c.from||''}),to=h('input',{type:'date',value:c.to||''});
  const pv=h('div',{class:'us-pv'});
  const drawPv=()=>pv.replaceChildren(...imgs.map((id,k)=>{const e=h('div',{},h('i',{onclick:()=>{imgs.splice(k,1);drawPv()}},'×'));fetchPhoto('th',id).then(u=>{if(u)e.style.backgroundImage='url('+u+')'}).catch(()=>{});return e}));
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    const o={date:date.value.trim(),title:title.value.trim()||'无题',score:+score.value,theme:theme.value,lines:lines.value.split('\n').map(t=>t.trim()).filter(Boolean),imgs};
    if(qt.value.trim())o.quote={who:+qw.value,text:qt.value.trim()};if(from.value){o.from=from.value;o.to=to.value||from.value}
    if(c.fonts)o.fonts=c.fonts;if(c.notes)o.notes=c.notes;S.story.chapters[i]=o;await saveStory();app.popup.close();after()})},'保存');
  const mv=d=>async()=>{const a=S.story.chapters,j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];await saveStory();app.popup.close();after()};
  popup({title:'编辑本章',cls:'us-over',right:save,body:h('div',{},
    list(row('日期标签',date),row('标题',title),row('主题色',theme,true),row('本章钢琴配乐',score,true)),
    list(row('正文（每行一段）',lines),row('引用',qt),row('引用是谁说的',qw,true)),
    h('div',{class:'block-footer'},'下面的日期范围：这段时间内相册里已有的照片会自动飘进这一章。'),
    list(row('照片起始日期',from),row('照片结束日期',to)),
    h('div',{class:'block'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>pickImages(ids=>{imgs.push(...ids);drawPv()}))},'＋ 为这一章插入图片')),pv,
    h('div',{class:'block row'},h('div',{class:'col'},h('a',{class:'button button-small button-tonal button-round',href:'#',onclick:tap(mv(-1))},'↑ 上移')),h('div',{class:'col'},h('a',{class:'button button-small button-tonal button-round',href:'#',onclick:tap(mv(1))},'↓ 下移'))),
    h('div',{class:'block'},h('a',{class:'button button-round color-red',href:'#',onclick:tap(()=>confirmDel('删掉这一章？',async()=>{S.story.chapters.splice(i,1);await saveStory();app.popup.close();after()}))},'删除这一章')))});
  drawPv();
}
function editMeta(after){
  const D=S.story,I=D.intro||{},E=D.ending||{};
  const ik=h('input',{type:'text',value:I.kicker||''}),it=h('input',{type:'text',value:I.title||''}),is=h('input',{type:'text',value:I.sub||''});
  const vk=h('input',{type:'text',value:D.voicesKicker||''}),vt=h('input',{type:'text',value:D.voicesTitle||''});
  const voices=(D.voices||[]).map(v=>({...v})),vrows=h('div');
  const drawV=()=>vrows.replaceChildren(...voices.map((v,k)=>h('div',{},list(
    row('谁说的',h('select',{onchange:e=>v.who=+e.target.value},[[0,'0 第一个人'],[1,'1 第二个人']].map(([x,t])=>h('option',{value:x,selected:v.who===x},t))),true),
    row('内容',h('textarea',{style:'min-height:70px',oninput:e=>v.text=e.target.value},v.text||''))),
    h('div',{class:'block'},h('a',{class:'button button-small button-round color-red',href:'#',onclick:tap(()=>{voices.splice(k,1);drawV()})},'删除这条')))));
  drawV();
  const ek=h('input',{type:'text',value:E.kicker||''}),et=h('input',{type:'text',value:E.title||''}),el=h('textarea',{style:'min-height:110px'},(E.lines||[]).join('\n')),trip=h('input',{type:'date',value:E.trip||'2026-12-23'});
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    D.intro={kicker:ik.value,title:it.value,sub:is.value};D.voicesKicker=vk.value;D.voicesTitle=vt.value;D.voices=voices.filter(v=>(v.text||'').trim());
    D.ending={kicker:ek.value,title:et.value,trip:trip.value||'2026-12-23',lines:el.value.split('\n').map(t=>t.trim()).filter(Boolean)};
    await saveStory();app.popup.close();after()})},'保存');
  popup({title:'开场 · 话语 · 结尾',cls:'us-over',right:save,body:h('div',{},
    h('div',{class:'block-title'},'开场'),list(row('小标题',ik),row('大标题',it),row('副标题',is)),
    h('div',{class:'block-title'},'写给彼此的话'),list(row('小标题',vk),row('标题',vt)),vrows,
    h('div',{class:'block'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>{voices.push({who:0,text:''});drawV()})},'＋ 添加一条')),
    h('div',{class:'block-title'},'结尾'),list(row('小标题',ek),row('标题',et),row('正文（每行一段，可用 {{ME}} {{TA}}）',el),row('出发日期',trip)),
    foot('{{ME}} 会变成第一个人的名字，{{TA}} 是第二个人的名字。'))});
}

/* import the private story file (JSON) from Settings; it is encrypted client-side like everything else */
function importStory(){
  const f=h('input',{type:'file',accept:'application/json,.json'});
  f.onchange=async()=>{
    const file=f.files[0];if(!file)return;
    try{
      const o=JSON.parse(await file.text());if(!Array.isArray(o.chapters)||!o.chapters.length)throw new Error('文件里没有章节');
      o.id='main';await Store.put('story',o);S.story=o;UI.render();toast('故事已导入');
    }catch(e){toast('导入失败：'+(e.message||e))}
  };
  f.click();
}

