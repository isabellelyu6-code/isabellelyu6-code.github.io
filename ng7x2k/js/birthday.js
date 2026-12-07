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
  if(m&&initial){const s=(S.cfg.specials||[])[(+m[1]||1)-1];history.replaceState(null,'',location.pathname);if(s){UI.render();return showBirthday(prep(s,true))}}
  if(sp&&shownFor!==sp.occ){shownFor=sp.occ;UI.render();showBirthday(sp)}
  else if(initial||changed)UI.render();
}
const letters=(str,i0,plain)=>[...str].map((c,i)=>h('span',{class:plain?'wl':'l',style:'--i:'+((i0||0)+i)+(plain?'':';color:hsl('+((330+(((i0||0)+i)*19)%75)%360)+' 82% 55%)')},c===' '?' ':c));
function cakeSVG(age){
  const digits=String(age).split(''),cw=46,gap=14,tw=digits.length*cw+(digits.length-1)*gap,x0=180-tw/2;
  const cols=['#ff8fb1','#ffd166','#7fd8ff','#b8f2a0'];
  const candles=digits.map((d,i)=>{const x=x0+i*(cw+gap),cx=x+cw/2;return `<g><rect x="${x}" y="56" width="${cw}" height="94" rx="12" fill="${cols[i%4]}"/><rect x="${x}" y="56" width="${cw}" height="94" rx="12" fill="url(#st)"/><rect x="${x+5}" y="60" width="7" height="82" rx="3.5" fill="#fff" opacity=".28"/><text x="${cx}" y="126" text-anchor="middle" font-size="58" font-weight="900" font-family="Noto Serif SC,serif" fill="#fff" stroke="#0003" stroke-width="1.2">${d}</text><rect x="${cx-1.5}" y="42" width="3" height="16" rx="1.5" fill="#4a3b33"/><circle class="fglow" cx="${cx}" cy="22" r="38" fill="url(#fg)"/><g class="flame" style="animation-delay:${-i*.07}s"><path d="M${cx} 3 C ${cx+14} 20 ${cx+10} 41 ${cx} 41 C ${cx-10} 41 ${cx-14} 20 ${cx} 3Z" fill="url(#fo)"/><path d="M${cx} 17 C ${cx+6} 27 ${cx+4} 39 ${cx} 39 C ${cx-4} 39 ${cx-6} 27 ${cx} 17Z" fill="url(#fi)"/></g><path class="smoke" d="M${cx} 36 q-7 -12 0 -24 q7 -12 0 -24 q-7 -12 0 -24" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></g>`}).join('');
  const sprk=[[60,266,'#ffd166',-20],[96,288,'#7fd8ff',30],[140,272,'#b8f2a0',10],[214,284,'#ffd166',-40],[258,268,'#7fd8ff',20],[296,288,'#fff',-10],[100,208,'#ffd166',25],[156,214,'#fff',-30],[206,206,'#7fd8ff',15],[252,214,'#b8f2a0',-15],[140,160,'#fff',30],[222,162,'#ffd166',-25]].map(([x,y,c,r])=>`<rect x="${x}" y="${y}" width="9" height="3.4" rx="1.7" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('');
  return `<svg id="cake" viewBox="0 0 360 340" xmlns="http://www.w3.org/2000/svg"><defs>
  <pattern id="st" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="7" height="14" fill="#ffffff44"/></pattern>
  <linearGradient id="pk1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2d6"/><stop offset="1" stop-color="#ff86ab"/></linearGradient>
  <linearGradient id="pk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd6e4"/><stop offset="1" stop-color="#ff98b8"/></linearGradient>
  <linearGradient id="pk3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3ec"/><stop offset="1" stop-color="#ffa3c1"/></linearGradient>
  <linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7efff"/><stop offset="1" stop-color="#bda6e6"/></linearGradient>
  <linearGradient id="sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a0a3a" stop-opacity=".28"/><stop offset=".18" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#6a0a3a" stop-opacity=".3"/></linearGradient>
  <radialGradient id="fg"><stop offset="0" stop-color="#ffd27a" stop-opacity=".85"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
  <linearGradient id="fo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff6a2e"/><stop offset="1" stop-color="#ffd36e"/></linearGradient>
  <linearGradient id="fi" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd36e"/><stop offset="1" stop-color="#fffbd0"/></linearGradient>
  <g id="sb"><path d="M0 -9 C 11 -9 13 6 0 15 C -13 6 -11 -9 0 -9Z" fill="#e8365d"/><path d="M-7 -9 l7 -7 l7 7 l-7 3z" fill="#3fbf7f"/><circle cx="-4" cy="-1" r="1.3" fill="#ffd1dc"/><circle cx="3" cy="2" r="1.3" fill="#ffd1dc"/><circle cx="-1" cy="8" r="1.3" fill="#ffd1dc"/><circle cx="-5" cy="4" r="3.5" fill="#fff" opacity=".18"/></g></defs>
  <ellipse cx="180" cy="318" rx="172" ry="20" fill="#0004"/><ellipse cx="180" cy="312" rx="170" ry="22" fill="url(#pl)"/><ellipse cx="180" cy="304" rx="170" ry="19" fill="#fff" opacity=".7"/>
  <rect x="36" y="236" width="288" height="72" rx="16" fill="url(#pk1)"/><path d="M36 254 q18 26 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 v-18 h-288z" fill="#fff"/><rect x="36" y="236" width="288" height="72" rx="16" fill="url(#sh)"/>
  <rect x="76" y="172" width="208" height="68" rx="16" fill="url(#pk2)"/><path d="M76 190 q13 22 26 0 t26 0 t26 0 t26 0 t26 0 t26 0 t26 0 t26 0 v-18 h-208z" fill="#fffafc"/><rect x="76" y="172" width="208" height="68" rx="16" fill="url(#sh)"/>
  <rect x="112" y="138" width="136" height="40" rx="12" fill="url(#pk3)"/><path d="M112 150 q8.5 16 17 0 t17 0 t17 0 t17 0 t17 0 t17 0 t17 0 t17 0 v-12 h-136z" fill="#fff"/><rect x="112" y="138" width="136" height="40" rx="12" fill="url(#sh)"/>
  ${sprk}
  <use href="#sb" x="62" y="244"/><use href="#sb" x="298" y="244"/><use href="#sb" x="180" y="248"/><use href="#sb" x="104" y="248" transform="scale(.8)" style="transform-origin:104px 248px"/><use href="#sb" x="256" y="248" transform="scale(.8)" style="transform-origin:256px 248px"/>
  <use href="#sb" x="96" y="182" transform="scale(.75)" style="transform-origin:96px 182px"/><use href="#sb" x="264" y="182" transform="scale(.75)" style="transform-origin:264px 182px"/>
  ${candles}</svg>`;
}
/* canvas effects: stars, bokeh, shooting stars, fireworks, confetti, hearts */
function makeFX(cv){
  const g=cv.getContext('2d'),st={lit:false,auto:false},stars=[],bokeh=[],parts=[],rockets=[],shoots=[];
  let W=0,H=0,raf=0,last=0,run=true,nextL=0,nextS=1500;
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function resize(){const dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';g.setTransform(dpr,0,0,dpr,0,0)}
  resize();addEventListener('resize',resize);
  for(let i=0;i<34;i++)stars.push({x:Math.random(),y:Math.random()*.9,r:rnd(.6,1.6),p:rnd(0,6.28),s:rnd(.8,2),c:['#fff','#ffe08a','#ffd0e0'][i%3]});
  for(let i=0;i<18;i++)bokeh.push({x:Math.random(),y:Math.random(),r:rnd(24,80),vx:rnd(-.5,.5),vy:rnd(-1.6,-.5),h:rnd(0,360),a:rnd(.06,.16),p:rnd(0,6.28)});
  function burst(x,y,hue){const n=80+Math.floor(Math.random()*30),h2=hue+rnd(40,140);for(let i=0;i<n;i++){const a=Math.PI*2*i/n+rnd(-.04,.04),sp=rnd(1.8,5.6)*(i%3?1:.55);parts.push({k:'f',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,dec:rnd(.007,.014),h:i%4?hue:h2,sz:rnd(1.3,2.5)})}if(parts.length>1400)parts.splice(0,parts.length-1400)}
  function launch(){rockets.push({x:rnd(W*.12,W*.88),y:H+10,vx:rnd(-.5,.5),vy:-rnd(9,12.5),ty:rnd(H*.1,H*.4),h:rnd(0,360)})}
  function confetti(x,y,n,ang,spr,spd){for(let i=0;i<n;i++){const a=ang+rnd(-spr,spr),s=rnd(.45,1)*spd;parts.push({k:'c',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:rnd(0,6.28),vr:rnd(-.3,.3),w:rnd(6,11),hh:rnd(4,7),life:1,dec:.0012,col:`hsl(${[345,12,38,330,200,160][Math.floor(rnd(0,6))]} 90% 60%)`,wob:rnd(0,6.28)})}}
  function hearts(n){for(let i=0;i<n;i++)parts.push({k:'h',x:rnd(0,W),y:H+20,vx:rnd(-.3,.3),vy:-rnd(1.2,2.6),sz:rnd(14,30),life:1,dec:rnd(.0035,.006),wob:rnd(0,6.28),e:Math.random()<.5?'💗':'💖'})}
  function frame(t){
    if(!run)return;raf=requestAnimationFrame(frame);
    const dt=Math.min(2.5,(t-last)/16.7||1);last=t;
    g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);
    for(const s of stars){const tw=.5+.5*Math.sin(t/1000*s.s+s.p),r=s.r*4.2*(.5+tw*.7);g.globalAlpha=.35+.65*tw;g.fillStyle=s.c;g.beginPath();g.moveTo(s.x*W,s.y*H-r);g.quadraticCurveTo(s.x*W,s.y*H,s.x*W+r,s.y*H);g.quadraticCurveTo(s.x*W,s.y*H,s.x*W,s.y*H+r);g.quadraticCurveTo(s.x*W,s.y*H,s.x*W-r,s.y*H);g.quadraticCurveTo(s.x*W,s.y*H,s.x*W,s.y*H-r);g.fill()}
    g.globalCompositeOperation='source-over';
    for(const b of bokeh){b.x+=b.vx*dt/5000;b.y+=b.vy*dt/5000*2;if(b.y<-.12){b.y=1.12;b.x=Math.random()}const px=b.x*W,py=b.y*H,al=b.a*(.7+.3*Math.sin(t/1500+b.p)),hue=st.lit?(b.h%60+10):(b.h%50+320);const gr=g.createRadialGradient(px,py,0,px,py,b.r);gr.addColorStop(0,`hsla(${hue},100%,92%,${al*3.2})`);gr.addColorStop(1,`hsla(${hue},100%,92%,0)`);g.globalAlpha=1;g.fillStyle=gr;g.beginPath();g.arc(px,py,b.r,0,6.28);g.fill()}
    if(false){shoots.push({x:rnd(W*.2,W),y:rnd(0,H*.35),vx:-rnd(7,12),vy:rnd(3,6),life:1});nextS=t+rnd(2500,6000)}
    for(let i=shoots.length-1;i>=0;i--){const s=shoots[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=.018*dt;if(s.life<=0){shoots.splice(i,1);continue}const gr=g.createLinearGradient(s.x,s.y,s.x-s.vx*9,s.y-s.vy*9);gr.addColorStop(0,`rgba(255,255,255,${s.life})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=1;g.strokeStyle=gr;g.lineWidth=2;g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.x-s.vx*9,s.y-s.vy*9);g.stroke()}
    if(st.auto&&t>nextL){launch();nextL=t+rnd(900,2300)}
    for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy*=.992;parts.push({k:'f',x:r.x,y:r.y,vx:rnd(-.3,.3),vy:rnd(.2,.8),life:.7,dec:.04,h:r.h,sz:1.4});if(r.y<=r.ty||r.vy>-2.4){burst(r.x,r.y,r.h);rockets.splice(i,1)}}
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];
      if(p.k==='f'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.045*dt;p.vx*=.992;p.life-=p.dec*dt;if(p.life<=0){parts.splice(i,1);continue}
        g.globalCompositeOperation='source-over';g.globalAlpha=Math.max(0,p.life);const gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,p.sz*4);gr.addColorStop(0,`hsla(${p.h},100%,58%,1)`);gr.addColorStop(1,`hsla(${p.h},100%,60%,0)`);g.fillStyle=gr;g.beginPath();g.arc(p.x,p.y,p.sz*4,0,6.28);g.fill()}
      else if(p.k==='c'){p.vy+=.2*dt;p.vx*=.985;p.vy*=.985;p.x+=p.vx*dt+Math.sin(p.wob+=.06*dt)*.5;p.y+=p.vy*dt;p.r+=p.vr*dt;p.life-=p.dec*dt;if(p.y>H+30||p.life<=0){parts.splice(i,1);continue}
        g.globalCompositeOperation='source-over';g.globalAlpha=1;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.scale(1,Math.abs(Math.sin(p.r*1.3))*.8+.2);g.fillStyle=p.col;g.fillRect(-p.w/2,-p.hh/2,p.w,p.hh);g.restore()}
      else{p.y+=p.vy*dt;p.x+=p.vx*dt+Math.sin(p.wob+=.03*dt)*.6;p.life-=p.dec*dt;if(p.life<=0||p.y<-40){parts.splice(i,1);continue}
        g.globalCompositeOperation='source-over';g.globalAlpha=Math.min(1,p.life*2.2);g.font=p.sz+'px serif';g.fillText(p.e,p.x,p.y)}}
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
  }
  raf=requestAnimationFrame(frame);
  function pop(x,y,hue){for(let i=0;i<28;i++){const a=Math.random()*6.28,sp=rnd(1.5,6);parts.push({k:'f',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,dec:rnd(.02,.04),h:hue+rnd(-20,20),sz:rnd(1.5,2.6)})}confetti(x,y,16,-Math.PI/2,Math.PI,7)}
  return{st,W:()=>W,H:()=>H,burst,launch,confetti,hearts,pop,stop(){run=false;cancelAnimationFrame(raf);removeEventListener('resize',resize)}};
}
let bdFx=null,blowStop=null,bdTimers=[];
const later=(fn,ms)=>{const t=setTimeout(fn,ms);bdTimers.push(t);return t};
function closeBirthday(silent){
  bdTimers.forEach(clearTimeout);bdTimers=[];if(bdFx){bdFx.stop();bdFx=null}stopBlow();
  if(!silent){const el=$('#bday');el.hidden=true;el.replaceChildren();UI.render()}
}
function giftSVG(){return `<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9ec4"/><stop offset="1" stop-color="#ff5f98"/></linearGradient><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc0d8"/><stop offset="1" stop-color="#ff7aa8"/></linearGradient><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset="1" stop-color="#ffc94d"/></linearGradient></defs>
<ellipse cx="110" cy="208" rx="82" ry="8" fill="#0006"/>
<rect x="34" y="104" width="152" height="100" rx="10" fill="url(#gb)"/><rect x="100" y="104" width="20" height="100" fill="url(#gr)"/><rect x="34" y="104" width="152" height="12" fill="#0002"/>
<circle cx="60" cy="150" r="5" fill="#fff" opacity=".35"/><circle cx="150" cy="170" r="4" fill="#fff" opacity=".35"/><circle cx="72" cy="186" r="3" fill="#fff" opacity=".35"/>
<g class="lid"><rect x="24" y="74" width="172" height="36" rx="9" fill="url(#gl)"/><rect x="100" y="74" width="20" height="36" fill="url(#gr)"/><path d="M110 74 C 76 22 34 48 68 74Z" fill="url(#gr)"/><path d="M110 74 C 144 22 186 48 152 74Z" fill="url(#gr)"/><circle cx="110" cy="72" r="11" fill="#ffd45e"/></g></svg>`}
const DEFAULT_NOTES=['谢谢你出生，让我遇见了你 💗','愿你今年的每个清晨都有好心情','和你在一起的每一天，都值得被记下来','愿你想做的事，都有勇气去做','你笑起来的时候，世界会变好一点','这一年，有你在，真好','愿你被温柔对待，也永远保持温柔','今天什么都不用做，开心就好','愿所有的好运，都来找你','我们还有很多很多地方要一起去','愿你的梦想，一件一件都实现','遇见你，是我这一年最好的事','愿你永远有被偏爱的底气','不管多远，我都想和你一起去看极光','愿你的 {age} 岁，闪闪发光','你值得世界上最甜的蛋糕','今天的月亮和星星，都为你亮着','谢谢你一直在我身边','愿我们都慢慢变好，也一直在一起','再许一个愿吧，我陪你一起实现','你是我最喜欢的人 🌸','每天都想和你分享新鲜事','愿你的 {age} 岁，每天都有小惊喜','和你在一起，连平常的日子都在发光'];
function buildItems(age){
  const photos=[];for(const m of S.mem)for(const id of m.photos||[])photos.push({type:'photo',id,date:m.date,title:m.title});
  photos.sort(()=>Math.random()-.5);
  const notes=((S.cfg.notes&&S.cfg.notes.length)?S.cfg.notes:DEFAULT_NOTES).slice().sort(()=>Math.random()-.5);
  const out=[];let pi=0,ni=0;
  for(let i=0;i<age;i++){
    if(pi<photos.length&&i%2===0)out.push(photos[pi++]);
    else out.push({type:'note',text:notes[ni++%notes.length].replace('{age}',age)});
  }
  return out.sort(()=>Math.random()-.5);
}
function heartMosaic(ids){
  const cols=15,rows=14,box=h('div',{class:'hmos',style:`aspect-ratio:${cols}/${rows}`});let k=0;
  const pastel=['#ff9ec4','#ffc0d8','#ffd98a','#b9a3ff','#ff8fb1','#ffe1ee'];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const x=-1.3+c*(2.6/(cols-1)),y=1.3-r*(2.5/(rows-1));
    if(Math.pow(x*x+y*y-1,3)-x*x*y*y*y>0)continue;
    const t=h('div',{style:`left:${c*100/cols}%;top:${r*100/rows}%;width:${100/cols}%;height:${100/rows}%;animation-delay:${(.3+Math.hypot(x,y-.2)*.7+Math.random()*.4).toFixed(2)}s;background-color:${pastel[(r+c)%pastel.length]}`});
    if(ids.length&&k%3!==2){const id=ids[k%ids.length];fetchPhoto('th',id).then(u=>{if(u)t.style.backgroundImage='url('+u+')'}).catch(()=>{})}
    k++;box.append(t);
  }
  return box;
}
function showBirthday(sp){
  closeBirthday(true);
  const el=$('#bday');el.hidden=false;el.className='';el.replaceChildren();
  const age=sp.age,who=nameOf(sp.who),occ=sp.occ;
  const cv=h('canvas',{class:'fx'}),layer=h('div',{class:'blay'}),wrap=h('div',{class:'wrap'}),flash=h('div',{class:'flash'});
  const fx=bdFx=makeFX(cv);
  el.append(h('div',{class:'sky'}),h('div',{class:'sky sky2'}),cv,layer,h('div',{class:'sc'},wrap),h('button',{class:'button button-small button-round bdclose',onclick:()=>closeBirthday()},sp.preview?'关闭预览':'进入相册'),flash);
  const doFlash=()=>{flash.classList.remove('go');void flash.offsetWidth;flash.classList.add('go')};
  const setStage=(name,...kids)=>{wrap.className='wrap st-'+name;wrap.style.animation='none';void wrap.offsetWidth;wrap.style.animation='';wrap.replaceChildren(...kids.flat().filter(Boolean))};
  const mkTitle=small=>h('div',{class:'title'+(small?' small':'')},h('div',{class:'t1'},letters('Happy Birthday')),h('div',{class:'t2'},letters(who+' · '+age+' 岁生日快乐',14)));

  /* 1. gift box: tap 3 times */
  function gift(){
    el.classList.remove('lit');fx.st.lit=false;fx.st.auto=false;
    let taps=0;const box=h('div',{class:'giftbox'});box.innerHTML=giftSVG();
    const hint=h('div',{class:'hint'},'点一点礼物盒，还要 3 下 ✨');
    const gw=h('div',{class:'giftwrap'},h('div',{class:'rays'}),box);
    setStage('gift',h('div',{class:'wish'},letters(who+'，今天有个惊喜在等你',0,true)),gw,hint);
    box.onclick=()=>{
      if(taps>=3)return;taps++;box.classList.remove('shk');void box.offsetWidth;box.classList.add('shk');
      gw.style.setProperty('--g',taps);
      const r=box.getBoundingClientRect(),cx=r.left+r.width/2;fx.pop(cx,r.top+r.height*.45,taps*90);
      if(taps<3)hint.textContent='再点 '+(3-taps)+' 下…';
      else{hint.textContent='';box.classList.add('open');doFlash();fx.confetti(cx,r.top+r.height/2,130,-Math.PI/2,1.3,14);fx.hearts(10);later(cake,1300)}
    };
  }
  /* 2. cake: blow out the candles */
  function cake(){
    fx.st.lit=false;
    const glow=h('div',{class:'glow'}),cakeBox=h('div',{class:'cakebox'});cakeBox.innerHTML=cakeSVG(age);
    const hint=h('div',{class:'hint'},'点一下蛋糕，把蜡烛吹灭 🎂');
    const micBtn=h('button',{class:'button button-small button-round',onclick:e=>{e.stopPropagation();listenBlow(blow,micBtn,hint)}},'🎤 对着麦克风吹气');
    const wish=h('div',{class:'wish'},letters('🕯 '+who+'，许个愿吧',0,true));
    setStage('cake',wish,h('div',{class:'cakewrap'},glow,cakeBox),hint,micBtn);
    let out=false;
    function blow(){
      if(out)return;out=true;stopBlow();
      el.classList.add('lit');fx.st.lit=true;fx.st.auto=true;
      cakeBox.firstChild.classList.add('out');cakeBox.classList.add('tada');wish.replaceWith(mkTitle());hint.hidden=true;micBtn.hidden=true;
      const w=fx.W(),hh=fx.H();
      fx.confetti(0,hh,90,-1.1,.35,17);fx.confetti(w,hh,90,-2.04,.35,17);fx.confetti(w/2,-10,70,Math.PI/2,1.3,3);
      for(let i=0;i<4;i++)later(()=>fx.launch(),200+i*450);
      later(()=>fx.hearts(14),900);later(pops,4300);
    }
    cakeBox.onclick=blow;
  }
  /* 3. pop the balloons: each hides a memory photo or a little note */
  function pops(){
    fx.st.auto=true;layer.replaceChildren();
    const items=buildItems(age);let n=0,cardT=0;
    const chip=h('div',{class:'chip2'},'🎈 0 / '+age);
    setStage('pop',mkTitle(true),chip,h('div',{class:'hint2'},'戳破气球，看看里面藏了什么 👆'),h('button',{class:'button button-small button-round',onclick:()=>finale()},'直接看结局 →'));
    function showCard(it){
      layer.querySelectorAll('.memcard').forEach(c=>c.remove());
      const c=h('div',{class:'memcard '+it.type});
      if(it.type==='photo'){const i=h('i');c.append(i,h('b',{},it.title||'这一天'),h('small',{},fmtDate(it.date)));fetchPhoto('th',it.id).then(u=>{if(u)i.style.backgroundImage='url('+u+')'}).catch(()=>{})}
      else c.append(h('div',{class:'note'},it.text));
      layer.append(c);later(()=>c.classList.add('bye'),4200);later(()=>c.remove(),4800);
    }
    items.forEach((it,i)=>{
      const hue=Math.floor((i*47+Math.random()*30)%360);
      const b=h('div',{class:'bln',style:`left:${4+Math.random()*84}%;--c:${hue};--sc:${(.85+Math.random()*.5).toFixed(2)};--dx:${Math.floor((Math.random()-.5)*80)}px;animation-duration:${(14+Math.random()*10).toFixed(1)}s;animation-delay:${(-Math.random()*20).toFixed(1)}s`,onclick:()=>{
        const r=b.getBoundingClientRect();fx.pop(r.left+r.width/2,r.top+r.height/2,hue);b.remove();n++;chip.textContent='🎈 '+n+' / '+age;showCard(it);
        if(n>=age)later(finale,3400);
      }},h('i'));
      layer.append(b);
    });
  }
  /* 4. finale: photo-heart, numbers, last surprise */
  function finale(){
    layer.replaceChildren();fx.st.lit=true;fx.st.auto=true;doFlash();
    const w=fx.W(),hh=fx.H();fx.confetti(0,hh,70,-1.1,.35,16);fx.confetti(w,hh,70,-2.04,.35,16);
    for(let i=0;i<5;i++)later(()=>fx.launch(),i*350);later(()=>fx.hearts(16),600);
    const ids=[];for(const m of S.mem)for(const id of m.photos||[])ids.push(id);ids.sort(()=>Math.random()-.5);
    const n=S.cfg.since?dayNum(occ)-dayNum(S.cfg.since)+1:null,lived=dayNum(occ)-dayNum((sp.year||(+occ.slice(0,4)-age))+'-'+sp.md);
    const stats=h('div',{class:'stats'}),nums=[];
    if(n!=null&&n>0){const a=h('b',{},'0');nums.push([a,n]);stats.append(h('div',{},'这一天，我们在一起的第 ',a,' 天 💗'))}
    if(lived>0){const b=h('b',{},'0');nums.push([b,lived]);stats.append(h('div',{},who+' 来到这个世界的第 ',b,' 天 ✨'))}
    const yr=S.dates.filter(d=>d.date<=occ&&dayNum(occ)-dayNum(d.date)<366).length;
    if(yr>0){const c=h('b',{},'0');nums.push([c,yr]);stats.append(h('div',{},'这一岁里，一起出去过 ',c,' 次 🌍'))}
    later(()=>nums.forEach(([e,v])=>countUp(e,v,2200)),1500);
    const msg=h('div',{class:'giftmsg',hidden:true},h('small',{},'🎁 最后的惊喜'),h('span'));
    if(sp.gift){later(()=>{msg.hidden=false;typeText(msg.lastChild,sp.gift,60)},3200)}
    const ls=sp.preview?[]:S.letters.filter(l=>l.openOn===occ);
    const after=h('div',{class:'after'},
      h('button',{class:'button button-fill button-round',onclick:()=>{if(sp.preview){toast('预览里不会打开信，到那天才会 💌');return}if(ls.length){closeBirthday();UI.goLetters();setTimeout(()=>readLetter(ls[0]),300)}else toast('这天还没有信。去「信」里写一封，开启日期选这一天')}},'💌 打开给你的信'),
      S.story&&h('button',{class:'button button-round',onclick:()=>{closeBirthday();openStory()}},'📖 回看一路走来'),
      h('button',{class:'button button-round',onclick:()=>{closeBirthday();openShow(slides())}},'🎞 看我们的回忆放映'),
      h('button',{class:'button button-round',onclick:()=>closeBirthday()},'进入我们的相册'),
      h('button',{class:'button button-small button-round',onclick:()=>showBirthday(sp)},'再来一次'));
    setStage('fin',mkTitle(true),heartMosaic(ids),stats,msg,after);
  }
  gift();
}
function listenBlow(done,btn,hint){
  navigator.mediaDevices&&navigator.mediaDevices.getUserMedia?navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
    const ac=new (window.AudioContext||window.webkitAudioContext)(),src=ac.createMediaStreamSource(stream),an=ac.createAnalyser();an.fftSize=512;src.connect(an);
    const buf=new Uint8Array(an.fftSize);let run=true,hot=0;btn.textContent='🎤 吹气吧…';hint.textContent='对着麦克风用力吹一口气';
    const tick=()=>{if(!run)return;an.getByteTimeDomainData(buf);let m=0;for(const v of buf)m=Math.max(m,Math.abs(v-128));if(m>70)hot++;else hot=Math.max(0,hot-1);if(hot>5){stopBlow();done()}else requestAnimationFrame(tick)};
    blowStop=()=>{run=false;stream.getTracks().forEach(t=>t.stop());ac.close();blowStop=null};tick();
  }).catch(()=>{hint.textContent='没有麦克风权限也没关系，直接点蛋糕就行 🎂'}):hint.textContent='这个浏览器不支持麦克风，直接点蛋糕就行 🎂';
}
function stopBlow(){if(blowStop)blowStop()}
