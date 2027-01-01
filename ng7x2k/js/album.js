'use strict';
/* 相册：按月份排、选择删除、找重复。删掉的照片会进「最近删除」，随时能放回来 */
let albumMode='all',albumPick=null;

/* ---- 删照片 ----
   swap: 重复照片 -> 留下的那张。写在背面的故事、收藏、信里用到它的地方都转给留下的那张 */
/* 一张照片连同它藏起来的重复一起算，不然删了一张另一张又冒出来 */
function withTwins(list){const c=new Set(list.map(id=>DUP.m[id]||id));return [...new Set(list.concat(rawPhotos().map(p=>p.id).filter(id=>c.has(DUP.m[id]||id))))]}
const recHas=(x,set)=>(x.photos||[]).some(id=>set.has(id));
async function removePhotos(list,swap){
  await allowSave();
  const set=new Set(swap?list:withTwins(list)),sw=swap||new Map(),items=[],jobs=[];
  for(const kind of ['mem','date'])for(const x of S[LIVE_ARR[kind]])if(recHas(x,set)){
    const ph=x.photos,even=(x.srcs||[]).length===ph.length,o=Object.assign({},x,{photos:[]});if(even)o.srcs=[];if(x.pd)o.pd=Object.assign({},x.pd);
    ph.forEach((id,i)=>{
      if(!set.has(id)){o.photos.push(id);if(even)o.srcs.push(x.srcs[i]);return}
      items.push({photo:id,kind,rec:x.id,date:x.date,day:(x.pd&&x.pd[id])||x.date,src:even?x.srcs[i]:''});if(o.pd)delete o.pd[id]});
    jobs.push([kind,x,o]);
  }
  const story=S.story&&(S.story.chapters||[]).some(c=>(c.imgs||[]).some(id=>set.has(id)))?JSON.parse(JSON.stringify(S.story)):null;
  if(story)story.chapters.forEach((c,ci)=>{if(!(c.imgs||[]).some(id=>set.has(id)))return;
    c.imgs.forEach(id=>{if(set.has(id))items.push({photo:id,kind:'story',rec:c.title||'',ch:ci,date:'',day:''})});
    c.imgs=[...new Set(c.imgs.map(id=>set.has(id)?sw.get(id)||'':id).filter(Boolean))]});
  if(!items.length)return null;
  /* 先记下从哪里拿走的，再动原来的记录：中途断网也不会丢 */
  const row={id:uid(),type:'photoTrash',at:Date.now(),items};
  await Store.put('home',row);S.home=[row,...S.home];
  for(const [from,to] of sw){
    if(!set.has(from)||set.has(to))continue;
    const a=CardBack.find(from),b=CardBack.find(to),t=PhotoStory.text(from);
    if(a&&(!b||!(b.text||b.voice||b.ink))){const r=Object.assign({},a,{id:'back-'+to,photo:to,star:!!(a.star||(b&&b.star)),text:a.text||PhotoStory.text(to)});await Store.put('home',r);S.home=[r,...S.home.filter(q=>q.id!==r.id)]}
    else if(!a&&t&&!PhotoStory.text(to))await PhotoStory.setText(to,t);
    else if(a&&a.star&&b&&!b.star){const r=Object.assign({},b,{star:true});await Store.put('home',r);S.home=[r,...S.home.filter(q=>q.id!==r.id)]}
    for(const l of S.letters)if(l.photo===from){const o=Object.assign({},l,{photo:to});await Store.put('letter',o);S.letters[S.letters.indexOf(l)]=o}
  }
  for(const [kind,x,o] of jobs){
    const arr=S[LIVE_ARR[kind]],empty=kind==='mem'&&!o.photos.length&&!o.title&&!o.text&&!o.place;
    if(empty){await Store.drop(kind,x.id);S.mem=S.mem.filter(m=>m.id!==x.id)}
    else{await Store.put(kind,o);const i=arr.findIndex(m=>m.id===x.id);if(i>=0)arr[i]=o}
  }
  if(story){story.chapters.forEach((c,i)=>{const n=S.story.chapters[i]&&S.story.chapters[i].notes;if(n)c.notes=n});S.story=story;await saveStory()}
  return row;
}
/* 放回原来的地方；原来那条记录已经没了，就按日期新建一条 */
async function restorePhotos(rowId,only){
  await allowSave();
  const row=S.home.find(x=>x.id===rowId);if(!row)return 0;
  const back=row.items.filter(q=>!only||q.photo===only),rest=row.items.filter(q=>only&&q.photo!==only),dirty=new Map();let st=false;
  for(const q of back){
    if(q.kind==='story'){const cs=(S.story&&S.story.chapters)||[],c=cs.find(z=>(z.title||'')===q.rec)||cs[q.ch];if(c&&!(c.imgs||[]).includes(q.photo)){c.imgs=(c.imgs||[]).concat(q.photo);st=true}continue}
    const arr=S[LIVE_ARR[q.kind]];
    let kind=q.kind,x=arr.find(z=>z.id===q.rec);
    if(!x){kind='mem';x=S.mem.find(z=>z.date===q.date);if(!x){x={id:uid(),date:q.date,title:'',text:'',place:'',who:2,photos:[],srcs:[],created:Date.now()};S.mem.push(x)}}
    if((x.photos||[]).includes(q.photo))continue;
    const even=(x.srcs||[]).length===(x.photos||[]).length;
    x.photos=(x.photos||[]).concat(q.photo);if(even)x.srcs=(x.srcs||[]).concat(q.src||'');
    if(q.day&&q.day!==x.date){x.pd=x.pd||{};x.pd[q.photo]=q.day}
    dirty.set(x,kind);
  }
  for(const [x,kind] of dirty)await Store.put(kind,x);
  if(st)await saveStory();
  scanK='';
  const next=Object.assign({},row,{items:rest});
  if(rest.length){await Store.put('home',next);S.home[S.home.indexOf(row)]=next}else{await Store.drop('home',row.id);S.home=S.home.filter(x=>x!==row)}
  return new Set(back.map(q=>q.photo)).size;
}
/* 删完给一个「撤销」 */
function undoToast(text,row){
  if(!row)return;
  app.toast.create({text,closeTimeout:7000,destroyOnClose:true,closeButton:true,closeButtonText:'撤销',on:{closeButtonClick(){restorePhotos(row.id).then(()=>{UI.render();toast('放回去了')}).catch(e=>toast('没放回去：'+(e.message||e)))}}}).open();
}
async function removeWithUI(list,swap){
  const dlg=app.dialog.preloader('正在删…');
  try{const row=await removePhotos(list,swap);dlg.close();UI.render();undoToast('删了 '+list.length+' 张',row);return true}
  catch(e){dlg.close();UI.render();toast('没删成：'+(e.message||e));return false}
}
/* 最近删除里的照片（保管箱那一页用） */
function photoTrashEls(done){
  return S.home.filter(x=>x.type==='photoTrash'&&x.items&&x.items.length).sort((a,b)=>b.at-a.at).map(x=>{
    const ids=[...new Set(x.items.map(q=>q.photo))],d=new Date(x.at);
    const run=only=>restorePhotos(x.id,only).then(n=>{UI.render();done();toast('放回了 '+n+' 张')}).catch(e=>toast('没放回去：'+(e.message||e)));
    return h('div',{class:'pt-row'},h('small',{},(d.getMonth()+1)+'月'+d.getDate()+'日删的 · '+ids.length+' 张'+(VIEW?'':' · 点一张就放回去')),
      h('div',{class:'us-grid'},ids.map(id=>photoEl(id,()=>{if(!VIEW)run(id)}))),
      !VIEW&&ids.length>1&&h('button',{class:'btn2',onclick:()=>run()},'全部放回去'))});
}

/* ---- 相册页 ---- */
function renderAlbum(){
  const m=$('#bd-album'),all=allPhotos().sort((a,b)=>b.day.localeCompare(a.day)||b.c-a.c);
  document.querySelectorAll('.pickbar').forEach(e=>e.remove());
  if(!all.length){albumPick=null;m.replaceChildren(h('div',{class:'us-empty'},h('div',{class:'e'},ndImg('heart',84)),(VIEW?'还没有照片':'还没有照片 点右上角的 ＋ 或点下面导入')),VIEW?'':h('div',{class:'us-quick'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(bulkImport)},'导入照片')));return}
  const hid=rawPhotos().length-all.length,shown=albumMode==='all'?all:all.filter(p=>CardBack.find(p.id)?.star),ids=shown.map(p=>p.id),caps=shown.map(p=>(p.cap?p.cap+' · ':'')+fmtDate(p.day));
  if(albumPick){const live=new Set(ids);for(const id of [...albumPick])if(!live.has(id))albumPick.delete(id)}
  const q=(icon,t,fn)=>h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(fn)},h('i',{class:'f7-icons'},icon),t);
  const months=[];shown.forEach((p,i)=>{const k=p.day.slice(0,7),l=months[months.length-1];if(l&&l.k===k)l.a.push(i);else months.push({k,a:[i]})});
  const bar=albumPick&&pickBar();
  const tile=i=>{const id=ids[i],e=photoEl(id,()=>{
      if(!albumPick){openLB(ids,i,caps);return}
      albumPick.has(id)?albumPick.delete(id):albumPick.add(id);e.classList.toggle('sel',albumPick.has(id));bar.sync()});
    if(albumPick&&albumPick.has(id))e.classList.add('sel');return e};
  m.classList.toggle('picking',!!albumPick);
  m.replaceChildren(
    h('div',{class:'block-title'},shown.length+' 张照片',h('button',{class:'album-filter',onclick:()=>{albumMode=albumMode==='all'?'star':'all';renderAlbum();slideIn($('#bd-album'),albumMode==='all'?-1:1)}},albumMode==='all'?'☆ 收藏':'全部'),!VIEW&&!albumPick&&S.home.some(x=>x.type==='photoTrash')&&h('button',{class:'album-filter',onclick:()=>Nest.open('tools')},'最近删除')),
    albumPick?'':h('div',{class:'us-quick al-q'},q('play_rectangle','放映',()=>openShow(slides())),!VIEW&&q('photo_on_rectangle','导入照片',bulkImport),!VIEW&&q('checkmark_circle','选照片',()=>{albumPick=new Set();renderAlbum()}),!VIEW&&q('square_on_square','找重复',openDupes)),
    !VIEW&&!albumPick&&hid?h('div',{class:'al-dup'},'有 '+hid+' 张重复的 已经藏起来了',h('button',{type:'button',onclick:openDupes},'删掉它们')):'',
    ...(shown.length?months.map(g=>h('div',{},h('div',{class:'al-m'},g.k?g.k.slice(0,4)+' 年 '+(+g.k.slice(5))+' 月':'没有日期',h('span',{},g.a.length+' 张')),h('div',{class:'us-grid'},g.a.map(tile)))):[h('div',{class:'block'},'还没有收藏的照片')]),
    mascotFoot());
  scanDupes();
  if(bar){m.append(bar.el);bar.sync()}
}
function pickBar(){
  const n=h('span',{}),del=h('button',{class:'pk-del',type:'button',onclick:()=>{
    const list=[...albumPick];if(!list.length)return;
    confirmDel('删掉这 '+list.length+' 张？约会和回忆里也会一起拿掉。删错了可以在「最近删除」里放回来。',async()=>{albumPick=null;await removeWithUI(list)})}},'删除'),mv=h('button',{type:'button',onclick:()=>{const l=[...albumPick];if(l.length)askDay(l)}},'改日期');
  const el=h('div',{class:'pickbar'},h('button',{type:'button',onclick:()=>{albumPick=null;renderAlbum()}},'取消'),n,mv,del);
  return{el,sync(){const k=albumPick?albumPick.size:0;n.textContent=k?k+' 张':'点照片来选';del.disabled=mv.disabled=!k}};
}

/* ---- 找重复：把每张缩略图压成 32×32 的灰度小图来比，在手机上自己算，照片不会传出去 ---- */
const SIG=new Map();
async function photoSig(id){
  if(SIG.has(id))return SIG.get(id);
  const u=await Store.getStr('th',id);if(!u)return null;
  const s=blobURL(u),im=new Image();
  try{await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=s})}catch(e){URL.revokeObjectURL(s);return null}
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,64,64);URL.revokeObjectURL(s);
  const d=x.getImageData(0,0,64,64).data,g=new Uint8Array(1024);let sum=0,sq=0;const rgb=[0,0,0];
  for(let Y=0;Y<32;Y++)for(let X=0;X<32;X++){let v=0;for(const o of [0,1,64,65]){const k=((Y*2)*64+X*2+o)*4;v+=d[k]*.3+d[k+1]*.59+d[k+2]*.11;rgb[0]+=d[k];rgb[1]+=d[k+1];rgb[2]+=d[k+2]}v/=4;g[Y*32+X]=v;sum+=v;sq+=v*v}
  const mean=sum/1024,r={g,mean,sd:Math.sqrt(Math.max(0,sq/1024-mean*mean)),rgb:rgb.map(v=>v/4096),ar:im.naturalWidth/im.naturalHeight};
  SIG.set(id,r);return r;
}
/* 3 = 完全同一张（自动藏起来只认这个）；2 = 同一张；1 = 很像（连拍那种）；0 = 不一样 */
function sameLevel(a,b,near){
  if(Math.abs(a.mean-b.mean)>9||Math.abs(a.ar-b.ar)>.03*a.ar)return 0;
  if(Math.max(...a.rgb.map((v,i)=>Math.abs(v-b.rgb[i])))>12)return 0;
  let s=0,mx=0,cr=0;for(let i=0;i<1024;i++){const d=Math.abs(a.g[i]-b.g[i]);s+=d;if(d>mx)mx=d;if((i&127)===127&&s>1024*9)return 0}
  s/=1024;
  if(s<=1&&mx<=7)return 3;
  if(s<=2&&mx<=Math.max(5,Math.min(18,a.sd*.5)))return 2;
  if(!near||a.sd<10)return 0;
  for(let i=0;i<1024;i++)cr+=(a.g[i]-a.mean)*(b.g[i]-b.mean);
  return cr/1024/(a.sd*b.sd||1)>.95?1:0;
}
/* 照片有变动时在后台比一次，完全一样的只留一张来显示 */
let scanK='',scanT=0;
const photoKey=()=>{let h=5381;for(const p of rawPhotos().map(p=>p.id).sort())for(let i=0;i<p.length;i++)h=(h*33^p.charCodeAt(i))>>>0;return 'v1-'+h};
function setDup(r,k){
  const m={};for(const g of r.exact)g.slice(1).forEach(x=>{m[x.id]=g[0].id});
  const ch=JSON.stringify(m)!==JSON.stringify(DUP.m);DUP={m,k:r.miss?'':k};try{localStorage.setItem('orbit-dup',JSON.stringify(DUP))}catch(e){}return ch}
function scanDupes(){
  const k=photoKey();if(k===DUP.k||k===scanK)return;clearTimeout(scanT);
  scanT=setTimeout(()=>{if(!KEY||document.hidden)return;scanK=k;
    findDupes(()=>{},()=>!!KEY&&photoKey()===k).then(r=>{
      if(!r){scanK='';return}
      if(!setDup(r,k))return;
      const go=()=>document.querySelector('.us-viewer,.photo-reverse,.cpv,.pp,.popup.modal-in,.dialog.modal-in')||albumPick?setTimeout(go,1500):UI.render();go()}).catch(()=>{scanK=''})},2500)}
/* 刚传上来的照片如果本来就有，就用原来那张，不再多存一份。返回「新的 -> 原来的」 */
async function alreadyHave(ids){
  const m=new Map();if(!ids.length)return m;
  /* 比对太久就算了，先把照片存上；重复的之后相册会自己藏起来 */
  const t0=Date.now(),late=()=>{if(Date.now()-t0>9000)throw 0},sig=id=>within(photoSig(id),4000).catch(()=>null);
  try{
    const mine=new Set(ids),old=rawPhotos().filter(p=>!mine.has(p.id)),pool=[];
    for(let i=0;i<old.length;i+=8){late();(await Promise.all(old.slice(i,i+8).map(p=>sig(p.id)))).forEach((s,k)=>{if(s)pool.push([old[i+k].id,s])})}
    for(const id of ids){const s=await sig(id);if(!s)continue;const hit=pool.find(q=>sameLevel(s,q[1],false)===3);if(hit)m.set(id,DUP.m[hit[0]]||hit[0]);else pool.push([id,s])}
    for(const id of m.keys())for(const k of ['th','ph'])Store.drop(k,id).catch(()=>{});
  }catch(e){m.clear()}
  return m;
}
/* 编辑页保存照片：上传、去重、并把每张的来源和日期跟着照片走，不会错位 */
async function savePhotos(x,keep,pending,step){
  const ids=[],key=new Map(),even=(x.srcs||[]).length===(x.photos||[]).length;
  if(even)(x.photos||[]).forEach((id,i)=>key.set(id,x.srcs[i]));
  for(let i=0;i<pending.length;i++){step(i+1,pending.length);const p=pending[i];if(!p.id)p.id=await uploadPhoto(p.f);ids.push(p.id);key.set(p.id,fileKey(p.f))}
  const m=await alreadyHave(ids),had=new Set(keep);let again=0;
  for(const id of ids){const t=m.get(id)||id,pe=pending.find(p=>p.id===id);if(pe)pe.final=t;if(m.has(id)){again++;if(!key.has(t))key.set(t,key.get(id))}if(!had.has(t)){had.add(t);keep.push(t)}}
  const pd={};for(const id of keep)if(x.pd&&x.pd[id])pd[id]=x.pd[id];
  return{photos:keep,srcs:keep.map(id=>key.get(id)||''),pd,again,top:l=>[...new Set(l.map(k=>typeof k==='string'?k:k.final))].filter(id=>keep.includes(id))};
}
/* 某一天的照片该放进哪条记录：那天的约会 > 住在一起之后的那条 > 那天的回忆 > 新建一条 */
function homeFor(d){
  const lv=liveStart(),x=S.dates.find(x=>{const sp=dateSpan(x);return d>=sp.a&&d<=sp.b})||(lv&&d>=lv&&d<=todayStr()?liveRec():null);
  if(x)return['date',x];
  const m=S.mem.find(x=>x.date===d);return['mem',m||{id:uid(),date:d,title:'',text:'',place:'',who:2,photos:[],srcs:[],created:Date.now()}];
}
/* 把选中的照片改到某一天（会放进那天的约会里，没有约会就放进那天的回忆） */
async function movePicked(list,day){
  await allowSave();
  const set=new Set(withTwins(list)),[tk,t0]=homeFor(day),t=JSON.parse(JSON.stringify(t0)),src=new Map(),jobs=[];
  for(const kind of ['mem','date'])for(const x of S[LIVE_ARR[kind]])if(recHas(x,set)){
    const even=(x.srcs||[]).length===x.photos.length;if(even)x.photos.forEach((id,i)=>{if(set.has(id))src.set(id,x.srcs[i])});
    if(x.id===t0.id)continue;
    const o=Object.assign({},x,{photos:x.photos.filter(id=>!set.has(id))});if(even)o.srcs=x.srcs.filter((_,i)=>!set.has(x.photos[i]));if(x.pd){o.pd=Object.assign({},x.pd);set.forEach(id=>delete o.pd[id])}
    jobs.push([kind,x,o])}
  t.photos=t.photos||[];const ok=(t.srcs||[]).length===t.photos.length;t.pd=t.pd||{};
  for(const id of set){if(!t.photos.includes(id)){t.photos.push(id);if(ok)(t.srcs=t.srcs||[]).push(src.get(id)||'')}t.pd[id]=day}
  await Store.put(tk,t);const ta=S[LIVE_ARR[tk]],ti=ta.findIndex(z=>z.id===t.id);if(ti>=0)ta[ti]=t;else ta.push(t);
  for(const [kind,x,o] of jobs){const arr=S[LIVE_ARR[kind]];
    if(kind==='mem'&&!o.photos.length&&!o.title&&!o.text&&!o.place){await Store.drop(kind,x.id);S.mem=S.mem.filter(m=>m.id!==x.id)}
    else{await Store.put(kind,o);const i=arr.findIndex(m=>m.id===x.id);if(i>=0)arr[i]=o}}
}
function askDay(list){
  const day=allPhotos().find(p=>p.id===list[0]),inp=h('input',{type:'date',class:'mv-day',value:day&&day.day||todayStr()});
  const d=app.dialog.create({title:'这 '+list.length+' 张是哪天的？',text:'会放进那天的约会里，没有约会就放进那天的回忆。',content:'<div class="mv-box"></div>',buttons:[{text:'取消'},{text:'好',strong:true,onClick:async()=>{
    if(!/^\d{4}-\d\d-\d\d$/.test(inp.value))return toast('先选个日期');const w=app.dialog.preloader('正在放…');
    try{await movePicked(list,inp.value);w.close();albumPick=null;UI.render();toast('放到 '+fmtDate(inp.value)+' 了')}catch(e){w.close();UI.render();toast('没放成：'+(e.message||e))}}}]});
  d.open();d.el.querySelector('.mv-box').append(inp);
}
/* 选照片：直接看图挑，不用在一长串日期里找 */
function pickPhoto(cur){return new Promise(ok=>{
  const end=v=>{el.classList.add('bye');setTimeout(()=>el.remove(),210);ok(v)},all=allPhotos().sort((a,b)=>b.day.localeCompare(a.day)||b.c-a.c),months=[];
  all.forEach(p=>{const k=p.day.slice(0,7),l=months[months.length-1];if(l&&l.k===k)l.a.push(p);else months.push({k,a:[p]})});
  const el=h('div',{class:'pp'},h('div',{class:'pp-top'},h('button',{type:'button',onclick:()=>end(null)},'关闭'),h('b',{},'选一张照片'),h('button',{type:'button',onclick:()=>end('')},'不放')),
    h('div',{class:'pp-sc'},months.length?months.flatMap(g=>[h('div',{class:'al-m'},g.k?g.k.slice(0,4)+' 年 '+(+g.k.slice(5))+' 月':'没有日期'),h('div',{class:'us-grid'},g.a.map(p=>{const e=photoEl(p.id,()=>end(p.id));if(p.id===cur)e.classList.add('sel');return e}))]):h('div',{class:'dup-st'},'还没有照片')));
  document.body.append(el)})}
function photoField(id){
  const f={value:id||''},box=h('div',{class:'pf'}),draw=()=>box.replaceChildren(...[f.value&&photoEl(f.value,()=>openLB([f.value],0,[])),h('button',{type:'button',class:'pf-b',onclick:async e=>{e.preventDefault();const v=await pickPhoto(f.value);if(v===null)return;f.value=v;draw()}},f.value?'换一张':'选一张照片')].filter(Boolean));
  draw();f.el=box;return f}
async function findDupes(step,alive){
  const ph=rawPhotos(),L=[];
  for(let i=0;i<ph.length;i+=6){
    const r=await Promise.all(ph.slice(i,i+6).map(p=>photoSig(p.id).catch(()=>null)));
    r.forEach((s,k)=>{if(s)L.push(Object.assign({s},ph[i+k]))});step(Math.min(ph.length,i+6),ph.length);
    await new Promise(r=>setTimeout(r));if(!alive())return null;
  }
  const up=L.map((_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i};
  const like=[],same3=[];
  for(let i=0;i<L.length;i++){
    for(let j=i+1;j<L.length;j++){const v=sameLevel(L[i].s,L[j].s,L[i].day===L[j].day);if(v===3)same3.push([i,j]);if(v>=2)up[find(j)]=find(i);else if(v===1)like.push([i,j])}
    if(i%60===59){await new Promise(r=>setTimeout(r));if(!alive())return null}
  }
  /* 哪张留下：写了故事的 > 收藏的 > 在约会里的 > 先放进来的 */
  const inDate=new Set();S.dates.forEach(d=>(d.photos||[]).forEach(id=>inDate.add(id)));
  const w=p=>(PhotoStory.has(p.id)?4:0)+(CardBack.find(p.id)?.star?2:0)+(inDate.has(p.id)?1:0);
  const group=()=>{const g=new Map();L.forEach((p,i)=>{const k=find(i);(g.get(k)||g.set(k,[]).get(k)).push(p)});return [...g.values()].filter(a=>a.length>1).map(a=>a.map((p,i)=>[p,i]).sort((x,y)=>w(y[0])-w(x[0])||x[0].c-y[0].c||x[1]-y[1]).map(x=>x[0]))};
  const same=group(),used=new Set(same.flat().map(p=>p.id));
  for(let i=0;i<up.length;i++)up[i]=i;
  for(const [a,b] of like)if(!used.has(L[a].id)&&!used.has(L[b].id))up[find(b)]=find(a);
  const lk=group();for(let i=0;i<up.length;i++)up[i]=i;for(const [a,b] of same3)up[find(b)]=find(a);
  return{same,like:lk,exact:group(),miss:ph.length-L.length};
}
function openDupes(){
  let on=true;const box=h('div',{class:'dup'}),st=h('div',{class:'dup-st'},'正在一张张比…');box.append(st);
  const p=popup({title:'找重复照片',cls:'dup-pop',left:h('a',{class:'link popup-close',href:'#'},'关闭'),body:box});
  p.on('close',()=>{on=false});
  findDupes((a,b)=>{st.textContent='正在一张张比… '+a+' / '+b},()=>on).then(r=>{
    if(!r||!on)return;if(setDup(r,photoKey()))UI.render();
    if(!r.same.length&&!r.like.length){st.textContent='没有重复的照片'+(r.miss?'（有 '+r.miss+' 张没读到，联网再试一次）':'');return}
    const rm=new Set(),swap=new Map(),go=h('button',{class:'dup-go',type:'button'});
    const sync=()=>{go.disabled=!rm.size;go.textContent=rm.size?'删掉打叉的 '+rm.size+' 张':'没有要删的'};
    const draw=(a,pre)=>{
      if(pre)a.slice(1).forEach(x=>rm.add(x.id));
      const els=a.map(x=>{const e=photoEl(x.id,()=>{
          if(!rm.has(x.id)&&a.filter(y=>!rm.has(y.id)).length<2){toast('这一组至少留一张');return}
          rm.has(x.id)?rm.delete(x.id):rm.add(x.id);e.classList.toggle('kill',rm.has(x.id));sync()});
        if(rm.has(x.id))e.classList.add('kill');return h('div',{},e,h('small',{},fmtDate(x.day)))});
      return h('div',{class:'dup-g'},h('div',{class:'dup-r'},els),h('button',{class:'dup-z',type:'button',onclick:()=>openLB(a.map(x=>x.id),0,a.map(x=>fmtDate(x.day)))},'放大看看'))};
    const same=r.same.map(a=>draw(a,true)),like=r.like.map(a=>draw(a,false));
    go.onclick=()=>{
      for(const a of r.same){const k=a.find(x=>!rm.has(x.id));a.forEach(x=>{if(k&&rm.has(x.id))swap.set(x.id,k.id)})}
      confirmDel('删掉打叉的 '+rm.size+' 张？每组都会留一张。删错了可以在「最近删除」里放回来。',async()=>{if(await removeWithUI([...rm],swap))p.close()})};
    box.replaceChildren(...[
      same.length&&h('div',{class:'dup-h'},'一模一样的 '+same.length+' 组',h('small',{},'打叉的会删掉 点一下照片可以换')),...(same.length?same:[]),
      like.length&&h('div',{class:'dup-h'},'同一天拍的 很像的 '+like.length+' 组',h('small',{},'可能是连拍 默认都留着 想删哪张就点哪张')),...(like.length?like:[]),
      h('div',{class:'dup-b'},go)].filter(Boolean));
    sync();
  }).catch(e=>{st.textContent='没比完：'+(e.message||e)});
}
