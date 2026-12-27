/* ---------- filtering ---------- */
function tokens(){return S.q.trim().toLowerCase().split(/\s+/).filter(Boolean)}
function visible(){
  const toks=tokens();
  return S.entries.filter(e=>{
    if(S.nb!=='all'&&!inNbT(e,S.nb))return false;
    if(S.day&&e.date.slice(0,10)!==S.day)return false;
    if(S.f.fav&&!e.fav)return false;
    if(S.f.photo&&!e.photos.length)return false;
    if(S.f.mood==='good'&&!(e.mood>=5))return false;
    if(S.f.mood==='calm'&&e.mood!==4)return false;
    if(S.f.mood==='bad'&&!(e.mood&&e.mood<=3))return false;
    if(!toks.length)return true;
    const hay=(e.title+'\n'+e.body+'\n'+e.place+'\n'+e.tags.map(t=>'#'+t).join(' ')+'\n'+(nbById(e.nb)?.name||'')).toLowerCase();
    return toks.every(t=>hay.includes(t));
  }).sort((a,b)=>b.date.localeCompare(a.date));
}
function hl(text,toks){let h=esc(text);for(const t of toks){const et=esc(t).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(et)h=h.replace(new RegExp(et,'gi'),m=>`<mark>${m}</mark>`)}return h}
function snippet(body,toks){const b=mdPlain(body).replace(/\s+/g,' ').trim();if(!toks.length)return b.slice(0,500);const low=b.toLowerCase();let i=-1;for(const t of toks){i=low.indexOf(t);if(i>=0)break}if(i<0)return b.slice(0,500);const s=Math.max(0,i-40);return (s?'…':'')+b.slice(s,s+500)}

/* ---------- streak / stats ---------- */
function daySet(list=S.entries){return new Set(list.map(e=>e.date.slice(0,10)))}
function missingDays(from,to){const ds=daySet(),out=[];const d=parseDate(from),e=parseDate(to);for(let i=0;d<=e&&i<4000;i++){const k=dayKey(d);if(!ds.has(k))out.push(k);d.setDate(d.getDate()+1)}return out}
function missingHtml(){const sf=S.settings.streakFill;if(!sf||!sf.from)return'';const to=dayKey(new Date()),miss=missingDays(sf.from,to);const total=Math.round((parseDate(to)-parseDate(sf.from))/864e5)+1;
  return `<div class="misscard"><b>${sf.from.replace(/-/g,'/')} – 今天：${total-miss.length} / ${total} 天有日记</b>${miss.length?`<div class="missl">${miss.map(k=>`<button class="chip" data-day="${k}">${+k.slice(5,7)}/${+k.slice(8)}</button>`).join('')}</div>`:'<p style="margin:4px 0 0;color:var(--acc)">一天都没缺 ✓</p>'}</div>`}
/* timeline entries: lines like "6/10 到达大阪", "6/10-6/25 日本", "8/4 高铁去洛阳" */
function timelineRange(e){const y0=+e.date.slice(0,4),end=parseDate(e.date.slice(0,10));end.setDate(end.getDate()+1);const ds=[];
  for(const line of (e.title+'\n'+e.body).split(/\n|(?=\s\d{1,2}[\/.]\d{1,2}\s)/)){const m=line.trim().match(/^(\d{1,2})[\/.](\d{1,2})(?:\s*[-–~至]\s*(?:(\d{1,2})[\/.])?(\d{1,2}))?/);if(!m)continue;
    const mk=(mo,da)=>{if(mo<1||mo>12||da<1||da>31)return null;let d=new Date(y0,mo-1,da);if(d>end)d=new Date(y0-1,mo-1,da);return d};
    const a=mk(+m[1],+m[2]);if(a)ds.push(a);if(m[4]){const b=mk(m[3]?+m[3]:+m[1],+m[4]);if(b)ds.push(b)}}
  if(ds.length<3)return null;ds.sort((a,b)=>a-b);
  // ignore stray far-away dates: keep the longest run with gaps under 10 days
  let best=[ds[0]],cur=[ds[0]];for(let i=1;i<ds.length;i++){if((ds[i]-ds[i-1])/864e5<=10)cur.push(ds[i]);else cur=[ds[i]];if(cur.length>best.length)best=cur.slice()}
  if(best.length<3)return null;return{from:dayKey(best[0]),to:dayKey(best[best.length-1]),n:best.length}}
function fillFromTimeline(nb){const cands=S.entries.map(e=>[e,timelineRange(e)]).filter(([,r])=>r).sort((a,b)=>b[0].date.localeCompare(a[0].date));
  if(!cands.length)return toast('没找到写了时间线的日记');
  modal(`<h3>${nbLabel(nb)} · 选时间线</h3><div class="tlist">${cands.map(([e,r],i)=>`<button class="tl" data-ti="${i}"><b>${esc(e.title||snippet(e.body,[]).slice(0,24)||'无标题')}</b><span>${r.from.replace(/-/g,'/')} – ${r.to.slice(5).replace('-','/')} · ${S.entries.filter(x=>{const k=x.date.slice(0,10);return k>=r.from&&k<=r.to}).length} 篇</span></button>`).join('')}</div><div class="row"><button class="btn line" data-a="no">取消</button></div>`);
  $('#modalBox').onclick=async ev=>{if(ev.target.closest('[data-a=no]')){$('#modalBox').onclick=null;return closeModal()}const b=ev.target.closest('[data-ti]');if(!b)return;
    const [te,r]=cands[+b.dataset.ti];const list=S.entries.filter(x=>{const k=x.date.slice(0,10);return (k>=r.from&&k<=r.to)||x===te});
    $('#modalBox').onclick=null;closeModal();let n=0;for(const x of list){if(inNb(x,nb.id))continue;x.also=[...(x.also||[]),nb.id];try{await Store.put('entries',structuredClone(x));n++}catch(err){}}
    render();toast(`${nb.name}：加了 ${n} 篇（${r.from.slice(5).replace('-','/')} – ${r.to.slice(5).replace('-','/')}）`,4000)}}
function streaks(){const ds=new Set(daySet());const sf=S.settings&&S.settings.streakFill;if(sf&&/^\d{4}-\d\d-\d\d$/.test(sf.from||'')&&/^\d{4}-\d\d-\d\d$/.test(sf.to||'')){const d=parseDate(sf.from),e=parseDate(sf.to);for(let i=0;d<=e&&i<4000;i++){ds.add(dayKey(d));d.setDate(d.getDate()+1)}}let cur=0;const d=new Date();if(!ds.has(dayKey(d)))d.setDate(d.getDate()-1);while(ds.has(dayKey(d))){cur++;d.setDate(d.getDate()-1)}const sorted=[...ds].sort();let best=0,run=0,prev=null;for(const k of sorted){const t=parseDate(k);if(prev&&(t-prev)/864e5<1.5)run++;else run=1;best=Math.max(best,run);prev=t}return{cur,best}}
function onThisDay(){const t=new Date();const md=`-${pad(t.getMonth()+1)}-${pad(t.getDate())}`;return S.entries.filter(e=>e.date.slice(4,10)===md&&e.date.slice(0,4)!==String(t.getFullYear())).sort((a,b)=>b.date.localeCompare(a.date))}

/* ---------- AI: reports ---------- */
/* report text uses mdHtml() from the export section below */
function repRange(){
  if(!S.rep.at){const last=[...S.entries].sort((a,b)=>b.date.localeCompare(a.date))[0];S.rep.at=last?parseDate(last.date):new Date()}
  const t=S.rep.type,a=new Date(S.rep.at);a.setHours(0,0,0,0);let s,e;
  if(t==='day'){s=new Date(a);e=new Date(a);e.setDate(e.getDate()+1)}
  else if(t==='week'){s=new Date(a);s.setDate(s.getDate()-((s.getDay()+6)%7));e=new Date(s);e.setDate(e.getDate()+7)}
  else{s=new Date(a.getFullYear(),a.getMonth(),1);e=new Date(a.getFullYear(),a.getMonth()+1,1)}
  const l=new Date(e-864e5);
  const label=t==='day'?`${s.getFullYear()}年${s.getMonth()+1}月${s.getDate()}日 周${WD[s.getDay()]}`:t==='week'?`${s.getFullYear()}年 ${s.getMonth()+1}/${s.getDate()} – ${l.getMonth()+1}/${l.getDate()}`:`${s.getFullYear()}年${s.getMonth()+1}月`;
  return{s,e,key:`rep:${t}:${dayKey(s)}`,label}}
function repEntries(r){const a=dayKey(r.s),b=dayKey(r.e);return S.entries.filter(x=>{const k=x.date.slice(0,10);return k>=a&&k<b}).sort((x,y)=>x.date.localeCompare(y.date))}
function repShift(n){const r=repRange(),d=new Date(r.s);if(S.rep.type==='day')d.setDate(d.getDate()+n);else if(S.rep.type==='week')d.setDate(d.getDate()+7*n);else d.setMonth(d.getMonth()+n);S.rep.at=d;render()}
function renderReportPanel(){
  const r=repRange(),list=repEntries(r),saved=S.reports.get(r.key);
  let inner;
  if(saved)inner=mdHtml(saved.text)+`<div class="src">根据 ${saved.n} 篇日记生成 · ${esc(new Date(saved.created).toLocaleString('zh-CN',{hour12:false}))}${saved.n!==list.length?' · 之后日记有变动，可以重新生成':''}</div>`;
  else if(list.length)inner=`<p class="muted">这段时间有 <b style="color:var(--acc)">${list.length}</b> 篇日记。${caps.sample?'让 AI 读一遍，总结你在忙什么、情绪怎么变化、有哪些值得记住的事。':'AI 报告需要在 Claude 里打开这个 App 才能用。'}</p>`;
  else inner=`<p class="muted">这段时间没有日记</p>`;
  return `<h3>AI 报告</h3><div class="rep-head"><div class="seg2" role="tablist">${[['day','日'],['week','周'],['month','月']].map(([k,n])=>`<button data-rtype="${k}" aria-pressed="${S.rep.type===k}">${n}</button>`).join('')}</div>
  <div class="rep-nav"><button class="icon" data-act="repprev" aria-label="上一段">${IC.left}</button><b>${esc(r.label)}</b><button class="icon" data-act="repnext" aria-label="下一段">${IC.right}</button></div></div>
  <div class="report" id="repBox">${inner}</div>
  ${caps.sample&&list.length?`<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap"><button class="btn pri" data-act="repgen" ${S.repBusy?'disabled':''}><span style="width:18px;height:18px;display:inline-flex">${IC.spark}</span>${S.repBusy?'生成中…':saved?'重新生成':'生成报告'}</button></div>`:''}`}
async function genReport(){
  if(S.repBusy||!caps.sample)return;const r=repRange(),list=repEntries(r);if(!list.length)return;
  S.repBusy=true;render();const box=$('#repBox');if(box)box.innerHTML=`<p class="muted"><span class="spin"></span> 正在阅读 ${list.length} 篇日记…</p>`;
  const per=Math.max(300,Math.min(3000,Math.floor(60000/list.length)));
  const docs=list.map(e=>{const nb=nbById(e.nb)?.name||'';return `【${e.date.replace('T',' ')}】${e.title?'《'+e.title+'》':''}${nb?' 分区:'+nb:''}${e.mood?' 心情:'+MOODS[e.mood-1].n:''}${e.place?' 地点:'+e.place:''}${e.tags.length?' 标签:'+e.tags.join('、'):''}\n${e.body.slice(0,per)}`}).join('\n\n');
  const span={day:'这一天',week:'这一周',month:'这个月'}[S.rep.type];
  const prompt=`你是一位温和、细心又诚实的日记分析助手。下面是我在 ${r.label}（${span}）写的 ${list.length} 篇日记。请用中文、用"你"称呼我，写一份${span}报告。只根据日记内容，不要编造；提到具体事情时带上日期。用 Markdown，按下面的小标题写：\n### 一句话总结\n### 你在忙什么\n（学习、工作、生活、爱好等，分点）\n### 情绪和状态\n（情绪的起伏和可能的原因）\n### 重要的人和事\n### 值得记住的瞬间\n### 给你的小建议\n（1–3 条，具体、温柔）\n${S.rep.type==='day'?'这是一天的报告，写短一点。':''}\n\n日记：\n${docs}`;
  let text='';
  try{const res=await caps.sample(prompt,{modelTier:'default',onText:({text:t})=>{text=t;const b=$('#repBox');if(b&&t)b.innerHTML=mdHtml(t)}});text=(res&&res.text)||text;
    if(text.trim()){const rec={id:r.key,text,n:list.length,created:Date.now()};S.reports.set(r.key,rec);Store.put('meta',rec).catch(()=>{})}}
  catch(e){toast(e&&e.code==='rate_limited'?'请求太频繁，稍后再试':e&&e.code==='not_granted'?'没有允许使用 AI':'生成失败，请再试')}
  finally{S.repBusy=false;if(S.view==='insights')render()}}

/* ---------- AI: organise entries into notebooks, add mood / place / tags ---------- */
async function askJSON(prompt){
  if(typeof caps.sample.json==='function'){try{return await caps.sample.json(prompt,{modelTier:'quick'})}catch(e){if(e&&e.code)throw e}}
  const r=await caps.sample(prompt,{modelTier:'quick'});const t=(r&&r.text)||'';const m=t.match(/[\[{][\s\S]*[\]}]/);return JSON.parse(m?m[0]:t)}
let orgCancel=false;
async function offerOrganize(ids){if(!caps.sample||!ids.length)return;
  if(await ask('让 AI 自动整理？',`刚导入的 ${ids.length} 篇日记，AI 可以帮你分进合适的分区，并补上心情、地点和标签（之后都能改）。`,'开始整理'))aiOrganize(ids)}
async function aiOrganize(ids){
  if(!caps.sample)return toast('AI 整理需要在 Claude 里打开这个 App');
  const set=new Set(ids),list=S.entries.filter(e=>set.has(e.id));if(!list.length)return toast('没有需要整理的日记');
  orgCancel=false;
  modal(`<h3>AI 正在整理</h3><p class="muted" id="orgMsg">先看看你的日记大概有哪些类别…</p><div class="progress"><i id="orgBar" style="width:3%"></i></div><p class="muted">可以离开这个窗口去做别的，但请别关掉页面。</p><div class="row"><button class="btn line" data-a="stop">停止</button></div>`);
  $('#modalBox').onclick=e=>{if(e.target.closest('[data-a=stop]')){orgCancel=true;$('#orgMsg').textContent='正在停下…'}};
  const msg=t=>{const m=$('#orgMsg');if(m)m.textContent=t};
  const call=async pr=>{for(let i=0;i<4;i++){try{return await askJSON(pr)}catch(e){if(e&&e.code==='not_granted')throw e;if(e&&e.code==='rate_limited'){msg('AI 有点忙，等一会儿继续…');await new Promise(r=>setTimeout(r,15000*(i+1)));continue}if(i>=1)throw e}}throw new Error('AI 暂时不可用')};
  let done=0;
  try{
    const existing=S.notebooks.map(n=>n.name).filter(n=>n!=='我的日记');
    const smp=[...list].sort(()=>Math.random()-.5).slice(0,120).map(e=>`- ${e.title||''} ${e.body.replace(/\s+/g,' ').slice(0,50)}`).join('\n');
    const cats=await call(`下面是一个人的日记标题和开头（共 ${list.length} 篇，这里是抽样）。请为这些日记设计 4 到 8 个"分区"（像文件夹），每个名字 2 到 4 个中文字，能覆盖大部分内容、互相不重叠，例如：学习、梦境、日常、情绪、朋友、恋爱、旅行、追星、灵感。${existing.length?'已有分区（合适就沿用）：'+existing.join('、')+'。':''}不要用"我的日记""其他"这种泛泛的名字。只返回 JSON 数组，例如 ["学习","梦境"]。\n\n${smp}`);
    const names=(Array.isArray(cats)?cats:[]).filter(x=>typeof x==='string').map(x=>x.trim().slice(0,8)).filter(Boolean).slice(0,8);
    if(!names.length)throw new Error('AI 没给出分区');
    for(const nm of names)if(!S.notebooks.find(n=>n.name===nm)){const nb={id:uid(),name:nm,color:COLORS[S.notebooks.length%COLORS.length],created:Date.now(),order:S.notebooks.length};S.notebooks.push(nb);await Store.put('notebooks',nb)}
    const B=8;
    for(let i=0;i<list.length&&!orgCancel;i+=B){
      const batch=list.slice(i,i+B);msg(`正在整理第 ${i+1}–${Math.min(i+B,list.length)} 篇，共 ${list.length} 篇`);
      const items=batch.map((e,j)=>`#${j}\n日期:${e.date.slice(0,10)}\n标题:${e.title}\n${e.body.slice(0,1200)}`).join('\n\n');
      let res;try{res=await call(`给每篇日记归类并提取信息。分区只能从这些里选一个：${names.join('、')}。\n返回 JSON 数组，每篇一项：{"i":序号,"notebook":"分区名","mood":1到7的整数(1非常不愉快,4平静,7非常愉快;看不出就4),"place":"日记里明确提到的主要地点，没有就空字符串","tags":["2到4个简短标签"]}。只返回 JSON。\n\n${items}`)}catch(e){if(e&&e.code==='not_granted')throw e;continue}
      for(const r of Array.isArray(res)?res:[]){const e=batch[r&&r.i];if(!e)continue;
        const nb=S.notebooks.find(n=>n.name===r.notebook);if(nb)e.nb=nb.id;
        if(!e.mood&&Number.isInteger(r.mood)&&r.mood>=1&&r.mood<=7)e.mood=r.mood;
        if(!e.place&&typeof r.place==='string'&&r.place.trim())e.place=r.place.trim().slice(0,60);
        if(Array.isArray(r.tags))for(const t of r.tags)if(typeof t==='string'&&t.trim()&&!e.tags.includes(t.trim())&&e.tags.length<8)e.tags.push(t.trim().slice(0,20));
        e.ai=1;e.updated=Date.now();try{await Store.put('entries',structuredClone(e));done++}catch(err){}}
      const bar=$('#orgBar');if(bar)bar.style.width=Math.min(100,Math.round((i+B)/list.length*100))+'%';
    }
    const def=S.notebooks.find(n=>n.name==='我的日记');
    if(def&&S.notebooks.length>1&&!S.entries.some(e=>e.nb===def.id)){S.notebooks=S.notebooks.filter(n=>n!==def);Store.del('notebooks',def.id).catch(()=>{});if(S.nb===def.id)S.nb='all'}
    closeModal();render();toast(orgCancel?`已停止，整理了 ${done} 篇`:`整理好了 ${done} 篇：分区、心情、地点、标签都加上了`,5000);
  }catch(e){closeModal();render();toast(e&&e.code==='not_granted'?'没有允许使用 AI':`AI 整理没完成${done?`（已整理 ${done} 篇）`:''}：${e.message||'请稍后再试'}`,5000)}
}
