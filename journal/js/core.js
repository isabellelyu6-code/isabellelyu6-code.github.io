/* ---------- cloud config (Supabase) — fill in to sync accounts across browsers and devices; see README ---------- */
const SUPABASE_URL='https://naedsprhisphrqmduaap.supabase.co';      // e.g. https://abcd1234.supabase.co
const SUPABASE_ANON_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5hZWRzcHJoaXNwaHJxbWR1YWFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1MzgwMTYsImV4cCI6MjExMTExNDAxNn0.BrNZN9tHjJNo58ppGJoTaxKv_sqzEzA2wu4sxJ6iJ5o';
const OWNER='Lyra';        // only this username may log in or be created
const OWNER_EMAIL='';      // unused: cloud accounts use a username
const ACCOUNT_DOMAIN='isabellelyu6-code.github.io'; // a username like Lyra becomes lyra@<this> for Supabase
const REGISTRATION_CLOSED=true; // set true once the owner's cloud account exists
const toEmail=n=>n.includes('@')?n:n.toLowerCase().replace(/[^a-z0-9._-]/g,'')+'@'+ACCOUNT_DOMAIN; // the project's "anon public" key (safe to publish; rows are protected by RLS)
document.querySelectorAll('link[rel=stylesheet][media=print]').forEach(l=>{if(l.sheet)l.media='all';else l.addEventListener('load',()=>l.media='all')});
const HOME_URL='../'; // Lyra 的终端
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,'0');
const localISO=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const dayKey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const WD=['日','一','二','三','四','五','六'];
const parseDate=s=>{const [a,b]=s.split('T');const [y,m,d]=a.split('-').map(Number);const [h,mi]=(b||'12:00').split(':').map(Number);return new Date(y,m-1,d,h||0,mi||0)};
const words=s=>((s||'').match(/[㐀-鿿]/g)||[]).length+((s||'').match(/[A-Za-z0-9']+/g)||[]).length;
const MOODS=[{n:'非常不愉快',c:'#7b8cff'},{n:'不愉快',c:'#8fb0f0'},{n:'有点不愉快',c:'#a9cbe8'},{n:'平静',c:'#a7b8a6'},{n:'有点愉快',c:'#f3d06b'},{n:'愉快',c:'#f7a25a'},{n:'非常愉快',c:'#ff7a5c'}];
const COLORS=['#86d9c3','#8fb8f0','#e8c98e','#e9b0c2','#b9a4f0','#7fd0e6','#d9d28e','#a9b8cc'];
const OLDCOL={"#3ddc97": "#86d9c3", "#5aa9ff": "#8fb8f0", "#ffb454": "#e8c98e", "#ff7a8a": "#e9b0c2", "#b18cff": "#b9a4f0", "#4fd1e8": "#7fd0e6", "#e6d36b": "#d9d28e", "#9fb3c8": "#a9b8cc", "#0f4c55": "#86d9c3", "#e8553a": "#e9b0c2", "#3b6fd8": "#8fb8f0", "#d19a12": "#e8c98e", "#6f8a2e": "#d9d28e", "#b04878": "#b9a4f0", "#5d6370": "#a9b8cc", "#8a5a2b": "#7fd0e6"};
const PROMPTS=['今天有什么小事让你笑了？','此刻你最想感谢的人是谁，为什么？','今天学到的一件新东西是什么？','如果用一种天气形容今天的心情，会是什么？','最近一直在想的一个问题是什么？','这周最想记住的一个瞬间。','你现在最期待的一件事是什么？','今天的自己和一年前有什么不同？','写一封给明年今天的自己的短信。','今天去过的地方里，哪一处最难忘？','最近读到、听到或看到的、打动你的一句话。','今天有没有一件事你希望能重来？'];
const IC={
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
 chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 20V11M12 20V5M19 20v-6"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
 starF:'<svg viewBox="0 0 24 24" fill="#e8553a" stroke="#e8553a" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
 clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7-7l8.2-8.2a3.3 3.3 0 0 1 4.7 4.7l-8.2 8.2a1.7 1.7 0 0 1-2.4-2.4l7.5-7.5"/></svg>',
 photo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/></svg>',
 scan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 10h8M8 14h5"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>',
 left:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 5-7 7 7 7"/></svg>',
 right:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 5 7 7-7 7"/></svg>'
};
function toastAct(msg,label,fn){toast(msg,6000);const t=$('#toast');const b=document.createElement('button');b.className='tact';b.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>'+esc(label);b.onclick=()=>{t.hidden=true;fn()};t.appendChild(b);t.style.setProperty('--d','6000ms');void t.offsetWidth;t.classList.add('act')}
function toast(msg,ms=2600){const t=$('#toast');t.className='toast';t.textContent='';const m=document.createElement('span');m.className='tm';m.textContent=msg;t.appendChild(m);t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,ms)}
function modal(html){$('#modalBox').classList.toggle('still',!$('#modal').hidden);$('#modalBox').innerHTML=html;$('#modal').hidden=false}
function closeModal(){$('#modal').hidden=true;$('#modalBox').innerHTML=''}
function ask(title,msg,ok='确定',danger=false){return new Promise(res=>{modal(`<h3>${esc(title)}</h3><p class="muted">${esc(msg)}</p><div class="row"><button class="btn line" data-a="no">取消</button><button class="btn ${danger?'danger':'pri'}" data-a="yes">${esc(ok)}</button></div>`);$('#modalBox').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;$('#modalBox').onclick=null;closeModal();res(a==='yes')}})}
function loadScript(src){return new Promise((res,rej)=>{if(document.querySelector(`script[src="${src}"]`))return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('无法加载 '+src));document.head.appendChild(s)})}
/* the cloud library is kept in this site (vendor/) so it loads wherever the site loads; the CDN is only a fallback (e.g. inside Claude) */
/* the default cross-tab lock can stay held by a page that was just left (iPhone home-screen app), and the next page then waits on it forever: run without it */
const SB_OPTS={auth:{lock:async(n,t,fn)=>await fn()}};
async function loadSupabase(){if(window.supabase&&window.supabase.createClient)return;try{await loadScript('../vendor/supabase.js')}catch(e){await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js')}if(!(window.supabase&&window.supabase.createClient))throw new Error('no supabase')}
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
  async all(k){await this.flush().catch(()=>{});try{const out=[];for(let f=0;f<100000;f+=500){const d=chk(await T().select('id,iv,ct').eq('kind',k).order('id').range(f,f+499));out.push(...d);if(d.length<500)break}RowCache.set('all:'+k,out);RowCache.set('full:'+k,Date.now());RowCache.set('sync:'+k,Date.now());OFFLINE=false;return out}
    catch(e){const c=await RowCache.get('all:'+k);if(c){OFFLINE=true;return c}throw e}},
  /* only the rows changed since the last sync (full re-read at most once an hour, which also notices deletions) */
  async changedSince(k){try{const full=await RowCache.get('full:'+k),sync=await RowCache.get('sync:'+k);if(!full||!sync||Date.now()-full>36e5)return null;
    const iso=new Date(sync-3e5).toISOString(),out=[];for(let f=0;f<10000;f+=500){const d=chk(await T().select('id,iv,ct').eq('kind',k).gt('updated_at',iso).order('id').range(f,f+499));out.push(...d);if(d.length<500)break}
    const c=await RowCache.get('all:'+k);if(c&&out.length){for(const r of out){const j=c.findIndex(x=>x.id===r.id);if(j>=0)c[j]=r;else c.push(r)}RowCache.set('all:'+k,c)}RowCache.set('sync:'+k,Date.now());return out}catch(e){return null}},
  async get(k,id){try{const r=chk(await T().select('id,iv,ct').eq('kind',k).eq('id',id).maybeSingle());RowCache.set('one:'+k+'/'+id,r);return r}
    catch(e){const c=await RowCache.get('one:'+k+'/'+id);if(c!==null){OFFLINE=true;return c}throw e}},
  /* writes made without internet wait in this browser and are sent when the connection comes back */
  async flush(){if(this._fl)return this._fl;this._fl=(async()=>{let q=(await RowCache.get('outbox'))||[];if(!q.length||!navigator.onLine)return;
      while(q.length){const op=q[0];try{let stale=false;if(op.op==='put'){try{const cur=await T().select('updated_at').eq('kind',op.k).eq('id',op.row.id).maybeSingle();if(cur&&cur.data&&cur.data.updated_at&&new Date(cur.data.updated_at)>new Date(op.at))stale=true}catch(e){}}
        if(stale){/* the cloud already holds a newer version: keep this older one as a conflict copy instead of dropping it */if(op.k==='entries'){chk(await T().upsert({kind:'conflicts',id:op.row.id+'~'+Date.parse(op.at),iv:op.row.iv,ct:op.row.ct,updated_at:op.at},{onConflict:'user_id,kind,id'}));try{window.dispatchEvent(new Event('lyra-conflict'))}catch(e){}}}else if(op.op==='put')chk(await T().upsert({kind:op.k,id:op.row.id,iv:op.row.iv,ct:op.row.ct,updated_at:op.at},{onConflict:'user_id,kind,id'}));else chk(await T().delete().eq('kind',op.k).eq('id',op.id))}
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
  async changed(k){if(!raw.changedSince)return null;const rows=await raw.changedSince(k);if(!rows)return null;return (await Promise.all(rows.map(r=>this.dec(r)))).filter(Boolean)},
  async cachedAll(k){if(!raw.cachedRows)return null;const rows=await raw.cachedRows(k);if(!rows||!rows.length)return null;const out=(await Promise.all(rows.map(r=>this.dec(r)))).filter(Boolean);return out.length?out:null},
  async put(k,o){const e=await seal(key,TE.encode(JSON.stringify(o)));return raw.put(k,{id:o.id,v:1,...e})},
  del(k,id){return raw.del(k,id)}
}}
let Store=makeMem();
const Sys={accounts:null,mkData:null,legacy:null};

/* ---------- state ---------- */
const S={mode:'memory',notebooks:[],entries:[],photos:new Map(),settings:{id:'settings'},account:null,view:'journal',nb:'all',q:'',day:null,f:{fav:false,photo:false,mood:''},cal:new Date(),year:'all',ed:null,dirty:false,prompt:Math.floor(Math.random()*PROMPTS.length),banner:''};
const caps={sample:null,dl:null,dict:null};
S.reports=new Map();S.rep={type:'week',at:null};S.repBusy=false;
/* ---------- fonts (shared by Lyra and the journal; saved in the account) ---------- */
const FONTS={
  sans:['黑体','"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif','https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=block'],
  serif:['宋体','"Noto Serif SC","Songti SC",serif',''],
  wenkai:['文楷','"LXGW WenKai Screen","Kaiti SC","KaiTi",serif','https://cdn.jsdelivr.net/npm/lxgw-wenkai-screen-webfont@1.7.0/style.css'],
  xiaowei:['小薇','"ZCOOL XiaoWei","Noto Serif SC",serif','https://fonts.googleapis.com/css2?family=ZCOOL+XiaoWei&display=swap'],
  kuaile:['快乐体','"ZCOOL KuaiLe","Noto Sans SC",sans-serif','https://fonts.googleapis.com/css2?family=ZCOOL+KuaiLe&display=swap'],
  brush:['毛笔','"Ma Shan Zheng","Kaiti SC",serif','https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&display=swap'],
  hand:['手写','"Long Cang","Kaiti SC",cursive','https://fonts.googleapis.com/css2?family=Long+Cang&display=swap'],
  system:['系统','system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif','']
};
const BODY_FONTS=['sans','serif','wenkai','xiaowei','system'];
const HEAD_FONTS=['serif','sans','wenkai','xiaowei','kuaile','brush','hand'];
function loadFont(k){const f=FONTS[k];if(!f||!f[2]||document.querySelector(`link[data-font="${k}"]`))return;const l=document.createElement('link');l.rel='stylesheet';l.href=f[2];l.dataset.font=k;document.head.appendChild(l)}
loadFont('sans'); // default body font: built in on Apple devices, fetched elsewhere (files only download if the font is actually used)
function applyFonts(st){const r=document.documentElement.style;const b=FONTS[st&&st.bodyFont]?st.bodyFont:'sans',h=FONTS[st&&st.headFont]?st.headFont:'serif';loadFont(b);loadFont(h);r.setProperty('--bf',FONTS[b][1]);r.setProperty('--hf',FONTS[h][1])}
function fontChips(cur,list,attr,sample){return `<div class="chips wrapc fontc">${list.map(k=>{loadFont(k);return `<button class="chip" ${attr}="${k}" aria-pressed="${cur===k}" style="font-family:${FONTS[k][1].replace(/"/g,'&quot;')}">${FONTS[k][0]}${sample?` <small style="opacity:.6">${sample}</small>`:''}</button>`}).join('')}</div>`}

const nbById=id=>S.notebooks.find(n=>n.id===id);
/* an entry lives in one main partition (e.nb) and can also be in others (e.also) */
const nbsOf=e=>[e.nb,...(Array.isArray(e.also)?e.also:[])].filter((x,i,a)=>x&&a.indexOf(x)===i);
const inNb=(e,id)=>e.nb===id||(Array.isArray(e.also)&&e.also.includes(id));
function nbCounts(){const c={};for(const e of S.entries)for(const id of nbsOf(e))c[id]=(c[id]||0)+1;return c}
/* one line-icon set for partitions (no emoji) */
const NBI={
 book:'<path d="M5 4.5h10.5A3.5 3.5 0 0 1 19 8v11.5H8.5A3.5 3.5 0 0 1 5 16z"/><path d="M5 16a3.5 3.5 0 0 1 3.5-3.5H19"/>',
 pen:'<path d="M15.5 4.5l4 4L9 19H5v-4z"/><path d="M13.5 6.5l4 4"/>',
 feather:'<path d="M19 5c-6 0-11 5-11 11v3"/><path d="M8 16h6.5c2.5 0 4.5-5 4.5-11"/><path d="M8 12h7"/>',
 thought:'<path d="M7 16.5a4.5 4.5 0 0 1-.6-8.96A5.5 5.5 0 0 1 17 8a4.25 4.25 0 0 1-.25 8.5z"/><circle cx="7" cy="19.5" r="1.1"/>',
 bulb:'<path d="M9 17h6M10 20.5h4"/><path d="M12 3.5a6 6 0 0 0-3.6 10.8c.4.3.6.8.6 1.3V17h6v-1.4c0-.5.2-1 .6-1.3A6 6 0 0 0 12 3.5z"/>',
 film:'<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4"/>',
 music:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
 mic:'<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
 quote:'<path d="M6 18c2.5-1 4-3.5 4-6.5V7H5v5h4M15 18c2.5-1 4-3.5 4-6.5V7h-5v5h4"/>',
 sparkle:'<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
 heart:'<path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
 moon:'<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
 plane:'<path d="M10.5 13.5L4 11l1.5-1.5 6 .5 4-4.5a1.8 1.8 0 0 1 2.5 2.5l-4.5 4 .5 6L12.5 19.5l-2.5-6.5"/>',
 mountain:'<path d="M3 19l6.5-11 4 6.5 2-3L21 19z"/><path d="M8 10.5l1.5 1.5 1.5-1.5"/>',
 camera:'<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 cake:'<path d="M4.5 20v-6.5h15V20M3 20h18M4.5 16.5c1.5 0 1.5 1 3 1s1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/><path d="M8 13.5V10M12 13.5V10M16 13.5V10M8 7.5v-.5M12 7.5v-.5M16 7.5v-.5"/>',
 anchor:'<circle cx="12" cy="5.5" r="2"/><path d="M12 7.5v13M8 11h8M4.5 13a7.5 7.5 0 0 0 15 0"/>',
 smile:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5v.5M15 9.5v.5"/>',
 star:'<path d="M12 4l2.4 5 5.4.7-4 3.7 1 5.4L12 16.3 7.2 18.8l1-5.4-4-3.7 5.4-.7z"/>',
 pin:'<path d="M12 20.5s-6-5.6-6-10.5a6 6 0 0 1 12 0c0 4.9-6 10.5-6 10.5z"/><circle cx="12" cy="10" r="2.2"/>',
 leaf:'<path d="M5 19c0-8 5-13.5 14-14 0 9-5.5 14-14 14z"/><path d="M5 19l8-8"/>',
 coffee:'<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M9 3.5v2.5M12.5 3.5v2.5"/>',
 gamepad:'<path d="M7 8h10a4 4 0 0 1 3.9 4.9l-1 4.2a2 2 0 0 1-3.4.9L14 15.5h-4L7.5 18a2 2 0 0 1-3.4-.9l-1-4.2A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3M16 11.5v.01M17.5 13v.01"/>',
 people:'<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.8a3 3 0 0 1 0 5.4M18 19a5.5 5.5 0 0 0-2.5-4.6"/>',
 snow:'<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.5 4.5l2.5 2 2.5-2M9.5 19.5l2.5-2 2.5 2"/>'
};
const EMO2NBI={'🦋':'book','🖊':'pen','🖊️':'pen','📓':'book','📝':'feather','🤔':'thought','📚':'bulb','🎞':'film','🎞️':'film','🎸':'music','🎼':'mic','💬':'quote','✨':'sparkle','❤️':'heart','❤':'heart','☀️':'sun','☀':'sun','🖼':'camera','🖼️':'camera','🎵':'music','🏔':'mountain','🏔️':'mountain','📷':'camera','🎂':'cake','⚓':'anchor','🙂':'smile','✈️':'plane','✈':'plane'};
const nbIconKey=n=>NBI[n.icon]?n.icon:(EMO2NBI[n.icon]||'');
const nbSvg=(k,sz=16)=>NBI[k]?`<svg class="nbsvg" viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NBI[k]}</svg>`:'';
const nbLabel=n=>(nbIconKey(n)?`<span class="nbi">${nbSvg(nbIconKey(n),14)}</span>`:'')+esc(n.name);
const nbIco=n=>nbIconKey(n)?nbSvg(nbIconKey(n)):'<i></i>';
const nbColor=id=>nbById(id)?.color||'#a9b8cc';

/* ---------- init ---------- */
async function init(){
  let db=null,user=null;
  if(window.claude&&typeof window.claude.use==='function'){
    const u=n=>window.claude.use(n).catch(()=>null);
    [db,user,caps.sample,caps.dl,caps.dict]=await Promise.all([u('db'),u('user'),u('sample'),u('downloads'),u('dictation')]);
  }
  let id=null;
  if(db&&user){try{id=await user.id()}catch(e){}}
  let cloudFail=false;
  if(SUPABASE_URL&&SUPABASE_ANON_KEY){
    /* inside Claude the same Lyra cloud is used when it can be reached, so every copy shows the same diaries; the artifact's own database is only the fallback */
    try{await loadSupabase();sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,SB_OPTS);
      if(db&&id){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),5000);try{const r=await fetch(SUPABASE_URL+'/rest/v1/',{headers:{apikey:SUPABASE_ANON_KEY},signal:ctl.signal});if(!r||r.status>=500)throw 0}catch(e){sb=null}finally{clearTimeout(tm)}}}
    catch(e){sb=null;if(!(db&&id))cloudFail=true}
  }
  if(sb){
    S.mode='supa';const raw=makeSupa(sb);let _ow=0;addEventListener('lyra-offline-write',()=>{if(Date.now()-_ow>60000){_ow=Date.now();toast('没有网络：已存在这台设备上，联网后会自动上传',4000)}});addEventListener('lyra-conflict',()=>toast('有一篇日记在两台设备上都改过了：较旧的那一版没有丢，存在 设置 › 数据 › 冲突的版本',7000));addEventListener('lyra-synced',()=>{if(_ow){_ow=0;toast('离线写的内容已上传 ✓')}});addEventListener('online',()=>raw.flush().catch(()=>{}));setInterval(()=>{if(navigator.onLine)raw.flush().catch(()=>{})},60000);
    Sys.accounts={async all(){try{const r=await raw.get('sys','account');return r?[JSON.parse(r.ct)]:[]}catch(e){return[]}},put:(k,a)=>raw.put('sys',{id:'account',iv:'',ct:JSON.stringify(a)}),del:()=>raw.del('sys','account')};
    Sys.mkData=()=>Promise.resolve(raw);
    Sys.legacy=null;
  }else if(db&&id){
    const root='data/users/'+id;S.mode='cloud';
    Sys.accounts=makeRemote(db.doc(root+'/system'));
    Sys.mkData=acc=>makeRemote(db.doc(root+'/acc-'+acc.id)).open();
    Sys.legacy=makeRemote(db.doc(root+'/journal'));
  }else if(cloudFail){cloudDown();return
  }else{
    try{Sys.accounts=await makeLocal('ego-accounts',['accounts']).open();S.mode='local';
      Sys.mkData=acc=>makeLocal('ego-acc-'+acc.id,KINDS).open();
      Sys.legacy=await makeLocal('ego-journal',KINDS).open().catch(()=>null)}
    catch(e){S.mode='memory';Sys.accounts=makeMem();const mems={};Sys.mkData=acc=>Promise.resolve(mems[acc.id]||(mems[acc.id]=makeMem()));S.banner='这个浏览器不能保存数据，关闭页面后内容会丢失。请用“导出”备份。'}
  }
  if(!window.crypto||!crypto.subtle){$('#auMsg').textContent='这个浏览器不支持加密（需要 https 打开），无法登录。';}
  setupDictation();
  if(!(await autoLogin()))showAuth();
}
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
function lockNow(){AutoLock.locked=true;if(RT){try{sb.removeChannel(RT)}catch(e){}RT=null}persist();stopMic();Store=makeMem();S.account=null;S.entries=[];S.notebooks=[];S.photos=new Map();$('#editor').hidden=true;closeModal();showAuth();$('#auName').value=OWNER;setTimeout(()=>$('#auPw').focus(),80)}
async function autoLogin(){
  if(AutoLock.locked||AutoLock.stale()){AutoLock.locked=true;return false}
  const rem=await Device.load();if(!rem||!rem.key)return false;
  try{
    if(S.mode==='supa'){const {data}=await sb.auth.getSession();if(!data||!data.session){await Device.clear();return false}}
    const acc=(await listAccounts()).find(a=>a.id===rem.accId);if(!acc){await Device.clear();return false}
    await enterAccount(acc,rem.key,false);return true;
  }catch(e){return false}}
