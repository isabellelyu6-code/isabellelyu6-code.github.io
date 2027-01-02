// 设置、暂停菜单、对话回看与快进、新手引导、奖杯、选案、谢幕、自动画质
const el=(t,x='',c='')=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e},btn=(t,f,c='')=>{const b=el('button',t,c);b.onclick=()=>{audio();f(b)};return b};
/* ========== 设置 ========== */
const SKEY='naijia-set',SET={mus:6,sfx:8,mute:false,text:1,cam:5,inv:false,shake:true,q:'auto',big:false};
try{const d=JSON.parse(localStorage.getItem(SKEY))||{};for(const k in SET)if(typeof d[k]===typeof SET[k])SET[k]=d[k];SET.mus=clamp(SET.mus,0,10);SET.sfx=clamp(SET.sfx,0,10);SET.cam=clamp(SET.cam,1,10);SET.text=clamp(SET.text|0,0,3);if(!['auto','high','low'].includes(SET.q))SET.q='auto'}catch{}
const textRate=()=>[20,36,70,9999][SET.text],camRate=()=>SET.cam/5;
function applySet(){VOL.mus=SET.mus;VOL.sfx=SET.sfx;mute=SET.mute;volume();document.body.classList.toggle('big',SET.big);if(R&&mode!=='load'){lvl=SET.q==='low'?3:0;quality()}try{localStorage.setItem(SKEY,JSON.stringify(SET))}catch{}}
function row(name,ctl){const r=el('div','','row');r.append(el('span',name),ctl);return r}
function pickRow(name,k,L){const g=el('div','','seg');L.forEach(([v,t])=>{const b=btn(t,()=>{SET[k]=v;applySet();[...g.children].forEach(q=>q.classList.toggle('on',q===b));SFX.tick()});b.classList.toggle('on',SET[k]===v);b.setAttribute('aria-label',name+' '+t);g.append(b)});return row(name,g)}
function slideRow(name,k,a,b){const i=document.createElement('input');i.type='range';i.min=a;i.max=b;i.value=SET[k];i.setAttribute('aria-label',name);const o=el('b',String(SET[k])),w=el('div','','slide');i.oninput=()=>{SET[k]=+i.value;o.textContent=i.value;applySet()};i.onchange=()=>SFX.get();w.append(i,o);return row(name,w)}
function settings(back){const b=sub('设置',back);b.append(slideRow('音乐','mus',0,10),bgmRow(),slideRow('音效','sfx',0,10),pickRow('静音','mute',[[false,'关'],[true,'开']]),pickRow('文字速度','text',[[0,'慢'],[1,'普通'],[2,'快'],[3,'直接显示']]),pickRow('文字大小','big',[[false,'标准'],[true,'大']]),slideRow('转视角的速度','cam',1,10),pickRow('上下视角反转','inv',[[false,'关'],[true,'开']]),pickRow('画面震动','shake',[[true,'开'],[false,'关']]),pickRow('画质','q',[['auto','自动'],['high','高'],['low','省电']]));
 const D=document,r=D.documentElement;if(r.requestFullscreen&&D.fullscreenEnabled)b.append(row('全屏',btn(D.fullscreenElement?'退出全屏':'进入全屏',q=>{const f=D.fullscreenElement?D.exitFullscreen():r.requestFullscreen();f&&f.then(()=>q.textContent=D.fullscreenElement?'退出全屏':'进入全屏').catch(()=>{})})));
 b.append(el('p','画质选“自动”时，卡顿会自己降低清晰度。设置只存在这台设备上。','hintp'))}

/* ========== 画质 ========== */
let lvl=0,pfN=0,pfT=0,pfC=3,halfS=0;
function quality(){size();const sh=lvl<4;R.shadowMap.autoUpdate=lvl<2;R.shadowMap.needsUpdate=true;if(mlight)mlight.castShadow=sh;if(spotL)spotL.castShadow=sh}
// 先减后期和阴影，清晰度最后才动，而且不会掉到发糊
const pixel=()=>{const d=devicePixelRatio||1;return SET.q==='high'?Math.min(2.5,Math.max(d,1.5)):Math.min(d,2)*[1,1,.9,.82,.75][lvl]};
function perf(raw){if(lvl>=2&&lvl<4&&(halfS^=1))R.shadowMap.needsUpdate=true;if(SET.q!=='auto'||document.hidden||!$('box').hidden||raw>.4||mode==='load')return;if((pfC-=raw)>0)return;pfN++;pfT+=raw;if(pfT<2)return;const ms=pfT/pfN*1000;pfN=pfT=0;if(ms>27&&lvl<4){lvl++;quality();pfC=1.5}}

/* ========== 暂停菜单 ========== */
const canMenu=()=>$('box').hidden&&!busy&&view!=='vig'&&$('boom').hidden&&!['title','load'].includes(mode)&&!rolling;
function sub(t,back){const b=overlay(t),h=$('box').querySelector('header');if(back)h.append(btn('返回',back));h.append(btn('关上',hideBox));return b}
function menu(){if(!canMenu())return;if(document.pointerLockElement)document.exitPointerLock();if(S)save();const b=sub('暂停'),g=el('div','','menu');const go=(t,f,c)=>g.append(btn(t,f,c));go('继续',hideBox,'go2');if(S&&!wolfOn&&!HS)go('存档',()=>{hideBox();saves()});if(HS&&!NET)go('重新开始',()=>{hideBox();const{kind,mi,lv,who}=HX;kind==='hunt'?huntGame(mi,lv,who):kind==='dodge'?dodgeGame(mi,lv,who):0});if(LOGS.length&&!HS)go('对话回看',()=>history2(menu2));go('操作说明',()=>help(menu2));go('奖杯',()=>trophies(menu2));go('设置',()=>settings(menu2));go('回到标题',()=>{hideBox();if(S)save();wolfOn=false;toTitle()},'red');b.append(el('p',S?phase(S)+'。进度已经存好。':NET?'联机进行中，时间不会停。回到标题就会离开房间。':HS?'躲猫猫进行中，时间已经停住。':'狼人杀进行中，回到标题就算放弃这一局。','hintp'),g);g.firstChild.focus()}
const menu2=()=>{hideBox();menu()};
function help(back){const b=sub('操作说明',back),t=document.createElement('table');t.className='keys';(TOUCH?[['左边摇杆','走路'],['拖动画面','转视角'],['点地板或点人','自动走过去'],['跳','跳起来，能够到高处的奶酪'],['滚','切换翻滚加速'],['演','卖萌、捧腹大笑、安迪～、吼啦等招牌动作'],['右下黄色按钮','问话、调查、捡东西']]:[['W A S D / 方向键','走路'],['点地板或点人','自动走过去'],['拖动画面','转视角'],['空格','跳'],['Shift','翻滚加速'],['E','问话、调查、捡东西'],['Q','卖萌'],['1 到 5 / T','招牌动作：捧腹大笑、安迪～、吼啦、嘎嘎滴辣虾、点赞'],['V','换视角：越肩、俯视、第一人称'],['Tab / M','档案 / 平面图'],['Esc','暂停'],['对白中 A / F / L','自动播放 / 快进 / 回看'],['庭审中 方向键 空格','换证据和证词 / 反驳']]).forEach(([a,c])=>{const r=t.insertRow();r.append(el('th',a),el('td',c))});b.append(t);b.append(el('h3','躲猫猫'));const t2=document.createElement('table');t2.className='keys';(TOUCH?[['左半边拖动','走路，推到底就是跑'],['右半边拖动','转视角'],['翻找 / 躲进','按住右下大按钮'],['吼一声','附近的人会露出马脚'],['奶酪','奶鼠闻到就忍不住'],['丢石子','把猎人引开'],['演','当选手时喊一声“安迪～”，十秒没被抓就多一张奶票']]:[['鼠标','转视角'],['W A S D / Shift','走路 / 跑'],['按住 E 或左键','翻找、躲进去'],['C','蹲下，脚步更轻'],['Q','当猎人：吼一声　当选手：丢石子'],['R / F','奶酪诱饵 / 手电筒'],['1 到 5','招牌动作。当选手时喊完十秒没被抓，多一张奶票']]).forEach(([a,c])=>{const r=t2.insertRow();r.append(el('th',a),el('td',c))});b.append(t2);b.append(el('h3','怎么破案'),howList())}
function howList(){const o=document.createElement('ol');o.className='how';['先听一轮证词，黄字是可以反驳的地方。','从下面选一张和它矛盾的证据。',(TOUCH?'点':'点击')+'那句黄字。选错会少一格信任，用完也能继续，只影响评级。','听不懂就点“追问”，卡住了就点“提示”。'].forEach(t=>o.append(el('li',t)));return o}

/* ========== 对话回看、自动、快进 ========== */
const LOGS=[],SEEN=new Set();let seenDirty=false,isSeen=false,ff=false,au=false,ffT=0,auT=0;
try{(localStorage.getItem('naijia-seen')||'').split(',').forEach(x=>x&&SEEN.add(x))}catch{}
const hash=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)};
function logLine(w,t){LOGS.push([w,t]);if(LOGS.length>160)LOGS.shift()}
function onLine(w,t){logLine(w,t);if(wolfOn){isSeen=true;return}const h=hash(w+t);isSeen=SEEN.has(h);if(!isSeen){SEEN.add(h);seenDirty=true}}
function saveSeen(){if(!seenDirty)return;seenDirty=false;try{localStorage.setItem('naijia-seen',[...SEEN].join(','))}catch{}}
function talkUi(){$('ta').classList.toggle('on',au);$('tf').classList.toggle('on',ff);$('tf').disabled=!isSeen&&!ff}
function talkStep(dt){if($('talk').hidden)return;const wait=$('opts').children.length||asking;if(ff){if(!isSeen||wait){ff=false;if(wait&&shown<full.length){shown=full.length;fill()}talkUi();return}if((ffT-=dt)<0){ffT=.06;shown=full.length;fill();advance()}return}if(au&&shown>=full.length&&!wait){if((auT+=dt)>1+full.length*.06){auT=0;advance()}}else auT=0}
function history2(back){const b=sub('对话回看',back),d=el('div','','hist');LOGS.forEach(([w,t],i)=>{const r=el('div');if(i&&LOGS[i-1][0]===w)r.className='same';r.append(face(w),el('b',CAST[w].n),el('p',t));d.append(r)});b.append(d);d.scrollTop=1e6}
$('tl').onclick=e=>{e.stopPropagation();if($('box').hidden)history2()};$('ta').onclick=e=>{e.stopPropagation();au=!au;auT=0;talkUi();$('ta').blur()};$('tf').onclick=e=>{e.stopPropagation();ff=!ff&&isSeen;talkUi();$('tf').blur()};

/* ========== 新手引导和委托栏 ========== */
let tuS=0,tuA=null,sideT=0;const tuSteps=()=>[[TOUCH?'推左边的摇杆走一走，或者点地板':'按 W A S D 走一走，或者点地板',()=>Math.hypot(p.x-tuA[0],p.z-tuA[1])>3.5],[TOUCH?'拖动画面，转转视角':'按住鼠标拖动画面，转转视角',()=>Math.abs(orbit-tuA[2])>.45],[TOUCH?'点“跳”，跳一下':'按空格，跳一下',()=>!p.on],[TOUCH?'走近一位家人，点“问话”':'走近一位家人，按 E 问话',()=>S.talked.length>0]];
function side(dt){if((sideT-=dt)>0)return;sideT=.15;const e=$('side'),on=mode==='walk'&&S&&$('box').hidden&&view==='manor';let L=[];if(on){if(S.ph==='free'&&!store.tut&&S.ch===0){const q=tuSteps();if(!tuA)tuA=[p.x,p.z,orbit];if(q[tuS][1]()){tuS++;tuA=[p.x,p.z,orbit];SFX.get()}if(tuS>=q.length){store.tut=1;save()}else L=[['怎么玩 '+(tuS+1)+'/4',q[tuS][0]]]}
  else if(S.ph==='inv'&&(store.tut||0)<2){if(S.ev.length>2){store.tut=2;save()}else L=[['怎么搜证','黄色光圈是线索，家人也会提供证词。跟着“线索”箭头走就好。']]}
  else if(S.ph==='free')L=questList()}
 e.hidden=!L.length;const k=L.join('|');if(e.dataset.k!==k){e.dataset.k=k;e.innerHTML='';L.forEach(([a,c])=>{const r=el('div');r.append(el('b',a),el('span',c));e.append(r)})}}
function debateHelp(){if(store.td)return;store.td=1;save();const b=overlay('怎么反驳');b.append(howList());const g=btn('开始',hideBox,'go');b.append(g);g.focus()}

/* ========== 奖杯 ========== */
const TRO={talk:['初来乍到','跟所有家人聊过一遍'],c0:['解冻专家','破了第一案'],c1:['开门大吉','破了第二案'],c2:['全员生还','破了第三案'],c3:['一个都不少','破了第四案'],s1:['火眼金睛','任意一案拿到 S'],s3:['轮椅？是火箭','四案全部 S'],note:['打破砂锅','一案里问出全部补充线索'],duel:['舌战群奶','嘴硬对决一句都没漏'],quest:['热心蛋','完成三个委托'],quests:['全家的蛋','完成全部十二个委托'],star:['全家一起演','让十三位家人都跟着你演过招牌动作'],cute:['天下第一萌','对十三位家人都卖过萌'],cheese:['金蛋','找齐九块奶酪'],seek:['躲不掉的','躲猫猫找到全部的人'],seek3:['人形雷达','大师难度找到全部的人'],hxdodge:['他就在这里','躲猫猫里一直躲到最后'],hxmaps:['三地通缉','三张躲猫猫地图都找全过人'],hxride:['原来在背上','摸到趴在你背上的奶鼠'],hxbts:['全套花絮','收齐所有躲藏花絮'],arcade:['比奶狗强','接奶大作战拿到 25 分'],wolf1:['好奶','当好人赢一局狼人杀'],wolf2:['演技派','当变质奶赢一局狼人杀'],wolf5:['村口常客','狼人杀赢五局']};
const ST0={time:0,wp:0,ww:0,ask:0};let trQ=[],trB=false;
function award(id){if(!TRO[id]||store.tro.includes(id))return;store.tro.push(id);save();trQ.push(id);trShow()}
async function trShow(){if(trB)return;trB=true;while(trQ.length){const[a,b]=TRO[trQ.shift()],e=$('cup');e.querySelector('b').textContent='奖杯：'+a;e.querySelector('span').textContent=b;e.classList.add('on');SFX.cup();await wait(3200);e.classList.remove('on');await wait(350)}trB=false}
function trophies(back){const b=sub(`奖杯 ${store.tro.length}/${Object.keys(TRO).length}`,back),g=el('div','','cups'),s=store.st,m=Math.round(s.time/60);for(const k in TRO){const on=store.tro.includes(k),a=el('article','',on?'':'off'),i=el('i');i.setAttribute('aria-hidden','true');const d=el('div');d.append(el('h3',TRO[k][0]),el('p',TRO[k][1]));a.append(i,d);if(on)a.setAttribute('aria-label','已获得 '+TRO[k][0]);g.append(a)}
 const t=el('dl','','stat');[['玩了',m<60?m+' 分钟':(m/60).toFixed(1)+' 小时'],['四案最好评级',[0,1,2,3].map(i=>store.best[i]||'-').join(' ')],['委托',store.er.length+'/'+ERR.length],['奶酪',(store.nk||[]).length+'/9'],['狼人杀',`${s.wp} 局，赢 ${s.ww} 局`],['躲猫猫最高分',Math.max(0,...Object.values(store.hx.best))],['花絮',store.hx.bts.length+'/'+BTSN],['街机最高分',store.hi||0]].forEach(([a,c])=>{const w=el('div');w.append(el('dt',a),el('dd',String(c)));t.append(w)});b.append(t,g)}
function checkTro(){const n=store.er.length;if(n>2)award('quest');if(n>=ERR.length)award('quests');if((store.cute||[]).length>12)award('cute');if((store.star||[]).length>12)award('star');if((store.nk||[]).length>8)award('cheese');if((store.hi||0)>=25)award('arcade');[0,1,2,3].forEach(i=>store.best[i]&&award('c'+i));if(store.best.includes('S'))award('s1');if([0,1,2,3].every(i=>store.best[i]==='S'))award('s3')}

/* ========== 选案 ========== */
function cases(){const b=sub('选择案件'),g=el('div','','cases'),cur=store.cur;CASE.forEach((c,i)=>{const open=i<=(store.max||0),a=el('article','',open?'':'off'),t=el('div');t.append(el('h3',c.t),el('p',open?c.n:'破了上一案才能打开'));if(store.best[i])t.append(el('b','最好 '+store.best[i],'rk'));a.append(face(open?c.victim:'host'),t);if(open){const w=el('div','','ops');if(cur&&cur.ch===i)w.append(btn('继续',()=>{hideBox();play(cur)},'go2'));w.append(btn(cur&&cur.ch===i?'重新开始':'开始',()=>{hideBox();keep();play({...FRESH(),ch:i,ranks:[0,1,2,3].map(k=>k<i?store.best[k]||'':'').slice(0,i)})},cur&&cur.ch===i?'':'go2'));a.append(w)}g.append(a)});b.append(g);if(cur)b.append(el('p','另开一案之前，现在的进度会先放进“自动备份”。','hintp'))}
function play(s){RUN++;S=s;save();chapter()}

/* ========== 谢幕 ========== */
let rolling=false;const END={frog:'把热度榜从手机里删掉了',baby:'新表情包：全家福',bean:'解冻完毕，现在睡觉盖两床被子',chick:'清单上只剩一条，已经打勾',powder:'小碟子换成了大碗',mouse:'大碗也吃完了',dog:'一千连败达成，全家到场庆祝',poop:'坐在桌子正中间',cat:'修好了大厅的钟',fish:'晚上八点的观众：十二位',rabbit:'今天有十三个人叫对了她的名字',tea:'大家轮流给它吹凉',sigma:'去晨跑了',host:'盒子洗干净，拿来种花'};
function credits(){return new Promise(res=>{rolling=true;const run=RUN;endTalk();$('hud').hidden=$('title').hidden=true;mode='title';view='court';foc='host';cut=true;setCourt(PEOPLE.filter(i=>i!=='sigma'));const e=$('roll');e.innerHTML='';const d=el('div');d.append(el('h2','奶家杀'),el('p','全员生还'));for(const i of['egg',...PEOPLE,'host']){const r=el('section');r.append(face(i),el('h3',CAST[i].n),el('p',i==='egg'?'名侦探，今天也没有躺赢':END[i]));d.append(r)}d.append(el('p',`四案评级 ${[0,1,2,3].map(i=>store.best[i]||'-').join('、')}`),el('p','谢谢你来奶家庄园。'));const c=btn('跳过',()=>done(),'');e.append(d,c);e.hidden=false;let hopT=setInterval(()=>{hop=1},2600);const done=()=>{if(!rolling)return;rolling=false;clearInterval(hopT);e.hidden=true;if(run===RUN)res()};d.onanimationend=done;if(CALM)c.textContent='继续';c.focus()})}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&fp&&mode==='walk')menu()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S)save();saveSeen();if(HS||U||(D&&!D.busy))menu()}});
$('bq').onclick=()=>{menu();$('bq').blur()};
