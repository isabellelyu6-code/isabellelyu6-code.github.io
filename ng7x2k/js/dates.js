'use strict';
/* dates: 「见面」 — every date / every time we met. kind 'date' records: {id,date,title,place,text,photos[],created} */
const sortDates=()=>S.dates.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.created||0)-(b.created||0));
const dateParts=s=>{const[y,m,d]=(s||'0000-00-00').split('-');return{y,m:+m,d:+d}};
const MON=['','JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];

const MCN=['','一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'],WD=['SUN','MON','TUE','WED','THU','FRI','SAT'];
const MONEN=['','JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
const UTC=s=>{const[y,m,d]=s.split('-');return Date.UTC(+y,m-1,+d)},ISO=t=>new Date(t).toISOString().slice(0,10),DAY=864e5;
function nextTrip(){const t=(S.story&&S.story.ending&&S.story.ending.trip)||'',d=t?dayNum(t)-dayNum(todayStr()):-1;return d>=0?{d,t}:null}
/* a date record may cover several days: optional x.end, or a legacy "（12/26–28）" in the title */
const SPAN_RE=/[（(]\s*(\d{1,2})[\/.](\d{1,2})\s*[–\-—~]\s*(?:(\d{1,2})[\/.])?(\d{1,2})\s*[）)]/;
function dateSpan(x){
  if(x.end&&x.end>x.date)return{a:x.date,b:x.end};
  const m=SPAN_RE.exec(x.title||'');if(!m)return{a:x.date,b:x.date};
  const y=+x.date.slice(0,4),m1=+m[1],d1=+m[2],m2=m[3]?+m[3]:m1,d2=+m[4];
  const a=y+'-'+pad(m1)+'-'+pad(d1);let b=(m2<m1?y+1:y)+'-'+pad(m2)+'-'+pad(d2);
  return b>a&&UTC(b)-UTC(a)<=40*DAY?{a,b}:{a:x.date,b:x.date};
}
/* 标题里夹带的日期（日期已经在左边了）一律不显示：括号里的范围、2025.12.24、12.24-12.29、12月24日…… */
const DATE_BITS=[/[（(]\s*\d{1,4}[\/.\-]\d{1,2}(?:[\/.\-]\d{1,2})?\s*(?:[–\-—~至到]\s*(?:\d{1,2}[\/.])?\d{1,2})?\s*[）)]/g,/\d{4}\s*[年\/.\-]\s*\d{1,2}\s*(?:[月\/.\-]\s*\d{1,2}\s*[日号]?)?(?:\s*[–\-—~至到]\s*(?:\d{1,2}\s*[月\/.\-]\s*)?\d{1,2}\s*[日号]?)?/g,/\d{1,2}\s*[月\/.\-]\s*\d{1,2}\s*[日号]?(?:\s*[–\-—~至到]\s*(?:\d{1,2}\s*[月\/.\-]\s*)?\d{1,2}\s*[日号]?)?/g];
const cleanTitle=t=>{let r=(t||'').replace(SPAN_RE,'');for(const re of DATE_BITS)r=r.replace(re,' ');return r.replace(/^[\s·,，、:：\-–—~|]+|[\s·,，、:：\-–—~|]+$/g,'').replace(/\s{2,}/g,' ').trim()};
const dateTitle=x=>cleanTitle(x.title);
/* 有照片的约会，不再显示选过「不想显示」的标题，只让照片说话（只是不显示，原文都还在） */
const thash=t=>{let h=5381;for(const c of t)h=(h*33^c.codePointAt(0))>>>0;return h};
const lowTitle=x=>{const t=dateTitle(x);const l=S.cfg&&S.cfg.hideTitles;return !!t&&(Array.isArray(l)?l.includes(t):[2306856446,6435429,6133122].includes(thash(t)))};
function liveStart(){
  if(S.cfg.live)return S.cfg.live;
  const d=sortDates().find(x=>/同居/.test(x.title||''));return d?d.date:'';
}
/* the whole relationship as a calendar: one small square per day. rose = met, gold = trip, pink = living together */
function dateMap(asc){
  const tdy=todayStr(),lit=new Map(),live=liveStart();
  if(live)for(let t=UTC(live);t<=UTC(tdy);t+=DAY)lit.set(ISO(t),{k:'live'});
  let first=asc[0].date,last=tdy;
  asc.forEach(d=>{const sp=dateSpan(d),multi=sp.b>sp.a;if(sp.a<first)first=sp.a;if(sp.b>last)last=sp.b;
    for(let t=UTC(sp.a);t<=UTC(sp.b);t+=DAY){const o=lit.get(ISO(t));if(!o||o.k==='live'||(multi&&o.k==='met')||!multi&&!o.d)lit.set(ISO(t),{k:multi?'trip':'met',d})}});
  if(live&&live<first)first=live;
  const t0=UTC(first),t1=UTC(last);
  let st=t0-((new Date(t0).getUTCDay()+6)%7)*DAY;const weeks=Math.ceil((t1-st)/DAY/7)+1;
  const grid=h('div',{class:'dm-grid'}),labs=h('div',{class:'dm-labs'});let k=0,lastM=-1,lastW=-9;
  for(let w=0;w<weeks;w++){
    for(let r=0;r<7;r++){
      const t=st+(w*7+r)*DAY,iso=ISO(t),o=lit.get(iso);
      const c=h('i',{class:(o?'on '+o.k:'')+(iso===tdy?' today':'')+(t>UTC(tdy)?' fut':'')+(t<t0||t>t1?' out':''),title:iso});
      if(o){c.style.setProperty('--i',Math.min(k++,160));if(o.d)c.onclick=()=>openDate(o.d)}
      grid.append(c);
    }
    const mid=new Date(st+(w*7+3)*DAY).getUTCMonth();if(mid!==lastM&&w-lastW>=3){lastM=mid;lastW=w;labs.append(h('span',{style:'left:'+(w*17)+'px'},(mid===0?String(new Date(st+(w*7+3)*DAY).getUTCFullYear())+' ':'')+(mid+1)+'月'))}
  }
  const leg=h('div',{class:'dm-leg'},h('span',{},h('i',{class:'met'}),'见面'),h('span',{},h('i',{class:'trip'}),'旅行'),live&&h('span',{},h('i',{class:'live'}),'住在一起'));
  const wrap=h('div',{class:'dm'},h('div',{class:'dm-sc'},labs,grid),leg);
  const goEnd=()=>{const sc=wrap.firstChild;sc.scrollLeft=sc.scrollWidth};requestAnimationFrame(goEnd);setTimeout(goEnd,80);setTimeout(goEnd,400);
  return wrap;
}
function renderDates(){
  const box=$('#bd-dates'),asc=sortDates(),tdy=todayStr(),past=asc.filter(d=>d.date<=tdy),n=past.length;
  const last=past[past.length-1],since=last?dayNum(tdy)-dayNum(last.date):null,nt=nextTrip();
  const num=h('span',{class:'hn'},'0');
  const hero=h('div',{class:'hero dthero'},h('div',{class:'eyebrow'},'我们一起出去过'),h('div',{class:'hero-n'},num,h('span',{class:'hu'},'次')),
    h('div',{class:'hero-s'},n?(since<=0?'最近一次就是今天':'最近一次是 '+since+' 天前'):(VIEW?'还没有记录':'点右上角 ＋ 记下第一次')),liveStart()&&h('div',{class:'hero-w'},'住在一起第 '+(dayNum(tdy)-dayNum(liveStart())+1)+' 天'));
  setTimeout(()=>countUp(num,n,1400),30);
  const trip=nt&&h('div',{class:'dt-next'},h('small',{},'下一次'),h('b',{},nt.d===0?'今天出发 ✈':'北欧 还有 '+nt.d+' 天 ✈'),h('i',{class:'trail'}));
  const actions=h('div',{class:'us-quick'},
    h('a',{class:'button',href:'#',onclick:tap(()=>openDateShow())},h('i',{class:'f7-icons'},'play_fill'),'放映'),
    !VIEW&&h('a',{class:'button',href:'#',onclick:tap(bulkDates)},h('i',{class:'f7-icons'},'calendar_badge_plus'),'批量粘贴'));
  if(!asc.length){box.replaceChildren(hero,actions,h('div',{class:'us-empty'},h('div',{class:'e'},ndImg('heart',84)),(VIEW?'还没有记录':'把我们每次出去玩 见面都记下来\n也可以点「批量粘贴」 一次贴上写好的日期清单')));return}
  const no=new Map(asc.map((d,i)=>[d.id,i+1])),wrap=h('div',{class:'tl'});let cy='',cm='';
  for(const x of asc.slice().reverse()){
    const p=dateParts(x.date);
    if(p.y!==cy){cy=p.y;cm='';wrap.append(h('div',{class:'er-y'},h('b',{},p.y),h('i')))}
    if(p.m!==cm){cm=p.m;wrap.append(h('div',{class:'er-m'},h('b',{},MONEN[p.m]),h('span',{},MCN[p.m])))}
    wrap.append(entryRow(x,1,no.get(x.id),x.date>tdy));
  }
  box.replaceChildren(...[hero,trip,h('div',{class:'dm-cap'},'亮着的每一格 都是我们一起过的一天'),dateMap(asc),actions,wrap,mascotFoot()].filter(Boolean));
}

function openDate(x){
  const isNew=!x;x=x||{id:uid(),date:todayStr(),photos:[],created:Date.now()};
  const photos=x.photos.slice(),pending=[];
  const date=h('input',{type:'date',value:x.date}),endD=h('input',{type:'date',value:x.end||''}),title=h('input',{type:'text',value:x.title||'',placeholder:'比如：第一次去格林威治',maxlength:80}),place=h('input',{type:'text',value:x.place||'',placeholder:'地点（可选）',maxlength:60}),text=h('textarea',{placeholder:'一两句话，写下那天最想记住的…',style:'min-height:100px'},x.text||'');
  const pv=h('div',{class:'us-pv'});
  const drawPv=()=>pv.replaceChildren(...photos.map((id,i)=>{const e=h('div',{},h('i',{onclick:()=>{photos.splice(i,1);drawPv()}},'×'));fetchPhoto('th',id).then(u=>{if(u)e.style.backgroundImage='url('+u+')'}).catch(()=>{});return e}),...pending.map((p,i)=>h('div',{style:'background-image:url('+p.url+')'},h('i',{onclick:()=>{pending.splice(i,1);drawPv()}},'×'))));
  const file=h('input',{type:'file',accept:'image/*',multiple:true,hidden:true,onchange:e=>{for(const f of e.target.files)pending.push({f,url:URL.createObjectURL(f)});e.target.value='';drawPv()}});
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    if(save.dataset.b)return;save.dataset.b=1;
    try{
      const ph=await savePhotos(x,photos,pending,(a,b)=>{save.textContent=a+'/'+b});
      const o=Object.assign({},x,{date:date.value||todayStr(),end:(endD.value&&endD.value>(date.value||todayStr()))?endD.value:'',title:title.value.trim(),place:place.value.trim(),text:text.value,photos:ph.photos,srcs:ph.srcs,pd:ph.pd,updated:Date.now()});
      const i=S.dates.findIndex(m=>m.id===o.id),prev=i>=0?S.dates[i]:null;if(i>=0)S.dates[i]=o;else S.dates.push(o);
      app.popup.close();render();toast(ph.again?'已记下，有 '+ph.again+' 张本来就有，没有重复放':'已记下');
      bgPut('date',o,()=>{if(prev){const j=S.dates.findIndex(m=>m.id===o.id);if(j>=0)S.dates[j]=prev}else S.dates=S.dates.filter(m=>m.id!==o.id);render()});
      for(const id of (x.photos||[]).filter(id=>!photos.includes(id))){Store.del('ph',id).catch(()=>{});Store.del('th',id).catch(()=>{})}
    }catch(e){toast('保存失败：'+(e.message||e));delete save.dataset.b;save.textContent='保存'}
  })},'保存');
  popup({title:isNew?'记一次デート':'编辑',right:save,body:h('div',{},
    list(row('日期',date),row('到（旅行可选）',endD),row('标题',title),row('地点',place),row('那天',text)),
    h('div',{class:'block'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>file.click())},'＋ 添加照片（一两张就好）'),file),pv,
    !isNew&&h('div',{class:'block'},h('a',{class:'button button-round color-red',href:'#',onclick:tap(()=>confirmDel('删除这一次的记录和照片？',async()=>{await Store.del('date',x.id);for(const id of x.photos||[]){Store.del('ph',id).catch(()=>{});Store.del('th',id).catch(()=>{})}S.dates=S.dates.filter(m=>m.id!==x.id);app.popup.close();render()}))},'删除')))});
  drawPv();
}

/* paste a whole list: one line per date, e.g. "2025-01-01 公园" / "2025.1.1 公园" */
function bulkDates(){
  const ta=h('textarea',{style:'min-height:240px',placeholder:'每行一次，日期在前，后面是标题：\n2025-11-01 公园，第一次见面\n2025.12.26 看展\n2026年2月22日 吃火锅'});
  const info=h('div',{class:'block-footer'},'');
  const parse=()=>{const out=[];for(const ln of ta.value.split('\n')){const m=/(\d{4})\s*[-./年]\s*(\d{1,2})\s*[-./月]\s*(\d{1,2})\s*日?\s*[,，:：、\-–—]*\s*(.*)$/.exec(ln.trim());if(m){let t=m[4].trim(),end='';const r=/^[~\-–—至到]\s*(?:(\d{1,2})\s*[-./月]\s*)?(\d{1,2})\s*日?\s*[,，:：、]*\s*(.*)$/.exec(t);const d0=m[1]+'-'+pad(+m[2])+'-'+pad(+m[3]);if(r){const m2=r[1]?+r[1]:+m[2];end=(m2<+m[2]?+m[1]+1:m[1])+'-'+pad(m2)+'-'+pad(+r[2]);t=r[3].trim()}out.push({date:d0,end:end>d0?end:'',title:t})}}return out};
  ta.oninput=()=>info.textContent='识别到 '+parse().length+' 条';
  let busy=false;
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    if(busy)return;const items=parse();if(!items.length){toast('没有识别到日期，格式：2025-11-01 标题');return}
    busy=true;save.textContent='添加中…';let k=0;
    try{for(const it of items){if(S.dates.some(d=>d.date===it.date&&(d.title||'')===it.title))continue;const o={id:uid(),date:it.date,end:it.end||'',title:it.title,place:'',text:'',photos:[],created:Date.now()+k};S.dates.push(o);await Store.put('date',o);k++}
      app.popup.close();render();toast('已添加 '+k+' 条，点开每一条可以补照片和文字')}catch(e){busy=false;save.textContent='添加';toast('添加失败：'+(e.message||e))}
  })},'添加');
  popup({title:'批量粘贴日期',right:save,body:h('div',{},list(h('li',{class:'item-content item-input'},h('div',{class:'item-inner'},h('div',{class:'item-input-wrap'},ta)))),info,foot('贴上之后，每一条都可以再点开补照片、地点和文字。重复的日期+标题会自动跳过。'))});
}

/* 约会回放: cinematic auto-play through every date, with music */
function openDateShow(o){
  o=o&&(o.from||o.ids)?o:{};const all=sortDates();let asc=o.ids?all.filter(d=>o.ids.includes(d.id)):o.from?all.filter(d=>d.date>=o.from&&d.date<=o.to):all;if(!asc.length){toast('先记几次见面吧');return}
  const sh=$('#dshow');sh.hidden=false;document.body.classList.add('story-open');let i=Math.max(0,asc.findIndex(d=>d.id===o.at)),timer=0,alive=true,front=0,paused=false,tw=0;
  Music.start();
  const L=[h('div',{class:'sl'}),h('div',{class:'sl'})],stage=h('div',{class:'stage'}),no=h('div',{class:'dn'}),dd=h('div',{class:'dd'}),tt=h('div',{class:'dt2'}),pl=h('div',{class:'dp'}),tx=h('div',{class:'dx'}),fill=h('i'),bar=h('div',{class:'sbar'},fill);
  const close=()=>{alive=false;clearTimeout(timer);clearInterval(sub);clearInterval(bgTimer);clearInterval(tw);sh.hidden=true;sh.replaceChildren();document.onkeydown=null;if($('#story').hidden)document.body.classList.remove('story-open')};
  sh.replaceChildren(...L,h('div',{class:'veil'}),stage,h('div',{class:'dgrain'}),h('div',{class:'lb t'}),h('div',{class:'lb b'}),bar,h('div',{class:'cap'},no,dd,tt,pl,tx),Music.button(),h('a',{class:'x',href:'#',onclick:e=>{e.preventDefault();e.stopPropagation();close()}},h('i',{class:'f7-icons'},'xmark')));
  Music.sync();
  sh.onclick=()=>{paused=!paused;toast(paused?'已暂停':'继续');if(!paused)next()};
  document.onkeydown=e=>{if(e.key==='Escape')close()};
  const fin=()=>{no.textContent='';dd.textContent='';tt.textContent=(o.from||o.ids)?'放完啦':'到今天 我们一起出去玩了 '+asc.filter(d=>d.date<=todayStr()).length+' 次';pl.textContent=(o.from||o.ids)?'':'以后还有好多次';tx.textContent='';L.forEach(l=>l.classList.remove('on'))};
  const allPh=()=>{const o=[];S.dates.concat(S.mem).forEach(m=>(m.photos||[]).forEach(id=>o.push({id,date:m.date})));return o};
  const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const poolFor=x=>{
    const base=uniq(o.pool?(x.photos||[]).filter(id=>o.pool.includes(id)):(x.photos||[])),own=shuf(base).slice(0,21),have=new Set(x.photos||[]),t=UTC(x.date),all=allPh().filter(o=>!have.has(o.id));
    const near=(d)=>all.filter(o=>Math.abs(UTC(o.date)-t)<=d*DAY).sort((a,b)=>Math.abs(UTC(a.date)-t)-Math.abs(UTC(b.date)-t));
    let out=own.slice();
    if(out.length<9){const m=near(2).concat(near(30)).map(o=>o.id).filter((id,i,a)=>a.indexOf(id)===i&&!out.includes(id));out=out.concat(m.slice(0,9-out.length))}
    if(out.length<3){const rest=shuf(all.map(o=>o.id).filter(id=>!out.includes(id)));out=out.concat(rest.slice(0,3-out.length))}
    return out.slice(0,21);
  };
  let sub=0,bgTimer=0;
  const clearStage=()=>{[...stage.children].forEach(c=>{c.classList.add('out');setTimeout(()=>c.remove(),900)})};
  const setSlide=u=>{const nf=1-front,a=L[nf],b=L[front];a.className='sl';a.style.backgroundImage=u?'url('+u+')':'';a.classList.toggle('nophoto',!u);void a.offsetWidth;a.classList.add('on');b.classList.remove('on');front=nf};
  /* a slow photo wall: columns of photos drifting up/down in opposite directions; 1–2 photos → one big photo */
  function buildWall(us){
    const w=h('div',{class:'wall'});
    if(us.length<3){const c=h('div',{class:'solo'},us.map((u,i)=>h('img',{src:u,class:i?'':'on'})));w.append(c);
      if(us.length>1){let k=0;sub=setInterval(()=>{k=(k+1)%us.length;[...c.children].forEach((e,i)=>e.classList.toggle('on',i===k))},2600)}
    }else{
      const n=us.length>=12?3:2,cols=[...Array(n)].map(()=>[]);us.forEach((u,i)=>cols[i%n].push(u));
      cols.forEach((list,ci)=>{let run=list;while(run.length<4)run=run.concat(list);
        const img=u=>h('img',{src:u,draggable:'false'});
        w.append(h('div',{class:'wc'},h('div',{class:'wt'+(ci%2?' rv':''),style:'animation-duration:'+(26+ci*7+run.length*3)+'s'},run.map(img),run.map(img))))});
    }
    return w;
  }
  async function play(){
    clearInterval(sub);clearInterval(bgTimer);
    if(i>=asc.length){fin();timer=setTimeout(()=>{i=0;play()},7000);return}
    const x=asc[i],p=dateParts(x.date),ids=poolFor(x);
    const urls=await Promise.all(ids.map(id=>fetchPhoto('th',id).catch(()=>null)));if(!alive)return;
    const us=urls.filter(Boolean);let k=0;clearStage();setSlide(us[Math.floor(Math.random()*us.length)]||null);
    if(us.length)stage.append(buildWall(us));
    if(us.length>1)bgTimer=setInterval(()=>{k=(k+1)%us.length;if(!paused)setSlide(us[k])},4200);
    const sp=dateSpan(x),multi=sp.b>sp.a;
    no.textContent='第 '+(all.indexOf(x)+1)+' 次';dd.textContent=p.y+'.'+pad(p.m)+'.'+pad(p.d)+(multi?' – '+dateParts(sp.b).m+'.'+dateParts(sp.b).d:'');tt.textContent=lowTitle(x)&&us.length?'':dateTitle(x);pl.textContent=x.place&&!us.length?'📍 '+x.place:'';tx.textContent='';
    const cap=sh.querySelector('.cap');cap.style.animation='none';void cap.offsetWidth;cap.style.animation='';
    clearInterval(tw);if(x.text)tw=typeText(tx,x.text,60);
    fill.style.animation='none';void fill.offsetWidth;fill.style.animation='';fill.style.width=((i+1)/asc.length*100)+'%';
    const nx=asc[i+1];if(nx)poolFor(nx).slice(0,6).forEach(id=>fetchPhoto('th',id).catch(()=>{}));
    timer=setTimeout(()=>{if(!paused)next()},Math.min(24000,Math.max(7000,us.length*1300,(x.text||'').length*140+4500)));
  }
  function next(){clearTimeout(timer);i++;play()}
  play();
}

/* 同一天同一个标题记了两次的：留内容最多的那条，照片都并过去 */
function dupGroups(){const g={};S.dates.forEach(d=>{const k=d.date+'|'+(d.title||'').trim();(g[k]=g[k]||[]).push(d)});
  const w=x=>(x.photos||[]).length+(x.text?1:0)+(x.place?1:0);return Object.values(g).filter(a=>a.length>1).map(a=>a.sort((x,y)=>w(y)-w(x)||(x.created||0)-(y.created||0)))}
const dupDates=()=>dupGroups().flatMap(a=>a.slice(1));
function dedupeDates(){
  const gs=dupGroups(),n=dupDates().length;if(!n){toast('没有重复的');return}
  confirmDel('有 '+n+' 条是重复记的，合成一条？照片和文字都会并到留下的那条。',async()=>{
    try{await allowSave();for(const [k,...r] of gs){const o=JSON.parse(JSON.stringify(k));o.pd=o.pd||{};o.photos=o.photos||[];const even=(o.srcs||[]).length===o.photos.length;if(even)o.srcs=o.srcs||[];
      for(const x of r){const ex=(x.srcs||[]).length===(x.photos||[]).length;(x.photos||[]).forEach((id,i)=>{if(o.photos.includes(id))return;o.photos.push(id);if(even)o.srcs.push(ex?x.srcs[i]:'');if(x.pd&&x.pd[id])o.pd[id]=x.pd[id]});
        if(x.text&&!(o.text||'').includes(x.text))o.text=[o.text,x.text].filter(Boolean).join('\n');if(!o.place)o.place=x.place||''}
      await Store.put('date',o);S.dates[S.dates.indexOf(k)]=o;for(const x of r){await Store.del('date',x.id);S.dates=S.dates.filter(d=>d.id!==x.id)}}
      render();toast('合好了')}catch(e){render();toast('没弄完：'+(e.message||e))}});
}
