/* 离线：把页面和它用到的文件存下来，没网也能打开。数据和照片的离线缓存在页面里（IndexedDB）。 */
const BUILD=(new URL(self.location.href).searchParams.get('v'))||'0';
const CACHE='us-shell-'+BUILD;
const ROOT=new URL('./',self.location.href).href;

async function precache(){
  const c=await caches.open(CACHE);
  const idx=await fetch(ROOT+'index.html',{cache:'no-store'});
  const html=await idx.clone().text();
  await c.put(ROOT+'index.html',idx);
  const urls=new Set([ROOT]);
  for(const m of html.matchAll(/(?:href|src)="([^"#]+)"/g)){
    const u=new URL(m[1],ROOT);
    if(u.origin===location.origin)urls.add(u.href);
  }
  urls.add(new URL('../vendor/supabase.js',ROOT).href);['mascot','nd-idle','nd-heart','nd-angel'].forEach(n=>urls.add(new URL('img/'+(n==='mascot'?n:n)+'.png',ROOT).href));['mashiro-t','talulah-t'].forEach(n=>urls.add(new URL(n+'.png',ROOT).href));
  const css=[...urls].filter(u=>/\.css(\?|$)/.test(u));
  /* 字体、图片、框架这类基本不会变的文件：直接从上一版缓存里拿，不重新下载 */
  const STATIC=/\.(woff2?|png|jpe?g|webp|svg|ico|mp3)(\?|$)|\/vendor\//;
  const olds=[];for(const k of await caches.keys())if(k.startsWith('us-shell-')&&k!==CACHE)olds.push(await caches.open(k));
  async function grab(u){
    if(await c.match(u))return;
    if(STATIC.test(u))for(const o of olds){const hit=await o.match(u,{ignoreSearch:true});if(hit){await c.put(u,hit);return}}
    try{await c.add(u)}catch(e){}
  }
  async function pool(list,fn,n=8){const q=[...list];await Promise.all(Array.from({length:n},async()=>{while(q.length)await fn(q.shift())}))}
  await pool(urls,grab);
  const sub=new Set();
  for(const u of css){
    try{const t=await (await c.match(u)).text();
      for(const m of t.matchAll(/url\(["']?([^)"']+)["']?\)/g)){if(/^data:/.test(m[1]))continue;const f=new URL(m[1],u);if(f.origin===location.origin)sub.add(f.href)}
    }catch(e){}
  }
  await pool(sub,grab);
}
self.addEventListener('install',e=>{e.waitUntil(precache().then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('us-shell-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim()})())});

self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  const isDoc=r.mode==='navigate'||u.pathname.endsWith('/index.html')||u.pathname===new URL(ROOT).pathname;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    if(isDoc){
      try{const n=await Promise.race([fetch(r,{cache:'no-store'}),new Promise((_,no)=>setTimeout(()=>no(),4000))]);if(n&&n.ok&&r.mode==='navigate')c.put(ROOT+'index.html',n.clone());return n}
      catch(err){return (await c.match(ROOT+'index.html'))||(await c.match(ROOT))||Response.error()}
    }
    const hit=await c.match(r);if(hit)return hit;
    try{const n=await fetch(r);if(n&&n.ok)c.put(r,n.clone());return n}catch(err){return (await c.match(r,{ignoreSearch:true}))||Response.error()}
  })());
});
