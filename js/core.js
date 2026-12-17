const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,'0');
const dk=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const WD=['日','一','二','三','四','五','六'];
const safeUrl=u=>/^https:\/\/[^\s"'<>]+$/i.test(u||'')?u:'';
/* desktop / phone apps are opened through their own link schemes (the browser asks once before opening) */
const APP_SCHEMES=['ms-word','ms-excel','ms-powerpoint','ms-outlook','onenote','msteams','ms-settings','calculator','ms-clock','ms-photos','ms-screenclip','spotify','discord','notion','obsidian','vscode','steam','zoommtg','weixin','mailto','tel','slack','figma','todoist','things','goodnotes','notability','x-apple-reminderkit','music','facetime','shortcuts'];
const appUrl=u=>{const m=/^([a-z][a-z0-9+.-]*):[^\s"'<>]*$/i.exec(u||'');return m&&APP_SCHEMES.includes(m[1].toLowerCase())?u:''};
const siteUrl=u=>safeUrl(u)||appUrl(u);
const APPS=[['Word','ms-word:','doc','#8fb8f0'],['Excel','ms-excel:','table','#86d9c3'],['PowerPoint','ms-powerpoint:','app','#e9b0c2'],['OneNote','onenote:','book','#b9a4f0'],['Teams','msteams:','app','#b9a4f0'],['Outlook','ms-outlook:','mail','#8fb8f0'],['VS Code','vscode:','code','#8fb8f0'],['Notion','notion:','doc','#a9b8cc'],['Obsidian','obsidian:','book','#b9a4f0'],['Spotify','spotify:','music','#86d9c3'],['Discord','discord:','game','#b9a4f0'],['微信','weixin:','app','#86d9c3'],['Steam','steam:','game','#a9b8cc'],['Zoom','zoommtg:','camera','#8fb8f0'],['计算器','calculator:','app','#e8c98e'],['系统设置','ms-settings:','app','#a9b8cc']];
function toast(t,act){const e=$('#toast');e.className='toast';e.textContent='';const m=document.createElement('span');m.className='tm';m.textContent=t;e.appendChild(m);const ms=act?5000:2600;if(act){const b=document.createElement('button');b.className='tact';b.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>'+esc(act.label);b.onclick=()=>{e.hidden=true;act.fn()};e.appendChild(b);e.style.setProperty('--d',ms+'ms');void e.offsetWidth;e.classList.add('act')}e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,ms)}
const COLORS=['#86d9c3','#8fb8f0','#e8c98e','#e9b0c2','#b9a4f0','#7fd0e6','#d9d28e','#a9b8cc'];
const MAPC={"#3ddc97": "#86d9c3", "#5aa9ff": "#8fb8f0", "#ffb454": "#e8c98e", "#ff7a8a": "#e9b0c2", "#b18cff": "#b9a4f0", "#4fd1e8": "#7fd0e6", "#e6d36b": "#d9d28e", "#9fb3c8": "#a9b8cc", "#0f4c55": "#86d9c3", "#e8553a": "#e9b0c2", "#3b6fd8": "#8fb8f0", "#d19a12": "#e8c98e", "#6f8a2e": "#d9d28e", "#b04878": "#b9a4f0", "#5d6370": "#a9b8cc", "#8a5a2b": "#7fd0e6"};
const COURSE={BIOC0001:'#e9b0c2',CHEM0005:'#8fb8f0',CHEM0006:'#86d9c3',MATH0040:'#e8c98e',MATH0041:'#e8c98e',CHEM0008:'#b9a4f0',CHEM0009:'#7fd0e6',CHEM0013:'#d9d28e'};
const cColor=c=>{const k=(String(c).match(/[A-Z]{4}\d{4}/)||[''])[0];return COURSE[k]||'#a9b8cc'};
const cKey=c=>(String(c).match(/[A-Z]{4}\d{4}/)||[String(c)||'其他'])[0];

/* ---------- timetable (from the 课表 tab) ---------- */
const W=(wd,s,e,course,type,room,from,to,except=[])=>({wd,s,e,course,type,room,from,to,except});
const ONE=(date,s,e,course,type,room)=>({date,s,e,course,type,room});
const SEED_TT_V=2;
const SEED_TT=[];
function classesOn(d){const k=dk(d);return (S.tt||[]).filter(c=>c.date?c.date===k:(c.wd===d.getDay()&&k>=c.from&&k<=c.to&&!c.except.includes(k))).sort((a,b)=>a.s.localeCompare(b.s))}

/* ---------- Nordic trip ---------- */
const SEED_TRIP=null;

/* ---------- starter data ---------- */
const SEED_SITES=[
 {name:'Lyra 日记',url:'https://isabellelyu6-code.github.io/journal/',desc:'',color:'#86d9c3',icon:'book'},
 {name:'奶蛋桌宠',url:'https://github.com/isabellelyu6-code/naidan-updates',desc:'GitHub · naidan-updates',color:'#d9d28e',icon:'蛋'},
 {name:'UCL Moodle',url:'https://moodle.ucl.ac.uk/',desc:'课程与作业提交',color:'#a9b8cc',icon:'M'}
];
const S0='未完成',S1='已提交',S2='已完成',S3='待公布';
const SEED_WORK=[];
const SEED_WORK_V=4;
const SEED_DROP=[];

/* ---------- cloud config (Supabase) — fill in to sync accounts across browsers and devices; see README ---------- */
const JOURNAL_URL='https://isabellelyu6-code.github.io/journal/';
const SEED_GRADES=null;
const SUPABASE_URL='https://naedsprhisphrqmduaap.supabase.co';      // e.g. https://abcd1234.supabase.co
const SUPABASE_ANON_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5hZWRzcHJoaXNwaHJxbWR1YWFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1MzgwMTYsImV4cCI6MjExMTExNDAxNn0.BrNZN9tHjJNo58ppGJoTaxKv_sqzEzA2wu4sxJ6iJ5o';
const OWNER='Lyra';        // only this username may log in or be created
const OWNER_EMAIL='';      // unused: cloud accounts use a username
const ACCOUNT_DOMAIN='isabellelyu6-code.github.io'; // a username like Lyra becomes lyra@<this> for Supabase
const REGISTRATION_CLOSED=true; // set true once the owner's cloud account exists
const toEmail=n=>n.includes('@')?n:n.toLowerCase().replace(/[^a-z0-9._-]/g,'')+'@'+ACCOUNT_DOMAIN; // the project's "anon public" key (safe to publish; rows are protected by RLS)
function loadScript(src){return new Promise((res,rej)=>{if(document.querySelector(`script[src="${src}"]`))return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('无法加载 '+src));document.head.appendChild(s)})}
/* the cloud library is kept in this site (vendor/) so it loads wherever the site loads; the CDN is only a fallback (e.g. inside Claude) */
/* the default cross-tab lock can stay held by a page that was just left (iPhone home-screen app), and the next page then waits on it forever: run without it */
const SB_OPTS={auth:{lock:async(n,t,fn)=>await fn()}};
async function loadSupabase(){if(window.supabase&&window.supabase.createClient)return;try{await loadScript('vendor/supabase.js')}catch(e){await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js')}if(!(window.supabase&&window.supabase.createClient))throw new Error('no supabase')}
/* cloud is set up but could not be reached: say so and offer a retry, instead of offering to create a local account */
function cloudDown(){const f=document.getElementById('authForm');document.getElementById('auth').hidden=false;const a=document.getElementById('app');if(a)a.hidden=true;
  f.innerHTML='<div class="disp" style="font-size:44px;line-height:1.1"><span style="color:var(--acc)">Lyra</span></div><p style="margin:10px 0 6px">现在连不上 Lyra 云端。</p><p style="font-size:14px;opacity:.8;margin:0 0 18px">你的内容都在云端，没有丢。可能是网络慢或者断了，换个网络或者等一会儿再试。</p><button class="btn pri" type="button" id="cdRetry" style="width:100%;justify-content:center">重试</button>';
  document.getElementById('cdRetry').onclick=()=>location.reload()}
/* ---------- storage adapters ---------- */
const KINDS=['notebooks','entries','photos','meta'];
const idbReq=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
function makeLocal(name,kinds){return{
  db:null,
  open(){return idbTimeout(new Promise((res,rej)=>{let r;try{r=indexedDB.open(name,1)}catch(e){return rej(e)}r.onupgradeneeded=()=>kinds.forEach(k=>{if(!r.result.objectStoreNames.contains(k))r.result.createObjectStore(k,{keyPath:'id'})});r.onsuccess=()=>{this.db=r.result;res(this)};r.onerror=()=>rej(r.error)}))},
  st(k,m){return this.db.transaction(k,m).objectStore(k)},
  all(k){return idbReq(this.st(k,'readonly').getAll())},
  get(k,id){return idbReq(this.st(k,'readonly').get(id))},
  put(k,o){return idbReq(this.st(k,'readwrite').put(o))},
  del(k,id){return idbReq(this.st(k,'readwrite').delete(id))}
}}
function makeMem(){return{m:{},b(k){return this.m[k]||(this.m[k]=new Map())},async open(){return this},async all(k){return[...this.b(k).values()]},async get(k,id){return this.b(k).get(id)},async put(k,o){this.b(k).set(o.id,o)},async del(k,id){this.b(k).delete(id)}}}
function makeRemote(base){return{
  base,chain:new Map(),async open(){return this},
  col(k){return this.base.collection(k)},
  async all(k,prog){const out=[];let last=null;const P=50;
    for(let i=0;i<2000;i++){let q=this.col(k);if(last)q=q.where('id','>',last);let snap=null,err=null;
      for(let t=0;t<4&&!snap;t++){try{snap=await q.orderBy('id').limit(P).get()}catch(e){err=e;if(e&&(e.code==='revoked'||e.code==='invalid_argument'))break;await new Promise(r=>setTimeout(r,700*(t+1)))}}
      if(!snap)throw err||new Error('load failed');
      snap.docs.forEach(d=>{if(d.exists)out.push(structuredClone(d.data()))});if(prog)prog(out.length);
      if(snap.size<P)break;last=snap.docs[snap.docs.length-1].id}
    return out},
  async get(k,id){const d=await this.col(k).doc(id).get();return d.exists?structuredClone(d.data()):null},
  q(key,fn){const p=(this.chain.get(key)||Promise.resolve()).catch(()=>{}).then(fn);this.chain.set(key,p);return p},
  put(k,o){const body=JSON.parse(JSON.stringify(o));return this.q(k+'/'+o.id,()=>this.col(k).doc(o.id).set(body))},
  del(k,id){return this.q(k+'/'+id,()=>this.col(k).doc(id).delete())}
}}
/* encrypted rows are cached in this browser so the app still opens offline */
/* iPhone can leave an IndexedDB request pending forever after a page switch: give up after 3 s instead of hanging the whole page */
const idbTimeout=(p,ms=3000)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('indexedDB timeout')),ms))]);
const RowCache={db:null,async open(){if(this.db)return this.db;this.db=await idbTimeout(new Promise((res,rej)=>{const r=indexedDB.open('lyra-cache',1);r.onupgradeneeded=()=>r.result.createObjectStore('kinds');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));return this.db},
  async get(k){try{const d=await this.open();return await new Promise(res=>{const q=d.transaction('kinds').objectStore('kinds').get(k);q.onsuccess=()=>res(q.result??null);q.onerror=()=>res(null)})}catch(e){return null}},
  async set(k,v){try{const d=await this.open();d.transaction('kinds','readwrite').objectStore('kinds').put(v,k)}catch(e){}}};
let OFFLINE=false;
const isNetErr=e=>!navigator.onLine||/fetch|network|load failed|timeout|ECONN/i.test(String((e&&(e.message||e.details))||e));
function makeSupa(sb){const T=()=>sb.from('records');const chk=r=>{if(r.error)throw r.error;return r.data};return{
  async open(){return this},
  async cachedRows(k){try{return await RowCache.get('all:'+k)}catch(e){return null}},
  async all(k){await this.flush().catch(()=>{});try{const out=[];for(let f=0;f<100000;f+=500){const d=chk(await T().select('id,iv,ct').eq('kind',k).order('id').range(f,f+499));out.push(...d);if(d.length<500)break}RowCache.set('all:'+k,out);OFFLINE=false;return out}
    catch(e){const c=await RowCache.get('all:'+k);if(c){OFFLINE=true;return c}throw e}},
  async get(k,id){try{const r=chk(await T().select('id,iv,ct').eq('kind',k).eq('id',id).maybeSingle());RowCache.set('one:'+k+'/'+id,r);return r}
    catch(e){const c=await RowCache.get('one:'+k+'/'+id);if(c!==null){OFFLINE=true;return c}throw e}},
  /* writes made without internet wait in this browser and are sent when the connection comes back */
  async flush(){if(this._fl)return this._fl;this._fl=(async()=>{let q=(await RowCache.get('outbox'))||[];if(!q.length||!navigator.onLine)return;
      while(q.length){const op=q[0];try{let stale=false;if(op.op==='put'){try{const cur=await T().select('updated_at').eq('kind',op.k).eq('id',op.row.id).maybeSingle();if(cur&&cur.data&&cur.data.updated_at&&new Date(cur.data.updated_at)>new Date(op.at))stale=true}catch(e){}}
        if(stale){}else if(op.op==='put')chk(await T().upsert({kind:op.k,id:op.row.id,iv:op.row.iv,ct:op.row.ct,updated_at:op.at},{onConflict:'user_id,kind,id'}));else chk(await T().delete().eq('kind',op.k).eq('id',op.id))}
        catch(e){if(isNetErr(e))break;}q.shift();await RowCache.set('outbox',q)}
      if(!q.length){OFFLINE=false;try{window.dispatchEvent(new Event('lyra-synced'))}catch(e){}}})().finally(()=>{this._fl=null});return this._fl},
  async queue(op){const q=(await RowCache.get('outbox'))||[];const i=q.findIndex(x=>x.k===op.k&&(x.row?x.row.id:x.id)===(op.row?op.row.id:op.id));if(i>=0)q.splice(i,1);q.push(op);await RowCache.set('outbox',q);
    const c=(await RowCache.get('all:'+op.k))||[];const id=op.row?op.row.id:op.id;const j=c.findIndex(x=>x.id===id);if(op.op==='put'){if(j>=0)c[j]=op.row;else c.push(op.row)}else if(j>=0)c.splice(j,1);await RowCache.set('all:'+op.k,c);OFFLINE=true;try{window.dispatchEvent(new Event('lyra-offline-write'))}catch(e){}},
  async put(k,o){const row={id:o.id,iv:o.iv||'',ct:o.ct};try{chk(await T().upsert({kind:k,...row,updated_at:new Date().toISOString()},{onConflict:'user_id,kind,id'}))}catch(e){if(!isNetErr(e))throw e;await this.queue({op:'put',k,row,at:new Date().toISOString()})}},
  async del(k,id){try{chk(await T().delete().eq('kind',k).eq('id',id))}catch(e){if(!isNetErr(e))throw e;await this.queue({op:'del',k,id})}},
  async clear(k){chk(await T().delete().eq('kind',k))}
}}
let sb=null;
/* ---------- encryption (AES-GCM 256, key wrapped by PBKDF2-SHA256 of the password) ---------- */
const TE=new TextEncoder(),TD=new TextDecoder();
const b64=buf=>{const a=new Uint8Array(buf);let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)};
const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const ITER=310000;
async function deriveKek(pw,salt,iter){const base=await crypto.subtle.importKey('raw',TE.encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(key,bytes){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes);return{iv:b64(iv),ct:b64(ct)}}
async function open_(key,o){return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(o.iv)},key,ub64(o.ct)))}
const importDataKey=raw=>crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);
function makeEncrypted(raw,key){return{
  raw,
  async dec(r){try{return JSON.parse(TD.decode(await open_(key,r)))}catch(e){return null}},
  async all(k,prog){const rows=await raw.all(k,prog);const out=(await Promise.all(rows.map(r=>this.dec(r)))).filter(Boolean);if(rows.length&&!out.length)throw new Error('decrypt');return out},
  async get(k,id){const r=await raw.get(k,id);return r?this.dec(r):null},
  async cachedAll(k){if(!raw.cachedRows)return null;const rows=await raw.cachedRows(k);if(!rows)return null;const out=(await Promise.all(rows.map(r=>this.dec(r)))).filter(Boolean);return rows.length&&!out.length?null:out},
  async put(k,o){const e=await seal(key,TE.encode(JSON.stringify(o)));return raw.put(k,{id:o.id,v:1,...e})},
  del(k,id){return raw.del(k,id)}
}}
let Store=makeMem();
const Sys={accounts:null,mkData:null};

/* ---------- remember this device (non-extractable key kept in this browser's IndexedDB) ---------- */
const Device={db:null,
  async open(){if(this.db)return this.db;try{this.db=await makeLocal('ego-device',['keys']).open()}catch(e){this.db=null}return this.db},
  async save(acc,key){const d=await this.open();if(d)try{await d.put('keys',{id:S.mode,accId:acc.id,key})}catch(e){}},
  async load(){const d=await this.open();if(!d)return null;try{return await d.get('keys',S.mode)}catch(e){return null}},
  async clear(){const d=await this.open();if(d)try{await d.del('keys',S.mode)}catch(e){}}};
/* ---------- auto-lock: after N minutes away, the password is needed again (setting kept on this device; Lyra and the journal share it) ---------- */
const AutoLock={
  get min(){try{return +localStorage.getItem('lyra-autolock')||0}catch(e){return 0}},
  set min(v){try{localStorage.setItem('lyra-autolock',String(v))}catch(e){}},
  get locked(){try{return localStorage.getItem('lyra-locked')==='1'}catch(e){return false}},
  set locked(v){try{v?localStorage.setItem('lyra-locked','1'):localStorage.removeItem('lyra-locked')}catch(e){}},
  seen(){try{localStorage.setItem('lyra-seen',String(Date.now()))}catch(e){}},
  stale(){const m=this.min;if(!m)return false;let t=0;try{t=+localStorage.getItem('lyra-seen')||0}catch(e){}return t>0&&Date.now()-t>m*60000},
  html(){const m=this.min;return `<select id="alSel" aria-label="自动锁定">${[[0,'不自动锁定'],[1,'离开 1 分钟后'],[5,'离开 5 分钟后'],[15,'离开 15 分钟后'],[60,'离开 1 小时后']].map(([v,t])=>`<option value="${v}"${v===m?' selected':''}>${t}</option>`).join('')}</select>`}
};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='alSel'){AutoLock.min=+e.target.value;AutoLock.seen();toast(+e.target.value?'已开启自动锁定（这台设备）':'已关闭自动锁定')}});
document.addEventListener('visibilitychange',()=>{if(!S.account)return;if(document.hidden)AutoLock.seen();else if(AutoLock.stale())lockNow();else AutoLock.seen()});
setInterval(()=>{if(S.account&&!document.hidden)AutoLock.seen()},30000);
function lockNow(){AutoLock.locked=true;if(RT){try{sb.removeChannel(RT)}catch(e){}RT=null}Store=makeMem();Object.assign(S,{account:null,key:null,tt:[],trip:null,sites:[],plans:[],work:[],meta:[],ready:false});closeModal();showAuth();$('#auName').value=OWNER;setTimeout(()=>$('#auPw').focus(),80)}
async function autoLogin(){
  if(AutoLock.locked||AutoLock.stale()){AutoLock.locked=true;return false}
  const rem=await Device.load();if(!rem||!rem.key)return false;
  try{
    if(S.mode==='supa'){const {data}=await sb.auth.getSession();if(!data||!data.session){await Device.clear();return false}}
    const acc=(await listAccounts()).find(a=>a.id===rem.accId);if(!acc){await Device.clear();return false}
    await enterAccount(acc,rem.key,false);return true;
  }catch(e){return false}}
