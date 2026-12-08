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
    h('div',{class:'mc-card'},mascotImg(210,'hop'),h('div',{class:'mc-t'},'被你发现啦'),h('div',{class:'mc-s'},'我们会一直在这里，守着你们的小宇宙。'),h('small',{},'轻点任意处关闭')));
  document.body.append(el);
}

/* 从某个点冒出几只小可爱，往四周飘开再消失（拆信、生日里用） */
const BUDDIES=()=>{const r=Math.random();return r<.2?{k:'pair'}:{k:ND[Math.floor(Math.random()*3)]}};
function buddyBurst(cx,cy,n){
  for(let i=0;i<(n||4);i++){
    const b=BUDDIES(),w=b.k==='pair'?66:34+Math.random()*20,img=b.k==='pair'?mascotImg(w):ndImg(b.k,Math.round(w));
    const a=-Math.PI/2+(Math.random()-.5)*2.4,d=90+Math.random()*120;
    img.classList.add('bb');img.style.cssText+=';left:'+cx+'px;top:'+cy+'px;--dx:'+Math.round(Math.cos(a)*d)+'px;--dy:'+Math.round(Math.sin(a)*d-30)+'px;--r:'+Math.round((Math.random()-.5)*50)+'deg;animation-delay:'+(i*70)+'ms';
    document.body.append(img);setTimeout(()=>img.remove(),2100+i*70);
  }
}
/* 一阵奶蛋雨：从上往下慢慢飘，晃啊晃 */
function buddyRain(host,n){
  for(let i=0;i<(n||12);i++){
    const img=ndImg(ND[i%3],26+Math.round(Math.random()*20),'rain');
    const dur=6+Math.random()*4;
    img.style.cssText+=';left:'+(Math.random()*92)+'%;animation-duration:'+dur.toFixed(1)+'s;animation-delay:'+(Math.random()*3.5).toFixed(1)+'s;--sw:'+Math.round(10+Math.random()*26)+'px';
    host.append(img);setTimeout(()=>img.remove(),(dur+4)*1000);
  }
}
/* 往下滑了以后，右下角出现「回到顶部」 */
(function(){
  const go=()=>{
    const btn=h('a',{class:'bt',href:'#',onclick:tap(()=>{const t=document.querySelector('.page-content.tab-active');if(t)t.scrollTo({top:0,behavior:'smooth'});
      const r=btn.getBoundingClientRect(),p=ndImg('angel',44,'rise');p.style.cssText+=';position:fixed;left:'+(r.left+r.width/2-22)+'px;bottom:'+(innerHeight-r.top-6)+'px;z-index:9000';document.body.append(p);setTimeout(()=>p.remove(),1700)})},h('i',{class:'f7-icons'},'chevron_up'));
    document.body.append(btn);
    const upd=()=>{const t=document.querySelector('.page-content.tab-active');btn.classList.toggle('on',!!t&&t.id!=='tab-letters'&&t.scrollTop>520)};
    document.addEventListener('scroll',upd,true);document.addEventListener('click',()=>setTimeout(upd,200),true);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
