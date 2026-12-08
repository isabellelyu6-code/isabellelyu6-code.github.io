'use strict';
UI.init();bindLogin();boot();
setInterval(()=>{if(KEY)checkSpecial(false)},30000);

/* keep every device in sync: reload when the app comes back to the front, and every minute */
(function(){let last=0;
  const busy=()=>document.querySelector('.popup.modal-in,.sheet-modal.modal-in,.dialog.modal-in')||!$('#story').hidden||!$('#dshow').hidden||!$('#bday').hidden||!$('#show').hidden;
  const sync=()=>{if(!KEY||document.hidden||busy()||Date.now()-last<15000)return;last=Date.now();loadAll().then(ch=>{if(ch)UI.render()}).catch(()=>{})};
  document.addEventListener('visibilitychange',sync);window.addEventListener('focus',sync);setInterval(sync,60000);
})();

/* iOS home-screen app: the layout viewport can end short of the screen bottom — pin the app to the real screen height */
(function(){
  const fit=()=>{
    const st=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
    const portrait=innerHeight>=innerWidth,full=portrait?Math.max(screen.height,screen.width):Math.min(screen.height,screen.width);
    const hh=st&&full>innerHeight&&full-innerHeight<140?full:innerHeight;
    document.documentElement.style.setProperty('--appH',hh+'px');
  };
  fit();addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,300));setTimeout(fit,500);
})();
/* v4 motion: stagger index for entrance, gentle parallax on the hero number */
(()=>{
  const idx=()=>['#tlTop','#bd-dates','#bd-album','#bd-letters'].forEach(s=>{const e=document.querySelector(s);if(e)[...e.children].forEach((c,i)=>c.style.setProperty('--i',Math.min(i,9)))});
  const mo=new MutationObserver(()=>idx());
  addEventListener('load',()=>{['#tlTop','#bd-dates','#bd-album','#bd-letters'].forEach(s=>{const e=document.querySelector(s);if(e)mo.observe(e,{childList:true})});idx();
    const pc=document.querySelector('#tab-tl')&&document.querySelector('#tab-tl').closest('.page-content')||document.querySelector('.page-content');
    if(!pc)return;let raf=0;pc.addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const y=Math.min(pc.scrollTop,260),h=document.querySelector('.hero');if(h){h.style.transform='translateY('+(y*.18)+'px) scale('+(1-y/1800)+')';h.style.opacity=Math.max(.35,1-y/420)}})},{passive:true})});
})();

/* status bar: iOS tints the strip under the clock from the page colour (theme-color meta removed); dark overlays set it themselves */
window.setBar=c=>{const v=c||'';document.documentElement.style.backgroundColor=v;document.body.style.backgroundColor=v};
