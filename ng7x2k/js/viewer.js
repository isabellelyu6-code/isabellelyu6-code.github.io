'use strict';
/* ============ 看照片 ============
   点小图：照片从原来的位置放大出来；关掉：缩回原来的位置。
   左右滑翻页，往下拉关掉，两指或双击放大，单击收起按钮。只有三个格子轮流用，关掉就全部释放。 */
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE='cubic-bezier(.22,.82,.24,1)';
/* 记住刚才点的是哪张小图 */
let tapTile=null,tapAt=0;
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.us-ph,.mc,img.print,img.tile');if(t){tapTile=t;tapAt=Date.now()}},true);
const tileFor=()=>tapTile&&tapTile.isConnected&&Date.now()-tapAt<900?tapTile:null;
function tileSrc(t){if(!t)return '';if(t.tagName==='IMG')return t.src||'';if(t._u)return t._u;
  const b=t.querySelector('b')||t,m=/url\(["']?(.*?)["']?\)/.exec(b.style.backgroundImage||'');return m?m[1]:''}
const onScreen=t=>{if(!t||!t.isConnected)return false;const r=t.getBoundingClientRect();return r.width>8&&r.height>8&&r.bottom>60&&r.top<innerHeight-50&&r.right>0&&r.left<innerWidth};
/* 小图在屏幕上的样子（位置、裁切、圆角）换算成大图的变形 */
function shapeOf(im,tile){
  const r=tile.getBoundingClientRect(),w=im.offsetWidth,hh=im.offsetHeight;if(!w||!hh)return null;
  const box=im.parentElement.getBoundingClientRect(),cx=box.left+box.width/2,cy=box.top+box.height/2;
  const s=Math.max(r.width/w,r.height/hh),ix=Math.max(0,(w-r.width/s)/2),iy=Math.max(0,(hh-r.height/s)/2),c=getComputedStyle(tile);
  const rad=['borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius'].map(k=>(Math.min(parseFloat(c[k])||0,r.width/2)/s).toFixed(1)+'px').join(' ');
  return{transform:'translate('+(r.left+r.width/2-cx)+'px,'+(r.top+r.height/2-cy)+'px) scale('+s+')',clipPath:'inset('+iy+'px '+ix+'px round '+rad+')'};
}
const FLAT={transform:'none',clipPath:'inset(0px 0px round 0px)'};
/* 播一段，保证一定会结束（切到后台时动画可能不走） */
function play(el,frames,ms,ease){return new Promise(ok=>{let d=0;const end=()=>{if(!d){d=1;ok()}};if(calm()||!el.animate){end();return}
  const a=el.animate(frames,{duration:ms,easing:ease||EASE,fill:'both'});a.onfinish=a.oncancel=end;setTimeout(end,ms+120);el._a=a})}
const stopAnim=el=>{if(el._a){const a=el._a;el._a=null;a.cancel()}};

function openLB(ids,start,caps,opt){
  ids=(ids||[]).filter(Boolean);caps=(caps||[]).slice();let N=ids.length;if(!N||$('.us-viewer'))return;
  let i=Math.min(N-1,Math.max(0,start|0)),alive=true,Z=1,X=0,Y=0,g=null,tapT=0,lastTap=0,lastX=0,lastY=0,pend=null,working=false;
  const from=tileFor();
  const mk=()=>{const im=h('img',{alt:'',draggable:'false'});const p={el:h('div',{class:'lb-p'},im),im,id:null,url:'',big:false,t:0,ar:0};im.onload=()=>{p.ar=im.naturalWidth/im.naturalHeight||p.ar;fit(p)};return p};
  const P=[mk(),mk(),mk()],tr=h('div',{class:'lb-tr'},P.map(p=>p.el)),st=h('div',{class:'lb-st'},tr),bg=h('div',{class:'lb-bg'});
  const cap=h('div',{class:'us-vcap'}),cnt=h('div',{class:'lb-n'});
  const flip=h('button',{class:'back-switch',type:'button',onclick:()=>CardBack.open(ids[i])},'背后的故事');
  const el=h('div',{class:'us-viewer bare',role:'dialog','aria-label':'看照片'},bg,st,h('div',{class:'lb-ui'},cnt,cap,flip,h('button',{class:'us-vx',type:'button','aria-label':'关闭',onclick:()=>close()},h('i',{class:'f7-icons'},'xmark'))));
  const ui=el.querySelector('.lb-ui');
  let arm=0;const del=!VIEW&&!(opt&&opt.plain)&&h('button',{class:'lb-del',type:'button',onclick:async()=>{
    if(working)return;settle();if(!arm){del.textContent='再点一下就删';arm=setTimeout(()=>{arm=0;del.textContent='删除'},2600);return}
    clearTimeout(arm);arm=0;working=true;del.textContent='正在删…';const id=ids[i];
    try{const row=await removePhotos([id]);if(!row)throw Error('这张不在相册里');
      await play(P[1].im,[{transform:'none',opacity:1},{transform:'scale(.86)',opacity:0}],200);UI.render();undoToast('删了 1 张',row);
      ids.splice(i,1);caps.splice(i,1);N=ids.length;working=false;del.textContent='删除';if(!alive)return;if(!N){close(true);return}i=Math.min(i,N-1);reset();show();stopAnim(P[1].im)}
    catch(e){working=false;del.textContent='没删成';setTimeout(()=>del.textContent='删除',1800)}}},'删除');
  if(del)ui.append(del);
  const GAP=18,W=()=>st.clientWidth+GAP;
  /* 小图和大图都按同一个尺寸摆，换成高清时不会跳 */
  function fit(p){const w=st.clientWidth,hh=st.clientHeight;if(!p.ar||!w)return;const iw=Math.min(w,hh*p.ar);p.im.style.width=iw+'px';p.im.style.height=iw/p.ar+'px'}
  const drop=p=>{p.im.removeAttribute('src');if(p.url)URL.revokeObjectURL(p.url);p.url='';p.big=false;p.t++};
  const put=async(p,u,big,t)=>{
    const url=blobURL(u),pre=new Image();pre.src=url;try{await pre.decode()}catch(e){}
    if(!alive||p.t!==t||(p.big&&!big)){URL.revokeObjectURL(url);return}
    const old=p.url;p.url=url;p.big=big;p.ar=pre.naturalWidth/pre.naturalHeight||p.ar;p.im.src=url;fit(p);if(old)setTimeout(()=>URL.revokeObjectURL(old),60)};
  const thumb=(p,id)=>{drop(p);p.id=id;const t=p.t;if(!id)return;fetchPhoto('th',id).then(u=>{if(u&&alive&&p.t===t&&!p.big)put(p,u,false,t)}).catch(()=>{})};
  const full=(p,id)=>{const t=p.t;if(p.big)return;fetchPhoto('ph',id).then(u=>u&&u.length>3e6?shrink(u):u).then(u=>{if(u&&alive&&p.t===t&&p.id===id)put(p,u,true,t)}).catch(()=>{})};
  const place=(x,ms)=>{tr.style.transition=ms?'transform '+ms+'ms '+EASE:'none';tr.style.transform='translate3d('+(-W()+x)+'px,0,0)'};
  const zoom=ms=>{const m=P[1].im;m.style.transition=ms?'transform '+ms+'ms '+EASE:'none';m.style.transform=Z!==1||X||Y?'translate3d('+X+'px,'+Y+'px,0) scale('+Z+')':''};
  const reset=()=>{Z=1;X=Y=0;P.forEach(p=>{p.im.style.transition='none';p.im.style.transform='';stopAnim(p.im)})};
  const label=()=>{
    cnt.textContent=N>1?(i+1)+' / '+N:'';cap.textContent=caps[i]||'';
    flip.textContent=CardBack.find(ids[i])?.star?'★ 背后的故事':'背后的故事';flip.style.display=(VIEW&&!PhotoStory.has(ids[i]))||(opt&&opt.plain)?'none':''};
  const show=()=>{label();
    [[P[0],ids[i-1]],[P[2],ids[i+1]]].forEach(([p,id])=>{if(p.id!==(id||null)||p.big)thumb(p,id||null)});
    if(P[1].id!==ids[i])thumb(P[1],ids[i]);full(P[1],ids[i])};
  /* 翻页还没停稳就又滑：先立刻落定，再接着滑，不会卡手 */
  const settle=()=>{if(!pend)return;const f=pend;pend=null;f()};
  const go=(d,v)=>{
    settle();if(i+d<0||i+d>=N){place(0,300);return}
    const ms=calm()?1:Math.max(170,Math.min(320,320-(v||0)*90));place(-d*W(),ms);
    let done=0;const fin=()=>{if(done||!alive)return;done=1;pend=null;
      if(d>0){const f=P.shift();P.push(f);tr.append(f.el)}else{const l=P.pop();P.unshift(l);tr.prepend(l.el)}
      i+=d;reset();place(0);show()};
    pend=fin;setTimeout(()=>{if(pend===fin)fin()},ms+10)};
  const key=e=>{if(document.querySelector('.photo-reverse'))return;if(e.key==='Escape')close();else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)};
  const resize=()=>{P.forEach(fit);place(0)};
  /* 关掉时缩回哪里：现在这张在页面上的小图；相册里翻远了就先滚过去 */
  function homeTile(){
    const id=ids[i],L=[...document.querySelectorAll('.us-ph[data-id="'+CSS.escape(id)+'"]')].filter(t=>!el.contains(t)&&t.offsetWidth);
    let t=L.find(onScreen);if(t)return t;
    t=L.find(q=>q.closest('#bd-album,.pp'));if(t){t.scrollIntoView({block:'center'});if(onScreen(t))return t}
    return ids.length===1&&onScreen(from)?from:null}
  async function close(now){
    if(!alive)return;settle();alive=false;document.removeEventListener('keydown',key);removeEventListener('resize',resize);clearTimeout(tapT);
    el.classList.add('bare');el.style.pointerEvents='none';
    const im=P[1].im,t=now||calm()?null:homeTile(),to=t&&im.getAttribute('src')&&shapeOf(im,t),cur=im.style.transform||'none',o=getComputedStyle(bg).opacity;
    im.style.transition='none';bg.style.transition='none';
    if(!now)await Promise.all([play(bg,[{opacity:o},{opacity:0}],to?280:220),
      to?(t.style.visibility='hidden',play(im,[{transform:cur,clipPath:FLAT.clipPath},to],300)):play(im,[{transform:cur,opacity:1},{transform:(cur==='none'?'':cur+' ')+'translateY(24px) scale(.9)',opacity:0}],220)]);
    if(t)t.style.visibility='';el.remove();P.forEach(drop);opt&&opt.onclose&&opt.onclose()}
  /* ---- 手势 ---- */
  const mid=t=>[(t[0].clientX+t[1].clientX)/2-st.clientWidth/2,(t[0].clientY+t[1].clientY)/2-st.clientHeight/2],dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  const lim=()=>{const m=P[1].im;return[Math.max(0,(m.offsetWidth*Z-st.clientWidth)/2),Math.max(0,(m.offsetHeight*Z-st.clientHeight)/2)]};
  const clamp=soft=>{const [a,b]=lim(),f=(v,m)=>Math.abs(v)<=m?v:Math.sign(v)*(m+(soft?(Math.abs(v)-m)*.35:0));X=f(X,a);Y=f(Y,b)};
  const down=(x,y)=>{settle();stopAnim(P[1].im);g={x,y,X,Y,dx:0,dy:0,ax:'',vx:0,vy:0,lx:x,ly:y,lt:performance.now(),t0:Date.now()}};
  const move=(x,y)=>{if(!g||g.d)return;const n=performance.now(),dt=Math.max(1,n-g.lt);
    g.vx=g.vx*.4+(x-g.lx)/dt*.6;g.vy=g.vy*.4+(y-g.ly)/dt*.6;g.lx=x;g.ly=y;g.lt=n;g.dx=x-g.x;g.dy=y-g.y;
    if(Z>1){X=g.X+g.dx;Y=g.Y+g.dy;clamp(true);zoom();return}
    if(!g.ax&&Math.hypot(g.dx,g.dy)>8)g.ax=Math.abs(g.dx)>Math.abs(g.dy)?'x':'y';
    if(g.ax==='x')place((g.dx>0&&i===0)||(g.dx<0&&i===N-1)?g.dx*.32:g.dx);
    else if(g.ax==='y'){const k=Math.max(0,g.dy)/st.clientHeight,s=1-Math.min(.45,k*.7);const m=P[1].im;m.style.transition='none';
      m.style.transform='translate3d('+g.dx*.9+'px,'+(g.dy>0?g.dy:g.dy*.25)+'px,0) scale('+s+')';bg.style.transition='none';bg.style.opacity=Math.max(0,1-k*1.9);ui.style.opacity=Math.max(0,1-k*6)}};
  const back=()=>{bg.style.transition='opacity .22s';bg.style.opacity='';ui.style.opacity='';Z=1;X=Y=0;zoom(260)};
  const up=()=>{const q=g;g=null;if(!q)return;
    if(q.d){if(Z<1.05)back();else{Z=Math.min(4,Z);clamp();zoom(220)}return}
    if(performance.now()-q.lt>90)q.vx=q.vy=0;
    if(Math.hypot(q.dx,q.dy)<8){tap1(q.x,q.y);return}
    if(Z>1){X+=q.vx*160;Y+=q.vy*160;clamp();zoom(380);return}
    if(q.ax==='x'){const far=Math.abs(q.dx)>st.clientWidth*.28,fast=Math.abs(q.vx)>.32&&q.vx*q.dx>0;far||fast?go(q.dx<0?1:-1,Math.abs(q.vx)):place(0,280);return}
    if(q.ax==='y'){q.dy>120||(q.dy>30&&q.vy>.5)?close():back()}};
  /* 单击收起或叫出按钮；双击在点的地方放大 */
  const tap1=(x,y)=>{const n=Date.now();
    if(n-lastTap<280&&Math.hypot(x-lastX,y-lastY)<40){clearTimeout(tapT);lastTap=0;
      if(Z>1){Z=1;X=Y=0}else{Z=2.5;X=-(x-st.clientWidth/2)*1.5;Y=-(y-st.clientHeight/2)*1.5;clamp()}zoom(280);el.classList.toggle('bare',Z>1);return}
    lastTap=n;lastX=x;lastY=y;clearTimeout(tapT);tapT=setTimeout(()=>{if(alive)el.classList.toggle('bare')},285)};
  st.addEventListener('touchstart',e=>{const t=e.touches;if(t.length===2){settle();place(0);if(g&&g.ax==='y')back();const c=mid(t);g={d:dist(t),z:Z,c,X,Y};el.classList.add('bare')}else if(t.length===1)down(t[0].clientX,t[0].clientY)},{passive:true});
  st.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault();const t=e.touches;
    if(g&&g.d&&t.length>1){const c=mid(t);Z=Math.max(.7,Math.min(5,g.z*dist(t)/g.d));const k=Z/g.z;X=c[0]-(g.c[0]-g.X)*k;Y=c[1]-(g.c[1]-g.Y)*k;if(Z>1)clamp(true);zoom()}
    else if(t.length===1)move(t[0].clientX,t[0].clientY)},{passive:false});
  st.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault();if(!e.touches.length)up();else if(e.touches.length===1&&g&&g.d){if(Z<1.05){Z=1;X=Y=0;zoom(200)}else clamp();down(e.touches[0].clientX,e.touches[0].clientY);g.dx=g.dy=9}});
  st.addEventListener('touchcancel',()=>{g=null;place(0,200);if(Z<=1)back()});
  st.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;e.preventDefault();down(e.clientX,e.clientY);const m=v=>move(v.clientX,v.clientY),u=()=>{removeEventListener('pointermove',m);removeEventListener('pointerup',u);up()};addEventListener('pointermove',m);addEventListener('pointerup',u)});
  st.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey){Z=Math.max(1,Math.min(4,Z*(1-e.deltaY*.01)));if(Z===1)X=Y=0;clamp();zoom()}else if(Z>1){X-=e.deltaX;Y-=e.deltaY;clamp();zoom()}else if(!pend&&Math.abs(e.deltaX)>25)go(e.deltaX>0?1:-1)},{passive:false});
  document.addEventListener('keydown',key);addEventListener('resize',resize);
  /* ---- 出场 ---- */
  document.body.append(el);place(0);
  (async()=>{
    const p=P[1],src=tileSrc(from),t0=++p.t;p.id=ids[i];
    if(src){const pre=new Image();pre.src=src;try{await Promise.race([pre.decode(),new Promise(r=>setTimeout(r,140))])}catch(e){}
      if(pre.naturalWidth){p.ar=pre.naturalWidth/pre.naturalHeight;p.im.src=src;fit(p)}}
    if(!alive)return;
    const shape=!calm()&&p.im.getAttribute('src')&&onScreen(from)?shapeOf(p.im,from):null;
    label();if(!src){p.t=t0;thumb(p,ids[i])}
    const a=play(bg,[{opacity:0},{opacity:1}],shape?240:200);
    if(shape){from.style.visibility='hidden';await play(p.im,[shape,FLAT],320);from.style.visibility=''}
    else await play(st,[{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'none'}],220);
    await a;[bg,st,p.im].forEach(stopAnim);if(!alive)return;
    el.classList.remove('bare');show()
  })();
}

/* ============ 主图：时间线上露出来的那几张 ============
   记录里的 top 是选好的照片，按选的顺序排；没选就用最前面四张 */
const TOPN=4;
function surface(ps,top){const L=(top||[]).filter(id=>ps.includes(id)).slice(0,TOPN);return L.length?L:ps.slice(0,TOPN)}
const recById=id=>{const d=S.dates.find(x=>x.id===id);if(d)return['date',d];const m=S.mem.find(x=>x.id===id);return m?['mem',m]:null};
/* 直接在时间线上换主图 */
function openTop(rid,ps){
  const r=recById(rid);if(!r)return;
  let sel=(r[1].top||[]).filter(id=>ps.includes(id)),busy=false;const tiles=new Map();
  const n=h('small',{}),ok=h('button',{type:'button',onclick:async()=>{if(busy)return;busy=true;ok.textContent='存着…';
    const [kind,x]=recById(rid)||r,o=Object.assign({},x,{top:sel.slice()}),arr=S[LIVE_ARR[kind]];
    try{await Store.put(kind,o);const k=arr.findIndex(z=>z.id===rid);if(k>=0)arr[k]=o;shut();UI.render()}catch(e){busy=false;ok.textContent='好了';toast('没存上：'+(e.message||e))}}},'好了');
  const sync=()=>{tiles.forEach((e,id)=>badge(e,sel.indexOf(id)));n.textContent=sel.length?'选了 '+sel.length+' 张，按选的顺序排':'最多选 4 张，不选就用最前面四张'};
  const el=h('div',{class:'pp'},h('div',{class:'pp-top'},h('button',{type:'button',onclick:()=>shut()},'取消'),h('b',{},'选主图'),ok),h('div',{class:'pp-tip'},n,h('button',{type:'button',onclick:()=>{sel=[];sync()}},'清空')),
    h('div',{class:'pp-sc'},h('div',{class:'us-grid'},ps.map(id=>{const e=photoEl(id,()=>{const k=sel.indexOf(id);if(k>=0)sel.splice(k,1);else if(sel.length>=TOPN){toast('最多四张，先取消一张');return}else sel.push(id);sync()});tiles.set(id,e);return e}))));
  const shut=()=>{el.classList.add('bye');setTimeout(()=>el.remove(),200)};
  document.body.append(el);sync();
}
function badge(e,k){let b=e.querySelector('.topn');if(k<0){b&&b.remove();e.classList.remove('istop');return}if(!b){b=h('i',{class:'topn'});e.append(b)}b.textContent=k+1;e.classList.add('istop')}
/* 编辑页里的照片格子：点一下设成主图，右上角 × 拿掉；纯享模式点开看 */
function photoPad(photos,pending,top,change){
  const el=h('div',{class:'pad'}),hint=h('div',{class:'pad-h'}),grid=h('div',{class:'pad-g'}),els=new Map();el.append(hint,grid);
  const mark=()=>{for(const [k,e] of els)badge(e,top.indexOf(k));const all=photos.length+pending.length;
    hint.replaceChildren(...(all?[h('b',{},'照片 '+all+' 张'),!VIEW&&all>1&&h('span',{},top.length?'数字是主图的顺序':'点照片选主图，最多 4 张')].filter(Boolean):[]))};
  const pick=k=>{const i=top.indexOf(k);if(i>=0)top.splice(i,1);else if(top.length>=TOPN){toast('最多四张，先取消一张');return}else top.push(k);mark();change&&change()};
  const cell=(k,e,rm)=>{if(!VIEW)e.append(h('button',{type:'button',class:'pad-x','aria-label':'拿掉这张',onclick:ev=>{ev.stopPropagation();const i=top.indexOf(k);if(i>=0)top.splice(i,1);const go=()=>{rm();els.delete(k);e.remove();mark()};calm()?go():play(e,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.7)'}],160).then(go)}},'×'));els.set(k,e);return e};
  const draw=()=>{for(const [k,e] of [...els])if(!photos.includes(k)&&!pending.includes(k)){e.remove();els.delete(k)}
    for(const id of photos)if(!els.has(id))grid.append(cell(id,photoEl(id,()=>VIEW?openLB(photos,photos.indexOf(id),[]):pick(id)),()=>{const i=photos.indexOf(id);if(i>=0)photos.splice(i,1)}));
    for(const p of pending)if(!els.has(p)){const e=h('div',{class:'us-ph ld',onclick:()=>pick(p)},h('b',{style:'background-image:url('+p.url+')'}));grid.append(cell(p,e,()=>{const i=pending.indexOf(p);if(i>=0)pending.splice(i,1);URL.revokeObjectURL(p.url)}))}
    mark()};
  draw();return{el,draw}}
