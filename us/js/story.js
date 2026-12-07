'use strict';
/* story: 《我们的一年》 cinematic scroll view. Data = S.story (encrypted record, imported from a private JSON file; never stored in the repo).
   Text tokens: {{ME}} = first person's name, {{TA}} = second person's name. */
const THEMES={dusk:['#3b1f6b','#0e0b1c','#b98bff'],rose:['#6b1f4d','#170a1a','#ff5c93'],snow:['#1d3b63','#0a1020','#9fd8ff'],night:['#12204f','#05060f','#6f8cff'],spring:['#1f5a46','#0a1612','#9be07a'],sakura:['#7a2a55','#1a0b17','#ffb3d1'],warm:['#6b3a14','#160d08','#ffc470'],sky:['#1b4a78','#081420','#7fd0ff'],london:['#3a2a55','#0f0a18','#ff8fb1'],gold:['#6b4f14','#160f05','#ffd98a'],aurora:['#0b4a45','#04080f','#3dffb0']};
const PARTS={dusk:['✨','·'],rose:['💗','💕','🌸'],snow:['❄️','❅','✦'],night:['⭐','✨','·'],spring:['🍃','🌿','✨'],sakura:['🌸','🌸','✿'],warm:['✨','🧡','·'],sky:['☁️','✨','·'],london:['✨','💗','·'],gold:['✨','✦','🎂'],aurora:['✨','❄️','·']};
const UP={rose:1,warm:1,gold:1,dusk:1};
function subst(t){return String(t||'').replace(/\{\{ME\}\}/g,nameOf(0)).replace(/\{\{TA\}\}/g,nameOf(1))}
function daysTo(s){return dayNum(s)-dayNum(todayStr())}

function openStory(){
  const D=S.story;
  if(!D||!(D.chapters||[]).length){toast('还没有故事。到「设置」里导入故事文件');return}
  const root=$('#story');root.hidden=false;root.scrollTop=0;
  let alive=true;const timers=[];
  const bg=h('div',{class:'bgfx'}),pt=h('div',{class:'pt'}),prog=h('div',{class:'prog'}),dots=h('div',{class:'dots'});
  const close=()=>{alive=false;timers.forEach(clearInterval);root.hidden=true;root.replaceChildren();document.onkeydown=null};
  const x=h('a',{class:'x',href:'#',onclick:e=>{e.preventDefault();close()}},h('i',{class:'f7-icons'},'xmark'));
  const secs=[];
  const titleEl=(t)=>h('h2',{},[...subst(t)].map((c,i)=>h('span',{class:'c',style:'--i:'+i},c===' '?' ':c)));
  const n=together();
  /* intro */
  const intro=D.intro||{};
  const big=h('div',{class:'big rv',style:'--d:.9s'},'0');
  secs.push({theme:'rose',el:h('section',{class:'hero'},
    h('div',{class:'kick rv'},subst(intro.kicker||'')),titleEl(intro.title||'我们的一年'),
    h('div',{class:'sub rv',style:'--d:.5s'},'我们在一起的第'),big,h('div',{class:'sub rv',style:'--d:1.2s'},subst(intro.sub||'')),
    h('div',{class:'hint'},'向上滑动 ↑')),on(){if(n!=null)countUp(big,n,2200);else big.textContent='♡'}});
  /* chapters */
  for(const c of D.chapters){
    const lines=(c.lines||[]).map((t,i)=>h('p',{class:'ln rv',style:'--d:'+(.5+i*.45)+'s'},subst(t)));
    let qEl=null,qt=null;
    if(c.quote){qt=h('div',{class:'t'});qEl=h('div',{class:'q rv',style:'--d:'+(.7+lines.length*.45)+'s'},qt,h('div',{class:'w'},'— '+(c.quote.who===2?'我们':nameOf(c.quote.who))));}
    const pols=h('div',{class:'pols'});
    const el=h('section',{},h('div',{class:'kick rv'},c.date||''),titleEl(c.title),lines,qEl,pols);
    secs.push({theme:c.theme||'rose',el,c,on(){
      if(qt&&!qt.dataset.done){qt.dataset.done=1;timers.push(setTimeout(()=>{if(alive)typeText(qt,subst(c.quote.text),55)},(1.2+lines.length*.45)*1000))}
      if(!pols.dataset.done&&c.from){pols.dataset.done=1;const ms=S.mem.filter(m=>m.date>=c.from&&m.date<=(c.to||c.from)&&(m.photos||[]).length);const ids=[];for(const m of ms)for(const id of m.photos)ids.push(id);ids.slice(0,3).forEach((id,i)=>{const b=h('b');pols.append(h('div',{class:'pol',style:`left:${[40,0,60][i]}px;top:${i*58}px;--r:${[6,-8,10][i]}deg;transition-delay:${.6+i*.3}s`},b));fetchPhoto('th',id).then(u=>{if(u)b.style.backgroundImage='url('+u+')'}).catch(()=>{})})}
    }});
  }
  /* voices */
  if((D.voices||[]).length){
    secs.push({theme:'warm',el:h('section',{},h('div',{class:'kick rv'},D.voicesKicker||'写给彼此的话'),titleEl(D.voicesTitle||'你们写下的'),
      D.voices.map((v,i)=>h('div',{class:'voice rv '+(v.who===0?'me':'him'),style:'--d:'+(.5+i*.6)+'s'},h('small',{},nameOf(v.who)),subst(v.text))))});
  }
  /* ending: Nordic countdown */
  const e=D.ending||{},trip=e.trip||'2026-12-23',tl=daysTo(trip);
  const cd=h('div',{class:'cd rv',style:'--d:.9s'},
    tl>0?[h('div',{},h('b',{},'0'),h('small',{},'天后出发')),h('div',{},h('b',{},''+Math.max(0,daysTo('2026-12-27'))),h('small',{},nameOf(0)+' 19 岁')),h('div',{},h('b',{},''+Math.max(0,daysTo('2027-01-02'))),h('small',{},nameOf(1)+' 19 岁'))]:null);
  const cdN=cd.firstChild&&cd.firstChild.querySelector&&cd.querySelector('b');
  secs.push({theme:'aurora',el:h('section',{class:'end'},h('div',{class:'aur'},h('i'),h('i'),h('i')),
    h('div',{class:'kick rv'},subst(e.kicker||'下一章')),titleEl(e.title||'北欧，极光，和两个 19 岁'),
    (e.lines||[]).map((t,i)=>h('p',{class:'ln rv',style:'--d:'+(.5+i*.45)+'s'},subst(t))),tl>0?cd:null,
    h('div',{class:'btns rv',style:'--d:1.6s'},
      h('a',{class:'button button-large button-round button-fill',href:'#',onclick:tap(()=>{close();openMem()})},'写下新的一页'),
      h('a',{class:'button button-large button-round',href:'#',onclick:tap(()=>{root.scrollTo({top:0,behavior:'smooth'})})},'再看一遍'),
      h('a',{class:'button button-large button-round',href:'#',onclick:tap(close)},'回到相册'))),
    on(){const b=cd.querySelector&&cd.querySelector('b');if(b&&tl>0)countUp(b,tl,1800)}});
  secs.forEach((s,i)=>{dots.append(h('i'))});
  root.replaceChildren(bg,pt,prog,dots,x,...secs.map(s=>s.el));
  document.onkeydown=ev=>{if(ev.key==='Escape')close()};
  let curTheme='';
  function setTheme(t){
    if(t===curTheme)return;curTheme=t;const c=THEMES[t]||THEMES.rose;root.style.setProperty('--c1',c[0]);root.style.setProperty('--c2',c[1]);root.style.setProperty('--c3',c[2]);
    pt.className='pt'+(UP[t]?' up':'');const em=PARTS[t]||PARTS.rose;
    pt.replaceChildren(...[...Array(16)].map((_,i)=>h('span',{style:`left:${Math.random()*100}%;font-size:${11+Math.random()*16}px;--dx:${Math.random()*80-40}px;--r:${Math.random()*360}deg;animation-duration:${9+Math.random()*9}s;animation-delay:${-Math.random()*14}s`},em[i%em.length])));
  }
  const ob=new IntersectionObserver(es=>{for(const en of es)if(en.isIntersecting){const i=secs.findIndex(s=>s.el===en.target);if(i<0)continue;en.target.classList.add('in');setTheme(secs[i].theme);[...dots.children].forEach((d,k)=>d.classList.toggle('on',k===i));if(secs[i].on&&!secs[i].done){secs[i].done=1;secs[i].on()}}},{root,threshold:.55});
  secs.forEach(s=>ob.observe(s.el));
  root.onscroll=()=>{prog.style.width=(root.scrollTop/Math.max(1,root.scrollHeight-root.clientHeight)*100)+'%'};
  setTheme('rose');
}

/* import the private story file (JSON) from Settings; it is encrypted client-side like everything else */
function importStory(){
  const f=h('input',{type:'file',accept:'application/json,.json'});
  f.onchange=async()=>{
    const file=f.files[0];if(!file)return;
    try{
      const o=JSON.parse(await file.text());if(!Array.isArray(o.chapters)||!o.chapters.length)throw new Error('文件里没有章节');
      o.id='main';await Store.put('story',o);S.story=o;UI.render();toast('故事已导入 💗');
    }catch(e){toast('导入失败：'+(e.message||e))}
  };
  f.click();
}
