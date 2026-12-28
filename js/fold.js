/* ---------- fold any block of the home page ----------
   A block with nothing in it (no DDL, no classes for days, no grades) folds by itself and opens again when there is something.
   A choice made by hand is kept with the state it was made in: folding an empty block does not hide it once it fills up. */
const FOLDS={today:'#mod-today',trip:'#trip',sites:'#sites-s',plans:'#plans-s',work:'#work-s',grades:'#grades-s'};
let NEXTCLS=null;/* days until the next class, null = none within two weeks */
const foldEmpty=k=>k==='today'?(NEXTCLS===null||NEXTCLS>3):k==='work'?!S.work.some(w=>!isFin(w))&&!document.querySelector('#inbox')?.children.length:k==='grades'?!(gradesDoc()?.mods||[]).length:false;
function isFold(k){const f=(SET.fold||{})[k],e=foldEmpty(k);return f&&!!f.e===e?!!f.v:e}
function setFold(k,v){SET.fold={...(SET.fold||{}),[k]:{v:v?1:0,e:foldEmpty(k)?1:0}};saveSettings();applyFold()}
function applyFold(){if(!S.ready)return;for(const [k,q] of Object.entries(FOLDS)){const el=$(q),h=el&&el.querySelector('h2');if(!h)continue;const v=isFold(k);el.classList.toggle('fold',v);
    let b=h.querySelector('.fbtn');if(!b){b=document.createElement('button');b.className='fbtn';b.type='button';b.dataset.fold=k;b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';if(k==='today')$('#todayTitle').after(b);else if(k==='trip'){const t=h.querySelector('.tilebtn');t?t.before(b):h.appendChild(b)}else h.appendChild(b)}
    b.setAttribute('aria-expanded',!v);b.setAttribute('aria-label',v?'展开':'收起')}
  $('#lower')?.classList.toggle('workfold',isFold('work'))}
/* the whole title is the switch, not only the small arrow */
document.addEventListener('click',e=>{const h=e.target.closest('.sh h2,#mod-today h2,#trip h2');if(!h||!S.ready||e.target.closest('.tilebtn'))return;const b=h.querySelector('.fbtn');if(!b||(h.closest('#trip')&&!e.target.closest('.fbtn')))return;e.stopPropagation();e.preventDefault();haptic();setFold(b.dataset.fold,b.getAttribute('aria-expanded')==='true')},true);
