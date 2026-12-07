'use strict';
UI.init();bindLogin();boot();
setInterval(()=>{if(KEY)checkSpecial(false)},30000);

/* keep every device in sync: reload when the app comes back to the front, and every minute */
(function(){let last=0;
  const busy=()=>document.querySelector('.popup.modal-in,.sheet-modal.modal-in,.dialog.modal-in')||!$('#story').hidden||!$('#dshow').hidden||!$('#bday').hidden||!$('#show').hidden;
  const sync=()=>{if(!KEY||document.hidden||busy()||Date.now()-last<15000)return;last=Date.now();loadAll().then(()=>UI.render()).catch(()=>{})};
  document.addEventListener('visibilitychange',sync);window.addEventListener('focus',sync);setInterval(sync,60000);
})();
