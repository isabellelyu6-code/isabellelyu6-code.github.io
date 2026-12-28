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

const ICN={edit:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 4.5l4 4L9 19H5v-4z"/></svg>',open:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/></svg>',tab:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="13" height="13" rx="2"/><path d="M8 4h12v12"/></svg>',copy:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5H4v12h4"/></svg>',del:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',done:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',undo:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7L4.5 11.5 9 16"/><path d="M4.5 11.5H15a4.5 4.5 0 0 1 0 9h-3"/></svg>',up:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',hide:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 6.2A9.6 9.6 0 0 1 12 6c5 0 8.5 4.5 9 6-.3.9-1.3 2.4-2.9 3.8M6.5 7.6C4.6 8.9 3.4 10.7 3 12c.5 1.5 4 6 9 6 1.4 0 2.7-.3 3.8-.9"/><path d="M9.9 10a3 3 0 0 0 4.1 4.1"/></svg>',set:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/></svg>',add:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>'};
function siteMenu(x,cx,cy){const u=siteUrl(x.url);ctxMenu(cx,cy,[
  u&&{icon:ICN.open,label:'打开',act:()=>{if(extUrl(u))window.open(u,'_blank','noopener');else location.href=u}},
  u&&safeUrl(u)&&{icon:ICN.tab,label:'在新标签页打开',act:()=>open(u,'_blank','noopener')},
  {icon:ICN.edit,label:'编辑',act:()=>siteModal(x)},
  u&&{icon:ICN.copy,label:'复制链接',act:()=>copyText(u,'链接已复制')},
  {icon:ICN.up,label:'移到最前',act:()=>{const L=[...S.sites].sort((a,b)=>(a.order??0)-(b.order??0)).filter(y=>y!==x);[x,...L].forEach((y,i)=>{if(y.order!==i){y.order=i;DB.put('sites',y)}});renderSites()}},
  '-',{icon:ICN.del,label:'删除',danger:true,act:()=>delUndo('sites',x,x.name)}].filter(Boolean))}
function workMenu(w,cx,cy){const f=isFin(w);ctxMenu(cx,cy,[
  {icon:f?ICN.undo:ICN.done,label:f?'标记为未完成':'标记为完成',act:()=>setDone(w,!f)},
  {icon:ICN.edit,label:'编辑',act:()=>workModal(w)},
  {icon:ICN.copy,label:'复制',act:()=>copyText(`${w.course} ${w.task}${w.date?' · '+w.date+(w.time?' '+w.time:''):''}`)},
  {icon:ICN.add,label:'复制成新的 DDL',act:()=>{const it={...structuredClone(w),id:uid(),status:S0};S.work.push(it);DB.put('work',it);renderWork();workModal(it)}},
  '-',{icon:ICN.del,label:'删除',danger:true,act:()=>delUndo('work',w,w.task)}])}
function planMenu(p,cx,cy){ctxMenu(cx,cy,[
  {icon:p.done?ICN.undo:ICN.done,label:p.long?'打卡 / 取消打卡':p.done?'标记为未完成':'完成',act:()=>{if(p.long)return toggleCheck(p);p.done=!p.done;p.doneAt=Date.now();DB.put('plans',p);renderPlans()}},
  !p.done&&!p.long&&{icon:ICN.redo||ICN.undo,label:'挪到明天',act:()=>planTomorrow(p)},
  !p.done&&!p.long&&p.due&&p.due<dk(new Date())&&{icon:ICN.redo||ICN.undo,label:'挪到今天',act:()=>planMove(p,0)},
  {icon:ICN.edit,label:'编辑',act:()=>planModal(p)},
  {icon:ICN.copy,label:'复制文字',act:()=>copyText(p.text)},
  '-',{icon:ICN.del,label:'删除',danger:true,act:()=>delUndo('plans',p,p.text)}].filter(Boolean))}
function moduleMenu(key,cx,cy){ctxMenu(cx,cy,[...(FOLDS[key]?[{icon:ICN.hide,label:isFold(key)?'展开':'收起',act:()=>setFold(key,!isFold(key))}]:[]),{icon:ICN.hide,label:'隐藏这个模块',act:()=>{SET.hidden=[...new Set([...(SET.hidden||[]),key])];saveSettings();toast('已隐藏，可以在 ⚙ 设置 › 模块 里打开')}},{icon:ICN.set,label:'设置…',act:settingsModal}])}
const MODKEY=[['#sky,#skymini','sky'],['#mod-terminal','terminal'],['#mod-today','today'],['#trip','trip'],['#plans-s','plans'],['#work-s','work'],['#grades-s','grades'],['#sites-s','sites']];
function ctxFor(t,cx,cy){
  const a=t.closest('a.site');if(a){const x=S.sites.find(y=>y.id===a.dataset.site);if(x){siteMenu(x,cx,cy);return true}}
  const wk=t.closest('.wk');if(wk){const id=wk.querySelector('[data-wdone]')?.dataset.wdone,w=S.work.find(y=>y.id===id);if(w){workMenu(w,cx,cy);return true}}
  const td=t.closest('.todo');if(td){const id=td.querySelector('[data-chk]')?.dataset.chk,p=S.plans.find(y=>y.id===id);if(p){planMenu(p,cx,cy);return true}}
  if(t.closest('input,textarea,.ctx,#box'))return false;
  for(const [sel,key] of MODKEY)if(t.closest(sel)){moduleMenu(key,cx,cy);return true}
  return false}
document.addEventListener('contextmenu',e=>{if(!S.ready||e.shiftKey)return;if(e.pointerType==='touch'&&e.target.closest('a.site')){e.preventDefault();return}if(ctxFor(e.target,e.clientX,e.clientY))e.preventDefault()});
onLongPress(document,'.wk,.todo',(el,x,y)=>ctxFor(el,x,y));
/* delete right away, offer undo instead of asking first */
const RR={sites:()=>renderSites(),plans:()=>renderPlans(),work:()=>renderWork()};
function delUndo(kind,it,label){S[kind]=S[kind].filter(y=>y!==it);DB.del(kind,it.id);RR[kind]();toast(`已删除${label?'：'+label:''}`,{label:'撤销',fn:()=>{if(!S[kind].includes(it))S[kind].push(it);DB.put(kind,it);RR[kind]()}})}

/* tell me when a newer version of the page has been published */
