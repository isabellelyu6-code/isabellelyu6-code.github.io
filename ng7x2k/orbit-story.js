'use strict';
/* story: 「一路走来」 cinematic scroll view. Data = S.story (encrypted record, imported from a private JSON file; never stored in the repo).
   Text tokens: {{ME}} = first person's name, {{TA}} = second person's name. */
/* 制作阶段：STORY_EDIT=true 时，故事页每一页都能编辑文字、换主题、增删章节、插入图片。做完把它改成 false 即可全部关掉。 */
const STORY_EDIT=true;
const THEMES={dusk:['#3b1f6b','#0e0b1c','#b98bff'],rose:['#6b1f4d','#170a1a','#ff5c93'],snow:['#1d3b63','#0a1020','#9fd8ff'],night:['#12204f','#05060f','#6f8cff'],spring:['#1f5a46','#0a1612','#9be07a'],sakura:['#7a2a55','#1a0b17','#ffb3d1'],warm:['#6b3a14','#160d08','#ffc470'],sky:['#1b4a78','#081420','#7fd0ff'],london:['#3a2a55','#0f0a18','#ff8fb1'],gold:['#6b4f14','#160f05','#ffd98a'],aurora:['#0b4a45','#04080f','#3dffb0']};
/* 相纸自动慢慢滚，也可以用手左右拖；手一碰就停，松开几秒后继续；滚到头停一下，淡出回到开头。
   照片多时只把屏幕附近的二十来张卡片放进页面（窗口化），其余用空白撑开宽度，照片再多也不卡不闪退 */
const rolls=new Set();let rollOn=false,rollT=0;
function autoRoll(mq){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const st={el:mq,pos:null,last:0,endAt:0};rolls.add(st);
  const stamp=()=>{st.last=performance.now()};
  ['touchstart','touchmove','touchend','wheel','pointerdown'].forEach(e=>mq.addEventListener(e,stamp,{passive:true}));
  mq.addEventListener('touchstart',()=>{st.held=true},{passive:true});
  mq.addEventListener('touchend',()=>{st.held=false;stamp()},{passive:true});
  mq.addEventListener('touchcancel',()=>{st.held=false;stamp()},{passive:true});
  if(!rollOn){rollOn=true;rollT=performance.now();requestAnimationFrame(rollTick)}
}
function rollTick(t){
  const dt=Math.min(64,t-rollT);rollT=t;
  for(const st of [...rolls]){
    const el=st.el;
    if(!el.isConnected){if(st.seen)rolls.delete(st);continue}
    st.seen=true;
    const r=el.getBoundingClientRect();
    if(r.bottom<0||r.top>innerHeight||r.width===0){st.pos=null;continue}
    if(st.held||t-st.last<2600){st.pos=el.scrollLeft;continue}
    if(st.pos===null)st.pos=el.scrollLeft;
    const max=el.scrollWidth-el.clientWidth;if(max<=4)continue;
    if(st.pos>=max-1){
      if(!st.endAt)st.endAt=t;
      if(t-st.endAt>1600&&!st.rw){st.rw=1;const tr=el.firstChild;tr.style.opacity=0;setTimeout(()=>{el.scrollLeft=0;st.pos=0;st.endAt=0;tr.style.opacity='';st.rw=0},420)}
      continue}
    if(st.rw)continue;
    st.pos=Math.min(max,st.pos+dt*.024);el.scrollLeft=st.pos;
  }
  if(rolls.size)requestAnimationFrame(rollTick);else rollOn=false;
}
const PARTS={dusk:['✦','·'],rose:['✦','✧','·'],snow:['❅','✦','·'],night:['✦','✧','·'],spring:['✦','✧','·'],sakura:['✿','✦','·'],warm:['✦','✧','·'],sky:['✦','✧','·'],london:['✦','✧','·'],gold:['✦','✧','·'],aurora:['✦','❅','·']};
const UP={rose:1,warm:1,gold:1,dusk:1};
function subst(t){return String(t||'').replace(/\{\{ME\}\}/g,nameOf(0)).replace(/\{\{TA\}\}/g,nameOf(1))}
function daysTo(s){return dayNum(s)-dayNum(todayStr())}

function openStory(start){
  if(!S.story&&STORY_EDIT){S.story={id:'main',v:1,intro:{kicker:'',title:'一路走来',sub:''},chapters:[{date:'',title:'新的一章',theme:'rose',lines:['在这里写点什么…']}],voices:[],ending:{kicker:'下一章',title:'未完待续',trip:'2026-12-23',lines:[]}}}
  const D=S.story;
  if(!D||!(D.chapters||[]).length){toast('还没有故事。到「设置」里导入故事文件');return}
  const root=$('#story');root.hidden=false;root.scrollTop=0;document.body.classList.add('story-open');window.setBar&&setBar('#150d22');
  let alive=true,curIdx=0;const timers=[];
  const bg=h('div',{class:'bgfx'}),pt=h('div',{class:'pt'}),prog=h('div',{class:'prog'}),dots=h('div',{class:'dots'});
  const close=()=>{Music.chapter=0;thumbs.disconnect();rolls.clear();resizePages.disconnect();cancelAnimationFrame(resizeJob);ob.disconnect();root.onscroll=null;alive=false;timers.forEach(clearInterval);root.hidden=true;root.replaceChildren();document.onkeydown=null;document.body.classList.remove('story-open');window.setBar&&setBar()};
  const x=h('a',{class:'x',href:'#',onclick:e=>{e.preventDefault();close()}},h('i',{class:'f7-icons'},'xmark'));
  const thumbs=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
      const b=e.target;thumbs.unobserve(b);
      const id=b.parentElement?.dataset.id;
      if(id)fetchPhoto('th',id).then(url=>{if(alive&&url)b.style.backgroundImage='url('+url+')'}).catch(()=>{})
    }
  },{rootMargin:'300px'});
  function quotePanel(q){
    const dialog=h('dialog',{class:'memo-quote','aria-label':'本章引文'});
    const closeIt=()=>dialog.close();
    dialog.append(h('button',{type:'button',onclick:closeIt},'收起引文 ×'),h('p',{},q.querySelector('.t').textContent),h('footer',{},q.querySelector('.w').textContent));
    dialog.addEventListener('close',()=>dialog.remove());
    dialog.onclick=e=>{if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)closeIt()};
    root.append(dialog);dialog.showModal()
  }

  const secs=[];
  const titleEl=(t)=>h('h2',{},[...subst(t)].map((c,i)=>h('span',{class:'c',style:'--i:'+i},c===' '?' ':c)));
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
      const count=h('span',{class:'railcount'},'1 / '+ids.length);
      function step(dir){rail.scrollBy({left:dir*(track.children[0].offsetWidth+13),behavior:'smooth'})}
      rail.addEventListener('scroll',()=>{
        const w=track.children[0].getBoundingClientRect().width+13;
        const pos=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2?ids.length:1+Math.round(rail.scrollLeft/w);
        count.textContent=Math.min(ids.length,pos)+' / '+ids.length
      },{passive:true});
      const nav=ids.length>2?h('div',{class:'railnav'},h('button',{'aria-label':'向前浏览照片',onclick:()=>step(-1)},'‹'),count,h('button',{'aria-label':'向后浏览照片',onclick:()=>step(1)},'›')):null;
      mq=h('div',{class:'mq film rv'+(ids.length<=2?' pair':''),style:'--d:.2s'},rail,nav)

    }
        const ds=sortDates().filter(d=>d.date<=todayStr()&&((d.photos||[]).length?d.photos.some(id=>ids.includes(id)):chFor(d.date)===c));
    const cds=null;
    const el=h('section',{style:'--fc:'+(THEMES[c.theme||'rose']||THEMES.rose)[2]},h('div',{class:'kick rv'},c.date||''),titleEl(c.title),lines,mq,qEl,cds);
    if(qEl)el.querySelector('.kick').prepend(h('button',{class:'peek',type:'button',onclick:()=>quotePanel(qEl)},'读引文  “'));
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
      h('a',{class:'button button-large button-round',href:'#',onclick:tap(()=>{root.scrollTo({top:0,behavior:'smooth'})})},'再看一遍'),
      h('a',{class:'button button-large button-round',href:'#',onclick:tap(close)},'回到相册'))),
    on(){const b=cd.querySelector&&cd.querySelector('b');if(b&&tl>0)countUp(b,tl,1800)}});
  secs.forEach((s,i)=>{dots.append(h('i'))});
  root.replaceChildren(bg,pt,prog,dots,x,Music.button(),...secs.map(s=>s.el));Music.sync();
  document.onkeydown=ev=>{if(ev.key==='Escape'&&!root.querySelector('dialog[open]'))close()};
  let curTheme='';
  function setTheme(t){
    if(t===curTheme)return;curTheme=t;const c=THEMES[t]||THEMES.rose;root.style.setProperty('--c1',c[0]);root.style.setProperty('--c2',c[1]);root.style.setProperty('--c3',c[2]);
    pt.className='pt'+(UP[t]?' up':'');const em=PARTS[t]||PARTS.rose;
    pt.replaceChildren(...[...Array(16)].map((_,i)=>h('span',{style:`left:${Math.random()*100}%;font-size:${11+Math.random()*16}px;--dx:${Math.random()*80-40}px;--r:${Math.random()*360}deg;animation-duration:${9+Math.random()*9}s;animation-delay:${-Math.random()*14}s`},em[i%em.length])));
  }
  const bookmark='orbit-bookmark';
  if(start===undefined){try{const b=JSON.parse(localStorage.getItem(bookmark)||'null');if(b)start=Math.max(0,Number(b.index)||0)}catch{}}

  let last=-1;
  const activate=i=>{
    if(!alive||!secs[i]||i===last)return;
    last=i;curIdx=i;secs[i].el.classList.add('in');
    try{const c=secs[i].c;if(c)localStorage.setItem(bookmark,JSON.stringify({index:i}));else if(i===0||i===secs.length-1)localStorage.removeItem(bookmark)}catch{}
    Music.chapter=Number(secs[i].c?.score)||0;setTheme(secs[i].theme);[...dots.children].forEach((d,k)=>d.classList.toggle('on',k===i));if(secs[i].on&&!secs[i].done){secs[i].done=1;secs[i].on()}};
  const ob=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)e.target.classList.add('in')},{root,threshold:0});
  secs.forEach(s=>ob.observe(s.el));
  root.onscroll=()=>{if(!alive)return;const midpoint=root.scrollTop+root.clientHeight*.5;let index=0;for(let j=1;j<secs.length;j++){if(secs[j].el.offsetTop>midpoint)break;index=j}activate(index);prog.style.width=(root.scrollTop/Math.max(1,root.scrollHeight-root.clientHeight)*100)+'%'};
  setTheme('rose');
  const reopen=()=>{const k=curIdx;close();openStory(k)};
  if(STORY_EDIT){
    secs.forEach((sec,index)=>{
    const cur=()=>sec;
    const menu=h('details',{class:'story-tools'},h('summary',{},'编辑'),h('div',{class:'edbar'},
      h('a',{class:'button button-small button-round',href:'#',onclick:tap(()=>{curIdx=index;const c=cur();c.kind==='ch'?editChapter(c.ci,reopen):editMeta(reopen)})},'✎ 编辑本页'),
      h('a',{class:'button button-small button-round',href:'#',onclick:tap(()=>{curIdx=index;const c=cur();const at=c.kind==='ch'?c.ci+1:(c.kind==='intro'?0:D.chapters.length);D.chapters.splice(at,0,{date:'',title:'新的一章',theme:'rose',lines:['在这里写点什么…']});saveStory().then(()=>{curIdx=1+at;reopen()})})},'＋ 新章节'),
      h('a',{class:'button button-small button-round',href:'#',onclick:tap(()=>editMeta(reopen))},'⚙ 开场·话语·结尾')));sec.el.append(menu);});
  }
  const books=secs.map(s=>({el:s.el,nodes:[...s.el.children].filter(n=>!n.classList.contains('aur'))}));
  let resizeJob=0,layoutSize="",lastHeight=0;
  function paginate(initial){
    if(!alive||!root.clientHeight)return;
    const height=root.clientHeight;
    const key=root.clientWidth+"x"+height;if(!initial&&key===layoutSize)return;layoutSize=key;const book=books[initial?start:curIdx]||books[0];
    const pageNo=initial?0:Math.max(0,Math.round((root.scrollTop-book.el.offsetTop)/(lastHeight||height)));
    lastHeight=height;root.style.setProperty('--sheet-h',height+'px');
    root.classList.add('measuring');
    for(const {el,nodes} of books){
      el.querySelectorAll('.leaf').forEach(n=>n.remove());
      const leaf=()=>{const n=h('div',{class:'leaf'});el.append(n);return n};
      const first=leaf();first.append(...nodes);
      const fits=n=>n.offsetHeight<=height;
      if(fits(first))continue;
      first.classList.add('trim');
      if(fits(first))continue;
      if(first.querySelector('.q')){
        first.classList.add('folded');
        if(fits(first))continue
      }
      first.classList.add('tight');
      if(fits(first))continue;
      let part=first;part.replaceChildren();
      const pieces=[first];
      function advance(){
        part=leaf();part.classList.add('trim','tight');pieces.push(part);
      }
      const film=nodes.find(n=>n.matches('.film'));
      const content=nodes.filter(n=>!n.matches('.q')||!first.classList.contains('folded'));
      if(film){content.splice(content.indexOf(film),1);content.splice(2,0,film)}
      for(const node of content){
        part.append(node);
        if(!fits(part)&&part.childElementCount>1){
          node.remove();
          const prev=part.lastElementChild;
          const pair=prev&&((node.matches('.q')&&prev.matches('.mq'))||node.matches('.story-tools'))&&part.childElementCount>1;
          advance();
          if(pair)part.append(prev);
          part.append(node);
          if(pair&&!fits(part)){pieces.at(-2).append(prev)}
        }
        if(!fits(part)&&node.matches('.ln,.q,.voice')){
          const content=node.querySelector('.t')||node;
          const body=node.matches('.voice')?node.lastChild:content;
          const fullText=body.textContent;let chars=Array.from(fullText);
          const orig=node;let current=node;
          while(chars.length>1&&!fits(part)){
            const test=current.matches('.voice')?current.lastChild:current.querySelector('.t')||current;
            let a=1,b=chars.length-1;
            while(a<b){const mid=Math.ceil((a+b)/2);test.textContent=chars.slice(0,mid).join('');if(fits(part))a=mid;else b=mid-1}
            const copy=current.cloneNode(true);
            (copy.matches('.voice')?copy.lastChild:copy.querySelector('.t')||copy).textContent=chars.splice(0,a).join('');
            copy.querySelector('.w')?.remove();current.replaceWith(copy);
            advance();current=orig.cloneNode(true);part.append(current);
            (current.matches('.voice')?current.lastChild:current.querySelector('.t')||current).textContent=chars.join('');
          }
          body.textContent=fullText;
        }
      }
      pieces.forEach((p,i)=>{
        p.dataset.page=(i+1)+' / '+pieces.length;
        p.classList.remove('tight');if(!fits(p))p.classList.add('tight');
      })
    }
    const target=book.el.offsetTop+Math.min(pageNo,book.el.querySelectorAll('.leaf').length-1)*height;root.scrollTo({top:target,behavior:'instant'});
    root.classList.remove('measuring');root.scrollTo({top:target,behavior:'instant'});
    root.onscroll()
  }
  const resizePages=new ResizeObserver(()=>{cancelAnimationFrame(resizeJob);resizeJob=requestAnimationFrame(()=>paginate(false))});
  requestAnimationFrame(()=>{if(!alive)return;paginate(true);resizePages.observe(root);if(document.fonts?.status==="loading")document.fonts.ready.then(()=>{if(alive){layoutSize="";paginate(false)}})});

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
    if(c.notes)o.notes=c.notes;S.story.chapters[i]=o;await saveStory();app.popup.close();after()})},'保存');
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

