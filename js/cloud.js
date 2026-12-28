/* ---------- Lyra cloud store, shared by the home page and the journal ----------
   Every change is written to this device first and only then sent, so nothing depends on the connection:
   closing the page, losing signal or a request that hangs can no longer lose text.
   Pending changes live in IndexedDB ("ob:<kind>/<id>", encrypted like everything else) until the cloud has confirmed them. */
/* iPhone can leave an IndexedDB request pending forever after a page switch: give up after 3 s instead of hanging the whole page */
const idbTimeout=(p,ms=3000)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('indexedDB timeout')),ms))]);
const RowCache={db:null,
  async open(){if(this.db)return this.db;this.db=await idbTimeout(new Promise((res,rej)=>{const r=indexedDB.open('lyra-cache',1);r.onupgradeneeded=()=>r.result.createObjectStore('kinds');r.onsuccess=()=>{r.result.onclose=()=>{this.db=null};res(r.result)};r.onerror=()=>rej(r.error)}));return this.db},
  /* run fn(store) in one transaction; resolves only when the data is really on disk */
  async tx(mode,fn){for(let i=0;;i++){try{const d=await this.open();return await idbTimeout(new Promise((res,rej)=>{const t=d.transaction('kinds',mode);let out;t.oncomplete=()=>res(out&&'result' in out?out.result:undefined);t.onerror=t.onabort=()=>rej(t.error||new Error('indexedDB'));out=fn(t.objectStore('kinds'))}),6000)}
    catch(e){this.db=null;if(i)throw e}}},
  async get(k){try{return (await this.tx('readonly',s=>s.get(k)))??null}catch(e){return null}},
  async set(k,v){try{await this.tx('readwrite',s=>s.put(v,k));return true}catch(e){return false}},
  async prefix(p){try{return (await this.tx('readonly',s=>s.getAll(IDBKeyRange.bound(p,p+'\uffff'))))||[]}catch(e){return []}}};
let OFFLINE=false;
const isNetErr=e=>!navigator.onLine||(e&&(e.status===0||e.status===408||e.status===429||e.status>=500))||/fetch|network|load failed|timeout|abort|ECONN/i.test(String((e&&(e.message||e.details))||e));
const isAuthErr=e=>!!e&&(e.status===401||e.status===403||/^PGRST30|^42501$/.test(e.code||'')||/jwt/i.test(e.message||''));
/* a request on a weak signal must fail in reasonable time, never hang: big uploads get longer */
function lyraFetch(url,o={}){const c=new AbortController(),size=typeof o.body==='string'?o.body.length:0,big=/\/rest\/v1\//.test(String(url&&url.url||url))&&(!o.method||o.method==='GET');
  const tm=setTimeout(()=>c.abort(),(big?45000:15000)+size/5);if(o.signal){if(o.signal.aborted)c.abort();else o.signal.addEventListener('abort',()=>c.abort())}
  return fetch(url,{...o,signal:c.signal}).then(async r=>{const b=r.status===204||r.status===205||r.status===304?null:await r.arrayBuffer();return new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})}).finally(()=>clearTimeout(tm))}
/* the default cross-tab lock can stay held by a page that was just left (iPhone home-screen app), and the next page then waits on it forever: run without it */
const SB_OPTS={auth:{lock:async(n,t,fn)=>await fn()},global:{fetch:lyraFetch}};
/* true if this device still holds a Supabase login (it may need refreshing, which can wait) */
function hasSession(){try{for(let i=0;i<localStorage.length;i++)if(/^sb-.*-auth-token$/.test(localStorage.key(i))&&/refresh_token/.test(localStorage.getItem(localStorage.key(i))||''))return true}catch(e){}return false}

const fire=n=>{try{window.dispatchEvent(new Event(n))}catch(e){}};
const PEND=new Map(); /* "<kind>/<id>" → pending change (also on disk) */
const isPending=(k,id)=>{const o=PEND.get(k+'/'+id);return !!(o&&!o.sent)};
const pendingCount=k=>{let n=0;for(const o of PEND.values())if(!o.sent&&(!k||o.k===k))n++;return n};
const LSOB='lyra-ob:';
const obKey=o=>o.k+'/'+o.id;
async function obSave(o){const w=PEND.get(obKey(o));if(w&&!w.sent&&w.base!==undefined&&o.op==='put')o.base=Math.min(w.base,o.base===undefined?w.base:o.base);PEND.set(obKey(o),o);if(await RowCache.set('ob:'+obKey(o),o)){try{localStorage.removeItem(LSOB+obKey(o))}catch(e){}return true}
  try{localStorage.setItem(LSOB+obKey(o),JSON.stringify(o));return true}catch(e){return false}}
/* forget a change only if it is still the same one (it may have been edited again meanwhile) */
async function obDrop(o){const key=obKey(o);if(PEND.get(key)&&PEND.get(key).n===o.n)PEND.delete(key);
  try{await RowCache.tx('readwrite',s=>{const g=s.get('ob:'+key);g.onsuccess=()=>{if(g.result&&g.result.n===o.n)s.delete('ob:'+key)};return g})}catch(e){}
  try{const l=JSON.parse(localStorage.getItem(LSOB+key)||'null');if(l&&l.n===o.n)localStorage.removeItem(LSOB+key)}catch(e){}}
let _obLoad=null;
/* read what is waiting on this device; also takes over the queue of older versions */
function obLoad(force){if(_obLoad&&!force)return _obLoad;return _obLoad=(async()=>{const add=o=>{const c=PEND.get(obKey(o));if(!c||c.at<o.at||(c.at===o.at&&c.n!==o.n&&!c.sent))PEND.set(obKey(o),o)};
  (await RowCache.prefix('ob:')).forEach(add);
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(LSOB))add(JSON.parse(localStorage.getItem(k)))}}catch(e){}
  const old=await RowCache.get('outbox');if(old&&old.length){let ok=true;for(const q of old){const o={op:q.op,k:q.k,id:q.row?q.row.id:q.id,row:q.row,at:q.at||new Date(0).toISOString(),n:'old'+Math.random()};const c=PEND.get(obKey(o));if(!c||c.at<o.at)ok=(await obSave(o))&&ok}if(ok)await RowCache.set('outbox',[])}})()}

function makeSupa(sb){
  const T=()=>sb.from('records'),chk=r=>{if(r.error){const e=r.error;if(typeof e==='object'&&e.status===undefined)try{e.status=r.status}catch(x){}throw e}return r.data};
  const COLS='id,iv,ct,updated_at',slim=r=>({id:r.id,iv:r.iv,ct:r.ct,u:Date.parse(r.updated_at)||0});
  const signedIn=async()=>{try{const {data,error}=await sb.auth.getSession();if(data&&data.session)return true;if(error&&isNetErr(error))return false;if(!hasSession())fire('lyra-needlogin');return false}catch(e){return false}};
  /* signed out, the cloud answers "nothing here" instead of an error: never take that for an empty diary */
  const sure=async()=>{if(!(await signedIn())){const e=new Error('network: not signed in');e.status=0;throw e}};
  /* lay the changes still waiting on this device over a list of rows */
  const overlay=(k,rows)=>{const m=new Map(rows.map(r=>[r.id,r]));for(const o of PEND.values())if(o.k===k){if(o.op==='put')m.set(o.id,o.row);else m.delete(o.id)}return [...m.values()]};
  /* sent changes move from the queue into the saved copy in one step */
  let setT=null;const settle=()=>{clearTimeout(setT);setT=setTimeout(async()=>{const by={};for(const o of PEND.values())if(o.sent)(by[o.k]=by[o.k]||[]).push(o);
    for(const k in by)try{await RowCache.tx('readwrite',s=>{const g=s.get('all:'+k);g.onsuccess=()=>{const c=g.result;if(c){const m=new Map(c.map(r=>[r.id,r]));for(const o of by[k]){if(o.op==='put')m.set(o.id,{...o.row,u:o.u||0});else m.delete(o.id)}s.put([...m.values()],'all:'+k)}
        for(const o of by[k]){if(o.op==='put')s.put(o.row,'one:'+k+'/'+o.id);else s.delete('one:'+k+'/'+o.id);const q=s.get('ob:'+obKey(o));q.onsuccess=()=>{if(q.result&&q.result.n===o.n)s.delete('ob:'+obKey(o))}}};return g});
      for(const o of by[k])if(PEND.get(obKey(o))===o)PEND.delete(obKey(o))}catch(e){}},800)};
  const SENT=new Map(); /* what this page itself last uploaded, so its own version is never mistaken for someone else's */
  const copyRow=async(id,at,row)=>{chk(await T().upsert({kind:'conflicts',id:id+'~'+at,iv:row.iv||'',ct:row.ct,updated_at:new Date().toISOString()},{onConflict:'user_id,kind,id'}));fire('lyra-conflict')};
  /* before a diary replaces the cloud's version, look at that version: text written on another device is never overwritten silently.
     Returns true when the cloud's version is the newer one and stays. */
  async function clash(o){const cur=chk(await T().select('id,iv,ct,updated_at').eq('kind',o.k).eq('id',o.id).maybeSingle());if(!cur||Date.parse(cur.updated_at)===SENT.get(o.id))return false;
    if(cur.iv===o.row.iv){o.u=Date.parse(cur.updated_at);return true}
    const c=await api.dec(cur),m=await api.dec(o.row);if(!c||!m)return false;const cb=(c.body||'').trim(),mb=(m.body||'').trim(),cu=+c.updated||0,mu=+m.updated||0;
    if(cu>mu){if(mb&&!cb.includes(mb))await copyRow(o.id,mu||Date.parse(o.at),o.row);o.lost=true;return true}
    if(o.base!==undefined&&cu>o.base&&cb&&!mb.includes(cb))await copyRow(o.id,cu,cur);
    return false}
  async function send(o){
    if(o.op==='del'){chk(await T().delete().eq('kind',o.k).eq('id',o.id));return}
    let u=new Date().toISOString();
    if(o.k==='entries'&&api.dec){if(await clash(o))return}
    else if(Date.now()-Date.parse(o.at)>20000){const cur=chk(await T().select('iv,updated_at').eq('kind',o.k).eq('id',o.id).maybeSingle());
      if(cur&&cur.iv&&cur.iv===o.row.iv){o.u=Date.parse(cur.updated_at);return}/* an earlier try did arrive */
      if(cur&&Date.parse(cur.updated_at)>Date.parse(o.at)){
        /* the cloud already holds a newer version: keep this older one as a conflict copy instead of dropping it */
        if(o.k==='entries'){chk(await T().upsert({kind:'conflicts',id:o.id+'~'+Date.parse(o.at),iv:o.row.iv,ct:o.row.ct,updated_at:u},{onConflict:'user_id,kind,id'}));fire('lyra-conflict')}
        o.lost=true;return}}
    chk(await T().upsert({kind:o.k,id:o.id,iv:o.row.iv||'',ct:o.row.ct,updated_at:u},{onConflict:'user_id,kind,id'}));o.u=Date.parse(u);if(o.k==='entries')SENT.set(o.id,o.u)}
  const RANK=o=>o.k==='entries'?0:o.k==='journalBackup'||o.k==='hubBackup'||o.k==='hist'?3:o.k==='photos'?2:1;
  let retry=null,wait=5000;
  const later=()=>{clearTimeout(retry);retry=setTimeout(()=>api.flush().catch(()=>{}),wait);wait=Math.min(60000,wait*1.7)};
  const api={
  async open(){return this},
  async cachedRows(k){await obLoad();const c=await RowCache.get('all:'+k);if(!c)return null;return overlay(k,c)},
  async all(k){await obLoad();this.flush().catch(()=>{});
    try{const t0=Date.now(),old=await RowCache.get('all:'+k),ix=[];let rows;
      if(old&&old.length&&old.some(r=>r.u)){/* small list first, then only the rows that differ */
        for(let f=0;f<100000;f+=500){const d=chk(await T().select('id,updated_at').eq('kind',k).order('id').range(f,f+499));ix.push(...d);if(d.length<500)break}
        if(!ix.length)await sure();const m=new Map(old.map(r=>[r.id,r])),need=ix.filter(r=>{const c=m.get(r.id);return !c||c.u!==Date.parse(r.updated_at)}).map(r=>r.id);
        for(let i=0;i<need.length;i+=40)for(const r of chk(await T().select(COLS).eq('kind',k).in('id',need.slice(i,i+40))))m.set(r.id,slim(r));
        rows=ix.map(r=>m.get(r.id)).filter(Boolean)}
      else{rows=[];for(let f=0;f<100000;f+=100){const d=chk(await T().select(COLS).eq('kind',k).order('id').range(f,f+99));rows.push(...d.map(slim));if(d.length<100)break}if(!rows.length)await sure()}
      await RowCache.set('all:'+k,rows);RowCache.set('full:'+k,t0);RowCache.set('sync:'+k,t0);OFFLINE=false;api.fresh=true;return overlay(k,rows)}
    catch(e){const c=await RowCache.get('all:'+k);if(c){if(isNetErr(e))OFFLINE=true;api.fresh=false;return overlay(k,c)}throw e}},
  /* only the rows changed since the last sync (the whole list is compared at most once an hour, which also notices deletions) */
  async changedSince(k){await obLoad();try{const full=await RowCache.get('full:'+k),sync=await RowCache.get('sync:'+k),t0=Date.now();if(!full||!sync||t0-full>36e5)return null;
    const iso=new Date(sync-3e5).toISOString(),out=[];for(let f=0;f<10000;f+=100){const d=chk(await T().select(COLS).eq('kind',k).gt('updated_at',iso).order('id').range(f,f+99));out.push(...d.map(slim));if(d.length<100)break}
    if(!out.length)await sure();else await RowCache.tx('readwrite',s=>{const g=s.get('all:'+k);g.onsuccess=()=>{if(!g.result)return;const m=new Map(g.result.map(r=>[r.id,r]));out.forEach(r=>m.set(r.id,r));s.put([...m.values()],'all:'+k)};return g});
    RowCache.set('sync:'+k,t0);api.fresh=true;return out.filter(r=>!PEND.has(k+'/'+r.id))}catch(e){api.fresh=false;return isNetErr(e)?[]:null}},
  /* rows of a kind whose id starts with p (never cached as a whole) */
  async list(k,p){await obLoad();const own=[...PEND.values()].filter(o=>o.k===k&&o.id.startsWith(p));let rows=[];try{rows=chk(await T().select('id,iv,ct').eq('kind',k).gte('id',p).lt('id',p+'\uffff').limit(100))}catch(e){if(!own.length)throw e}
    const m=new Map(rows.filter(r=>r.id.startsWith(p)).map(r=>[r.id,r]));for(const o of own)o.op==='put'?m.set(o.id,o.row):m.delete(o.id);return [...m.values()]},
  async get(k,id){await obLoad();const o=PEND.get(k+'/'+id);if(o)return o.op==='put'?o.row:null;
    try{const r=chk(await T().select('id,iv,ct').eq('kind',k).eq('id',id).maybeSingle());if(!r)await sure();RowCache.set('one:'+k+'/'+id,r);return r}
    catch(e){const c=await RowCache.get('one:'+k+'/'+id);if(c!==null){if(isNetErr(e))OFFLINE=true;return c}throw e}},
  /* send everything that waits, diary text first, one at a time; stops at the first sign of no network and tries again later */
  async flush(){if(this._fl)return this._fl;this._fl=(async()=>{await obLoad();const skip=new Set();let any=false;
      for(;;){const q=[...PEND.values()].filter(o=>!o.sent&&!skip.has(o.n)).sort((a,b)=>RANK(a)-RANK(b)||(a.at<b.at?-1:1));if(!q.length)break;
        if(!navigator.onLine){OFFLINE=true;fire('lyra-offline-write');later();return}
        const o=q[0];
        try{if(!hasSession()){fire('lyra-needlogin');return}await send(o);any=true;wait=5000;
          if(o.lost){await obDrop(o)}else{o.sent=true;settle()}fire('lyra-pending')}
        catch(e){if(isAuthErr(e)){let ok=false;try{const r=await sb.auth.refreshSession();ok=!!(r.data&&r.data.session)}catch(x){}if(!ok){if(!hasSession())fire('lyra-needlogin');else later();return}if(o.auth){skip.add(o.n);continue}o.auth=1;continue}
          if(isNetErr(e)){OFFLINE=true;fire('lyra-offline-write');later();return}
          skip.add(o.n)/* refused for another reason: it stays on this device and is tried again next time */}}
      if(any&&!pendingCount()){OFFLINE=false;fire('lyra-synced')}})().finally(()=>{this._fl=null});return this._fl},
  async put(k,o,base){const op={op:'put',base,k,id:o.id,row:{id:o.id,iv:o.iv||'',ct:o.ct},at:new Date().toISOString(),n:Date.now().toString(36)+Math.random().toString(36).slice(2,8)};
    if(k==='sys'){await send(op);await RowCache.set('one:sys/'+o.id,op.row);return}
    const saved=await obSave(op);fire('lyra-pending');const fl=this.flush();
    if(saved)fl.catch(()=>{});else{await fl;if(isPending(k,o.id)){const e=new Error('network');e.status=0;throw e}}},
  async del(k,id){if(k==='sys'){chk(await T().delete().eq('kind',k).eq('id',id));return}
    await obSave({op:'del',k,id,at:new Date().toISOString(),n:Date.now().toString(36)+Math.random().toString(36).slice(2,8)});this.flush().catch(()=>{})},
  async clear(k){chk(await T().delete().eq('kind',k));for(const o of [...PEND.values()])if(o.k===k)await obDrop(o);await RowCache.set('all:'+k,[])},
  /* wait until everything has been sent, at most ms */
  async idle(ms=8000){const t=Date.now();while(pendingCount()&&Date.now()-t<ms){this.flush().catch(()=>{});await new Promise(r=>setTimeout(r,60))}return !pendingCount()},
  async cachedAccount(){try{const r=await RowCache.get('one:sys/account');return r?JSON.parse(r.ct):null}catch(e){return null}},
  signedIn};
  const kick=()=>{wait=5000;api.flush().catch(()=>{})};
  addEventListener('online',kick);document.addEventListener('visibilitychange',()=>{if(!document.hidden)obLoad(true).then(kick)});setInterval(()=>{if(pendingCount())api.flush().catch(()=>{})},60000);obLoad().then(()=>{if(pendingCount())kick()});
  return api}
