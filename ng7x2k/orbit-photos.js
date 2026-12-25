'use strict';
/* photos: compress -> encrypt -> upload; lazy fetch with a small queue; shared small utilities */
async function bitmapOf(file){try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){return await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(file)})}}
function scaled(bm,max,q,asCanvas){const w=bm.width,hh=bm.height,k=Math.min(1,max/Math.max(w,hh));const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(hh*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return asCanvas?c:c.toDataURL('image/jpeg',q)}
async function uploadPhoto(file){
  const bm=await bitmapOf(file),id=uid();
  const big=scaled(bm,1400,.8,true);            // decode once; thumbnail is made from the smaller canvas
  const th=document.createElement('canvas'),k=360/Math.max(big.width,big.height);th.width=Math.round(big.width*k);th.height=Math.round(big.height*k);th.getContext('2d').drawImage(big,0,0,th.width,th.height);
  if(bm.close)bm.close();
  await Promise.all([Store.putStr('th',id,th.toDataURL('image/jpeg',.72)),Store.putStr('ph',id,big.toDataURL('image/jpeg',.8))]);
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
const tiles=new Set();
function tileOff(el){tiles.delete(el);el.firstChild.style.backgroundImage='';el.classList.remove('ld');if(el._u)URL.revokeObjectURL(el._u);el._u=''}
const io=new IntersectionObserver(es=>{for(const e of es){const el=e.target;el._on=e.isIntersecting;
  if(!el.isConnected){tileOff(el);io.unobserve(el);continue}
  if(!el._on||el._u||el._w)continue;el._w=1;
  fetchPhoto('th',el.dataset.id).then(u=>{el._w=0;if(!u||!el.isConnected||!el._on)return;el._u=blobURL(u);el.firstChild.style.backgroundImage='url("'+el._u+'")';el.classList.add('ld');tiles.add(el);
    if(tiles.size>60)for(const t of [...tiles]){if(tiles.size<=60)break;if(!t._on||!t.isConnected)tileOff(t)}
  }).catch(()=>{el._w=0})}},{rootMargin:'300px'});
function photoEl(id,onclick,extra){const e=h('div',{class:'us-ph','data-id':id,onclick},h('b'));if(extra)e.append(extra);io.observe(e);return e}
/* fade-in on scroll for cards */
const rio=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}},{threshold:.05});

/* ---------- small utilities ---------- */
const sortMem=()=>S.mem.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.created||0)-(a.created||0));
const sortAsc=()=>S.mem.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.created||0)-(b.created||0));
const fmtDate=s=>{const[y,m,d]=(s||'').split('-');return y?y+'.'+m+'.'+d:''};
/* 完全一样的照片只显示一张：DUP.m 记着「多出来的 -> 留着的」，只影响显示，不动原来的内容 */
let DUP={m:{},k:''};try{const d=JSON.parse(localStorage.getItem('orbit-dup')||'null');if(d&&d.m)DUP=d}catch(e){}
function uniq(list){const have=new Set(list),seen=new Set(),o=[];for(const id of list){const c=DUP.m[id]||id;if(seen.has(c))continue;seen.add(c);o.push(have.has(c)?c:id)}return o}
/* 所有照片：回忆里的 + 约会里的（约会里的按各自拍的那天算），一张只算一次 */
const rawPhotos=()=>{const seen=new Set(),o=[];
  for(const x of S.mem.concat(S.dates))for(const id of x.photos||[]){if(seen.has(id))continue;seen.add(id);
    o.push({id,day:(x.pd&&x.pd[id])||x.date||'',cap:(x.title?(typeof cleanTitle==='function'?cleanTitle(x.title):x.title):''),c:x.created||0})}
  return o};
const allPhotos=()=>{const raw=rawPhotos(),ok=new Set(uniq(raw.map(p=>p.id)));return raw.filter(p=>ok.has(p.id))};
const slides=()=>allPhotos().sort((a,b)=>a.day.localeCompare(b.day)||a.c-b.c).map(p=>({id:p.id,cap:p.cap,date:fmtDate(p.day)}));
function typeText(el,text,ms,done){let i=0;const t=setInterval(()=>{i+=2;el.textContent=text.slice(0,i);if(i>=text.length){clearInterval(t);done&&done()}},ms);return t}
function countUp(el,to,ms){const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e).toLocaleString('en-US');if(k<1&&el.isConnected)requestAnimationFrame(f)})(t0)}
function burstHearts(x,y){for(let i=0;i<12;i++){const a=Math.random()*6.28,d=60+Math.random()*110;const e=h('div',{class:'us-fly',style:`left:${x}px;top:${y}px;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d-60}px;--r:${Math.floor(Math.random()*80-40)}deg`},ndImg(ND[i%3],30));document.body.append(e);setTimeout(()=>e.remove(),1500)}}
