/* ---------- modal ---------- */
function modal(h){delete $('#box').dataset.tab;$('#box').classList.remove('wide');$('#box').classList.toggle('still',!$('#modal').hidden);$('#box').innerHTML=h;$('#modal').hidden=false;/* typing starts at once in an empty form; opening something that is already filled in does not raise the phone's keyboard */
  setTimeout(()=>{const b=$('#box'),i=b.querySelector('input:not([type=checkbox]):not([type=range]):not([type=color]):not([type=file])');if(i&&!b.dataset.tab&&!(i.value&&matchMedia('(pointer:coarse)').matches))i.focus()},50)}
function closeModal(){$('#modal').hidden=true;$('#box').onclick=null;$('#box').classList.remove('wide')}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing&&!$('#modal').hidden){const t=e.target;if(t.tagName==='TEXTAREA'&&!(e.metaKey||e.ctrlKey))return;if(t.closest&&t.closest('form'))return;if(t.tagName==='BUTTON')return;
    const ok=$('#box [data-a=ok]');if(ok){e.preventDefault();ok.click();return}}
  if(e.key==='Escape'&&!$('#modal').hidden)closeModal();if(e.key==='/'&&document.activeElement.tagName!=='INPUT'&&document.activeElement.tagName!=='TEXTAREA'){e.preventDefault();$('#cmd').focus()}});

/* ---------- terminal ---------- */
const hist=[];let hi=0;
function print(text,cls='',html=false){const p=document.createElement('p');if(cls)p.className=cls;if(html)p.innerHTML=text;else p.textContent=text;const o=$('#out');o.appendChild(p);while(o.children.length>60)o.firstChild.remove();o.scrollTop=o.scrollHeight}
function linkLine(x){const u=safeUrl(x.url);return u?`→ <a href="${esc(u)}"${extUrl(u)?' target="_blank" rel="noopener"':''}>${esc(x.name)}</a>  <span style="color:var(--mut)">${esc(x.desc||'')}</span>`:esc(x.name)}
const HELP=[['help','显示这些命令'],['todo 内容 [明天/周五/12/3]','加一条计划'],['done 关键词','把计划标记完成'],['today','今天/下次的课'],['课表','打开全部课表'],['ddl','最近 7 天的截止日期'],['北欧','旅行倒计时和安排'],['日记 / ddl表 / 奶蛋 …','打开对应网站'],['sites','列出所有网站'],['clear','清屏']];
function run(raw){
  const line=raw.trim();if(!line)return;hist.push(line);hi=hist.length;print('❯ '+line,'cmd');
  const [c0,...rest]=line.split(/\s+/);const c=c0.toLowerCase(),arg=rest.join(' ');
  if(c==='help'||c==='?'||c==='帮助'){HELP.forEach(([a,b])=>print(`  ${a.padEnd(22,' ')} ${b}`));return}
  if(c==='clear'||c==='cls'){$('#out').innerHTML='';return}
  if(['todo','计划','+','add'].includes(c)){const p=arg&&addPlan(arg);if(p)print(`✓ 已加入计划：${p.text}${p.due?`（${dueLabel(p.due).t}）`:''}`,'ok');else print('用法：todo 内容 [明天/周五/12/3]','err');return}
  if(c==='done'||c==='完成'){const p=S.plans.find(x=>!x.done&&x.text.toLowerCase().includes(arg.toLowerCase()));if(!arg||!p)return print('没找到这条计划','err');p.done=true;p.doneAt=Date.now();DB.put('plans',p);renderPlans();print(`✓ 完成：${p.text}`,'ok');return}
  if(c==='课表'||c==='tt'||c==='timetable'){ttModal();return}
  if(c==='today'||c==='今天'||c==='课'){const l=classesOn(new Date());if(!l.length)print('今天没有课。');l.forEach(x=>print(`  ${x.s}–${x.e}  ${x.course} ${x.type} @ ${x.room}`));return}
  if(c==='ddl'||c==='work'||c==='作业'){const now=new Date(),lim=new Date(now);lim.setDate(lim.getDate()+7);const l=workSorted().filter(w=>!isFin(w)&&w.date&&!w.approx&&pd(w.date)<=lim&&endOf(w)>=now);
    if(!l.length)print('未来 7 天没有截止的作业。','ok');l.forEach(w=>print(`  ${whenText(w)}  ${w.course}  ${w.task}  [${workDue(w).t}]`,workDue(w).c==='late'?'err':''));$('#work-s').scrollIntoView({behavior:'smooth'});return}
  if((c==='北欧'||c==='nordic'||c==='trip')&&!S.trip)return print('还没有设置旅行。','err');
  if(c==='北欧'||c==='nordic'||c==='trip'){const d=Math.round((pd(S.trip.start)-pd(dk(new Date())))/864e5);print(d>0?`还有 ${d} 天出发去北欧 ✈`:'北欧之旅进行中或已结束','ok');S.trip.plan.forEach(p=>print(`  ${p[0].padEnd(8,' ')} ${p[1]}`));if(safeUrl(S.trip.url))print(linkLine({name:'完整行程',url:S.trip.url,desc:''}),'',true);return}
  if(c==='sites'||c==='ls'||c==='网站'){S.sites.forEach(x=>print(linkLine(x),'',true));return}
  const q=(c==='open'||c==='o'?arg:line).toLowerCase();const alias={ddl表:'ddl 表',moodle表:'ddl 表',日记:'日记',奶蛋:'奶蛋',酶:'酶'};
  const key=alias[q]||q;const hit=S.sites.filter(x=>(x.name+' '+(x.desc||'')).toLowerCase().includes(key));
  if(hit.length){hit.slice(0,4).forEach(x=>print(linkLine(x),'',true));return}
  print(`找不到命令「${c0}」。输入 help 看看能做什么。`,'err');
}
$('#cmdForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#cmd').value;$('#cmd').value='';run(v)});
$('#cmd').addEventListener('keydown',e=>{if(e.key==='ArrowUp'&&hist.length){hi=Math.max(0,hi-1);$('#cmd').value=hist[hi];e.preventDefault()}else if(e.key==='ArrowDown'&&hist.length){hi=Math.min(hist.length,hi+1);$('#cmd').value=hist[hi]||'';e.preventDefault()}});

/* ---------- events ---------- */
const planPv=()=>{const v=$('#planIn').value.trim(),el=$('#planPv');if(!v){el.innerHTML='';return}const {text,due}=parseDue(v);const l=dueLabel(due||dk(new Date())).t||'今天';el.innerHTML=text?`<span class="pvchip"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>${l}</span><span class="pvtx">${esc(text)}</span>`:''};
$('#planIn').addEventListener('input',planPv);
$('#plans').addEventListener('keydown',e=>{const el=e.target;if(e.key!=='Enter')return;
  if(el.dataset.addsub&&el.value.trim()){e.preventDefault();const q=S.plans.find(x=>x.id===el.dataset.addsub);if(q){el.value.split(/[,，、;；\n]+/).map(x=>x.trim()).filter(Boolean).forEach(t=>(q.subs=q.subs||[]).push({t:t.slice(0,120),d:0}));S.openPlan=q.id;DB.put('plans',q);renderPlans();document.querySelector('[data-addsub="'+q.id+'"]')?.focus()}}
  if(el.dataset.subinp!=null){e.preventDefault();el.blur()}});
$('#plans').addEventListener('focusout',e=>{const el=e.target;if(el.dataset.subinp==null)return;const q=S.plans.find(x=>x.id===el.dataset.subinp.split('|')[0]),i=+el.dataset.subinp.split('|')[1];if(!q||!q.subs[i])return;const t=el.value.trim();if(t&&t!==q.subs[i].t){q.subs[i].t=t.slice(0,120);DB.put('plans',q)}renderPlans()});$('#planForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#planIn').value;if(addPlan(v))$('#planIn').value='';planPv()});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.closest('#box,#auth'))return;const d=b.dataset;
  if(d.run){run(d.run);return}
  if(d.editsite){e.preventDefault();siteModal(S.sites.find(x=>x.id===d.editsite));return}
  if(d.chk){const p=S.plans.find(x=>x.id===d.chk);if(p){if(p.long){toggleCheck(p);return}const un=planUndo(p,p.done?'已恢复':'已完成：'+p.text.slice(0,16));p.done=!p.done;p.doneAt=Date.now();DB.put('plans',p);renderPlans();un()}return}
  const pid=x=>S.plans.find(q=>q.id===x),save=q=>{DB.put('plans',q);renderPlans()};
  if(d.openplan){S.openPlan=S.openPlan===d.openplan?null:d.openplan;renderPlans();return}
  if(d.sub){const q=pid(d.sub);if(q){const x=q.subs[+d.i];x.d=x.d?0:1;save(q);if(x.d&&!q.done&&q.subs.every(y=>y.d))toast('小项都完成了',{label:'完成这条',fn:()=>{q.done=true;q.doneAt=Date.now();save(q)}})}return}
  if(d.subtmx){const q=pid(d.subtmx);if(q&&q.subs[+d.i]){const un=planUndo(q,'时间已清除');delete q.subs[+d.i].at;save(q);un()}return}
  if(d.subedit){const q=pid(d.subedit),i=+d.i;if(!q)return;const sp=b;const inp=document.createElement('input');inp.type='text';inp.className='subinp';inp.value=q.subs[i].t;inp.dataset.subinp=q.id+'|'+i;sp.replaceWith(inp);inp.focus();inp.select();return}
  if(d.subdel){const q=pid(d.subdel);if(q){const un=planUndo(q,'已删除小项');q.subs.splice(+d.i,1);save(q);un()}return}
  if(d.editplan){const p=S.plans.find(x=>x.id===d.editplan);if(p)planModal(p);return}
  if(d.inadd){inboxResolve(d.inadd,true);return}if(d.inno){inboxResolve(d.inno,false);return}
  if(d.wfold!==undefined){const bt=e.target.closest('[data-wfold]');toggleFold(d.wfold,bt.getAttribute('aria-expanded')==='true');return}
  if(d.wdone){const w=S.work.find(x=>x.id===d.wdone);if(w)setDone(w,!isFin(w));return}
  if(d.editwork){const w=S.work.find(x=>x.id===d.editwork);if(w)workModal(w);return}
  if(d.wf){S.wf=d.wf;renderWork();return}
  if(d.wc){S.wc=d.wc;renderWork();return}
  if(d.gadd!=null||d.gt||d.gpadd!=null||d.gpdel||d.gdel!=null||d.ghist!=null){gradesClick(d);return}
  if(d.skyz){SET.skyZoom=Math.min(140,Math.max(70,(SET.skyZoom||100)+10*+d.skyz));saveSettings();toast(`天气 ${SET.skyZoom}%`);return}
  if(d.skyhide){SET.hidden=[...new Set([...(SET.hidden||[]),'sky'])];saveSettings();return}
  const a=d.act;if(a==='skyshow'){SET.hidden=(SET.hidden||[]).filter(x=>x!=='sky');saveSettings();return}if(a==='skytoggle'){$('#sky').classList.toggle('open');b.setAttribute('aria-expanded',$('#sky').classList.contains('open'));return}if(a==='locate')return locateMe();if(a==='settings')return settingsModal();if(a==='sync')return SY.err?retrySync():null;if(a==='acct')return acctModal();if(a==='tt')return ttModal();if(a==='week')return weekView();if(a==='retry'&&S.account)return enterAccount(S.account,S.key,false);if(a==='editsites'){S.editing=!S.editing;renderSites()}else if(a==='addsite')siteModal(null);else if(a==='addwork')workModal(null);else if(a==='togdone'){S.showDone=!S.showDone;renderPlans()}
});
document.addEventListener('click',e=>{const a=e.target.closest('a.site');if(a&&S.editing){e.preventDefault();siteModal(S.sites.find(x=>x.id===a.dataset.site))}},true);

/* undo for plan edits */
function planUndo(q,msg){const old=JSON.parse(JSON.stringify(q));return ()=>toast(msg,{label:'撤销',fn:()=>{Object.keys(q).forEach(k=>delete q[k]);Object.assign(q,old);DB.put('plans',q);renderPlans()}})}
/* sub-task: time + drag to reorder */
$('#plans').addEventListener('change',e=>{const el=e.target;if(!el.dataset.subat)return;const q=S.plans.find(x=>x.id===el.dataset.subat);if(!q||!q.subs[+el.dataset.i])return;const un=planUndo(q,'时间已改');if(el.value)q.subs[+el.dataset.i].at=el.value;else delete q.subs[+el.dataset.i].at;DB.put('plans',q);renderPlans();un()});
$('#plans').addEventListener('pointerdown',e=>{const g=e.target.closest('[data-grip]');if(!g)return;e.preventDefault();const row=g.closest('.sub'),box=row.parentNode;row.classList.add('drag');
  const mv=ev=>{const rs=[...box.querySelectorAll('.sub')].filter(r=>r!==row);let ref=null;for(const r of rs){const b=r.getBoundingClientRect();if(ev.clientY<b.top+b.height/2){ref=r;break}}box.insertBefore(row,ref||box.querySelector('.addsub'))};
  const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);row.classList.remove('drag');const q=S.plans.find(x=>x.id===g.dataset.grip);if(!q)return renderPlans();const order=[...box.querySelectorAll('.sub')].map(r=>+r.dataset.i);const ns=order.map(i=>q.subs[i]);let un=null;if(order.some((v,i)=>v!==i)){un=planUndo(q,'顺序已调整');q.subs=ns;DB.put('plans',q)}renderPlans();if(un)un()};
  document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)});

/* swipe left on a row: a plan moves to tomorrow, a DDL is ticked off */
function planMove(p,n){const d=new Date();d.setDate(d.getDate()+n);const un=planUndo(p,n?'已挪到明天':'已挪到今天');p.due=dk(d);DB.put('plans',p);renderPlans();un()}
const planTomorrow=p=>planMove(p,1);
function swipeRows(box,find,label,act){let row=null,x0=0,y0=0,dx=0,on=false,tag=null,hold=0;
  const end=()=>{if(tag)tag.remove();tag=null;row=null;on=false;dx=0};
  box.addEventListener('touchstart',e=>{if(row||e.touches.length>1)return;if(e.target.closest('input'))return;const f=find(e.target);if(!f)return;row=f[0];row._p=f[1];x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;on=false},{passive:true});
  box.addEventListener('touchmove',e=>{if(!row)return;const t=e.touches[0],X=t.clientX-x0,Y=t.clientY-y0;
    if(!on){if(Math.abs(Y)>10&&Math.abs(Y)>Math.abs(X)||X>12){row=null;return}if(X>-12)return;on=true;tag=document.createElement('span');tag.className='swtag';tag.textContent=label(row._p);tag.style.top=row.offsetTop+'px';tag.style.height=row.offsetHeight+'px';row.parentNode.insertBefore(tag,row);row.style.transition='none'}
    if(e.cancelable)e.preventDefault();dx=Math.min(0,X);const go=dx<-84;if(go&&!tag.classList.contains('go'))haptic();tag.classList.toggle('go',go);row.style.transform=`translateX(${dx<-90?-90+(dx+90)*.12:dx}px)`},{passive:false});
  const fin=c=>{if(!row)return;if(!on){row=null;return}hold=Date.now();const r=row,p=r._p,go=!c&&dx<-84;r.style.transition='transform .2s ease-out';r.style.transform=go?'translateX(-105%)':'';const T=tag;tag=null;row=null;on=false;setTimeout(()=>{T.remove();r.style.transition=r.style.transform='';if(go)act(p)},200)};
  box.addEventListener('touchend',()=>fin(false),{passive:true});box.addEventListener('touchcancel',()=>fin(true),{passive:true});
  box.addEventListener('click',e=>{if(Date.now()-hold<350){e.preventDefault();e.stopPropagation()}},true)}
swipeRows($('#plans'),t=>{const r=t.closest('.prow'),o=r&&r.closest('.todo'),p=o&&S.plans.find(q=>q.id===o.dataset.pid);return p&&!p.done&&!p.long?[r,p]:null},()=>'明天',planTomorrow);
swipeRows($('#work'),t=>{const r=t.closest('.wk'),w=r&&S.work.find(q=>q.id===r.querySelector('[data-wdone]')?.dataset.wdone);return w?[r,w]:null},w=>isFin(w)?'恢复':'完成',w=>setDone(w,!isFin(w)));
