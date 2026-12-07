/*UX*/
/* ===== shared touch interactions: swipe sheets down, pull to refresh, small haptics ===== */
const haptic=(n=8)=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
(function sheetSwipe(){let y0=null,dy=0,box=null;
  document.addEventListener('touchstart',e=>{if(innerWidth>600)return;const b=e.target.closest('.modal .box');if(!b)return;
    if(b.scrollTop>2&&!e.target.closest('h3'))return;box=b;y0=e.touches[0].clientY;dy=0},{passive:true});
  document.addEventListener('touchmove',e=>{if(!box)return;dy=e.touches[0].clientY-y0;if(dy<=0){box.style.transform='';return}
    if(box.scrollTop>2){box=null;return}box.classList.add('drag');box.style.transform=`translateY(${dy}px)`},{passive:true});
  document.addEventListener('touchend',()=>{if(!box)return;const b=box;box=null;b.classList.remove('drag');
    if(dy>110){b.classList.add('snap');b.style.transform='translateY(100%)';haptic();setTimeout(()=>{b.classList.remove('snap');b.style.transform='';closeModal()},230)}
    else{b.classList.add('snap');b.style.transform='';setTimeout(()=>b.classList.remove('snap'),300)}},{passive:true})})();
(function pullRefresh(){if(!('ontouchstart' in window))return;const el=document.createElement('div');el.id='ptr';
  el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>';document.body.appendChild(el);
  let y0=null,d=0,busy=false;const blocked=()=>!document.getElementById('modal')?.hidden||(document.getElementById('editor')&&!document.getElementById('editor').hidden)||(document.getElementById('weekv')&&!document.getElementById('weekv').hidden);
  document.addEventListener('touchstart',e=>{if(busy||scrollY>0||blocked()||e.touches.length>1)return;y0=e.touches[0].clientY;d=0},{passive:true});
  document.addEventListener('touchmove',e=>{if(y0==null)return;d=e.touches[0].clientY-y0;if(d<0||scrollY>0){y0=null;el.style.cssText='';return}
    const p=Math.min(1,d/90);el.style.opacity=p;el.style.transform=`translateY(${Math.min(d*.6,64)-70+64*0}px) rotate(${d*3}deg)`;if(d>90&&!el.dataset.h){el.dataset.h=1;haptic(10)}},{passive:true});
  document.addEventListener('touchend',async()=>{if(y0==null)return;y0=null;delete el.dataset.h;
    if(d>90&&typeof refreshFromCloud==='function'&&S&&S.account){busy=true;el.classList.add('go');el.style.transform='translateY(0)';el.style.opacity=1;
      const lim=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(no,ms))]);try{await lim(refreshFromCloud(S.account,true),12000)}catch(e){}try{const t=await lim(fetch(location.pathname+'?u='+Date.now(),{cache:'no-store'}).then(r=>r.text()),8000);const m=t.match(/const BUILD='(\d+)'/);if(m&&m[1]!==BUILD&&typeof forceUpdate==='function'){forceUpdate();return}}catch(e){}toast('已是最新');el.classList.remove('go');busy=false}
    el.style.transition='transform .3s,opacity .3s';el.style.transform='';el.style.opacity='';setTimeout(()=>el.style.transition='',320)},{passive:true})})();
/* leaving a page: fade out first, so going between the hub and the journal never flashes */
/* replace (not push) the history entry: the page being left is thrown away instead of being kept frozen in the back/forward cache, where on iPhone it could hold on to the connections the next page needs */
const navFade=url=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('nomo')){location.replace(url);return}
  document.documentElement.classList.add('leaving');setTimeout(()=>{location.replace(url)},170)};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||(a.target&&a.target!=='_self')||a.hasAttribute('download'))return;
  let u;try{u=new URL(a.href,location.href)}catch(x){return}if(u.origin!==location.origin||(u.pathname===location.pathname&&u.search===location.search))return;e.preventDefault();navFade(u.href)});
/* coming back with the back button restores a frozen copy of the page (dead connections, half-loaded lists): load it fresh instead */
addEventListener('pageshow',e=>{document.documentElement.classList.remove('leaving');if(e.persisted)location.reload()});
/* safety net: if the page is still on its opening screen after 10 s, load it once more (not more than once a minute) */
setTimeout(()=>{try{const t=document.body.innerText||'';if(!/正在打开/.test(t))return;const last=+sessionStorage.getItem('lyra-wd')||0;if(Date.now()-last<60000)return;sessionStorage.setItem('lyra-wd',Date.now());location.reload()}catch(e){}},10000);
/* let go of the local databases when leaving, so the next page is never left waiting on them */
addEventListener('pagehide',()=>{try{if(RowCache.db){RowCache.db.close();RowCache.db=null}if(Device.db&&Device.db.db){Device.db.db.close();Device.db=null}}catch(e){}try{if(typeof sb!=='undefined'&&sb&&sb.removeAllChannels)sb.removeAllChannels()}catch(e){}});
/* Lyra home: play the "rise in order" entrance each time the home page is shown */
(function intro(){const a=document.getElementById('app');if(!a||!document.getElementById('lower'))return;let t=0;
  const go=()=>{if(a.hidden){a.classList.remove('intro');return}a.classList.remove('intro');void a.offsetWidth;a.classList.add('intro');clearTimeout(t);t=setTimeout(()=>a.classList.remove('intro'),4000)};
  new MutationObserver(go).observe(a,{attributes:true,attributeFilter:['hidden']});if(!a.hidden)go()})();
/* pulling the page down past the top (iPhone bounce): keep the journal's search bar where it is instead of letting it ride down with the content */
(function pinBar(){let on=false;const upd=()=>{const b=document.querySelector('.bar');if(!b)return;const y=scrollY;if(y<0){b.style.transform='translateY('+y+'px)';on=true}else if(on){b.style.transform='';on=false}};addEventListener('scroll',upd,{passive:true})})();
/*/UX*/
