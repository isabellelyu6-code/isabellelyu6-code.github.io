// 招牌动作：捧腹大笑、安迪～、吼啦、嘎嘎滴辣虾、点赞。动作在 models.js，嗓子在 sound.js，这里管什么时候演
const MV=Object.keys(MOVE),HAND_CUTE='卖萌';
// 让一个角色演一段；bus 用来在躲猫猫里分左右远近
function show3(o,id,k,bus,loud){if(!o)return;perform(o,k);cry(k,id,bus,k==='andy'?.12:k==='hora'?.16:.05,loud)}
let starT=0;
// 庄园里演一段，看得见的家人会跟着来
function star(k){audio();panel3(0);if(view==='hide')return star3(k);if(mode!=='walk'||view!=='manor'||starT>0||emoT>0)return;starT=1.2;show3(egg,'egg',k);bubble('egg',MOVE[k].s,MOVE[k].d);if(HS)return;
 const near=PEOPLE.filter(i=>N[i].on&&!N[i].o.mv).map(i=>[Math.hypot(N[i].x-p.x,N[i].z-p.z),i]).filter(([d,i])=>d<9&&seen2(p.x,p.z,N[i].x,N[i].z)).sort((a,b)=>a[0]-b[0]);if(!near.length)return;
 near.forEach(([d,i],n)=>setTimeout(()=>{if(mode!=='walk'||!N[i].on)return;const o=N[i];o.wt=Math.max(o.wt,MOVE[k].d+.6);show3(o.o,i,k,null,Math.max(.25,.8-n*.13));if(!n)bubble(i,STARS[i]&&k===STARS[i][0]?STARS[i][1]:MOVE[k].s,MOVE[k].d+.4)},k==='laugh'?450+n*170:900+n*120));
 const c=store.star=store.star||[];let add=0;for(const[,i]of near)if(!c.includes(i)){c.push(i);add=1}if(add){save();if(c.length>12)award('star');else setTimeout(()=>{if(mode==='walk')toast(`跟着你一起演过的家人 ${c.length}/13`,'喊一声“安迪～”，看谁会接。',2200)},3200)}}
// 每个人最爱的那一招和自己的说法
const STARS={frog:['laugh','哇哈哈哈哈哈！'],baby:['andy','安迪～（咔嚓）'],sigma:['good','……稳。'],bean:['hora','吼啦！我跳起来有你高了！'],chick:['laugh','咕哈哈哈哈！'],powder:['good','水温正好。'],mouse:['spicy','嘎嘎滴辣虾！有虾吗？'],dog:['laugh','汪哈哈哈哈哈！'],poop:['andy','安迪～我站远点喊。'],cat:['good','（歪头，点赞）'],fish:['hora','吼啦！水花满分。'],rabbit:['andy','安迪～……是不是太大声了？'],tea:['laugh','哈哈哈哈！要溢出来了！']};
// 躲猫猫里：当选手时喊出来很威风，也很危险
function star3(k){const X=HX;if(!X||X.cine||X.done||X.P.in||X.P.o.mv)return;show3(X.P.o,X.P.id,k,null,.9);if(X.net)ask({k:'ac',m:k});tell(MOVE[k].s,X.P.x,X.P.y+X.P.h+.4,X.P.z,1.8);if(X.kind!=='dodge'||X.prep>0||!X.U)return;const U=X.U;if(Math.hypot(U.x-X.P.x,U.z-X.P.z)<22&&['patrol','walk','look','check'].includes(U.st)){U.st='look';U.lt=0;U.path=findPath(X.C,U.x,U.z,X.P.x,X.P.z)||[];tell('谁在喊？',U.x,U.h+.5,U.z,1.8)}
 if(X.dare>X.tm)return;X.dare=X.tm+20;say3('喊得好。十秒之内别被抓住，就多一张奶票。',3);const r=X.run;hw(10).then(()=>{if(HX!==X||X.run!==r||X.done||X.cine)return;X.got++;X.coins.push({got:1,m:{visible:false,rotation:{}},x:999,z:999});SFX.get();tell('奶票 +1',X.P.x,X.P.y+X.P.h+.4,X.P.z,1.6);roster()})}

/* ---------- 动作面板 ---------- */
const pan=$('star');function panel3(on){if(!on&&document.activeElement&&pan.contains(document.activeElement))document.activeElement.blur();pan.hidden=!on;document.body.classList.toggle('pan',!!on);for(const b of[$('bq2'),$('bst')])b.setAttribute('aria-expanded',!!on)}
[[HAND_CUTE,()=>{panel3(0);emote()},'Q'],...MV.map((k,i)=>[MOVE[k].n,()=>star(k),String(i+1)])].forEach(([t,f,k],i)=>{const b=btn(t,f);if(!i)b.id='bcute';if(!TOUCH)b.append(el('small',k));pan.append(b)});
const tog=e=>{e.preventDefault();e.stopPropagation();audio();if(view==='hide'&&(!HX||HX.cine||HX.done))return;$('bcute').hidden=view==='hide';panel3(pan.hidden)};$('bq2').onclick=tog;$('bst').onclick=tog;
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!$('box').hidden)return;const hide=view==='hide';if(mode!=='walk'&&!hide)return;if(/^Digit[1-5]$/.test(e.code)){e.preventDefault();star(MV[e.code[5]-1])}else if(e.code==='KeyT'){e.preventDefault();tog(e)}else if(e.code==='Escape'&&!pan.hidden)panel3(0)});
addEventListener('pointerdown',e=>{if(!pan.hidden&&!pan.contains(e.target)&&!e.target.closest('#bq2,#bst,#hxst3'))panel3(0)},true);

/* ---------- 平时也会自己来一段 ---------- */
let stAmb=7,lolT=-9;function starFrame(dt){starT=Math.max(0,starT-dt);if(!pan.hidden&&(mode!=='walk'&&view!=='hide'||!$('box').hidden||view==='hide'&&(!HX||HX.cine)))panel3(0);$('bst').hidden=TOUCH||mode!=='walk'||view!=='manor'||!$('box').hidden;
 if((stAmb-=dt)>0||CALM)return;stAmb=9+Math.random()*8;
 if(mode==='title'&&view!=='hide'){const L=Object.keys(SEAT).filter(i=>SEAT[i].o.visible),i=L[Math.random()*L.length|0];if(i)perform(SEAT[i].o,STARS[i]?STARS[i][0]:'andy')}
 else if(mode==='walk'&&view==='manor'&&!HS&&!BU&&$('box').hidden){const L=PEOPLE.filter(i=>N[i].on&&!N[i].o.mv&&Math.hypot(N[i].x-p.x,N[i].z-p.z)<9&&seen2(p.x,p.z,N[i].x,N[i].z)),i=L[Math.random()*L.length|0];if(i){const[k,s]=STARS[i];N[i].wt=Math.max(N[i].wt,MOVE[k].d+.5);show3(N[i].o,i,k,null,.4);bubble(i,s,MOVE[k].d+.3)}}}
// 台词里笑了、喊了，人就真的笑、真的喊
function starLine(o,i,t){const k=/安迪/.test(t)?'andy':/吼啦/.test(t)?'hora':/辣虾/.test(t)?'spicy':/哈哈/.test(t)?'laugh':'';if(!k||CALM)return;perform(o,k);if(T-lolT>7||k!=='laugh'){lolT=T;cry(k,i,null,.05,.55)}}

/* ---------- 设置里的“自己的音乐” ---------- */
function bgmRow(){const w=el('div','','seg'),f=document.createElement('input'),m=el('p','','hintp'),n=el('span');f.type='file';f.accept='audio/*,.mp3,.m4a,.ogg,.wav,.flac';f.hidden=true;const draw=()=>{n.textContent=ownB?ownB.name.slice(0,18):'';del.hidden=!ownB};const pick=btn('选一个音乐文件',()=>f.click()),del=btn('换回主题曲',async()=>{await ownSet(null);m.textContent='换回原来的主题曲了。';draw()});
 f.onchange=async()=>{const q=f.files[0];if(!q)return;m.textContent='正在读取……';try{const k=await ownSet(q);m.textContent=k?'好了，全游戏都会放这首。文件只存在这台设备上，不会上传。':'好了，这次打开期间会放这首。这个浏览器不让保存，下次要重新选。'}catch(e){m.textContent=e.message==='big'||e.message==='long'?'文件太大了，请选 30MB、10 分钟以内的。':'这个文件读不出来，换成 mp3 或 m4a 试试。'}f.value='';draw()};
 w.append(n,pick,del,f);draw();const d=el('div');d.append(row('背景音乐',w),m);m.textContent='默认是本作的原创主题曲。也可以换成你自己手机或电脑里的歌。';return d}

/* ---------- 镜头不穿模：挤到镜头跟前、或者正好夹在镜头和自己中间的人，这一帧先不画 ---------- */
const chA=V(),chB=V();function camHide(sc,c){const L=[];let me=null,all=null;if(view==='hide'){if(!HX||HX.cine||!HX.P)return L;me=HX.P.o;all=Object.values(HX.H).map(h=>h.o);if(HX.U)all.push(HX.U.o)}else if(view==='manor'&&sc===manor&&(mode==='walk'||npc&&N[npc])){me=mode!=='walk'?N[npc].o:fp===1?null:egg;all=PEOPLE.filter(i=>N[i].on).map(i=>N[i].o);if(mode!=='walk')all.push(egg)}else return L;
 const P=c.position;if(me)chB.set(me.position.x-P.x,0,me.position.z-P.z);const l=me?chB.length():0;if(l)chB.divideScalar(l);for(const o of all){if(!o.visible||o===me)continue;chA.set(o.position.x-P.x,0,o.position.z-P.z);const d=chA.length(),R0=o.h*o.scale.x*.36,top=o.position.y+o.h*o.scale.x+.25,f=l?chA.dot(chB):0;if(P.y<top&&P.y>o.position.y-.2&&d<R0+.35||l&&P.y<top+.6&&f>0&&f<Math.min(l-.2,2)&&d<2.1&&Math.sqrt(Math.max(0,d*d-f*f))<R0*.95){o.visible=false;L.push(o)}}return L}

/* ---------- 证词永远在证据栏上面 ---------- */
if(window.ResizeObserver)new ResizeObserver(()=>{const h=$('dock').offsetHeight;if(h)$('deb').style.setProperty('--dk',h+'px')}).observe($('dock'));

/* ---------- 第一下碰到屏幕或键盘，音乐就响 ---------- */
for(const t of['pointerdown','keydown','touchend'])addEventListener(t,()=>{if(!AC||AC.state!=='running')audio()},{capture:true,passive:true});
