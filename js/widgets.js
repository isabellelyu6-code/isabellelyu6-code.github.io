/* ---------- grades ---------- */
const TARGETS=[['First',70],['2:1',60],['2:2',50],['Pass',40]];
/* grades keep their own history (last 40 versions), so a score can always be brought back */
let ghT=null,ghLast=null;
function gradesHist(g){clearTimeout(ghT);ghT=setTimeout(()=>{if(!S.fresh)return;const h=S.meta.find(m=>m.id==='gradesHist')||{id:'gradesHist',list:[]};const mods=JSON.parse(JSON.stringify(g.mods||[]));const sig=JSON.stringify(mods);
  if(h.list[0]&&JSON.stringify(h.list[0].mods)===sig)return;h.list=[{at:Date.now(),mods},...h.list].slice(0,40);if(!S.meta.includes(h))S.meta.push(h);const c=JSON.parse(JSON.stringify(h));track(()=>Store.put(HK.meta,c)).catch(()=>{})},2500)}
const gFilled=mods=>(mods||[]).reduce((a,m)=>a+m.parts.filter(p=>String(p.s??'').trim()!=='').length,0);
function gSummary(mods){return (mods||[]).map(m=>{const f=m.parts.filter(p=>String(p.s??'').trim()!=='');return f.length?`<b>${esc(m.code)}</b> ${f.map(p=>`${esc(p.n||'—')} ${esc(String(p.s))}`).join(' · ')}`:''}).filter(Boolean).join('<br>')||'<span style="color:var(--mut)">没有分数</span>'}
/* fill only the empty scores from an older version: nothing you typed later is overwritten */
function gMerge(cur,old){const out=JSON.parse(JSON.stringify(cur||[]));let n=0;
  for(const om of old||[]){let m=out.find(x=>x.code===om.code);if(!m){out.push(JSON.parse(JSON.stringify(om)));n+=om.parts.filter(p=>String(p.s??'').trim()!=='').length;continue}
    for(const op of om.parts){if(String(op.s??'').trim()==='')continue;let p=m.parts.find(x=>(x.n||'')===(op.n||''));if(!p){m.parts.push(JSON.parse(JSON.stringify(op)));n++}else if(String(p.s??'').trim()===''){p.s=op.s;n++}}}
  return {mods:out,n}}
async function gradesHistModal(){const h=S.meta.find(m=>m.id==='gradesHist');const vers=(h?h.list:[]).map(v=>({k:'h'+v.at,at:v.at,mods:v.mods,src:'自动记录'}));
  const bk=S.meta.find(m=>m.id==='backups');for(const b of (bk?bk.list:[])){try{const snap=await Store.get('hubBackup',b.id);const g=snap&&snap.meta&&snap.meta.find(m=>m.id==='grades');if(g)vers.push({k:'b'+b.id,at:b.at,mods:g.mods,src:'每周备份'})}catch(e){}}
  vers.sort((a,b)=>b.at-a.at);const cur=gradesDoc();
  modal(`<h3>成绩历史版本</h3><p class="sethint">现在填了 ${gFilled(cur&&cur.mods)} 个分数。「补回来」只把旧版本里有、现在空着的分数填回去，不会改你后来填的。</p>
   ${vers.length?vers.map(v=>`<div class="ghv"><div class="ghh"><b>${new Date(v.at).toLocaleString('zh-CN',{hour12:false,month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</b><span>${v.src} · ${gFilled(v.mods)} 个分数</span><button class="btn line" data-gmerge="${v.k}">补回来</button></div><div class="ghs">${gSummary(v.mods)}</div></div>`).join(''):'<div class="empty">还没有历史版本</div>'}
   <div class="row"><button class="btn pri" data-a="no">关闭</button></div>`);$('#box').classList.add('wide');
  $('#box').onclick=async e=>{if(e.target.closest('[data-a=no]'))return closeModal();const b=e.target.closest('[data-gmerge]');if(!b)return;const v=vers.find(x=>x.k===b.dataset.gmerge);if(!v)return;
    let g=gradesDoc();if(!g){g={id:'grades',target:70,mods:[]};S.meta.push(g)}const r=gMerge(g.mods,v.mods);if(!r.n)return toast('这一版里没有现在缺的分数');
    g.mods=r.mods;await DB.put('meta',g);renderGrades();closeModal();toast(`补回了 ${r.n} 个分数`)}}
function gradesDoc(){return S.meta.find(m=>m.id==='grades')||null}
let grT=null;function saveGrades(g){clearTimeout(grT);grT=setTimeout(()=>DB.put('meta',g),600)}
const num=v=>{const x=parseFloat(String(v??'').replace(',','.'));return isFinite(x)?x:null};
function calc(parts){let wk=0,got=0,wu=0;for(const p of parts){const w=num(p.w)||0,sc=num(p.s);if(sc!=null){wk+=w;got+=w*sc/100}else wu+=w}return{wk,got,wu,avg:wk?got/wk*100:null}}
function renderGrades(){const sec=$('#grades');if(!sec)return;const g=gradesDoc();
  if(!g||!g.mods.length){sec.innerHTML=`<div class="empty">还没有课程</div>`;$('#gradeTargets').innerHTML='';applyFold();return}
  const T=g.target||70;
  $('#gradeTargets').innerHTML=TARGETS.map(([n,v])=>`<button class="chip" data-gt="${v}" aria-pressed="${T===v}">${n} ${v}%</button>`).join('');
  sec.innerHTML=g.mods.map((m,mi)=>{const c=calc(m.parts),tot=Math.round(m.parts.reduce((a,p)=>a+(num(p.w)||0),0)*100)/100;
    const need=c.wu?(T-c.got)/c.wu*100:null;
    const verdict=c.wu===0?`总评 <b>${c.got.toFixed(1)}%</b>`:need<=0?`<span class="ok">已经稳拿 ${T}%</span>`:need>100?`<span class="bad">剩下全满分也到不了 ${T}%</span>`:`剩下 ${c.wu}% 要平均 <b>${need.toFixed(0)}%</b> 才能拿 ${T}%`;
    return `<div class="gcard" style="--c:${cColor(m.code)}"><div class="gh"><input type="text" class="gcode" data-gm="${mi}" data-f="code" value="${esc(m.code)}" aria-label="课程代码"><button class="ib2" data-gdel="${mi}" aria-label="删除这门课">✕</button></div>
      <div class="gp gph"><span>部分</span><span>占比</span><span>得分</span><span></span></div>
      ${m.parts.map((p,pi)=>`<div class="gp"><input type="text" data-gm="${mi}" data-gp="${pi}" data-f="n" value="${esc(p.n)}" aria-label="部分名称"><span class="pc"><input type="text" inputmode="decimal" autocomplete="off" data-gm="${mi}" data-gp="${pi}" data-f="w" value="${esc(p.w)}" aria-label="占比">%</span><span class="pc"><input type="text" inputmode="decimal" autocomplete="off" data-gm="${mi}" data-gp="${pi}" data-f="s" value="${esc(p.s??'')}" placeholder="—" aria-label="得分">%</span><button class="ib2" data-gpdel="${mi}:${pi}" aria-label="删除这一项">✕</button></div>`).join('')}
      <button class="tilebtn" data-gpadd="${mi}">+ 加一项</button>
      <div class="gf"><div class="gbar"><i style="width:${Math.min(100,c.got)}%"></i><i class="u" style="width:${Math.min(100,c.wu)}%"></i></div>
      <div>已出分 ${c.wk}% · 这部分平均 ${c.avg==null?'—':c.avg.toFixed(1)+'%'} · 目前累计 ${c.got.toFixed(1)} 分${tot!==100?` · <span class="bad">占比加起来是 ${tot}%</span>`:''}</div><div>${verdict}</div></div></div>`}).join('');
}
function gradesEvent(e){const g=gradesDoc();const t=e.target;const d=t.dataset;
  if(e.type==='input'&&d.gm!=null){const m=g.mods[+d.gm];if(d.gp!=null){const p=m.parts[+d.gp];p[d.f]=d.f==='n'?t.value.slice(0,40):t.value.replace(/[,，。]/g,'.').replace(/[^0-9.]/g,'').replace(/(\..*)\./g,'$1').slice(0,7)}else m.code=t.value.slice(0,20);saveGrades(g);
    clearTimeout(gradesEvent.t);gradesEvent.t=setTimeout(()=>{const a=document.activeElement,k=a&&[a.dataset.gm,a.dataset.gp,a.dataset.f].join('|'),pos=a&&a.selectionStart;renderGrades();if(k){const n=[...document.querySelectorAll('#grades input')].find(x=>[x.dataset.gm,x.dataset.gp,x.dataset.f].join('|')===k);if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(_){}}}},700);return}
}
async function gradesClick(d){let g=gradesDoc();
  if(d.ghist!=null){gradesHistModal();return true}
  if(d.gadd!=null){if(!g){g={id:'grades',target:70,mods:[]};S.meta.push(g)}g.mods.push({code:'NEW0000',parts:[{n:'Exam',w:80,s:''},{n:'Coursework',w:20,s:''}]});DB.put('meta',g);renderGrades();return true}
  if(!g)return false;
  if(d.gt){g.target=+d.gt;DB.put('meta',g);renderGrades();return true}
  if(d.gpadd!=null){g.mods[+d.gpadd].parts.push({n:'',w:0,s:''});DB.put('meta',g);renderGrades();return true}
  if(d.gpdel){const [a,b]=d.gpdel.split(':').map(Number);g.mods[a].parts.splice(b,1);DB.put('meta',g);renderGrades();return true}
  if(d.gdel!=null){if(!(await askConfirm(`删除 ${g.mods[+d.gdel].code}？`)))return true;g.mods.splice(+d.gdel,1);DB.put('meta',g);renderGrades();return true}
  return false}
function askConfirm(msg,ok='删除'){return new Promise(res=>{modal(`<h3>${esc(msg)}</h3><div class="row"><button class="btn line" data-a="no">取消</button><button class="btn danger" data-a="yes">${esc(ok)}</button></div>`);$('#box').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;closeModal();res(a==='yes')}})}

/* ---------- weekly encrypted backup in the cloud ---------- */
async function autoBackup(){if(S.mode==='local'||S.mode==='memory')return;
  const idx=S.meta.find(m=>m.id==='backups')||{id:'backups',list:[]};const last=idx.list[0];if(last&&Date.now()-last.at<7*864e5)return;
  const snap={id:'b-'+dk(new Date()),at:Date.now(),sites:S.sites,plans:S.plans,work:S.work,meta:S.meta.filter(m=>m.id!=='backups')};
  try{await Store.put('hubBackup',JSON.parse(JSON.stringify(snap)))}catch(e){return}
  const list=[{id:snap.id,at:snap.at},...idx.list.filter(x=>x.id!==snap.id)];for(const old of list.slice(6))Store.del('hubBackup',old.id).catch(()=>{});
  idx.list=list.slice(0,6);if(!S.meta.includes(idx))S.meta.push(idx);DB.put('meta',idx)}
async function backupsModal(){const idx=S.meta.find(m=>m.id==='backups');const list=idx?idx.list:[];
  modal(`<h3>自动备份</h3><p class="sethint">每周一份，保留 6 份。</p>
   ${list.length?list.map(b=>`<div class="mrow"><span>${new Date(b.at).toLocaleString('zh-CN',{hour12:false})}</span><button class="btn line" data-restore="${esc(b.id)}">恢复这一份</button></div>`).join(''):'<div class="empty">还没有备份</div>'}
   <div class="row"><button class="btn line" data-a="no">返回</button></div>`);
  $('#box').onclick=async e=>{if(e.target.closest('[data-a=no]'))return acctModal();const r=e.target.closest('[data-restore]');if(!r)return;
    if(!(await askConfirm('用这份备份替换现在的内容？','替换')))return;const snap=await Store.get('hubBackup',r.dataset.restore);if(!snap)return toast('这份备份读不出来');
    for(const k of ['sites','plans','work']){for(const x of S[k])if(!snap[k].some(y=>y.id===x.id))await DB.del(k,x.id);for(const x of snap[k])await DB.put(k,x);S[k]=snap[k]}
    for(const m of snap.meta){await DB.put('meta',m)}S.meta=[...snap.meta,...S.meta.filter(m=>m.id==='backups')];deriveMeta();applySettings();renderAll();toast('已恢复')}}

/* ---------- clock, weather, sun, moon (location from settings) ---------- */
const loc=()=>herePlace()||SET.loc||DEF_SET.loc;
function partsIn(d){const L=loc();try{const f=new Intl.DateTimeFormat('en-GB',{timeZone:L.tz,hour:'2-digit',minute:'2-digit',second:'2-digit',weekday:'short',year:'numeric',month:'numeric',day:'numeric',hourCycle:'h23'}).formatToParts(d);const o={};f.forEach(p=>o[p.type]=p.value);return{h:+o.hour,m:+o.minute,s:+o.second,y:+o.year,mo:+o.month,d:+o.day,wd:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday)}}catch(e){return{h:d.getHours(),m:d.getMinutes(),s:d.getSeconds(),y:d.getFullYear(),mo:d.getMonth()+1,d:d.getDate(),wd:d.getDay()}}}
const tm=d=>{try{return new Intl.DateTimeFormat('en-GB',{timeZone:loc().tz,hour:'2-digit',minute:'2-digit',hour12:!SET.clock24}).format(d)}catch(e){return `${pad(d.getHours())}:${pad(d.getMinutes())}`}};
function tick(){const p=partsIn(new Date());let H=p.h,ap='';if(!SET.clock24){ap=H<12?'AM':'PM';H=H%12||12}
  $('#clockH').textContent=SET.clock24?pad(H):String(H);$('#clockM').textContent=pad(p.m);$('#clockS').textContent=ap?` ${ap}`:pad(p.s);
  const g=`${p.h<5?'夜深了':p.h<11?'早上好':p.h<14?'中午好':p.h<18?'下午好':'晚上好'}，<i>${esc(SET.name||'Lyra')}</i>`;if($('#greet').innerHTML!==g)$('#greet').innerHTML=g;
  const dl=`<span><b>${p.mo}月${p.d}日</b> 星期${WD[p.wd]}</span><button class="plc" data-act="locate" aria-label="重新定位">${esc(loc().name)}</button>`;if($('#clockD').innerHTML!==dl)$('#clockD').innerHTML=dl}
function sunTimes(day,lat,lng){const rad=Math.PI/180;const d=Date.UTC(day.getUTCFullYear(),day.getUTCMonth(),day.getUTCDate(),12);const J=d/864e5+2440587.5;const nn=Math.round(J-2451545+0.0008);const Js=nn-lng/360;
  const M=(357.5291+0.98560028*Js)%360,C=1.9148*Math.sin(M*rad)+0.02*Math.sin(2*M*rad)+0.0003*Math.sin(3*M*rad),L=(M+C+180+102.9372)%360;
  const Jt=2451545+Js+0.0053*Math.sin(M*rad)-0.0069*Math.sin(2*L*rad),dec=Math.asin(Math.sin(L*rad)*Math.sin(23.4397*rad));
  const cw=(Math.sin(-0.833*rad)-Math.sin(lat*rad)*Math.sin(dec))/(Math.cos(lat*rad)*Math.cos(dec));if(cw>1)return{polar:'night'};if(cw<-1)return{polar:'day'};
  const w=Math.acos(cw)/rad,T=j=>new Date((j-2440587.5)*864e5);return{rise:T(Jt-w/360),set:T(Jt+w/360)}}
function moonInfo(now){const syn=29.530588853,age=(((now-Date.UTC(2000,0,6,18,14))/864e5)%syn+syn)%syn,p=age/syn,illum=(1-Math.cos(2*Math.PI*p))/2;
  const name=p<.03||p>.97?'New Moon':p<.22?'Waxing Crescent':p<.28?'First Quarter':p<.47?'Waxing Gibbous':p<.53?'Full Moon':p<.72?'Waning Gibbous':p<.78?'Last Quarter':'Waning Crescent';
  const toFull=Math.round(((.5-p+1)%1)*syn),toNew=Math.round(((1-p)%1)*syn);return{p,illum,name,toFull,toNew}}
function moonSvg(p,size){const r=size/2-1,c=size/2,x=Math.cos(2*Math.PI*p)*r,wax=p<.5,rx=Math.abs(x).toFixed(2);
  const s1=wax?1:0,s2=wax?(x>0?0:1):(x>0?1:0);
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="#22324d" stroke="#3a4f73"/><path d="M${c} ${c-r}A${r} ${r} 0 0 ${s1} ${c} ${c+r}A${rx} ${r} 0 0 ${s2} ${c} ${c-r}Z" fill="#f2ead0"/></svg>`}
const WX_ICON={
 sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
 moon:'<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
 partly:'<path d="M8.5 4.5v1.4M3.5 9.5h1.4M5 6l1 1M13 6l-1 1"/><path d="M6.2 11.2a3.5 3.5 0 0 1 6.3-2.6"/><path d="M8 19h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 8 19z"/>',
 cloud:'<path d="M7 18.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18.5z"/>',
 fog:'<path d="M7 13.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 13.5zM4 17h16M6 20.5h12"/>',
 rain:'<path d="M7 15h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 15z"/><path d="M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5"/>',
 snow:'<path d="M7 14h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 14z"/><path d="M8.5 17.5v.01M12 19.5v.01M15.5 17.5v.01M10 21v.01M14 21v.01"/>',
 storm:'<path d="M7 14h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 14z"/><path d="m12.5 15.5-2 3.5h3l-2 3.5"/>'
};
function wxDesc(c,day){if(c===0)return[day?'sun':'moon','Clear'];if(c===1)return[day?'partly':'moon','Mainly clear'];if(c===2)return[day?'partly':'cloud','Partly cloudy'];if(c===3)return['cloud','Overcast'];if(c<=48)return['fog','Fog'];
  if(c<=57)return['rain','Drizzle'];if(c<=67)return['rain',c>=65?'Heavy rain':c>=63?'Rain':'Light rain'];if(c<=77)return['snow','Snow'];if(c<=82)return['rain','Showers'];if(c<=86)return['snow','Snow showers'];return['storm','Thunderstorm']}
const wxSvg=k=>`<svg class="wi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${WX_ICON[k]||WX_ICON.cloud}</svg>`;
const deg=c=>SET.unit==='F'?`${Math.round(c*9/5+32)}°`:`${Math.round(c)}°`;
let WX=null;
async function loadWeather(force){
  const L=loc(),key='lyra-wx:'+L.lat.toFixed(2)+','+L.lng.toFixed(2);
  if(!force){try{const c=JSON.parse(localStorage.getItem(key)||'null');if(c&&Date.now()-c.at<30*6e4){WX=c.d;renderSky();return}}catch(e){}}
  try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),6000);
    const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${L.lat}&longitude=${L.lng}&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`,{signal:ctl.signal});
    if(!r.ok)return;const j=await r.json();if(!j||!j.current)return;
    WX={t:j.current.temperature_2m,f:j.current.apparent_temperature,c:+j.current.weather_code,day:!!j.current.is_day,wind:Math.round(j.current.wind_speed_10m),hi:j.daily.temperature_2m_max[0],lo:j.daily.temperature_2m_min[0],rain:j.daily.precipitation_probability_max[0],tz:j.timezone};
    try{localStorage.setItem(key,JSON.stringify({at:Date.now(),d:WX}))}catch(e){}renderSky()}catch(e){}
}
function renderSky(){
  const L=loc(),n=new Date(),st=sunTimes(n,L.lat,L.lng),mo=moonInfo(n);let h=`<div class="skyh"><span>${esc(L.name)} · ${tm(n)}</span><span class="skyc"><button data-skyz="-1" title="缩小天气" aria-label="缩小天气">−</button><button data-skyz="1" title="放大天气" aria-label="放大天气">＋</button><button data-skyhide="1" title="隐藏天气" aria-label="隐藏天气">✕</button></span></div>`;
  if(WX){const [ic,de]=wxDesc(WX.c,WX.day);h+=`<div class="wx">${wxSvg(ic)}<div style="min-width:0"><div class="wt"><b>${deg(WX.t)}</b><span>${de}</span></div><small>Feels ${deg(WX.f)} · H ${deg(WX.hi)} L ${deg(WX.lo)}<br>Rain ${WX.rain??0}% · Wind ${WX.wind} km/h</small></div></div>`}
  if(st.rise){const day=st.set-st.rise,f=Math.min(1,Math.max(0,(n-st.rise)/day)),up=n>=st.rise&&n<=st.set;const x=(f*100).toFixed(1),y=(26-Math.sin(f*Math.PI)*22).toFixed(1);
    h+=`<div class="sunbox"><div class="sun"><span>Sunrise <b>${tm(st.rise)}</b></span><svg class="arc" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><path d="M2 26 Q50 -18 98 26" fill="none" stroke="var(--line)" stroke-width="1.4" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>${up?`<circle cx="${x}" cy="${y}" r="3" fill="var(--sun)"/>`:''}</svg><span style="text-align:right">Sunset <b>${tm(st.set)}</b></span></div>
      <div class="skys">${Math.floor(day/36e5)}h ${Math.round(day%36e5/6e4)}m daylight${up?` · sunset in ${fmtEn(st.set-n)}`:n<st.rise?` · sunrise in ${fmtEn(st.rise-n)}`:''}</div></div>`}
  else h+=`<div class="sunbox"><div class="skys">${st.polar==='night'?'Polar night — the sun stays below the horizon today':'Midnight sun — the sun does not set today'}</div></div>`;
  h+=`<div class="moonrow">${moonSvg(mo.p,20)}<span><b>${mo.name}</b> · ${Math.round(mo.illum*100)}% lit · ${mo.name==='Full Moon'?`new moon in ${mo.toNew} days`:`full moon in ${mo.toFull} days`}</span></div>`;
  $('#sky').innerHTML=h;
  const shw=$('#skyshow');if(shw&&WX)shw.innerHTML=`${wxSvg(wxDesc(WX.c,WX.day)[0])}${deg(WX.t)}`;
  const sm=$('#skymini');if(sm){if(WX){const [ic,de]=wxDesc(WX.c,WX.day);sm.innerHTML=`${wxSvg(ic)}<span class="smt"><b>${deg(WX.t)}</b><small>${de}</small></span><span class="sms">H ${deg(WX.hi)} L ${deg(WX.lo)}${st.rise?`<br>↑${tm(st.rise)} ↓${tm(st.set)}`:''}</span>`}else sm.innerHTML=`<span class="sms">${mo.name}${st.rise?`<br>↑${tm(st.rise)} ↓${tm(st.set)}`:''}</span>`}}
const fmtEn=ms=>{const h=Math.floor(ms/36e5),m=Math.round(ms%36e5/6e4);return h?`${h}h ${m}m`:`${m}m`};
setInterval(tick,1000);
setInterval(()=>{if(S.ready)renderToday();renderSky()},60000);
setInterval(()=>loadWeather(),30*6e4);


/* ---------- today + trip ---------- */
function renderToday(){
  const n=new Date(),now=`${pad(n.getHours())}:${pad(n.getMinutes())}`;let list=classesOn(n),title='今天的课',note='';NEXTCLS=list.length?0:null;
  if(!list.some(c=>c.e>now)){note=list.length?'今天的课已结束':'今天没课';list=[];const t=new Date(n);
    for(let i=1;i<=14;i++){t.setDate(n.getDate()+i);const l=classesOn(t);if(l.length){NEXTCLS=i;title=i===1?'明天的课':`下次上课 · ${t.getMonth()+1}/${t.getDate()} 周${WD[t.getDay()]}`;list=l;break}}}
  if(!list.length)title='两周内没有课';$('#todayTitle').textContent=title;$('#todayNote').textContent=note;
  const isToday=title==='今天的课';
  $('#today').innerHTML=list.length?list.map(c=>{const st=isToday?(c.e<=now?'past':c.s<=now?'now':''):'';return `<div class="cls ${st}"><span class="t mono">${c.s}–${c.e}</span><b><span class="dot" style="background:${cColor(c.course)}"></span> ${esc(c.course)} · ${esc(c.type)}${st==='now'?' · 进行中':''}</b><small>${esc(c.room)}</small></div>`}).join(''):'<div class="empty">接下来两周没有课。</div>';
  $('#today').closest('.tile').hidden=!S.tt.length;$('#trip').hidden=!S.trip;if(!S.trip)return applyFold();
  const s=pd(S.trip.start),e=pd(S.trip.end),t0=pd(dk(n));const d=Math.round((s-t0)/864e5),after=Math.round((t0-e)/864e5);
  const tu=safeUrl(S.trip.url);
  $('#trip').innerHTML=`${tu?`<a href="${esc(tu)}"${extUrl(tu)?' target="_blank" rel="noopener"':''} style="position:absolute;inset:0;z-index:2" aria-label="打开行程"></a>`:''}<h2 style="color:var(--ink2)">${esc(S.trip.name||'旅行')} · ${+S.trip.start.slice(5,7)}/${+S.trip.start.slice(8)} – ${+S.trip.end.slice(5,7)}/${+S.trip.end.slice(8)}${tu?'<span class="tilebtn">打开 →</span>':''}</h2>${d>0?`<div class="big">${d}<small>天后出发</small></div>`:after<=0?`<div class="big">第 ${Math.round((t0-s)/864e5)+1}<small>天 / 共 ${Math.round((e-s)/864e5)+1} 天</small></div>${tripToday(t0,s,e)}`:`<div class="big">✓<small>旅行结束啦</small></div>`}`;
  applyFold();
}


/* during the trip: what's planned for today and tomorrow (labels like 12/24 or 1/2–1/3) */
function tripDays(lbl,s,e){const ms=String(lbl).match(/\d{1,2}\/\d{1,2}/g);if(!ms)return null;const toD=x=>{const [m,d]=x.split('/').map(Number);for(const y of [s.getFullYear(),e.getFullYear()]){const t=new Date(y,m-1,d);if(t>=s&&t<=e)return t}return null};
  const a=toD(ms[0]),b=toD(ms[ms.length-1]);return a&&b?[a,b]:null}
function tripToday(t0,s,e){const tm=new Date(t0);tm.setDate(tm.getDate()+1);const on=d=>S.trip.plan.filter(p=>{const r=tripDays(p[0],s,e);return r&&d>=r[0]&&d<=r[1]}).map(p=>esc(p[1]));
  const a=on(t0),b=tm<=e?on(tm):[];return (a.length?`<p><b style="color:var(--ink)">今天</b> · ${a.join('；')}</p>`:'')+(b.length?`<p>明天 · ${b.join('；')}</p>`:'')}
