let lastChk=0;
async function forceUpdate(){toast('正在检查更新…');try{const t=await (await fetch(location.pathname+'?u='+Date.now(),{cache:'no-store'})).text();const m=t.match(/const BUILD='(\d+)'/);
  if(m&&m[1]===BUILD){toast('已经是最新版');return}
  try{for(const k of await caches.keys())if(k.startsWith('lyra'))await caches.delete(k)}catch(e){}
  try{const r=await navigator.serviceWorker?.getRegistration();await r?.update()}catch(e){}
  location.replace(location.pathname+'?r='+Date.now())}catch(e){toast('没连上网，稍后再试')}}
const buildLabel=()=>{const d=new Date(+BUILD*1000);return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
async function checkUpdate(){if(Date.now()-lastChk<60000||!/github\.io$/.test(location.hostname))return;lastChk=Date.now();
  try{const t=await (await fetch(location.pathname+'?v='+Date.now(),{cache:'no-store'})).text();const m=t.match(/const BUILD='(\d+)'/);if(m&&m[1]!==BUILD&&performance.now()<8000&&!document.querySelector('input:focus,textarea:focus')&&!sessionStorage.getItem('lyra-au'+m[1])){sessionStorage.setItem('lyra-au'+m[1],1);try{const c=await caches.open('lyra-v5');const r=()=>new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}});await c.put(location.pathname,r());await c.put(location.href.split('?')[0],r())}catch(e){}location.reload();return}
  if(m&&m[1]!==BUILD){const n=t.match(/\{v:'[^']*',d:'[^']*',t:'([^']*)'/);toast('有新版本'+(n?'：'+n[1]:''),{label:'刷新',fn:()=>location.reload()});}}catch(e){}}
addEventListener('focus',checkUpdate);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});setInterval(checkUpdate,5*60000);setTimeout(checkUpdate,1200);
function renderAll(){renderToday();renderSites();renderPlans();renderWork();renderGrades();renderInbox();applyFold();followTz()}
$('#grades').addEventListener('input',gradesEvent);
$('#grades').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.tagName!=='INPUT')return;e.preventDefault();const L=[...document.querySelectorAll('#grades input')];const n=L[L.indexOf(e.target)+1];if(n){n.focus();n.select&&n.select()}else e.target.blur()});
if(!window.__LT)applySettings();tick();renderSky();loadWeather();
if('serviceWorker' in navigator&&location.protocol==='https:'&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
boot();
