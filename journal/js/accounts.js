/* ---------- accounts ---------- */
let authMode='login';
async function listAccounts(){try{return await Sys.accounts.all('accounts')}catch(e){return[]}}
async function showAuth(){
  $('#main').innerHTML='';$('#auth').hidden=false;
  const supa=S.mode==='supa';$('label[for=auName]').textContent='用户名';$('#auName').type='text';$('#auName').autocomplete='username';$('#auName').maxLength=30;
  $('#auWhere').textContent={supa:'账号在云端：任何浏览器、任何设备都能登录。日记在你的设备上加密以后才上传，云端只存加密后的内容。',cloud:'账号和加密后的日记保存在你 Claude 账户里这个页面的私人数据库中，换设备也能登录。',local:'账号和加密后的日记保存在这个浏览器里，只能在这台设备上登录。',memory:'这个浏览器不能保存数据。'}[S.mode];
  const accs=supa?[]:await listAccounts();const owned=supa?REGISTRATION_CLOSED:accs.some(a=>a.name.toLowerCase()===OWNER.toLowerCase());$('.seg [data-mode=register]').hidden=owned;$('.seg').style.gridTemplateColumns=owned?'1fr':'';setAuthMode(owned||accs.length||supa?'login':'register');
  
  setTimeout(()=>($('#auName').value?$('#auPw'):$('#auName')).focus(),60);
}
function setAuthMode(m){authMode=m;document.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));
  $('#auPw2Wrap').hidden=m!=='register';$('#auWarn').hidden=m!=='register';$('#auGo').textContent=m==='register'?'创建账号':'登录';$('#auMsg').textContent='';
  $('#auPw').autocomplete=m==='register'?'new-password':'current-password'}
document.querySelector('.seg').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b)setAuthMode(b.dataset.mode)});
$('#authForm').addEventListener('submit',async ev=>{ev.preventDefault();const go=$('#auGo'),msg=$('#auMsg');
  const name=$('#auName').value.trim(),pw=$('#auPw').value;if(!name||!pw)return;
  const ownerId=OWNER;
  if(ownerId&&name.toLowerCase()!==ownerId.toLowerCase()){$('#auMsg').textContent='这是私人网站，不开放注册和登录。';return}
  go.disabled=true;msg.innerHTML='<span class="spin"></span> '+(authMode==='register'?'正在创建…':'正在解锁…');
  try{
    if(S.mode==='supa'){
      if(authMode==='register'){
        if(pw.length<6)throw new Error('密码至少 6 位');if(pw!==$('#auPw2').value)throw new Error('两次密码不一样');
        const r=await sb.auth.signUp({email:toEmail(name),password:pw});
        if(r.error)throw new Error(/registered|exists/i.test(r.error.message)?'这个账号已经注册过了，请直接登录':/seconds/i.test(r.error.message)?'操作太频繁，请过一分钟再试':/signups? not allowed|disabled/i.test(r.error.message)?'这是私人网站，不开放注册':'注册失败：'+r.error.message);
        if(!r.data.session)throw new Error('请先去邮箱点确认链接，然后回来登录');
      }else{
        const r=await sb.auth.signInWithPassword({email:toEmail(name),password:pw});
        if(r.error)throw new Error(/invalid/i.test(r.error.message)?'用户名或密码不对':/confirm/i.test(r.error.message)?'请先去邮箱点确认链接':'登录失败：'+r.error.message);
      }
    }
    const accs=await listAccounts();let acc=accs.find(a=>a.name.toLowerCase()===name.toLowerCase())||(S.mode==='supa'?accs[0]:null);
    if(S.mode==='supa'&&authMode==='login'&&!acc){authMode='register';$('#auPw2').value=pw}
    if(authMode==='register'){
      if(acc)throw new Error('这个用户名已经有了，请直接登录');
      if(pw.length<6)throw new Error('密码至少 6 位');
      if(pw!==$('#auPw2').value)throw new Error('两次密码不一样');
      const raw=crypto.getRandomValues(new Uint8Array(32)),salt=crypto.getRandomValues(new Uint8Array(16));
      const kek=await deriveKek(pw,salt,ITER);
      const a={id:uid(),name:name.slice(0,30),salt:b64(salt),iter:ITER,wk:await seal(kek,raw),created:Date.now()};
      await Sys.accounts.put('accounts',a);
      const k=await importDataKey(raw);await enterAccount(a,k,true);if($('#auRemember').checked)Device.save(a,k);
    }else{
      if(!acc)throw new Error('没有这个用户名。第一次用请点「创建账号」');
      let raw;try{raw=await open_(await deriveKek(pw,ub64(acc.salt),acc.iter||ITER),acc.wk)}catch(e){throw new Error('密码不对')}
      const k=await importDataKey(raw);await enterAccount(acc,k,false);if($('#auRemember').checked)Device.save(acc,k);
    }
    AutoLock.locked=false;AutoLock.seen();
    $('#auPw').value='';$('#auPw2').value='';msg.textContent='';$('#auth').hidden=true;
  }catch(e){msg.textContent=e.message||'出错了，请再试一次'}
  finally{go.disabled=false}
});
async function enterAccount(acc,key,isNew){
  S.account=acc;S.key=key;Store=makeEncrypted(await Sys.mkData(acc),key);
  S.notebooks=[];S.entries=[];S.photos=new Map();S.settings={id:'settings'};S.reports=new Map();S.rep={type:'week',at:null};S.nb='all';S.q='';S.day=null;S.view='journal';S.banner='';
  $('#main').innerHTML=`<div class="empty"><span class="spin"></span><p id="loadMsg">正在打开日记本…</p></div>`;
  const lm=t=>{const m=$('#loadMsg');if(m)m.textContent=t};
  let nbs,ens,meta,fromCache=false;
  /* open instantly from this device's copy, then check the cloud in the background */
  if(Store.cachedAll){try{const [cn,ce,cm]=await Promise.all(['notebooks','entries','meta'].map(k=>Store.cachedAll(k)));if(cn&&ce){nbs=cn;ens=ce;meta=cm||[];fromCache=true}}catch(e){}}
  if(!fromCache)try{
    nbs=await Store.all('notebooks');
    ens=await Store.all('entries',n=>lm(`正在加载日记… ${n} 篇`));
    lm('快好了…');meta=await Store.all('meta');
  }catch(e){
    $('#main').innerHTML=`<div class="empty"><h2 class="disp">日记暂时没加载出来</h2><p>你的日记还在，没有丢，只是这次没连上（网络慢或者断了）。</p><div class="row"><button class="btn pri" data-act="retryload">再试一次</button></div><p class="muted" style="margin-top:14px">${esc((e&&(e.code||e.message))||'')}</p></div>`;
    $('#tabs').innerHTML='';$('#fab').hidden=true;return;
  }
  nbs.forEach(n=>{if(OLDCOL[n.color])n.color=OLDCOL[n.color]});
  S.notebooks=nbs.sort((a,b)=>(a.order??0)-(b.order??0)||a.created-b.created);
  S.entries=ens.map(fixEntry);
  S.settings=meta.find(m=>m.id==='settings')||{id:'settings'};
  meta.forEach(m=>{if(typeof m.id==='string'&&m.id.startsWith('rep:')&&typeof m.text==='string')S.reports.set(m.id,m)});
  /* remove empty duplicate notebooks (same name) */
  const used=new Set(S.entries.map(e=>e.nb)),seen=new Set();
  if(!fromCache&&!OFFLINE)for(const n of [...S.notebooks]){if(seen.has(n.name)&&n.icon!=='plane'&&!used.has(n.id)){S.notebooks=S.notebooks.filter(x=>x!==n);Store.del('notebooks',n.id).catch(()=>{})}else seen.add(n.name)}
  /* entries whose notebook vanished go to the first notebook */
  let moved=0;if(isNew)moved=await migrateLegacy();
  if(!S.notebooks.length){const nb={id:uid(),name:'我的日记',color:COLORS[0],created:Date.now(),order:0};S.notebooks.push(nb);Store.put('notebooks',nb).catch(()=>{})}
  render();openHash();if(moved)toast(`之前保存的 ${moved} 篇日记已加密放进这个账号`,5000);
  if(fromCache)setTimeout(()=>refreshFromCloud(acc),30);
  if(OFFLINE&&!fromCache)toast('离线模式：显示的是这台设备上次同步的内容',4000);
  applyHubTheme();startRealtime();setTimeout(autoBackup,5000);setTimeout(enter,30);setTimeout(backupNudge,9000);setTimeout(whatsNew,1500);setTimeout(tripSync,fromCache?6000:3000);setTimeout(findLost,7000);
}
/* never let an older copy replace what is on screen */
const newer=(a,b)=>(+a.updated||0)>(+b.updated||0);
async function refreshFromCloud(acc,force){try{
    if(!force&&Store.changed){const fast=await Store.changed('entries').catch(()=>null);
      if(fast){if(S.account!==acc||OFFLINE)return;let ch=false;const open=S.ed&&S.ed.id;
        for(const raw of fast){const e=fixEntry(raw);if(e.id===open)continue;const i=S.entries.findIndex(x=>x.id===e.id),cur=i>=0?S.entries[i]:null;if(cur&&newer(cur,e))continue;
          if(cur&&JSON.stringify({...cur,thumbs:0})===JSON.stringify({...e,thumbs:0}))continue;if(i>=0)S.entries[i]=e;else S.entries.push(e);ch=true}
        const [nn,mm]=await Promise.all([Store.all('notebooks'),Store.all('meta')]);if(S.account!==acc)return;const js=x=>JSON.stringify([...x].sort((a,b)=>a.id<b.id?-1:1)),ns=mm.find(m=>m.id==='settings');
        nn.forEach(n=>{if(OLDCOL[n.color])n.color=OLDCOL[n.color]});if(nn.length&&js(nn)!==js(S.notebooks)){S.notebooks=nn.sort((x,y)=>(x.order??0)-(y.order??0)||x.created-y.created);ch=true}if(ns&&JSON.stringify(ns)!==JSON.stringify(S.settings)){S.settings=ns;ch=true}
        if(ch){const y=scrollY;render();scrollTo(0,y)}return}}
    const [nbs,ens,meta]=await Promise.all([Store.all('notebooks'),Store.all('entries'),Store.all('meta')]);if(S.account!==acc||OFFLINE)return;
    const sig=x=>JSON.stringify(x.map(o=>JSON.stringify(o)).sort());
    const a=sig(S.notebooks)+sig(S.entries.map(e=>({...e,thumbs:undefined}))),b=sig(nbs)+sig(ens.map(fixEntry).map(e=>({...e,thumbs:undefined})));
    const st=meta.find(m=>m.id==='settings');
    if(a===b&&JSON.stringify(st||{})===JSON.stringify(S.settings))return;
    nbs.forEach(n=>{if(OLDCOL[n.color])n.color=OLDCOL[n.color]});S.notebooks=nbs.sort((x,y)=>(x.order??0)-(y.order??0)||x.created-y.created);S.entries=ens.map(fixEntry).map(e=>{const c=S.entries.find(x=>x.id===e.id);return c&&newer(c,e)?c:e});if(st)S.settings=st;
    meta.forEach(m=>{if(typeof m.id==='string'&&m.id.startsWith('rep:')&&typeof m.text==='string')S.reports.set(m.id,m)});
    const y=scrollY;render();scrollTo(0,y)}catch(e){}}
/* titles that are just a date (2025.3.12 / 2025年3月12日 周三 / 3-12 / 20250312 / March 12, 2025 …) are diary entries; everything else is an essay */
const MON='jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sep(t(ember)?)?|oct(ober)?|nov(ember)?|dec(ember)?';
function isDateTitle(t){let x=String(t||'').trim().toLowerCase();if(!x)return null;
  x=x.replace(/(星期|周|礼拜)[一二三四五六日天]/g,'').replace(new RegExp('\\b(mon|tues?|wed(nes)?|thu(rs)?|fri|sat(ur)?|sun)(day)?\\b','g'),'');
  x=x.replace(/\d{2,4}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*[日号]?/g,'').replace(/\d{1,2}\s*月\s*\d{1,2}\s*[日号]?/g,'')
   .replace(/\b\d{4}[.\-\/_]\d{1,2}[.\-\/_]\d{1,2}\b/g,'').replace(/\b\d{1,2}[.\-\/_]\d{1,2}([.\-\/_]\d{2,4})?\b/g,'').replace(/\b(19|20)\d{6}\b/g,'').replace(/\b\d{6}\b/g,'')
   .replace(new RegExp('\\b\\d{1,2}(st|nd|rd|th)?\\s+('+MON+')\\.?(,?\\s*\\d{4})?','g'),'').replace(new RegExp('\\b('+MON+')\\.?\\s+\\d{1,2}(st|nd|rd|th)?(,?\\s*\\d{4})?','g'),'');
  return /^[\s,，.。·\-–—_\/()（）]*$/.test(x)}
async function autoSplit(){
  const groups={d:[],e:[],n:[]};for(const e of S.entries){const r=isDateTitle(e.title);(r===null?groups.n:r?groups.d:groups.e).push(e)}
  const sample=L=>L.slice(0,6).map(e=>`<li>${esc(e.title)}</li>`).join('')+(L.length>6?`<li class="muted">…还有 ${L.length-6} 篇</li>`:'');
  modal(`<h3>按标题分区</h3>
   <div class="field"><b>日记 · ${groups.d.length} 篇</b><ul class="muted" style="margin:4px 0 0;padding-left:20px">${sample(groups.d)}</ul></div>
   <div class="field"><b>随笔 · ${groups.e.length} 篇</b><ul class="muted" style="margin:4px 0 0;padding-left:20px">${sample(groups.e)}</ul></div>
   ${groups.n.length?`<div class="field"><b>没有标题 · ${groups.n.length} 篇</b><select id="asN" style="margin-top:6px"><option value="d">放进日记</option><option value="e">放进随笔</option><option value="">不动</option></select></div>`:''}
   <div class="row"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">开始分区</button></div>`);
  $('#modalBox').onclick=async ev=>{const a=ev.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='no'){$('#modalBox').onclick=null;return closeModal()}
    const nn=$('#asN')?$('#asN').value:'';$('#modalBox').onclick=null;closeModal();
    const nbFor=async(name,ci)=>{let nb=S.notebooks.find(n=>n.name===name);if(!nb){nb={id:uid(),name,color:COLORS[ci],created:Date.now(),order:S.notebooks.length};S.notebooks.push(nb);await Store.put('notebooks',nb)}return nb};
    const D=await nbFor('日记',0),E=await nbFor('随笔',3);
    const todo=[...groups.d.map(e=>[e,D]),...groups.e.map(e=>[e,E]),...(nn?groups.n.map(e=>[e,nn==='d'?D:E]):[])].filter(([e,nb])=>e.nb!==nb.id);
    let i=0,fail=0;for(const [e,nb] of todo){e.nb=nb.id;try{await Store.put('entries',e)}catch(err){fail++}if(++i%20===0)toast(`正在分区… ${i}/${todo.length}`)}
    render();toast(fail?`完成，但有 ${fail} 篇没保存上，请再点一次`:`分好了：日记 ${groups.d.length+(nn==='d'?groups.n.length:0)} 篇，随笔 ${groups.e.length+(nn==='e'?groups.n.length:0)} 篇`,5000)}}
/* theme chosen in Lyra settings (shared account) */
const JBGS={night:['#13233a','#0f1d32','#1a2c46','#1f3452','#2b4364'],deep:['#0a0f1a','#070b14','#111827','#162033','#22304a'],slate:['#151a22','#10141b','#1d232d','#242b37','#323b4a'],ocean:['#0c2230','#081a25','#112d3d','#163a4d','#22506a'],forest:['#0f1f1c','#0a1715','#16302a','#1b3a33','#28524a'],plum:['#1a1428','#130e1f','#231b36','#2c2242','#3d3159']};
/* custom background: any colour becomes a full dark palette (kept dark so text stays readable) */
function hexHsl(h){const n=parseInt(h.slice(1),16);let r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let H=0,S=0;if(mx!==mn){const d=mx-mn;S=l>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60}return[H,S*100,l*100]}
const hsl=(h,s,l)=>`hsl(${h.toFixed(0)} ${Math.min(s,60).toFixed(0)}% ${l.toFixed(1)}%)`;
function bgPalette(hex){if(!/^#[0-9a-f]{6}$/i.test(hex||''))hex='#13233a';const [h,s0,l0]=hexHsl(hex),s=Math.min(s0,55);
  if(l0>55){const L=Math.min(Math.max(l0,84),97),sl=Math.min(s0,45);
    return{light:true,'--bg':hsl(h,sl,L),'--bg2':hsl(h,sl,L-4),'--card':hsl(h,sl,Math.min(99,L+(100-L)*.65)),'--card2':hsl(h,sl,L-2.5),'--line':hsl(h,sl*.8,L-13),'--bgG':hsl((h+38)%360,sl,L-5),'--ink':hsl(h,25,13),'--ink2':hsl(h,18,28),'--mut':hsl(h,12,42)}}
  const L=Math.min(Math.max(l0,5),24);
  return{'--bg':hsl(h,s,L),'--bg2':hsl(h,s,Math.max(3,L-3)),'--card':hsl(h,s,L+5),'--card2':hsl(h,s,L+8.5),'--line':hsl(h,s*.9,L+16),'--bgG':hsl((h+38)%360,s,Math.max(4,L-2))}}
function darkAcc(hex){const [h,s,l]=hexHsl(hex);return hsl(h,Math.max(s,45),Math.min(l,36))}
function bgPaletteOf(st){if(st.bg==='custom')return bgPalette(st.bgColor);return null}
let HUBST=null;
function cacheTheme(){try{const st=document.documentElement.style,v={};for(let i=0;i<st.length;i++){const k=st[i];if(k.startsWith('--'))v[k]=st.getPropertyValue(k)}localStorage.setItem('lyra-theme',JSON.stringify({v,c:['light','bggrad','sk-glass','sk-mag','sk-term','sk-paper'].filter(c=>document.body.classList.contains(c)).join(' '),f:[...document.querySelectorAll('link[data-font]')].map(l=>l.href)}))}catch(e){}}
async function applyHubTheme(given){let st=given||null;if(!st){try{st=await Store.get('hubMeta','settings')}catch(e){}}if(!st&&S.settings&&(S.settings.bodyFont||S.settings.headFont))st={id:'settings',bodyFont:S.settings.bodyFont,headFont:S.settings.headFont,size:S.settings.size};if(!st)return;HUBST=st;applyFonts(st);document.documentElement.style.setProperty('--zm',Math.min(130,Math.max(75,+st.zoom||({s:92,m:100,l:110}[st.size]||100)))/100);const r=document.documentElement.style;
  if(/^#[0-9a-f]{6}$/i.test(st.accent||'')){const n=parseInt(st.accent.slice(1),16);r.setProperty('--acc',st.accent);r.setProperty('--acc2',st.accent);r.setProperty('--mark',`rgba(${n>>16&255},${n>>8&255},${n&255},.3)`);r.setProperty('--accInk',(0.299*(n>>16&255)+0.587*(n>>8&255)+0.114*(n&255))>150?'#0b1a24':'#ffffff')}
  const P=st.bg==='custom'?bgPalette(st.bgColor):null;let B=P?[P['--bg'],P['--bg2'],P['--card'],P['--card2'],P['--line']]:JBGS[st.bg];const ad=(!P&&st.bgAdj&&st.bgAdj[st.bg])||0;if(B&&ad)B=B.map(c=>{const [H,S,L]=hexHsl(c);return `hsl(${H.toFixed(1)} ${S.toFixed(1)}% ${Math.max(2,Math.min(92,L+ad)).toFixed(1)}%)`});
  if(B){['--bg','--bg2','--card','--card2','--line'].forEach((k,i)=>r.setProperty(k,B[i]));r.setProperty('--hero',B[0]);r.setProperty('--bgG',P?P['--bgG']:B[1]);document.querySelector('meta[name=theme-color]')?.setAttribute('content',st.bg==='custom'?st.bgColor:B[0])}
  if(P&&P.light){['--ink','--ink2','--mut'].forEach(k=>r.setProperty(k,P[k]));if(/^#[0-9a-f]{6}$/i.test(st.accent||''))r.setProperty('--acc',darkAcc(st.accent));r.setProperty('--accInk','#ffffff');r.setProperty('--mark','rgba(120,140,170,.25)')}else['--ink','--ink2','--mut'].forEach(k=>r.removeProperty(k));
  document.body.classList.toggle('light',!!(P&&P.light));
  document.body.classList.toggle('bggrad',!!st.bgGrad);document.body.classList.toggle('nomo',st.motion==='off');['sk-glass','sk-mag','sk-term','sk-paper'].forEach(c=>document.body.classList.remove(c));if(st.skin&&st.skin!=='def')document.body.classList.add('sk-'+st.skin);if(st.skin==='paper'){const ac=/^#[0-9a-f]{6}$/i.test(st.accent||'')?st.accent:'#7fd6bd';document.documentElement.style.setProperty('--acc',darkAcc(ac));document.documentElement.style.setProperty('--accInk','#ffffff')}cacheTheme()}
/* live updates from other devices */
let RT=null;
async function startRealtime(){if(S.mode!=='supa'||!sb||RT)return;let id=null;try{id=(await sb.auth.getUser()).data.user.id}catch(e){}if(!id)return;
  RT=sb.channel('lyra-j-'+id).on('postgres_changes',{event:'*',schema:'public',table:'records',filter:'user_id=eq.'+id},async p=>{
    const row=p.eventType==='DELETE'?p.old:p.new;if(!row)return;
    if(row.kind==='hubMeta'&&row.id==='settings')return applyHubTheme();
    if(row.kind!=='entries'&&row.kind!=='notebooks')return;if(S.ed&&S.ed.id===row.id)return;if(isPending(row.kind,row.id))return;
    const L=row.kind==='entries'?'entries':'notebooks';
    if(p.eventType==='DELETE'){S[L]=S[L].filter(x=>x.id!==row.id)}
    else{const o=await Store.dec(p.new);if(!o)return;const v=L==='entries'?fixEntry(o):o;const i=S[L].findIndex(x=>x.id===v.id);if(i>=0&&(newer(S[L][i],v)||JSON.stringify(S[L][i])===JSON.stringify(v)))return;if(i<0)S[L].push(v);else S[L][i]=v}
    clearTimeout(startRealtime.t);startRealtime.t=setTimeout(()=>{if($('#editor').hidden&&$('#modal').hidden)render()},400)}).subscribe()}
/* daily text-only backup (photos excluded), encrypted like every other record and kept in the Lyra cloud.
   Kept: one per day for the last 14 days, then one per week for 8 more weeks. */
function keepBackups(list){const now=Date.now(),D=864e5,seen=new Set();let weeks=0;
  return list.filter(b=>{const age=now-b.at;if(age<14*D)return true;const w=Math.floor(b.at/(7*D));if(seen.has(w)||weeks>=8)return false;seen.add(w);weeks++;return true})}
let _bkBusy=false;
async function autoBackup(){if(S.mode==='local'||S.mode==='memory'||_bkBusy||!S.account||!S.entries.length)return;_bkBusy=true;
  try{let idx=null;try{idx=await Store.get('meta','backups')}catch(e){return}idx=idx||{id:'backups',list:[]};
    const id='jb-'+dayKey(new Date());if(idx.list.some(x=>x.id===id))return;
    const strip=e=>{const c={...e,photos:[],files:[]};delete c.thumbs;return c};
    try{await Store.put('journalBackup',{id,at:Date.now(),notebooks:S.notebooks,entries:S.entries.map(strip)})}catch(e){return}
    const all=[{id,at:Date.now(),n:S.entries.length},...idx.list.filter(x=>x.id!==id)].sort((a,b)=>b.at-a.at);const kept=keepBackups(all);
    for(const o of all)if(!kept.includes(o))Store.del('journalBackup',o.id).catch(()=>{});
    idx.list=kept;await Store.put('meta',idx).catch(()=>{})}
  finally{_bkBusy=false}}
/* the app can stay open past midnight: check again every hour and when it comes back to the front */
setInterval(()=>{if(!document.hidden)autoBackup()},36e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(autoBackup,3000)});
/* older versions kept when two devices edited the same diary */
async function conflictsModal(){let rows=[];try{rows=await Store.raw.all('conflicts')}catch(e){}
  const items=[];for(const r of rows){const o=await Store.dec(r);if(o)items.push({rid:r.id,o})}items.sort((a,b)=>(+b.rid.split('~')[1]||0)-(+a.rid.split('~')[1]||0));
  modal(`<h3>冲突的版本</h3><p class="muted">同一篇日记在两台设备上都改过时，较新的那一版留在日记里，较旧的这一版存在这里，没有丢。</p>${items.length?items.map(({rid,o})=>`<div style="padding:10px 0;border-top:1px solid var(--line)"><div style="font-size:13px;color:var(--mut)">${esc(o.date.slice(0,10))} · 改于 ${new Date(+rid.split('~')[1]||0).toLocaleString('zh-CN',{hour12:false})}</div><div style="font-weight:600;margin:2px 0">${esc(o.title||'无标题')}</div><div class="muted" style="margin-bottom:8px">${esc((o.body||'').replace(/\s+/g,' ').slice(0,60))}</div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" data-cr="${esc(rid)}">另存为一篇新日记</button><button class="btn line" data-cd="${esc(rid)}">删除</button></div></div>`).join(''):'<p class="muted">现在没有冲突的版本。</p>'}<div class="row"><button class="btn line" data-a="no">关闭</button></div>`);
  $('#modalBox').onclick=async e=>{if(e.target.closest('[data-a=no]')){$('#modalBox').onclick=null;return closeModal()}
    const b=e.target.closest('[data-cr],[data-cd]');if(!b)return;const rid=b.dataset.cr||b.dataset.cd,it=items.find(x=>x.rid===rid);if(!it)return;
    $('#modalBox').onclick=null;
    if(b.dataset.cr){const n=fixEntry({...it.o,id:uid(),title:(it.o.title||'')+'（冲突的版本）',updated:Date.now()});S.entries.push(n);await Store.put('entries',n);await Store.del('conflicts',rid);closeModal();render();toast('已另存为一篇新日记')}
    else{if(!(await ask('删除这个版本？','删除后就找不回来了。','删除',true)))return conflictsModal();await Store.del('conflicts',rid);conflictsModal()}}}
/* once per device: look through the conflict copies and the daily backups for versions that hold more text than the diary does now */
async function findLost(){const K='lyra-findlost2';try{if(S.mode!=='supa'||localStorage.getItem(K)||!S.account)return}catch(e){return}
  try{if(!(await SBRAW.signedIn()))return;if(pendingCount('entries')){setTimeout(findLost,15000);return}const best=new Map();
    const look=(o,from)=>{if(!o||!o.id||typeof o.body!=='string')return;const c=S.entries.find(x=>x.id===o.id);if(!c&&from!=='c')return;const a=(c?c.body:'').trim(),b=o.body.trim();if(b.length<a.length+8||b.length<a.length*1.4)return;const p=best.get(o.id);if(!p||p.body.trim().length<b.length)best.set(o.id,o)};
    const rows=await Store.raw.all('conflicts');if(!SBRAW.fresh)return;for(const r of rows){const o=await Store.dec(r);if(o)look(o,'c')}
    const idx=await Store.get('meta','backups');for(const b of (idx?idx.list:[]).slice(0,4)){const s=await Store.get('journalBackup',b.id);if(s)for(const o of s.entries)look(o,'b')}
    if(!best.size){localStorage.setItem(K,'1');return}
    if(!$('#editor').hidden||!$('#modal').hidden){setTimeout(findLost,60000);return}
    localStorage.setItem(K,'1');const L=[...best.values()].sort((a,b)=>a.date<b.date?1:-1);
    modal(`<h3>找到更完整的版本</h3>${L.map(o=>`<div style="padding:10px 0;border-top:1px solid var(--line)"><b>${esc(o.title||'无标题')}</b> <span class="muted">${esc(o.date.slice(0,10))}</span><div class="muted" style="margin:4px 0 8px">${esc(o.body.replace(/\s+/g,' ').slice(0,80))}</div><button class="btn pri" data-fl="${esc(o.id)}">恢复正文</button></div>`).join('')}<div class="row"><button class="btn line" data-a="no">关闭</button></div>`);
    $('#modalBox').onclick=async e=>{if(e.target.closest('[data-a=no]')){$('#modalBox').onclick=null;closeModal();return render()}
      const b=e.target.closest('[data-fl]');if(!b||b.disabled)return;const o=best.get(b.dataset.fl),i=S.entries.findIndex(x=>x.id===o.id),c=i>=0?S.entries[i]:null;
      const n=c?{...c,body:o.body,title:(c.title||'').length>=(o.title||'').length?c.title:o.title,updated:Date.now()}:fixEntry({...o,updated:Date.now()});if(i>=0)S.entries[i]=n;else S.entries.push(n);await Store.put('entries',structuredClone(n));b.disabled=true;b.textContent='已恢复'}
  }catch(e){}}
async function restoreJournal(){let idx=null;try{idx=await Store.get('meta','backups')}catch(e){}const list=idx?idx.list:[];
  modal(`<h3>自动备份</h3><p class="muted">每天打开日记时自动加密备份一份文字（不含照片），存在 Lyra 云端：最近 14 天每天一份，再往前每周一份，保留 8 周。</p>${list.length?list.map(b=>`<div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span>${new Date(b.at).toLocaleString('zh-CN',{hour12:false})} · ${b.n} 篇</span><span style="display:flex;gap:6px"><button class="btn line" data-rb="${esc(b.id)}">补回缺的</button><button class="btn line" data-rr="${esc(b.id)}">恢复成那时的文字</button></span></div>`).join(''):'<p class="muted">还没有备份。</p>'}<div class="row"><button class="btn pri" data-a="no">关闭</button></div>`);
  $('#modalBox').onclick=async e=>{if(e.target.closest('[data-a=no]')){$('#modalBox').onclick=null;return closeModal()}
    const b=e.target.closest('[data-rb],[data-rr]');if(!b)return;const full=!!b.dataset.rr,bid=b.dataset.rb||b.dataset.rr;
    $('#modalBox').onclick=null;
    const snap=await Store.get('journalBackup',bid);if(!snap){closeModal();return toast('这份备份读不出来')}
    if(full&&!(await ask('恢复成那时的文字？','这份备份里有的日记，标题、正文、心情、地点、标签会换回那时的样子；照片保留现在的。之后新写的日记不受影响，缺的日记也会补回来。','恢复',true)))return;
    let n=0,m=0;
    for(const nb of snap.notebooks)if(!S.notebooks.some(x=>x.id===nb.id)){S.notebooks.push(nb);await Store.put('notebooks',nb)}
    for(const en of snap.entries){const i=S.entries.findIndex(x=>x.id===en.id);
      if(i<0){const x=fixEntry({...en});S.entries.push(x);await Store.put('entries',x);n++}
      else if(full){const cur=S.entries[i];const x=fixEntry({...cur,...en,photos:cur.photos,files:cur.files,thumbs:cur.thumbs,updated:Date.now()});const sig=o=>JSON.stringify(['title','body','mood','tags','place','date','nb','fav','also'].map(k=>o[k]));if(sig(x)!==sig(cur)){S.entries[i]=x;await Store.put('entries',x);m++}}}
    closeModal();render();toast(n||m?[n?`加回了 ${n} 篇`:'',m?`换回了 ${m} 篇`:''].filter(Boolean).join('，'):'没有需要恢复的')}}
/* data saved by the first version (no accounts, not encrypted) moves into the first new account */
async function migrateLegacy(){const L=Sys.legacy;if(!L)return 0;
  try{const [nbs,ens,meta]=await Promise.all([L.all('notebooks'),L.all('entries'),L.all('meta')]);if(!ens.length&&!nbs.length)return 0;
    for(const nb of nbs){await Store.put('notebooks',nb);S.notebooks.push(nb)}
    for(const e of ens){for(const p of e.photos||[]){const ph=await L.get('photos',p);if(ph){await Store.put('photos',ph);await L.del('photos',p)}}await Store.put('entries',e);S.entries.push(fixEntry(e));await L.del('entries',e.id)}
    for(const nb of nbs)await L.del('notebooks',nb.id);for(const m of meta)await L.del('meta',m.id);
    S.notebooks.sort((a,b)=>(a.order??0)-(b.order??0));return ens.length}catch(e){return 0}}
function logout(){Device.clear();if(RT){try{sb.removeChannel(RT)}catch(e){}RT=null}if(sb)sb.auth.signOut().catch(()=>{});persist();stopMic();Store=makeMem();S.account=null;S.entries=[];S.notebooks=[];S.photos=new Map();$('#editor').hidden=true;closeModal();showAuth()}
async function changePassword(){
  modal(`<h3>修改密码</h3><div class="field"><label for="cp0">当前密码</label><input type="password" id="cp0" autocomplete="current-password"></div><div class="field"><label for="cp1">新密码（至少 6 位）</label><input type="password" id="cp1" autocomplete="new-password"></div><div class="field"><label for="cp2">再输入一次</label><input type="password" id="cp2" autocomplete="new-password"></div><p class="muted" id="cpMsg"></p><div class="row"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">保存</button></div>`);
  $('#modalBox').onclick=async e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='no'){$('#modalBox').onclick=null;return closeModal()}
    const m=$('#cpMsg'),acc=S.account,p0=$('#cp0').value,p1=$('#cp1').value;
    if(p1.length<6)return m.textContent='新密码至少 6 位';if(p1!==$('#cp2').value)return m.textContent='两次不一样';
    m.innerHTML='<span class="spin"></span> 正在处理…';
    let raw;try{raw=await open_(await deriveKek(p0,ub64(acc.salt),acc.iter||ITER),acc.wk)}catch(err){return m.textContent='当前密码不对'}
    const salt=crypto.getRandomValues(new Uint8Array(16));const na={...acc,salt:b64(salt),iter:ITER,wk:await seal(await deriveKek(p1,salt,ITER),raw)};
    try{if(S.mode==='supa'){const r=await sb.auth.updateUser({password:p1});if(r.error)throw r.error}await Sys.accounts.put('accounts',na);S.account=na;$('#modalBox').onclick=null;closeModal();toast('密码已修改')}catch(err){m.textContent='保存失败，请再试'}}}
async function deleteAccount(){
  if(!(await ask(`删除账号「${S.account.name}」？`,`这会永久删除这个账号和里面全部 ${S.entries.length} 篇日记、照片。建议先导出备份。`,'永久删除',true)))return;
  toast('正在删除…',20000);
  try{for(const k of KINDS){if(Store.raw.clear){await Store.raw.clear(k);continue}const rows=await Store.raw.all(k);for(const r of rows)await Store.raw.del(k,r.id)}await Sys.accounts.del('accounts',S.account.id);toast('账号已删除')}catch(e){toast('删除没有完成，请再试')}
  logout()}
function fixEntry(e){return Object.assign({title:'',body:'',mood:null,tags:[],place:'',photos:[],files:[],thumbs:{},fav:false},e,{also:Array.isArray(e.also)?[...e.also]:[],tags:[...(e.tags||[])],photos:[...(e.photos||[])],files:(Array.isArray(e.files)?e.files:[]).map(f=>({...f})),thumbs:{...(e.thumbs||{})}})}

/* a search result on the home page links straight to one entry */
function openHash(){const m=/^#e=(.+)$/.exec(location.hash);if(!m)return;try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}const e=S.entries.find(x=>x.id===decodeURIComponent(m[1]));if(e)openEditor(e);else toast('没找到这篇日记')}
