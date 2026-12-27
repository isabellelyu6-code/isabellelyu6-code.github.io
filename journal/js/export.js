/* ---------- export ---------- */
/* ---------- light formatting (## heading, - list, **bold**) shared by reading view and exports ---------- */
function mdHtml(src){const L=String(src||'').replace(/\r/g,'').split('\n');let out='',list=false,para=[];
  const inl=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/==(.+?)==/g,'<mark>$1</mark>');
  const flush=()=>{if(para.length){out+=`<p>${para.map(inl).join('<br>')}</p>`;para=[]}};
  for(const raw of L){const l=raw.trimEnd();let m;
    if((m=l.match(/^#{1,3}\s+(.*)/))){flush();if(list){out+='</ul>';list=false}out+=`<h4>${inl(m[1])}</h4>`;continue}
    if((m=l.match(/^\s*[-•·]\s+(.*)/))){flush();if(!list){out+='<ul>';list=true}out+=`<li>${inl(m[1])}</li>`;continue}
    if(list){out+='</ul>';list=false}
    if(!l.trim()){flush();continue}para.push(l)}
  flush();if(list)out+='</ul>';return out}
const mdPlain=s=>String(s||'').replace(/^#{1,3}\s+/gm,'').replace(/^\s*[-•·]\s+/gm,'· ').replace(/\*\*(.+?)\*\*/g,'$1').replace(/==(.+?)==/g,'$1');

/* ---------- export the journal as a book: PDF (print) or Word (.docx) ---------- */
function exportModal(){const nbOpts=nbTree().map(n=>`<option value="${esc(n.id)}" ${S.nb===n.id?'selected':''}>${nbPar(n)?'　':''}${esc(n.name)}</option>`).join('');
  const first=[...S.entries].sort((a,b)=>a.date.localeCompare(b.date))[0];
  modal(`<h3>导出日记</h3>
   <div class="field"><label>范围</label><div class="chips wrapc" id="exR"><button class="chip" data-r="all" aria-pressed="${S.nb==='all'}">全部</button><button class="chip" data-r="nb" aria-pressed="${S.nb!=='all'}">一个分区</button></div>
     <select id="exNb" style="margin-top:8px" ${S.nb==='all'?'hidden':''}>${nbOpts}</select></div>
   <div class="field two"><div><label for="exF">从</label><input type="date" id="exF" value="${first?first.date.slice(0,10):''}"></div><div><label for="exT">到</label><input type="date" id="exT" value="${dayKey(new Date())}"></div></div>
   <label class="chk"><input type="checkbox" id="exP" checked> 带上照片</label>
   <p class="muted" id="exN" style="margin:8px 0 0"></p>
   <div class="row"><button class="btn line" data-a="no">取消</button><button class="btn line" data-a="docx">导出 Word</button><button class="btn pri" data-a="pdf">导出 PDF</button></div>`);
  let r=S.nb==='all'?'all':'nb';
  const pick=()=>{const f=$('#exF').value||'0000',t=$('#exT').value||'9999',nb=$('#exNb').value;return S.entries.filter(e=>{const k=e.date.slice(0,10);return k>=f&&k<=t&&(r==='all'||inNbT(e,nb))}).sort((a,b)=>a.date.localeCompare(b.date))};
  const count=()=>{$('#exN').textContent=`共 ${pick().length} 篇`};count();
  $('#modalBox').oninput=count;$('#modalBox').onchange=count;
  $('#modalBox').onclick=async e=>{const c=e.target.closest('[data-r]');if(c){r=c.dataset.r;$('#exR').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===c));$('#exNb').hidden=r!=='nb';count();return}
    const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='no'){$('#modalBox').onclick=$('#modalBox').oninput=$('#modalBox').onchange=null;return closeModal()}
    const list=pick();if(!list.length)return toast('这个范围里没有日记');const photos=$('#exP').checked;
    const title=r==='nb'?(nbById($('#exNb').value)?.name||'日记'):'Lyra 日记';const range=`${list[0].date.slice(0,10).replace(/-/g,'.')} – ${list[list.length-1].date.slice(0,10).replace(/-/g,'.')}`;
    $('#modalBox').onclick=$('#modalBox').oninput=$('#modalBox').onchange=null;closeModal();
    try{if(a==='pdf')await exportPdf(list,title,range,photos);else await exportDocx(list,title,range,photos)}catch(err){console.error(err);toast('导出失败：'+(err.message||err))}}}
async function photoData(p){let d=S.photos.get(p);if(!d){try{const o=await Store.get('photos',p);d=o&&o.data;if(d)S.photos.set(p,d)}catch(e){}}return d||null}
const metaLine=e=>[nbsOf(e).map(id=>nbById(id)?.name).filter(Boolean).join(' · '),e.mood?MOODS[e.mood-1].n:'',e.place||'',(e.tags||[]).map(t=>'#'+t).join(' ')].filter(Boolean).join('　');
const longDate=k=>{const d=parseDate(k.slice(0,10));return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 星期${'日一二三四五六'[d.getDay()]}`};
/* PDF as a real file (phones and the Claude app, where the print window can't be used):
   each A4 page is laid out on a canvas with the journal's fonts and saved as an image page */
async function exportPdfFile(list,title,range,withPhotos){
  const PW=595,PH=842,K=2,M=54,CW=PW-2*M;const SERIF='"Noto Serif SC","Songti SC","STSong",serif',SANS='"Noto Sans SC","PingFang SC",sans-serif';
  try{await document.fonts.load(`16px ${SERIF}`,'日记')}catch(e){}
  const cv=document.createElement('canvas');cv.width=PW*K;cv.height=PH*K;const c=cv.getContext('2d');
  const pages=[];let y=M,pn=0;
  const fresh=()=>{c.setTransform(1,0,0,1,0,0);c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.setTransform(K,0,0,K,0,0);c.textBaseline='alphabetic';y=M;pn++};
  const flush=async()=>{if(pages.length){c.font=`8px ${SANS}`;c.fillStyle='#9aa6b8';c.textAlign='center';c.fillText(String(pages.length+1),PW/2,PH-26);c.textAlign='left'}
    const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.8));pages.push({w:cv.width,h:cv.height,data:new Uint8Array(await b.arrayBuffer())});
    toast(`正在生成 PDF：第 ${pages.length} 页`,20000);await new Promise(r=>setTimeout(r,0))};
  const newPage=async()=>{await flush();fresh()};
  const NOSTART='，。、；：？！）》」』”’,.;:?!)%';
  const wrap=(t,w)=>{const out=[];let line='';for(const ch of t){if(c.measureText(line+ch).width>w&&line){if(NOSTART.includes(ch)){line+=ch;continue}
      const m=line.match(/[A-Za-z0-9'’-]+$/);if(m&&/[A-Za-z0-9]/.test(ch)&&m[0].length<line.length&&m[0].length<20){out.push(line.slice(0,-m[0].length));line=m[0]+ch}else{out.push(line);line=ch}}else line+=ch}if(line)out.push(line);return out};
  const text=async(t,{font,size,lh,color='#1d2533',indent=0,gap=0,keep=0})=>{c.font=`${font.w||400} ${size}px ${font.f}`;const L=wrap(t,CW-indent);
    if(keep&&y+lh*Math.min(L.length,2)+keep>PH-M)await newPage();c.font=`${font.w||400} ${size}px ${font.f}`;
    for(const l of L){if(y+lh>PH-M){await newPage();c.font=`${font.w||400} ${size}px ${font.f}`}c.fillStyle=color;c.fillText(l,M+indent,y+size);y+=lh}y+=gap};
  const img=async src=>{const im=new Image();im.src=src;try{await im.decode()}catch(e){return}let w=Math.min(CW,im.width),h=w*im.height/im.width;if(h>300){h=300;w=h*im.width/im.height}
    if(y+h>PH-M)await newPage();c.drawImage(im,M,y,w,h);y+=h+10};
  const strip=s=>s.replace(/\*\*(.+?)\*\*/g,'$1').replace(/==(.+?)==/g,'$1');
  // cover
  fresh();y=PH*0.36;await text(title,{font:{f:SERIF,w:900},size:36,lh:48});y+=6;await text(range,{font:{f:SANS},size:12,lh:20,color:'#5b6b82'});
  c.fillStyle='#5fb8a4';c.fillRect(M,y+14,80,2);y+=34;await text(list.length+' 篇',{font:{f:SANS},size:12,lh:20,color:'#5b6b82'});
  let month='';
  for(const e of list){const mk=e.date.slice(0,7);
    if(mk!==month){month=mk;await newPage();await text(`${+mk.slice(0,4)}年${+mk.slice(5,7)}月`,{font:{f:SERIF,w:900},size:20,lh:28});c.fillStyle='#d5dbe4';c.fillRect(M,y+2,CW,0.8);y+=18}
    else y+=14;
    await text(longDate(e.date)+' · '+e.date.slice(11,16),{font:{f:SANS,w:500},size:9.5,lh:15,color:'#3e9c86',keep:60});
    if(e.title)await text(e.title,{font:{f:SERIF,w:700},size:14,lh:21});
    const m=metaLine(e);if(m)await text(m,{font:{f:SANS},size:8.5,lh:14,color:'#8592a6',gap:4});
    for(const raw of String(e.body||'').replace(/\r/g,'').split('\n')){const l=raw.trimEnd();let mm;if(!l.trim())continue;
      if((mm=l.match(/^#{1,3}\s+(.*)/)))await text(strip(mm[1]),{font:{f:SERIF,w:700},size:12,lh:19,gap:2,keep:30});
      else if((mm=l.match(/^\s*[-•·]\s+(.*)/))){const y0=y;await text(strip(mm[1]),{font:{f:SERIF},size:11,lh:19,indent:14,gap:3});c.fillStyle='#1d2533';c.font=`11px ${SERIF}`;if(y0<y&&y0>=M)c.fillText('•',M+3,y0+11)}
      else await text(strip(l),{font:{f:SERIF},size:11,lh:19.5,gap:5})}
    if(withPhotos)for(const p of e.photos){const d=await photoData(p);if(d)await img(d)}}
  await flush();
  // assemble the PDF
  const enc=new TextEncoder(),parts=[],offs=[];let pos=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);pos+=b.length};
  const obj=(n,body)=>{offs[n]=pos;put(`${n} 0 obj\n`);for(const b of [].concat(body))put(b);put('\nendobj\n')};
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');const N=pages.length,kids=[];for(let i=0;i<N;i++)kids.push(`${3+i*3} 0 R`);
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Count ${N} /Kids [${kids.join(' ')}] >>`);
  pages.forEach((p,i)=>{const n=3+i*3,cs=`q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
    obj(n,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${n+2} 0 R >> >> /Contents ${n+1} 0 R >>`);
    obj(n+1,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
    obj(n+2,[`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.data.length} >>\nstream\n`,p.data,'\nendstream'])});
  const total=3+N*3,xref=pos;put(`xref\n0 ${total}\n0000000000 65535 f \n`+offs.slice(1,total).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const name=title.replace(/[\\/:*?"<>|]/g,'')+'.pdf';const blob=new Blob(parts,{type:'application/pdf'});
  if(caps.dl){try{await caps.dl.save({filename:name,data:blob});toast(`已导出 ${name}（${N} 页）`);return}catch(e){if(e&&(e.code==='dismissed'||e.code==='cancelled'))return}}
  const f=new File([blob],name,{type:'application/pdf'});
  if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(hover:none)').matches){try{await navigator.share({files:[f],title:name});toast(`已导出 ${N} 页`);return}catch(e){if(e&&e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast(`已导出 ${name}（${N} 页）`)}
async function exportPdf(list,title,range,withPhotos){if(matchMedia('(hover:none)').matches||caps.dl)return exportPdfFile(list,title,range,withPhotos);toast(withPhotos?'正在准备照片…':'正在排版…',8000);
  let body='',month='';
  for(const e of list){const mk=e.date.slice(0,7);if(mk!==month){month=mk;body+=`<h2 class="mo">${+mk.slice(0,4)}年${+mk.slice(5,7)}月</h2>`}
    let ph='';if(withPhotos&&e.photos.length){const ds=[];for(const p of e.photos){const d=await photoData(p);if(d)ds.push(d)}if(ds.length)ph=`<div class="ph">${ds.map(d=>`<img src="${d}">`).join('')}</div>`}
    body+=`<article><div class="dt">${longDate(e.date)} · ${e.date.slice(11,16)}</div>${e.title?`<h3>${esc(e.title)}</h3>`:''}<div class="mt">${esc(metaLine(e))}</div><div class="tx">${mdHtml(e.body)}</div>${ph}</article>`}
  const html=`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>${esc(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;700;900&family=Noto+Sans+SC:wght@400;500&display=swap" rel="stylesheet">
<style>@page{size:A4;margin:18mm 18mm 20mm}body{font:11pt/1.85 "Noto Serif SC","Songti SC",serif;color:#1d2533;margin:0}
.cover{height:240mm;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding-left:6mm;page-break-after:always}
.cover h1{font-size:40pt;font-weight:900;margin:0 0 6mm;letter-spacing:.04em}.cover p{font:12pt "Noto Sans SC",sans-serif;color:#5b6b82;margin:0}
.cover .line{width:30mm;height:2px;background:#5fb8a4;margin:10mm 0}
h2.mo{font-size:18pt;font-weight:900;margin:0 0 6mm;padding-bottom:2mm;border-bottom:1px solid #d5dbe4;page-break-before:always}
h2.mo:first-of-type{page-break-before:auto}
article{margin:0 0 9mm;break-inside:auto}.dt{font:9.5pt "Noto Sans SC",sans-serif;color:#5fb8a4;font-weight:500}
article h3{font-size:14pt;margin:1mm 0 0;break-after:avoid}.mt{font:8.5pt "Noto Sans SC",sans-serif;color:#8592a6;margin:1mm 0 2mm}
.tx p{margin:0 0 2.5mm;text-align:justify}.tx h4{font-size:12pt;margin:3mm 0 1mm}.tx ul{margin:0 0 2.5mm;padding-left:6mm}.tx mark{background:#e6f4ef}
.ph{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin:3mm 0}.ph img{width:100%;max-height:85mm;object-fit:cover;border-radius:2mm;break-inside:avoid}
.ph img:only-child{grid-column:1/-1;max-height:120mm}</style></head><body>
<section class="cover"><h1>${esc(title)}</h1><p>${range}</p><div class="line"></div><p>${list.length} 篇</p></section>${body}</body></html>`;
  const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
  await new Promise(r=>{let done=false;const go=()=>{if(!done){done=true;r()}};f.onload=go;setTimeout(go,4000)});
  try{await f.contentDocument.fonts.ready}catch(e){}
  await Promise.all([...f.contentDocument.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));
  toast('在打印窗口里选「另存为 PDF」',5000);f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)}
async function exportDocx(list,title,range,withPhotos){toast('正在生成 Word…',8000);
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');if(!window.JSZip)throw new Error('组件没有加载');
  const X=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const run=(t,o={})=>`<w:r><w:rPr>${o.b?'<w:b/>':''}${o.c?`<w:color w:val="${o.c}"/>`:''}${o.sz?`<w:sz w:val="${o.sz}"/>`:''}</w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  const runs=t=>t.split(/(\*\*.+?\*\*)/g).filter(Boolean).map(x=>/^\*\*.+\*\*$/.test(x)?run(x.slice(2,-2),{b:1}):run(x.replace(/==(.+?)==/g,'$1'))).join('');
  const P=(inner,style,extra='')=>`<w:p><w:pPr>${style?`<w:pStyle w:val="${style}"/>`:''}${extra}</w:pPr>${inner}</w:p>`;
  const zip=new JSZip();const media=[];let body='',month='',rid=10;
  body+=P(run(title),'Title')+P(run(range+'　·　'+list.length+' 篇',{c:'6B7A90'}))+'<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  for(const e of list){const mk=e.date.slice(0,7);if(mk!==month){if(month)body+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';month=mk;body+=P(run(`${+mk.slice(0,4)}年${+mk.slice(5,7)}月`),'Heading1')}
    body+=P(run(longDate(e.date)+' · '+e.date.slice(11,16),{c:'3E9C86',sz:20}),null,'<w:spacing w:before="240" w:after="0"/>');
    if(e.title)body+=P(run(e.title),'Heading2');const m=metaLine(e);if(m)body+=P(run(m,{c:'8592A6',sz:18}));
    for(const raw of String(e.body||'').replace(/\r/g,'').split('\n')){const l=raw.trimEnd();let mm;
      if(!l.trim())continue;if((mm=l.match(/^#{1,3}\s+(.*)/)))body+=P(run(mm[1],{b:1}));else if((mm=l.match(/^\s*[-•·]\s+(.*)/)))body+=P(run('•  ')+runs(mm[1]),null,'<w:ind w:left="360"/>');else body+=P(runs(l))}
    if(withPhotos)for(const p of e.photos){const d=await photoData(p);if(!d)continue;const m2=d.match(/^data:image\/(\w+);base64,(.*)$/);if(!m2)continue;
      const ext=m2[1]==='png'?'png':'jpeg',name=`img${media.length+1}.${ext==='png'?'png':'jpg'}`,id='rId'+(rid++);media.push({name,id,data:m2[2],ext});
      const dim=await new Promise(r=>{const im=new Image();im.onload=()=>r([im.naturalWidth,im.naturalHeight]);im.onerror=()=>r([4,3]);im.src=d});
      const cx=5400000,cy=Math.round(cx*dim[1]/dim[0]);const n=media.length;
      body+=`<w:p><w:r><w:drawing><wp:inline><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Picture ${n}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="${name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`}}
  const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
  zip.file('[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`);
  zip.file('_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
  zip.file('word/_rels/document.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${media.map(m=>`<Relationship Id="${m.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${m.name}"/>`).join('')}</Relationships>`);
  const F='<w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:eastAsia="SimSun"/>';
  zip.file('word/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr>${F}<w:sz w:val="22"/><w:lang w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="2400" w:after="240"/></w:pPr><w:rPr><w:b/><w:sz w:val="64"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="240"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="40" w:after="60"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style></w:styles>`);
  zip.file('word/document.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  for(const m of media)zip.file('word/media/'+m.name,m.data,{base64:true});
  const blob=await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  const name=`${title.replace(/[\\/:*?"<>|]/g,'')}-${dayKey(new Date())}.docx`;
  if(caps.dl){try{await caps.dl.save({filename:name,data:blob});toast('已导出 '+name);return}catch(e){if(e&&(e.code==='dismissed'||e.code==='cancelled'))return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('已导出 '+name)}

async function saveFile(name,text,type){
  if(caps.dl){try{await caps.dl.save({filename:name,data:new Blob([text],{type})});toast('已导出 '+name);return}catch(e){if(e&&(e.code==='dismissed'||e.code==='cancelled'))return}}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast('已导出 '+name)}catch(e){toast('导出失败')}
}
/* monthly encrypted backup file: everything (photos too), sealed with a password of her choice */
/* trip mode: once the trip on the home page has started, its days get their own partition automatically.
   Each entry is added once; taking it out again sticks. */
/* several devices once each made their own copy of the trip partition: show them as one (the oldest) at once, on any connection;
   tripSync then stores that and deletes the extra ones */
S.dupNb=new Map();S.mvNb=new Set();
function tidyTrips(){const first=new Map(),A={...(S.settings.nbAlias||{})};let dup=false;
  for(const n of S.notebooks.filter(x=>nbIconKey(x)==='plane').sort((a,b)=>a.created-b.created||(a.id<b.id?-1:1))){const k=(n.name||'').trim();if(first.has(k)){A[n.id]=first.get(k);S.dupNb.set(n.id,first.get(k));dup=true}else first.set(k,n.id)}
  if(!Object.keys(A).length)return;
  if(dup)S.notebooks=S.notebooks.filter(n=>!S.dupNb.has(n.id));
  const fix=e=>{const L=nbsOf(e);if(!L.some(x=>A[x]))return false;const M=L.map(x=>{while(A[x]&&A[x]!==x)x=A[x];return x}).filter((x,i,a)=>a.indexOf(x)===i);e.nb=M[0];e.also=M.slice(1);return true};
  for(const e of S.entries)if(fix(e))S.mvNb.add(e.id);if(A[S.nb])S.nb=A[S.nb];if(S.ed)fix(S.ed);
  const box=dup&&S.ed&&$('#edNbs');if(box)box.querySelectorAll('[data-ednb]').forEach(b=>{if(S.dupNb.has(b.dataset.ednb))b.remove();else b.setAttribute('aria-pressed',inNb(S.ed,b.dataset.ednb))})}
let _trBusy=false;
async function tripSync(){if(S.ed||_trBusy||!S.account)return;_trBusy=true;try{await tripSync1()}finally{_trBusy=false}}
/* only ever works on data that was just read from the cloud: adding a partition to this device's old copy of an entry
   would send that old copy back over text written on another device */
async function tripSync1(){const acc=S.account;let tr=null;try{tr=await Store.get('hubMeta','trip')}catch(e){return}if(!tr||!/^\d{4}-\d{2}-\d{2}$/.test(tr.start||'')||!/^\d{4}-\d{2}-\d{2}$/.test(tr.end||''))return;
  const today=dayKey(new Date());if(today<tr.start)return;const to=today<tr.end?today:tr.end;
  if(S.mode==='supa'){await refreshFromCloud(acc,true);if(!SBRAW.fresh||S.ed||S.account!==acc)return}
  const T=S.settings.trips=S.settings.trips||{};let t=T[tr.start],ch=false,n=0;const nm=((tr.name||'旅行')+' '+tr.start.slice(0,4)).slice(0,30);
  tidyTrips();
  if(S.dupNb&&S.dupNb.size){const A=S.settings.nbAlias=S.settings.nbAlias||{};for(const [d,k] of S.dupNb)A[d]=k;ch=true;
    for(const e of S.entries)if(S.mvNb.has(e.id)){await Store.put('entries',structuredClone(e),+e.updated||0).catch(()=>{});n++}
    await Store.put('meta',S.settings).catch(()=>{});for(const d of S.dupNb.keys())await Store.del('notebooks',d).catch(()=>{});S.dupNb.clear();S.mvNb.clear()}
  if(t&&(S.settings.nbAlias||{})[t.nb]){t.nb=S.settings.nbAlias[t.nb];ch=true}
  if(!t||!nbById(t.nb)){let nb=S.notebooks.find(x=>x.name===nm||x.name===(tr.name||''));
    if(!nb){nb={id:'trip-'+tr.start,name:nm,icon:'plane',color:COLORS[S.notebooks.length%COLORS.length],created:Date.now(),order:S.notebooks.length,...(nbById('grp-travel')?{parent:'grp-travel'}:{})};S.notebooks.push(nb);await Store.put('notebooks',nb).catch(()=>{});toast(`旅行开始啦：已建好「${nb.name}」分区`,4000)}
    t=T[tr.start]={nb:nb.id,seen:[]};ch=true}
  const seen=new Set(t.seen);
  for(const e of S.entries){const k=e.date.slice(0,10);if(k<tr.start||k>to||seen.has(e.id))continue;seen.add(e.id);ch=true;if(!inNb(e,t.nb)){e.also=[...(e.also||[]),t.nb];await Store.put('entries',structuredClone(e),+e.updated||0).catch(()=>{});n++}}
  if(ch){t.seen=[...seen];await Store.put('meta',S.settings).catch(()=>{})}if(n)render()}
function backupNudge(){let last=0;try{last=+localStorage.getItem('lyra-lastbak')||0}catch(e){}if(!last){try{localStorage.setItem('lyra-lastbak',String(Date.now()))}catch(e){}return}
  if(Date.now()-last>30*864e5)toastAct('一个多月没下载备份了','下载加密备份',encBackup)}
function encBackup(){modal(`<h3>下载加密备份</h3><p class="muted">整本日记连照片打包成一个文件，用下面的密码加密。以后在「导入」里选这个文件、输入密码就能恢复。</p>
  <div class="field"><label for="bkPw">备份密码</label><input type="password" id="bkPw" autocomplete="new-password"></div>
  <div class="field" style="margin-top:8px"><label for="bkPw2">再输一次</label><input type="password" id="bkPw2" autocomplete="new-password"></div>
  <div class="row" style="margin-top:14px"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">加密并下载</button></div>`);
  $('#modalBox').onclick=async ev=>{const a=ev.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='no')return closeModal();
    const pw=$('#bkPw').value,pw2=$('#bkPw2').value;if(pw.length<4)return toast('密码至少 4 位');if(pw!==pw2)return toast('两次密码不一样');
    $('#modalBox').onclick=null;closeModal();await exportJson(pw)}}
async function sealBackup(text,pw){const salt=crypto.getRandomValues(new Uint8Array(16));const k=await deriveKek(pw,salt,ITER);const o=await seal(k,TE.encode(text));return JSON.stringify({app:'lyra-backup-enc',v:1,salt:b64(salt),iter:ITER,...o,at:new Date().toISOString()})}
async function openBackup(o){for(let t=0;t<3;t++){const pw=await askPw(t?'密码不对，再试一次':'这是加密备份，输入备份密码');if(pw==null)throw new Error('cancel');
    try{const k=await deriveKek(pw,ub64(o.salt),o.iter||ITER);return JSON.parse(TD.decode(await open_(k,o)))}catch(e){}}throw new Error('pw')}
function askPw(msg){return new Promise(res=>{modal(`<h3>恢复备份</h3><p class="muted">${esc(msg)}</p><div class="field"><input type="password" id="opPw" autocomplete="off"></div><div class="row" style="margin-top:14px"><button class="btn line" data-a="no">取消</button><button class="btn pri" data-a="ok">解开</button></div>`);
  const go=v=>{$('#modalBox').onclick=null;closeModal();res(v)};$('#opPw').focus();$('#opPw').onkeydown=e=>{if(e.key==='Enter')go($('#opPw').value)};
  $('#modalBox').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a)go(a==='ok'?$('#opPw').value:null)}})}
/* plain files can be read by anyone who gets them, so ask before making one */
async function plainExport(fn){if(await ask('导出不加密的文件？','这个文件里的日记是明文，谁拿到都能直接看。存到网盘、发给别人之前，建议改用「下载加密备份」。','仍然导出'))fn()}
async function exportJson(pw){toast('正在打包照片…',10000);const photos=[];
  for(const e of S.entries)for(const p of [...e.photos,...(e.files||[]).map(f=>f.id)]){let d=S.photos.get(p);if(!d){try{const o=await Store.get('photos',p);d=o&&o.data}catch(err){}}if(d)photos.push({id:p,data:d})}
  const obj={app:'ego-journal',version:1,exported:new Date().toISOString(),notebooks:S.notebooks,entries:S.entries,photos,reports:[...S.reports.values()]};
  if(pw){await saveFile(`lyra-journal-${dayKey(new Date())}.lyra.json`,await sealBackup(JSON.stringify(obj),pw),'application/json');try{localStorage.setItem('lyra-lastbak',String(Date.now()))}catch(e){}toast('加密备份已下载 ✓');return}
  await saveFile(`ego-journal-${dayKey(new Date())}.json`,JSON.stringify(obj),'application/json')}
function exportMd(){const list=[...S.entries].sort((a,b)=>a.date.localeCompare(b.date));
  const md='# Lyra 日记\n\n'+list.map(e=>`## ${e.date.replace('T',' ')}${e.title?' · '+e.title:''}\n\n`+`*${nbById(e.nb)?.name||''}${e.mood?' · '+MOODS[e.mood-1].n:''}${e.place?' · '+e.place:''}${e.tags.length?' · '+e.tags.map(t=>'#'+t).join(' '):''}*\n\n${e.body}\n`).join('\n');
  saveFile(`ego-journal-${dayKey(new Date())}.md`,md,'text/markdown')}
