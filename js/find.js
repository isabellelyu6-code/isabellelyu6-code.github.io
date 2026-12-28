/* ---------- the command box also searches: plans, DDLs, diaries, sites ---------- */
const FD={L:[],i:0,diary:null,loading:false,ce:0};
const FD_CMD=/^(help|\?|帮助|clear|cls|todo|计划|\+|add|done|完成|课表|tt|timetable|today|今天|课|ddl|work|作业|北欧|nordic|trip|sites|ls|网站)$/i;
const isCmd=v=>{const [c,...r]=v.trim().split(/\s+/);return FD_CMD.test(c)&&(!r.length||/^(todo|计划|\+|add|done|完成)$/i.test(c))};
/* diaries are read from this device's own copy, once, the first time something is typed */
async function fdDiary(){if(FD.diary||FD.loading||!S.ready||!Store||!Store.cachedAll)return;FD.loading=true;
  try{const a=await Store.cachedAll('entries')||[];FD.diary=a.map(e=>({id:e.id,d:e.date||'',t:e.title||'',b:String(e.body||'').replace(/^#+\s*/gm,'').replace(/\*\*|==/g,'').replace(/\s+/g,' '),p:e.place||''})).sort((x,y)=>y.d.localeCompare(x.d))}catch(e){}
  FD.loading=false;fdShow()}
function fdFind(v){const q=v.trim();if(!q)return[];const ws=q.toLowerCase().split(/\s+/),hit=(...s)=>{const t=s.join(' ').toLowerCase();return ws.every(w=>t.includes(w))},R=[];
  if(isCmd(q))R.push({k:'指令',t:q,go:()=>run(q)});
  else HELP.filter(h=>/^[a-z]/i.test(h[0])&&h[0].split(' ')[0].startsWith(ws[0])&&ws.length===1&&!/ /.test(h[0])).slice(0,2).forEach(h=>R.push({k:'指令',t:h[0],m:h[1],go:()=>run(h[0])}));
  S.sites.filter(x=>hit(x.name,x.desc||'',(ICON_KW[x.icon]||''))).sort((a,b)=>hit(b.name)-hit(a.name)).slice(0,3).forEach(x=>{const u=siteUrl(x.url);if(u)R.push({k:'网站',t:x.name,go:()=>{if(extUrl(u))window.open(u,'_blank','noopener');else navFade(u)}})});
  S.plans.filter(p=>hit(p.text,(p.subs||[]).map(s=>s.t).join(' '))).sort((a,b)=>!!a.done-!!b.done||(a.due||'9').localeCompare(b.due||'9')).slice(0,4).forEach(p=>R.push({k:'计划',t:p.text,m:p.done?'已完成':p.long?'长期':p.due?dueLabel(p.due).t:'',go:()=>planModal(p)}));
  workSorted().filter(w=>hit(w.course||'',w.task||'',w.note||'')).sort((a,b)=>isFin(a)-isFin(b)).slice(0,4).forEach(w=>R.push({k:'DDL',t:`${w.course?w.course+' · ':''}${w.task}`,m:isFin(w)?'已完成':whenText(w),go:()=>workModal(w)}));
  const dq=/\d[\/\-.年月]\d|^\d{4}$|\d[月日]/.test(q);(FD.diary||[]).filter(e=>dq?hit(e.t,e.b,e.d.slice(0,10),e.d.slice(0,10).replace(/-0?/g,'/'),e.d.slice(5,10).replace(/^0?(\d+)-0?(\d+)$/,'$1月$2日')):hit(/^[\d\s\/.\-年月日]+$/.test(e.t)?'':e.t,e.b,e.p)).slice(0,4).forEach(e=>{const i=e.b.toLowerCase().indexOf(ws[0]),s=i<0?e.b.slice(0,40):(i>10?'…':'')+e.b.slice(Math.max(0,i-10),i+34),plain=!e.t||/^[\d\s\/.\-年月日]+$/.test(e.t);R.push({k:'日记',t:plain?s||e.p:e.t,s:plain?'':s,m:e.d.slice(0,10).replace(/-/g,'/'),go:()=>navFade(new URL('journal/#e='+encodeURIComponent(e.id),location.href).href)})});
  if(!isCmd(q)){const {text,due}=parseDue(q);if(text)R.push({k:'添加',t:'加到计划：'+text,m:dueLabel(due||dk(new Date())).t||'今天',go:()=>{const p=addPlan(q);if(p)toast('已加到计划',{label:'撤销',fn:()=>{S.plans=S.plans.filter(x=>x!==p);DB.del('plans',p.id);renderPlans()}})}})}
  return R}
function fdHi(t){const w=$('#cmd').value.trim().split(/\s+/)[0]||'',i=w?t.toLowerCase().indexOf(w.toLowerCase()):-1;return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+w.length))+'</mark>'+esc(t.slice(i+w.length))}
function fdShow(){const b=$('#find'),v=$('#cmd').value;if(!b)return;FD.L=S.ready?fdFind(v):[];FD.i=0;b.hidden=!FD.L.length;
  b.innerHTML=FD.L.map((r,i)=>`<button type="button" role="option" data-fd="${i}" aria-selected="${!i}"><i>${r.k}</i><span><b>${r.k==='添加'?esc(r.t):fdHi(r.t)}</b>${r.s?`<small>${fdHi(r.s)}</small>`:''}</span>${r.m?`<em>${esc(r.m)}</em>`:''}</button>`).join('')}
function fdClose(){$('#cmd').value='';fdShow()}
function fdGo(i){const r=FD.L[i];if(!r)return;if(document.activeElement===$('#cmd')&&innerWidth<900)$('#cmd').blur();fdClose();r.go()}
$('#cmd').addEventListener('input',()=>{if($('#cmd').value.trim())fdDiary();fdShow()});
$('#cmd').addEventListener('compositionend',()=>{FD.ce=Date.now()});
$('#find').addEventListener('mousedown',e=>e.preventDefault());
$('#find').addEventListener('click',e=>{const b=e.target.closest('[data-fd]');if(b){e.stopPropagation();fdGo(+b.dataset.fd)}});
$('#cmd').addEventListener('keydown',e=>{if(e.isComposing||!FD.L.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();const n=FD.L.length;FD.i=(FD.i+(e.key==='ArrowDown'?1:n-1))%n;$('#find').querySelectorAll('[data-fd]').forEach((b,i)=>{b.setAttribute('aria-selected',i===FD.i);if(i===FD.i)b.scrollIntoView({block:'nearest'})})}
  else if(e.key==='Escape'){e.stopImmediatePropagation();fdClose()}},true);
/* Enter: the marked line; an exact command still runs as a command */
$('#cmdForm').addEventListener('submit',e=>{const v=$('#cmd').value;if(Date.now()-FD.ce<60){e.preventDefault();e.stopImmediatePropagation();return}
  if(!v.trim()||!S.ready)return;fdShow_keep();if(FD.L.length){e.preventDefault();e.stopImmediatePropagation();if(isCmd(v)&&!FD.i){hist.push(v.trim());hi=hist.length}fdGo(FD.i)}},true);
function fdShow_keep(){const i=FD.i;FD.L=fdFind($('#cmd').value);FD.i=Math.min(i,FD.L.length-1)}
document.addEventListener('pointerdown',e=>{if(!$('#find').hidden&&!e.target.closest('#mod-terminal'))$('#find').hidden=true});
$('#cmd').addEventListener('focus',()=>{if($('#cmd').value.trim())fdShow()});
