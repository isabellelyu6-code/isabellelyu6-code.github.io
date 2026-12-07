'use strict';
/* dates: 「见面」 — every date / every time we met. kind 'date' records: {id,date,title,place,text,photos[],created} */
const sortDates=()=>S.dates.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.created||0)-(b.created||0));
const dateParts=s=>{const[y,m,d]=(s||'0000-00-00').split('-');return{y,m:+m,d:+d}};
const MON=['','JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];

const MCN=['','一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'],WD=['SUN','MON','TUE','WED','THU','FRI','SAT'];
const MONEN=['','JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
const UTC=s=>{const[y,m,d]=s.split('-');return Date.UTC(+y,m-1,+d)},ISO=t=>new Date(t).toISOString().slice(0,10),DAY=864e5;
function nextTrip(){const t=(S.story&&S.story.ending&&S.story.ending.trip)||'',d=t?dayNum(t)-dayNum(todayStr()):-1;return d>=0?{d,t}:null}
/* the whole relationship as a calendar: one cell per day, lit = we met */
function dateMap(asc){
  const tdy=todayStr(),have=new Map();asc.forEach(d=>{if(!have.has(d.date))have.set(d.date,d)});
  const t0=UTC(asc[0].date),t1=Math.max(UTC(asc[asc.length-1].date),UTC(tdy));
  let st=t0-((new Date(t0).getUTCDay()+6)%7)*DAY;const weeks=Math.ceil((t1-st)/DAY/7)+1;
  const grid=h('div',{class:'dm-grid'}),labs=h('div',{class:'dm-labs'});let k=0,lastM=-1;
  for(let w=0;w<weeks;w++){
    for(let r=0;r<7;r++){
      const t=st+(w*7+r)*DAY,iso=ISO(t),d=have.get(iso),dt=new Date(t),m=dt.getUTCMonth();
      if(r===0||dt.getUTCDate()===1){}
      const c=h('i',{class:(d?'on':'')+(iso===tdy?' today':'')+(t>UTC(tdy)?' fut':'')+(t<t0||t>t1?' out':''),title:iso});
      if(d){c.style.setProperty('--i',k++);c.onclick=()=>openDate(d)}
      grid.append(c);
    }
    const mid=new Date(st+(w*7+3)*DAY).getUTCMonth();if(mid!==lastM){lastM=mid;labs.append(h('span',{style:'left:'+(w*14)+'px'},(mid===0?String(new Date(st+(w*7+3)*DAY).getUTCFullYear())+' ':'')+(mid+1)+'月'))}
  }
  const wrap=h('div',{class:'dm'},h('div',{class:'dm-sc'},labs,grid));
  requestAnimationFrame(()=>{const sc=wrap.firstChild;sc.scrollLeft=sc.scrollWidth});
  return wrap;
}
function renderDates(){
  const box=$('#bd-dates'),asc=sortDates(),tdy=todayStr(),past=asc.filter(d=>d.date<=tdy),n=past.length;
  const last=past[past.length-1],since=last?dayNum(tdy)-dayNum(last.date):null,nt=nextTrip();
  const num=h('div',{class:'hero-n'},'0');
  const hero=h('div',{class:'hero dthero'},h('div',{class:'eyebrow'},'デート · DATES'),num,h('div',{class:'hero-u'},h('i'),n?(since<=0?'LAST · TODAY':'LAST · '+since+' DAYS AGO'):'—',h('i')),
    h('div',{class:'hero-s'},n?'一起出去过 '+n+' 次':'点右上角 ＋ 记下第一次'));
  setTimeout(()=>countUp(num,n,1400),30);
  const trip=nt&&h('div',{class:'dt-next'},h('small',{},'NEXT'),h('b',{},nt.d===0?'今天出发':'北欧 · 还有 '+nt.d+' 天'),h('i',{class:'trail'}));
  const actions=h('div',{class:'us-quick'},
    h('a',{class:'button',href:'#',onclick:tap(openDateShow)},h('i',{class:'f7-icons'},'play_fill'),'回放'),
    h('a',{class:'button',href:'#',onclick:tap(bulkDates)},h('i',{class:'f7-icons'},'calendar_badge_plus'),'批量粘贴'),
    h('a',{class:'button',href:'#',onclick:tap(dedupeDates)},h('i',{class:'f7-icons'},'doc_on_doc'),'去重'),
    h('a',{class:'button',href:'#',onclick:tap(openMusicSheet)},h('i',{class:'f7-icons'},'music_note'),'音乐'));
  if(!asc.length){box.replaceChildren(hero,actions,h('div',{class:'us-empty'},h('div',{class:'e'},'♡'),'把你们每一次出去玩、见面都记下来。\n也可以点「批量粘贴」，一次贴上你写好的日期清单。'));return}
  const no=new Map(asc.map((d,i)=>[d.id,i+1])),wrap=h('div',{class:'tl'});let cy='',cm='';
  for(const x of asc.slice().reverse()){
    const p=dateParts(x.date);
    if(p.y!==cy){cy=p.y;cm='';wrap.append(h('div',{class:'er-y'},h('b',{},p.y),h('i')))}
    if(p.m!==cm){cm=p.m;wrap.append(h('div',{class:'er-m'},h('b',{},MONEN[p.m]),h('span',{},MCN[p.m])))}
    wrap.append(entryRow(x,1,no.get(x.id),x.date>tdy));
  }
  box.replaceChildren(...[hero,trip,h('div',{class:'dm-cap'},'每一个亮起的格子，都是一次见面'),dateMap(asc),actions,wrap].filter(Boolean));
}

function openDate(x){
  const isNew=!x;x=x||{id:uid(),date:todayStr(),photos:[],created:Date.now()};
  const photos=x.photos.slice(),pending=[];
  const date=h('input',{type:'date',value:x.date}),title=h('input',{type:'text',value:x.title||'',placeholder:'比如：第一次去格林威治',maxlength:80}),place=h('input',{type:'text',value:x.place||'',placeholder:'地点（可选）',maxlength:60}),text=h('textarea',{placeholder:'一两句话，写下那天最想记住的…',style:'min-height:100px'},x.text||'');
  const pv=h('div',{class:'us-pv'});
  const drawPv=()=>pv.replaceChildren(...photos.map((id,i)=>{const e=h('div',{},h('i',{onclick:()=>{photos.splice(i,1);drawPv()}},'×'));fetchPhoto('th',id).then(u=>{if(u)e.style.backgroundImage='url('+u+')'}).catch(()=>{});return e}),...pending.map((p,i)=>h('div',{style:'background-image:url('+p.url+')'},h('i',{onclick:()=>{pending.splice(i,1);drawPv()}},'×'))));
  const file=h('input',{type:'file',accept:'image/*',multiple:true,hidden:true,onchange:e=>{for(const f of e.target.files)pending.push({f,url:URL.createObjectURL(f)});e.target.value='';drawPv()}});
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    if(save.dataset.b)return;save.dataset.b=1;
    try{
      for(let i=0;i<pending.length;i++){save.textContent=(i+1)+'/'+pending.length;photos.push(await uploadPhoto(pending[i].f))}
      const o=Object.assign({},x,{date:date.value||todayStr(),title:title.value.trim(),place:place.value.trim(),text:text.value,photos,updated:Date.now()});
      await Store.put('date',o);for(const id of (x.photos||[]).filter(id=>!photos.includes(id))){Store.del('ph',id).catch(()=>{});Store.del('th',id).catch(()=>{})}
      const i=S.dates.findIndex(m=>m.id===o.id);if(i>=0)S.dates[i]=o;else S.dates.push(o);
      app.popup.close();render();toast('已记下 💗');
    }catch(e){toast('保存失败：'+(e.message||e));delete save.dataset.b;save.textContent='保存'}
  })},'保存');
  popup({title:isNew?'记一次デート':'编辑',right:save,body:h('div',{},
    list(row('日期',date),row('标题',title),row('地点',place),row('那天',text)),
    h('div',{class:'block'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>file.click())},'＋ 添加照片（一两张就好）'),file),pv,
    !isNew&&h('div',{class:'block'},h('a',{class:'button button-round color-red',href:'#',onclick:tap(()=>confirmDel('删除这一次的记录和照片？',async()=>{await Store.del('date',x.id);for(const id of x.photos||[]){Store.del('ph',id).catch(()=>{});Store.del('th',id).catch(()=>{})}S.dates=S.dates.filter(m=>m.id!==x.id);app.popup.close();render()}))},'删除')))});
  drawPv();
}

/* paste a whole list: one line per date, e.g. "2025-11-01 徐家汇 抽卡" / "2025.11.1 徐家汇" */
function bulkDates(){
  const ta=h('textarea',{style:'min-height:240px',placeholder:'每行一次，日期在前，后面是标题：\n2025-11-01 徐家汇，第一次见面\n2025.12.26 北京\n2026年2月22日 天文馆和滴水湖'});
  const info=h('div',{class:'block-footer'},'');
  const parse=()=>{const out=[];for(const ln of ta.value.split('\n')){const m=/(\d{4})\s*[-./年]\s*(\d{1,2})\s*[-./月]\s*(\d{1,2})\s*日?\s*[,，:：、\-–—]*\s*(.*)$/.exec(ln.trim());if(m)out.push({date:m[1]+'-'+pad(+m[2])+'-'+pad(+m[3]),title:m[4].trim()})}return out};
  ta.oninput=()=>info.textContent='识别到 '+parse().length+' 条';
  let busy=false;
  const save=h('a',{class:'link',href:'#',onclick:tap(async()=>{
    if(busy)return;const items=parse();if(!items.length){toast('没有识别到日期，格式：2025-11-01 标题');return}
    busy=true;save.textContent='添加中…';let k=0;
    try{for(const it of items){if(S.dates.some(d=>d.date===it.date&&(d.title||'')===it.title))continue;const o={id:uid(),date:it.date,title:it.title,place:'',text:'',photos:[],created:Date.now()+k};S.dates.push(o);await Store.put('date',o);k++}
      app.popup.close();render();toast('已添加 '+k+' 条，点开每一条可以补照片和文字')}catch(e){busy=false;save.textContent='添加';toast('添加失败：'+(e.message||e))}
  })},'添加');
  popup({title:'批量粘贴日期',right:save,body:h('div',{},list(h('li',{class:'item-content item-input'},h('div',{class:'item-inner'},h('div',{class:'item-input-wrap'},ta)))),info,foot('贴上之后，每一条都可以再点开补照片、地点和文字。重复的日期+标题会自动跳过。'))});
}

/* 约会回放: cinematic auto-play through every date, with music */
function openDateShow(){
  const asc=sortDates();if(!asc.length){toast('先记几次デート吧');return}
  const sh=$('#dshow');sh.hidden=false;document.body.classList.add('story-open');let i=0,timer=0,alive=true,front=0,paused=false,tw=0;
  Music.start();
  const L=[h('div',{class:'sl'}),h('div',{class:'sl'})],no=h('div',{class:'dn'}),dd=h('div',{class:'dd'}),tt=h('div',{class:'dt2'}),pl=h('div',{class:'dp'}),tx=h('div',{class:'dx'}),fill=h('i'),bar=h('div',{class:'sbar'},fill);
  const close=()=>{alive=false;clearTimeout(timer);clearInterval(tw);sh.hidden=true;sh.replaceChildren();document.onkeydown=null;document.body.classList.remove('story-open')};
  sh.replaceChildren(...L,h('div',{class:'veil'}),h('div',{class:'dgrain'}),h('div',{class:'lb t'}),h('div',{class:'lb b'}),bar,h('div',{class:'cap'},no,dd,tt,pl,tx),Music.button(),h('a',{class:'x',href:'#',onclick:e=>{e.preventDefault();e.stopPropagation();close()}},h('i',{class:'f7-icons'},'xmark')));
  Music.sync();
  sh.onclick=()=>{paused=!paused;toast(paused?'已暂停':'继续');if(!paused)next()};
  document.onkeydown=e=>{if(e.key==='Escape')close()};
  const fin=()=>{no.textContent='';dd.textContent='';tt.textContent='到今天，我们一起出去过 '+asc.filter(d=>d.date<=todayStr()).length+' 次';pl.textContent='还有很多次，在路上。';tx.textContent='';L.forEach(l=>l.classList.remove('on'))};
  async function play(){
    if(i>=asc.length){fin();timer=setTimeout(()=>{i=0;play()},7000);return}
    const x=asc[i],p=dateParts(x.date),id=(x.photos||[])[0];
    const u=id?await fetchPhoto('ph',id).catch(()=>null):null;if(!alive)return;
    const nf=1-front,a=L[nf],b=L[front];a.className='sl k'+Math.floor(Math.random()*3);a.style.backgroundImage=u?'url('+u+')':'';a.classList.toggle('nophoto',!u);void a.offsetWidth;a.classList.add('on');b.classList.remove('on');front=nf;
    no.textContent='第 '+(i+1)+' 次';dd.textContent=p.y+'.'+pad(p.m)+'.'+pad(p.d);tt.textContent=x.title||'';pl.textContent=x.place?'📍 '+x.place:'';tx.textContent='';
    const cap=sh.querySelector('.cap');cap.style.animation='none';void cap.offsetWidth;cap.style.animation='';
    clearInterval(tw);if(x.text)tw=typeText(tx,x.text,60);
    fill.style.animation='none';void fill.offsetWidth;fill.style.animation='';fill.style.width=((i+1)/asc.length*100)+'%';
    const nx=asc[i+1],nid=nx&&(nx.photos||[])[0];if(nid)fetchPhoto('ph',nid).catch(()=>{});
    timer=setTimeout(()=>{if(!paused)next()},Math.max(6000,Math.min(11000,(x.text||'').length*140+4500)));
  }
  function next(){clearTimeout(timer);i++;play()}
  play();
}

/* remove exact duplicates (same date + title); keeps the one with photos/text, else the oldest */
function dedupeDates(){
  const g={};S.dates.forEach(d=>{(g[d.date+'|'+(d.title||'')]=g[d.date+'|'+(d.title||'')]||[]).push(d)});
  const rm=[];Object.values(g).forEach(a=>{if(a.length<2)return;a.sort((x,y)=>((y.photos||[]).length+(y.text?1:0)+(y.place?1:0))-((x.photos||[]).length+(x.text?1:0)+(x.place?1:0))||(x.created||0)-(y.created||0));rm.push(...a.slice(1))});
  if(!rm.length){toast('没有重复的');return}
  confirmDel('删除 '+rm.length+' 条重复记录？（相同日期和标题只保留一条）',async()=>{for(const d of rm)await Store.del('date',d.id).catch(()=>{});const ids=new Set(rm.map(d=>d.id));S.dates=S.dates.filter(d=>!ids.has(d.id));render();toast('已清理 '+rm.length+' 条')});
}
