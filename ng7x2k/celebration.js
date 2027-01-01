/* ============ birthday mode ============ */
function prep(s,preview){
  const d=new Date(),yr=d.getFullYear(),tmd=pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const oy=preview&&s.md<tmd?yr+1:yr;
  return Object.assign({},s,{age:oy-(+s.year||oy),occ:oy+'-'+s.md,preview:!!preview});
}
/* 提前几天开始自动弹出：没设过的话，第二个人提前一天，第一个人当天 */
const leadOf=s=>Number.isInteger(s.lead)?s.lead:Number(s.who)===1?1:0;
function specialToday(){
  const t=dayNum(todayStr());let best=null;
  for(const x of S.cfg.specials||[]){if(!/^\d\d-\d\d$/.test(x.md||''))continue;const p=prep(x,true),n=dayNum(p.occ)-t;if(n>=0&&n<=leadOf(x)&&(!best||n<best.n))best={n,p}}
  return best?Object.assign(best.p,{preview:false,ahead:best.n}):null}
const specialTitle=s=>{const w=nameOf(s.who),n=s.ahead||0;return(n>1?'还有 '+n+' 天，'+w+' 就':n?'明天 '+w+' 就':'今天 '+w+' ')+(s.age>0?(n?' ':'')+s.age+' 岁啦':(n?'过':'')+'生日啦')};
/* 生日那几天，每次打开网站第一眼就是生日页；首页等关掉它的时候才画，不会先闪一下。编辑模式不弹 */
let shownFor='',bdHold=null;
const bdKey=sp=>sp.occ+'|'+todayStr();
/* 记在手机里：哪几天要直接上生日页。下次打开，启动画面就能先用生日页的底色 */
const bdHint=()=>{try{localStorage.setItem('orbit-bd',JSON.stringify((S.cfg.specials||[]).filter(x=>/^\d\d-\d\d$/.test(x.md||'')).map(x=>[x.md,leadOf(x)])))}catch(e){}};
function bootBirthday(){
  bdHint();const sp=specialToday();let skip=false;
  try{skip=!!sessionStorage.getItem('orbit-nobd');sessionStorage.removeItem('orbit-nobd')}catch(e){}
  if(!sp||!VIEW||/^#birthday/.test(location.hash))return false;
  shownFor=bdKey(sp);if(skip)return false;
  S.bday=sp;bdHold=sp;document.documentElement.setAttribute('data-bday','');showBirthday(sp,true);return true;
}
/* 生日页开着时云端有更新：首页先不动，只把后面几页要用的字换成最新的 */
function bdFresh(){bdHint();const n=specialToday();if(n&&bdHold&&n.occ===bdHold.occ&&n.who===bdHold.who)Object.assign(bdHold,n)}
const bdBusy=()=>!!document.querySelector('.popup.modal-in,.sheet-modal.modal-in,.dialog.modal-in,.us-viewer,.cpv,.pp,.lv-read,.photo-reverse')||['#bday','#story','#dshow','#show'].some(k=>!$(k).hidden);
function checkSpecial(initial){
  if(bdHold){bdFresh();return}
  bdHint();
  const sp=specialToday();const changed=(sp?sp.occ:'')!==(S.bday?S.bday.occ:'');S.bday=sp;
  const m=/^#birthday(\d)?$/.exec(location.hash);
  if(m&&initial){history.replaceState(null,'',location.pathname+location.search);UI.render();return openBirthdayEditor((+m[1]||1)-1,false)}
  if(sp&&!VIEW)shownFor=bdKey(sp);
  if(sp&&shownFor!==bdKey(sp)&&!bdBusy()){shownFor=bdKey(sp);UI.render();showBirthday(sp)}
  else if(initial||changed)UI.render();
}
let bdFx=null,bdTimers=[],bdRaf=0;
const later=(fn,ms)=>{const t=setTimeout(fn,ms);bdTimers.push(t);return t};
let bdFrom='';
function closeBirthday(silent){
  bdTimers.forEach(clearTimeout);bdTimers=[];cancelAnimationFrame(bdRaf);bdRaf=0;if(bdFx){bdFx.stop();bdFx=null}
  if(!silent){const el=$('#bday');if(el.hidden)return;bdHold=null;document.documentElement.removeAttribute('data-bday');UI.render();stageOut(el,()=>bdFrom==='chip'&&S.view==='tl'?document.querySelector('#tlTop .bd-line'):null);if(window.bdBack){const f=window.bdBack;window.bdBack=null;setTimeout(f,300)}}
}
/* 很轻的金色微光：慢慢往上飘；许愿、结尾时散开一小簇 */
function makeDust(cv){
  const c=cv.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1);let W=0,H=0,ps=[],run=true,raf=0;
  const size=()=>{W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0)};
  size();window.addEventListener('resize',size);
  const mk=(x,y,vx,vy,r,life,g)=>({x,y,vx,vy,r,life,t:0,g:g||0});
  const amb=()=>mk(Math.random()*W,H+10,(Math.random()-.5)*.2,-(.15+Math.random()*.3),.8+Math.random()*2,500+Math.random()*400);
  for(let i=0;i<22;i++){const p=amb();p.y=Math.random()*H;p.t=Math.random()*p.life*.5;ps.push(p)}
  (function frame(){
    if(!run)return;c.clearRect(0,0,W,H);
    if(ps.length<60&&Math.random()<.06)ps.push(amb());
    for(const p of ps){p.t++;p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;if(p.drag)p.vx*=p.drag;
      const k=p.t/p.life,a=p.burst?1-k:Math.sin(Math.PI*Math.min(1,k))*.5;if(a<=0)continue;
      const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4);g.addColorStop(0,'rgba(226,170,96,'+a+')');g.addColorStop(1,'rgba(226,170,96,0)');
      c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,p.r*4,0,6.283);c.fill()}
    ps=ps.filter(p=>p.t<p.life&&p.y>-20);raf=requestAnimationFrame(frame)})();
  return{W:()=>W,H:()=>H,
    burst(x,y,n){for(let i=0;i<(n||50);i++){const a=Math.random()*6.283,s=.5+Math.random()*2.2,p=mk(x,y,Math.cos(a)*s,Math.sin(a)*s-.5,.8+Math.random()*1.6,70+Math.random()*60,.014);p.burst=1;p.drag=.985;ps.push(p)}},
    stop(){run=false;cancelAnimationFrame(raf);window.removeEventListener('resize',size)}};
}
const CANDLE_SVG='<svg viewBox="0 0 220 260" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="bdg"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient></defs>'
 +'<defs><linearGradient id="icing"><stop stop-color="#f0a5ad"/><stop offset=".33" stop-color="#fff1de"/><stop offset=".74" stop-color="#ffdad4"/><stop offset="1" stop-color="#e9899d"/></linearGradient><radialGradient id="jam" cx=".32" cy=".22" r=".8"><stop stop-color="#ff9a80"/><stop offset=".6" stop-color="#ed4057"/><stop offset="1" stop-color="#b92249"/></radialGradient><g id="berry"><image href="img/nd-idle.png" x="-15" y="-21" width="30" height="30" preserveAspectRatio="xMidYMid meet"/></g><g id="cream"><path d="M-12 0Q-14-5-7-9Q-3-12 0-18Q1-14 9-10C19 0 9 6 0 5Q-10 6-12 0" fill="#fff7e6" stroke="#f6d4c4"/><path d="M-3 4Q-10-1 0-14Q-5-2-3 4M5 4Q12-5 0-15Q6-4 5 4" fill="#f1c7bd"/></g></defs><ellipse cx="110" cy="232" rx="99" ry="19" fill="#b61e4b" opacity=".13"/><ellipse cx="110" cy="225" rx="102" ry="21" fill="#d19b87"/><ellipse cx="110" cy="223" rx="102" ry="21" fill="#fff5df" stroke="#edbd7a"/><path d="M27 160H193V216C193 244 27 244 27 216Z" fill="url(#icing)"/><path d="M27 197C27 225 193 225 193 197V205C193 233 27 233 27 205Z" fill="#e86680"/><use href="#cream" transform="translate(31 220) scale(.58)"/><use href="#cream" transform="translate(42.25 223.1152930753884) scale(.58)"/><use href="#cream" transform="translate(53.5 226.0743723476458) scale(.58)"/><use href="#cream" transform="translate(64.75 228.72885722602226) scale(.58)"/><use href="#cream" transform="translate(76 230.94564075455241) scale(.58)"/><use href="#cream" transform="translate(87.25 232.61356415063386) scale(.58)"/><use href="#cream" transform="translate(98.5 233.64899077054554) scale(.58)"/><use href="#cream" transform="translate(109.75 234) scale(.58)"/><use href="#cream" transform="translate(121 233.64899077054554) scale(.58)"/><use href="#cream" transform="translate(132.25 232.61356415063386) scale(.58)"/><use href="#cream" transform="translate(143.5 230.94564075455241) scale(.58)"/><use href="#cream" transform="translate(154.75 228.72885722602228) scale(.58)"/><use href="#cream" transform="translate(166 226.0743723476458) scale(.58)"/><use href="#cream" transform="translate(177.25 223.1152930753884) scale(.58)"/><use href="#cream" transform="translate(188.5 220) scale(.58)"/><path d="M26 160Q110 181 194 160V183Q187 196 182 181Q176 175 173 192Q165 207 159 189Q151 180 144 193Q135 208 127 190Q121 184 116 195Q109 216 100 195Q92 183 84 194Q79 205 69 192Q61 179 56 192Q47 206 42 185Q37 179 34 185Q26 190 26 177Z" fill="#fff9ea"/><ellipse cx="110" cy="160" rx="84" ry="22" fill="#fff9ea"/><ellipse cx="110" cy="159" rx="70" ry="15" fill="#ffd6d1"/><use href="#cream" transform="translate(38 156) scale(.83)"/><use href="#berry" transform="translate(56 150.64243194688873) scale(.83)"/><use href="#cream" transform="translate(74 146.10050506338834) scale(.83)"/><use href="#berry" transform="translate(92 143.06568654484198) scale(.83)"/><use href="#cream" transform="translate(110 142) scale(.83)"/><use href="#berry" transform="translate(128 143.06568654484198) scale(.83)"/><use href="#cream" transform="translate(146 146.10050506338834) scale(.83)"/><use href="#berry" transform="translate(164 150.64243194688873) scale(.83)"/><use href="#cream" transform="translate(182 156) scale(.83)"/><use href="#berry" transform="translate(34 164) rotate(-16)"/><use href="#cream" transform="translate(53 169.74025148547634) rotate(-12)"/><use href="#berry" transform="translate(72 174.6066017177982) rotate(-8)"/><use href="#cream" transform="translate(91 177.8581929876693) rotate(-4)"/><use href="#cream" transform="translate(129 177.8581929876693) rotate(4)"/><use href="#berry" transform="translate(148 174.6066017177982) rotate(8)"/><use href="#cream" transform="translate(167 169.74025148547634) rotate(12)"/><use href="#berry" transform="translate(186 164) rotate(16)"/><path fill="#ffcd60" transform="translate(23 111)" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8"/><path fill="#ffcd60" transform="translate(48 75)" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8"/><path fill="#ffcd60" transform="translate(70 102)" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8"/><path fill="#ffcd60" transform="translate(153 90)" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8"/><path fill="#ffcd60" transform="translate(176 53)" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8"/><path fill="#ffcd60" transform="translate(196 118)" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8"/>'
 +'<rect x="102" y="108" width="16" height="56" rx="4" fill="#e7b3bf"/><path d="M102 122l16-7M102 137l16-7M102 152l16-7" stroke="#fff" stroke-width="3" opacity=".7"/>'
 +'<path d="M110 108v-9" stroke="#7a5a52" stroke-width="2.2" stroke-linecap="round"/>'
 +'<use href="#berry" transform="translate(110 179) rotate(0)"/>'
 +'<g id="bdsm" class="smoke" opacity="0"><path d="M110 96c-7-12 7-22 0-34c-6-10 4-16 2-26" fill="none" stroke="#b9a29a" stroke-width="2" stroke-linecap="round"/></g>'
 +'<g id="bdfl"><circle id="bdgl" cx="110" cy="80" r="46" fill="url(#bdg)"/><g class="flk"><path d="M110 58c11 15 13 27 0 40c-13-13-11-25 0-40z" fill="#ffb347"/><path d="M110 74c5 8 6 14 0 20c-6-6-5-12 0-20z" fill="#fff3c8"/></g></g></svg>';

/* 礼盒里放哪封信：先看编辑页里选的；没选就自动找——正好那天打开的 > 标题写着生日的 > 前后一周内最近的。
   自动找的只算生日当天已经能打开的，所以预览里看到的和当天看到的一样 */
function birthdayLetter(sp){
  if(sp.letterId==='none')return null;
  const pick=sp.letterId&&S.letters.find(l=>l.id===sp.letterId);if(pick)return pick;
  const c=S.letters.filter(l=>Number(l.from)===1-Number(sp.who)&&(!l.openOn||l.openOn<=sp.occ)),gap=l=>l.openOn?dayNum(sp.occ)-dayNum(l.openOn):999;
  const near=a=>a.sort((x,y)=>gap(x)-gap(y)||(y.created||0)-(x.created||0))[0];
  return c.find(l=>l.openOn===sp.occ)||near(c.filter(l=>/生日|birthday|\d\s*岁/i.test(l.title||'')&&(gap(l)<=90||!l.openOn&&(l.created||0)>Date.parse(sp.occ)-90*864e5)))||near(c.filter(l=>gap(l)<=7))||null;
}
function showBirthday(sp,now){
  closeBirthday(true);
  const el=$('#bday'),tf=tapFrom();bdFrom=tf&&tf.matches('.cd-i,.bd-line')?'chip':'';el.className='';el.replaceChildren();if(now){el._k=(el._k||0)+1;stopAnim(el);el.style.pointerEvents='';el.hidden=false}else stageIn(el);
  const age=sp.age||0,who=sp.demo?"亲爱的":nameOf(sp.who),occ=sp.occ;
  const cv=h('canvas',{class:'fx'}),wrap=h('div',{class:'wrap'}),seg=h('div',{class:'bd-seg'},[0,1,2,3].map(()=>h('i'))),sc=h('div',{class:'sc'},wrap);
  const fx=bdFx=makeDust(cv);let onTap=null;
  el.append(h('div',{class:'bd-bg'}),cv,seg,sc,h('button',{class:'bdclose',onclick:()=>closeBirthday()},sp.preview?'关闭预览':'结束庆祝'));
  sc.onclick=e=>{if(e.target.closest('a,button'))return;if(onTap)onTap()};
  const mark=n=>[...seg.children].forEach((s,i)=>s.className=i<n?'on':i===n?'cur':'');
  let first=true,stageName='';
  const setStage=(name,idx,...kids)=>{
    stageName=name;onTap=null;cancelAnimationFrame(bdRaf);
    const swap=()=>{wrap.className='wrap st-'+name;wrap.replaceChildren(...kids.flat().filter(Boolean));[...wrap.children].forEach((c,i)=>c.style.setProperty('--si',i));mark(idx);sc.scrollTop=0};
    if(first||!wrap.childNodes.length){first=false;swap();return}
    wrap.classList.add('leave');later(swap,320);
  };

  /* 1 开场：日期、岁数悄悄加一 */
  function opening(){
    el.classList.remove('lit');
    const d=occ.split('-'),num=age>0?h('div',{class:'bd-num'},String(age-1)):null;
    setStage('open',0,h('div',{class:'bd-eyebrow'},(+d[1])+' 月 '+(+d[2])+' 日'),num,h('div',{class:'bd-h'},sp.greeting||who+' 生日快乐呀'),h('div',{class:'bd-sub'},sp.intro||'这一页是给你的'),h('div',{class:'bd-tip'},'轻点继续'));
    if(num){later(()=>{num.textContent=age;num.classList.add('tick')},1000);num.onclick=e=>{const r=num.getBoundingClientRect();buddyBurst(r.left+r.width/2,r.top+r.height*.5,3)}}
    later(()=>{onTap=wish},1500);
  }
  /* 2 许愿：按住蜡烛一会儿，火苗慢慢熄掉 */
  function wish(){
    const box=h('div',{class:'bd-candle'}),hint=h('div',{class:'bd-hint'},sp.wishPrompt||'按住蜡烛 许个愿');
    box.innerHTML=CANDLE_SVG;
    setStage('wish',1,h('div',{class:'bd-eyebrow'},'许愿'),box,hint);
    later(()=>{
      const fl=box.querySelector('#bdfl'),gl=box.querySelector('#bdgl'),sm=box.querySelector('#bdsm');
      let down=false,p=0,done=false,last=performance.now();
      const draw=()=>{const s=1-p*.9;fl.setAttribute('transform','translate(110 100) rotate('+(p*10)+') scale('+s+') translate(-110 -100)');fl.setAttribute('opacity',1-p*.5);gl.setAttribute('r',46-p*30)};
      const on=e=>{if(done)return;e.preventDefault();down=true;hint.textContent='闭上眼睛 许愿'};
      const off=()=>{down=false;if(!done&&p<1)hint.textContent=p>.05?'再多一会儿':sp.wishPrompt||'按住蜡烛 许个愿'};
      ['pointerdown'].forEach(t=>box.addEventListener(t,on));['pointerup','pointercancel','pointerleave'].forEach(t=>box.addEventListener(t,off));
      box.addEventListener('contextmenu',e=>e.preventDefault());
      const loop=t=>{
        const dt=Math.min(250,t-last);last=t;
        if(!done){p=down?Math.min(1,p+dt/2400):Math.max(0,p-dt/1200);draw();
          if(p>=1){done=true;fl.setAttribute('opacity',0);sm.setAttribute('opacity',1);sm.classList.add('go');el.classList.add('lit');
            const r=box.getBoundingClientRect();fx.burst(r.left+r.width/2,r.top+r.height*.32,70);
            hint.textContent=sp.wished||'愿望收到啦';{const an=ndImg('angel',74,'angel');box.append(an)}later(()=>{onTap=unbox},1200);later(()=>{if(stageName==='wish')unbox()},4200)}}
        bdRaf=requestAnimationFrame(loop)};
      bdRaf=requestAnimationFrame(loop);
    },900);
  }
function unbox(read=false,end=false){
    if(stageName==='presents')return;
    const tag=(cls,...kids)=>h('div',{class:'bx-'+cls},...kids);
    const action=(cls,name,fn,...kids)=>h('button',{class:'bx-'+cls,'aria-label':name,onclick:fn},...kids);
    const heading=h('div',{class:'bd-h'},sp.boxTitle||'有礼物哦');
    const hint=tag('hint','点一下蝴蝶结');
    const letter=birthdayLetter(sp);
    const note=sp.birthdayNote?.trim()||age+' 岁生日快乐呀！今年也要开开心心的';
    const detail=tag('detail');detail.hidden=true;
    const scene=tag('scene');
    const burst=()=>{const r=scene.getBoundingClientRect();fx.burst(r.left+r.width/2,r.top+r.height*.58,75)};
    const mail=action('mail','拆开信封',()=>{
      mail.classList.add('read');detail.hidden=false;
      const l=letter;
      const paper=tag('paper',tag('date','♥   '+fmtDate(occ)));
      if(sp.birthdayNote?.trim()||!l)paper.append(tag('bodytext',note));
      if(l){
        if(l.title)paper.append(h('strong',{},l.title));
        if(l.text?.trim()!==sp.birthdayNote?.trim())paper.append(tag('bodytext',l.text||''));
        if(l.photo)paper.append(printPhoto(l.photo));
        if(l.ink?.startsWith('data:image/png;base64,'))paper.append(h('img',{src:l.ink,alt:'手写签名',style:'width:65%;display:block;margin-left:auto'}));
        if(l.sign)paper.append(tag('signature',l.sign))
      }
      mail.classList.remove('read');detail.hidden=true;
      setStage('letter',3,paper,action('next','翻到下一页',finale,'其实还有个礼物！'),
        action('fold','收起信纸',()=>{setStage('presents',3,h('div',{class:'bd-eyebrow'},'HAPPY BIRTHDAY'),heading,scene,hint,message,detail,extras,next,again);later(()=>{if(mail.classList.contains('nudge'))advance()},250)},'收起信纸 · 回到礼盒'))
    },tag('env',tag('seal','♥')));
    function printPhoto(id){
      const img=h('img',{class:'bx-print',alt:'我们的照片'});
      fetchPhoto('th',id).catch(()=>null).then(u=>u||fetchPhoto('ph',id)).then(u=>{if(u)img.src=u;else img.hidden=true}).catch(()=>img.hidden=true);
      return img
    }
    const roll=allPhotos().filter(p=>!p.day||p.day<=occ);
    const pages=S.mem.concat(S.dates).filter(x=>x.date<=occ&&(x.title||x.text||x.place));
    let bag=[],last;
    function snap(){
      const pool=roll.length?roll:pages;
      if(!bag.length){
        bag=pool.slice();
        for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
        if(bag.length>1&&bag[0]===last)bag.push(bag.shift())
      }
      const x=last=bag.shift();
      detail.hidden=false;mail.classList.remove('read');
      detail.replaceChildren(tag('polaroid',roll.length?printPhoto(x.id):tag('quote',x?.text||'这张留给今天的合照'),tag('stamp',fmtDate(x?.day||x?.date||occ))),
        pool.length>1?action('fold','再洗一张',snap,'再洗一张 ↻'):action('fold','收好照片',()=>detail.hidden=true,'收好照片'));
      detail.scrollIntoView({block:'nearest',behavior:'smooth'})
    }
    function finale(){
      if(stageName==='encore')return;
      if(scene.isConnected)burst();
      const story=S.story?.chapters?.length;
      function leave(fn){window.bdBack=null;closeBirthday();fn()}
      function tab(key){leave(()=>{app.tab.show('#tab-'+key);S.view=key;UI.render()})}
      const days=S.cfg.since?dayNum(occ)-dayNum(S.cfg.since)+1:0;
      const ticket=action('ticket','翻开我们的回忆录',()=>story?leave(()=>openStory(0)):tab('tl'),
        tag('serial','ADMIT TWO   ✦   '+fmtDate(occ)),
        tag('book',sp.bookTitle||'我们的回忆录'),tag('pair',nameOf(0)+'  ♥  '+nameOf(1)),
        tag('stub',story?'从头翻起  →':'去时间线看看  →'));
      setStage('encore',3,h('div',{class:'bd-eyebrow'},'ONE MORE THING'),h('div',{class:'bd-h'},sp.finalTitle||'怎么还有个礼物！是什么呢'),
        sp.finalText?tag('message',sp.finalText):tag('message',days>0?'我们在一起第 '+days+' 天啦':'从第一次见面到今天','\n我把我们的日子都放进这里了'),
        ticket,tag('paths',action('path','打开相册',()=>tab('album'),'翻相册 · '+roll.length+' 张'),action('path','年度回忆',()=>leave(()=>Nest.open('year')),'这一年'),(!VIEW||Nest.wishes())&&action('path','一起许愿',()=>leave(()=>Nest.open('wish')),'下一岁想一起做的事 ↗')),
        action('fold','回去读信',()=>{unbox(true)},'回去读信'))
    }
    const screen=tag('screen',h('small',{},'● REC'),tag('digits',age+'!'));
    const camera=action('cam','按下 Action 5 Pro 快门',()=>{
      burst();const flash=tag('flash');el.append(flash);later(()=>flash.remove(),550);
      screen.classList.add('record');screen.lastChild.textContent='♥';
      interacted=true;snap();hint.textContent='咔嚓！';if(camera.classList.contains('nudge'))later(()=>advance(),900);later(()=>{screen.classList.remove('record');screen.lastChild.textContent=age+'!'},1700)
    },tag('body',tag('shutter'),screen,tag('brand','ACTION ',h('b',{},'5'), ' PRO'),tag('lens',tag('glass'))));
    const extras=tag('extras'),toys=[mail,camera];let interacted=false,advance=()=>{};
    for(const card of sp.cards||[]){
      if(!card.title&&!card.text)continue;
      const d=h('details',{class:'bx-extra'},h('summary',{},'✦  '+(card.title||'一张小纸条')),tag('paper',card.text||''));
      d.ontoggle=()=>{if(d.open)burst()};extras.append(d)
    }
    if(!sp.demo&&Number(sp.who)===1){
      const art=html=>{
        const e=tag('portrait');
        e.innerHTML='<svg viewBox="0 0 120 146" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">'+html+'</svg>';
        return e
      };
      const mouse=drum=>art(`
        <ellipse cx="61" cy="137" rx="37" ry="5" fill="#93534a21"/>
        <g stroke="#845647" stroke-width="1.6">
        <path d="M69 110Q109 146 111 102" fill="none" stroke="#d8a082" stroke-width="4"/>
        <path d="M45 112v18m29-18v18" stroke="#302936" stroke-width="12"/>
        <ellipse cx="43" cy="132" rx="8" ry="5" fill="#fff0d4"/><ellipse cx="76" cy="132" rx="8" ry="5" fill="#fff0d4"/>
        <path d="M37 74Q15 87 24 108L31 104L30 120Q58 126 90 120L89 104L98 108Q106 87 83 74Z" fill="${drum?'#c72939':'#242335'}"/>
        ${drum?`<path d="M40 81L79 112M80 81L44 112" stroke="#f6bd65" stroke-width="4"/>
        <path d="M49 90H71M49 97H71" stroke="#ffda72" stroke-width="3"/>
        <path d="M40 110v19q20 9 40 0v-19" fill="#cd3444" stroke="#e39e36" stroke-width="4"/>
        <ellipse cx="60" cy="110" rx="20" ry="6" fill="#fff2d8" stroke="#efb94e" stroke-width="3"/>
        <path d="M28 109L15 79M92 109L81 94" stroke="#a76b33" stroke-width="4"/><circle cx="15" cy="79" r="4" fill="#ffdb79"/>`:
        `<path fill="white" d="M38 76L60 112L82 76Z"/><path d="M54 83H66L63 89L66 101L60 110L54 101L57 89Z" fill="#e63748"/>
        <path d="M37 82L44 91L39 96L60 113L81 96L76 91L83 82" fill="none" stroke="#666073" stroke-width="2"/><circle cx="60" cy="117" r="2" fill="#dac9b1"/>`}
        <g fill="#fff1d8"><ellipse cx="28" cy="106" rx="6" ry="5"/><ellipse cx="92" cy="106" rx="6" ry="5"/>
        <circle cx="24" cy="43" r="20"/><circle cx="96" cy="43" r="20"/>
        <g fill="#efbfae" stroke="none"><circle cx="24" cy="43" r="13"/><circle cx="96" cy="43" r="13"/></g>
        <path d="M25 57C24 16 96 16 95 57C95 92 25 92 25 57Z"/></g>
        <g fill="#392932" stroke="none"><circle cx="44" cy="54" r="3.6"/><circle cx="76" cy="54" r="3.6"/><ellipse cx="60" cy="62" rx="5" ry="3.7"/></g>
        <path d="M60 64V68M54 68Q57 72 60 68Q63 72 66 68" fill="none"/>
        <path d="M34 62h6M80 62h6" stroke="#f4aba0" stroke-width="4"/>
        ${drum?`<g transform="rotate(-8 60 29)"><rect x="39" y="4" width="42" height="30" rx="9" fill="#558554"/><path d="M39 22H81V33H39Z" fill="#edb94c"/><ellipse cx="60" cy="34" rx="23" ry="4" fill="#352933"/><circle cx="60" cy="14" r="5" fill="#ffd76a"/></g>`:''}</g>`);
      const girl=fire=>h('img',{class:'parade-chibi',alt:'',src:fire?'talulah-t.png':'mashiro-t.png'});
      const row=[],cast=[],keys=tag('keys');scene.classList.add('all');
      const msg=hint;hint.setAttribute('aria-live','polite');
      function friend(parent,name,icon,line){
        const b=action('pal',name,()=>{interacted=true;msg.textContent=name+' · '+line;const r=b.getBoundingClientRect();fx.burst(r.left+r.width/2,r.top+r.height*.45,18)},icon);
        parent.push(b)
      }
      friend(row,'小鼓手',mouse(true),'咚咚咚！十九岁生日会开始啦！'.replace('十九',String(age)));
      friend(row,'小绅士',mouse(false),'为了见你 我领带都打好了！生日快乐呀');
      const typed=hint;
      let count=0;
      const phrase=Array.from('生日快乐♥');
      ['H','A','P','P','Y'].forEach((k,i)=>{
        const b=action('key','真白键帽 '+(i+1),()=>{
          interacted=true;if(count===5){count=0;for(const el of keys.children)el.classList.remove('pressed')}
          if(b.classList.contains('pressed'))return;
          b.classList.add('pressed');typed.textContent=phrase.slice(0,++count).join('  ');
          if(count===5){burst();msg.textContent='五个都亮啦！'+who+' 生日快乐 ♥';later(()=>{if(keys.classList.contains('nudge')||pals[0].classList.contains('nudge'))advance()},1200)}
        },k);keys.append(b)
      });
      friend(cast,'仓田真白',girl(false),'今天第一首歌 唱给你听 ♪');
      friend(cast,'奶蛋',ndImg('heart',78),'奶蛋偷偷在盒子底下藏了张票 记得拆哦！');
      friend(cast,'塔露拉',girl(true),'蜡烛交给我 你负责许愿就好');
      const pals=[row[0],cast[0],cast[1],cast[2],row[1]];
      /* 错落摆放：每个小伙伴一个位置、大小和倾斜，乱中有序（单位 cqw，舞台宽 100） */
      const lay=[[1,30,21,-7],[21,38,17,5],[40,31,25,3],[38,4,24,3],[73,37,19,6]];
      pals.forEach((b,i)=>{const [x,y,w,t]=lay[i];b.style.setProperty('--px',x+'cqw');b.style.setProperty('--py',y+'cqw');b.style.setProperty('--pw',w+'cqw');b.style.setProperty('--turn',t+'deg')});
      toys.push(...pals,keys)
    }

    extras.hidden=true;

    const box=action('box','打开生日礼盒',()=>{
      if(box.disabled)return;
      box.disabled=true;scene.classList.add('open');burst();mark(3);
      heading.textContent=sp.greeting||who+'，生日快乐！';hint.textContent='';
      /* 一步步来：先信，再相机，再小伙伴和键帽，最后是盒底的双人票 */
      const many=toys.length>2,gap=many?255:550;
      const steps=[],prompts=[];
      if(many){steps.push(toys.slice(2));prompts.push('点点小伙伴 把五个键帽都按亮')}
      steps.push([camera]);prompts.push('摁一下相机试试');
      steps.push([mail]);prompts.push('最后 拆开信');
      const popIn=items=>items.forEach((item,i)=>later(()=>{
        item.hidden=false;
        if(many){
          const b=scene.getBoundingClientRect(),a=item.getBoundingClientRect();
          item.style.setProperty('--x0',(b.left+b.width/2-a.left-a.width/2)+'px');
          item.style.setProperty('--y0',(b.top+b.width*.925-a.top-a.height/2)+'px');
          if(scene.isConnected)fx.burst(b.left+b.width/2,b.top+b.width*.925,14);
          later(()=>{item.classList.remove('pop');item.classList.add('settled')},720)
        }else burst();
        item.classList.add('pop')
      },i*gap));
      const nudge=(items,on)=>items.forEach(x=>x.classList.toggle('nudge',on));
      let stepNo=-1;
      const finish=()=>{
        hint.textContent='';extras.hidden=next.hidden=again.hidden=false;if(sp.gift)message.hidden=false;
        nudge([next],true);later(()=>next.scrollIntoView({block:'nearest',behavior:'smooth'}),300)
      };
      advance=()=>{
        if(stepNo>=0)nudge(steps[stepNo],false);
        stepNo++;
        if(stepNo>=steps.length){finish();return}
        const items=steps[stepNo];
        hint.textContent=prompts[stepNo];
        later(()=>{popIn(items);later(()=>nudge(items,true),items.length*gap+500)},stepNo?150:340);
        if(many&&stepNo===0){const me=stepNo;later(()=>{if(stepNo===me)advance()},45000)}
      };
      advance()
    },tag('back'),tag('front',tag('tag','For '+who)),tag('lid',tag('loop'),tag('knot')));
    const next=action('next','打开隐藏礼物',finale,'盒子底下还有一张票  ✦  拆开');next.hidden=true;
    const again=action('fold','重新拆礼盒',()=>showBirthday({...sp,jump:'play',preview:sp.preview,reopen:true}),'重新拆礼盒');
    const message=tag('message',sp.gift||'');again.hidden=message.hidden=true;
    toys.forEach(item=>item.hidden=true);scene.append(box,...toys);
    if(end)return finale();
    setStage('presents',2,h('div',{class:'bd-eyebrow'},'HAPPY BIRTHDAY'),heading,scene,hint,message,detail,extras,next,again);if(read)later(()=>{box.onclick();mail.onclick()},380)
  }
  if(sp.preview&&sp.jump==="cake")wish();else if(sp.preview&&sp.jump==="end")unbox(false,true);else if(sp.reopen||(sp.preview&&sp.jump==='play'))unbox();else opening();
}

