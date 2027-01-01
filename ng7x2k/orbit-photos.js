'use strict';
/* photos: compress -> encrypt -> upload; lazy fetch with a small queue; shared small utilities */
/* 选照片：选择框要挂在页面上，不然 iPhone 选完有时没反应；选的时候网站不自动刷新 */
function pickFiles(fn,accept='image/*'){
  document.querySelectorAll('.pick-in').forEach(e=>e.remove());
  const f=h('input',{type:'file',accept,multiple:true,class:'pick-in',style:'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none'});
  f.addEventListener('change',async()=>{const files=[...f.files];window.picking=Date.now();try{if(files.length)await fn(files)}finally{window.picking=0;f.remove()}});
  f.addEventListener('cancel',()=>{window.picking=0;f.remove()});
  document.body.append(f);window.picking=Date.now();f.click();
}
/* 大图用 <img> 读，比 createImageBitmap 省内存，手机不容易崩 */
function bitmapOf(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),i=new Image();i.close=()=>{URL.revokeObjectURL(u);i.src=''};i.onload=()=>ok(i);i.onerror=()=>{URL.revokeObjectURL(u);no(Error('这张照片读不出来'))};i.src=u})}
async function tries(fn,ms=45000,n=3){for(let k=1;;k++)try{return await within(fn(),ms)}catch(e){if(k>=n||VIEW||isOff())throw e;await new Promise(r=>setTimeout(r,1000*k))}}
function scaled(bm,max,q,asCanvas){const w=bm.naturalWidth||bm.width,hh=bm.naturalHeight||bm.height,k=Math.min(1,max/Math.max(w,hh));const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(hh*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return asCanvas?c:c.toDataURL('image/jpeg',q)}
async function uploadPhoto(file){
  const bm=await bitmapOf(file),id=uid();
  const big=scaled(bm,1400,.8,true);            // decode once; thumbnail is made from the smaller canvas
  const th=document.createElement('canvas'),k=360/Math.max(big.width,big.height);th.width=Math.round(big.width*k);th.height=Math.round(big.height*k);th.getContext('2d').drawImage(big,0,0,th.width,th.height);
  if(bm.close)bm.close();
  const t=th.toDataURL('image/jpeg',.72),p=big.toDataURL('image/jpeg',.8);th.width=th.height=big.width=big.height=0;
  await tries(()=>Store.putStr('th',id,t));await tries(()=>Store.putStr('ph',id,p),90000);
  return id;
}
const queue=[];let active=0;const phKeys=[];
function fetchPhoto(kind,id){
  const k=kind+id;if(photoCache.has(k))return photoCache.get(k);
  const p=new Promise((ok,no)=>{queue.push(()=>Store.getStr(kind,id).then(ok,no))});photoCache.set(k,p);pump();
  p.then(v=>{if(!v)photoCache.delete(k)},()=>photoCache.delete(k));
  if(kind==='th'){const keys=[...photoCache.keys()].filter(x=>x.startsWith('th'));while(keys.length>90)photoCache.delete(keys.shift())}
  /* 大图只留最近 8 张在内存里，翻很多张也不会越积越多 */
  if(kind==='ph'){phKeys.push(k);while(phKeys.length>3)photoCache.delete(phKeys.shift())}
  return p;
}
function pump(){while(active<3&&queue.length){const f=queue.shift();active++;f().finally(()=>{active--;pump()})}}

/* thumbnail tile: <div class="us-ph"><b/></div>, loads when scrolled near */
/* 照片用临时地址显示，不用了就能马上释放；同时最多留 60 张缩略图，滑远了的先放掉，滑回来再读 */
function blobURL(u){if(!/^data:[^,]*;base64,/.test(u))return u;const k=u.indexOf(','),b=atob(u.slice(k+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:u.slice(5,u.indexOf(';'))}))}
/* 特别大的原图先缩到手机够看的大小 */
function shrink(u){return new Promise(ok=>{const s=blobURL(u),i=new Image();i.onload=()=>{let r=u;try{r=scaled(i,1600,.85)}catch(e){}URL.revokeObjectURL(s);i.src='';ok(r)};i.onerror=()=>{URL.revokeObjectURL(s);ok(null)};i.src=s})}
/* 小图地址按照片存一份，几个地方共用；页面重画时马上就有，不会闪一下 */
const TH=new Map(),tiles=new Set();
function thOn(el,id,now){const t=TH.get(id);if(!t)return;TH.delete(id);TH.set(id,t);t.n++;el._u=t.u;el.firstChild.style.backgroundImage='url("'+t.u+'")';el.classList.add('ld');if(now)el.classList.add('now');tiles.add(el)}
function tileOff(el){tiles.delete(el);if(!el._u)return;const t=TH.get(el.dataset.id);if(t)t.n--;el._u='';el.firstChild.style.backgroundImage='';el.classList.remove('ld','now')}
function thTrim(){if(tiles.size>70)for(const t of [...tiles]){if(tiles.size<=70)break;if(!t._on||!t.isConnected)tileOff(t)}
  if(TH.size>110)for(const [id,t] of TH){if(TH.size<=110)break;if(t.n<=0){URL.revokeObjectURL(t.u);TH.delete(id)}}}
const io=new IntersectionObserver(es=>{for(const e of es){const el=e.target;el._on=e.isIntersecting;
  if(!el.isConnected){tileOff(el);io.unobserve(el);continue}
  if(!el._on||el._u||el._w)continue;const id=el.dataset.id;if(TH.has(id)){thOn(el,id,true);continue}el._w=1;
  fetchPhoto('th',id).then(u=>{el._w=0;if(!u||!el.isConnected||!el._on)return;if(!TH.has(id))TH.set(id,{u:blobURL(u),n:0});thOn(el,id);thTrim()}).catch(()=>{el._w=0})}},{rootMargin:'300px'});
function photoEl(id,onclick,extra){const e=h('div',{class:'us-ph','data-id':id,onclick},h('b'));if(extra)e.append(extra);if(TH.has(id))thOn(e,id,true);io.observe(e);return e}
/* 数字只在第一次出现时滚动 */
const counted=new Set();
function countOnce(k,el,to){if(counted.has(k)){el.textContent=to.toLocaleString('en-US');return}counted.add(k);setTimeout(()=>countUp(el,to,1200),30)}
/* 时间线每一行只淡入一次 */
const shown=new Set();
/* fade-in on scroll for cards */
const rio=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');if(e.target._k)shown.add(e.target._k);rio.unobserve(e.target)}},{threshold:.05});

/* ---------- small utilities ---------- */
const sortMem=()=>S.mem.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.created||0)-(a.created||0));
const sortAsc=()=>S.mem.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.created||0)-(b.created||0));
const fmtDate=s=>{const[y,m,d]=(s||'').split('-');return y?y+'.'+m+'.'+d:''};
/* 完全一样的照片只显示一张：DUP.m 记着「多出来的 -> 留着的」，只影响显示，不动原来的内容 */
let DUP={m:{},k:''};try{const d=JSON.parse(localStorage.getItem('orbit-dup')||'null');if(d&&d.m)DUP=d}catch(e){}
function uniq(list){const have=new Set(list),seen=new Set(),o=[];for(const id of list){const c=DUP.m[id]||id;if(seen.has(c))continue;seen.add(c);o.push(have.has(c)?c:id)}return o}
/* 这张照片算哪一天：放在某次约会里的，记的拍摄日期如果对不上那次约会，就以约会的日期为准
   （保存或转发过的照片没有拍摄时间，会被当成存下来那天）。住在一起那条跨很多天，按各自拍的那天 */
function dayPicker(){
  const lr=liveRec(),lv=liveStart(),dates=new Set(S.dates),sh=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
  return(x,id)=>{const p=x.pd&&x.pd[id];if(!p||!x.date)return p||x.date||'';if(!dates.has(x)||(x===lr&&p>=lv))return p;
    const sp=dateSpan(x);return p>=sh(sp.a,-1)&&p<=sh(sp.b,1)?p:x.date}}
/* 所有照片：回忆里的 + 约会里的 + 只放在回忆录里的。同一张在几处出现，算最早那天 */
const rawPhotos=()=>{
  const at=new Map(),o=[],dayOf=dayPicker(),cap=x=>x.title?cleanTitle(x.title):'';
  const add=(id,day,cp,c)=>{const q=at.get(id);if(q){if(day&&(!q.day||day<q.day)){q.day=day;if(cp)q.cap=cp}return}const p={id,day:day||'',cap:cp||'',c:c||0};at.set(id,p);o.push(p)};
  for(const x of S.dates.concat(S.mem))for(const id of x.photos||[])add(id,dayOf(x,id),cap(x),x.created);
  for(const c of (S.story&&S.story.chapters)||[]){const m=/(\d{4})[.\-\/年](\d{1,2})[.\-\/月](\d{1,2})/.exec(c.from||c.date||''),d=m?m[1]+'-'+pad(+m[2])+'-'+pad(+m[3]):'';for(const id of c.imgs||[])if(!at.has(id))add(id,d,c.title,0)}
  return o};
/* 完全一样的几张只出一张，日期也取最早那天：重复的多半是后来又存了一遍 */
const allPhotos=()=>{const raw=rawPhotos(),ok=new Set(uniq(raw.map(p=>p.id))),first=new Map();
  for(const p of raw){const c=DUP.m[p.id]||p.id,q=first.get(c);if(p.day&&(!q||p.day<q.day))first.set(c,p)}
  return raw.filter(p=>ok.has(p.id)).map(p=>{const q=first.get(DUP.m[p.id]||p.id);return q&&q!==p?Object.assign({},p,{day:q.day,cap:q.cap||p.cap}):p})};
const slides=()=>allPhotos().sort((a,b)=>a.day.localeCompare(b.day)||a.c-b.c).map(p=>({id:p.id,cap:p.cap,date:fmtDate(p.day)}));
function typeText(el,text,ms,done){let i=0;const t=setInterval(()=>{i+=2;el.textContent=text.slice(0,i);if(i>=text.length){clearInterval(t);done&&done()}},ms);return t}
function countUp(el,to,ms){const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e).toLocaleString('en-US');if(k<1&&el.isConnected)requestAnimationFrame(f)})(t0)}
function burstHearts(x,y){for(let i=0;i<12;i++){const a=Math.random()*6.28,d=60+Math.random()*110;const e=h('div',{class:'us-fly',style:`left:${x}px;top:${y}px;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d-60}px;--r:${Math.floor(Math.random()*80-40)}deg`},ndImg(ND[i%3],30));document.body.append(e);setTimeout(()=>e.remove(),1500)}}
