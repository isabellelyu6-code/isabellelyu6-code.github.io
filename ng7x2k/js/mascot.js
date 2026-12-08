/* ============ 两个小可爱：藏在几个角落里的彩蛋 ============ */
const MASCOT_SAY=['今天也要开心哦','我们一直都在这里','牵好手，不要松开','你们刚刚笑了，我看到了','记得好好吃饭','想你们了','再往回翻翻，还有好多回忆','抱一下吧','不管多远，都会一起的'];
const mascotImg=(w,cls)=>h('img',{class:'mc-img '+(cls||''),src:'img/mascot.png',alt:'',draggable:false,style:'width:'+w+'px'});
const ndImg=(k,w,cls)=>h('img',{class:'mc-img nd '+(cls||''),src:'img/nd-'+k+'.png',alt:'',draggable:false,style:'width:'+w+'px'});
const ND=['idle','heart','angel'];
function mascotHop(img){img.classList.remove('hop');void img.offsetWidth;img.classList.add('hop')}
/* 页面最底下探出头的两个小可爱，点一下会跳，说一句话 */
function mascotFoot(opt){
  opt=opt||{};const img=mascotImg(opt.w||64,opt.faint?'faint':'');
  const box=h('div',{class:'mc-foot'+(opt.faint?' faint':'')},img);
  if(opt.nd)box.append(ndImg(opt.nd,Math.round((opt.w||64)*.62),opt.faint?'faint':''));
  box.onclick=()=>{mascotHop(img);toast(MASCOT_SAY[Math.floor(Math.random()*MASCOT_SAY.length)]);
    const k=ND[Math.floor(Math.random()*3)],p=ndImg(k,46,'rise');p.style.left=(30+Math.random()*40)+'%';box.append(p);setTimeout(()=>p.remove(),1700)};
  return box;
}
/* 连点五下设置顶上的名字卡片：他们跳出来 */
function mascotParty(){
  const el=h('div',{class:'mc-party',onclick:()=>{el.classList.add('bye');setTimeout(()=>el.remove(),400)}},
    h('div',{class:'mc-card'},mascotImg(190,'hop'),h('div',{class:'mc-nd'},ND.map((k,i)=>ndImg(k,62,'bob b'+i))),h('div',{class:'mc-t'},'被你发现啦'),h('div',{class:'mc-s'},'我们会一直在这里，守着你们的小宇宙。'),h('small',{},'轻点任意处关闭')));
  document.body.append(el);
}
