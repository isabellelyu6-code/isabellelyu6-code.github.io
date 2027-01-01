'use strict';
/* story: 「一路走来」 cinematic scroll view. Data = S.story (encrypted record, imported from a private JSON file; never stored in the repo).
   Text tokens: {{ME}} = first person's name, {{TA}} = second person's name. */
/* 制作阶段：STORY_EDIT=true 时，故事页每一页都能编辑文字、换主题、增删章节、插入图片。做完把它改成 false 即可全部关掉。 */
const STORY_EDIT=!VIEW;
const THEMES={dusk:['#3b1f6b','#0e0b1c','#b98bff'],rose:['#6b1f4d','#170a1a','#ff5c93'],snow:['#1d3b63','#0a1020','#9fd8ff'],night:['#12204f','#05060f','#6f8cff'],spring:['#1f5a46','#0a1612','#9be07a'],sakura:['#7a2a55','#1a0b17','#ffb3d1'],warm:['#6b3a14','#160d08','#ffc470'],sky:['#1b4a78','#081420','#7fd0ff'],london:['#3a2a55','#0f0a18','#ff8fb1'],gold:['#6b4f14','#160f05','#ffd98a'],aurora:['#0b4a45','#04080f','#3dffb0']};
// Schedule only the visible film, and only while it's actually moving.
function watchFilm(page,signal){
  const rail=page.querySelector('.film:not(.pair) .rail');
  if(!rail||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const track=rail.firstElementChild;
  /* 自动滑动用 transform（可以走亚像素、交给 GPU），不再每帧改 scrollLeft（只能整像素，会一顿一顿）。
     手指一碰就把当前位置还给原生滚动。 */
  let last=0,x=0,base=0,end=0,dir=1,frame=0,resume=0,held=false,inView=false,moving=false;
  function commit(){
    if(moving){moving=false;rail.scrollLeft=Math.round(x);track.style.transform='';track.style.willChange=''}
  }
  function pause(){
    clearTimeout(resume);cancelAnimationFrame(frame);last=0;commit()
  }
  function schedule(wait=1800){
    pause();
    if(signal.aborted||document.hidden||held||!inView)return;
    resume=setTimeout(()=>{
      end=rail.scrollWidth-rail.clientWidth;base=x=rail.scrollLeft;
      if(end>1){moving=true;track.style.willChange='transform';frame=requestAnimationFrame(step)}
    },wait);
  }
  function step(now){
    const dt=last?Math.min(50,now-last):0;
    last=now;
    x=Math.max(0,Math.min(end,x+dir*dt*.026));
    track.style.transform='translate3d('+(base-x).toFixed(2)+'px,0,0)';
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

function openStory(start,instant){
  if(!S.story&&STORY_EDIT){S.story={id:'main',v:1,intro:{kicker:'',title:'一路走来',sub:''},chapters:[{date:'',title:'新的一章',theme:'rose',lines:['在这里写点什么…']}],voices:[],ending:{kicker:'下一章',title:'未完待续',trip:'2026-12-23',lines:[]}}}
  const D=S.story;
  if(!D||!(D.chapters||[]).length){toast('还没有故事。到「设置」里导入故事文件');return}
  const root=$('#story');root._k=(root._k||0)+1;stopAnim(root);root.style.pointerEvents='';root.hidden=false;root.scrollTop=0;document.body.classList.add('story-open');window.setBar&&setBar('#150d22');
  let alive=true,curIdx=0;const timers=[];
  const bg=h('div',{class:'bgfx'},h('i',{class:'orb o1'}),h('i',{class:'orb o2'}),h('i',{class:'orb o3'}),h('i',{class:'tw t1'}),h('i',{class:'tw t2'}),h('i',{class:'shoot s1'}),h('i',{class:'shoot s2'})),pt=h('div',{class:'pt'}),prog=h('div',{class:'prog'}),dots=h('div',{class:'dots'});
  const close=now=>{if(!alive)return;Music.chapter=0;thumbs.disconnect();film?.abort();stopMotion();cancelAnimationFrame(fitFrame);resizePages.disconnect();controls.abort();alive=false;timers.forEach(clearInterval);document.onkeydown=null;document.body.classList.remove('story-open');if(now===true){root.hidden=true;root.replaceChildren()}else stageOut(root,()=>S.view==='tl'?$('#tlTop .arch'):null);window.setBar&&setBar()};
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
  /* 最后一页的标题：在空格那里换行，不把词拆开 */
  const endTitle=t=>{const w=subst(t).trim().split(/\s+/);return w.length<2?titleEl(t):h('h2',{},w.flatMap((x,i)=>i?[' ',h('span',{class:'end-w'},x)]:[h('span',{class:'end-w'},x)]))};
  const n=together();
  /* intro */
  const intro=D.intro||{};
  const big=h('div',{class:'big rv',style:'--d:.9s'},'0');
  secs.push({theme:'rose',kind:'intro',el:h('section',{class:'hero'},
    h('div',{class:'kick rv'},subst(intro.kicker||'')),titleEl(storyTitle()),
    h('div',{class:'sub rv',style:'--d:.5s'},'我们在一起的第'),big,h('div',{class:'sub rv',style:'--d:1.2s'},subst(intro.sub||'')),
    h('div',{class:'hint'},'向上滑动 ↑')),on(){if(n!=null)countUp(big,n,2200);else big.replaceChildren(ndImg('heart',72))}});
  /* chapters */
  /* which chapter a photo belongs to: before moving in = by date range; since moving in = the chapter of that exact day if there is one (11.1, 12.1 …), otherwise the home chapter */
  const lv=liveStart(),homeCh=homeChapter(D),trips=D.chapters.filter(x=>isTrip(x,D)),tripImg=new Set(trips.flatMap(x=>x.imgs||[]));
  /* 单独加的一页（旅行之类）：那几天的照片归它，不算进住在一起那一章 */
  const tripCh=day=>trips.find(x=>x.from&&day>=x.from&&day<=(x.to||x.from));
  const oneDay=D.chapters.filter(x=>x.from&&(x.to||x.from)===x.from);
  const rangeCh=day=>D.chapters.filter(x=>x.from&&day>=x.from&&day<=(x.to||x.from)).sort((a,b)=>b.from.localeCompare(a.from)||((a.to||a.from).localeCompare(b.to||b.from)))[0]||null;
  const chFor=day=>{const t=tripCh(day);if(t)return t;if(lv&&day>=lv){const o=oneDay.find(x=>x.from===day);if(o)return o;if(homeCh)return homeCh}return rangeCh(day)};
  const dayOf=dayPicker();
  for(const c of D.chapters){
    const lines=(c.lines||[]).map((t,i)=>h('p',{class:'ln rv',style:'--d:'+(.28+Math.min(i,6)*.23)+'s'},subst(t)));
    let qEl=null,qt=null;
    if(c.quote){qt=h('div',{class:'t'},subst(c.quote.text));qEl=h('div',{class:'q rv',style:'--d:'+(.6+Math.min(lines.length,6)*.23)+'s'},qt,h('div',{class:'w'},'— '+(c.quote.who===2?'我们':nameOf(c.quote.who))));}
    const ids=[...(c.imgs||[])],dayBy={};
    for(const m of S.mem.concat(S.dates))for(const id of (m.photos||[]))if(chFor(dayOf(m,id))===c&&!ids.includes(id)&&!tripImg.has(id)&&!(c.skip||[]).includes(id)){ids.push(id);dayBy[id]=dayOf(m,id)}
    /* 手动插入的图放最前，其余这段时间的照片全部放进来，按拍的那天从早到晚 */
    ids.sort((a,b)=>(dayBy[a]||'').localeCompare(dayBy[b]||''));
    ids.splice(0,ids.length,...uniq(ids));
    if(c.order)ids.sort(byOrder(c.order));
    let mq=null;
    const setCap=(id,t)=>root.querySelectorAll('.mc[data-id="'+id+'"]').forEach(e=>{const o=e.querySelector('.mc-n');if(o)o.remove();e.classList.toggle('has',!!t);if(t)e.append(h('span',{class:'mc-n'},t))});
    if(ids.length){
      const card=(id,i)=>{const b=h('b'),note=PhotoStory.text(id);
        thumbs.observe(b);
        return h('div',{class:'mc'+(note?' has':''),style:'--r:'+[-5,4,-3,6,-6,3][i%6]+'deg;--dl:-'+(i%5)*.9+'s;--y:'+[0,10,-6,8,-2,12][i%6]+'px','data-id':id,onclick:()=>openChPhoto(c,ids,ids.indexOf(id),setCap)},b,note&&h('span',{class:'mc-n'},note))};
      const track=h('div',{class:'mq-t'},ids.map(card));
      const rail=h('div',{class:'rail',tabindex:0,'aria-label':'本章照片，左右滑动浏览'},track);
      
      mq=h('div',{class:'mq film rv'+(ids.length<=2?' pair':''),style:'--d:.2s'},rail)

    }
    const el=h('section',{'data-th':c.theme||'rose',style:'--fc:'+(THEMES[c.theme||'rose']||THEMES.rose)[2]},h('div',{class:'kick rv'},c.date||''),titleEl(c.title),lines,mq,qEl);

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
    tl>0?[h('div',{},h('b',{},'0'),h('small',{},'天后出发')),...(S.cfg.specials||[]).filter(x=>/^\d\d-\d\d$/.test(x.md||'')).map(x=>prep(x,true)).sort((a,b)=>a.occ.localeCompare(b.occ)).slice(0,2).map(x=>h('div',{},h('b',{},''+Math.max(0,daysTo(x.occ))),h('small',{},nameOf(x.who)+(x.age>0?' '+x.age+' 岁':' 生日'))))]:null);
  const cdN=cd.firstChild&&cd.firstChild.querySelector&&cd.querySelector('b');
  secs.push({theme:'aurora',kind:'end',el:h('section',{class:'end'},h('div',{class:'aur'},h('i'),h('i'),h('i')),
    h('div',{class:'kick rv'},subst(e.kicker||'下一章')),endTitle(e.title||'北欧，极光，和两个 19 岁'),
    (e.lines||[]).map((t,i)=>h('p',{class:'ln rv',style:'--d:'+(.5+i*.45)+'s'},subst(t))),tl>0?cd:null,
    h('div',{class:'btns rv',style:'--d:1.6s'},
      h('a',{class:'end-go',href:'#',onclick:tap(()=>{turn(0,true)})},'再看一遍'),
      h('a',{class:'end-home',href:'#',onclick:tap(()=>{close();try{app.tab.show('#tab-tl');S.view='tl';UI.render()}catch(e){}})},'回到主页'))),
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
  /* 每次都从头开始读，不接着上次退出的地方 */
  try{localStorage.removeItem(bookmark)}catch{}
  if(start===undefined)start=0;

  let last=-1;
  const activate=i=>{
    if(!alive||!secs[i]||i===last)return;
    last=i;curIdx=i;secs[i].el.classList.add('in');
    try{const c=secs[i].c;if(c)localStorage.setItem(bookmark,JSON.stringify({index:i}));else if(i===0||i===secs.length-1)localStorage.removeItem(bookmark)}catch{}
    Music.chapter=Number(secs[i].c?.score)||0;setTheme(secs[i].theme);[...dots.children].forEach((d,k)=>d.classList.toggle('on',k===i));if(secs[i].on&&!secs[i].done){secs[i].done=1;secs[i].on()}};
  setTheme('rose');
  const reopen=()=>{const k=curIdx;close(true);openStory(k,true)};
  if(STORY_EDIT){
    secs.forEach((sec,index)=>{
    const cur=()=>sec;
    const menu=h('details',{class:'story-tools'},h('summary',{},'编辑'),h('div',{class:'edbar'},
      h('a',{class:'button button-small button-round',href:'#',onclick:tap(()=>{curIdx=index;const c=cur();c.kind==='ch'?(isTrip(c.c,D)?openPage(c.ci,at=>{curIdx=at+1;reopen()}):editChapter(c.ci,at=>{curIdx=at+1;reopen()})):editMeta(reopen)})},'编辑这页'),
      h('a',{class:'button button-small button-round',href:'#',onclick:tap(()=>openPage(null,at=>{curIdx=at+1;reopen()}))},'加一页'),
      h('a',{class:'button button-small button-round',href:'#',onclick:tap(()=>editMeta(reopen))},'开场和结尾')));sec.el.append(menu);

    menu.addEventListener('toggle',()=>{
      if(!alive||!sec.el.classList.contains('reading'))return;
      if(menu.open)sec.el.scrollTop=sec.el.scrollHeight;
      else compose(sec.el)
    });});
  }

  for(const section of secs){
    const {el,kind}=section;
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
  /* 手指滑多少，下一页就展开多少：背景颜色、标题、文字、照片和进度条都跟着手走，往回滑就退回去 */
  const clamp1=v=>Math.max(0,Math.min(1,v)),leafItems=page=>[...page.querySelectorAll('.leaf > :is(.rv,h2)')];
  const progAt=i=>100*i/Math.max(1,secs.length-1);
  function scrubTo(s,p){
    if(!s.items){
      s.items=leafItems(s.next);if(s.dir<0)s.items.reverse();
      s.sky=secs[curIdx+s.dir].theme!==curTheme;
      if(s.sky){shade?.cancel();shade=null;(THEMES[secs[curIdx+s.dir].theme]||THEMES.rose).forEach((c,n)=>previousSky.style.setProperty('--c'+(n+1),c))}
      prog.style.transition='none'
    }
    s.p=p;
    s.items.forEach((el,i)=>{
      const k=clamp1((p*1.35-Math.min(i,7)*.085)/.5),e=1-(1-k)*(1-k),film=el.matches('.film');
      el.style.opacity=e.toFixed(3);el.style.translate=(film?(1-e)*46*s.dir:0).toFixed(1)+'px '+((1-e)*(film?30:22)*s.dir).toFixed(1)+'px'
    });
    if(s.sky)previousSky.style.opacity=p.toFixed(3);
    prog.style.width=(progAt(curIdx)+(progAt(curIdx+s.dir)-progAt(curIdx))*p)+'%'
  }
  /* 松手：没展开完的从现在的样子接着展开，不会闪一下重来 */
  function scrubEnd(s,commit,duration){
    if(!s.items)return;
    prog.style.transition='';
    s.items.forEach((el,i)=>{
      const o=+el.style.opacity,t=el.style.translate;el.style.opacity='';el.style.translate='';
      if(commit&&o<1)entrances.push(el.animate([{opacity:o,translate:t},{opacity:1,translate:'0px 0px'}],{duration:480,delay:Math.min(i,8)*45,easing:'cubic-bezier(.16,.8,.2,1)',fill:'backwards'}))
    });
    if(s.sky&&!commit){shade=previousSky.animate([{opacity:s.p},{opacity:0}],{duration,easing:'ease-out'})}
    if(s.sky)previousSky.style.opacity='';
    if(!commit)prog.style.width=progAt(curIdx)+'%'
  }
  function releasePair(){
    cancelAnimationFrame(dragFrame);dragFrame=0;
    if(!pair)return;
    if(pair.items&&!pair.done)scrubEnd(pair,false,1);
    const {old,next,animations}=pair;pair=null;
    for(const anim of animations)anim.cancel();
    for(const el of [old,next]){
      el.style.transform='';el.style.opacity='';el.style.zIndex='';el.classList.remove('moving');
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
    next.style.transform=move(dir*h)+' scale(.97)';next.style.opacity='.5';next.style.zIndex='2';old.style.zIndex='1';
    compose(next);next.scrollTop=dir>0?0:next.scrollHeight;
    pair={old,next,dir,h,y:0,committed:false,animations:[]};
    return pair
  }
  function paintDrag(){
    dragFrame=0;
    if(!gesture||gesture.horizontal||!gesture.dir||gesture.page!==pageNow())return;
    const s=prepare(gesture.dir);if(!s)return;
    s.y=-s.dir*Math.min(s.h*.94,Math.abs(gesture.dy));
    const p=Math.min(1,Math.abs(s.y)/s.h);
    s.old.style.transform=move(s.y)+' scale('+(1-.055*p).toFixed(4)+')';s.old.style.opacity=(1-.75*p).toFixed(3);
    s.next.style.transform=move(s.y+s.dir*s.h)+' scale('+(.97+.03*p).toFixed(4)+')';s.next.style.opacity=(.5+.5*p).toFixed(3);
    scrubTo(s,p)
  }
  function settle(commit){
    const s=pair;if(!s)return;
    const dy=commit?-s.dir*s.h:0,p0=Math.min(1,Math.abs(s.y)/s.h),p1=commit?1:0;
    const duration=commit?Math.round(430+250*Math.abs(dy-s.y)/s.h):300;
    const opt={duration,easing:'cubic-bezier(.22,.8,.18,1)',fill:'both'};
    const st=(y,k)=>'translate3d(0,'+y+'px,0) scale('+k.toFixed(4)+')';
    s.committed=commit;
    if(s.items&&!s.done){s.done=true;scrubEnd(s,commit,duration)}
    /* 走的那一页慢慢缩小、变淡，来的那一页从略小、略淡里舒展开，像翻过一张相纸 */
    s.animations.push(s.old.animate([{transform:st(s.y,1-.055*p0),opacity:1-.75*p0},{transform:st(dy,1-.055*p1),opacity:1-.75*p1}],opt));
    s.animations.push(s.next.animate([{transform:st(s.y+s.dir*s.h,.97+.03*p0),opacity:.5+.5*p0},{transform:st(dy+s.dir*s.h,.97+.03*p1),opacity:.5+.5*p1}],opt));
    s.animations[0].onfinish=()=>{if(pair===s)releasePair()}
  }
  function reveal(page,first,dragged=false){
    clearEntrance();
    if(!canMove())return;
    const backwards=page.scrollTop>3;
    const items=[...page.querySelectorAll('.leaf > :is(.rv,h2)')];
    if(backwards)items.reverse();
    let line=0;
    const ease='cubic-bezier(.16,.8,.2,1)';
    for(const item of items){
      const film=item.matches('.film'),heading=item.matches('h2'),quote=item.matches('.q');
      const base=first?240:dragged?60:200;
      const delay=base+Math.min(line++,10)*(first?150:105)+(quote?160:0);
      const distance=(backwards?-1:1)*(film?18:heading?12:14);
      if(heading&&!dragged&&item.children.length){
        /* 标题一个字一个字浮出来，从模糊到清楚 */
        [...item.children].forEach((glyph,j)=>entrances.push(glyph.animate([
          {opacity:0,filter:'blur(7px)',transform:'translateY(.45em) scale(.92)'},{opacity:1,filter:'blur(0)',transform:'none'}
        ],{duration:900,delay:delay+Math.min(j,11)*62,easing:ease,fill:'backwards'})));
        continue
      }
      const from=film
        ?{opacity:0,transform:move(distance)+' translateX('+(backwards?-26:26)+'px) scale(.95)'}
        :{opacity:dragged?.4:0,filter:'blur(5px)',transform:move(distance)};
      entrances.push(item.animate([from,film?{opacity:1,transform:'none'}:{opacity:1,filter:'blur(0)',transform:'none'}],
        {delay,duration:film?980:quote?1150:820,easing:ease,fill:'backwards'}))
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
      const mixed=pair?.sky?1-pair.p:1;
      palette.forEach((c,n)=>previousSky.style.setProperty('--c'+(n+1),c));
      previousSky.style.opacity='';root.style.transition='none';
      shade?.cancel();shade=previousSky.animate([{opacity:mixed},{opacity:0}],{duration:630,easing:'ease-out'});
      requestAnimationFrame(()=>requestAnimationFrame(()=>root.style.transition=''))
    }
    activate(i);
    if(animate)settle(true);
    else {compose(page);page.scrollTop=(dir>0||instant)?0:page.scrollHeight}
    if(!pair?.items)reveal(page,!animate);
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
  if(instant!==true)stageIn(root);
  turn(secs[start]?start:0,true);
  resizePages.observe(root);
  document.fonts?.addEventListener('loadingdone',()=>{fontRev++;fitVisible()},{signal:controls.signal});
  reduced.addEventListener?.('change',()=>{stopMotion();film?.abort();film=new AbortController();watchFilm(pageNow(),film.signal)},{signal:controls.signal});
}
/* 住在一起那一章，和之后单独的几天（旅行）：旅行的照片归旅行 */
function homeChapter(D){const lv=liveStart();return lv?D.chapters.find(x=>x.from&&x.from>lv&&!x.trip&&dayNum(x.from)-dayNum(lv)<=30)||null:null}
function isTrip(x,D){const lv=liveStart();return !!(x.trip||(lv&&x.from&&x.from>lv&&x.to>x.from&&dayNum(x.to)-dayNum(x.from)<=21&&x!==homeChapter(D)))}
async function saveStory(){S.story.id='main';await Store.put('story',S.story)}
function pickImages(onDone){
  pickFiles(async files=>{
    const ids=[],dlg=app.dialog.progress('正在放照片…',0);let why='';
    for(let k=0;k<files.length;k++){dlg.setTitle('正在放照片 '+(k+1)+' / '+files.length);dlg.setProgress(Math.round(k/files.length*100));try{ids.push(await uploadPhoto(files[k]))}catch(e){why=e.message||String(e);break}}
    dlg.close();if(ids.length)onDone(ids);if(why)toast('放好了 '+ids.length+' 张，后面的没传上：'+why)});
}
/* tap a photo in a chapter: full-screen viewer, swipe or arrows between the chapter's photos, a note under each; saves by itself, nothing reloads */
function openChPhoto(c,ids,at,onNote){
  const N=ids.length,wrap=k=>((k%N)+N)%N;
  const from=tileFor();let ay='',dy=0,i=Math.max(0,at),dirty=false,busy=false,x0=null,y0=null,dx=0,drag=false;
  const flipBtn=h('button',{class:'back-switch',onclick:async()=>{if(busy)return;await save();CardBack.open(ids[i],c)}},'背后的故事'),cnt=h('div',{class:'cpv-c'}),ta=h('textarea',{placeholder:'',oninput:()=>{dirty=true}});
  const save=async()=>{if(!dirty)return;dirty=false;const id=ids[i],t=ta.value.trim();try{await PhotoStory.setText(id,t,c)}catch(e){toast('没存上：'+(e.message||e))}onNote&&onNote(id,t)};
  /* three panes side by side (prev | current | next); sliding moves them, nothing is reloaded so there is no flash */
  const mk=()=>{const im=h('img',{class:'cpv-img',alt:''});return{el:h('div',{class:'cpv-p'},im),im,id:null}};
  const P=[mk(),mk(),mk()],track=h('div',{class:'cpv-tr'},P.map(x=>x.el));
  const fill=(pn,id,mid)=>{if(pn.id===id){if(mid&&!pn.full)big(pn,id);return}pn.id=id;pn.im.removeAttribute('src');pn.full=false;
    fetchPhoto('th',id).then(t=>{if(pn.id===id&&t&&!pn.full)pn.im.src=t}).catch(()=>{});
    if(mid)big(pn,id)};
  const big=(pn,id)=>fetchPhoto('ph',id).then(async u=>{if(!u||pn.id!==id)return;const q=new Image();q.src=u;try{await q.decode()}catch(e){}if(pn.id===id&&pn===P[1]){pn.full=true;pn.im.src=u}}).catch(()=>{});
  const place=(x,anim)=>{track.style.transition=anim?'transform .3s cubic-bezier(.22,.8,.3,1)':'none';track.style.transform='translate3d(calc(-100% + '+x+'px),0,0)'};
  const show=()=>{cnt.textContent=(i+1)+' / '+N;ta.value=PhotoStory.text(ids[i]);flipBtn.style.display=VIEW&&!PhotoStory.has(ids[i])?'none':'';if(VIEW){ta.readOnly=true;const d=ta.value?'':'none';ta.style.display=d;if(ta.parentElement)ta.parentElement.style.display=d}fill(P[1],ids[i],true);if(N>1){fill(P[0],ids[wrap(i-1)]);fill(P[2],ids[wrap(i+1)])}};
  const go=d=>{
    if(busy||N<2)return;busy=true;save();place(d>0?-track.clientWidth:track.clientWidth,true);
    setTimeout(()=>{
      if(d>0){const f=P.shift();P.push(f);track.append(f.el)}else{const l=P.pop();P.unshift(l);track.prepend(l.el)}
      i=wrap(i+d);place(0,false);show();busy=false},310)};
  let shutting=false;
  const close=async()=>{if(shutting)return;shutting=true;await save();const im=P[1].im,t=from&&from.isConnected&&[...document.querySelectorAll('.mc[data-id="'+CSS.escape(ids[i])+'"]')].find(onScreen),to=t&&!calm()&&im.getAttribute('src')&&shapeOf(im,t),cur=im.style.transform||'none';
    ov.style.pointerEvents='none';ov.classList.add('bye');if(to){st.style.overflow='visible';await play(im,[{transform:cur,clipPath:FLAT.clipPath},to],290)}else await play(im,[{transform:cur,opacity:1},{transform:'translateY(30px) scale(.9)',opacity:0}],200);ov.remove()};
  const st=h('div',{class:'cpv-st',
    ontouchstart:e=>{if(busy)return;ay='';x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;drag=false},
    ontouchmove:e=>{if(x0==null)return;const mx=e.touches[0].clientX-x0,my=e.touches[0].clientY-y0;if(!ay&&Math.hypot(mx,my)>9)ay=Math.abs(mx)>Math.abs(my)?'x':'y';if(ay==='x'&&N>1){drag=true;dx=mx;place(dx,false)}else if(ay==='y'&&my>0){if(e.cancelable)e.preventDefault();dy=my;const m=P[1].im;m.style.transition='none';m.style.transform='translate('+mx*.8+'px,'+my+'px) scale('+(1-Math.min(.4,my/900))+')';ov.style.setProperty('--dim',Math.max(0,1-my/330))}},
    ontouchend:()=>{if(x0==null)return;if(ay==='y'){x0=null;const m=P[1].im;if(dy>110){dy=0;close();return}dy=0;m.style.transition='transform .25s';m.style.transform='';ov.style.removeProperty('--dim');return}const d=dx,was=drag;x0=null;drag=false;if(was&&Math.abs(d)>56){go(d<0?1:-1)}else place(0,true)}},
    track,N>1&&h('a',{class:'cpv-a l',href:'#',onclick:tap(()=>go(-1))},'‹'),N>1&&h('a',{class:'cpv-a r',href:'#',onclick:tap(()=>go(1))},'›'));
  const ov=h('div',{class:'cpv'},h('div',{class:'cpv-top'},cnt,flipBtn,h('a',{class:'cpv-x',href:'#',onclick:tap(close)},h('i',{class:'f7-icons'},'xmark'))),st,h('div',{class:'cpv-n'},ta));
  document.body.append(ov);place(0,false);show();
  const src=tileSrc(from);if(src&&onScreen(from)&&!calm()){const m=P[1].im;(async()=>{const q=new Image();q.src=src;try{await Promise.race([q.decode(),new Promise(r=>setTimeout(r,140))])}catch(e){}
    if(!m.getAttribute('src'))m.src=src;try{await m.decode()}catch(e){}const s=shapeOf(m,from);if(!s||!ov.isConnected)return;st.style.overflow='visible';await play(m,[s,FLAT],320);stopAnim(m);st.style.overflow=''})()}
}
/* 章节的颜色：点一个圆点 */
function swatches(cur){
  const el=h('div',{class:'fm-sw'}),pick=k=>{el.value=k;[...el.children].forEach(b=>b.classList.toggle('on',b.dataset.k===k))};
  for(const k of Object.keys(THEMES))el.append(h('button',{type:'button','data-k':k,'aria-label':k,style:'background:linear-gradient(145deg,'+THEMES[k][2]+','+THEMES[k][0]+')',onclick:()=>pick(k)}));
  pick(cur);return el}
/* 不常用的：引用、配乐、往前往后挪 */
function chMore(c,i,done){
  const qt=h('textarea',{placeholder:'引用','data-min':60},c.quote?c.quote.text:''),qw=h('select',{},opts([[0,nameOf(0)],[1,nameOf(1)],[2,'我们']],c.quote?c.quote.who:0)),score=h('select',{},opts(['原调','晴天','夜色','晨光'].map((t,k)=>[k,t]),c.score||0));
  const mv=d=>h('button',{type:'button',class:'fm-mv','aria-label':d<0?'往前':'往后',onclick:async()=>{const a=S.story.chapters,j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];try{await saveStory()}catch(e){[a[i],a[j]]=[a[j],a[i]];toast('没存上');return}done(j)}},h('i',{class:'f7-icons'},d<0?'arrow_up':'arrow_down'));
  return{el:fmFold('更多',false,fmPaper(qt),fmMeta(['谁说的',qw],['配乐',score],i!=null&&['顺序',mv(-1),mv(1)])),
    put(o){o.score=+score.value;if(qt.value.trim())o.quote={who:+qw.value,text:qt.value.trim()};else delete o.quote;return o}}}
const spanLabel=(a,b)=>a?dotDay(a)+(b>a?' – '+dotDay(b):''):'';
function editChapter(i,after){
  const c=S.story.chapters[i],imgs=(c.imgs||[]).slice(),auto=spanLabel(c.from,c.to||c.from),own=!c.from||(c.date&&c.date!==auto);
  const title=h('input',{type:'text',value:c.title||'',placeholder:'标题'}),lines=h('textarea',{'data-min':130,placeholder:'正文'},(c.lines||[]).join('\n')),
    label=h('input',{type:'text',value:c.date||''}),from=h('input',{type:'date',value:c.from||''}),to=h('input',{type:'date',value:c.to&&c.to!==c.from?c.to:''}),theme=swatches(c.theme||'rose');
  const go=at=>{p.close();setTimeout(()=>after(at),60)},more=chMore(c,i,go);
  const grid=h('div',{class:'pad-g'}),add=fmAdd(()=>pickImages(ids=>{imgs.push(...ids);draw()}));
  const draw=()=>grid.replaceChildren(...imgs.map(id=>{const e=photoEl(id,()=>openLB(imgs,imgs.indexOf(id),[]));e.append(h('button',{type:'button',class:'pad-x','aria-label':'拿掉这张',onclick:ev=>{ev.stopPropagation();imgs.splice(imgs.indexOf(id),1);draw()}},'×'));return e}),add);
  let busy=false;
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    if(busy)return;busy=true;
    const a=from.value,b=to.value&&to.value>a?to.value:a,o=more.put({date:own?label.value.trim():spanLabel(a,b),title:title.value.trim()||'无题',theme:theme.value,lines:lines.value.split('\n').map(t=>t.trim()).filter(Boolean),imgs});
    if(a){o.from=a;o.to=b}for(const k of ['fonts','notes','trip','skip','order'])if(c[k])o[k]=c[k];
    S.story.chapters[i]=o;try{await saveStory()}catch(e){S.story.chapters[i]=c;busy=false;toast('没存上：'+(e.message||e));return}go(i)})},'保存');
  const p=popup({title:'',cls:'us-over',right:save,body:h('div',{class:'fm'},fmPaper(title,lines),fmMeta(['日期',from,h('i',{},'–'),to],own&&['日期写成',label],['颜色',theme]),h('div',{class:'pad'},grid),more.el,
    fmDel('删除','删掉这一页？',async()=>{const[x]=S.story.chapters.splice(i,1);try{await saveStory()}catch(e){S.story.chapters.splice(i,0,x);toast('没删成');return}go(Math.max(0,i-1))}))});
  draw();
}
function editMeta(after){
  const D=S.story,I=D.intro||{},E=D.ending||{};
  const inp=(v,ph,c)=>h('input',{type:'text',value:v||'',placeholder:ph,class:c||''}),ta=(v,ph,m,f)=>h('textarea',{placeholder:ph,'data-min':m,oninput:f},v||'');
  const ik=inp(I.kicker,'小标题','sm'),it=inp(storyTitle(),'标题'),is=inp(I.sub,'副标题','sm'),vk=inp(D.voicesKicker,'小标题','sm'),vt=inp(D.voicesTitle,'标题'),
    ek=inp(E.kicker,'小标题','sm'),et=inp(E.title,'标题'),el=ta((E.lines||[]).join('\n'),'正文',90),trip=h('input',{type:'date',value:E.trip||''});
  const voices=(D.voices||[]).map(v=>({...v})),vrows=h('div');
  const drawV=()=>vrows.replaceChildren(...voices.map((v,k)=>fmPaper(ta(v.text,'想说的话',54,e=>{v.text=e.target.value}),h('div',{class:'fm-bar'},h('select',{onchange:e=>{v.who=+e.target.value}},opts([[0,nameOf(0)],[1,nameOf(1)]],v.who)),h('button',{type:'button',class:'fm-x','aria-label':'删掉',onclick:()=>{voices.splice(k,1);drawV()}},'×')))));
  drawV();
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    const old=JSON.stringify(D);
    D.intro={kicker:ik.value,title:it.value,sub:is.value,own:true};D.voicesKicker=vk.value;D.voicesTitle=vt.value;D.voices=voices.filter(v=>(v.text||'').trim());
    D.ending={kicker:ek.value,title:et.value,trip:trip.value||E.trip||'2026-12-23',lines:el.value.split('\n').map(t=>t.trim()).filter(Boolean)};
    try{await saveStory()}catch(e){S.story=JSON.parse(old);toast('没存上：'+(e.message||e));return}p.close();setTimeout(after,60)})},'保存');
  const p=popup({title:'开场和结尾',cls:'us-over',right:save,body:h('div',{class:'fm'},
    h('div',{class:'fm-h'},'开场'),fmPaper(ik,it,is),
    h('div',{class:'fm-h'},'写给彼此的话'),fmPaper(vk,vt),vrows,h('button',{type:'button',class:'fm-more','aria-label':'加一条',onclick:()=>{voices.push({who:0,text:''});drawV()}},h('i',{class:'f7-icons'},'plus')),
    h('div',{class:'fm-h'},'结尾'),fmPaper(ek,et,el),fmMeta(['下次旅行',trip]))});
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

