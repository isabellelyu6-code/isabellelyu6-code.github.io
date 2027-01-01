'use strict';
/* 纯享模式：兜底——所有会修改内容的入口都直接拦住，编辑类按钮统一藏起来 */
if(VIEW){
  for(const n of ['bulkImport','bulkDates','openLetterEditor','importStory','importLetters','hideTitles','noPhotoDates','openBirthdayEditor','editChapter','editMeta','openPage','openMem','openDate','openTop','openDupes','askDay','pickImages','pickFiles','dedupeDates','setupGate2'])if(typeof window[n]==='function')window[n]=()=>{};
  const BAD=/导入|批量|添加|整理|编辑|删除|新增|写一封/;let vs=0;
  const sweep=()=>document.querySelectorAll('a.button,button,summary,a.link').forEach(n=>{if(n.dataset.vw||n.closest('.st'))return;const t=(n.textContent||'').trim();if(t.length<=40&&BAD.test(t)){n.style.display='none';n.dataset.vw=1}});
  new MutationObserver(()=>{cancelAnimationFrame(vs);vs=requestAnimationFrame(sweep)}).observe(document.body,{childList:true,subtree:true});
  sweep();
}

UI.init();bindLogin();boot();
/* 编辑模式忘了关：切出去十分钟再回来，自动变回纯享（正在写东西就不动） */
if(!VIEW){let out=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){out=Date.now();return}
  if(out&&Date.now()-out>6e5&&!window.picking&&!document.querySelector('.popup.modal-in,.dialog.modal-in,.cpv,.pp,.photo-reverse'))setMode('view')})}
setInterval(()=>{if(KEY)checkSpecial(false)},30000);

/* keep every device in sync: reload when the app comes back to the front, and every minute */
(function(){let last=0;
  const busy=()=>(window.picking&&Date.now()-window.picking<6e5)||document.querySelector('.us-viewer,.photo-reverse,.cpv,.pp,.popup.modal-in,.sheet-modal.modal-in,.dialog.modal-in')||!$('#story').hidden||!$('#dshow').hidden||!$('#bday').hidden||!$('#show').hidden;
  const sync=()=>{if(!KEY||document.hidden||busy()||Date.now()-last<15000)return;last=Date.now();syncIfChanged().then(ch=>{if(ch)UI.render()}).catch(()=>{})};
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

/* iPhone 上要有这一句，按下去的反馈才会立刻出现 */
document.addEventListener('touchstart',()=>{},{passive:true});
setTimeout(()=>$('#app').classList.remove('boot'),1500);

/* 从后台切回来也马上看一眼是不是到生日了 */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&KEY)setTimeout(()=>checkSpecial(false),500)});
