'use strict';
/* 相册：按月份排、选择删除、找重复。删掉的照片会进「最近删除」，随时能放回来 */
let albumMode='all',albumPick=null;

/* ---- 删照片 ----
   swap: 重复照片 -> 留下的那张。写在背面的故事、收藏、信里用到它的地方都转给留下的那张 */
const recHas=(x,set)=>(x.photos||[]).some(id=>set.has(id));
async function removePhotos(list,swap){
  await allowSave();
  const set=new Set(list),sw=swap||new Map(),items=[],jobs=[];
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
  const shown=albumMode==='all'?all:all.filter(p=>CardBack.find(p.id)?.star),ids=shown.map(p=>p.id),caps=shown.map(p=>(p.cap?p.cap+' · ':'')+fmtDate(p.day));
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
    h('div',{class:'block-title'},shown.length+' 张照片',h('button',{class:'album-filter',onclick:()=>{albumMode=albumMode==='all'?'star':'all';renderAlbum()}},albumMode==='all'?'☆ 收藏':'全部'),!VIEW&&!albumPick&&S.home.some(x=>x.type==='photoTrash')&&h('button',{class:'album-filter',onclick:()=>Nest.open('tools')},'最近删除')),
    albumPick?'':h('div',{class:'us-quick al-q'},q('play_rectangle','放映',()=>openShow(slides())),!VIEW&&q('photo_on_rectangle','导入照片',bulkImport),!VIEW&&q('checkmark_circle','选照片',()=>{albumPick=new Set();renderAlbum()}),!VIEW&&q('square_on_square','找重复',openDupes)),
    ...(shown.length?months.map(g=>h('div',{},h('div',{class:'al-m'},g.k?g.k.slice(0,4)+' 年 '+(+g.k.slice(5))+' 月':'没有日期',h('span',{},g.a.length+' 张')),h('div',{class:'us-grid'},g.a.map(tile)))):[h('div',{class:'block'},'还没有收藏的照片')]),
    mascotFoot());
  if(bar){m.append(bar.el);bar.sync()}
}
function pickBar(){
  const n=h('span',{}),del=h('button',{class:'pk-del',type:'button',onclick:()=>{
    const list=[...albumPick];if(!list.length)return;
    confirmDel('删掉这 '+list.length+' 张？约会和回忆里也会一起拿掉。删错了可以在「最近删除」里放回来。',async()=>{albumPick=null;await removeWithUI(list)})}},'删除');
  const el=h('div',{class:'pickbar'},h('button',{type:'button',onclick:()=>{albumPick=null;renderAlbum()}},'取消'),n,del);
  return{el,sync(){const k=albumPick?albumPick.size:0;n.textContent=k?'选了 '+k+' 张':'点照片来选';del.disabled=!k}};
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
/* 2 = 同一张；1 = 很像（连拍那种）；0 = 不一样 */
function sameLevel(a,b,near){
  if(Math.abs(a.mean-b.mean)>9||Math.abs(a.ar-b.ar)>.03*a.ar)return 0;
  if(Math.max(...a.rgb.map((v,i)=>Math.abs(v-b.rgb[i])))>12)return 0;
  let s=0,mx=0,cr=0;for(let i=0;i<1024;i++){const d=Math.abs(a.g[i]-b.g[i]);s+=d;if(d>mx)mx=d;if((i&127)===127&&s>1024*9)return 0}
  s/=1024;
  if(s<=2&&mx<=Math.max(5,Math.min(18,a.sd*.5)))return 2;
  if(!near||a.sd<10)return 0;
  for(let i=0;i<1024;i++)cr+=(a.g[i]-a.mean)*(b.g[i]-b.mean);
  return cr/1024/(a.sd*b.sd||1)>.95?1:0;
}
async function findDupes(step,alive){
  const ph=allPhotos(),L=[];
  for(let i=0;i<ph.length;i+=6){
    const r=await Promise.all(ph.slice(i,i+6).map(p=>photoSig(p.id).catch(()=>null)));
    r.forEach((s,k)=>{if(s)L.push(Object.assign({s},ph[i+k]))});step(Math.min(ph.length,i+6),ph.length);
    await new Promise(r=>setTimeout(r));if(!alive())return null;
  }
  const up=L.map((_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i};
  const like=[];
  for(let i=0;i<L.length;i++){
    for(let j=i+1;j<L.length;j++){const v=sameLevel(L[i].s,L[j].s,L[i].day===L[j].day);if(v===2)up[find(j)]=find(i);else if(v===1)like.push([i,j])}
    if(i%60===59){await new Promise(r=>setTimeout(r));if(!alive())return null}
  }
  /* 哪张留下：写了故事的 > 收藏的 > 在约会里的 > 先放进来的 */
  const inDate=new Set();S.dates.forEach(d=>(d.photos||[]).forEach(id=>inDate.add(id)));
  const w=p=>(PhotoStory.has(p.id)?4:0)+(CardBack.find(p.id)?.star?2:0)+(inDate.has(p.id)?1:0);
  const group=()=>{const g=new Map();L.forEach((p,i)=>{const k=find(i);(g.get(k)||g.set(k,[]).get(k)).push(p)});return [...g.values()].filter(a=>a.length>1).map(a=>a.map((p,i)=>[p,i]).sort((x,y)=>w(y[0])-w(x[0])||x[0].c-y[0].c||x[1]-y[1]).map(x=>x[0]))};
  const same=group(),used=new Set(same.flat().map(p=>p.id));
  for(let i=0;i<up.length;i++)up[i]=i;
  for(const [a,b] of like)if(!used.has(L[a].id)&&!used.has(L[b].id))up[find(b)]=find(a);
  return{same,like:group(),miss:ph.length-L.length};
}
function openDupes(){
  let on=true;const box=h('div',{class:'dup'}),st=h('div',{class:'dup-st'},'正在一张张比…');box.append(st);
  const p=popup({title:'找重复照片',cls:'dup-pop',left:h('a',{class:'link popup-close',href:'#'},'关闭'),body:box});
  p.on('close',()=>{on=false});
  findDupes((a,b)=>{st.textContent='正在一张张比… '+a+' / '+b},()=>on).then(r=>{
    if(!r||!on)return;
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
