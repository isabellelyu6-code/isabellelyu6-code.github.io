'use strict';
/* dates: 「见面」 — every date / every time we met. kind 'date' records: {id,date,title,place,text,photos[],created} */
const sortDates=()=>S.dates.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.created||0)-(b.created||0));
const dateParts=s=>{const[y,m,d]=(s||'0000-00-00').split('-');return{y,m:+m,d:+d}};
const MON=['','JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];

const MCN=['','一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'],WD=['周日','周一','周二','周三','周四','周五','周六'];
const TILT=[-1.4,1.1,-.7,1.5,-1.9,.8];
function nextTrip(){const t=(S.story&&S.story.ending&&S.story.ending.trip)||'2026-12-23',d=dayNum(t)-dayNum(todayStr());return d>=0?{d,t}:null}
function renderDates(){
  const box=$('#tab-dates'),asc=sortDates(),tdy=todayStr(),n=asc.filter(d=>d.date<=tdy).length;
  const last=asc.filter(d=>d.date<=tdy).pop(),since=last?dayNum(todayStr())-dayNum(last.date):null,nt=nextTrip();
  const pass=h('div',{class:'dt-pass'},
    h('div',{class:'pp-main'},h('small',{},'ADMIT TWO · 我们的见面'),h('div',{class:'pp-row'},h('b',{class:'pp-n'},String(n)),h('span',{class:'pp-u'},'次相见')),
      h('div',{class:'pp-s'},n?('最近一次 '+(since<=0?'就是今天':since+' 天前')+' · '+fmtDate(last.date)):'点右上角 ＋ 记下第一次')),
    h('div',{class:'pp-stub'},h('i',{class:'pp-bar'}),h('small',{},'No.'+String(n).padStart(4,'0'))),
    h('div',{class:'pp-stamp'},'FOREVER'));
  const trip=nt&&h('div',{class:'dt-next'},h('span',{class:'jet'},'✈'),h('div',{},h('small',{},'下一站'),h('b',{},nt.d===0?'今天出发！':'还有 '+nt.d+' 天，北欧见')),h('i',{class:'trail'}));
  const actions=h('div',{class:'us-quick',style:'padding-top:14px'},
    h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(openDateShow)},h('i',{class:'f7-icons'},'play_fill'),'约会回放'),
    h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(bulkDates)},h('i',{class:'f7-icons'},'calendar_badge_plus'),'批量粘贴'),
    h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(dedupeDates)},h('i',{class:'f7-icons'},'doc_on_doc'),'去重'),
    h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(openMusicSheet)},h('i',{class:'f7-icons'},'music_note'),'音乐'));
  const head=h('div',{class:'dt-head'},pass,trip,actions);
  if(!asc.length){box.replaceChildren(head,h('div',{class:'us-empty'},h('div',{class:'e'},'🎟'),'把你们每一次见面都记下来：日期、地点、一两张照片。\n也可以点「批量粘贴」，一次贴上你写好的日期清单。'));return}
  const wrap=h('div',{class:'dt-wrap'});let cur='',grid=null,k=0;
  asc.slice().reverse().forEach((x,idx)=>{
    const no=asc.length-idx,fut=x.date>tdy,p=dateParts(x.date),key=p.y+'-'+p.m;
    if(key!==cur){cur=key;k=0;wrap.append(h('div',{class:'dt-mh'},h('span',{},p.y+' · '+MCN[p.m]),h('i',{class:'sq'})));grid=h('div',{class:'dt-grid'});wrap.append(grid)}
    const wd=WD[new Date(+p.y,p.m-1,p.d).getDay()],ps=(x.photos||[]).slice(0,2),r=TILT[(idx)%TILT.length];
    const card=h('div',{class:'dt-item','style':'--r:'+r+'deg;--dx:'+((idx%2)?'10px':'-6px')},
      h('div',{class:'dt-ticket',onclick:()=>openDate(x)},
        h('div',{class:'dt-stub'},h('b',{},p.d),h('small',{},MON[p.m]),h('em',{},wd)),
        h('div',{class:'dt-body'},h('div',{class:'dt-no'},fut?'✈ 即将出发':'第 '+no+' 次'),h('div',{class:'dt-title'},x.title||fmtDate(x.date)),x.place&&h('div',{class:'dt-place'},'📍 '+x.place),x.text&&h('div',{class:'dt-text'},x.text)),
        h('div',{class:'dt-pm'},h('span',{},String(p.m).padStart(2,'0')+'·'+String(p.d).padStart(2,'0')),h('small',{},'♥ 见面'))),
      ps.length?h('div',{class:'dt-polas n'+ps.length},ps.map((id,i)=>h('div',{class:'dt-pola',style:'--pr:'+(i?4:-3.5)+'deg'},h('i',{class:'tape'}),photoEl(id,e=>{e.stopPropagation();openLB(x.photos,i,x.photos.map(()=>x.title||fmtDate(x.date)))})))):null);
    grid.append(card);rio.observe(card);k++;
  });
  box.replaceChildren(head,wrap);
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
  popup({title:isNew?'记一次见面':'编辑',right:save,body:h('div',{},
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
  const asc=sortDates();if(!asc.length){toast('先记几次见面吧');return}
  const sh=$('#dshow');sh.hidden=false;document.body.classList.add('story-open');let i=0,timer=0,alive=true,front=0,paused=false,tw=0;
  Music.start();
  const pola=h('div',{class:'dpola'},h('i',{class:'tape'}),h('div',{class:'dph'}),h('div',{class:'dwr'})),L=[h('div',{class:'sl'}),h('div',{class:'sl'})],no=h('div',{class:'dn'}),dd=h('div',{class:'dd'}),tt=h('div',{class:'dt2'}),pl=h('div',{class:'dp'}),tx=h('div',{class:'dx'}),fill=h('i'),bar=h('div',{class:'sbar'},fill);
  const close=()=>{alive=false;clearTimeout(timer);clearInterval(tw);sh.hidden=true;sh.replaceChildren();document.onkeydown=null;document.body.classList.remove('story-open')};
  sh.replaceChildren(...L,h('div',{class:'veil'}),h('div',{class:'dfloat'},'♥','✦','♥','✦','♥'),pola,bar,h('div',{class:'cap'},no,dd,tt,pl,tx),Music.button(),h('a',{class:'x',href:'#',onclick:e=>{e.preventDefault();e.stopPropagation();close()}},h('i',{class:'f7-icons'},'xmark')));
  Music.sync();
  sh.onclick=()=>{paused=!paused;toast(paused?'已暂停':'继续');if(!paused)next()};
  document.onkeydown=e=>{if(e.key==='Escape')close()};
  const fin=()=>{no.textContent='';dd.textContent='';tt.textContent='到今天，我们见过 '+asc.length+' 次';pl.textContent='还有很多次，在路上。';tx.textContent='';L.forEach(l=>l.classList.remove('on'))};
  async function play(){
    if(i>=asc.length){fin();timer=setTimeout(()=>{i=0;play()},7000);return}
    const x=asc[i],p=dateParts(x.date),id=(x.photos||[])[0];
    const u=id?await fetchPhoto('ph',id).catch(()=>null):null;if(!alive)return;
    const nf=1-front,a=L[nf],b=L[front];a.className='sl k'+Math.floor(Math.random()*3);a.style.backgroundImage=u?'url('+u+')':'';a.classList.toggle('nophoto',!u);void a.offsetWidth;a.classList.add('on');b.classList.remove('on');front=nf;
    pola.classList.toggle('none',!u);pola.querySelector('.dph').style.backgroundImage=u?'url('+u+')':'';pola.querySelector('.dwr').textContent=p.m+'.'+p.d;pola.style.setProperty('--r',(Math.random()*9-4.5).toFixed(1)+'deg');pola.classList.remove('go');void pola.offsetWidth;pola.classList.add('go');
    no.textContent='第 '+(i+1)+' 次';dd.textContent=p.y+' · '+pad(p.m)+' · '+pad(p.d);tt.textContent=x.title||'';pl.textContent=x.place?'📍 '+x.place:'';tx.textContent='';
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
