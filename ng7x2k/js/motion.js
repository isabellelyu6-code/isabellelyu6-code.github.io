'use strict';
/* ============ 全屏页面的开和关 ============
   从点的那张卡片展开成整屏，关掉再收回那张卡片；找不到卡片就轻轻放大淡入、缩小淡出 */
let tapEl=null,tapElAt=0;
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.arch,.cd-i,.bd-line,.us-bdcard,.us-quick .button,.navgrid button,.button,button');if(t){tapEl=t;tapElAt=Date.now()}},true);
const tapFrom=()=>tapEl&&tapEl.isConnected&&Date.now()-tapElAt<900&&onScreen(tapEl)?tapEl:null;
const FULLC='inset(0px 0px 0px 0px round 0px)';
function holeOf(t,root){const r=t.getBoundingClientRect(),q=root.getBoundingClientRect(),c=getComputedStyle(t);
  return 'inset('+[r.top-q.top,q.right-r.right,q.bottom-r.bottom,r.left-q.left].map(v=>Math.max(0,v).toFixed(1)+'px').join(' ')+' round '+Math.min(parseFloat(c.borderTopLeftRadius)||0,r.height/2).toFixed(1)+'px)'}
function stageIn(root){
  const k=root._k=(root._k||0)+1,t=tapFrom();stopAnim(root);root.style.pointerEvents='';root.hidden=false;
  const done=()=>{document.body.classList.remove('opening');if(root._k===k)stopAnim(root)};
  if(calm())return;
  document.body.classList.add('opening');
  if(t)play(root,[{clipPath:holeOf(t,root),opacity:0},{opacity:1,offset:.28},{clipPath:FULLC,opacity:1}],540,'cubic-bezier(.3,.75,.15,1)').then(done);
  else play(root,[{opacity:0,transform:'scale(1.05)'},{opacity:1,transform:'none'}],380).then(done);
}
/* find: 关的时候收回到哪张卡片 */
function stageOut(root,find,after){
  const k=root._k=(root._k||0)+1,end=()=>{if(root._k!==k)return;stopAnim(root);root.hidden=true;root.style.pointerEvents='';root.replaceChildren();after&&after()};
  if(calm()||document.hidden){end();return}
  stopAnim(root);root.style.pointerEvents='none';
  const t=find&&find();
  if(t&&onScreen(t))play(root,[{clipPath:FULLC,opacity:1},{opacity:1,offset:.68},{clipPath:holeOf(t,root),opacity:0}],440,'cubic-bezier(.5,.05,.2,1)').then(end);
  else play(root,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(26px) scale(.95)'}],280,'cubic-bezier(.4,0,.8,.6)').then(end);
}
/* 换内容时滑一下：dir 1 往前，-1 往回 */
function slideIn(el,dir){if(el)play(el,[{opacity:0,transform:'translate3d('+dir*34+'px,0,0)'},{opacity:1,transform:'none'}],270).then(()=>stopAnim(el))}
