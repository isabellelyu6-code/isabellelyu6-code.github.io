/* ---------- modal ---------- */
function modal(h){$('#box').classList.remove('wide');$('#box').classList.toggle('still',!$('#modal').hidden);$('#box').innerHTML=h;$('#modal').hidden=false;setTimeout(()=>$('#box input')?.focus(),50)}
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
const planPv=()=>{const v=$('#planIn').value.trim(),el=$('#planPv');if(!v){el.innerHTML='';return}const tmx=parseTime(v);const {text,due}=parseDue(tmx.text);const l=(dueLabel(due||dk(new Date())).t||'今天')+(tmx.at?' '+tmx.at:'');el.innerHTML=text?`<span class="pvchip"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>${l}</span><span class="pvtx">${esc(text)}</span>`:''};
$('#planIn').addEventListener('input',planPv);
$('#plans').addEventListener('keydown',e=>{const el=e.target;if(e.key==='Enter'&&el.dataset.addsub&&el.value.trim()){e.preventDefault();const q=S.plans.find(x=>x.id===el.dataset.addsub);if(q){(q.subs=q.subs||[]).push({t:el.value.trim().slice(0,120),d:0});S.openPlan=q.id;DB.put('plans',q);renderPlans();document.querySelector('[data-addsub="'+q.id+'"]')?.focus()}}});
$('#plans').addEventListener('change',e=>{const el=e.target;if(el.dataset.pat!=null||el.dataset.pdur!=null){const q=S.plans.find(x=>x.id===(el.dataset.pat||el.dataset.pdur));if(!q)return;if(el.dataset.pat!=null){q.at=el.value||undefined;if(q.at&&!q.dur)q.dur=60;if(q.at)q.due=q.due&&q.due<dk(new Date())?q.due:dk(new Date())}else q.dur=+el.value;DB.put('plans',q);renderPlans()}});
$('#planForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#planIn').value;if(addPlan(v))$('#planIn').value='';planPv()});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.closest('#box,#auth'))return;const d=b.dataset;
  if(d.run){run(d.run);return}
  if(d.editsite){e.preventDefault();siteModal(S.sites.find(x=>x.id===d.editsite));return}
  if(d.chk){const p=S.plans.find(x=>x.id===d.chk);if(p){if(p.long){toggleCheck(p);return}p.done=!p.done;p.doneAt=Date.now();DB.put('plans',p);renderPlans()}return}
  const pid=x=>S.plans.find(q=>q.id===x),save=q=>{DB.put('plans',q);renderPlans()};
  if(d.act==='pv'){S.planView=d.v;S.selBlk=null;S.pickPlan=null;renderPlans();return}
  if(d.openplan){S.openPlan=S.openPlan===d.openplan?null:d.openplan;renderPlans();return}
  if(d.sub){const q=pid(d.sub);if(q){q.subs[+d.i].d=q.subs[+d.i].d?0:1;save(q)}return}
  if(d.subdel){const q=pid(d.subdel);if(q){q.subs.splice(+d.i,1);save(q)}return}
  if(d.unat){const q=pid(d.unat);if(q){delete q.at;save(q)}return}
  if(d.blk){S.selBlk=S.selBlk===d.blk?null:d.blk;renderPlans();return}
  if(d.bdone){const q=pid(d.bdone);if(q){q.done=!q.done;q.doneAt=Date.now();save(q)}return}
  if(d.bdur){const q=pid(d.bdur),o=q.dur;q.dur=+d.d;if(planBusy(q.id).some(([a,c])=>mm(q.at)<c&&mm(q.at)+q.dur>a)){q.dur=o;toast('后面有安排，放不下');return}save(q);return}
  if(d.bun){const q=pid(d.bun);if(q){delete q.at;S.selBlk=null;save(q)}return}
  if(d.pickplan){S.pickPlan=S.pickPlan===d.pickplan?null:d.pickplan;renderPlans();return}
  if(d.slot){const q=pid(d.slot);if(q){q.at=hm(+d.s);q.due=dk(new Date());q.dur=q.dur||60;S.pickPlan=null;S.selBlk=q.id;save(q)}return}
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
  const a=d.act;if(a==='skyshow'){SET.hidden=(SET.hidden||[]).filter(x=>x!=='sky');saveSettings();return}if(a==='skytoggle'){$('#sky').classList.toggle('open');b.setAttribute('aria-expanded',$('#sky').classList.contains('open'));return}if(a==='settings')return settingsModal();if(a==='sync')return SY.err?retrySync():null;if(a==='acct')return acctModal();if(a==='tt')return ttModal();if(a==='week')return weekView();if(a==='retry'&&S.account)return enterAccount(S.account,S.key,false);if(a==='editsites'){S.editing=!S.editing;renderSites()}else if(a==='addsite')siteModal(null);else if(a==='addwork')workModal(null);else if(a==='togdone'){S.showDone=!S.showDone;renderPlans()}
});
document.addEventListener('click',e=>{const a=e.target.closest('a.site');if(a&&S.editing){e.preventDefault();siteModal(S.sites.find(x=>x.id===a.dataset.site))}},true);
