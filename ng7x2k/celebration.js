/* ============ birthday mode ============ */
function prep(s,preview){
  const d=new Date(),yr=d.getFullYear(),tmd=pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const oy=preview&&s.md<tmd?yr+1:yr;
  return Object.assign({},s,{age:oy-(+s.year||oy),occ:oy+'-'+s.md,preview:!!preview});
}
function specialToday(){const d=new Date(),md=pad(d.getMonth()+1)+'-'+pad(d.getDate());const s=(S.cfg.specials||[]).find(x=>x.md===md);return s?prep(s,false):null}
const specialTitle=s=>nameOf(s.who)+' 的 '+s.age+' 岁生日快乐';
let shownFor='';
function checkSpecial(initial){
  const sp=specialToday();const changed=(sp?sp.occ:'')!==(S.bday?S.bday.occ:'');S.bday=sp;
  const m=/^#birthday(\d)?$/.exec(location.hash);
  if(m&&initial){const s=(S.cfg.specials||[])[(+m[1]||1)-1];history.replaceState(null,'',location.pathname);if(!s){UI.render();return openBirthdayEditor(0,false)}if(s){UI.render();return showBirthday(prep(s,true))}}
  if(sp&&shownFor!==sp.occ){shownFor=sp.occ;UI.render();showBirthday(sp)}
  else if(initial||changed)UI.render();
}
const DEFAULT_NOTES=['谢谢你出生，让我遇见了你','愿你今年的每个清晨都有好心情','和你在一起的每一天，都值得被记下来','愿你想做的事，都有勇气去做','你笑起来的时候，世界会变好一点','这一年，有你在，真好','愿你被温柔对待，也永远保持温柔','今天什么都不用做，开心就好','愿所有的好运，都来找你','我们还有很多很多地方要一起去','愿你的梦想，一件一件都实现','遇见你，是我这一年最好的事','愿你永远有被偏爱的底气','不管多远，我都想和你一起去看极光','愿你的 {age} 岁，闪闪发光','你值得世界上最甜的蛋糕','今天的月亮和星星，都为你亮着','谢谢你一直在我身边','愿我们都慢慢变好，也一直在一起','再许一个愿吧，我陪你一起实现','你是我最喜欢的人','每天都想和你分享新鲜事','愿你的 {age} 岁，每天都有小惊喜','和你在一起，连平常的日子都在发光'];
function buildItems(age,short=false){
  const photos=allPhotos().map(p=>({type:'photo',id:p.id,date:p.day,title:p.cap}));
  photos.sort(()=>Math.random()-.5);
  const notes=((S.cfg.notes&&S.cfg.notes.length)?S.cfg.notes:DEFAULT_NOTES).slice().sort(()=>Math.random()-.5);
  const out=[];let pi=0,ni=0;
  for(let i=0;i<(short?Math.min(6,age):age);i++){
    if(pi<photos.length&&i%2===0)out.push(photos[pi++]);
    else out.push({type:'note',text:notes[ni++%notes.length].replace('{age}',age)});
  }
  return out.sort(()=>Math.random()-.5);
}

/* ===== 生日：安静、温柔的一页。开场 → 许愿 → 一岁一张的小卡片 → 结尾 ===== */
let bdFx=null,bdTimers=[],bdRaf=0;
const later=(fn,ms)=>{const t=setTimeout(fn,ms);bdTimers.push(t);return t};
function closeBirthday(silent){
  bdTimers.forEach(clearTimeout);bdTimers=[];cancelAnimationFrame(bdRaf);bdRaf=0;if(bdFx){bdFx.stop();bdFx=null}
  if(!silent){const el=$('#bday');el.hidden=true;el.replaceChildren();UI.render();if(window.bdBack){const f=window.bdBack;window.bdBack=null;setTimeout(f,300)}}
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
 +'<ellipse cx="110" cy="238" rx="98" ry="9" fill="#cfae9f" opacity=".45"/>'
 +'<rect x="30" y="160" width="160" height="74" rx="14" fill="#f2cfc2"/>'
 +'<path d="M30 180q20 16 40 0t40 0t40 0t40 0v-8a14 14 0 0 0-14-12H44a14 14 0 0 0-14 12z" fill="#fff8f3"/>'
 +'<rect x="102" y="108" width="16" height="56" rx="4" fill="#e7b3bf"/><path d="M102 122l16-7M102 137l16-7M102 152l16-7" stroke="#fff" stroke-width="3" opacity=".7"/>'
 +'<path d="M110 108v-9" stroke="#7a5a52" stroke-width="2.2" stroke-linecap="round"/>'
 +'<g id="bdsm" class="smoke" opacity="0"><path d="M110 96c-7-12 7-22 0-34c-6-10 4-16 2-26" fill="none" stroke="#b9a29a" stroke-width="2" stroke-linecap="round"/></g>'
 +'<g id="bdfl"><circle id="bdgl" cx="110" cy="80" r="46" fill="url(#bdg)"/><g class="flk"><path d="M110 58c11 15 13 27 0 40c-13-13-11-25 0-40z" fill="#ffb347"/><path d="M110 74c5 8 6 14 0 20c-6-6-5-12 0-20z" fill="#fff3c8"/></g></g></svg>';

function showBirthday(sp){
  closeBirthday(true);
  const el=$('#bday');el.hidden=false;el.className='';el.replaceChildren();
  const age=sp.age||0,who=sp.demo?"亲爱的":nameOf(sp.who),occ=sp.occ;
  const cv=h('canvas',{class:'fx'}),wrap=h('div',{class:'wrap'}),seg=h('div',{class:'bd-seg'},[0,1,2,3].map(()=>h('i'))),sc=h('div',{class:'sc'},wrap);
  const fx=bdFx=makeDust(cv);let onTap=null;
  el.append(h('div',{class:'bd-bg'}),cv,seg,sc,h('button',{class:'bdclose',onclick:()=>closeBirthday()},sp.preview?'关闭预览':'进入相册'));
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
    setStage('open',0,h('div',{class:'bd-eyebrow'},(+d[1])+' 月 '+(+d[2])+' 日'),num,h('div',{class:'bd-h'},who+'，生日快乐'),h('div',{class:'bd-sub'},sp.intro||'这一页，是为你留的。'),h('div',{class:'bd-tip'},'轻点继续'));
    if(num){later(()=>{num.textContent=age;num.classList.add('tick')},1000);num.onclick=e=>{const r=num.getBoundingClientRect();buddyBurst(r.left+r.width/2,r.top+r.height*.5,3)}}
    later(()=>{onTap=wish},1500);
  }
  /* 2 许愿：按住蜡烛一会儿，火苗慢慢熄掉 */
  function wish(){
    const box=h('div',{class:'bd-candle'}),hint=h('div',{class:'bd-hint'},'按住蜡烛，许一个愿');
    box.innerHTML=CANDLE_SVG;
    setStage('wish',1,h('div',{class:'bd-eyebrow'},'许愿'),box,hint);
    later(()=>{
      const fl=box.querySelector('#bdfl'),gl=box.querySelector('#bdgl'),sm=box.querySelector('#bdsm');
      let down=false,p=0,done=false,last=performance.now();
      const draw=()=>{const s=1-p*.9;fl.setAttribute('transform','translate(110 100) rotate('+(p*10)+') scale('+s+') translate(-110 -100)');fl.setAttribute('opacity',1-p*.5);gl.setAttribute('r',46-p*30)};
      const on=e=>{if(done)return;e.preventDefault();down=true;hint.textContent='闭上眼睛，许一个愿'};
      const off=()=>{down=false;if(!done&&p<1)hint.textContent=p>.05?'再多一会儿':'按住蜡烛，许一个愿'};
      ['pointerdown'].forEach(t=>box.addEventListener(t,on));['pointerup','pointercancel','pointerleave'].forEach(t=>box.addEventListener(t,off));
      box.addEventListener('contextmenu',e=>e.preventDefault());
      const loop=t=>{
        const dt=Math.min(64,t-last);last=t;
        if(!done){p=down?Math.min(1,p+dt/2400):Math.max(0,p-dt/1200);draw();
          if(p>=1){done=true;fl.setAttribute('opacity',0);sm.setAttribute('opacity',1);sm.classList.add('go');el.classList.add('lit');
            const r=box.getBoundingClientRect();fx.burst(r.left+r.width/2,r.top+r.height*.32,70);
            hint.textContent='愿望收到了。';{const an=ndImg('angel',74,'angel');box.append(an)}later(()=>{onTap=memories},1200);later(()=>{if(stageName==='wish')memories()},4200)}}
        bdRaf=requestAnimationFrame(loop)};
      bdRaf=requestAnimationFrame(loop);
    },900);
  }
  /* 3 一岁一张：照片和小纸条，一张一张翻 */
  function memories(){
    if(stageName==='mem')return;cancelAnimationFrame(bdRaf);const items=buildItems(age,sp.short);
    if(!items.length)return finale();
    let i=0;const deck=h('div',{class:'bd-deck'}),cnt=h('div',{class:'bd-cnt'}),pad=n=>String(n).padStart(2,'0');
    const mk=it=>{
      const c=h('div',{class:'bd-card '+(it.type==='photo'?'ph':'nt')});
      if(it.type==='photo'){const pic=h('i');c.append(pic,h('div',{class:'cap'},h('small',{},fmtDate(it.date)),it.title?h('b',{},it.title):null));
        fetchPhoto('th',it.id).then(u=>{if(u)pic.style.backgroundImage='url('+u+')'}).catch(()=>{});
        fetchPhoto('ph',it.id).then(u=>{if(u)pic.style.backgroundImage='url('+u+')'}).catch(()=>{})}
      else c.append(h('div',{class:'tx'},it.text));
      if(Math.random()<.5){const k=ND[Math.floor(Math.random()*3)],s=ndImg(k,46,'sit');s.style.setProperty('--sl',(8+Math.random()*58)+'%');s.style.setProperty('--sr',Math.round((Math.random()-.5)*16)+'deg');c.append(s)}
      return c};
    const cards=[];const place=()=>cards.forEach((c,k)=>{c.dataset.p=k;c.style.transform='';c.style.transition=''});
    const fill=()=>{while(cards.length<3&&i+cards.length<items.length){const c=mk(items[i+cards.length]);cards.push(c);deck.prepend(c)}place();cnt.textContent=pad(Math.min(i+1,items.length))+' / '+pad(items.length)};
    const next=(dx,dy)=>{
      const c=cards.shift();if(!c)return;i++;
      c.style.setProperty('--gx',(dx||(Math.random()<.5?-1:1)*140)+'px');c.style.setProperty('--gy',(dy||-30)+'px');c.style.setProperty('--gr',((dx||1)>0?1:-1)*10+'deg');c.classList.add('gone');setTimeout(()=>c.remove(),500);
      if(i>=items.length){cnt.textContent='';later(finale,650);return}
      if(i%5===0&&i<items.length){const r=deck.getBoundingClientRect();buddyBurst(r.left+r.width/2,r.top+r.height*.5,3);cnt.dataset.m=i}
      fill()};
    let sx=0,sy=0,drag=false,moved=false;
    deck.addEventListener('pointerdown',e=>{if(!cards.length)return;drag=true;moved=false;sx=e.clientX;sy=e.clientY;deck.setPointerCapture(e.pointerId)});
    deck.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>8)moved=true;const c=cards[0];if(c&&moved){c.style.transition='none';c.style.transform='translate('+dx+'px,'+dy+'px) rotate('+dx/18+'deg)'}});
    const end=e=>{if(!drag)return;drag=false;const dx=e.clientX-sx,dy=e.clientY-sy;
      if(!moved||Math.abs(dx)>70||Math.abs(dy)>90){const c=cards[0];if(c)c.style.transition='';next(moved?dx*2:0,moved?dy*2:0)}else place()};
    deck.addEventListener('pointerup',end);deck.addEventListener('pointercancel',()=>{drag=false;place()});
    setStage('mem',2,h('div',{class:'bd-eyebrow'},'这一岁的小事'),cnt,deck,h('div',{class:'bd-tip'},'轻点，或者滑开'),h('a',{class:'bd-skip',href:'#',onclick:tap(()=>finale())},'直接看结尾'));
    fill();
  }
  /* 4 结尾：一面照片墙、几个数字、最后一句话 */
  function finale(){
    if(stageName==='fin')return;
    buddyRain(el,14);fx.burst(fx.W()/2,fx.H()*.3,70);later(()=>fx.burst(fx.W()*.25,fx.H()*.4,40),500);later(()=>fx.burst(fx.W()*.75,fx.H()*.4,40),900);
    const ids=allPhotos().map(p=>p.id).sort(()=>Math.random()-.5),m=ids.length>=9?9:ids.length>=6?6:ids.length>=3?3:0;
    const grid=m?h('div',{class:'bd-grid'},ids.slice(0,m).map((id,k)=>{const t=h('i',{class:'bd-tile',style:'--k:'+k});fetchPhoto('th',id).then(u=>{if(u)t.style.backgroundImage='url('+u+')'}).catch(()=>{});return t})):null;
    const n=S.cfg.since?dayNum(occ)-dayNum(S.cfg.since)+1:null,lived=dayNum(occ)-dayNum((sp.year||(+occ.slice(0,4)-age))+'-'+sp.md);
    const yr=S.dates.filter(d=>d.date<=occ&&dayNum(occ)-dayNum(d.date)<366).length,stat=[],nums=[];
    const add=(v,l)=>{if(!(v>0))return;const b=h('b',{},'0');nums.push([b,v]);stat.push(h('div',{class:'bd-st'},b,h('span',{},l)))};
    add(n,'在一起的天数');if(!sp.demo)add(lived,'来到这个世界的天数');add(yr,'这一岁，一起出门');
    later(()=>nums.forEach(([e,v])=>countUp(e,v,2200)),1600);
    const msg=sp.gift?h('div',{class:'bd-gift'},h('small',{},'最后的惊喜'),h('span')):null;
    if(msg){
      const seal=h('button',{class:'cake-seal',onclick:e=>{e.stopPropagation();seal.remove();msg.firstChild.textContent='给你的惊喜';msg.lastChild.textContent=sp.gift;const r=msg.getBoundingClientRect();buddyBurst(r.left+r.width/2,r.top,5)}},'拆开礼物 ♡');
      msg.firstChild.replaceChildren(seal);msg.classList.add('on')
    }
    const ls=S.letters.filter(l=>l.openOn===occ);
    const act=(t,fn,pri)=>h('a',{class:'bd-act'+(pri?' pri':''),href:'#',onclick:tap(fn)},t);
    const acts=h('div',{class:'bd-acts'},
      ls.length&&act('打开给你的信',()=>{if(sp.preview){toast('预览里不会打开信，到那天才会');return}if(ls.length){closeBirthday();UI.goLetters();setTimeout(()=>readLetter(ls[0]),300)}else toast('这天还没有信。去「信」里写一封，开启日期选这一天')},true),
      S.story&&act('回看一路走来',()=>{closeBirthday();openStory()}),
      act('回忆放映',()=>{closeBirthday();openShow(slides())}),
      act('进入相册',()=>closeBirthday()),
      h('a',{class:'bd-again',href:'#',onclick:tap(()=>showBirthday({...sp,jump:null}))},'再看一遍'));
    setStage('fin',3,h('div',{class:'bd-eyebrow'},'HAPPY BIRTHDAY'),h('div',{class:'bd-h'},who+(age?' · '+age+' 岁':'')),grid,stat.length?h('div',{class:'bd-stats'},stat):null,msg,acts,mascotFoot({w:74,nd:'heart'}));
  }
  if(sp.preview&&sp.jump==="fin")finale();else opening();
}
