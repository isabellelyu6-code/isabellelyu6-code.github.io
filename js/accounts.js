/* ---------- accounts ---------- */
let authMode='login';
async function listAccounts(){try{return await Sys.accounts.all('accounts')}catch(e){return[]}}
async function showAuth(){
  $('#app').hidden=true;$('#auth').hidden=false;
  const supa=S.mode==='supa';$('label[for=auName]').textContent='用户名';$('#auName').type='text';$('#auName').autocomplete='username';$('#auName').maxLength=30;
  $('#auWhere').textContent={supa:'云端账号：任何浏览器、任何设备都能登录；终端和日记是同一个账号。内容在你的设备上加密后才上传。',cloud:'账号和加密后的内容保存在你 Claude 账户里这个页面的私人数据库中，换设备也能登录。',local:'账号和加密后的内容保存在这个浏览器里，只能在这台设备上登录。',memory:'这个浏览器不能保存数据。'}[S.mode];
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

/* ---------- hub data: encrypted per account ---------- */
const HK={sites:'hubSites',plans:'hubPlans',work:'hubWork',meta:'hubMeta'};
const DB={
  all:k=>Store.all(HK[k]),
  cached:k=>Store.cachedAll?Store.cachedAll(HK[k]):null,
  put(k,o){const c=JSON.parse(JSON.stringify(o));if(k==='meta'&&c.id==='grades')gradesHist(c);return track(()=>Store.put(HK[k],c)).catch(()=>{})},
  del(k,id){return track(()=>Store.del(HK[k],id)).catch(()=>{})}
};
const S={mode:'memory',account:null,key:null,tt:[],trip:null,sites:[],plans:[],work:[],meta:[],editing:false,wf:'todo',wc:'all',showDone:false,ready:false};
let _nl=0;function needLogin(){if(Date.now()-_nl<6e5||!S.account)return;_nl=Date.now();toast('登录过期了，重新登录才能同步',{label:'去登录',fn:()=>showAuth()})}
async function boot(){
  let db=null,user=null;
  if(window.claude&&typeof window.claude.use==='function'){const u=n=>window.claude.use(n).catch(()=>null);[db,user]=await Promise.all([u('db'),u('user')])}
  let id=null;if(db&&user){try{id=await user.id()}catch(e){}}
  let cloudFail=false;
  if(!(db&&id)&&SUPABASE_URL&&SUPABASE_ANON_KEY){try{await loadSupabase();sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,SB_OPTS)}catch(e){sb=null;cloudFail=true}}
  if(sb){S.mode='supa';const raw=SBRAW=makeSupa(sb);addEventListener('lyra-needlogin',needLogin);addEventListener('lyra-pending',()=>renderSync());addEventListener('lyra-synced',()=>renderSync());
    Sys.accounts={async all(){try{const r=await raw.get('sys','account');return r?[JSON.parse(r.ct)]:[]}catch(e){return[]}},put:(k,a)=>raw.put('sys',{id:'account',iv:'',ct:JSON.stringify(a)}),del:()=>raw.del('sys','account')};
    Sys.mkData=()=>Promise.resolve(raw)}
  else if(db&&id){S.mode='cloud';const root='data/users/'+id;INBOX=db.doc(root+'/hub').collection('inbox');Sys.accounts=makeRemote(db.doc(root+'/system'));Sys.mkData=acc=>makeRemote(db.doc(root+'/acc-'+acc.id)).open()}
  else if(cloudFail){cloudDown();return}
  else{try{Sys.accounts=await makeLocal('ego-accounts',['accounts']).open();S.mode='local';Sys.mkData=acc=>makeLocal('ego-hub-'+acc.id,Object.values(HK)).open()}
    catch(e){S.mode='memory';Sys.accounts=makeMem();const mems={};Sys.mkData=acc=>Promise.resolve(mems[acc.id]||(mems[acc.id]=makeMem()))}}
  if(!(await autoLogin()))showAuth();
}
async function enterAccount(acc,key,isNew,quiet){
  S.account=acc;S.key=key;Store=makeEncrypted(await Sys.mkData(acc),key);
  Object.assign(S,{tt:[],trip:null,sites:[],plans:[],work:[],meta:[],ready:false});
  $('#auth').hidden=true;$('#app').hidden=false;
  if(!quiet)$('#sites').innerHTML='<div class="empty"><span class="spin"></span> 正在打开…</div>';
  /* open instantly from this device's copy, then check the cloud in the background */
  let fromCache=false;try{const c=await Promise.all(['sites','plans','work','meta'].map(k=>DB.cached(k)));if(c.every(Array.isArray)&&c[3].length){[S.sites,S.plans,S.work,S.meta]=c;fromCache=true}}catch(e){}
  if(!fromCache)try{const r=await Promise.all(['sites','plans','work','meta'].map(k=>DB.all(k)));[S.sites,S.plans,S.work,S.meta]=r}
  catch(e){$('#sites').innerHTML='<div class="empty">内容暂时没加载出来（数据还在）。 <button class="btn line" data-act="retry">再试一次</button></div>';return}
  S.sites.forEach(x=>{if(MAPC[x.color])x.color=MAPC[x.color];if(!ICONS[x.icon])x.icon=iconKey(x)});
  if(!fromCache){await migrate();S.migrated=true;S.fresh=true}
  deriveMeta();applySettings();S.ready=true;SY.last=Date.now();renderAll();renderSync();loadInbox();startRealtime();reveal();if(fromCache)setTimeout(()=>refreshFromCloud(acc),300);setTimeout(whatsNew,1500);setTimeout(autoBackup,4000);
  if(!quiet&&OFFLINE)toast('离线模式：显示的是这台设备上次同步的内容');
}
/* one-off seeding and data fixes: only ever run on data fresh from the cloud, never on this device's old copy
   (running them on an old copy once wrote that old copy back over newer grades) */
async function migrate(){
  if(!S.meta.find(x=>x.id==='seed')){
    let o=0;for(const x of SEED_SITES){const it={id:uid(),order:o++,...x};S.sites.push(it);await DB.put('sites',it)}
    for(const r of SEED_WORK){const it={id:uid(),status:S0,weight:'',note:'',time:'',...r};S.work.push(it);await DB.put('work',it)}
    const m={id:'seed',v:1,at:Date.now()};S.meta.push(m);await DB.put('meta',m);
  }
  if(SEED_WORK.length&&!S.meta.find(x=>x.id==='ddl'+SEED_WORK_V)){
    const doneKey=new Set(S.work.filter(isFin).map(w=>(w.date||'')+'|'+cKey(w.course)+'|'+(w.time||'')));
    for(const w of S.work)await DB.del('work',w.id);S.work=[];
    for(const r of SEED_WORK){const it={id:uid(),status:S0,weight:'',note:'',time:'',...r};if(it.status!==S2&&doneKey.has((it.date||'')+'|'+cKey(it.course)+'|'+(it.time||'')))it.status=S2;S.work.push(it);await DB.put('work',it)}
    const m={id:'ddl'+SEED_WORK_V,at:Date.now()};S.meta.push(m);await DB.put('meta',m)}
  for(const x of [...S.sites])if(SEED_DROP.some(u=>(x.url||'').includes(u))){S.sites=S.sites.filter(y=>y!==x);await DB.del('sites',x.id)}
  if(!S.sites.some(x=>/outlook\.(office|cloud\.microsoft)/.test(x.url||''))){const it={id:uid(),order:-2,name:'UCL 邮件',url:'https://outlook.office.com/mail/',desc:'',color:'#e9b0c2',icon:'mail'};S.sites.push(it);await DB.put('sites',it)}
  if(!S.sites.some(x=>/timetable\.ucl\.ac\.uk/.test(x.url||''))){const it={id:uid(),order:-1,name:'UCL 课表',url:'https://timetable.ucl.ac.uk/tt/homePage.do',desc:'官方个人课表',color:'#8fb8f0',icon:'calendar'};S.sites.push(it);await DB.put('sites',it)}
  if(!S.meta.find(x=>x.id==='skysite')){if(!S.sites.some(x=>/github\.io\/sky\b/.test(x.url||''))){const it={id:uid(),order:S.sites.length,name:'抬头看星',url:'https://isabellelyu6-code.github.io/sky/',desc:'',color:'#86d9c3',icon:'star'};S.sites.push(it);await DB.put('sites',it)}const m={id:'skysite',v:1,at:Date.now()};S.meta.push(m);await DB.put('meta',m)}
  if(SEED_TT.length&&(S.meta.find(x=>x.id==='timetable')||{}).v!==SEED_TT_V){S.meta=S.meta.filter(x=>x.id!=='timetable');const m={id:'timetable',v:SEED_TT_V,items:SEED_TT};S.meta.push(m);await DB.put('meta',m)}
  if(!S.meta.find(x=>x.id==='trip')&&SEED_TRIP){const m={id:'trip',...SEED_TRIP};S.meta.push(m);await DB.put('meta',m)}
  if(SEED_GRADES&&!S.meta.find(x=>x.id==='grades')){const m={id:'grades',...structuredClone(SEED_GRADES)};S.meta.push(m);await DB.put('meta',m)}
  if(S.mode==='supa')for(const x of S.sites)if(/BKgxjQtWc5MejurTYd2K9x|github\.io\/Journal\/journal/.test(x.url||'')){x.url=JOURNAL_URL;if(x.name==='Ego 日记')x.name='Lyra 日记';await DB.put('sites',x)}
  { /* one-off fixes to data saved earlier */
    const tr=S.meta.find(x=>x.id==='trip');if(tr&&/^https:\/\/claude\.ai\/artifact\//.test(tr.url||'')&&/北欧/.test(tr.name||'')){tr.url='https://isabellelyu6-code.github.io/christmas-nordic/';await DB.put('meta',tr)}
    for(const x of S.sites)if(/^https:\/\/claude\.ai\/artifact\//.test(x.url||'')&&/北欧/.test(x.name||'')){x.url='https://isabellelyu6-code.github.io/christmas-nordic/';await DB.put('sites',x)}
    const g=S.meta.find(x=>x.id==='grades'),c5=g&&g.mods.find(m=>m.code==='CHEM0005'),li=c5?c5.parts.findIndex(p=>p.n==='Lab'&&+p.w===20):-1;
    if(li>=0){c5.parts.splice(li,1,{n:'Lab · Worksheet D',w:5.5,s:''},{n:'Lab · Worksheet F',w:5.5,s:''},{n:'Lab · Practical E test',w:1,s:''},{n:'Lab · Moodle test',w:8,s:''});await DB.put('meta',g)} }
}
async function refreshFromCloud(acc){try{const r=await Promise.all(['sites','plans','work','meta'].map(k=>DB.all(k)));if(S.account!==acc||OFFLINE)return;
    const sig=a=>JSON.stringify(a.map(o=>JSON.stringify(o)).sort());let ch=false;
    ['sites','plans','work','meta'].forEach((k,i)=>{if(sig(S[k])!==sig(r[i])){S[k]=r[i];ch=true}});
    S.sites.forEach(x=>{if(MAPC[x.color])x.color=MAPC[x.color];if(!ICONS[x.icon])x.icon=iconKey(x)});
    if(!S.migrated){S.migrated=true;await migrate()}S.fresh=true;
    if(ch){deriveMeta();applySettings();renderAll()}}catch(e){}}
/* DDL months fold open/closed; the choice is remembered on this device */
function wFold(){try{return JSON.parse(localStorage.getItem('lyra-wfold')||'{}')}catch(e){return {}}}
function toggleFold(g,open){const f=wFold();f[g]=open;try{localStorage.setItem('lyra-wfold',JSON.stringify(f))}catch(e){}renderWork()}
function deriveMeta(){const tt=S.meta.find(x=>x.id==='timetable'),tr=S.meta.find(x=>x.id==='trip'),st=S.meta.find(x=>x.id==='settings');
  S.tt=Array.isArray(tt&&tt.items)?tt.items:[];S.trip=tr&&tr.start&&tr.end?{name:tr.name||'',start:tr.start,end:tr.end,plan:Array.isArray(tr.plan)?tr.plan:[],url:tr.url||''}:null;
  SET={...structuredClone(DEF_SET),...(st||{}),loc:{...DEF_SET.loc,...((st&&st.loc)||{})}};if(!Array.isArray(SET.order))SET.order=LOWER.slice();if(!Array.isArray(SET.hidden))SET.hidden=[]}
function logout(){Device.clear();if(RT){try{sb.removeChannel(RT)}catch(e){}RT=null}if(sb)sb.auth.signOut().catch(()=>{});Store=makeMem();Object.assign(S,{account:null,key:null,tt:[],trip:null,sites:[],plans:[],work:[],meta:[],ready:false});closeModal();showAuth()}
async function saveFileOut(name,txt){
  try{const d=window.claude&&typeof window.claude.use==='function'?await window.claude.use('downloads').catch(()=>null):null;if(d){await d.save({filename:name,data:new Blob([txt],{type:'application/json'})});return toast('已导出')}}catch(err){if(err&&err.code)return}
  try{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));l.download=name;document.body.appendChild(l);l.click();l.remove();toast('已导出')}catch(err){toast('导出失败')}}
function acctModal(){
  modal(`<h3>${esc(S.account?.name||'')}</h3><p style="color:var(--mut);font-size:14px;margin:0 0 12px">${S.mode==='supa'?'云端账号（和 Lyra 日记共用），内容加密':S.mode==='cloud'?'保存在你的 Claude 账户里，内容加密':'保存在这个浏览器里，内容加密'}</p>
  <div style="display:grid;gap:8px"><button class="btn line" data-a="backups">自动备份（每周）</button><button class="btn line" data-a="export">导出备份（JSON）</button><button class="btn line" data-a="import">导入备份</button><button class="btn line" data-a="pw">修改密码</button><button class="btn danger" data-a="out">退出登录</button></div>
  <div class="field" style="margin-top:12px"><label for="alSel">自动锁定</label>${AutoLock.html()}<p style="color:var(--mut);font-size:13px;margin:6px 0 0">离开超过这个时间，回来要重新输密码。只对这台设备有效，和日记共用。</p></div>
  <input type="file" id="impF" accept=".json,application/json" hidden><div class="row"><button class="btn line" data-a="no">关闭</button></div>`);
  $('#box').onclick=async e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
    if(a==='no')return closeModal();if(a==='out')return logout();if(a==='backups')return backupsModal();
    if(a==='export')return saveFileOut('lyra-hub-backup.json',JSON.stringify({app:'lyra-hub',v:1,at:new Date().toISOString(),sites:S.sites,plans:S.plans,work:S.work,timetable:S.tt,trip:S.meta.find(x=>x.id==='trip')||null,grades:gradesDoc()}));
    if(a==='import'){const f=$('#impF');f.onchange=async()=>{const file=f.files[0];if(!file)return;try{const o=JSON.parse(await file.text());let n=0;
        for(const k of ['sites','plans','work'])for(const it of (Array.isArray(o[k])?o[k]:[]))if(it&&typeof it.id==='string'){const i=S[k].findIndex(x=>x.id===it.id);if(i<0)S[k].push(it);else S[k][i]=it;await DB.put(k,it);n++}
        if(Array.isArray(o.timetable)&&o.timetable.length){const m={id:'timetable',items:o.timetable.filter(x=>x&&typeof x.s==='string'&&typeof x.course==='string')};S.meta=S.meta.filter(x=>x.id!=='timetable').concat(m);await DB.put('meta',m);S.tt=m.items;n+=m.items.length}
        if(o.trip&&typeof o.trip.start==='string'&&typeof o.trip.end==='string'){const m={id:'trip',name:String(o.trip.name||''),url:safeUrl(o.trip.url),start:o.trip.start,end:o.trip.end,plan:Array.isArray(o.trip.plan)?o.trip.plan.map(x=>[String(x[0]),String(x[1])]):[]};S.meta=S.meta.filter(x=>x.id!=='trip').concat(m);await DB.put('meta',m);S.trip=m;n++}
        if(o.grades&&Array.isArray(o.grades.mods)){const m={id:'grades',target:+o.grades.target||70,mods:o.grades.mods.filter(x=>x&&typeof x.code==='string'&&Array.isArray(x.parts)).map(x=>({code:x.code.slice(0,20),parts:x.parts.map(p=>({n:String(p.n||'').slice(0,40),w:+p.w||0,s:p.s===''||p.s==null?'':+p.s}))}))};S.meta=S.meta.filter(x=>x.id!=='grades').concat(m);await DB.put('meta',m);n+=m.mods.length}
        closeModal();renderAll();toast(`导入了 ${n} 项`)}catch(err){toast('这个文件读不出来')}};f.click();return}
    if(a==='pw'){modal(`<h3>修改密码</h3><div class="field"><label for="cp0">当前密码</label><input type="password" id="cp0" autocomplete="current-password"></div><div class="field"><label for="cp1">新密码（至少 6 位）</label><input type="password" id="cp1" autocomplete="new-password"></div><div class="field"><label for="cp2">再输入一次</label><input type="password" id="cp2" autocomplete="new-password"></div><p id="cpMsg" style="color:var(--mut);font-size:14px"></p><div class="row"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">保存</button></div>`);
      $('#box').onclick=async e2=>{const b=e2.target.closest('[data-a]')?.dataset.a;if(!b)return;if(b==='no')return closeModal();
        const m=$('#cpMsg'),acc=S.account,p1=$('#cp1').value;if(p1.length<6)return m.textContent='新密码至少 6 位';if(p1!==$('#cp2').value)return m.textContent='两次不一样';
        m.textContent='正在处理…';let raw;try{raw=await open_(await deriveKek($('#cp0').value,ub64(acc.salt),acc.iter||ITER),acc.wk)}catch(err){return m.textContent='当前密码不对'}
        const salt=crypto.getRandomValues(new Uint8Array(16));const na={...acc,salt:b64(salt),iter:ITER,wk:await seal(await deriveKek(p1,salt,ITER),raw)};
        try{if(S.mode==='supa'){const r=await sb.auth.updateUser({password:p1});if(r.error)throw r.error}await Sys.accounts.put('accounts',na);S.account=na;closeModal();toast('密码已修改')}catch(err){m.textContent='保存失败，请再试'}}}
  };
}
