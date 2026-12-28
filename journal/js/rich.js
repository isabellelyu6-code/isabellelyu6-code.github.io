/* ---------- the writing box: what you see is what you get ----------
   The diary is still stored as plain text with ## / ** / == / - , so nothing about the saved format changes.
   #edText (a hidden textarea) keeps that text; #edRich shows it formatted. One <div class="l"> per line.
   Safety: a diary is only opened here if text → formatted → text gives back exactly the same characters; otherwise the plain box is used. */
const RICH={on:false,last:null,comp:false,sel:null};
const rEsc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const PRE_RE=/^(#{1,3}[ \t]+|[ \t]*[-•·][ \t]+)/;
/* text → runs {t,b,m}; s = where each character stood in the text (to keep the caret in place) */
function rInline(t,b=false,m=false,at=0){const out=[],re=/\*\*([^*\n]+?)\*\*|==([^=\n]+?)==/g;let i=0,x;const push=(s,p)=>{if(s)out.push({t:s,b,m,at:p})};
  while((x=re.exec(t))){if(x[1]!==undefined?b:m)continue;push(t.slice(i,x.index),at+i);out.push(...(x[1]!==undefined?rInline(x[1],true,m,at+x.index+2):rInline(x[2],b,true,at+x.index+2)));i=x.index+x[0].length}
  push(t.slice(i),at+i);return out}
function rLine(l){const x=PRE_RE.exec(l),p=x?x[1]:'';return {p,runs:rInline(l.slice(p.length))}}
const rMerge=R=>{const o=[];for(const r of R){if(!r.t)continue;const q=o[o.length-1];if(q&&q.b===r.b&&q.m===r.m)q.t+=r.t;else o.push({t:r.t,b:r.b,m:r.m})}return o};
function rSer(R,b=false,m=false){R=rMerge(R);let s='';for(let i=0;i<R.length;){const r=R[i];const ext=k=>{let j=i;while(j<R.length&&R[j][k])j++;return j};
    const eb=!b&&r.b?ext('b'):0,em=!m&&r.m?ext('m'):0;if(eb&&eb>=em){s+='**'+rSer(R.slice(i,eb),true,m)+'**';i=eb}else if(em){s+='=='+rSer(R.slice(i,em),b,true)+'==';i=em}else{s+=r.t;i++}}return s}
const rMd=L=>L.map(l=>l.p+rSer(l.runs)).join('\n');
const rText=l=>l.runs.map(r=>r.t).join('');
const rHtml=R=>rMerge(R).map(r=>{let h=rEsc(r.t);if(r.m)h='<mark>'+h+'</mark>';if(r.b)h='<b>'+h+'</b>';return h}).join('')||'<br>';
const rDiv=l=>`<div class="l${l.p?(l.p[0]==='#'?' h':' li'):''}"${l.p?` data-p="${rEsc(l.p)}"`:''}>${rHtml(l.runs)}</div>`;
const rSafe=v=>!/[\r\u200b]/.test(v)&&rMd(v.split('\n').map(rLine))===v;
/* read the box back into lines; also says where given points (node, offset) are, and whether the browser left something untidy */
function rRead(root,pts=[]){const L=[];let cur=null,messy=false;const pos=pts.map(()=>null);
  const start=el=>{cur={p:el&&el.dataset&&el.dataset.p||'',runs:[],n:0};L.push(cur)};
  const mark=(node,off)=>pts.forEach((p,i)=>{if(p&&p.n===node&&p.o===off&&!pos[i])pos[i]={l:Math.max(0,L.length-1),o:cur?cur.n:0}});
  const inl=(n,b,m,last)=>{if(n.nodeType===3){const raw=n.data;const t=raw.replace(/\u200b/g,'');pts.forEach((p,i)=>{if(p&&p.n===n&&!pos[i])pos[i]={l:L.length-1,o:cur.n+raw.slice(0,p.o).replace(/\u200b/g,'').length}});
      const parts=t.split('\n');parts.forEach((s,i)=>{if(i){messy=true;start(null)}if(s){cur.runs.push({t:s,b,m});cur.n+=s.length}});return}
    if(n.nodeType!==1)return;const tag=n.tagName;
    if(tag==='BR'){if(!last){messy=true;start(null)}return}
    if(/^(DIV|P|H[1-6]|LI|UL|OL|BLOCKQUOTE)$/.test(tag)){messy=true;if(cur.n||cur.used)start(n);kids(n,b,m);cur.used=true;return}
    const B=b||tag==='B'||tag==='STRONG',M=m||tag==='MARK';if(!/^(B|STRONG|MARK)$/.test(tag))messy=true;kids(n,B,M,last)};
  const kids=(n,b,m,last=true)=>{const c=[...n.childNodes];c.forEach((k,i)=>{mark(n,i);inl(k,b,m,last&&i===c.length-1)});mark(n,c.length)};
  let loose=false;const top=[...root.childNodes];top.forEach((n,i)=>{const block=n.nodeType===1&&/^(DIV|P|H[1-6]|LI|UL|OL|BLOCKQUOTE)$/.test(n.tagName);
    if(block){loose=false;mark(root,i);start(n);pts.forEach((p,j)=>{if(p&&p.n===root&&p.o===i&&pos[j])pos[j].l=L.length-1});if(!n.classList.contains('l'))messy=true;kids(n,false,false)}
    else if(n.nodeType===3||n.nodeType===1){messy=true;if(!loose){start(null);loose=true}mark(root,i);inl(n,false,false,i===top.length-1)}});
  if(!L.length){L.push({p:'',runs:[],n:0});messy=true}
  pts.forEach((p,i)=>{if(p&&!pos[i])pos[i]={l:L.length-1,o:rText(L[L.length-1]).length}});
  return {L,pos,messy}}
const rBox=()=>$('#edRich');
function rSelPts(){const s=getSelection(),b=rBox();if(!s||!s.rangeCount||!b||!b.contains(s.anchorNode)||!b.contains(s.focusNode))return null;const r=s.getRangeAt(0);return [{n:r.startContainer,o:r.startOffset},{n:r.endContainer,o:r.endOffset}]}
function rPoint(l,o){const b=rBox(),el=b.children[Math.min(l,b.children.length-1)];if(!el)return [b,0];const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,last=null;while((n=w.nextNode())){const z=n.data.replace(/\u200b/g,'').length;if(o<=z&&(z||!o))return [n,z===n.data.length?o:n.data[0]==='\u200b'?o+1:o];o-=z;last=n}return last?[last,last.data.length]:[el,0]}
function rCaret(a,b=a){const s=getSelection(),r=document.createRange(),p=rPoint(a.l,a.o),q=rPoint(b.l,b.o);try{r.setStart(p[0],p[1]);r.setEnd(q[0],q[1]);s.removeAllRanges();s.addRange(r)}catch(e){}RICH.sel=[a,b]}
function rBlank(L){const b=rBox();b.classList.toggle('blank',L.length===1&&!L[0].p&&!rText(L[0]))}
function rDraw(L){const b=rBox();b.innerHTML=L.map(rDiv).join('');rBlank(L)}
/* keep the caret above the keyboard and below the top bar */
function rShow(){const s=getSelection();if(!s.rangeCount)return;const r=s.getRangeAt(0).cloneRange();let c=r.getClientRects()[0];if(!c){const n=s.focusNode;const el=n&&(n.nodeType===1?n:n.parentElement);c=el&&el.getBoundingClientRect()}if(!c)return;
  const vv=window.visualViewport,bot=(vv?vv.offsetTop+vv.height:innerHeight)-(document.body.classList.contains('kbopen')?24:innerWidth<900?76:24),sc=innerWidth<900?null:$('#edBody');const lim=sc?Math.min(bot,sc.getBoundingClientRect().bottom-16):bot;
  const d=Math.min(c.bottom,c.top+34)-lim;if(d>0)sc?sc.scrollBy(0,d):scrollBy(0,d)}
/* the text changed in the box: store it */
function rStore(L){const ta=$('#edText'),v=rMd(L);RICH.last=v;ta.value=v;S.ed.body=v;rBlank(L);histSync();touch()}
function richInput(ev){if(!S.ed)return;const composing=RICH.comp||ev&&ev.isComposing,pts=rSelPts()||[],R=rRead(rBox(),pts),L=R.L;let [a,b]=R.pos,redraw=R.messy&&!composing,out=false;
  if(!composing&&a&&b&&a.l===b.l&&a.o===b.o){const l=L[a.l];
    /* typing "## " or "- " at the start of a line, or closing ** / ==, turns into the real thing at once */
    if(!l.p&&l.runs[0]&&!l.runs[0].b&&!l.runs[0].m){const x=PRE_RE.exec(l.runs[0].t);if(x&&a.o>=x[1].length){l.p=x[1];l.runs[0].t=l.runs[0].t.slice(x[1].length);a={l:a.l,o:a.o-x[1].length};b=a;redraw=true}}
    let base=0;const nr=[];let o=a.o;for(const r of l.runs){const len=r.t.length;if(r.b||r.m||!/\*\*|==/.test(r.t)){nr.push(r);base+=len;continue}
      const P=rInline(r.t);if(P.length===1&&!P[0].b&&!P[0].m){nr.push(r);base+=len;continue}
      redraw=true;{const z=P[P.length-1];if(a.o===base+len&&(z.b||z.m))out=true}if(a.o>base){const c=a.o-base;let k=0;for(const q of P)for(let i=0;i<q.t.length;i++)if(q.at+i<c)k++;o-=Math.min(c,len)-k}nr.push(...P);base+=len}
    l.runs=nr;if(o!==a.o){a={l:a.l,o};b=a}}
  if(redraw){rDraw(L);if(a)rCaret(a,b);if(out)rOut()}else if(a)RICH.sel=[a,b];
  rStore(L)}
/* put the caret just behind a bold / highlighted piece, so what is typed next is normal text (an invisible character holds the place; it is never stored) */
function rOut(){const s=getSelection();let n=s.focusNode;while(n&&n.parentElement&&!n.parentElement.classList.contains('l'))n=n.parentElement;if(!n||!n.parentElement)return;const z=document.createTextNode('\u200b');n.after(z);const r=document.createRange();r.setStart(z,1);r.collapse(true);s.removeAllRanges();s.addRange(r)}
/* change the text by lines: fn gets the lines and the selection and returns the new caret(s) */
function rEdit(fn){const pts=rSelPts(),R=rRead(rBox(),pts||[]);let [a,b]=pts?R.pos:RICH.sel||[];const L=R.L;const end={l:L.length-1,o:rText(L[L.length-1]).length};a=a||end;b=b||a;const cl=p=>({l:Math.min(p.l,L.length-1),o:Math.min(p.o,rText(L[Math.min(p.l,L.length-1)]).length)});a=cl(a);b=cl(b);
  EH.burst=false;const r=fn(L,a,b);if(!r)return;rDraw(L);rBox().focus({preventScroll:true});rCaret(...r);rStore(L);EH.burst=false;rShow()}
const rCut=(R,a,b)=>{const o=[];let i=0;for(const r of R){const s=Math.max(a-i,0),e=Math.min(b-i,r.t.length);if(e>s)o.push({t:r.t.slice(s,e),b:r.b,m:r.m});i+=r.t.length}return o};
function rDel(L,a,b){if(a.l===b.l&&a.o===b.o)return;L[a.l].runs=[...rCut(L[a.l].runs,0,a.o),...rCut(L[b.l].runs,b.o,1e9)];L.splice(a.l+1,b.l-a.l)}
function richInsert(txt){txt=txt.replace(/\r\n?/g,'\n').replace(/\u200b/g,'');rEdit((L,a,b)=>{rDel(L,a,b);const l=L[a.l],tail=rCut(l.runs,a.o,1e9),head=rCut(l.runs,0,a.o),P=txt.split('\n');
    const f=!l.p&&!a.o?rLine(P[0]):{p:l.p,runs:rInline(P[0])};l.p=f.p;l.runs=[...head,...f.runs];const add=P.slice(1).map(rLine);L.splice(a.l+1,0,...add);const e=a.l+add.length,o=rText(L[e]).length;L[e].runs=[...L[e].runs,...tail];return [{l:e,o}]})}
function richFmt(k){if(k==='h'||k==='li')return rEdit((L,a,b)=>{const S1=L.slice(a.l,b.l+1),is=l=>k==='h'?l.p[0]==='#':!!l.p&&l.p[0]!=='#',on=S1.every(is);S1.forEach(l=>{l.p=on?'':is(l)?l.p:k==='h'?'## ':'- '});return [a,b]});
  const f=k==='b'?'b':'m',pts=rSelPts(),q=pts?rRead(rBox(),pts).pos:RICH.sel;const none=!q||q[0].l===q[1].l&&q[0].o===q[1].o;
  if(none){if(k==='b'){rBox().focus({preventScroll:true});if(!pts&&q)rCaret(q[0]);document.execCommand('styleWithCSS',false,false);document.execCommand('bold');return}return toast('先选中要高亮的字')}
  rEdit((L,a,b)=>{const seg=(i)=>[i===a.l?a.o:0,i===b.l?b.o:1e9];let on=true;for(let i=a.l;i<=b.l;i++)for(const r of rCut(L[i].runs,...seg(i)))if(!r[f])on=false;
    for(let i=a.l;i<=b.l;i++){const [x,y]=seg(i),R=L[i].runs;L[i].runs=[...rCut(R,0,x),...rCut(R,x,y).map(r=>({...r,[f]:!on})),...rCut(R,y,1e9)]}return [a,b]})}
function richBefore(ev){const t=ev.inputType;if(ev.isComposing||RICH.comp)return;
  if(t==='historyUndo'||t==='historyRedo'){ev.preventDefault();histGo(t==='historyUndo'?-1:1)}
  else if(t==='formatBold'){ev.preventDefault();richFmt('b')}
  else if(/^format/.test(t)||t==='insertFromDrop'){ev.preventDefault()}
  else if(t==='insertParagraph'||t==='insertLineBreak'){ev.preventDefault();rEdit((L,a,b)=>{rDel(L,a,b);const l=L[a.l];if(l.p&&l.p[0]!=='#'&&!rText(l)){l.p='';return [{l:a.l,o:0}]}
      const n={p:l.p&&l.p[0]!=='#'?l.p:'',runs:rCut(l.runs,a.o,1e9)};if(!a.o&&l.p[0]==='#'){L.splice(a.l,0,{p:'',runs:[]})}else{l.runs=rCut(l.runs,0,a.o);L.splice(a.l+1,0,n)}return [{l:a.l+1,o:0}]})}
  else if(t==='deleteContentBackward'){{const s=getSelection(),n=s.focusNode;if(s.isCollapsed&&n&&n.nodeType===3&&n.data==='\u200b'&&n.previousSibling){const q=n.previousSibling;n.remove();const r=document.createRange();r.selectNodeContents(q);r.collapse(false);s.removeAllRanges();s.addRange(r)}}const p=rSelPts();if(!p)return;const R=rRead(rBox(),p),[a,b]=R.pos;if(a.l===b.l&&a.o===b.o&&!a.o&&R.L[a.l].p){ev.preventDefault();rEdit(L=>{L[a.l].p='';return [a]})}}}
/* show the text in #edText if it was changed from outside (undo, dictation, text recognition…) */
function richSync(){if(!RICH.on)return;const v=$('#edText').value;if(v===RICH.last)return;RICH.last=v;rDraw(v.split('\n').map(rLine))}
function richSet(on){RICH.on=on;$('#edWrap').classList.toggle('rich',on);RICH.last=null;RICH.sel=null;RICH.comp=false;const b=$('#pvBtn');if(b){b.textContent=on?'原文':'排版';b.title=on?'看带符号的原文':'回到排版'}if(on)richSync()}
function richOpen(){let raw=false;try{raw=localStorage.getItem('lyra-raw')==='1'}catch(e){}richSet(!raw&&rSafe($('#edText').value));const b=rBox();
  b.addEventListener('beforeinput',richBefore);b.addEventListener('compositionstart',()=>{RICH.comp=true});b.addEventListener('compositionend',()=>{RICH.comp=false;setTimeout(()=>{if(RICH.on&&S.ed&&b.isConnected&&!RICH.comp)richInput()},0)});
  b.addEventListener('paste',e=>{e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData('text/plain');if(t)richInsert(t)});
  b.addEventListener('copy',rCopy);b.addEventListener('cut',e=>{if(rCopy(e))rEdit((L,a,b)=>{rDel(L,a,b);return [a]})})}
function rCopy(e){const p=rSelPts();if(!p)return false;const {L,pos:[a,b]}=rRead(rBox(),p);if(a.l===b.l&&a.o===b.o)return false;const out=[];for(let i=a.l;i<=b.l;i++){const x=i===a.l?a.o:0,y=i===b.l?b.o:1e9;out.push((x?'':L[i].p[0]==='#'?'':L[i].p)+rCut(L[i].runs,x,y).map(r=>r.t).join(''))}e.preventDefault();e.clipboardData.setData('text/plain',out.join('\n'));return true}
/* tapping a toolbar button must not take the selection away */
$('#edTools').addEventListener('mousedown',e=>{if(RICH.on&&e.target.closest('.fmt'))e.preventDefault()});

function richHist(d){const ta=$('#edText'),from=d<0?EH.u:EH.r,to=d<0?EH.r:EH.u;if(!from.length)return;const st=from.pop();to.push({v:ta.value,s:{r:RICH.sel}});
  EH.busy=true;ta.value=st.v;EH.last=st.v;EH.burst=false;clearTimeout(EH.t);S.ed.body=st.v;richSync();EH.busy=false;rBox().focus({preventScroll:true});const L=st.v.split('\n'),q=st.s&&st.s.r&&st.s.r[1];
  const l=q?Math.min(q.l,L.length-1):L.length-1;rCaret({l,o:q?Math.min(q.o,rText(rLine(L[l])).length):rText(rLine(L[l])).length});touch();histBtns();rShow()}
