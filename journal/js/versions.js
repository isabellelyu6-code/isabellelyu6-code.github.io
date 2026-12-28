/* ---------- earlier versions of a diary ----------
   Kept while writing: the text as it was before an editing session, every ten minutes, and just before a big cut.
   One encrypted row per version (kind "hist"), text only, the newest 20 per diary. */
let VER=null;
function verOpen(e,isNew){VER={id:e.id,orig:isNew?null:{title:e.title||'',body:e.body||'',at:+e.updated||Date.now()},max:{title:e.title||'',body:e.body||''},t:Date.now(),last:e.body||''}}
function verSave(id,v,at){if(!(v.body||'').trim())return;Store.put('hist',{id:id+'~'+Math.round(at).toString(36),eid:id,at:Math.round(at),title:v.title||'',body:v.body}).catch(()=>{})}
/* called just before a changed diary is stored */
function verKeep(e){const V=VER;if(!V||V.id!==e.id)return;const b=e.body||'',now=Date.now();
  if(V.orig&&V.orig.body!==b){verSave(e.id,V.orig,V.orig.at);V.orig=null}
  if(V.max.body.length-b.length>30&&b.length<V.max.body.length*.7){verSave(e.id,V.max,now-1);V.max={title:e.title,body:b};V.t=now;V.last=b}
  else if(b.length>=V.max.body.length)V.max={title:e.title,body:b};
  if(now-V.t>6e5&&Math.abs(b.length-V.last.length)>=20){verSave(e.id,{title:e.title,body:b},now);V.t=now;V.last=b}}
async function verDrop(id){try{for(const r of await Store.raw.list('hist',id+'~'))await Store.del('hist',r.id)}catch(e){}}
async function verModal(e){const cur=()=>S.ed&&S.ed.id===e.id?S.ed:S.entries.find(x=>x.id===e.id)||e;if(S.ed&&S.ed.id===e.id)await persist();
  modal('<h3>历史版本</h3><div id="verL"><p class="muted"><span class="spin"></span></p></div><div class="row"><button class="btn line" data-a="bak">从每日备份里找</button><button class="btn line" data-a="no">关闭</button></div>');
  let L=[],open=-1,note='';const seen=new Set(),add=(o,at,src)=>{const k=(o.body||'').trim();if(!k||k===(cur().body||'').trim()||seen.has(k))return;seen.add(k);L.push({title:o.title||'',body:o.body,at:+at||0,src})};
  const draw=()=>{const b=$('#verL');if(!b)return;L.sort((a,b)=>b.at-a.at);const cl=(cur().body||'').length;b.innerHTML=(L.length?L.map((v,i)=>{const d=new Date(v.at),df=v.body.length-cl;return `<div class="verr"><button data-v="${i}" aria-expanded="${open===i}"><b>${d.getMonth()+1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}</b><span>${v.src?v.src+' · ':''}${words(v.body)} 字${df?` · 比现在${df>0?'多':'少'} ${Math.abs(df)}`:''}</span><p>${esc(mdPlain(v.body).replace(/\s+/g,' ').slice(0,60))}</p></button>${open===i?`<div class="verb mdv">${mdHtml(v.body)}</div><button class="btn pri" data-r="${i}">换回这一版</button>`:''}</div>`}).join(''):'<p class="muted">还没有别的版本</p>')+(note?`<p class="muted">${note}</p>`:'')};
  const load=async(k,src)=>{const rows=await Store.raw.list(k,e.id+'~');const out=(await Promise.all(rows.map(r=>Store.dec(r)))).map((o,i)=>o&&[o,rows[i].id]).filter(Boolean);
    if(k==='hist'){out.sort((a,b)=>b[0].at-a[0].at);out.slice(20).forEach(([,id])=>Store.del('hist',id).catch(()=>{}))}out.forEach(([o])=>add(o,k==='hist'?o.at:o.updated,src))};
  try{await load('hist','');await load('conflicts','另一台设备')}catch(err){note='网络不好，可能没列全'}draw();
  $('#modalBox').onclick=async ev=>{const v=ev.target.closest('[data-v]'),r=ev.target.closest('[data-r]'),a=ev.target.closest('[data-a]')?.dataset.a;
    if(v){open=open===+v.dataset.v?-1:+v.dataset.v;return draw()}
    if(r){const x=L[+r.dataset.r],c=cur();$('#modalBox').onclick=null;closeModal();verSave(c.id,c,Date.now());const old={title:c.title,body:c.body},was=+c.updated||0;
      const put=o=>{const i=S.entries.findIndex(q=>q.id===e.id);if(i<0)return;const n={...S.entries[i],title:o.title||S.entries[i].title,body:o.body,updated:Date.now()};S.entries[i]=n;Store.put('entries',structuredClone(n),was).catch(()=>toast('保存失败'));if(S.ed&&S.ed.id===e.id){S.dirty=false;openEditor(n)}render()};
      put(x);return toastAct('已换回这一版','撤销',()=>put(old))}
    if(a==='no'){$('#modalBox').onclick=null;return closeModal()}
    if(a==='bak'){const b=ev.target.closest('button');b.disabled=true;b.innerHTML='<span class="spin"></span> 在找';try{const ix=await Store.get('meta','backups');for(const q of ix?ix.list:[]){const s=await Store.get('journalBackup',q.id),o=s&&s.entries.find(y=>y.id===e.id);if(o)add(o,q.at,'每日备份');draw()}note=''}catch(err){note='网络不好，可能没找全'}draw();if(b.isConnected)b.textContent='找完了'}}}
