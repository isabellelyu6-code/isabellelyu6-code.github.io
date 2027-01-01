'use strict';
/* ============ 回忆里加一页（一段旅行、几天的事）============
   填标题、哪天到哪天、想说的话，这几天的照片自动放进来；点一下照片可以不放 */
const dotDay=d=>d?(+d.slice(0,4))+'.'+(+d.slice(5,7))+'.'+(+d.slice(8)):'';
/* 按住一张照片拖动换顺序。拖的那张不离开原位（iPhone 会断掉触摸），只挪别的 */
function dragSort(grid,onDone){
  let el=null,ghost=null,timer=0,x=0,y=0,sx=0,sy=0,ox=0,oy=0,on=false,raf=0,moved=false,until=0;
  const sc=()=>grid.closest('.page-content');
  const swap=()=>{
    const t=document.elementFromPoint(x,y),o=t&&t.closest('.us-ph');if(!o||o===el||o.parentNode!==grid||o._mv>Date.now())return;
    const a=[...grid.children],i=a.indexOf(el),j=a.indexOf(o),lo=Math.min(i,j),hi=Math.max(i,j),part=a.slice(lo,hi+1).filter(e=>e!==el),was=part.map(e=>e.getBoundingClientRect());
    if(j>i)part.forEach(e=>grid.insertBefore(e,el));else{let ref=el.nextSibling;part.forEach(e=>grid.insertBefore(e,ref))}
    moved=true;part.forEach((e,k)=>{const r=e.getBoundingClientRect();e._mv=Date.now()+190;e.animate([{transform:'translate('+(was[k].left-r.left)+'px,'+(was[k].top-r.top)+'px)'},{transform:'none'}],{duration:180,easing:'ease-out'})})};
  const loop=()=>{if(!on)return;const p=sc();if(p){const r=p.getBoundingClientRect(),v=y<r.top+130?-1:y>r.bottom-90?1:0;if(v)p.scrollTop+=v*9}
    ghost.style.transform='translate3d('+(x-ox)+'px,'+(y-oy)+'px,0) scale(1.08)';swap();raf=requestAnimationFrame(loop)};
  const lift=()=>{on=true;const r=el.getBoundingClientRect();ox=x-r.left;oy=y-r.top;ghost=h('div',{class:'pg-ghost',style:'width:'+r.width+'px;height:'+r.height+'px;background-image:'+(el.firstChild.style.backgroundImage||'none').replace(/"/g,"'")});document.body.append(ghost);el.classList.add('lift');raf=requestAnimationFrame(loop)};
  const down=(t,px,py)=>{const e=t.closest&&t.closest('.us-ph');if(!e||on)return;el=e;x=sx=px;y=sy=py;moved=false;clearTimeout(timer);timer=setTimeout(lift,260)};
  const go=(px,py,e)=>{if(!el)return;x=px;y=py;if(on){if(e.cancelable)e.preventDefault()}else if(Math.hypot(px-sx,py-sy)>8){clearTimeout(timer);el=null}};
  const up=()=>{clearTimeout(timer);if(on){on=false;until=Date.now()+350;cancelAnimationFrame(raf);const g=ghost,e=el,r=e.getBoundingClientRect();g.style.transition='transform .18s ease-out';g.style.transform='translate3d('+r.left+'px,'+r.top+'px,0)';setTimeout(()=>{g.remove();e.classList.remove('lift')},180);if(moved)onDone([...grid.children].map(q=>q.dataset.id))}el=null};
  grid.addEventListener('touchstart',e=>{if(e.touches.length===1)down(e.target,e.touches[0].clientX,e.touches[0].clientY);else up()},{passive:true});
  grid.addEventListener('touchmove',e=>go(e.touches[0].clientX,e.touches[0].clientY,e),{passive:false});
  grid.addEventListener('touchend',up);grid.addEventListener('touchcancel',up);
  grid.addEventListener('contextmenu',e=>e.preventDefault());
  grid.addEventListener('mousedown',e=>{if(Date.now()<until||e.button)return;down(e.target,e.clientX,e.clientY);const mv=q=>go(q.clientX,q.clientY,q),end=()=>{up();removeEventListener('mousemove',mv);removeEventListener('mouseup',end)};addEventListener('mousemove',mv);addEventListener('mouseup',end)});
  grid.addEventListener('click',e=>{if(Date.now()<until){e.stopPropagation();e.preventDefault()}},true);
}
/* 排过的按排的来，后来新加的接在后面、按日期 */
function byOrder(order){const at=new Map((order||[]).map((id,i)=>[DUP.m[id]||id,i])),n=id=>{const v=at.get(DUP.m[id]||id);return v==null?1e9:v};return(a,b)=>n(a)-n(b)}
function openPage(ci,after){
  const fresh=ci==null,st=S.story||{id:'main',chapters:[]},c=fresh?{}:st.chapters[ci],E=st.ending||{},tdy=todayStr();
  const ago=E.trip&&E.trip<=tdy&&dayNum(tdy)-dayNum(E.trip)<45?E.trip:'';
  const shift7=new Date(Date.parse(tdy+'T00:00:00Z')-6*864e5).toISOString().slice(0,10);
  const title=h('input',{type:'text',maxlength:24,value:c.title||'',placeholder:'给这一页起个名字'}),
    from=h('input',{type:'date',value:c.from||ago||shift7}),to=h('input',{type:'date',value:c.to||c.from||tdy}),
    text=h('textarea',{style:'min-height:150px',placeholder:'去了哪里，发生了什么，哪一刻最想记住\n\n每一行会单独成一段'},(c.lines||[]).join('\n')),
    et=h('input',{type:'text',value:E.title||'',placeholder:'最后一页的标题'}),el=h('textarea',{style:'min-height:90px',placeholder:'最后一页想说的话'},(E.lines||[]).join('\n'));
  const skip=new Set(c.skip||[]),own=(c.imgs||[]).slice(),head=h('div',{class:'pad-h'}),grid=h('div',{class:'pad-g'}),wrap=h('div',{class:'pad pg-pad'},head,grid);
  let order=c.order||null;const all0=()=>{const a=from.value,b=to.value||a;return a?allPhotos().filter(p=>(p.day>=a&&p.day<=b)||own.includes(p.id)).sort((x,y)=>x.day.localeCompare(y.day)||x.c-y.c):[]};
  const inRange=()=>{const f=byOrder(order);return order?all0().sort((p,q)=>f(p.id,q.id)):all0()};
  const count=L=>{const n=L.filter(p=>!skip.has(p.id)).length;head.replaceChildren(h('b',{},L.length?'放进 '+n+' 张照片':'这几天还没有照片'),order?h('a',{href:'#',onclick:tap(()=>{order=null;draw()})},'恢复按日期排'):h('span',{},L.length?'点一下不放 · 按住拖动换顺序':'先从手机里加'))};
  const draw=()=>{const L=inRange();count(L);grid.replaceChildren(...L.map(p=>{const e=photoEl(p.id,()=>{skip.has(p.id)?skip.delete(p.id):skip.add(p.id);e.classList.toggle('off',skip.has(p.id));count(L)});e.classList.toggle('off',skip.has(p.id));return e}))};
  dragSort(grid,ids=>{order=ids;count(inRange())});
  from.onchange=()=>{if(to.value&&to.value<from.value)to.value=from.value;draw()};to.onchange=draw;
  /* 写到一半网页被刷掉了，再打开还在 */
  const dk='orbit-pg'+(fresh?'':ci),keep=()=>{try{sessionStorage.setItem(dk,JSON.stringify([title.value,text.value,from.value,to.value]))}catch(e){}};
  try{const d=JSON.parse(sessionStorage.getItem(dk)||'null');if(d)[title.value,text.value,from.value,to.value]=d}catch(e){}
  for(const e of [title,text,from,to])e.addEventListener('input',keep);
  let busy=false;
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    if(busy)return;
    if(!title.value.trim()){toast('先起个标题');title.focus();return}
    if(!from.value){toast('先选哪天开始');return}
    const a=from.value,b=to.value&&to.value>=a?to.value:a,old=S.story;
    const o=Object.assign({},c,{trip:true,title:title.value.trim(),date:dotDay(a)+(b>a?' – '+dotDay(b):''),from:a,to:b,theme:c.theme||'aurora',imgs:own.filter(id=>!skip.has(id)),lines:text.value.split('\n').map(t=>t.trim()).filter(Boolean),skip:withTwins([...skip])});if(order)o.order=order;else delete o.order;
    const n=JSON.parse(JSON.stringify(st));n.chapters=n.chapters||[];const at=fresh?n.chapters.length:ci;
    if(fresh)n.chapters.push(o);else n.chapters[ci]=Object.assign(o,{notes:n.chapters[ci].notes});
    if(ago)n.ending=Object.assign({},n.ending,{title:et.value.trim(),lines:el.value.split('\n').map(t=>t.trim()).filter(Boolean)});
    busy=true;save.textContent='存着…';
    try{S.story=n;await saveStory()}catch(e){S.story=old;busy=false;save.textContent='保存';toast('没存上：'+(e.message||e));return}
    try{sessionStorage.removeItem(dk)}catch(e){}
    p.close();UI.render();setTimeout(()=>after?after(at):openStory(at+1),380)})},'保存');
  const acts=[h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>bulkImport(ids=>{const a=from.value,b=to.value||a,day=new Map(rawPhotos().map(p=>[p.id,p.day]));for(const id of ids){skip.delete(id);const d=day.get(id);if(!(d>=a&&d<=b)&&!own.includes(id))own.push(id)}draw()},()=>[from.value||tdy,to.value||from.value||tdy]))},'＋ 从手机加照片')];
  const body=h('div',{},list(row('标题',title),row('从哪天',from),row('到哪天',to)),list(row('想说的话',text)),h('div',{class:'block'},acts),wrap,
    ago&&[h('div',{class:'block-title'},'顺便改改最后一页'),list(row('标题',et),row('正文（每行一段）',el)),foot('最后一页原来写的是出发之前的话。不想改就不用动。')],
    !fresh&&h('div',{class:'block'},h('a',{class:'button button-tonal button-round',href:'#',style:'margin-bottom:10px',onclick:tap(()=>{p.close();setTimeout(()=>editChapter(ci,after?()=>after(ci):()=>{}),380)})},'颜色、配乐、引用、顺序'),
      h('a',{class:'button button-round color-red',href:'#',onclick:tap(()=>confirmDel('删掉这一页？照片还在相册里。',async()=>{const n=JSON.parse(JSON.stringify(S.story));n.chapters.splice(ci,1);const old=S.story;try{S.story=n;await saveStory()}catch(e){S.story=old;toast('没删成：'+(e.message||e));return}p.close();UI.render();if(after)setTimeout(()=>after(Math.max(0,ci-1)),380)}))},'删除这一页')));
  const p=popup({title:fresh?'加一页':'编辑这一页',cls:'us-over',right:save,body});
  draw();
}
