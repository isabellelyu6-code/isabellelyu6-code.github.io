'use strict';
UI.init();bindLogin();boot();
setInterval(()=>{if(KEY)checkSpecial(false)},30000);

/* keep every device in sync: reload when the app comes back to the front, and every minute */
(function(){let last=0;
  const busy=()=>document.querySelector('.popup.modal-in,.sheet-modal.modal-in,.dialog.modal-in')||!$('#story').hidden||!$('#dshow').hidden||!$('#bday').hidden||!$('#show').hidden;
  const sync=()=>{if(!KEY||document.hidden||busy()||Date.now()-last<15000)return;last=Date.now();loadAll().then(()=>UI.render()).catch(()=>{})};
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
