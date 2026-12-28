/* ---------- global events ---------- */
document.addEventListener('click',async ev=>{
  if(ev.target.closest('#editor,#modal,#viewer,#auth'))return;
  const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.go){if(d.go==='journal')S.day=null;go(d.go)}
  else if(d.nbfold){let L=nbFold();L=L.includes(d.nbfold)?L.filter(x=>x!==d.nbfold):[...L,d.nbfold];try{localStorage.setItem('lyra-nbfold',JSON.stringify(L))}catch(e){}if(L.includes(d.nbfold)&&nbKids(d.nbfold).some(k=>k.id===S.nb))S.nb=d.nbfold;render()}
  else if(d.nb){nav(()=>{S.nb=d.nb;S.day=null;if(S.view!=='journal')S.view='journal'});render();swap()}
  else if(d.calnb){S.nb=d.calnb;render()}
  else if(d.open){if(S.sel){S.sel.has(d.open)?S.sel.delete(d.open):S.sel.add(d.open);b.classList.toggle('picked',S.sel.has(d.open));renderSel();return}const e=S.entries.find(x=>x.id===d.open);if(e)openEditor(e)}
  else if(d.f){S.f[d.f]=!S.f[d.f];render()}
  else if(d.mood){S.f.mood=S.f.mood===d.mood?'':d.mood;render()}
  else if(d.day){nav(()=>{S.day=d.day;S.view='journal'});render();window.scrollTo(0,0);swap(1)}
  else if(d.year){S.year=d.year==='all'?'all':+d.year;render()}
  else if(d.place){nav(()=>{S.q=d.place;S.view='journal';S.nb='all'});render();scrollTo(0,0);swap(1);const q=$('#q');if(q)q.value=d.place}
  else if(d.tag){nav(()=>{S.q='#'+d.tag;S.view='journal';S.day=null});render()}
  else if(d.nbcolor){const nb=nbById(d.nbcolor);nb.color=d.c;saveNb(nb);render()}
  else if(d.nbdel){delNotebook(d.nbdel)}
  else if(d.nbedit){const nb=nbById(d.nbedit);if(nb)nbEdit(nb)}
  else if(d.nbup)moveNb(nbById(d.nbup),-1)
  else if(d.stab){S.stab=d.stab;try{localStorage.setItem('lyra-jstab',S.stab)}catch(e){}document.querySelectorAll('[data-stab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.stab===S.stab));document.querySelectorAll('.stab').forEach(x=>x.hidden=x.dataset.p!==S.stab)}
  else if(d.jlay){S.settings.listLay=d.jlay;Store.put('meta',S.settings).catch(()=>{});vt(()=>render())}
  else if(d.bf||d.hfont||d.fsz){let st=null;try{st=await Store.get('hubMeta','settings')}catch(e){}st=st||{...(HUBST||{}),id:'settings'};if(d.bf)st.bodyFont=d.bf;if(d.hfont)st.headFont=d.hfont;if(d.fsz){st.size=d.fsz;st.zoom={s:92,m:100,l:110}[d.fsz]}let ok=true;try{await Store.put('hubMeta',st)}catch(e){ok=false}if(!ok){Object.assign(S.settings,{bodyFont:st.bodyFont,headFont:st.headFont,size:st.size});Store.put('meta',S.settings).catch(()=>{})}HUBST=st;applyHubTheme(st);render()}
  else if(d.rtype){S.rep.type=d.rtype;render()}
  else if(d.act){const a=d.act;
    if(a==='retryload'&&S.account&&S.key)return enterAccount(S.account,S.key,false);
    if(a==='repprev')return repShift(-1);if(a==='repnext')return repShift(1);if(a==='repgen')return genReport();
    if(a==='aiorg')return aiOrganize(S.entries.filter(e=>!e.ai).map(e=>e.id));
    if(a==='new')newEntry(false);else if(a==='new-prompt')newEntry(true);
    else if(a==='mini'){const was=S.mini;S.mini=was==='p'?'q':'p';if(was==='q')pickQuote();else S.prompt=(S.prompt+1)%PROMPTS.length;if(was==='q'&&(!asQ||asideOn()&&matchMedia('(min-width:1240px)').matches)){S.mini='q';S.prompt=(S.prompt+1)%PROMPTS.length}const c=document.querySelector('.mini');if(c)c.outerHTML=miniCard()}
    else if(a==='trip'){nav(()=>{S.view='trip'});render();scrollTo(0,0);swap(1)}
    else if(a==='tripback'){if(S.back.length)goBack();else{S.view='journal';render()}}
    else if(a==='tripexport')exportModal();
    else if(a==='newnb')newNotebook();else if(a==='mktravel')nbGroupPick(null);
    else if(a==='asideoff'){toggleAside(false)}else if(a==='asideon'){toggleAside(true)}
    else if(a==='toggleempty'){try{localStorage.setItem('lyra-empty',localStorage.getItem('lyra-empty')==='1'?'0':'1')}catch(e){}render()}
    else if(a==='selmode'){S.sel=S.sel?null:new Set();render();renderSel()}
    else if(a==='clearday'){S.day=null;render()}
    else if(a==='vback'){goBack()}
    else if(a==='gohome'){navFade(HOME_URL)}else if(a==='aifind'){aiFindPlaces()}
    else if(a==='clearall'){S.q='';S.day=null;S.f={fav:false,photo:false,mood:''};render()}
    else if(a==='import'){S.view='settings';render();setTimeout(()=>$('#fileImport').click(),0)}
    else if(a==='pickimport')$('#fileImport').click();
    else if(a==='paste')pasteImport();
    else if(a==='sfsave'){const v=$('#sfFrom').value;if(!v)return toast('先选一个日期');S.settings.streakFill={from:v,to:dayKey(new Date())};Store.put('meta',S.settings).then(()=>{render();toast(`已连续写了 ${streaks().cur} 天`)},()=>toast('保存失败'))}else if(a==='sfclear'){delete S.settings.streakFill;Store.put('meta',S.settings).catch(()=>{});render()}else if(a==='autosplit')autoSplit();else if(a==='encbak')encBackup();else if(a==='randmem')randomMemory();else if(a==='asq'){pickQuote();const sd=document.querySelector('.jside');if(sd){const h=sd.querySelector('.as-head').outerHTML;sd.innerHTML=h+renderAside()}const mq=document.querySelector('.mquote');if(mq)mq.outerHTML=quoteCard(' mquote');}else if(a==='changelog')changelog();else if(a==='forceupd')forceUpdate();else if(a==='fixdates')fixDates();else if(a==='mapimport'){const f=$('#mapFile');f.onchange=async()=>{try{await importMap(JSON.parse(await f.files[0].text()))}catch(err){toast('分区表读不出来')}};f.click()}else if(a==='expbook')exportModal();else if(a==='jbackups')restoreJournal();else if(a==='expjson')plainExport(()=>exportJson());else if(a==='expmd')plainExport(exportMd);else if(a==='conflicts')conflictsModal();
    else if(a==='logout')ask('退出登录','这台设备上要重新输密码才能打开。','退出').then(y=>{if(y)logout()});else if(a==='chpw')changePassword();else if(a==='delacc')deleteAccount();
    else if(a==='calprev'){S.cal=new Date(S.cal.getFullYear(),S.cal.getMonth()-1,1);render()}
    else if(a==='calnext'){S.cal=new Date(S.cal.getFullYear(),S.cal.getMonth()+1,1);render()}
    else if(a==='caltoday'){S.cal=new Date();render()}
  }
});
$('#fab').onclick=()=>newEntry(false);
let qT=null;
document.addEventListener('input',ev=>{
  if(ev.target.id==='q'){S.q=ev.target.value;clearTimeout(qT);qT=setTimeout(()=>{const tmp=document.createElement('div');tmp.innerHTML=renderJournal();$('.hero')?.remove();if(!tokens().length&&!S.day&&!S.f.fav&&!S.f.photo&&!S.f.mood){const h=tmp.querySelector('.hero');if(h)$('#main').prepend(h)}const nl=tmp.querySelector('.list'),ol=$('#main .list');if(nl&&ol)ol.replaceWith(nl)},200)}
  else if(ev.target.dataset.nbicon){const nb=nbById(ev.target.dataset.nbicon);if(nb){nb.icon=[...ev.target.value.trim()].slice(0,2).join('');saveNb(nb)}}
  else if(ev.target.dataset.nbname){const nb=nbById(ev.target.dataset.nbname);if(nb){nb.name=ev.target.value.slice(0,30)||'未命名';saveNb(nb)}}
});
document.addEventListener('change',ev=>{if(ev.target.dataset.nbname||ev.target.dataset.nbicon)render()});
document.addEventListener('keydown',ev=>{
  if((ev.ctrlKey||ev.metaKey)&&!ev.shiftKey&&(ev.key==='b'||ev.key==='B')&&ev.target.id==='edText'){ev.preventDefault();fmtText('b');return}
  if(!$('#editor').hidden&&innerWidth>=900&&((ev.key==='f'||ev.key==='F')&&(ev.ctrlKey||ev.metaKey)&&ev.shiftKey)){ev.preventDefault();setFull(!document.body.classList.contains('edfull'));return}
  if(!ev.metaKey&&!ev.ctrlKey&&!ev.altKey&&$('#editor').hidden&&$('#modal').hidden&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&S.account){
    if(ev.key==='/'){ev.preventDefault();if(S.view!=='journal'){S.view='journal';render()}$('#q')?.focus();return}
    if(ev.key==='n'||ev.key==='N'){ev.preventDefault();newEntry(false);return}}
  if(ev.key==='Enter'&&!ev.isComposing){const t=ev.target;
    if(!$('#modal').hidden&&t.tagName==='INPUT'&&!t.closest('form')){const ok=$('#modalBox [data-a=ok]');if(ok){ev.preventDefault();ok.click();return}}
    if((ev.metaKey||ev.ctrlKey)&&!$('#editor').hidden){ev.preventDefault();closeEditor();toast('已保存');return}}
  if(ev.key==='Escape'){if(!$('#viewer').hidden)$('#viewerX').click();else if(!$('#modal').hidden)closeModal();else if(!$('#editor').hidden){if(document.body.classList.contains('edfull'))setFull(false);else closeEditor()}}});
$('#modal').addEventListener('click',ev=>{if(ev.target.id==='modal'&&!$('#impProg')){$('#modalBox').onclick=null;closeModal()}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')persist()});addEventListener('pagehide',()=>{persist()});addEventListener('beforeunload',()=>{persist()});

init();
if('serviceWorker' in navigator&&location.protocol==='https:'&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{});
