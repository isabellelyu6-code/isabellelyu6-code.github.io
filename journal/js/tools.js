/* ---------- right-click / long-press menu ---------- */
function ctxMenu(x,y,items){ctxClose();const m=document.createElement('div');m.className='ctx';m.setAttribute('role','menu');
  m.innerHTML=items.map((it,i)=>it==='-'?'<hr>':`<button role="menuitem" data-ci="${i}" class="${it.danger?'danger':''}">${it.icon?`<span class="ci">${it.icon}</span>`:''}${it.label}${it.hint?`<kbd>${it.hint}</kbd>`:''}</button>`).join('');
  document.body.appendChild(m);const r=m.getBoundingClientRect();m.style.left=Math.max(8,Math.min(x,innerWidth-r.width-8))+'px';m.style.top=Math.max(8,Math.min(y,innerHeight-r.height-8))+'px';
  m.addEventListener('click',e=>{const b=e.target.closest('[data-ci]');if(!b)return;const it=items[+b.dataset.ci];ctxClose();it.act&&it.act()});
  m.querySelector('button')?.focus({preventScroll:true});
  m.addEventListener('keydown',e=>{const bs=[...m.querySelectorAll('button')],i=bs.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();bs[(i+1)%bs.length].focus()}if(e.key==='ArrowUp'){e.preventDefault();bs[(i-1+bs.length)%bs.length].focus()}})}
function ctxClose(){document.querySelectorAll('.ctx').forEach(x=>x.remove())}
addEventListener('pointerdown',e=>{if(!e.target.closest('.ctx'))ctxClose()},true);addEventListener('scroll',ctxClose,true);addEventListener('resize',ctxClose);
addEventListener('keydown',e=>{if(e.key==='Escape')ctxClose()});
async function copyText(t,msg){try{await navigator.clipboard.writeText(t);toast(msg||'已复制')}catch(e){toast('复制不了')}}
/* long press (touch) opens the same menu */
function onLongPress(root,sel,fn){let T=null,sx=0,sy=0;root.addEventListener('touchstart',e=>{const el=e.target.closest(sel);if(!el)return;const t=e.touches[0];sx=t.clientX;sy=t.clientY;T=setTimeout(()=>{T=null;LP=Date.now();try{navigator.vibrate&&navigator.vibrate(10)}catch(_){}fn(el,sx,sy)},480)},{passive:true});
  root.addEventListener('touchmove',e=>{if(!T)return;const t=e.touches[0];if(Math.hypot(t.clientX-sx,t.clientY-sy)>8){clearTimeout(T);T=null}},{passive:true});
  root.addEventListener('touchend',()=>{clearTimeout(T);T=null})}
let LP=0;document.addEventListener('click',e=>{if(Date.now()-LP<600){e.preventDefault();e.stopPropagation()}},true);

const ICN={open:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/></svg>',fav:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l2.4 5 5.4.7-4 3.7 1 5.4L12 16.3 7.2 18.8l1-5.4-4-3.7 5.4-.7z" fill="currentColor"/></svg>',unfav:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l2.4 5 5.4.7-4 3.7 1 5.4L12 16.3 7.2 18.8l1-5.4-4-3.7 5.4-.7z"/></svg>',add:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',copy:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5H4v12h4"/></svg>',sel:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/></svg>',del:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',edit:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 4.5l4 4L9 19H5v-4z"/></svg>',up:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',down:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',hide:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 6.2A9.6 9.6 0 0 1 12 6c5 0 8.5 4.5 9 6-.3.9-1.3 2.4-2.9 3.8M6.5 7.6C4.6 8.9 3.4 10.7 3 12c.5 1.5 4 6 9 6 1.4 0 2.7-.3 3.8-.9"/><path d="M9.9 10a3 3 0 0 0 4.1 4.1"/></svg>',tl:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6h14M5 12h10M5 18h6"/></svg>',tag:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8.5" cy="8.5" r="1.3"/></svg>'};
function delEntry(e){S.entries=S.entries.filter(x=>x!==e);render();let undone=false;
  const T=setTimeout(async()=>{if(undone)return;try{await Store.del('entries',e.id);verDrop(e.id);for(const p of e.photos)await Store.del('photos',p);for(const f of e.files||[])await Store.del('photos',f.id)}catch(err){toast('删除失败')}},6500);
  toastAct(`已删除${e.title?'：'+e.title:''}`,'撤销',()=>{undone=true;clearTimeout(T);if(!S.entries.includes(e))S.entries.push(e);render()})}
function entryMenu(e,cx,cy){ctxMenu(cx,cy,[
  {icon:ICN.edit,label:'编辑',act:()=>openEditor(e)},
  {icon:e.fav?ICN.unfav:ICN.fav,label:e.fav?'取消收藏':'收藏',act:async()=>{e.fav=!e.fav;render();try{await Store.put('entries',structuredClone(e))}catch(err){toast('保存失败')}}},
  {icon:ICN.tag,label:'分区…',act:()=>entryNbs(e)},
  {icon:ICN.tl,label:'历史版本…',act:()=>verModal(e)},
  {icon:ICN.copy,label:'复制文字',act:()=>copyText((e.title?e.title+'\n\n':'')+e.body)},
  {icon:ICN.sel,label:'多选',act:()=>{S.sel=new Set([e.id]);render();renderSel()}},
  '-',{icon:ICN.del,label:'删除',danger:true,act:()=>delEntry(e)}])}
const nbSibs=n=>{const p=nbPar(n);return p?nbKids(p.id):nbTops()};
function nbReorder(){S.notebooks.forEach((n,k)=>{if(n.order!==k){n.order=k;saveNb(n)}})}
function moveNb(nb,d){const L=nbSibs(nb),o=L[L.indexOf(nb)+d];if(!o)return;const a=S.notebooks.indexOf(nb),b=S.notebooks.indexOf(o);[S.notebooks[a],S.notebooks[b]]=[S.notebooks[b],S.notebooks[a]];nbReorder();render()}
/* buttons for choosing partitions: the small ones stand under their big one */
function nbPicks(attr,on){const B=n=>`<button type="button" ${attr}="${esc(n.id)}" style="--c:${esc(n.color)}" aria-pressed="${on(n.id)}">${nbLabel(n)}</button>`;const T=nbTops();
  return T.filter(n=>!nbKids(n.id).length).map(B).join('')+T.filter(n=>nbKids(n.id).length).map(n=>`<div class="nbpg">${B(n)}<div class="nbpk">${nbKids(n.id).map(B).join('')}</div></div>`).join('')}
/* choose which partitions stand under a big one; without nb: make 旅游, with the likely trips already ticked */
const TRIPY=n=>/游记|旅|日本|关西|新疆|北平|北欧|中原|欧洲|大阪|东京|京都/.test(n.name)||['plane','camera','mountain','anchor'].includes(nbIconKey(n));
function nbGroupPick(nb){const L=S.notebooks.filter(n=>n!==nb&&!nbKids(n.id).length&&(!nbPar(n)||nb&&n.parent===nb.id)),pick=new Set(L.filter(n=>nb&&nbKids(nb.id).length?n.parent===nb.id:TRIPY(n)).map(n=>n.id));
  modal(`<h3>「${esc(nb?nb.name:'旅游')}」里放哪些？</h3><div class="ednbs">${L.map(n=>`<button type="button" data-sn="${esc(n.id)}" style="--c:${esc(n.color)}" aria-pressed="${pick.has(n.id)}">${nbLabel(n)}</button>`).join('')}</div><div class="row"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">${nb?'保存':'建好'}</button></div>`);
  $('#modalBox').onclick=e=>{const b=e.target.closest('[data-sn]');if(b){const id=b.dataset.sn;pick.has(id)?pick.delete(id):pick.add(id);b.setAttribute('aria-pressed',pick.has(id));return}
    const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='ok'&&!nb&&!pick.size)return toast('先点选分区');$('#modalBox').onclick=null;closeModal();if(a!=='ok')return;
    trNew=null;S.settings.travelAuto=1;Store.put('meta',S.settings).catch(()=>{});const save=n=>Store.put('notebooks',structuredClone(n)).catch(()=>toast('保存失败'));let g=nb;
    if(!g){g=nbById('grp-travel');if(!g){g={id:'grp-travel',name:'旅游',icon:'mountain',color:COLORS[2]||COLORS[0],created:Date.now()};const i=S.notebooks.findIndex(n=>pick.has(n.id));S.notebooks.splice(i<0?S.notebooks.length:i,0,g)}}
    for(const n of L){const want=pick.has(n.id)?g.id:undefined;if((n.parent||undefined)!==want){if(want)n.parent=want;else delete n.parent}save(n)}
    S.notebooks.forEach((n,k)=>{if(n.order!==k){n.order=k;if(n!==g)save(n)}});save(g);render();if(!nb)toast(`已建好「${g.name}」，里面 ${pick.size} 个`)}}
/* 旅游 is made by itself: shown at once on any connection, stored as soon as the cloud's data has been read.
   Done once per account (settings.travelAuto), so deleting it later sticks. */
let trNew=null,trT=null;
function autoTravel(){if(!S.account||S.settings.travelAuto||nbById('grp-travel'))return;const K=S.notebooks.filter(n=>TRIPY(n)&&!nbPar(n)&&!nbKids(n.id).length);if(!K.length)return;
  const i=Math.min(1,S.notebooks.indexOf(K[0]));/* right after the first partition, so it is in sight on a phone */trNew={id:'grp-travel',name:'旅游',icon:'mountain',color:COLORS[2]||COLORS[0],created:Date.now(),order:i};S.notebooks.splice(i,0,trNew);for(const n of K)n.parent='grp-travel';if(!trT)trT=setTimeout(keepTravel,1500)}
async function keepTravel(){trT=null;if(!S.account||!trNew||nbById('grp-travel')!==trNew)return;
  if(S.mode==='supa'&&!SBRAW.fresh){trT=setTimeout(keepTravel,4000);return}
  S.notebooks.forEach((n,k)=>{n.order=k});trNew=null;S.settings.travelAuto=1;for(const n of S.notebooks)await Store.put('notebooks',structuredClone(n)).catch(()=>{});await Store.put('meta',S.settings).catch(()=>{});
  toast(`已建好「旅游」，里面 ${nbKids('grp-travel').length} 个。长按它可以改`,5000)}
/* settings: one list; tap a row to edit, drag the dots to reorder (a big partition moves with its small ones) */
function nbListHtml(){const c=nbCounts(),fold=nbFold(),grip='<span class="nbgrip" aria-label="拖动排序"><svg viewBox="0 0 24 24"><path d="M9 7h.01M15 7h.01M9 12h.01M15 12h.01M9 17h.01M15 17h.01"/></svg></span>';
  const row=(n,x='')=>`<div class="nbrw" style="--c:${esc(n.color)}"><button class="nbm" data-nbedit="${esc(n.id)}"><span class="ico">${nbIco(n)}</span><span class="nm">${esc(n.name)}</span><em>${c[n.id]||0}</em></button>${x}${grip}</div>`;
  return `<div class="nblist" data-nblist>${nbTops().map(n=>{const K=nbKids(n.id),o=!fold.includes(n.id);return `<div class="nbblk" data-nid="${esc(n.id)}">${row(n,K.length?`<button class="nbfo" data-nbfold="${esc(n.id)}" aria-expanded="${o}" aria-label="${o?'收起':'展开'}"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>`:'')}${K.length?`<div class="nbsubl" data-nblist ${o?'':'hidden'}>${K.map(k=>`<div class="nbblk" data-nid="${esc(k.id)}">${row(k)}</div>`).join('')}</div>`:''}</div>`}).join('')}</div>`}
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('.nbgrip');if(!g||e.button)return;e.preventDefault();const blk=g.closest('.nbblk'),box=blk.parentNode;blk.classList.add('drag');let y=e.clientY,raf=0;
  const place=()=>{let ref=null;for(const r of box.children){if(r===blk)continue;const b=r.getBoundingClientRect();if(y<b.top+b.height/2){ref=r;break}}if((ref||null)!==blk.nextElementSibling)box.insertBefore(blk,ref)};
  const tick=()=>{const m=90,v=y<m?-(m-y)/7:y>innerHeight-m-40?(y-innerHeight+m+40)/7:0;if(v){scrollBy(0,v);place()}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
  const mv=ev=>{if(ev.pointerId!==e.pointerId)return;y=ev.clientY;place()};
  const up=ev=>{if(ev.pointerId!==e.pointerId)return;cancelAnimationFrame(raf);['pointermove','pointerup','pointercancel'].forEach((n,i)=>document.removeEventListener(n,i?up:mv));blk.classList.remove('drag');if(!blk.isConnected)return;
    const L=[...document.querySelectorAll('.nblist .nbblk')].map(x=>x.dataset.nid),at=n=>{const i=L.indexOf(n.id);return i<0?1e4:i};S.notebooks.sort((p,q)=>at(p)-at(q));nbReorder();render()};
  ['pointermove','pointerup','pointercancel'].forEach((n,i)=>document.addEventListener(n,i?up:mv))});
function nbMenu(nb,cx,cy){const sib=nbSibs(nb),i=sib.indexOf(nb),move=d=>moveNb(nb,d);
  ctxMenu(cx,cy,[{icon:ICN.open,label:'打开',act:()=>{S.nb=nb.id;S.view='journal';render()}},
   {icon:ICN.edit,label:'重命名 / 换图标…',act:()=>nbEdit(nb)},
   (nbKids(nb.id).length||nb.id==='grp-travel')&&{icon:ICN.tag,label:'选小分区…',act:()=>nbGroupPick(nb)},
   {icon:ICN.tl,label:'按时间线添加日记…',act:()=>fillFromTimeline(nb)},
   {icon:ICN.open,label:'导出这个分区（PDF / Word）…',act:()=>{S.nb=nb.id;render();exportModal()}},
   i>0&&{icon:ICN.up,label:'上移',act:()=>move(-1)},i<sib.length-1&&{icon:ICN.down,label:'下移',act:()=>move(1)},
   '-',S.notebooks.length>1&&{icon:ICN.del,label:'删除分区',danger:true,act:()=>delNotebook(nb.id)}].filter(Boolean))}
function nbEdit(nb){let color=nb.color,ik=nbIconKey(nb);modal(`<h3>编辑分区</h3><div class="field"><label>图标</label><div class="icgrid" id="neI">${Object.keys(NBI).map(k=>`<button type="button" data-ik="${k}" aria-pressed="${nbIconKey(nb)===k}" aria-label="${k}">${nbSvg(k,20)}</button>`).join('')}<button type="button" data-ik="" aria-pressed="${!nbIconKey(nb)}" aria-label="不要图标" class="none">—</button></div></div>
  <div class="field"><label for="neN">名字</label><input type="text" id="neN" value="${esc(nb.name)}"></div><div class="swatches" id="neC">${COLORS.map(c=>`<button class="sw" style="background:${c}" data-c="${c}" aria-pressed="${c===color}" aria-label="颜色"></button>`).join('')}</div>
  ${nbKids(nb.id).length?'':`<div class="field"><label for="neP">放在哪个大分区下</label><select id="neP"><option value="">不放</option>${nbTops().filter(n=>n!==nb).map(n=>`<option value="${esc(n.id)}" ${nb.parent===n.id?'selected':''}>${esc(n.name)}</option>`).join('')}</select></div>`}
  <div class="row">${S.notebooks.length>1?'<button class="btn danger sp" data-a="del">删除分区</button>':''}<button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">保存</button></div>`);
  $('#modalBox').onclick=e=>{const ib=e.target.closest('[data-ik]');if(ib){ik=ib.dataset.ik;$('#neI').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===ib));return}const sw=e.target.closest('.sw');if(sw){color=sw.dataset.c;$('#neC').querySelectorAll('.sw').forEach(b=>b.setAttribute('aria-pressed',b===sw));return}
    const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;const nm=$('#neN').value.trim().slice(0,30),ic=ik,pa=$('#neP')?$('#neP').value:null;$('#modalBox').onclick=null;closeModal();if(a==='del')return delNotebook(nb.id);if(a!=='ok')return;
    nb.name=nm||nb.name;nb.icon=ic;nb.color=color;if(pa!==null){if(pa)nb.parent=pa;else delete nb.parent}Store.put('notebooks',structuredClone(nb)).catch(()=>toast('保存失败'));render()}}
function jCtx(t,cx,cy){const c=t.closest('.card[data-open]');if(c){const e=S.entries.find(x=>x.id===c.dataset.open);if(e){entryMenu(e,cx,cy);return true}}
  const nbb=t.closest('[data-nb]');if(nbb&&nbb.dataset.nb!=='all'){const nb=nbById(nbb.dataset.nb);if(nb){nbMenu(nb,cx,cy);return true}}
  if(t.closest('.jside')){ctxMenu(cx,cy,[{icon:ICN.hide,label:'收起右边的概览',act:()=>toggleAside(false)}]);return true}
  return false}
document.addEventListener('contextmenu',e=>{if(e.shiftKey||!S.account)return;if(e.target.closest('#editor,#modal,input,textarea'))return;if(jCtx(e.target,e.clientX,e.clientY))e.preventDefault()});
onLongPress(document,'.card[data-open],.nbtab[data-nb],.rail .nb[data-nb]',(el,x,y)=>{if(!S.sel)jCtx(el,x,y)});
function asideOn(){try{return localStorage.getItem('lyra-aside')!=='0'}catch(e){return true}}
function toggleAside(on){try{localStorage.setItem('lyra-aside',on?'1':'0')}catch(e){}render()}
function edNbOpen(){try{return localStorage.getItem('lyra-ednbs')==='1'}catch(e){return false}}
function edNbSum(){const L=nbsOf(S.ed).map(nbById).filter(Boolean);return `<span>分区</span><b>${L.map(n=>nbLabel(n)).join('、')||'未选'}</b><i>${edNbOpen()?'收起 ▴':'更改 ▾'}</i>`}
/* entries whose title starts with a date: move them to that day (keeping the time) */
function titleDate(e){const t=String(e.title||'').trim();let m=t.match(/^(\d{4})\s*[.\/\-年_]\s*(\d{1,2})\s*[.\/\-月_]\s*(\d{1,2})/),y,mo,d;
  if(m){y=+m[1];mo=+m[2];d=+m[3]}else if((m=t.match(/^(\d{4})(\d{2})(\d{2})(?!\d)/))){y=+m[1];mo=+m[2];d=+m[3]}
  else if((m=t.match(/^(\d{1,2})\s*[.\/月]\s*(\d{1,2})(?!\d)/))){mo=+m[1];d=+m[2];y=+e.date.slice(0,4);const c=new Date(y,mo-1,d),ed=parseDate(e.date.slice(0,10));if(c-ed>45*864e5)y--;}
  else return null;
  if(mo<1||mo>12||d<1||d>31||y<1990||y>2100)return null;const dt=new Date(y,mo-1,d);if(dt.getMonth()!==mo-1)return null;return dayKey(dt)}
function fixDates(){const ch=S.entries.map(e=>[e,titleDate(e)]).filter(([e,k])=>k&&k!==e.date.slice(0,10));
  if(!ch.length)return toast('标题里的日期都已经对上了');
  modal(`<h3>按标题日期改时间</h3><p class="muted" style="margin:0 0 8px">${ch.length} 篇的日期和标题不一样，会改成标题里的日期（几点几分不变）。</p><div class="tlist">${ch.slice(0,200).map(([e,k])=>`<div class="tl"><b>${esc(e.title)}</b><span>${e.date.slice(0,10).replace(/-/g,'/')} → ${k.replace(/-/g,'/')}</span></div>`).join('')}</div><div class="row"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">全部改好</button></div>`);
  $('#modalBox').onclick=async ev=>{const a=ev.target.closest('[data-a]')?.dataset.a;if(!a)return;$('#modalBox').onclick=null;closeModal();if(a!=='ok')return;let n=0;
    for(const [e,k] of ch){e.date=k+e.date.slice(10);try{await Store.put('entries',structuredClone(e));n++}catch(err){}if(n%25===0)toast(`正在改… ${n}/${ch.length}`)}
    render();toast(`改好了 ${n} 篇`,4000)}}
function entryNbs(e){const pick=new Set(nbsOf(e));
  modal(`<h3>放在哪些分区？</h3><p class="muted" style="margin:0 0 6px">${esc(e.title||snippet(e.body,[]).slice(0,30)||'')}</p><div class="ednbs">${nbPicks('data-sn',id=>pick.has(id))}</div><div class="row"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">保存</button></div>`);
  $('#modalBox').onclick=async ev=>{const b=ev.target.closest('[data-sn]');if(b){const id=b.dataset.sn;pick.has(id)?pick.delete(id):pick.add(id);b.setAttribute('aria-pressed',pick.has(id));return}
    const a=ev.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='no'){$('#modalBox').onclick=null;return closeModal()}
    if(!pick.size)return toast('至少选一个分区');$('#modalBox').onclick=null;closeModal();
    const L=[...pick].sort((x,y)=>(x===e.nb?-1:y===e.nb?1:0));e.nb=L[0];e.also=L.slice(1);render();
    try{await Store.put('entries',structuredClone(e));toast('分区已更新')}catch(err){toast('保存失败')}}}
/* ---------- multi-select: add many entries to partitions at once ---------- */
function renderSel(){let bar=$('#selbar');if(!S.sel||S.view!=='journal'){bar&&bar.remove();return}
  if(!bar){bar=document.createElement('div');bar.id='selbar';bar.className='selbar';document.body.appendChild(bar);
    bar.onclick=e=>{const a=e.target.closest('[data-sa]')?.dataset.sa;if(!a)return;
      if(a==='all'){visible().forEach(x=>S.sel.add(x.id));render();renderSel()}
      else if(a==='none'){S.sel=null;render();renderSel()}
      else if(S.sel.size)selModal(a)}}
  bar.innerHTML=`<span>已选 <b>${S.sel.size}</b> 篇</span><button class="btn line" data-sa="all">全选当前</button><button class="btn pri" data-sa="add">加入分区</button><button class="btn line" data-sa="move">移到分区</button><button class="btn line" data-sa="rm">移出分区</button><button class="btn line" data-sa="none">完成</button>`}
function selModal(mode){const T={add:'加入哪些分区？（原来的分区保留）',move:'移到哪些分区？（原来的分区会去掉）',rm:'从哪些分区移出？'}[mode];const pick=new Set();
  modal(`<h3>${T}</h3><div class="ednbs" id="selNbs">${nbPicks('data-sn',()=>false)}</div><div class="row"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">确定</button></div>`);
  $('#modalBox').onclick=async e=>{const b=e.target.closest('[data-sn]');if(b){const id=b.dataset.sn;pick.has(id)?pick.delete(id):pick.add(id);b.setAttribute('aria-pressed',pick.has(id));return}
    const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='no'){$('#modalBox').onclick=null;return closeModal()}
    if(!pick.size)return toast('先点选分区');$('#modalBox').onclick=null;closeModal();let n=0,skip=0;
    for(const id of S.sel){const en=S.entries.find(x=>x.id===id);if(!en)continue;let L=nbsOf(en);
      if(mode==='add')L=[...L,...pick].filter((x,i,a)=>a.indexOf(x)===i);else if(mode==='move')L=[...pick];else{L=L.filter(x=>!pick.has(x));if(!L.length){skip++;continue}}
      en.nb=L[0];en.also=L.slice(1);try{await Store.put('entries',structuredClone(en));n++}catch(err){}}
    S.sel=new Set();render();renderSel();toast(`改好了 ${n} 篇`+(skip?`（${skip} 篇只剩这一个分区，没移出）`:''))}}
/* partition map: {notebooks:[{name,icon,color}], dated:'name', assign:[{nb,date,text}]} */
async function importMap(o){let made=0,set=0,miss=[];const byName=n=>S.notebooks.find(x=>x.name===n);
  if(o.rename)for(const [from,to] of Object.entries(o.rename)){const nb=byName(from);if(nb&&!byName(to)){nb.name=to;await Store.put('notebooks',structuredClone(nb))}}
  for(const [i,n] of (o.notebooks||[]).entries()){let nb=byName(n.name);if(!nb){nb={id:uid(),name:String(n.name).slice(0,30),color:COLORS.includes(n.color)?n.color:COLORS[i%COLORS.length],created:Date.now(),order:i};S.notebooks.push(nb);made++}nb.icon=n.icon||nb.icon||'';nb.order=i;await Store.put('notebooks',structuredClone(nb))}
  S.notebooks.sort((a,b)=>(a.order??99)-(b.order??99));
  const add=(e,nb)=>{const L=nbsOf(e);if(!L.includes(nb.id))L.push(nb.id);e.nb=L[0];e.also=L.slice(1);e._t=1};
  const clean=t=>String(t||'').replace(/[^\u4e00-\u9fff\u3040-\u30ffA-Za-z0-9]/g,'');
  const bi=t=>{const s=clean(t),B=new Set();for(let i=0;i<s.length-1;i++)B.add(s.slice(i,i+2));return B};
  if(o.dated){const nb=byName(o.dated);if(nb)for(const e of S.entries)if(isDateTitle(e.title))add(e,nb)}
  const EB=S.entries.map(e=>[e,bi((e.title||'')+(e.body||''))]);const hit={};
  for(const r of o.assign||[]){const nb=byName(r.nb);if(!nb)continue;const tb=bi(r.text);if(tb.size<12){miss.push(r);continue}
    let best=null,bs=0,second=0;for(const [e,B] of EB){if(r.date&&e.date.slice(0,10)!==r.date)continue;let k=0;for(const x of tb)if(B.has(x))k++;const v=k/tb.size;if(v>bs){second=bs;bs=v;best=e}else if(v>second)second=v}
    const th=o.loose?.4:.5;
    if(best&&bs>=th&&bs-second>=.15){add(best,nb);const key=nb.id+best.id;if(!hit[key]){hit[key]=1;set++}}
    else if(o.loose&&best&&bs>=.5){for(const [e,B] of EB){let k=0;for(const x of tb)if(B.has(x))k++;if(k/tb.size>=bs-.06){add(e,nb);const key=nb.id+e.id;if(!hit[key]){hit[key]=1;set++}}}}
    else miss.push(r)}
  if(o.cleanup){for(const name of o.cleanup){const nb=byName(name);if(nb&&!S.entries.some(e=>inNb(e,nb.id)&&!e._t)){/* keep */}}}
  for(const e of S.entries)if(e._t){delete e._t;if(o.drop){const rm=o.drop.map(byName).filter(Boolean).map(n=>n.id);const L=nbsOf(e).filter(x=>!rm.includes(x));if(L.length){e.nb=L[0];e.also=L.slice(1)}}await Store.put('entries',structuredClone(e)).catch(()=>{})}
  render();window.__lastMap={made,set,miss:miss.length,missed:miss.slice(0,40)};toast(`分区表：新建 ${made} 个分区，对上 ${set} 篇${miss.length?`，${miss.length} 条没对上`:''}`,6000)}
/* ---------- notebooks ---------- */
async function newNotebook(){
  modal(`<h3>新建分区</h3><div class="field"><label for="nbN">名字</label><input type="text" id="nbN" placeholder="名字"></div><div class="swatches" id="nbSw">${COLORS.map((c,i)=>`<button class="sw" style="background:${c}" data-c="${c}" aria-pressed="${i===1}" aria-label="颜色"></button>`).join('')}</div><div class="row"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">创建</button></div>`);
  let color=COLORS[1];setTimeout(()=>$('#nbN')?.focus(),50);
  $('#modalBox').onclick=async e=>{const sw=e.target.closest('.sw');if(sw){color=sw.dataset.c;$('#nbSw').querySelectorAll('.sw').forEach(b=>b.setAttribute('aria-pressed',b===sw));return}
    const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='ok'){const name=$('#nbN').value.trim();if(!name)return $('#nbN').focus();const nb={id:uid(),name:name.slice(0,30),color,created:Date.now(),order:S.notebooks.length};const cu=nbById(S.nb),gp=cu&&(nbPar(cu)||(nbKids(cu.id).length?cu:null));if(gp)nb.parent=gp.id;S.notebooks.push(nb);S.nb=nb.id;Store.put('notebooks',nb).catch(()=>toast('保存分区失败'))}
    $('#modalBox').onclick=null;closeModal();render()};
}
const nbSaveT={};
function saveNb(nb){clearTimeout(nbSaveT[nb.id]);nbSaveT[nb.id]=setTimeout(()=>Store.put('notebooks',structuredClone(nb)).catch(()=>toast('保存分区失败')),700)}
async function delNotebook(id){const nb=nbById(id);const n=S.entries.filter(e=>inNb(e,id)).length;const target=S.notebooks.find(x=>x.id!==id);
  if(!(await ask(`删除分区「${nb.name}」？`,n?`这 ${n} 篇日记不会被删除；只在这个分区里的会移到「${target.name}」。`:'这个分区是空的。','删除分区',true)))return;
  for(const k of S.notebooks)if(k.parent===id){delete k.parent;await Store.put('notebooks',structuredClone(k)).catch(()=>{})}S.notebooks=S.notebooks.filter(x=>x.id!==id);if(S.nb===id)S.nb='all';
  for(const e of S.entries)if(inNb(e,id)){const L=nbsOf(e).filter(x=>x!==id);if(!L.length)L.push(target.id);e.nb=L[0];e.also=L.slice(1);await Store.put('entries',structuredClone(e)).catch(()=>{})}
  await Store.del('notebooks',id).catch(()=>{});render();toast('已删除分区')}

/* ---------- import ---------- */
const DATE_RE=/^\s*[#>*\-\s]*(\d{4})\s*[-./年]\s*(\d{1,2})\s*[-./月]\s*(\d{1,2})\s*日?(?:\s*(?:星期|周)[一二三四五六日天])?(?:\s*(\d{1,2})[:：](\d{2}))?\s*[，,:：\-—|]*\s*(.*)$/;
const MD_RE=/^\s*[#>*\-\s]*(\d{1,2})\s*月\s*(\d{1,2})\s*日(?:\s*(?:星期|周)[一二三四五六日天])?\s*[，,:：\-—|]*\s*(.*)$/;
function splitText(text,year,fallback,fallbackTitle){
  const lines=text.replace(/\r\n?/g,'\n').split('\n');const out=[];let cur=null;
  for(const ln of lines){let m=ln.length<80&&ln.match(DATE_RE),d=null,title='';
    if(m){d=new Date(+m[1],+m[2]-1,+m[3],m[4]?+m[4]:21,m[5]?+m[5]:0);title=m[6]}
    else if(ln.length<60&&(m=ln.match(MD_RE))){d=new Date(year,+m[1]-1,+m[2],21,0);title=m[3]}
    if(d&&!isNaN(d)&&d.getMonth()>=0){cur={date:localISO(d),title:title.replace(/^#+\s*/,'').trim().slice(0,60),body:[]};out.push(cur);continue}
    if(!cur){if(!ln.trim())continue;cur={date:localISO(fallback),title:fallbackTitle||'',body:[]};out.push(cur)}
    cur.body.push(ln)}
  return out.map(o=>({...o,body:o.body.join('\n').trim()})).filter(o=>o.body||o.title);
}
async function addImported(items,nb){let n=0;for(const it of items){const e=fixEntry({id:uid(),nb,date:it.date,title:it.title||'',body:it.body||'',created:Date.now(),updated:Date.now()});S.entries.push(e);await Store.put('entries',e);n++}return n}
async function importBackup(obj){let n=0;
  for(const nb of obj.notebooks||[])if(nb&&nb.id&&typeof nb.name==='string'){if(!nbById(nb.id))S.notebooks.push({id:String(nb.id),name:nb.name.slice(0,30),icon:NBI[nb.icon]?nb.icon:[...String(nb.icon||'')].slice(0,2).join(''),color:COLORS.includes(nb.color)?nb.color:COLORS[0],created:nb.created||Date.now(),order:Number.isFinite(nb.order)?nb.order:S.notebooks.length,...(nb.parent?{parent:String(nb.parent)}:{})});await Store.put('notebooks',structuredClone(nbById(nb.id)))}
  for(const p of obj.photos||[])if(p&&p.id&&typeof p.data==='string'&&p.data.startsWith('data:')){await Store.put('photos',{id:String(p.id),data:p.data});S.photos.set(p.id,p.data)}
  for(const r of obj.reports||[])if(r&&typeof r.id==='string'&&r.id.startsWith('rep:')&&typeof r.text==='string'){const rec={id:r.id,text:r.text.slice(0,50000),n:+r.n||0,created:+r.created||Date.now()};S.reports.set(rec.id,rec);await Store.put('meta',rec)}
  for(const raw of obj.entries||[]){if(!raw||!raw.id||typeof raw.date!=='string')continue;const e=fixEntry({...raw,id:String(raw.id),title:String(raw.title||''),body:String(raw.body||''),place:String(raw.place||''),tags:(raw.tags||[]).map(String),photos:(raw.photos||[]).map(String),files:(Array.isArray(raw.files)?raw.files:[]).filter(f=>f&&f.id).map(f=>({id:String(f.id),name:String(f.name||'文件').slice(0,120),size:+f.size||0,type:String(f.type||'').slice(0,80)})),thumbs:Object.fromEntries(Object.entries(raw.thumbs||{}).filter(([,v])=>typeof v==='string'&&v.startsWith('data:image/'))),mood:Number.isInteger(raw.mood)&&raw.mood>=1&&raw.mood<=7?raw.mood:null,fav:!!raw.fav});
    if(!nbById(e.nb))e.nb=S.notebooks[0].id;e.also=e.also.map(String).filter(x=>x!==e.nb&&nbById(x));const i=S.entries.findIndex(x=>x.id===e.id);if(i<0)S.entries.push(e);else S.entries[i]=e;await Store.put('entries',e);n++}
  return n}
async function importFiles(files){
  const nb=$('#impNb')?.value||S.notebooks[0].id,useOcr=$('#impOcr')?.checked;let total=0,fail=0;const before=new Set(S.entries.map(e=>e.id));
  modal(`<h3>正在导入</h3><p class="muted" id="impProg">0 / ${files.length}</p>`);
  for(let i=0;i<files.length;i++){const f=files[i];$('#impProg')&&($('#impProg').textContent=`${i+1} / ${files.length} · ${f.name}`);
    try{
      if(/\.zip$/i.test(f.name)||f.type==='application/zip'||f.type==='application/x-zip-compressed'){total+=await importZip(f,nb,useOcr,(t)=>{$('#impProg')&&($('#impProg').textContent=`${i+1} / ${files.length} · ${t}`)})}
      else if(/\.html?$/i.test(f.name)){if(!/^index\.html?$/i.test(f.name)){const it=parseAppleJournal(await f.text(),f.name,new Date(f.lastModified||Date.now()));if(it){const e=fixEntry({id:uid(),nb,...it.entry,created:Date.now(),updated:Date.now()});S.entries.push(e);await Store.put('entries',e);total++}}}
      else if(/\.json$/i.test(f.name)||f.type==='application/json'){let o=JSON.parse(await f.text());if(o&&o.app==='lyra-backup-enc'){closeModal();o=await openBackup(o);modal(`<h3>正在导入</h3><p class="muted" id="impProg">解密完成，正在恢复…</p>`)}total+=await importBackup(o)}
      else if(f.type.startsWith('image/')){const d=new Date(f.lastModified||Date.now());const e=fixEntry({id:uid(),nb,date:localISO(d),title:'',body:'',created:Date.now(),updated:Date.now()});await attachPhoto(e,f);if(useOcr){try{e.body=await ocr(f)}catch(err){fail++}}S.entries.push(e);await Store.put('entries',e);total++}
      else{const txt=await f.text();const fd=new Date(f.lastModified||Date.now());const items=splitText(txt,fd.getFullYear(),fd,f.name.replace(/\.[^.]+$/,''));total+=await addImported(items,nb)}
    }catch(err){fail++}}
  closeModal();render();toast(`导入了 ${total} 篇${fail?`，${fail} 个文件/识别失败`:''}`,4000);
  const fresh=S.entries.filter(e=>!before.has(e.id)&&!e.ai).map(e=>e.id);if(fresh.length)setTimeout(()=>offerOrganize(fresh),600);
}
function pasteImport(){
  const y=new Date().getFullYear();
  modal(`<h3>粘贴日记</h3><p class="muted">每篇以日期开头。</p>
  <textarea id="pTxt" rows="8" placeholder="2025年11月24日 星期一&#10;今天……&#10;&#10;2025年11月25日&#10;……"></textarea>
  <div class="ed-meta" style="margin-top:8px"><div class="field"><label for="pYear">默认年份</label><input type="number" id="pYear" value="${y}"></div><div class="field"><label for="pNb">分区</label><select id="pNb">${S.notebooks.map(n=>`<option value="${esc(n.id)}">${esc(n.name)}</option>`).join('')}</select></div></div>
  <p class="muted" id="pPrev"></p><div class="row"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">导入</button></div>`);
  const prev=()=>{const it=splitText($('#pTxt').value,+$('#pYear').value||y,new Date(),'');$('#pPrev').textContent=it.length?`会拆成 ${it.length} 篇：${it.slice(0,3).map(x=>x.date.slice(0,10)).join('、')}${it.length>3?'…':''}`:''};
  $('#pTxt').oninput=prev;$('#pYear').oninput=prev;
  $('#modalBox').onclick=async e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;$('#modalBox').onclick=null;
    if(a==='ok'){const it=splitText($('#pTxt').value,+$('#pYear').value||y,new Date(),'');const nb=$('#pNb').value;closeModal();const before=new Set(S.entries.map(e=>e.id));try{const n=await addImported(it,nb);toast(`导入了 ${n} 篇`);const fresh=S.entries.filter(e=>!before.has(e.id)).map(e=>e.id);if(fresh.length)setTimeout(()=>offerOrganize(fresh),600)}catch(err){toast('导入失败')}render()}else closeModal()};
}

/* ---------- Apple Journal export (ZIP or HTML files from 设置 › App › 日记 › 导出) ---------- */
const MONTHS_EN=['january','february','march','april','may','june','july','august','september','october','november','december'];
function parseAppleDate(t){if(!t)return null;let m;
  if((m=t.match(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/)))return new Date(+m[1],+m[2]-1,+m[3],12,0);
  if((m=t.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/))&&MONTHS_EN.indexOf(m[2].toLowerCase())>=0)return new Date(+m[3],MONTHS_EN.indexOf(m[2].toLowerCase()),+m[1],12,0);
  if((m=t.match(/([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})/))&&MONTHS_EN.indexOf(m[1].toLowerCase())>=0)return new Date(+m[3],MONTHS_EN.indexOf(m[1].toLowerCase()),+m[2],12,0);
  if((m=t.match(/(\d{4})[-_.](\d{1,2})[-_.](\d{1,2})/)))return new Date(+m[1],+m[2]-1,+m[3],12,0);
  return null}
function parseAppleJournal(html,name,fallback){
  const doc=new DOMParser().parseFromString(html,'text/html');
  const header=doc.querySelector('.pageHeader')?.textContent.trim();
  const isApple=!!(header||doc.querySelector('.pageContainer,.assetGrid'));
  const d=parseAppleDate(header)||parseAppleDate(name)||fallback;
  const title=(doc.querySelector('.title')?.textContent||'').trim()||(isApple?'':(doc.title||'').trim());
  const prompt=(doc.querySelector('.reflectionPrompt')?.textContent||'').trim();
  let paras=[...doc.querySelectorAll('p:not(.p1), li')].map(p=>(p.tagName==='LI'?'• ':'')+p.textContent.replace(/ /g,' ').trimEnd()).filter((t,i,a)=>t.trim()||i&&a[i-1].trim());
  if(!paras.length){const bt=doc.querySelector('.bodyText')||(!isApple&&doc.body);if(bt)paras=[bt.innerText||bt.textContent||''];}
  let body=(prompt?prompt+'\n\n':'')+paras.join('\n').replace(/\n{3,}/g,'\n\n').trim();
  const tags=[],imgs=[];let place='';
  for(const g of doc.querySelectorAll('.assetGrid .gridItem')){const type=([...g.classList].find(c=>c.startsWith('assetType_'))||'').slice(10).toLowerCase();
    const head=(g.querySelector('.gridItemOverlayHeader')?.textContent||g.querySelector('.gridItemOverlayText,.mediaTitle,.activityType')?.textContent||'').trim();
    const src=g.querySelector('img')?.getAttribute('src');
    if(/photo|image/.test(type)&&src)imgs.push(src);
    else if(/map|location|place/.test(type)&&head&&!place)place=head.slice(0,80);
    else if(/stateofmind/.test(type)&&head)head.split(/[,，、]/).map(x=>x.trim()).filter(Boolean).forEach(t=>tags.push(t.slice(0,30)));
    else if(head&&!/contact/.test(type)&&body.length<20000)body+=`\n\n[${head}]`;}
  if(!body.trim()&&!title&&!imgs.length)return null;
  return{entry:{date:localISO(d),title:title.slice(0,80),body:body.trim(),tags:[...new Set(tags)],place},imgs}}
function zipResolve(base,rel){const parts=base.split('/');parts.pop();for(const seg of decodeURIComponent(rel).split('/')){if(seg==='..')parts.pop();else if(seg&&seg!=='.')parts.push(seg)}return parts.join('/')}
const IMG_RE=/\.(jpe?g|png|gif|webp|heic|heif|bmp)$/i;
const mimeOf=n=>({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',heic:'image/heic',heif:'image/heif',bmp:'image/bmp'})[n.split('.').pop().toLowerCase()]||'application/octet-stream';
async function importZip(file,nb,useOcr,progress){
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
  if(!window.JSZip)throw new Error('解压组件没有加载');
  const zip=await window.JSZip.loadAsync(file);
  const all=Object.values(zip.files).filter(f=>!f.dir&&!/(^|\/)(__MACOSX|\._)/.test(f.name)&&!/(^|\/)\.[^/]*$/.test(f.name));
  const byName=new Map(all.map(f=>[f.name,f]));
  const htmls=all.filter(f=>/\.html?$/i.test(f.name)&&!/(^|\/)index\.html?$/i.test(f.name)).sort((a,b)=>a.name.localeCompare(b.name));
  let n=0,photoFail=0;
  for(let i=0;i<htmls.length;i++){const f=htmls[i];progress(`日记 ${i+1}/${htmls.length}`);
    const it=parseAppleJournal(await f.async('string'),f.name.split('/').pop(),f.date||new Date());if(!it)continue;
    const e=fixEntry({id:uid(),nb,...it.entry,created:Date.now(),updated:Date.now()});
    for(const src of it.imgs.slice(0,20)){const zf=byName.get(zipResolve(f.name,src));if(!zf)continue;
      try{const blob=new Blob([await zf.async('arraybuffer')],{type:mimeOf(zf.name)});await attachPhoto(e,blob)}catch(err){photoFail++}}
    if(!e.body&&!e.title&&!e.photos.length)continue;
    S.entries.push(e);await Store.put('entries',e);n++}
  for(const f of all.filter(f=>/\.(txt|md|markdown)$/i.test(f.name))){const txt=await f.async('string');const d=f.date||new Date();n+=await addImported(splitText(txt,d.getFullYear(),d,f.name.split('/').pop().replace(/\.[^.]+$/,'')),nb)}
  for(const f of all.filter(f=>/\.json$/i.test(f.name))){try{n+=await importBackup(JSON.parse(await f.async('string')))}catch(err){}}
  if(!htmls.length){const imgs=all.filter(f=>IMG_RE.test(f.name));for(let i=0;i<imgs.length;i++){const f=imgs[i];progress(`照片 ${i+1}/${imgs.length}`);
    try{const blob=new Blob([await f.async('arraybuffer')],{type:mimeOf(f.name)});const e=fixEntry({id:uid(),nb,date:localISO(f.date||new Date()),created:Date.now(),updated:Date.now()});await attachPhoto(e,blob);if(useOcr){try{e.body=await ocr(blob)}catch(err){}}S.entries.push(e);await Store.put('entries',e);n++}catch(err){photoFail++}}}
  if(photoFail)setTimeout(()=>toast(`${photoFail} 张照片没能读取（多半是 HEIC 格式，用 iPhone 的 Safari 导入可以读）`,6000),4200);
  return n}
$('#fileImport').onchange=ev=>{const fs=[...ev.target.files];ev.target.value='';if(fs.length)importFiles(fs)};
/* swipe a diary card left: 收藏 and 删除 appear beside it and stay until you tap one, tap the card or scroll away. Deleting can be undone */
(function swipeCards(){const main=$('#main'),W=152;let cur=null,g=null,ate=0;
  const box=c=>c.closest('.lay-cards')?c:c.lastElementChild;
  const slide=(o,x,ms)=>{o.b.style.transition=ms?`transform ${ms}ms cubic-bezier(.2,.85,.25,1)`:'none';o.b.style.transform=x?`translateX(${x}px)`:''};
  const shut=now=>{if(!cur)return;const o=cur;cur=null;o.a.classList.remove('on');slide(o,0,now?0:220);setTimeout(()=>{o.a.remove();o.b.style.transition=''},now?0:220)};
  const open=c=>{shut();const b=box(c),e=S.entries.find(x=>x.id===c.dataset.open),L=c.parentNode;if(!e)return null;const r=b.getBoundingClientRect(),q=L.getBoundingClientRect(),z=q.width/L.offsetWidth||1,a=document.createElement('div');a.className='swact';
    a.style.cssText=`top:${(r.top-q.top)/z}px;left:${(r.right-q.left)/z-W}px;height:${r.height/z}px;width:${W}px`;
    a.innerHTML=`<button data-sw="fav">${e.fav?ICN.unfav:ICN.fav}<span>${e.fav?'取消收藏':'收藏'}</span></button><button data-sw="del">${ICN.del}<span>删除</span></button>`;
    a.onclick=async v=>{v.stopPropagation();const k=v.target.closest('[data-sw]')?.dataset.sw;if(!k)return;haptic();shut(true);if(k==='del')return delEntry(e);e.fav=!e.fav;render();try{await Store.put('entries',structuredClone(e))}catch(err){toast('保存失败')}};
    L.insertBefore(a,c);return cur={c,b,a}};
  main.addEventListener('touchstart',e=>{g=null;if(e.touches.length>1||e.target.closest('.swact'))return;const c=e.target.closest('.card[data-open]');if(cur&&cur.c!==c){shut();ate=Date.now();return}if(!c||S.sel)return;const t=e.touches[0];g={c,x:t.clientX,y:t.clientY,b:cur?-W:0,d:0,on:false}},{passive:true});
  main.addEventListener('touchmove',e=>{if(!g)return;const t=e.touches[0],X=t.clientX-g.x,Y=Math.abs(t.clientY-g.y);
    if(!g.on){if(Y>10&&Y>Math.abs(X)||X>12&&!g.b){g=null;return}if(Math.abs(X)<12)return;if(!cur&&!open(g.c)){g=null;return}g.on=true}
    cur.a.classList.remove('on');let x=g.b+X;x=x>0?x*.2:x<-W?-W+(x+W)*.25:x;g.d=x;g.v=X;slide(cur,x)},{passive:true});
  const end=()=>{if(!g)return;const q=g;g=null;if(!q.on){if(cur){shut();ate=Date.now()}return}ate=Date.now();if(!cur)return;if(q.b?q.v<40:q.d<-52){slide(cur,-W,220);cur.a.classList.add('on');if(!q.b)haptic()}else shut()};
  main.addEventListener('touchend',end,{passive:true});main.addEventListener('touchcancel',end,{passive:true});
  main.addEventListener('click',e=>{if(Date.now()-ate<350&&e.target.closest('.card')){e.preventDefault();e.stopPropagation()}},true);
  addEventListener('scroll',()=>{if(!g)shut()},{passive:true});
})();
