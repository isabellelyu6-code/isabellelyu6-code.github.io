/* ---------- editor ---------- */
function newEntry(prompt){
  const nb=S.nb!=='all'&&nbById(S.nb)?S.nb:S.notebooks[0].id;
  openEditor({id:uid(),nb,date:localISO(new Date()),title:'',body:prompt?PROMPTS[S.prompt]+'\n\n':'',mood:null,tags:[],place:'',photos:[],thumbs:{},fav:false,created:Date.now(),updated:Date.now()},true);
}
function openEditor(e,isNew=false){
  if(S.ed&&S.dirty)persist();
  S.ed=fixEntry(structuredClone(e));edBase=isNew?0:+e.updated||0;S.edNew=isNew;S.dirty=false;
  $('#edBody').innerHTML=`<div class="ed-meta"><input type="datetime-local" id="edDate" value="${esc(S.ed.date)}" aria-label="日期时间"><button type="button" class="nbtoggle" id="edNbT" aria-expanded="${edNbOpen()}">${edNbSum()}</button></div><div class="ednbs" id="edNbs" role="group" aria-label="分区（可多选）" ${edNbOpen()?'':'hidden'}>${nbPicks('data-ednb',id=>inNb(S.ed,id))}</div>
   <input type="text" class="ed-title" id="edTitle" placeholder="标题" value="${esc(S.ed.title)}">
   <div class="photos" id="edPhotos"></div>
   <div class="atts" id="edAtts"></div>
   <div class="ed-wrap" id="edWrap"><div class="ed-text ed-hl" id="edHl" aria-hidden="true"></div><div class="ed-text ed-rich blank" id="edRich" contenteditable="true" role="textbox" aria-multiline="true" aria-label="正文" data-ph="开始写…" spellcheck="false"></div><textarea class="ed-text" id="edText" placeholder="开始写…" spellcheck="false">${esc(S.ed.body)}</textarea></div>
   <div class="moods" id="edMoods"></div>
   <div class="field"><label for="edPlace">地点</label><div class="placein"><input type="text" id="edPlace" value="${esc(S.ed.place)}" placeholder="地点"><button type="button" class="btn line" id="edLoc" title="用现在的位置"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg><span>定位</span></button></div></div>
   <div class="field" style="display:none"><div class="tagin" id="edTags"></div></div>${isNew?'':'<button type="button" class="edver" id="edVer">历史版本</button>'}`;
  $('#edTools').innerHTML=`<span class="fmt"><button data-t="undo" id="undoBtn" title="撤销（Ctrl+Z）" aria-label="撤销"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button><button data-t="redo" id="redoBtn" title="重做（Ctrl+Shift+Z）" aria-label="重做"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg></button><button data-t="h" title="小标题"><b>H</b></button><button data-t="b" title="加粗（Ctrl+B）"><b>B</b></button><button data-t="li" title="列表">•≡</button><button data-t="mk" title="高亮"><mark>A</mark></button><button data-t="pv" id="pvBtn" title="看带符号的原文">原文</button></span><button data-t="photo">${IC.photo}照片</button><button data-t="att">${IC.clip}附件</button><button data-t="ocr">${IC.scan}识别文字</button><button data-t="mic" id="micBtn">${IC.mic}语音</button>${caps.sample?`<button data-t="ai">${IC.spark}智能标签</button>`:''}`;
  renderEdPhotos();renderEdAtts();renderEdMoods();renderEdTags();renderEdFav();
  $('#edStatus').textContent=isNew?'新日记':'';
  {const b=$('#edBody');if(b&&motionOk()&&innerWidth>=900){b.classList.remove('rv');void b.offsetWidth;b.classList.add('rv');setTimeout(()=>b.classList.remove('rv'),600)}}
  const phone=innerWidth<900,wasOpen=!$('#editor').hidden;if(phone&&!wasOpen)S._ly=scrollY;
  $('#editor').hidden=false;document.body.style.overflow='';
  if(phone){const ed=$('#editor'),setH=()=>{ed.style.setProperty('--edH',(ed.querySelector('.sh-top')?.offsetHeight||48)+'px')};setH();
    if(!wasOpen&&motionOk()){ed.classList.add('entering');const done=()=>{ed.classList.remove('entering');scrollTo(0,0);setH()};ed.addEventListener('animationend',done,{once:true});setTimeout(()=>{if(ed.classList.contains('entering'))done()},500)}else if(!wasOpen)scrollTo(0,0);requestAnimationFrame(setH)}document.querySelectorAll('.card.active').forEach(c=>c.classList.remove('active'));document.querySelector(`.card[data-open="${CSS.escape(e.id)}"]`)?.classList.add('active');
  /* phones: the date sits in the top bar, so tapping it never scrolls it under the toolbar */
  /* phones: date and partition live in the fixed top bar, so tapping them never scrolls them under the toolbar */
  document.querySelectorAll('#editor .sh-top .ed-meta').forEach(x=>x.remove());
  if(phone){const mt=$('#edBody .ed-meta'),dI=$('#edDate');if(mt){$('#editor .sh-top').appendChild(mt);
    const up=()=>{if(S.ed&&dI.value&&dI.value.slice(0,16)!==S.ed.date){S.ed.date=dI.value.slice(0,16);touch()}};dI.addEventListener('input',up);dI.addEventListener('change',up);dI.addEventListener('blur',up)}}
  if(isNew&&!S.ed.place)autoPlace();
  richOpen();histReset();autosize();verOpen(e,isNew);if(isNew)setTimeout(()=>{if(RICH.on)rBox().focus();else $('#edText').focus()},60);
}
/* the writing box always grows to fit the text, so the page scrolls as one piece (no scrollbar inside the box) */
let edRO=null,edW=0;
function autosize(){const t=$('#edText');if(!t)return;if(RICH.on){richSync();histSync();return}histSync();edLive();const sc=[];for(let p=t.parentElement;p;p=p.parentElement)if(p.scrollHeight>p.clientHeight)sc.push([p,p.scrollTop]);const wy=scrollY;
  /* collapsing the box to measure it makes the page jump: only needed when the text got shorter or the width changed */
  const n=t.value.length,w0=t.clientWidth;if(!(n>=(t._n||0)&&t._w===w0&&t.style.height))t.style.height='auto';t._n=n;t._w=w0;if(t.style.height==='auto'||t.scrollHeight>t.clientHeight)t.style.height=Math.max(t.scrollHeight+2,window.innerHeight*(innerWidth<900?.3:.4))+'px';/* the formatted layer may break lines a little differently: never let its last lines be cut off */
  const o=$('#edHl');if(o&&!o.hidden&&o.scrollHeight>t.clientHeight+2)t.style.height=o.scrollHeight+2+'px';sc.forEach(([p,y])=>p.scrollTop=y);if(scrollY!==wy)scrollTo(0,wy);
  if(!edRO&&window.ResizeObserver){edRO=new ResizeObserver(en=>{const w=Math.round(en[0].contentRect.width);if(w!==edW){edW=w;requestAnimationFrame(autosize)}})}
  if(edRO&&t.dataset.ro!=='1'){edRO.disconnect();edRO.observe(t);t.dataset.ro='1';edW=Math.round(t.getBoundingClientRect().width)}}
try{document.fonts.ready.then(()=>autosize())}catch(e){}
/* the box must always be as tall as its text: measure again whenever a font arrives late, and whenever the text no longer fits */
let fitT=0;function refit(){clearTimeout(fitT);fitT=setTimeout(()=>{const t=$('#edText');if(t&&!t.hidden&&S.ed){t._w=-1;autosize()}},80)}
try{document.fonts.addEventListener('loadingdone',refit)}catch(e){}
document.addEventListener('scroll',ev=>{const t=ev.target;if(t&&t.id==='edText'&&t.scrollTop>0){t.scrollTop=0;refit()}},true);
setInterval(()=>{const t=$('#edText');if(t&&S.ed&&!t.hidden&&(t.scrollHeight>t.clientHeight+2||$('#edHl')&&!$('#edHl').hidden&&$('#edHl').scrollHeight>t.clientHeight+2))refit()},1000);
function renderEdFav(){$('#edFav').innerHTML=S.ed.fav?IC.starF:IC.star;$('#edFav').setAttribute('aria-pressed',S.ed.fav)}
function renderEdMoods(){$('#edMoods').innerHTML=`<span class="muted" style="margin-right:4px">心情</span>`+MOODS.map((m,i)=>`<button data-mood-set="${i+1}" style="background:${m.c}" aria-pressed="${S.ed.mood===i+1}" aria-label="${m.n}" title="${m.n}"></button>`).join('')+`<span class="muted" id="moodName">${S.ed.mood?MOODS[S.ed.mood-1].n:''}</span>`}
/* place: read where you are now and turn it into a readable name (OpenStreetMap) */
function locate(){return new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('这个设备不能定位'));
  navigator.geolocation.getCurrentPosition(p=>res(p.coords),e=>rej(new Error(e.code===1?'没有定位权限，可以在系统设置里允许':'定位失败')),{enableHighAccuracy:false,timeout:12000,maximumAge:300000})})}
async function placeName(c){try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${c.latitude}&lon=${c.longitude}&zoom=17&accept-language=zh-CN,zh,en`);if(!r.ok)throw 0;const j=await r.json(),a=j.address||{};
  const city=a.city||a.town||a.village||a.county||a.state||'',spot=j.name||a.amenity||a.building||a.shop||a.tourism||a.road||'',area=a.suburb||a.neighbourhood||a.quarter||a.city_district||'';
  return [city,area,spot].filter((x,i,l)=>x&&l.indexOf(x)===i).join(' · ')||j.display_name||''}catch(e){return `${c.latitude.toFixed(4)}, ${c.longitude.toFixed(4)}`}}
async function fillPlace(quiet){const id=S.ed&&S.ed.id,b=$('#edLoc');if(b)b.classList.add('busy');
  try{const c=await locate(),n=await placeName(c);if(!S.ed||S.ed.id!==id||!n)return;if(quiet&&S.ed.place)return;S.ed.place=n;S.ed.geo=[+c.latitude.toFixed(5),+c.longitude.toFixed(5)];const i=$('#edPlace');if(i)i.value=n;touch();if(!quiet)toast('已填上地点')}
  catch(e){if(!quiet)toast(e.message)}finally{if(b)b.classList.remove('busy')}}
async function autoPlace(){try{if(navigator.permissions){const st=await navigator.permissions.query({name:'geolocation'});if(st.state==='denied')return}}catch(e){}fillPlace(true)}
function renderEdTags(){$('#edTags').innerHTML=S.ed.tags.map((t,i)=>`<button class="chip" data-tagdel="${i}">#${esc(t)} ✕</button>`).join('')+`<input type="text" id="edTagIn" placeholder="标签">`}
function renderEdPhotos(){const e=S.ed;$('#edPhotos').innerHTML=e.photos.map(p=>`<figure><img src="${esc(S.photos.get(p)||e.thumbs[p]||'')}" data-view="${esc(p)}" alt="照片"><button class="x" data-pdel="${esc(p)}" aria-label="移除照片">✕</button></figure>`).join('');$('#edPhotos').style.display=e.photos.length?'':'none'}
let edBase=0,saveT=null,touchT0=0,saveQ=Promise.resolve();
/* what the status says once the text is safe: on this device, or in the cloud too */
function edSaved(){const s=$('#edStatus');if(!s||!S.ed||S.dirty||S.edNew)return;const p=isPending('entries',S.ed.id);s.textContent=p?(OFFLINE?'已存手机，待上传':'上传中…'):'已保存';s.classList.toggle('wait',p&&OFFLINE);s.classList.toggle('ok',!p)}
function touch(){S.dirty=true;$('#edStatus').classList.remove('ok');$('#edStatus').textContent='编辑中…';clearTimeout(saveT);if(!touchT0)touchT0=Date.now();saveT=setTimeout(persist,Date.now()-touchT0>1500?0:400)}
async function persist(){
  clearTimeout(saveT);touchT0=0;const e=S.ed;if(!e||!S.dirty)return saveQ;
  if(!e.title.trim()&&!e.body.trim()&&!e.photos.length&&!(e.files||[]).length)return;
  verKeep(e);S.dirty=false;e.updated=Date.now();const copy=structuredClone(e);
  const i=S.entries.findIndex(x=>x.id===e.id);if(i<0)S.entries.push(copy);else S.entries[i]=copy;S.edNew=false;
  const st=Store,base=edBase;return saveQ=saveQ.catch(()=>{}).then(()=>st.put('entries',copy,base)).then(()=>{if(S.ed&&S.ed.id===copy.id)edSaved()})
  .catch(err=>{S.dirty=!!S.ed;$('#edStatus').textContent='保存失败';toast(err&&err.code==='quota_exceeded'?'存储已满：请导出备份并删除一些照片':'保存失败，稍后会再试');saveT=setTimeout(persist,5000)})
}
async function closeEditor(){if(document.body.classList.contains('edfull'))setFull(false);await Promise.race([persist(),new Promise(r=>setTimeout(r,700))]);const ed=$('#editor');
  if(innerWidth<900&&motionOk()&&!ed.hidden&&!document.body.classList.contains('nomo-once')){ed.classList.add('leaving');S.ed=null;stopMic();render();scrollTo(0,S._ly||0);
    await new Promise(r=>{ed.addEventListener('animationend',r,{once:true});setTimeout(r,400)});ed.hidden=true;ed.classList.remove('leaving');document.body.style.overflow='';tripSync().catch(()=>{});return}
  ed.hidden=true;document.body.style.overflow='';S.ed=null;stopMic();render();if(innerWidth<900)scrollTo(0,S._ly||0);tripSync().catch(()=>{})}
$('#edClose').onclick=closeEditor;

/* drag the dividers to resize the sidebar and the list (remembered on this device) */
(function(){const R=document.documentElement.style,get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  const rw=get('lyra-railW'),lw=get('lyra-listW');if(rw)R.setProperty('--railW',rw+'px');if(lw)R.setProperty('--listW',lw+'px');
  function drag(el,key,min,max,base){el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('on');document.body.classList.add('resizing');
    const mv=ev=>{const b=base();const w=Math.round(Math.min(max(),Math.max(min,ev.clientX-b)));R.setProperty(key,w+'px');el._w=w};
    const up=()=>{el.classList.remove('on');document.body.classList.remove('resizing');el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);if(el._w)put('lyra'+key.slice(1),el._w)};
    el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up)});
    el.addEventListener('dblclick',()=>{R.removeProperty(key);put('lyra'+key.slice(1),null)})}
  drag($('#rzRail'),'--railW',170,()=>Math.min(380,innerWidth*.3),()=>0);
  drag($('#rzList'),'--listW',260,()=>Math.min(760,innerWidth-$('#rail').getBoundingClientRect().width-380),()=>$('#rail').getBoundingClientRect().width);
})();

/* full screen writing: the entry takes the whole window; bars fade while you type */
function setFull(on){document.body.classList.toggle('edfull',on);document.body.classList.remove('calm');try{localStorage.setItem('lyra-edfull',on?'1':'0')}catch(e){}
  try{if(on&&document.documentElement.requestFullscreen&&!document.fullscreenElement&&innerWidth>=900)document.documentElement.requestFullscreen().catch(()=>{});if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}}
$('#edFull').onclick=()=>setFull(!document.body.classList.contains('edfull'));
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('edfull'))setFull(false)});
let calmT=null;document.addEventListener('input',e=>{if(!document.body.classList.contains('edfull')||!e.target.closest('#editor'))return;clearTimeout(calmT);calmT=setTimeout(()=>document.body.classList.add('calm'),900)});
document.addEventListener('mousemove',()=>{if(document.body.classList.contains('calm'))document.body.classList.remove('calm')});

/* tell me when a newer version of the page has been published */


/* phone: swipe from the left edge to close the entry, like iOS */
(function edgeBack(){let x0=null,y0=0,dx=0,on=false;const ed=()=>$('#editor');
  document.addEventListener('touchstart',e=>{const E=ed();if(innerWidth>=900||!E||E.hidden||E.classList.contains('entering')||E.classList.contains('leaving'))return;const t=e.touches[0];if(t.clientX>26)return;x0=t.clientX;y0=t.clientY;dx=0;on=false},{passive:true});
  document.addEventListener('touchmove',e=>{if(x0==null)return;const t=e.touches[0];dx=t.clientX-x0;const dy=Math.abs(t.clientY-y0);
    if(!on){if(dy>18&&dy>dx){x0=null;return}if(dx>12)on=true;else return}const E=ed();E.style.transition='none';E.style.transform=`translateX(${Math.max(0,dx)}px)`;E.style.boxShadow='-20px 0 40px rgba(0,0,0,.35)'},{passive:true});
  document.addEventListener('touchend',()=>{if(x0==null)return;x0=null;const E=ed();if(!on)return;on=false;
    if(dx>innerWidth*.3){haptic();E.style.transition='transform .2s ease-out';E.style.transform='translateX(100%)';setTimeout(()=>{document.body.classList.add('nomo-once');closeEditor().finally(()=>{document.body.classList.remove('nomo-once');E.style.transform='';E.style.transition='';E.style.boxShadow=''})},200)}
    else{E.style.transition='transform .25s cubic-bezier(.2,.85,.25,1)';E.style.transform='';setTimeout(()=>{E.style.transition='';E.style.boxShadow=''},260)}},{passive:true})})();
let lastChk=0;
async function forceUpdate(){toast('正在检查更新…');try{const t=await (await fetch(location.pathname+'?u='+Date.now(),{cache:'no-store'})).text();const m=t.match(/const BUILD='(\d+)'/);
  if(m&&m[1]===BUILD){toast('已经是最新版');return}
  try{for(const k of await caches.keys())if(/^lyra-v\d/.test(k))await caches.delete(k)}catch(e){}
  try{const r=await navigator.serviceWorker?.getRegistration();await r?.update()}catch(e){}
  location.replace(location.pathname+'?r='+Date.now())}catch(e){toast('没连上网，稍后再试')}}
const buildLabel=()=>{const d=new Date(+BUILD*1000);return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
async function checkUpdate(){if(Date.now()-lastChk<60000||!/github\.io$/.test(location.hostname))return;lastChk=Date.now();
  try{const t=await (await fetch(location.pathname+'?v='+Date.now(),{cache:'no-store'})).text();const m=t.match(/const BUILD='(\d+)'/);if(m&&m[1]!==BUILD&&performance.now()<8000&&!S.ed&&!document.querySelector('input:focus,textarea:focus,[contenteditable]:focus')&&!sessionStorage.getItem('lyra-au'+m[1])){sessionStorage.setItem('lyra-au'+m[1],1);try{const c=await caches.open((await caches.keys()).filter(k=>/^lyra-v\d/.test(k)).pop()||'lyra-v5');const r=()=>new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}});await c.put(location.pathname,r());await c.put(location.href.split('?')[0],r())}catch(e){}location.reload();return}
  if(m&&m[1]!==BUILD)toastAct('有新版本'+((n=>n?'：'+n[1]:'')(t.match(/\{v:'[^']*',d:'[^']*',t:'([^']*)'/))),'刷新',async()=>{try{await persist()}catch(e){}location.reload()})}catch(e){}}
addEventListener('focus',checkUpdate);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});setInterval(checkUpdate,5*60000);setTimeout(checkUpdate,1200);

/* iPad / phone keyboard: keep the editor inside the visible area so the top bar doesn't slide away */
/* phones: the bottom toolbar steps aside while the keyboard is open */
(function(){const isTxt=t=>t&&t.matches&&t.matches('#editor textarea,#editor input[type=text],#edRich'),set=()=>document.body.classList.toggle('kbopen',innerWidth<900&&isTxt(document.activeElement));
  document.addEventListener('focusin',set);document.addEventListener('focusout',()=>setTimeout(set,120))})();
if(window.visualViewport){const vv=visualViewport,fit=()=>{const ed=$('#editor');if(!ed||ed.hidden||!matchMedia('(hover:none)').matches||innerWidth<900){if(ed){ed.style.height='';ed.style.top='';ed.style.bottom=''}return}
  ed.style.top=vv.offsetTop+'px';ed.style.height=vv.height+'px';ed.style.bottom='auto'};vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);
  new MutationObserver(fit).observe($('#editor'),{attributes:true,attributeFilter:['hidden']})}
new MutationObserver(()=>{const open=!$('#editor').hidden;document.body.classList.toggle('editing',open);if(!open&&document.body.classList.contains('edfull'))setFull(false)}).observe($('#editor'),{attributes:true,attributeFilter:['hidden']});
$('#edFav').onclick=()=>{S.ed.fav=!S.ed.fav;renderEdFav();touch()};
$('#edDel').onclick=async()=>{const e=S.ed;clearTimeout(saveT);try{await persist()}catch(err){}const real=S.entries.find(x=>x.id===e.id);S.ed=null;$('#editor').hidden=true;document.body.style.overflow='';stopMic();if(real)delEntry(real);else render()};
$('#edBody').addEventListener('input',ev=>{const id=ev.target.id,e=S.ed;if(!e)return;
  if(id==='edTitle')e.title=ev.target.value;else if(id==='edRich'){richInput(ev);return}else if(id==='edText'){e.body=ev.target.value;autosize()}else if(id==='edPlace'){e.place=ev.target.value;delete e.geo}else if(id==='edDate'){if(ev.target.value)e.date=ev.target.value.slice(0,16)}else if(id==='edNb')e.nb=ev.target.value;else return;touch()});
$('#edBody').addEventListener('click',ev=>{const b=ev.target.closest('[data-ednb]');if(!b||!S.ed)return;const id=b.dataset.ednb;let L=nbsOf(S.ed);
  if(L.includes(id)){if(L.length===1)return toast('至少要在一个分区里');L=L.filter(x=>x!==id)}else L.push(id);
  S.ed.nb=L[0];S.ed.also=L.slice(1);$('#edNbs').querySelectorAll('[data-ednb]').forEach(x=>x.setAttribute('aria-pressed',L.includes(x.dataset.ednb)));$('#edNbT').innerHTML=edNbSum();touch()});
$('#editor').addEventListener('click',ev=>{if(!ev.target.closest('#edNbT'))return;const o=!edNbOpen();if(o&&innerWidth<900)scrollTo({top:0,behavior:'smooth'});try{localStorage.setItem('lyra-ednbs',o?'1':'0')}catch(e){}$('#edNbs').hidden=!o;$('#edNbT').setAttribute('aria-expanded',o);$('#edNbT').innerHTML=edNbSum()});
$('#edBody').addEventListener('change',ev=>{if(ev.target.id==='edNb'&&S.ed){S.ed.nb=ev.target.value;touch()}});
$('#edBody').addEventListener('keydown',ev=>{if(ev.target.id!=='edTagIn')return;if(ev.key==='Enter'||ev.key===','||ev.key==='，'){ev.preventDefault();addTags(ev.target.value)}else if(ev.key==='Backspace'&&!ev.target.value&&S.ed.tags.length){S.ed.tags.pop();renderEdTags();$('#edTagIn').focus();touch()}});
$('#edBody').addEventListener('focusout',ev=>{if(ev.target.id!=='edTagIn')return;const v=ev.target.value;if(!v.trim())return;ev.target.value='';setTimeout(()=>{if(S.ed)addTags(v,false)},0)});
function addTags(v,refocus=true){const inp=$('#edTagIn');if(inp)inp.value='';const ts=v.split(/[\s,，#]+/).map(s=>s.trim()).filter(Boolean);for(const t of ts)if(!S.ed.tags.includes(t))S.ed.tags.push(t.slice(0,30));renderEdTags();if(refocus)$('#edTagIn').focus();touch()}
$('#edBody').addEventListener('click',async ev=>{const t=ev.target.closest('button,img');if(!t)return;const e=S.ed;
  if(t.dataset.moodSet){const m=+t.dataset.moodSet;e.mood=e.mood===m?null:m;renderEdMoods();touch()}
  else if(t.id==='edVer')verModal(e);
  else if(t.closest('#edLoc'))fillPlace(false);
  else if(t.dataset.tagdel){e.tags.splice(+t.dataset.tagdel,1);renderEdTags();touch()}
  else if(t.dataset.pdel){const p=t.dataset.pdel;e.photos=e.photos.filter(x=>x!==p);delete e.thumbs[p];renderEdPhotos();touch();Store.del('photos',p).catch(()=>{})}
  else if(t.dataset.view){viewPhoto(t.dataset.view)}
  else if(t.dataset.fdel){const id=t.dataset.fdel,f=e.files.find(x=>x.id===id);e.files=e.files.filter(x=>x.id!==id);renderEdAtts();touch();toastAct('已移除附件','撤销',()=>{if(S.ed===e&&!e.files.some(x=>x.id===id)){e.files.push(f);renderEdAtts();touch()}});setTimeout(()=>{if(!e.files.some(x=>x.id===id))Store.del('photos',id).catch(()=>{})},7000)}
  else if(t.dataset.fopen){previewAtt(e.files.find(x=>x.id===t.dataset.fopen))}});
$('#edTools').addEventListener('click',ev=>{const t=ev.target.closest('[data-t]');if(!t)return;const k=t.dataset.t;
  if(k==='undo')return histGo(-1);if(k==='redo')return histGo(1);if(['h','b','li','mk'].includes(k))return fmtText(k);if(k==='pv')return togglePreview();
  if(k==='photo')$('#filePhoto').click();else if(k==='att')$('#fileAtt').click();else if(k==='ocr')$('#fileOcr').click();else if(k==='mic')toggleMic();else if(k==='ai')aiSuggest(t)});
/* formatting buttons work on the selection (or the current line) */
function fmtText(k){if(RICH.on)return richFmt(k);const ta=$('#edText');if(!ta||ta.hidden)return;EH.burst=false;const v=ta.value;let a=ta.selectionStart,b=ta.selectionEnd;
  if(k==='b'||k==='mk'){const w=k==='b'?'**':'==';const sel=v.slice(a,b)||'';const ins=w+(sel||'文字')+w;ta.setRangeText(ins,a,b,'end');if(!sel){ta.selectionStart=a+w.length;ta.selectionEnd=a+w.length+2}}
  else{const ls=v.lastIndexOf('\n',a-1)+1;let le=v.indexOf('\n',b);if(le<0)le=v.length;const pre=k==='h'?'## ':'- ';
    const lines=v.slice(ls,le).split('\n');const on=lines.every(l=>l.startsWith(pre));const out=lines.map(l=>on?l.slice(pre.length):(k==='h'?l.replace(/^#{1,3}\s+/,''):l.replace(/^\s*[-•·]\s+/,''))).map(l=>on?l:pre+l).join('\n');
    ta.setRangeText(out,ls,le,'end')}
  ta.focus();S.ed.body=ta.value;autosize();touch()}
function togglePreview(){const ta=$('#edText');if(!ta)return;
  if(RICH.on){richSet(false);try{localStorage.setItem('lyra-raw','1')}catch(e){}autosize();return}
  if(!$('#edPv')&&rSafe(ta.value)){richSet(true);try{localStorage.removeItem('lyra-raw')}catch(e){}return}
  let pv=$('#edPv');const on=!pv;
  if(on){pv=document.createElement('div');pv.id='edPv';pv.className='ed-text mdv';pv.innerHTML=mdHtml(ta.value)||'<p class="muted">（空）</p>';ta.after(pv);ta.hidden=true;$('#edHl').hidden=true;pv.onclick=()=>togglePreview()}else{pv.remove();ta.hidden=false;$('#edHl').hidden=false;ta.focus()}
  $('#pvBtn')?.classList.toggle('on',on)}
$('#filePhoto').onchange=async ev=>{const fs=[...ev.target.files];ev.target.value='';if(!fs.length)return;toast('正在处理照片…',8000);for(const f of fs)await attachPhoto(S.ed,f);renderEdPhotos();touch();toast('已添加 '+fs.length+' 张照片')};
$('#fileOcr').onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;const e=S.ed;
  $('#edStatus').innerHTML='<span class="spin"></span> 正在识别文字…';
  try{await attachPhoto(e,f);renderEdPhotos();const txt=await ocr(f);if(S.ed!==e)return;const ta=$('#edText');e.body=(e.body.trim()?e.body.replace(/\s*$/,'\n\n'):'')+txt;ta.value=e.body;autosize();touch();toast(txt?'已识别并加入正文':'没有识别到文字')}
  catch(err){$('#edStatus').textContent='';toast('识别失败：'+(err.message||err))}};
async function viewPhoto(p){let src=S.photos.get(p);if(!src){try{const o=await Store.get('photos',p);if(o){src=o.data;S.photos.set(p,src)}}catch(e){}}if(!src)src=S.ed?.thumbs[p];if(!src)return toast('照片还没加载');$('#viewerImg').src=src;$('#viewer').hidden=false}
$('#viewerX').onclick=()=>{$('#viewer').hidden=true;$('#viewerImg').removeAttribute('src')};

/* ---------- photos ---------- */
async function toImg(file){try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){return await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('无法读取这张图片'));i.src=URL.createObjectURL(file)})}}
async function resize(img,max,limit){let w=img.width,h=img.height,s=Math.min(1,max/Math.max(w,h)),q=.82,url='';
  for(let i=0;i<8;i++){const c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);url=c.toDataURL('image/jpeg',q);if(url.length<=limit)break;if(q>.55)q-=.12;else s*=.8}return url}
async function attachPhoto(e,file){const img=await toImg(file);const full=await resize(img,1600,175000),th=await resize(img,220,14000);const pid=uid();S.photos.set(pid,full);await Store.put('photos',{id:pid,data:full});e.photos.push(pid);if(Object.keys(e.thumbs).length<6)e.thumbs[pid]=th;return pid}

/* ---------- recognition ---------- */
async function ocr(file){
  if(caps.sample){
    let lim=null;try{lim=await caps.sample.limits()}catch(e){}
    if(lim&&lim.images){
      try{const img=await toImg(file);const url=await resize(img,1800,900000);const blob=await (await fetch(url)).blob();
        const r=await caps.sample('请识别这张图片里的全部文字（可能是手写或打印的日记，中文或英文）。按原来的段落输出纯文字；不要解释，不要加标题或引号；看不清的字用□代替。如果图片里没有文字，只回答：（无文字）',{images:[blob],modelTier:'default'});
        const t=(r.text||'').trim();return t==='（无文字）'?'':t}
      catch(e){if(e&&e.code==='rate_limited')throw new Error('请求太频繁，请稍后再试');if(e&&e.code!=='not_granted')throw new Error(e.message||'识别失败')}
    }
  }
  await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
  if(!window.Tesseract)throw new Error('识别组件没有加载');
  const r=await window.Tesseract.recognize(file,'chi_sim+eng');
  return (r.data.text||'').replace(/([㐀-鿿])\s+(?=[㐀-鿿])/g,'$1').trim();
}
async function aiSuggest(btn){
  const e=S.ed;if(!caps.sample)return;if(!e.body.trim()&&!e.title.trim())return toast('先写点内容');
  btn.disabled=true;const old=btn.innerHTML;btn.innerHTML='<span class="spin"></span>思考中';
  try{
    const ask=`你是日记整理助手。读下面这篇日记，返回 JSON：{"title":"不超过14字的标题","tags":["2到4个简短标签"],"mood":1到7的整数}。mood：1非常不愉快，2不愉快，3有点不愉快，4平静，5有点愉快，6愉快，7非常愉快。标签用日记的语言。只返回 JSON。\n\n日记：\n${(e.title+'\n'+e.body).slice(0,5000)}`;
    let v=typeof caps.sample.json==='function'?await caps.sample.json(ask,{modelTier:'quick'}):JSON.parse(((await caps.sample(ask,{modelTier:'quick'})).text||'').replace(/^[^{]*/,'').replace(/[^}]*$/,''));
    if(S.ed!==e)return;
    if(v&&typeof v.title==='string'&&!e.title.trim()){e.title=v.title.slice(0,40);$('#edTitle').value=e.title}
    if(v&&Array.isArray(v.tags))for(const t of v.tags)if(typeof t==='string'&&t.trim()&&!e.tags.includes(t.trim()))e.tags.push(t.trim().slice(0,30));
    if(v&&Number.isInteger(v.mood)&&v.mood>=1&&v.mood<=7&&!e.mood)e.mood=v.mood;
    renderEdTags();renderEdMoods();touch();toast('已补上标题、标签和心情（可以再改）');
  }catch(err){toast(err&&err.code==='rate_limited'?'请求太频繁，稍后再试':'暂时无法使用智能标签')}
  finally{btn.disabled=false;btn.innerHTML=old}
}

/* ---------- dictation ---------- */
let rec=null,listening=false;
function setupDictation(){const d=caps.dict;if(!d)return;try{d.onFinal(({text})=>appendSpeech(text));d.onState(({state})=>{listening=state==='listening';$('#micBtn')?.classList.toggle('on',listening)})}catch(e){}}
function appendSpeech(text){if(!S.ed||!text)return;if(RICH.on&&document.activeElement===rBox()){richInsert(text);return}const ta=$('#edText');if(ta&&!ta.hidden&&document.activeElement===ta){ta.setRangeText(text,ta.selectionStart,ta.selectionEnd,'end');S.ed.body=ta.value}else{S.ed.body+=text;if(ta)ta.value=S.ed.body}if(ta)autosize();touch()}
let wantMic=false;
function toggleMic(){
  if(caps.dict){if(listening){caps.dict.stop().catch(()=>{});return}caps.dict.start().catch(e=>toast(e&&e.code==='not_granted'?'没有麦克风权限':'无法开始语音输入'));return}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast('这个浏览器不支持语音输入，可以用键盘上的麦克风');
  if(listening){stopMic();return}
  rec=new SR();rec.lang='zh-CN';rec.continuous=true;rec.interimResults=false;
  rec.onresult=ev=>{for(let i=ev.resultIndex;i<ev.results.length;i++)if(ev.results[i].isFinal)appendSpeech(ev.results[i][0].transcript)};
  rec.onend=()=>{if(wantMic&&rec){try{rec.start();return}catch(e){}}listening=false;wantMic=false;$('#micBtn')?.classList.remove('on')};
  rec.onerror=ev=>{if(ev.error==='not-allowed'){wantMic=false;toast('没有麦克风权限')}};
  try{rec.start();listening=true;wantMic=true;$('#micBtn').classList.add('on')}catch(e){toast('无法开始语音输入')}
}
function stopMic(){wantMic=false;if(caps.dict&&listening){caps.dict.stop().catch(()=>{})}if(rec){try{rec.stop()}catch(e){}rec=null}listening=false}

/* ---------- attachments (pdf, word, anything) ---------- */
const ATT_MAX=3*1024*1024;
function fmtSize(n){return n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1)+' MB'}
function fileExt(n){const m=/\.([A-Za-z0-9]{1,5})$/.exec(n||'');return m?m[1].toUpperCase():'文件'}
function renderEdAtts(){const e=S.ed,box=$('#edAtts');if(!box)return;const fs=e.files||[];box.style.display=fs.length?'':'none';
  box.innerHTML=fs.map(f=>`<div class="att"><button type="button" class="ao" data-fopen="${esc(f.id)}"><span class="ex">${esc(fileExt(f.name))}</span><span class="nm"><b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small></span></button><button type="button" class="ax" data-fdel="${esc(f.id)}" aria-label="移除附件">✕</button></div>`).join('')}
function readFile(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error('读不了这个文件'));r.readAsDataURL(file)})}
$('#fileAtt').onchange=async ev=>{const fs=[...ev.target.files];ev.target.value='';if(!fs.length)return;const e=S.ed;let n=0;
  for(const f of fs){if(f.size>ATT_MAX){toast(`「${f.name}」超过 3 MB，放不进去`);continue}
    try{const data=await readFile(f),id=uid();await Store.put('photos',{id,data,file:1});e.files.push({id,name:f.name,size:f.size,type:f.type||''});n++}catch(err){toast('添加失败：'+(err.message||err))}}
  if(n){renderEdAtts();touch();toast('已添加 '+n+' 个附件')}};
async function dlAtt(f){if(!f)return;let d=null;try{const o=await Store.get('photos',f.id);d=o&&o.data}catch(e){}if(!d)return toast('附件还没加载');
  const b=await (await fetch(d)).blob();const blob=new Blob([b],{type:f.type||b.type||'application/octet-stream'});
  if(caps.dl){try{await caps.dl.save({filename:f.name,data:blob});return}catch(e){if(e&&(e.code==='dismissed'||e.code==='cancelled'))return}}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}

/* in-page preview: pdf (pdf.js), docx (mammoth), text, images; anything else offers a download */
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
async function pdfLib(){if(window.pdfjsLib&&pdfjsLib.GlobalWorkerOptions.workerSrc)return pdfjsLib;await loadScript(PDFJS+'pdf.min.js');
  const w=await (await fetch(PDFJS+'pdf.worker.min.js')).text();pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([w],{type:'text/javascript'}));return pdfjsLib}
function cleanHtml(h){const d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('script,style,iframe,object,embed,link,meta').forEach(n=>n.remove());
  d.body.querySelectorAll('*').forEach(n=>{[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||(a.name==='href'&&!/^(https?:|#|mailto:)/i.test(a.value))||(a.name==='src'&&!/^data:image\//i.test(a.value)))n.removeAttribute(a.name)});if(n.tagName==='A'){n.target='_blank';n.rel='noopener'}});return d.body.innerHTML}
function closeAtt(){const v=$('#attView');if(!v)return;v.hidden=true;$('#avBody').innerHTML='';v._f=null}
async function previewAtt(f){if(!f)return;const v=$('#attView'),bd=$('#avBody');v._f=f;$('#avName').textContent=f.name;bd.innerHTML='<div class="av-msg"><span class="spin"></span></div>';v.hidden=false;
  let d=null;try{const o=await Store.get('photos',f.id);d=o&&o.data}catch(e){}if(!d){bd.innerHTML='<div class="av-msg">附件还没加载</div>';return}
  const ext=(/\.([A-Za-z0-9]+)$/.exec(f.name)||[])[1]?.toLowerCase()||'',type=f.type||'';
  const buf=async()=>await (await fetch(d)).arrayBuffer();
  try{
    if(ext==='pdf'||type==='application/pdf'){const L=await pdfLib();const pdf=await L.getDocument({data:new Uint8Array(await buf())}).promise;bd.innerHTML='';
      const wrap=document.createElement('div');wrap.className='av-pdf';bd.appendChild(wrap);const w=Math.min(bd.clientWidth-16,900),dpr=Math.min(devicePixelRatio||1,2);
      for(let i=1;i<=Math.min(pdf.numPages,80);i++){if(v.hidden||v._f!==f)return;const pg=await pdf.getPage(i),vp0=pg.getViewport({scale:1}),sc=w/vp0.width,vp=pg.getViewport({scale:sc*dpr});
        const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;c.style.width=w+'px';c.style.height=(vp.height/dpr)+'px';wrap.appendChild(c);await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise}
      if(pdf.numPages>80){const m=document.createElement('div');m.className='av-msg';m.textContent='只预览前 80 页';wrap.appendChild(m)}}
    else if(ext==='docx'){await loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');const r=await mammoth.convertToHtml({arrayBuffer:await buf()});bd.innerHTML='<div class="av-doc">'+cleanHtml(r.value)+'</div>'}
    else if(/^image\//.test(type)||['png','jpg','jpeg','gif','webp','heic'].includes(ext)){bd.innerHTML='';const im=new Image();im.className='av-img';im.src=d;bd.appendChild(im)}
    else if(/^text\//.test(type)||['txt','md','csv','json','log','tex','py','js','html','xml'].includes(ext)){const t=new TextDecoder().decode(await buf());bd.innerHTML='<pre class="av-txt"></pre>';bd.firstChild.textContent=t.slice(0,300000)}
    else bd.innerHTML='<div class="av-msg">这种文件不能在页面里预览<br><button class="btn" id="avDl2">下载</button></div>'}
  catch(err){bd.innerHTML='<div class="av-msg">预览失败：'+esc(err.message||String(err))+'<br><button class="btn" id="avDl2">下载</button></div>'}}
$('#attView').addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;if(t.id==='avX')closeAtt();else if(t.id==='avDl'||t.id==='avDl2'){const f=$('#attView')._f;if(f)dlAtt(f)}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&$('#attView')&&!$('#attView').hidden)closeAtt()});

/* ---------- live formatting layer + undo/redo ---------- */
function edLiveHtml(v){const e=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  return v.split('\n').map(l=>{let h=e(l);const hd=/^(#{1,3}\s+)(.*)$/.exec(h);
    h=h.replace(/\*\*([^*\n]+?)\*\*/g,'<i class="mk">**</i><b class="bd">$1</b><i class="mk">**</i>').replace(/==([^=\n]+?)==/g,'<i class="mk">==</i><mark>$1</mark><i class="mk">==</i>');
    h=h.replace(/([。，、！？；：…．]+)/g,'<span class="pn">$1</span>');
    if(hd)h='<span class="hd"><i class="mk">'+hd[1]+'</i>'+h.slice(hd[1].length)+'</span>';return h}).join('\n')+'\n'}
function edLive(){if(RICH.on)return;const ta=$('#edText'),o=$('#edHl');if(!ta||!o)return;if(o.hidden||TOUCH&&document.activeElement===ta)return;o.innerHTML=edLiveHtml(ta.value)}
/* phones: while typing, the real text is shown (so the caret always matches); the formatted view appears when the keyboard closes */
const TOUCH=matchMedia('(hover:none)').matches||navigator.maxTouchPoints>0&&matchMedia('(any-pointer:coarse)').matches; /* also an iPad with a trackpad */
if(TOUCH){$('#edBody').addEventListener('focusin',ev=>{if(ev.target.id==='edText')$('#edWrap').classList.add('typing')});$('#edBody').addEventListener('focusout',ev=>{if(ev.target.id==='edText'){$('#edWrap')?.classList.remove('typing');setTimeout(()=>{edLive();refit()},0)}})}
const EH={u:[],r:[],last:'',sel:[0,0],burst:false,t:null};
function histReset(){EH.u=[];EH.r=[];EH.last=S.ed?S.ed.body:'';EH.burst=false;clearTimeout(EH.t);histBtns()}
function histBtns(){const a=$('#undoBtn'),b=$('#redoBtn');if(a)a.disabled=!EH.u.length;if(b)b.disabled=!EH.r.length}
function histSync(){const ta=$('#edText');if(!ta||EH.busy)return;if(ta.value!==EH.last){if(!EH.burst){EH.u.push({v:EH.last,s:EH.sel});if(EH.u.length>200)EH.u.shift();EH.r=[]}EH.burst=true;clearTimeout(EH.t);EH.t=setTimeout(()=>EH.burst=false,700);EH.last=ta.value}histBtns()}
function histGo(d){const ta=$('#edText');if(!ta||ta.hidden)return;if(RICH.on)return richHist(d);const from=d<0?EH.u:EH.r,to=d<0?EH.r:EH.u;if(!from.length)return;
  const st=from.pop();to.push({v:ta.value,s:[ta.selectionStart,ta.selectionEnd]});EH.busy=true;ta.value=st.v;const p=Math.min(st.s?st.s[1]:st.v.length,st.v.length);ta.setSelectionRange(p,p);EH.last=st.v;EH.burst=false;clearTimeout(EH.t);EH.busy=false;
  S.ed.body=st.v;autosize();touch();ta.focus();histBtns()}
document.addEventListener('selectionchange',()=>{if(RICH.on){if(RICH.comp||!S.ed)return;const p=rSelPts();if(p){RICH.sel=rRead(rBox(),p).pos;EH.sel={r:RICH.sel}}return}const ta=document.activeElement;if(ta&&ta.id==='edText')EH.sel=[ta.selectionStart,ta.selectionEnd]});
$('#edBody').addEventListener('keydown',ev=>{if(ev.target.id!=='edText'&&ev.target.id!=='edRich')return;const m=ev.ctrlKey||ev.metaKey;if(!m||ev.altKey)return;const k=ev.key.toLowerCase();
  if(k==='b'){ev.preventDefault();fmtText('b')}else if(k==='z'&&!ev.shiftKey){ev.preventDefault();histGo(-1)}else if((k==='z'&&ev.shiftKey)||k==='y'){ev.preventDefault();histGo(1)}});
