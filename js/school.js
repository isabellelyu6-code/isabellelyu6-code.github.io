/* ---------- DDL ---------- */
const STS=[S0,S1,S2,S3];
const isFin=w=>w.status===S2||w.status===S1;
const md=s=>`${+s.slice(5,7)}/${+s.slice(8)}`;
const atTime=(date,t,fallback)=>{const d=pd(date);const [h,m]=(t&&/^\d\d:\d\d$/.test(t)?t:fallback).split(':').map(Number);d.setHours(h,m);return d};
const startOf=w=>w.date?atTime(w.date,w.time,'23:59'):null;
const endOf=w=>w.date?atTime(w.dateEnd||w.date,w.endTime||w.time,'23:59'):null;
const fmtLeft=ms=>{const h=Math.floor(ms/36e5),m=Math.max(1,Math.floor(ms%36e5/6e4));return h?`${h} 小时${h<10&&m?` ${m} 分`:''}`:`${m} 分钟`};
function workSorted(){return [...S.work].sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'99').localeCompare(b.time||'99')||(a.course||'').localeCompare(b.course||''))}
function workDue(w){
  if(!w.date)return{t:'日期待定',c:''};
  const n=new Date(),today=pd(dk(n)),days=Math.round((pd(w.date)-today)/864e5);
  if(w.approx)return days>0?{t:`约 ${days} 天后`,c:''}:{t:'快到了',c:'soon'};
  const st=startOf(w),en=endOf(w);
  if(en<n){const ago=Math.round((today-pd(dk(en)))/864e5);return{t:ago?`已过 ${ago} 天`:'今天已截止',c:'late'}}
  if(st<=n)return{t:`进行中 · 还剩 ${fmtLeft(en-n)}`,c:'now'};
  if(days===0)return{t:`今天 ${w.time||''} · 还剩 ${fmtLeft(st-n)}`,c:'soon'};
  if(days===1)return{t:`明天 ${w.time||''}`,c:'soon'};
  return{t:`还有 ${days} 天`,c:days<=3?'soon':''};
}
function whenText(w){
  if(w.approx)return w.approx;
  if(!w.date)return '待定';
  return `${md(w.date)}${w.dateEnd?'–'+md(w.dateEnd):''}${w.time?' '+w.time+(w.endTime?'–'+w.endTime:''):''}`;
}
function groupLabel(w){
  if(w.group)return w.group;if(!w.date)return '日期待定';
  const y=+w.date.slice(0,4),m=+w.date.slice(5,7);return y===new Date().getFullYear()?`${m}月`:`${y}年${m}月`;
}
let lastUndo=null;
function setDone(w,done){const prev=w.status;w.status=done?S2:S0;DB.put('work',w);renderWork();
  lastUndo=()=>{w.status=prev;DB.put('work',w);renderWork()};
  toast(done?`✓ 完成：${w.task}`:`已恢复：${w.task}`,{label:'撤销',fn:()=>{if(lastUndo){lastUndo();lastUndo=null}}})}
function renderWork(){
  const courses=[...new Set(S.work.map(w=>cKey(w.course)))].filter(Boolean).sort(),busy=S.wc!=='all'||(courses.length>1&&S.work.filter(w=>S.wf==='all'||(S.wf==='fin')===isFin(w)).length>8);/* filter by course only when the list is long */
  $('#workChips').innerHTML=[['todo','待办'],['all','全部'],['fin','已完成']].map(([k,n])=>`<button class="chip" data-wf="${k}" aria-pressed="${S.wf===k}">${n}</button>`).join('')+(busy?`<span style="width:1px;background:var(--line);flex:none"></span>`:'')+
    (!busy?[]:[['all','全部课程'],...courses.map(c=>[c,c])]).map(([k,n])=>`<button class="chip" data-wc="${esc(k)}" aria-pressed="${S.wc===k}">${k!=='all'?`<span class="dot" style="background:${cColor(k)}"></span>`:''}${esc(n)}</button>`).join('');
  const now=new Date();
  const pool=workSorted().filter(w=>S.wc==='all'||cKey(w.course)===S.wc);
  const open=S.work.filter(w=>!isFin(w)),soon=open.filter(w=>['soon','now'].includes(workDue(w).c)).length,late=open.filter(w=>workDue(w).c==='late').length;
  $('#workCount').textContent=`${open.length} 项待办${soon?` · ${soon} 项很近`:''}${late?` · ${late} 项已过期`:''}`;
  let html='';
  let list=pool;
  if(S.wf==='todo')list=pool.filter(w=>!isFin(w));else if(S.wf==='fin')list=pool.filter(isFin).reverse();
  if(!list.length){html+=`<div class="empty">${S.wf==='todo'?'没有待办的 DDL，太棒了。':'这里还没有内容。'}</div>`}
  else{const groups=[];for(const w of list){const g=groupLabel(w);let G=groups.find(x=>x.g===g);if(!G)groups.push(G={g,items:[]});G.items.push(w)}
    html+=groups.map((G,gi)=>{const all=pool.filter(w=>groupLabel(w)===G.g),dn=all.filter(isFin).length;const open=true;
      return `<div class="mon"><b>${esc(G.g)}</b><span>${dn}/${all.length} 完成</span><i><em style="width:${all.length?dn/all.length*100:0}%"></em></i></div>`+(open?G.items.map(w=>{const du=workDue(w),f=isFin(w),d=w.date&&!w.approx?pd(w.date):null;
        return `<div class="wk ${f?'fin':''} ${!f?du.c:''}" style="--c:${cColor(w.course)}">
        <button class="wchk" data-wdone="${esc(w.id)}" aria-pressed="${f}" aria-label="${f?'标记为未完成':'标记为完成'}"><i>${f?'✓':''}</i></button>
        <button class="wmain" data-editwork="${esc(w.id)}">
          <div class="wl"><span class="crs">${esc(w.course)}</span>${!f?`<span class="cd ${du.c}">${du.t}</span>`:''}</div>
          <div class="tt">${esc(w.task)}</div>
          <div class="m"><span class="when">${d?`<b>${d.getMonth()+1}/${d.getDate()}</b> 周${WD[d.getDay()]}`:'<b>'+esc(whenText(w))+'</b>'}${d&&w.dateEnd?` 至 ${md(w.dateEnd)}`:''}${d&&w.time?` · ${w.time}${w.endTime?'–'+w.endTime:''}`:''}</span>${w.weight?`<span class="wt">${esc(w.weight)}</span>`:''}${w.note?`<span class="nt2">${esc(w.note)}</span>`:''}</div>
        </button></div>`}).join(''):'')}).join('')}
  const doneN=pool.filter(isFin).length;
  if(S.wf==='todo'&&doneN)html+=`<button class="chip" style="margin-top:6px" data-wf="fin">看已完成的 ${doneN} 项</button>`;
  $('#work').innerHTML=html;applyFold();
}
function workModal(w){
  const it=w||{date:dk(new Date()),time:'',course:'',task:'',weight:'',status:S0,note:''};
  modal(`<h3>${w?'编辑 DDL':'新 DDL'}</h3><div class="field"><label for="wT">任务</label><input type="text" id="wT" value="${esc(it.task)}"></div>
  <div class="two"><div class="field"><label for="wC">课程</label><input type="text" id="wC" value="${esc(it.course)}" placeholder="CHEM0006"></div><div class="field"><label for="wW">占比</label><input type="text" id="wW" value="${esc(it.weight)}" placeholder="10%"></div></div>
  <div class="two"><div class="field"><label for="wD">日期</label><input type="date" id="wD" value="${esc(it.date||'')}"></div><div class="field"><label for="wH">时间</label><input type="time" id="wH" value="${esc(/^\d\d:\d\d$/.test(it.time||'')?it.time:'')}"></div></div>
  <details class="more"${it.dateEnd||it.endTime||it.approx||it.note?' open':''}><summary>更多</summary>
  <div class="two"><div class="field"><label for="wD2">结束日期</label><input type="date" id="wD2" value="${esc(it.dateEnd||'')}"></div><div class="field"><label for="wH2">结束时间</label><input type="time" id="wH2" value="${esc(/^\d\d:\d\d$/.test(it.endTime||'')?it.endTime:'')}"></div></div>
  <div class="field"><label for="wA">大概日期</label><input type="text" id="wA" placeholder="还没定的话，比如 1/11 那周" value="${esc(it.approx||'')}"></div>
  <div class="field"><label for="wN">备注</label><textarea id="wN" rows="2">${esc(it.note)}</textarea></div></details>
  <label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" id="wS" ${isFin(it)?'checked':''} style="width:20px;height:20px;accent-color:var(--acc)"> 已完成</label>
  <div class="row">${w?'<button class="btn danger sp" data-a="del">删除</button>':''}<button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">保存</button></div>`);
  $('#box').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='no')return closeModal();
    if(a==='del'){closeModal();delUndo('work',w,w.task);return}
    const task=$('#wT').value.trim();if(!task)return $('#wT').focus();
    const o=w||{id:uid()};Object.assign(o,{task:task.slice(0,140),course:$('#wC').value.trim().slice(0,40),weight:$('#wW').value.trim().slice(0,40),date:$('#wD').value||null,dateEnd:$('#wD2').value||'',time:$('#wH').value||'',endTime:$('#wH2').value||'',approx:$('#wA').value.trim().slice(0,40),note:$('#wN').value.trim().slice(0,300),status:$('#wS').checked?S2:S0});
    if(!w)S.work.push(o);DB.put('work',o);closeModal();renderWork()};
}

/* ---------- full timetable ---------- */
let ttTerm=null;
function ttModal(){
  const all=S.tt||[],weekly=all.filter(c=>!c.date),once=all.filter(c=>c.date);
  const terms=[...new Set(weekly.map(c=>c.from<'2027-01-01'?'Term 1':'Term 2'))];
  const today=dk(new Date());
  if(!ttTerm)ttTerm=weekly.some(c=>c.from<=today&&c.to>=today)?(weekly.find(c=>c.from<=today&&c.to>=today).from<'2027-01-01'?'Term 1':'Term 2'):(terms[0]||'Term 1');
  const inTerm=weekly.filter(c=>(c.from<'2027-01-01'?'Term 1':'Term 2')===ttTerm);
  const days=[1,2,3,4,5].map(wd=>{const l=inTerm.filter(c=>c.wd===wd).sort((a,b)=>a.s.localeCompare(b.s));return l.length?`<div class="tt-day">星期${WD[wd]}</div>`+l.map(c=>`<div class="cls"><span class="t mono">${c.s}–${c.e}</span><b><span class="dot" style="background:${cColor(c.course)}"></span> ${esc(c.course)} · ${esc(c.type)}</b><small>${esc(c.room)} · ${md(c.from)}–${md(c.to)}${c.except&&c.except.length?` · ${c.except.map(md).join('、')} 不上`:''}</small></div>`).join(''):''}).join('');
  const up=once.filter(c=>c.date>=today).sort((a,b)=>(a.date+a.s).localeCompare(b.date+b.s));
  const OFFICIAL='https://timetable.ucl.ac.uk/tt/homePage.do';
  modal(`<h3>全部课表</h3><div class="chips">${terms.map(t=>`<button class="chip" data-tt="${t}" aria-pressed="${t===ttTerm}">${t}</button>`).join('')}</div>
   ${days||'<p class="empty">这个学期没有每周课程。</p>'}
   ${up.length?`<div class="tt-day" style="color:var(--acc2)">实验、测试等单次安排</div>`+up.map(c=>{const d=pd(c.date);return `<div class="cls"><span class="t mono">${md(c.date)} 周${WD[d.getDay()]}</span><b><span class="dot" style="background:${cColor(c.course)}"></span> ${esc(c.course)} · ${esc(c.type)}</b><small>${c.s}–${c.e} · ${esc(c.room)}</small></div>`}).join(''):''}
   <div class="row"><a class="btn line sp" href="${OFFICIAL}">UCL 官方课表 →</a><button class="btn pri" data-a="no">关闭</button></div>`);
  $('#box').classList.add('wide');
  $('#box').onclick=e=>{const t=e.target.closest('[data-tt]');if(t){ttTerm=t.dataset.tt;ttModal();return}if(e.target.closest('[data-a=no]'))closeModal()};
}

/* ---------- week view: classes, DDLs and plans for one week ---------- */
let wvStart=null,wvSel=null,wvT=null;
const wvMonday=d=>{const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
function weekView(){wvStart=wvMonday(new Date());wvSel=dk(new Date());const v=$('#weekv');v.hidden=false;document.body.style.overflow='hidden';renderWeek();clearInterval(wvT);wvT=setInterval(()=>{if(!v.hidden)renderWeek()},60000);
  setTimeout(()=>{const g=v.querySelector('.wv-grid');const n=v.querySelector('.wv-now');if(n&&g&&innerWidth>760)n.scrollIntoView({block:'center'})},60)}
function closeWeek(){$('#weekv').hidden=true;document.body.style.overflow='';clearInterval(wvT);document.querySelectorAll('.wv-pop').forEach(p=>p.remove())}
function renderWeek(){const H0=8,H1=20,mn=t=>{const[h,m]=String(t).split(':').map(Number);return h*60+(m||0)};
  const days=[...Array(7)].map((_,i)=>{const d=new Date(wvStart);d.setDate(d.getDate()+i);return d}),today=dk(new Date());
  const ddlOn=k=>(S.work||[]).filter(w=>w.date===k),plansOn=k=>(S.plans||[]).filter(p=>p.due===k);
  const fin=w=>isFin(w),pj=o=>esc(JSON.stringify(o));
  const load=d=>{const k=dk(d);const v=classesOn(d).reduce((a,x)=>a+(mn(x.e)-mn(x.s))/60,0)+ddlOn(k).filter(w=>!fin(w)).length*1.5;return{v,cls:v>=7?'max':v>=4.5?'hi':''}};
  const a=days[0],b=days[6],thisW=today>=dk(a)&&today<=dk(b);
  const used=new Set();days.forEach(d=>{classesOn(d).forEach(x=>used.add(cKey(x.course)));ddlOn(dk(d)).forEach(x=>used.add(cKey(x.course)))});
  let g='<div class="wv-dh wv-corner"></div>'+days.map(d=>{const k=dk(d),L=load(d);return `<div class="wv-dh${k===today?' today':''}"><b>${d.getDate()}</b><span>周${WD[d.getDay()]}</span><div class="wv-load ${L.cls}" title="忙碌度"><i style="width:${Math.min(100,L.v/9*100)}%"></i></div></div>`}).join('');
  const inGrid=w=>w.time&&mn(w.time)>=H0*60&&mn(w.time)<=H1*60;
  g+='<div class="wv-adl">全天</div>'+days.map(d=>{const k=dk(d);return `<div class="wv-ad">${ddlOn(k).filter(w=>!inGrid(w)).map(w=>`<button class="wv-chip${fin(w)?' done':''}" style="--c:${cColor(w.course)}" data-pop="${pj({t:w.task,s:w.course+' · 截止 '+(w.time||'当天'),n:w.note||w.weight||''})}"><span>⚑ ${w.time?esc(w.time)+' ':''}${esc(w.task)}</span></button>`).join('')}${plansOn(k).map(p=>`<button class="wv-chip plan${p.done?' done':''}" data-pop="${pj({t:p.text,s:p.done?'计划 · 已完成':'计划'})}"><span>○ ${esc(p.text)}</span></button>`).join('')}</div>`}).join('');
  g+=`<div class="wv-times">${[...Array(H1-H0)].map((_,i)=>`<div>${String(H0+i).padStart(2,'0')}:00</div>`).join('')}</div>`;
  for(const d of days){const k=dk(d);let c='';
    for(const x of classesOn(d)){const t=Math.max(0,(mn(x.s)-H0*60)/60),len=Math.max(.5,(Math.min(mn(x.e),H1*60)-Math.max(mn(x.s),H0*60))/60);c+=`<button class="wv-ev" style="--c:${cColor(x.course)};top:calc(var(--H)*${t} + 2px);height:calc(var(--H)*${len} - 4px)" data-pop="${pj({t:x.course+' · '+x.type,s:x.s+'–'+x.e,n:x.room})}"><b>${esc(x.course)}</b>${esc(x.type)}<small>${esc(x.room)}</small></button>`}
    for(const w of ddlOn(k).filter(inGrid)){const t=(mn(w.time)-H0*60)/60;c+=`<div class="wv-dl" style="--c:${fin(w)?'#5d6f88':'var(--wwarn)'};top:calc(var(--H)*${t})"><button data-pop="${pj({t:w.task,s:w.course+' · 截止 '+w.time,n:w.note||w.weight||''})}">⚑ ${esc(w.time)} ${esc(w.task)}</button></div>`}
    if(k===today){const n=new Date(),t=(n.getHours()*60+n.getMinutes()-H0*60)/60;if(t>=0&&t<=H1-H0)c+=`<div class="wv-now" style="top:calc(var(--H)*${t})"></div>`}
    g+=`<div class="wv-col${k===today?' today':''}" style="height:calc(var(--H)*${H1-H0})">${c}</div>`}
  if(!days.some(d=>dk(d)===wvSel))wvSel=dk(days[0]);
  const sd=pd(wvSel);
  const items=[...plansOn(wvSel).map(p=>({t:'全天',c:'#9fb0c8',b:p.text,s:'计划'+(p.done?' · 已完成':''),d:p.done})),...ddlOn(wvSel).map(w=>({t:w.time||'全天',c:cColor(w.course),b:'⚑ '+w.task,s:w.course+(fin(w)?' · 已完成':''),ddl:1,d:fin(w)})),...classesOn(sd).map(x=>({t:x.s,c:cColor(x.course),b:x.course+' · '+x.type,s:x.s+'–'+x.e+' · '+x.room}))].sort((x,y)=>(x.t==='全天'?'00':x.t).localeCompare(y.t==='全天'?'00':y.t));
  $('#weekv').innerHTML=`<div class="wv-in"><div class="wv-head"><h1>${innerWidth<760?`${a.getMonth()+1}/${a.getDate()} – ${b.getMonth()+1}/${b.getDate()}`:`${a.getMonth()+1}月${a.getDate()}日 – ${b.getMonth()+1}月${b.getDate()}日<small>${thisW?'这周':''}</small>`}</h1>
   <div class="wv-nav"><button data-wv="prev" aria-label="上一周">‹</button><button data-wv="today">今天</button><button data-wv="next" aria-label="下一周">›</button><button data-wv="close" aria-label="关闭">✕</button></div></div>
   <div class="wv-lg">${[...used].map(c=>`<span><i style="background:${cColor(c)}"></i>${esc(c)}</span>`).join('')}<span><i style="border:2px dashed var(--wwarn)"></i>DDL</span><span><i style="background:var(--mut)"></i>计划</span></div>
   <div class="wv-grid">${g}</div>
   <div class="wv-ag"><div class="wv-days">${days.map(d=>{const k=dk(d);return `<button data-wday="${k}" aria-pressed="${k===wvSel}"><span>周${WD[d.getDay()]}</span><b>${d.getDate()}</b>${ddlOn(k).some(w=>!fin(w))?'<i class="dot"></i>':'<i></i>'}</button>`}).join('')}</div>
   ${items.length?items.map(i=>`<div class="wv-item${i.ddl?' ddl':''}${i.d?' done':''}"><span class="t">${esc(i.t)}</span><i style="--c:${i.c}"></i><div><b>${esc(i.b)}</b><small>${esc(i.s)}</small></div></div>`).join(''):'<div class="wv-empty">这天没有安排</div>'}</div></div>`}
$('#weekv').addEventListener('click',e=>{document.querySelectorAll('.wv-pop').forEach(p=>p.remove());
  const b=e.target.closest('[data-pop]');if(b){const o=JSON.parse(b.dataset.pop),p=document.createElement('div');p.className='wv-pop';p.innerHTML=`<b>${esc(o.t)}</b><small>${esc(o.s)}</small>${o.n?`<small>${esc(o.n)}</small>`:''}`;document.body.appendChild(p);const r=b.getBoundingClientRect();p.style.left=Math.max(10,Math.min(r.left,innerWidth-p.offsetWidth-10))+'px';p.style.top=Math.min(r.bottom+6,innerHeight-p.offsetHeight-10)+'px';return}
  const d=e.target.closest('[data-wday]');if(d){wvSel=d.dataset.wday;renderWeek();return}
  const w=e.target.closest('[data-wv]')?.dataset.wv;if(!w)return;if(w==='close')return closeWeek();
  if(w==='today'){wvStart=wvMonday(new Date());wvSel=dk(new Date())}else{wvStart.setDate(wvStart.getDate()+(w==='next'?7:-7));const s2=new Date(wvStart);if(wvSel){const od=pd(wvSel);s2.setDate(s2.getDate()+((od.getDay()+6)%7));wvSel=dk(s2)}}renderWeek()});
document.addEventListener('keydown',e=>{if($('#weekv').hidden)return;if(e.key==='Escape')closeWeek();else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){wvStart.setDate(wvStart.getDate()+(e.key==='ArrowRight'?7:-7));renderWeek()}});
{let x0=null;$('#weekv').addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});$('#weekv').addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>70&&!e.target.closest('.wv-days')){wvStart.setDate(wvStart.getDate()+(dx<0?7:-7));const s2=new Date(wvStart);s2.setDate(s2.getDate()+((pd(wvSel).getDay()+6)%7));wvSel=dk(s2);renderWeek()}},{passive:true})}
