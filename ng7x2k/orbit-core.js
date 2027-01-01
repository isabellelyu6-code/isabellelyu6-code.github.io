'use strict';
/* 纯享/编辑模式：每次打开都默认纯享；切到编辑只在这一次打开期间有效，关掉 App 再开又是纯享 */
const VIEW=(()=>{try{const q=new URLSearchParams(location.search).get('mode');if(q==='edit')sessionStorage.setItem('orbit-edit','1');else if(q==='view')sessionStorage.removeItem('orbit-edit');localStorage.removeItem('orbit-mode');return sessionStorage.getItem('orbit-edit')!=='1'}catch(e){return true}})();
document.documentElement.classList.toggle('view-mode',VIEW);
function setMode(m){try{sessionStorage.setItem('orbit-nobd','1');if(S.view)sessionStorage.setItem('orbit-tab',S.view);if(m==='edit')sessionStorage.setItem('orbit-edit','1');else sessionStorage.removeItem('orbit-edit')}catch(e){}location.href=location.pathname+'?mode='+m}
/* core: config, helpers, crypto, cloud store, login, data. No UI code here except through hooks (UI.*). */
const SUPABASE_URL='https://naedsprhisphrqmduaap.supabase.co';
const SUPABASE_ANON_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5hZWRzcHJoaXNwaHJxbWR1YWFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1MzgwMTYsImV4cCI6MjExMTExNDAxNn0.BrNZN9tHjJNo58ppGJoTaxKv_sqzEzA2wu4sxJ6iJ5o';
const ACCOUNT_EMAIL='us@isabellelyu6-code.github.io'; // the one shared account for the two of us
const ITER=310000;

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const TE=new TextEncoder(),TD=new TextDecoder();
function h(tag,attrs,...kids){const e=document.createElement(tag);for(const k in attrs||{}){const v=attrs[k];if(k==='class')e.className=v;else if(k==='style')e.style.cssText=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v)}for(const c of kids.flat())if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e}
const uid=()=>Date.now().toString(36)+crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayStr=()=>ymd(new Date());
const dayNum=s=>{const[y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const b64=buf=>{const a=new Uint8Array(buf);let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)};
const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function toast(t){if(window.app)app.toast.create({text:t,position:'center',closeTimeout:2400}).open();else console.log(t)}

/* ---------- crypto (same scheme as the journal) ---------- */
async function deriveKek(pw,salt,iter){const base=await crypto.subtle.importKey('raw',TE.encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(key,bytes){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes);return{iv:b64(iv),ct:b64(ct)}}
async function open_(key,o){return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(o.iv)},key,ub64(o.ct)))}
const importKey=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
let KEY=null;
const encJSON=async o=>seal(KEY,TE.encode(JSON.stringify(o)));
const decJSON=async r=>JSON.parse(TD.decode(await open_(KEY,r)));

/* remember-this-device: a non-extractable key kept in IndexedDB */
const Dev={
  db(){return new Promise((ok,no)=>{const r=indexedDB.open('us-device',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})},
  async save(k){try{const d=await this.db();await new Promise((ok,no)=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(k,'key');t.oncomplete=ok;t.onerror=no})}catch(e){}},
  async load(){try{const d=await this.db();return await new Promise(ok=>{const r=d.transaction('k').objectStore('k').get('key');r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)})}catch(e){return null}},
  async clear(){try{const d=await this.db();await new Promise(ok=>{const t=d.transaction('k','readwrite');t.objectStore('k').delete('key');t.oncomplete=ok;t.onerror=ok})}catch(e){}}
};

/* ---------- offline cache: encrypted rows kept in IndexedDB so everything opens without network ---------- */
const Cache={
  db(){return this._d||(this._d=new Promise((ok,no)=>{const r=indexedDB.open('us-cache',1);r.onupgradeneeded=()=>{const s=r.result.createObjectStore('rows',{keyPath:'k'});s.createIndex('kind','kind')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))},
  async tx(mode,fn){try{const d=await this.db();return await new Promise((ok,no)=>{const t=d.transaction('rows',mode),st=t.objectStore('rows');let out;const q=fn(st);if(q)q.onsuccess=()=>{out=q.result};t.oncomplete=()=>ok(out);t.onerror=t.onabort=()=>no(t.error)})}catch(e){return undefined}},
  put(kind,id,r){return this.tx('readwrite',st=>st.put({k:kind+'|'+id,kind,id,iv:r.iv,ct:r.ct,updated_at:r.updated_at||''}))},
  del(kind,id){return this.tx('readwrite',st=>st.delete(kind+'|'+id))},
  get(kind,id){return this.tx('readonly',st=>st.get(kind+'|'+id))},
  async all(kind){return (await this.tx('readonly',st=>st.index('kind').getAll(kind)))||[]},
  async keys(kind){return new Set(((await this.tx('readonly',st=>st.index('kind').getAllKeys(kind)))||[]).map(k=>String(k).slice(kind.length+1)))},
  async replace(kind,rows){try{const d=await this.db();await new Promise((ok,no)=>{const t=d.transaction('rows','readwrite'),st=t.objectStore('rows');const q=st.index('kind').getAllKeys(kind);q.onsuccess=()=>{for(const k of q.result)st.delete(k);for(const r of rows)st.put({k:kind+'|'+r.id,kind,id:r.id,iv:r.iv,ct:r.ct,updated_at:r.updated_at||''})};t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}catch(e){}}
};
const isOff=()=>navigator.onLine===false;
const within=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('网络太慢')),ms))]);
/* 登录还在不在：'ok' 在；'net' 连不上，不知道；'out' 真的没登录 */
async function whoami(){
  if(isOff()||!sb)return 'net';
  try{const r=await within(sb.auth.getSession(),7000),u=r.data&&r.data.session&&r.data.session.user;
    if(u&&u.email&&u.email.toLowerCase()===ACCOUNT_EMAIL.toLowerCase())return 'ok';
    if(r.error&&!/refresh.?token|invalid|not.?found/i.test((r.error.code||'')+(r.error.message||'')))return 'net';
    return 'out'}catch(e){return 'net'}
}
let linking=null; // 正在后台连云端
const NEED_NET='现在没有网络，暂时不能保存';

/* ---------- cloud store: one encrypted row per record ---------- */
let sb=null;
async function loadSupabase(){
  if(window.__TEST_SB)return window.__TEST_SB;
  if(!window.supabase){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='../vendor/supabase.js';s.onload=ok;s.onerror=()=>{const t=document.createElement('script');t.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';t.onload=ok;t.onerror=no;document.head.append(t)};document.head.append(s)})}
  return window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{storageKey:'orbit-auth-v2',detectSessionInUrl:false}});
}
const T=()=>sb.from('records');
const chk=r=>{if(r.error)throw r.error;return r.data};
async function allowSave(){
 if(VIEW)throw Error('纯享模式下不能修改，到设置里切换成编辑模式');
 if(linking)await linking;
 /* 刚才没网、现在有了：先连上再存，不用重开网站 */
 if(!isOff()&&(!sb||Store.offline))await link(true);
 if(isOff()||!sb||Store.offline||Store.bad||!Store.ready)throw Error('现在没网，只能看，连上网再改');
 const gs=await sb.auth.getSession(),session=gs.data.session;
 if(!session&&(gs.error||Store.local))throw Error('网络不太好，没连上云端');
 if(!session||session.user.email?.toLowerCase()!==ACCOUNT_EMAIL.toLowerCase())throw Error('请重新登录小宇宙');
}
const Store={ready:false,
  own:new Map(),mark(k,id){this.own.set(k+'|'+id,Date.now())},mine(k,id){const t=this.own.get(k+'|'+id);return !!t&&Date.now()-t<20000},
  async list(kind){
    let rows=[],local=isOff()||!sb||Store.local;
    if(!local){
      try{
        let total;
        do{
          const q=await within(T().select('id,iv,ct,updated_at',{count:'exact'}).eq('kind',kind).order('id').range(rows.length,rows.length+99),15000);
          const page=chk(q);
          if(!Number.isInteger(q.count)||(total!=null&&total!==q.count)||(!page.length&&rows.length<q.count))throw Error('同步中断');
          total=q.count;rows.push(...page);
        }while(rows.length<total);
        if(new Set(rows.map(r=>r.id)).size!==total)throw Error('同步不完整');
      }catch{local=true}
    }
    if(local||!rows.length){
      const old=await Cache.all(kind);
      if(local||old.length){rows=old;Store.offline=true;local=true}
    }
    const out=[];
    for(const r of rows){try{out.push(await decJSON(r))}catch{Store.bad++}}
    if(out.length!==rows.length)throw Error('有记录无法解密，已保留本机副本');
    if(!local&&rows.length)await Cache.replace(kind,rows);
    return out},

  async put(kind,o){await allowSave();Store.mark(kind,o.id);const e=await encJSON(o),ua=new Date().toISOString();chk(await T().upsert({kind,id:o.id,iv:e.iv,ct:e.ct,updated_at:ua},{onConflict:'user_id,kind,id'}));Cache.put(kind,o.id,{iv:e.iv,ct:e.ct,updated_at:ua})},
  async del(kind,id){await allowSave();
    if(kind==='ph'||kind==='th')return;
    if(['mem','date','letter'].includes(kind)){
      const old=chk(await T().select('iv,ct').eq('kind',kind).eq('id',id).maybeSingle());
      if(old)await Store.put('home',{id:uid(),type:'trash',kind,at:Date.now(),record:await decJSON(old)});
    }Store.mark(kind,id);chk(await T().delete().eq('kind',kind).eq('id',id));Cache.del(kind,id)},
  async drop(kind,id){await allowSave();Store.mark(kind,id);chk(await T().delete().eq('kind',kind).eq('id',id));Cache.del(kind,id)},
  async putStr(kind,id,str){await allowSave();const e=await seal(KEY,TE.encode(str)),ua=new Date().toISOString();chk(await T().upsert({kind,id,iv:e.iv,ct:e.ct,updated_at:ua},{onConflict:'user_id,kind,id'}));Cache.put(kind,id,{iv:e.iv,ct:e.ct,updated_at:ua})},
  async getStr(kind,id){
    const fixed=kind==='th'||kind==='ph';
    if(fixed||isOff()){const c=await Cache.get(kind,id);if(c)return TD.decode(await open_(KEY,c))}
    if(isOff()||!sb)return null;
    let rows;try{rows=chk(await T().select('iv,ct,updated_at').eq('kind',kind).eq('id',id))}catch(e){const c=await Cache.get(kind,id);if(c)return TD.decode(await open_(KEY,c));throw e}
    if(!rows.length)return null;Cache.put(kind,id,rows[0]);return TD.decode(await open_(KEY,rows[0]))},
  /* 为离线准备：把所有照片（缩略图和大图）下载到本机 */
  async prefetch(ids,cb){
    const want=[...new Set(ids)];let done=0,total=want.length*2,fail=0;
    for(const kind of['th','ph']){
      const have=await Cache.keys(kind);const need=want.filter(i=>!have.has(i));done+=want.length-need.length;cb&&cb(done,total);
      for(let i=0;i<need.length;i+=8){
        const part=need.slice(i,i+8);
        try{const rows=chk(await T().select('id,iv,ct,updated_at').eq('kind',kind).in('id',part));for(const r of rows)await Cache.put(kind,r.id,r);fail+=part.length-rows.length}catch(e){fail+=part.length}
        done+=part.length;cb&&cb(done,total)}}
    return{total:want.length,fail}},
  async cached(){return{th:(await Cache.keys('th')).size,ph:(await Cache.keys('ph')).size}}
};

/* ---------- state ---------- */
const DEFAULT_SPECIALS=[];
const DEFAULT_CFG=()=>({names:['我','你'],since:'',specials:DEFAULT_SPECIALS.map(x=>({...x}))});
const S={cfg:DEFAULT_CFG(),mem:[],letters:[],dates:[],story:null,home:[],view:'tl',q:'',bday:null};
const photoCache=new Map();
const nameOf=i=>i===2?'我们':(S.cfg.names[i]||(i===0?'我':'你'));


/* realtime: only content kinds matter (not photo rows), skip our own writes, and fetch just the one changed row */
const LIVE={home:1,cfg:1,mem:1,letter:1,story:1,date:1};
const LIVE_ARR={home:'home',mem:'mem',letter:'letters',date:'dates'};
let liveT=0;
async function onLive(p){
  try{
    const n=p.new||{},o=p.old||{};
    if(p.eventType==='DELETE'){if(!LIVE_ARR[o.kind])return;const id=o.id;if(!id)return;let hit=false;for(const k of [LIVE_ARR[o.kind]]){const l=S[k],i=l.findIndex(x=>x.id===id);if(i>=0){l.splice(i,1);hit=true}}if(hit)queueRender();return}
    const kind=n.kind;if(!LIVE[kind]||Store.mine(kind,n.id))return;
    const rows=chk(await T().select('id,iv,ct,updated_at').eq('kind',kind).eq('id',n.id));if(!rows.length)return;
    const r=await decJSON(rows[0]);
    if(kind==='cfg'){S.cfg=Object.assign(DEFAULT_CFG(),r)}
    else if(kind==='story'){S.story=r}
    else{const l=S[LIVE_ARR[kind]],i=l.findIndex(x=>x.id===r.id);if(i>=0)l[i]=r;else l.push(r)}
    queueRender();
  }catch(e){}
}
function queueRender(){clearTimeout(liveT);liveT=setTimeout(()=>UI.render(),400)}

/* ---------- data ---------- */
let DSIG='';
let pendingRead=null;
/* 先只问一句「有没有变」：每条的编号和更新时间都一样，就不用把全部内容重新下载一遍 */
let CSIG='';
async function cloudSig(){
  if(isOff()||!sb)return '';
  try{const out=[];for(;;){const p=chk(await within(T().select('kind,id,updated_at').in('kind',Object.keys(LIVE)).order('kind').order('id').range(out.length,out.length+999),10000));out.push(...p);if(p.length<1000)break}
    return out.length?out.map(r=>r.kind+'|'+r.id+'|'+r.updated_at).join('\n'):''}catch(e){return ''}
}
async function syncIfChanged(){if(Store.ready&&!Store.offline&&CSIG&&await cloudSig()===CSIG)return false;return loadAll()}
function loadAll(){
  if(!pendingRead)pendingRead=readSnapshot().finally(()=>pendingRead=null);
  return pendingRead
}
async function readSnapshot(){
  const who=await whoami();
  if(who==='out')throw Object.assign(Error('请重新登录小宇宙'),{out:true});
  const sig0=who==='ok'?await cloudSig():'';CSIG='';
  try{
    Store.bad=0;Store.local=who!=='ok';Store.offline=Store.local;
    const[c,m,l,st,dt,home]=await Promise.all([Store.list('cfg'),Store.list('mem'),Store.list('letter'),Store.list('story'),Store.list('date'),Store.list('home')]);
    const cfg=c.find(x=>x.id==='main');if(!cfg)throw Error('无法读取原设置，保留旧副本');S.home=home;Store.ready=true;if(cfg){S.cfg=Object.assign(DEFAULT_CFG(),cfg)}
    if(!(S.cfg.specials||[]).length)S.cfg.specials=DEFAULT_SPECIALS.map(x=>({...x}));
    S.mem=m;S.letters=l;S.story=st.find(x=>x.id==='main')||null;S.dates=dt;
    if(Store.offline&&!S.mem.length&&!S.dates.length&&!S.story&&!S.letters.length)toast('这台设备还没有离线数据，请联网打开一次');
    if(Store.bad)toast('有 '+Store.bad+' 条内容解不开，可能是密码和保险箱对不上');
    if(!Store.offline&&!Store.bad)CSIG=sig0;
  }catch(e){Store.ready=false;throw e}
  /* 数据没变就返回 false，调用方就不用整个界面重画 */
  let sig;try{sig=JSON.stringify([S.cfg,S.mem,S.letters,S.story,S.dates,S.home])}catch(e){return true}
  const ch=sig!==DSIG;DSIG=sig;return ch;
}
const saveCfg=()=>Store.put('cfg',Object.assign({},S.cfg,{id:'main'}));

/* ---------- 第二道密码：登录解锁后再输一次，哈希存在加密的设置里，输对一次这台设备记住半年 ---------- */
const G2={
  async hash(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,256))},
  async make(pw,hint){const s=crypto.getRandomValues(new Uint8Array(16));return{s:b64(s),h:await G2.hash(pw,s),hint:hint||''}},
  async check(pw){const g=S.cfg.g2;return !g||await G2.hash(pw,ub64(g.s))===g.h},
  ok(){const g=S.cfg.g2;if(!g)return true;try{const r=JSON.parse(localStorage.getItem('orbit-g2')||'null');return !!r&&r.h===g.h&&r.t>Date.now()}catch(e){return false}},
  remember(){try{localStorage.setItem('orbit-g2',JSON.stringify({h:S.cfg.g2.h,t:Date.now()+180*864e5}))}catch(e){}},
  ask(){
    return new Promise(res=>{
      const g=S.cfg.g2,inp=h('input',{type:'password',autocomplete:'off',placeholder:'第二道密码',style:'width:100%;box-sizing:border-box;height:46px;border-radius:14px;border:1px solid #0002;padding:0 14px;font-size:17px;background:#fff;text-align:center'});
      const msg=h('div',{style:'min-height:22px;margin:10px 0;color:#b34a5a;font-size:14px'}),btn=h('button',{type:'submit',style:'width:100%;height:46px;border:0;border-radius:14px;background:#c9758a;color:#fff;font-size:17px'},'进去');
      const form=h('form',{style:'width:min(84vw,320px);text-align:center'},h('div',{style:'font-size:20px;margin-bottom:6px'},'还有一道门'),g.hint?h('div',{style:'font-size:14px;opacity:.65;margin-bottom:14px'},'提示：'+g.hint):h('div',{style:'height:14px'}),inp,msg,btn);
      const ov=h('div',{style:'position:fixed;inset:0;z-index:99999;background:#fbf4f1;color:#4a3436;display:flex;align-items:center;justify-content:center'},form);
      form.addEventListener('submit',async ev=>{ev.preventDefault();if(!inp.value)return;btn.disabled=true;try{if(await G2.check(inp.value)){G2.remember();ov.remove();res()}else{msg.textContent='不对哦';inp.value=''}}catch(e){msg.textContent='出错了，再试一次'}btn.disabled=false});
      document.body.append(ov);setTimeout(()=>inp.focus(),200);
    })
  }
};

/* ---------- login ---------- */
async function enter(key){
  KEY=key;
  try{await loadAll()}catch(e){KEY=null;throw e}
  if(!G2.ok())await G2.ask();
  const locked=document.documentElement.classList.contains('needs-login');
  UI.enter();
  if(locked&&bdHold){app.loginScreen.close('#lock',false);document.documentElement.classList.remove('needs-login')}
  else if(locked){
    const L=$('#lock');play(L,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.06)'}],420).then(()=>{app.loginScreen.close('#lock',false);document.documentElement.classList.remove('needs-login');stopAnim(L)});
  }
  listen();if(bdHold)keepThumbs();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&KEY)syncIfChanged().then(ch=>{if(ch)UI.render()}).catch(()=>{})});
  window.addEventListener('online',()=>{if(KEY)link(true)});
}
let heard=false;
function listen(){if(heard||!sb)return;heard=true;try{sb.channel('us-live').on('postgres_changes',{event:'*',schema:'public',table:'records'},onLive).subscribe()}catch(e){heard=false}}
/* 后台连云端：连上了就同步，连不上就继续看手机里存的 */
function link(back){
  if(linking)return linking;
  linking=(async()=>{
    try{
      if(!sb&&!isOff())sb=await within(loadSupabase(),12000);
      const was=Store.offline,ch=await loadAll();
      if(ch)UI.render();
      if(!Store.offline){listen();if(back&&was)toast('网络回来了');keepThumbs()}
      else if(!back)toast('没连上网，先看手机里存的');
    }catch(e){
      if(e&&e.out){KEY=null;document.documentElement.classList.add('needs-login');app.loginScreen.open('#lock',false);$('#lockMsg').textContent='登录过期了，再输一次密码'}
      else{Store.offline=true;if(!back)toast('没连上网，先看手机里存的')}
    }finally{linking=null}
  })();
  return linking;
}
/* 小图自动存到手机里，没网也能翻照片（大图要自己点「没网也能看」） */
let thumbing=false;
async function keepThumbs(){
  if(thumbing||isOff()||!sb||Store.offline)return;thumbing=true;
  try{await new Promise(r=>setTimeout(r,6000));const have=await Cache.keys('th'),need=photoIds().filter(i=>!have.has(i));
    for(let i=0;i<need.length&&!isOff();i+=8){const rows=chk(await within(T().select('id,iv,ct,updated_at').eq('kind','th').in('id',need.slice(i,i+8)),20000));for(const r of rows)await Cache.put('th',r.id,r);await new Promise(r=>setTimeout(r,150))}
  }catch(e){}thumbing=false;
}
function photoIds(){
  const ids=new Set();[].concat(S.mem,S.dates).forEach(x=>(x.photos||[]).forEach(i=>ids.add(i)));
  ((S.story&&S.story.chapters)||[]).forEach(c=>(c.imgs||[]).forEach(i=>ids.add(i)));
  for(const a of [...S.home,...S.letters])if(a.photo)ids.add(a.photo);return [...ids];
}
async function boot(){
  const html=document.documentElement;
  try{
    await restoreDevice();
    if(!KEY){
      html.classList.add('needs-login');
      html.removeAttribute('data-starting');if(!bdHold)html.removeAttribute('data-bday');
      app.loginScreen.open('#lock',false);
    }
    html.removeAttribute('data-starting');if(!bdHold)html.removeAttribute('data-bday');
  }catch(e){
    const launch=document.querySelector('#launch');launch.classList.add('say');
    launch.querySelector('span').textContent='暂时没能打开，请检查网络后重试';
    launch.querySelector('a').hidden=false;
  }
}
async function restoreDevice(){
  const msg=$('#lockMsg'),k=await Dev.load();
  /* 这台设备存过内容：先直接打开，不等网络 */
  if(k&&await Cache.get('cfg','main')){
    try{sb=null;await enter(k);if(bdHold)setTimeout(()=>link(false),2600);else link(false);return}catch(e){KEY=null}
  }
  try{sb=await within(loadSupabase(),12000)}catch(e){if(!isOff()){msg.textContent='网络不太好，没连上云端，请稍后刷新';return}}
  if(k&&await whoami()!=='out'){try{await enter(k);keepThumbs();return}catch(e){KEY=null}}
}
function bindLogin(){
  $('#lockForm').addEventListener('submit',async ev=>{
    ev.preventDefault();const pw=$('#pw').value,msg=$('#lockMsg'),go=$('#go');if(!pw)return;
    go.disabled=true;msg.textContent='正在解锁…';
    try{
      let raw,rec;
      if(!sb&&!isOff()){try{sb=await within(loadSupabase(),12000)}catch(e){}}
      const nonet=isOff()||!sb;
      if(nonet){const c=await Cache.get('sys','account');if(!c)throw new Error('没有网络，而且这台设备还没离线保存过，请先联网登录一次');rec=[c]}
      else{
      const r=await sb.auth.signInWithPassword({email:ACCOUNT_EMAIL,password:pw});
      if(r.error)throw new Error(/invalid/i.test(r.error.message)?'密码不对哦':/confirm/i.test(r.error.message)?'账号还没确认，请回到 Supabase 后台确认':'登录失败：'+r.error.message);
      rec=chk(await T().select('iv,ct').eq('kind','sys').eq('id','account'));}
      if(rec.length){
        const w=JSON.parse(rec[0].ct);
        try{raw=await open_(await deriveKek(pw,ub64(w.s),w.i),{iv:w.iv,ct:w.ct})}catch(e){throw new Error('密码和保险箱对不上。如果改过密码，需要先重置')}
      }else{
        throw Error('未找到原有加密信息，已停止，未创建新密钥')
      }
      const key=await importKey(raw);if(!nonet)await Cache.put('sys','account',rec[0]);if($('#rem').checked)await Dev.save(key);else await Dev.clear();
      $('#pw').value='';msg.textContent='';await enter(key);
    }catch(e){msg.textContent=e.message||'出错了，再试一次'}
    finally{go.disabled=false}
  });
}
async function logout(){await Dev.clear();try{await sb.auth.signOut({scope:'local'})}catch(e){}location.reload()}
