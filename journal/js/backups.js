/* ---------- daily backups: what is different from now ----------
   List of backups → one backup compared with the diaries as they are now → the changed words of one diary. */
const BK={list:[],b:null,snap:null,open:'',more:{}};
const BK_F=['title','date','mood','place','tags','nb','also','fav'];
const bkVal=(e,k)=>k==='tags'||k==='also'?JSON.stringify([...(e[k]||[])].sort()):k==='fav'?!!e.fav:e[k]||'';
const bkBody=e=>String(e.body||'').replace(/\r/g,'').trim();
const bkTime=t=>{const d=new Date(t);return `${d.getFullYear()===new Date().getFullYear()?'':d.getFullYear()+'年'}${d.getMonth()+1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`};
/* longest common subsequence → [[-1|0|1, items]]; null when the texts are too long to compare in detail */
function lcsOps(a,b,cap){let s=0,x=a.length,y=b.length;while(s<x&&s<y&&a[s]===b[s])s++;while(x>s&&y>s&&a[x-1]===b[y-1]){x--;y--}
  const A=a.slice(s,x),B=b.slice(s,y),n=A.length,m=B.length,R=[],add=(t,v)=>{const l=R[R.length-1];if(l&&l[0]===t)l[1].push(v);else R.push([t,[v]])};
  for(let i=0;i<s;i++)add(0,a[i]);
  if(n&&m){if(n*m>cap)return null;const w=m+1,T=new Uint16Array((n+1)*w);
    for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i*w+j]=A[i]===B[j]?T[(i+1)*w+j+1]+1:Math.max(T[(i+1)*w+j],T[i*w+j+1]);
    let i=0,j=0;while(i<n&&j<m){if(A[i]===B[j]){add(0,A[i]);i++;j++}else if(T[(i+1)*w+j]>=T[i*w+j+1])add(-1,A[i++]);else add(1,B[j++])}
    while(i<n)add(-1,A[i++]);while(j<m)add(1,B[j++])}
  else{A.forEach(v=>add(-1,v));B.forEach(v=>add(1,v))}
  for(let i=x;i<a.length;i++)add(0,a[i]);return R}
/* old text, new text → [[-1|0|1, string]]: whole lines first, then words inside the lines that changed */
function textDiff(o,n){const ln=t=>t?t.match(/[^\n]*\n|[^\n]+$/g)||[]:[],tk=t=>t.match(/[A-Za-z0-9\u00c0-\u024f'’]+|[\s\S]/gu)||[];
  const L=lcsOps(ln(o),ln(n),4e6)||[[-1,[o]],[1,[n]]],R=[],put=(t,s)=>{if(!s)return;const l=R[R.length-1];if(l&&l[0]===t)l[1]+=s;else R.push([t,s])};
  for(let i=0;i<L.length;){if(!L[i][0]){put(0,L[i++][1].join(''));continue}
    let d='',a='';while(i<L.length&&L[i][0]){if(L[i][0]<0)d+=L[i][1].join('');else a+=L[i][1].join('');i++}
    const W=d&&a?lcsOps(tk(d),tk(a),4e6):null;if(!W){put(-1,d);put(1,a);continue}
    /* a stray character that happens to match inside a rewritten phrase only makes it harder to read */
    let D='',I='';const fl=()=>{put(-1,D);put(1,I);D=I=''};
    W.forEach(([t,v],k)=>{const s=v.join('');if(t<0)D+=s;else if(t>0)I+=s;else if(k&&k<W.length-1&&[...s].length<3&&!s.includes('\n')&&(D||I)){D+=s;I+=s}else{fl();put(0,s)}});fl()}
  return R}
const bkCount=R=>R.reduce((c,[t,s])=>{const n=s.replace(/\s/g,'').length;if(t>0)c[0]+=n;if(t<0)c[1]+=n;return c},[0,0]);
/* unchanged stretches are cut short, the changes stay in full */
function diffHtml(R){return R.map(([t,s],i)=>{if(t)return `<${t>0?'ins':'del'}>${esc(s)}</${t>0?'ins':'del'}>`;const c=[...s],h=i?28:0,e=i<R.length-1?28:0;return c.length<=h+e+20?esc(s):esc(c.slice(0,h).join(''))+'<i> … </i>'+(e?esc(c.slice(-e).join('')):'')}).join('')}
function bkMeta(o,c){const nm=id=>(nbById(id)||BK.snap.notebooks.find(x=>x.id===id)||{}).name||'',V={title:['标题',e=>e.title||'无'],date:['时间',e=>(e.date||'').slice(0,16).replace('T',' ')],mood:['心情',e=>e.mood&&MOODS[e.mood-1]?MOODS[e.mood-1].n:'无'],place:['地点',e=>e.place||'无'],tags:['标签',e=>(e.tags||[]).join('、')||'无'],nb:['分区',e=>nm(e.nb)||'无'],also:['也在',e=>(e.also||[]).map(nm).filter(Boolean).join('、')||'无'],fav:['收藏',e=>e.fav?'是':'否']};
  return BK_F.filter(k=>bkVal(o,k)!==bkVal(c,k)).map(k=>({n:V[k][0],a:V[k][1](o),b:V[k][1](c)})).filter(x=>x.a!==x.b)}
function bkCompare(){const now=new Map(S.entries.map(e=>[e.id,e])),was=new Set(),ch=[],gone=[];
  for(const o of BK.snap.entries){was.add(o.id);const c=now.get(o.id);if(!c){gone.push({o});continue}const m=bkMeta(o,c),t=bkBody(o)!==bkBody(c);if(t||m.length)ch.push({o,c,m,t})}
  const f=(a,b)=>(b.o||b.c).date.localeCompare((a.o||a.c).date);return {ch:ch.sort(f),add:S.entries.filter(e=>!was.has(e.id)).map(c=>({c})).sort(f),gone:gone.sort(f)}}
function bkRow(k,x){const e=x.c||x.o,id=k+e.id,op=BK.open===id,d=new Date(e.date);let s='';
  if(k==='c'){if(x.t&&!x.R){x.R=textDiff(mdPlain(bkBody(x.o)),mdPlain(bkBody(x.c)));x.n=bkCount(x.R)}
    s=(x.t?(x.n[0]?`<ins>+${x.n[0]}</ins>`:'')+(x.n[1]?`<del>−${x.n[1]}</del>`:'')+(x.n[0]||x.n[1]?'':'格式'):'')+x.m.map(m=>`<span>${m.n}</span>`).join('')}
  else s=`<span>${words(e.body||'')} 字</span>`;
  const t=e.title||mdPlain(bkBody(e)).replace(/\s+/g,' ').slice(0,24)||'无标题';
  return `<div class="bkr"><button class="sr go" data-bo="${esc(id)}" aria-expanded="${op}"><span><b>${esc(t)}</b><small>${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}</small></span><em class="bkn">${s}</em></button>${op?`<div class="bkd">${k==='c'?x.m.map(m=>`<p class="bkm"><span>${m.n}</span><del>${esc(m.a)}</del> → <ins>${esc(m.b)}</ins></p>`).join('')+(x.t&&(x.n[0]||x.n[1])?`<div class="bkt">${diffHtml(x.R)}</div>`:x.t?'<p class="bkm"><span>只改了加粗、高亮、小标题这类格式，字没变</span></p>':''):`<div class="bkt">${esc(mdPlain(bkBody(e)))}</div>`}${k==='a'?'':`<button class="btn line" data-b1="${esc(e.id)}">${k==='c'?'这篇换回那时的':'加回这篇'}</button>`}</div>`:''}</div>`}
function bkDraw(){const D=BK.cmp=bkCompare(),sec=(k,t,L)=>{if(!L.length)return '';const n=BK.more[k]||30;return `<h4 class="bkh">${t} · ${L.length} 篇</h4><div class="slist">${L.slice(0,n).map(x=>bkRow(k,x)).join('')}${L.length>n?`<button class="sr" data-bm="${k}">再显示 ${Math.min(30,L.length-n)} 篇</button>`:''}</div>`};
  const b=$('#bkB');if(!b)return;b.innerHTML=(sec('g','现在没有了',D.gone)+sec('c','改过',D.ch)+sec('a','后来新写的',D.add)||'<p class="muted">和现在一模一样</p>')+`<div class="row">${D.gone.length?'<button class="btn line" data-rb="1">加回缺的</button>':''}${D.ch.length?'<button class="btn line" data-rr="1">全部换回那时的</button>':''}<button class="btn pri" data-a="back">返回</button></div>`}
/* one diary back to the backup's words and details; photos and files stay as they are now */
async function bkPut(o){const i=S.entries.findIndex(x=>x.id===o.id);if(i<0){const x=fixEntry(structuredClone(o));S.entries.push(x);await Store.put('entries',structuredClone(x));return}
  const c=S.entries[i];if(bkBody(c)!==bkBody(o))verSave(c.id,c,Date.now());
  const x=fixEntry({...c,...structuredClone(o),photos:c.photos,files:c.files,thumbs:c.thumbs,updated:Date.now()});S.entries[i]=x;await Store.put('entries',structuredClone(x),+c.updated||0)}
async function bkOpen(id){BK.b=BK.list.find(x=>x.id===id);BK.open='';BK.more={};
  modal(`<h3>${bkTime(BK.b.at)}</h3><div class="bkkey"><ins>后来加的</ins><del>后来删的</del></div><div id="bkB"><p class="muted"><span class="spin"></span></p></div>`);$('#modalBox').onclick=bkClick;
  let s=null;try{s=await Store.get('journalBackup',id)}catch(e){}if(!$('#bkB')||BK.b.id!==id)return;
  if(!s||!Array.isArray(s.entries)){$('#bkB').innerHTML='<p class="muted">没读出来，可能是网络不好</p><div class="row"><button class="btn pri" data-a="back">返回</button></div>';return}
  BK.snap={notebooks:s.notebooks||[],entries:s.entries};bkDraw()}
async function bkClick(e){const q=s=>e.target.closest(s),a=q('[data-a]')?.dataset.a;if(a==='no'){$('#modalBox').onclick=null;return closeModal()}if(a==='back')return restoreJournal();
  let b;if(b=q('[data-bk]'))return bkOpen(b.dataset.bk);
  if(b=q('[data-bo]')){BK.open=BK.open===b.dataset.bo?'':b.dataset.bo;const y=$('#modalBox').scrollTop;bkDraw();$('#modalBox').scrollTop=y;return}
  if(b=q('[data-bm]')){const k=b.dataset.bm,y=$('#modalBox').scrollTop;BK.more[k]=(BK.more[k]||30)+30;bkDraw();$('#modalBox').scrollTop=y;return}
  if(b=q('[data-b1]')){const id=b.dataset.b1,o=BK.snap.entries.find(x=>x.id===id),c=S.entries.find(x=>x.id===id),old=c&&structuredClone(c);if(!o)return;b.disabled=true;
    try{await bkPut(o)}catch(err){b.disabled=false;return toast('保存失败')}BK.open='';bkDraw();render();
    return toastAct(old?'已换回那时的':'已加回来','撤销',async()=>{const i=S.entries.findIndex(x=>x.id===id);if(old){const n={...old,updated:Date.now()};if(i>=0)S.entries[i]=n;else S.entries.push(n);await Store.put('entries',structuredClone(n))}else{if(i>=0)S.entries.splice(i,1);await Store.del('entries',id)}if($('#bkB'))bkDraw();render()})}
  if(q('[data-rb],[data-rr]')){const all=!!q('[data-rr]'),D=BK.cmp,bid=BK.b.id,snap=BK.snap;
    if(all&&!(await ask('全部换回那时的？',`改过的 ${D.ch.length} 篇会换回那时的文字、心情、地点和标签，照片不变${D.gone.length?`；缺的 ${D.gone.length} 篇也会加回来`:''}。后来新写的不受影响，现在的文字会留在历史版本里。`,'换回',true)))return bkOpen(bid);
    $('#modalBox').onclick=null;let n=0,m=0;
    try{for(const nb of snap.notebooks)if(!S.notebooks.some(x=>x.id===nb.id)&&[...D.gone,...(all?D.ch:[])].some(x=>x.o.nb===nb.id||(x.o.also||[]).includes(nb.id))){S.notebooks.push(nb);await Store.put('notebooks',nb)}
      for(const x of D.gone){await bkPut(x.o);n++}if(all)for(const x of D.ch){await bkPut(x.o);m++}}catch(err){toast('没有全部存好，请再试一次');render();return bkOpen(bid)}
    closeModal();render();toast([n?`加回了 ${n} 篇`:'',m?`换回了 ${m} 篇`:''].filter(Boolean).join('，'))}}
async function restoreJournal(){BK.snap=BK.b=null;let ix=null,bad=false;try{ix=await Store.get('meta','backups')}catch(e){bad=true}BK.list=ix?ix.list:[];const N=S.entries.length;
  modal(`<h3>自动备份</h3><p class="muted">只存文字，不含照片。两周内每天一份，再往前每周一份。</p>${BK.list.length?`<div class="slist">${BK.list.map(b=>`<button class="sr go" data-bk="${esc(b.id)}"><span>${bkTime(b.at)}</span><em>${b.n===N?b.n+' 篇':`比现在${b.n<N?'少':'多'} ${Math.abs(N-b.n)} 篇`}</em></button>`).join('')}</div>`:`<p class="muted">${bad?'没读出来，可能是网络不好':'还没有备份'}</p>`}<div class="row"><button class="btn pri" data-a="no">关闭</button></div>`);
  $('#modalBox').onclick=bkClick}
