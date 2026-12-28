/* ---------- the place follows this device ----------
   The home place lives in the synced settings. When this device is in another time zone, its own place is used instead;
   that choice stays on this device, so a computer left at home keeps showing home. */
const PLC={key:'lyra-place',v:undefined,busy:''};
const PLC_KNOWN={'Europe/Oslo':['Oslo',59.9139,10.7522],'Europe/Stockholm':['Stockholm',59.3293,18.0686],'Europe/Copenhagen':['Copenhagen',55.6761,12.5683],'Europe/Helsinki':['Helsinki',60.1699,24.9384],'Atlantic/Reykjavik':['Reykjavik',64.1466,-21.9426],'Europe/London':['London',51.5246,-.134],'Europe/Paris':['Paris',48.8566,2.3522],'Europe/Berlin':['Berlin',52.52,13.405],'Europe/Amsterdam':['Amsterdam',52.3676,4.9041],'Europe/Rome':['Rome',41.9028,12.4964],'Europe/Madrid':['Madrid',40.4168,-3.7038],'Europe/Zurich':['Zurich',47.3769,8.5417],'Asia/Shanghai':['Shanghai',31.2304,121.4737],'Asia/Hong_Kong':['Hong Kong',22.3193,114.1694],'Asia/Singapore':['Singapore',1.3521,103.8198],'Asia/Tokyo':['Tokyo',35.6762,139.6503],'Asia/Seoul':['Seoul',37.5665,126.978]};
const devTz=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return ''}};
const followOn=()=>{try{return localStorage.getItem('lyra-follow')!=='0'}catch(e){return true}};
function plcGet(){if(PLC.v===undefined){try{PLC.v=JSON.parse(localStorage.getItem(PLC.key)||'null')}catch(e){PLC.v=null}}return PLC.v}
function plcSet(v){PLC.v=v;try{v?localStorage.setItem(PLC.key,JSON.stringify(v)):localStorage.removeItem(PLC.key)}catch(e){}WX=null;tick();renderSky();loadWeather()}
/* the place found on this device, if it still counts: another time zone than home, or a position taken within the last day */
function herePlace(){if(!followOn())return null;const z=devTz(),h=SET.loc||DEF_SET.loc,p=plcGet();if(!p||p.tz!==z||!Number.isFinite(p.lat))return null;return z!==h.tz||(p.gps&&Date.now()-p.at<864e5)?p:null}
/* no permission needed: the main city of the time zone */
async function followTz(){if(!followOn()||!S.ready)return;const z=devTz(),h=SET.loc||DEF_SET.loc;if(!/^(Africa|America|Antarctica|Asia|Atlantic|Australia|Europe|Indian|Pacific|Arctic)\//.test(z)||z===h.tz||PLC.busy===z)return;
  const p=plcGet();if(p&&p.tz===z){if(p.gps&&Date.now()-p.at>18e5)gpsQuiet();return}
  const k=PLC_KNOWN[z];if(k){plcSet({name:k[0],lat:k[1],lng:k[2],tz:z,at:Date.now()});return}
  PLC.busy=z;const nm=z.split('/').pop().replace(/_/g,' ');
  try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nm)}&count=6&language=en&format=json`),j=await r.json(),x=(j.results||[]).find(q=>q.timezone===z)||(j.results||[])[0];if(x)plcSet({name:x.name,lat:+x.latitude.toFixed(4),lng:+x.longitude.toFixed(4),tz:z,at:Date.now()})}catch(e){}
  PLC.busy=''}
async function gpsQuiet(){try{const s=await navigator.permissions.query({name:'geolocation'});if(s.state==='granted')locateMe(true)}catch(e){}}
/* the exact town; asks for permission, so only after a tap (or quietly when it was already given) */
function locateMe(quiet,done){if(!navigator.geolocation)return quiet||toast('这个浏览器不能定位');if(!quiet)toast('正在定位…');
  navigator.geolocation.getCurrentPosition(async g=>{const lat=+g.coords.latitude.toFixed(3),lng=+g.coords.longitude.toFixed(3);let name='';
    try{const c=new AbortController();setTimeout(()=>c.abort(),6000);const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=10&accept-language=en`,{signal:c.signal}),a=(await r.json()).address||{};name=a.city||a.town||a.municipality||a.village||a.county||''}catch(e){}
    const old=plcGet();try{localStorage.removeItem('lyra-follow')}catch(e){}
    plcSet({name:name||(quiet&&old&&old.name)||'当前位置',lat,lng,tz:devTz(),gps:1,at:Date.now()});if(!quiet)toast('地点：'+loc().name);done&&done()},
    ()=>{if(!quiet)toast('没有拿到位置（可能没给定位权限）')},{timeout:12000,maximumAge:6e5})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)followTz()});
