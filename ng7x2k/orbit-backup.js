'use strict';
/* 导出完整备份：文字（可直接阅读 + json）、所有照片（原图）、整个网站的文件。
   生成几个普通的 .zip，用「分享菜单」存到「文件」，或者直接下载。照片太多会自动分成几个包。 */
const Backup=(()=>{
  const TE8=new TextEncoder();
  const T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
  const crc=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=T[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
  function zip(entries){
    const now=new Date(),dt=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate(),tm=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1);
    const parts=[],central=[];let off=0;
    for(const e of entries){
      const name=TE8.encode(e.name),c=crc(e.data),sz=e.data.length;
      const lh=new DataView(new ArrayBuffer(30));
      lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint16(10,tm,true);lh.setUint16(12,dt,true);
      lh.setUint32(14,c,true);lh.setUint32(18,sz,true);lh.setUint32(22,sz,true);lh.setUint16(26,name.length,true);lh.setUint16(28,0,true);
      parts.push(lh.buffer,name,e.data);
      const ch=new DataView(new ArrayBuffer(46));
      ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,tm,true);ch.setUint16(14,dt,true);
      ch.setUint32(16,c,true);ch.setUint32(20,sz,true);ch.setUint32(24,sz,true);ch.setUint16(28,name.length,true);ch.setUint32(42,off,true);
      central.push(ch.buffer,name);
      off+=30+name.length+sz;
    }
    const cdSize=central.reduce((n,b)=>n+(b.byteLength??b.length),0);
    const end=new DataView(new ArrayBuffer(22));
    end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true);end.setUint32(12,cdSize,true);end.setUint32(16,off,true);
    return new Blob([...parts,...central,end.buffer],{type:'application/zip'});
  }
  const txt=s=>TE8.encode(String(s));
  const pad=n=>String(n).padStart(2,'0');

  /* ---- 文字：整理成一份能直接读的 txt ---- */
  function readable(){
    const L=[],sec=t=>L.push('',''.padEnd(30,'='),t,''.padEnd(30,'='),'');
    const names=(S.cfg.names||[]).join(' & ');
    L.push('我们的小宇宙 · 文字备份','导出时间：'+new Date().toLocaleString('zh-CN'),'名字：'+names,'在一起：'+(S.cfg.since||''),'住在一起：'+(S.cfg.live||''));
    if((S.cfg.notes||[]).length){sec('每日一句');S.cfg.notes.forEach(n=>L.push('· '+n))}
    if((S.cfg.specials||[]).length){sec('生日 / 特别的日子');for(const s of S.cfg.specials)L.push(JSON.stringify(s,(k,v)=>/photo|img/i.test(k)?undefined:v,1),'')}
    const ch=S.story?.chapters||[];
    if(S.story){sec('一路走来（回忆录）');const i=S.story.intro||{};L.push([i.kicker,i.title,i.sub].filter(Boolean).join(' / '),'');
      ch.forEach((c,k)=>{L.push('--- 第 '+(k+1)+' 章 · '+(c.date||'')+' · '+(c.title||'')+' ---');(c.lines||[]).forEach(t=>L.push(t));if(c.quote)L.push('「'+c.quote.text+'」');Object.values(c.notes||{}).forEach(t=>t&&L.push('[照片说明] '+t));L.push('')});
      (S.story.voices||[]).forEach(v=>L.push('['+(v.who!=null?nameOf(v.who):'')+'] '+(v.text||'')));
      const e=S.story.ending;if(e){L.push('',[e.kicker,e.title].filter(Boolean).join(' / '));(e.lines||[]).forEach(t=>L.push(t))}}
    sec('信');[...S.letters].sort((a,b)=>(a.created||0)-(b.created||0)).forEach(l=>{L.push('--- '+(l.title||'无题')+' ·  '+(l.from!=null?nameOf(l.from)+' 写的':'')+(l.openOn?' · 开启日 '+l.openOn:'')+' ---',l.text||'','')});
    sec('回忆');[...S.mem].sort((a,b)=>(a.date||'').localeCompare(b.date||'')).forEach(m=>{L.push('--- '+(m.date||'')+' '+(m.title||'')+' '+(m.place?'@'+m.place:'')+' ---',m.text||'','')});
    sec('约会（デート）');[...S.dates].sort((a,b)=>(a.date||'').localeCompare(b.date||'')).forEach(d=>{L.push('--- '+(d.date||'')+(d.end?' ~ '+d.end:'')+' '+(d.title||'')+' '+(d.place?'@'+d.place:'')+' ---',d.text||'','')});
    const h=(S.home||[]).filter(x=>!x.removed&&x.type!=='studio');
    if(h.length){sec('纸条 / 心情 / 愿望 / 时间胶囊 等');h.forEach(x=>L.push('['+x.type+' '+(x.day||'')+' '+(x.who!=null?nameOf(x.who):'')+'] '+(x.text||x.body||x.q||'')+(x.desc?'\n  '+x.desc:'')))}
    return L.join('\n');
  }
  const strip=o=>Array.isArray(o)?o.map(strip):(o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,strip(v)])):o);

  function photoIds(){
    const m=new Map();
    for(const p of allPhotos())m.set(p.id,p.day||'');
    for(const x of [...S.letters,...(S.home||[])])if(x.photo&&!m.has(x.photo))m.set(x.photo,'');
    for(const c of S.story?.chapters||[])for(const i of c.imgs||[])if(!m.has(i))m.set(i,c.from||c.date||'');
    return [...m.entries()].map(([id,day])=>({id,day:String(day||'').replace(/[^0-9-]/g,'')}));
  }

  /* ---- 网站文件 ---- */
  async function siteFiles(note){
    const base=new URL('./',location.href),got=new Map(),queue=[];
    const add=u=>{const k=new URL(u,base);k.search='';k.hash='';if(k.origin!==location.origin||got.has(k.href))return;got.set(k.href,null);queue.push(k.href)};
    add('index.html');add('manifest.webmanifest');add('sw.js');add('recover.html');add('mashiro-t.png');add('talulah-t.png');
    for(const e of document.querySelectorAll('link[href],script[src]'))add(e.getAttribute('href')||e.getAttribute('src'));
    for(const n of ['mascot','nd-idle','nd-heart','nd-angel'])add('img/'+n+'.png');
    add('../vendor/supabase.js');
    const out=[];let n=0;
    while(queue.length){
      const u=queue.shift();
      try{
        const r=await fetch(u);if(!r.ok)continue;
        const buf=new Uint8Array(await r.arrayBuffer());
        out.push({name:'网站/'+decodeURIComponent(new URL(u).pathname).replace(/^\//,''),data:buf});
        if(/\.css$/.test(u)){const t=new TextDecoder().decode(buf);for(const m of t.matchAll(/url\(["']?([^)"']+)["']?\)/g))if(!/^data:/.test(m[1]))add(new URL(m[1],u).href)}
        if(/\.html$/.test(u)&&u.endsWith('index.html')){const t=new TextDecoder().decode(buf);for(const m of t.matchAll(/(?:href|src)="([^"#]+)"/g))if(!/^(https?:|data:)/.test(m[1]))add(new URL(m[1],u).href)}
      }catch(e){}
      note&&note(++n);
    }
    return out;
  }

  async function run(progress,opt){
    opt=Object.assign({text:true,site:true,photos:true},opt||{});
    if(!KEY)throw Error('请先登录');
    const stamp=new Date(),tag=stamp.getFullYear()+pad(stamp.getMonth()+1)+pad(stamp.getDate());
    const files=[];
    /* 1. 文字 + 网站 */
    progress('整理文字…');
    const text=[
      {name:'文字/读这个.txt',data:txt('﻿'+readable())},
      {name:'文字/data.json',data:txt(JSON.stringify(strip({exportedAt:stamp.toISOString(),cfg:S.cfg,story:S.story,letters:S.letters,memories:S.mem,dates:S.dates,home:S.home}),null,1))},
      {name:'说明.txt',data:txt('我们的小宇宙 · 完整备份\n\n文字/读这个.txt   所有文字，直接用记事本或备忘录打开\n文字/data.json    同样的内容，程序读取用\n照片/             所有照片原图，文件名以拍摄日期开头（分成几个包的话，每包里都有照片文件夹）\n网站/             整个网站的文件（页面、样式、脚本、图片、字体），可以原样放到任何静态主机上\n\n照片和文字原本加密存在云端；这份备份是已经解开的，请妥善保管。\n')}
    ];
    if(opt.text)files.push({name:'我们的小宇宙-备份'+tag+'-文字.zip',blob:zip(text)});
    if(opt.site){const site=await siteFiles(n=>progress('保存网站文件 '+n));files.push({name:'我们的小宇宙-备份'+tag+'-界面和网站文件.zip',blob:zip(site)})}
    /* 2. 照片，每包不超过 ~120MB */
    const ids=opt.photos?photoIds():[],LIM=120*1048576;let part=[],size=0,k=1,done=0,fail=0;
    const flush=()=>{if(part.length){files.push({name:'我们的小宇宙-备份'+tag+'-照片'+k+'.zip',blob:zip(part)});k++;part=[];size=0}};
    for(const {id,day} of ids){
      try{
        const u=await Store.getStr('ph',id);if(!u)throw 0;
        const r=await fetch(u),buf=new Uint8Array(await r.arrayBuffer());
        const ext=/png/.test(r.headers.get('content-type')||'')?'png':'jpg';
        part.push({name:'照片/'+(day||'未标日期')+'_'+id+'.'+ext,data:buf});size+=buf.length;
        if(size>=LIM)flush();
      }catch(e){fail++}
      progress('保存照片 '+(++done)+' / '+ids.length+(fail?'（'+fail+' 张读取失败）':''));
    }
    flush();
    return {files,fail,total:ids.length};
  }
  return {run};
})();

function exportBackupPage(){
  const state=h('div',{style:'white-space:pre-wrap;line-height:1.8;margin:14px 0;overflow-wrap:anywhere'},'选好要导出的内容，点开始。照片多的话要几分钟，请保持屏幕常亮、别切走。');
  const out=h('div'),go=h('button',{type:'button',class:'button button-fill',style:'height:46px;margin:10px 0'},'开始导出');
  const opts={text:true,site:true,photos:true};
  const chk=(k,t,d)=>{const cb=h('input',{type:'checkbox'});cb.checked=true;cb.onchange=()=>{opts[k]=cb.checked};return h('label',{style:'display:flex;gap:10px;align-items:flex-start;padding:10px 0'},cb,h('span',{},h('b',{},t),h('br'),h('span',{style:'font-size:13px;opacity:.65'},d)))};
  const blobs=[];
  go.onclick=async()=>{
    if(!opts.text&&!opts.site&&!opts.photos){state.textContent='至少选一项。';return}
    go.disabled=true;out.replaceChildren();
    try{
      const r=await Backup.run(t=>state.textContent=t,opts);
      state.textContent='好了：共 '+r.files.length+' 个文件'+(opts.photos?'，'+r.total+' 张照片':'')+(r.fail?'，其中 '+r.fail+' 张没读出来（可以联网后再导一次）':'')+'。\n每个文件都点一下，选「存储到文件」。';
      for(const f of r.files){
        const url=URL.createObjectURL(f.blob);blobs.push(url);
        const mb=(f.blob.size/1048576).toFixed(1)+' MB';
        const row=h('div',{style:'margin:14px 0;padding:12px;border:1px solid #0001;border-radius:12px'},h('div',{style:'font-size:14px;margin-bottom:8px;overflow-wrap:anywhere'},f.name+' · '+mb));
        if(typeof File==='function'&&navigator.canShare){
          const file=new File([f.blob],f.name,{type:'application/zip'});
          if(navigator.canShare({files:[file]}))row.append(h('button',{type:'button',class:'button button-fill',style:'height:42px;margin-bottom:8px',onclick:()=>navigator.share({files:[file]}).catch(()=>{})},'分享 · 存储到文件'));
        }
        row.append(h('a',{class:'button external',href:url,download:f.name,style:'height:40px;line-height:40px'},'直接下载'));
        out.append(row);
      }
    }catch(e){state.textContent='没有完成：'+(e.message||e)}
    finally{go.disabled=false;go.textContent='再导出一次'}
  };
  return [h('div',{class:'st-h'},'导出备份'),h('div',{class:'block'},
    chk('text','全部文字','信、回忆、约会、回忆录、纸条，有一份能直接读的 txt 和一份 json'),
    chk('site','全部界面','整个网站的页面、样式、字体和图片文件'),
    chk('photos','全部照片','所有原图，太多会自动分成几个包'),
    state,go,out)];
}
