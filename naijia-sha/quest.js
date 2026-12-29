// 家人的委托：自由聊天阶段的小任务。at 里每个点是 [x, z]。put 表示放东西，否则是捡东西；to 是交给谁。
const ERR=[
{id:'list',ch:0,by:'chick',n:'清单上的三样东西',v:'捡起',it:['手电','毛毯','哨子'],k:['torch','quilt','whistle'],at:[[-17.5,-13],[18.5,3.5],[-1,10.5]],
 ask:[['chick','儿子，清单上的东西我自己弄丢了三样。手电在厨房，毛毯在体重走廊，哨子在客房。……爸爸不敢一个人去拿。']],
 end:[['chick','三样都齐了！（咕咚）这颗是高兴的。'],['chick','其实清单上还有第四样，写的是“奶蛋”。划掉了，刚刚看到你了。']],s:'奶鸡的清单上，第四样写着“奶蛋”。'},
{id:'poster',ch:0,by:'fish',n:'八点的海报',v:'贴上',put:1,it:['海报','海报','海报'],k:['poster','poster','poster'],at:[[-9,1],[3,-9.5],[12,-10.5]],
 ask:[['fish','我画了三张表演海报，想贴在游戏厅、祠堂和茶室。可是我走远了会变干。你能帮我贴吗？']],
 end:[['fish','贴好了？那如果还是没有人来，就不是因为他们不知道了。'],['egg','我知道呀。我会来。'],['fish','……那观众就是一位。一位，和零，差得可远了。']],s:'奶鱼把“观众：一位”写进了日记。'},
{id:'pad',ch:0,by:'dog',to:'poop',n:'第四个手柄',v:'捡起',it:['手柄'],k:['pad'],at:[[-18.5,9.8]],
 ask:[['dog','汪！第四个手柄不见了！上次在泳池边玩的时候还在！找到了不要给我，给奶屎！'],['egg','给奶屎？'],['dog','他每次都站在门口看，说自己不想玩。骗人！我闻得出来！']],
 end:[['poop','给我的？……上面还贴了名字。“奶屎专用”。'],['poop','他字真丑。（把手柄抱住了）十三个人，四个手柄，一个是我的。这次我没有数错。']],s:'第四个手柄上贴着“奶屎专用”。'},
{id:'glow',ch:1,by:'baby',n:'第一排的荧光棒',v:'捡起',it:['荧光棒','荧光棒','荧光棒'],k:['glow','glow','glow'],at:[[-10.5,-1.5],[4.5,13.5],[2.5,-14]],
 ask:[['baby','今晚看表演，不能空着手去！我有三根荧光棒，拍表情包的时候乱扔，扔到游戏厅、客房和祠堂去了……']],
 end:[['baby','三根都在！我一手一根，还有一根……'],['baby','放在旁边的空位上。那是奶兔的位子。等她回来，我要先喊对她的名字。']],s:'第一排留了一个空位，上面放着一根荧光棒。'},
{id:'screw',ch:1,by:'cat',n:'三颗螺丝',v:'捡起',it:['螺丝','螺丝','螺丝'],k:['screw','screw','screw'],at:[[1,4.8],[18.5,5],[-19,11.5]],
 ask:[['cat','（歪头）我掉了三颗螺丝。大厅一颗，体重走廊一颗，泳池一颗。听声音听出来的。'],['egg','你要修什么？'],['cat','……路过再说。']],
 end:[['cat','嗯。齐了。'],['egg','（奶猫走到你身边，把你一直会晃的那把椅子拧紧了。）'],['cat','你坐着的时候，老是往左歪。我看了好多天了。']],s:'奶猫早就发现你的椅子往左歪。'},
{id:'dish',ch:1,by:'powder',n:'一小碟奶粉',v:'放下',put:1,it:['小碟子'],k:['dish'],at:[[-12.4,-16.5]],
 ask:[['powder','咳。你去厨房是不是？顺路把这个碟子，放到灶台前面的墙角。'],['egg','这是给奶鼠的……'],['powder','是给墙角的！墙角！']],
 end:[['powder','放好了？六十度化开，晾到四十度，刚好入口。……墙角也要讲究水温。']],s:'奶粉说那碟奶是“给墙角的”。'},
{id:'seats',ch:2,by:'chick',n:'四个空位',v:'放下',put:1,it:['小毯子','胡萝卜','饼干','凉茶'],k:['quilt','carrot','cookie','cup'],at:[[4,16],[3,-4.6],[-12.8,-13],[17.8,-10.2]],
 ask:[['chick','儿子，清单我又加了一条。奶豆的毯子，奶兔的胡萝卜，奶鼠的饼干，奶茶的凉茶。放在他们以前待的地方。'],['chick','这样他们回来的时候，一眼就看得到。']],
 end:[['chick','都放好了？毯子、胡萝卜、饼干，还有凉茶……这次总算有人记得给他放凉。'],['chick','会回来的。清单上写了，就会回来的。']],s:'四个空位上，都放着回来就能用的东西。'},
{id:'shot',ch:2,by:'dog',n:'唯一赢过的那一把',v:'捡起',it:['截图'],k:['photo'],at:[[-6,12]],
 ask:[['dog','汪……我床头那张截图不见了。就是赢奶茶的那一把。应该还在客房里。'],['dog','我不是想炫耀。我就是想看看他。']],
 end:[['dog','就是这张！你看，奶茶在右下角，输了还在笑。'],['dog','我以前都只看我自己的分数。他旁边那杯，是给我倒的。']],s:'截图的右下角，奶茶输了也在笑。'},
{id:'album',ch:2,by:'frog',n:'老照片',v:'捡起',it:['第一张照片','第二张照片','第三张照片'],k:['photo','photo','photo'],at:[[17,8.9],[-16.5,-4.2],[9.4,-17]],
 ask:[['frog','我有三张老照片，不知道夹到哪里去了。粉仓、游戏厅、茶室，都有可能。想在今晚之前，再看一眼。']],
 end:[['egg','（第一张，只有老祖一个人。第二张，多了一颗蛋。第三张，挤得边上的人只剩半张脸。）'],['frog','你看，边上那个是奶兔，只拍到一只耳朵。旁边是奶鱼的鳍。奶屎站得太远，只有一个小点。'],['frog','哇哈哈……我当时怎么就没发现呢。']],s:'第三张照片上，奶兔只拍到一只耳朵。'}];
const QP={torch:()=>group(rot(mesh(Cy(.13,.13,.8),'#d9505a',0,.2,0),0,0,Math.PI/2),rot(mesh(Cy(.24,.15,.25),'#ffd12e',.5,.2,0),0,0,-Math.PI/2)),quilt:()=>group(Box(1,.2,.75,'#8fb8e8',0,.12,0),Box(.95,.18,.7,'#fff3da',0,.3,0),Box(.9,.16,.68,'#8fb8e8',0,.46,0)),whistle:()=>group(rot(mesh(Cy(.24,.24,.24),'#d01f3c',0,.3,0),Math.PI/2),Box(.45,.17,.24,'#d01f3c',.3,.42,0),mesh(BALL,'#2a0a12',.02,.5,0,.07)),poster:()=>group(Box(.1,1.3,.1,'#8a5a34',0,.6,-.08),Box(1,1.2,.06,'#7cc8e6',0,1.1,0),mesh(BALL,'#ffc93c',0,1.1,.04,[.3,.2,.05]),Box(.7,.1,.04,'#fff',0,.68,.04)),pad:()=>group(Box(.85,.2,.45,'#54c7c2',0,.2,0),mesh(BALL,'#54c7c2',-.4,.18,.15,[.2,.15,.3]),mesh(BALL,'#54c7c2',.4,.18,.15,[.2,.15,.3]),mesh(BALL,'#ffd12e',.25,.32,0,.07),mesh(BALL,'#d01f3c',-.25,.32,0,.08)),glow:()=>rot(group(mesh(Cy(.07,.07,1),glow('#6bff9a',.9),0,.3,0),mesh(Cy(.09,.09,.25),'#2b2350',0,-.2,0)),0,0,.9),screw:()=>group(mesh(Cy(.2,.2,.1),'#9aa6ad',0,.6,0),mesh(CONE(.12,.5),'#c5ccd2',0,.3,0)),dish:()=>group(mesh(Cy(.4,.25,.1),'#fff',0,.08,0),mesh(BALL,'#fff0c4',0,.14,0,[.28,.12,.28])),carrot:()=>rot(group(mesh(CONE(.18,.8),'#ff8a2e',0,0,0),mesh(BALL,'#6bb85f',0,-.45,0,[.16,.2,.16])),0,0,1.7),cookie:()=>group(mesh(Cy(.4,.4,.1),'#fff',0,.06,0),mesh(Cy(.26,.26,.1),'#c98a4a',0,.17,0),mesh(BALL,'#5a3324',.08,.24,.05,.04),mesh(BALL,'#5a3324',-.09,.24,-.04,.04)),cup:()=>group(mesh(Cy(.26,.19,.4),'#7ec0d8',0,.22,0),mesh(Cy(.22,.22,.02),'#b5742e',0,.42,0)),photo:()=>PROP.photo()};
let qMark=null;const eOf=id=>ERR.find(e=>e.id===id),qOn=e=>S&&S.q&&Array.isArray(S.q[e.id]),qDone=e=>S&&S.q&&S.q[e.id]===1,qLeft=e=>e.at.map((_,i)=>i).filter(i=>!S.q[e.id].includes(i));
const mine=()=>S&&S.ph==='free'?ERR.filter(e=>e.ch===S.ch):[];
function questSpots(e){qLeft(e).forEach(i=>addSpot(e.at[i][0],e.at[i][1],'q-'+e.id+'-'+i,'',e.put?null:QP[e.k[i]]()))}
function questSetup(){mine().forEach(e=>{if(qOn(e))questSpots(e);if(e.put&&S.q[e.id])e.at.forEach((a,i)=>{if(qDone(e)||S.q[e.id].includes(i))leave(e,i)})})}
// 放下的东西留在原地，换阶段时跟着清掉
let left0=[];function leave(e,i){const o=QP[e.k[i]]();o.position.x+=e.at[i][0];o.position.z+=e.at[i][1];manor.add(o);left0.push(o)}
function questClear(){left0.forEach(o=>manor.remove(o));left0=[]}
function questList(){return mine().filter(qOn).map(e=>{const l=qLeft(e).length;return[e.n,l?`${e.it.length-l}/${e.it.length}`:`去找${CAST[e.to||e.by].n}`]})}
async function questSpot(s){const[,id,i]=s.id.split('-'),e=eOf(id);if(!qOn(e))return;S.q[id].push(+i);manor.remove(s.o);spots=spots.filter(q=>q!==s);if(e.put)leave(e,+i);SFX.get();puff(8);const l=qLeft(e).length;toast(e.it[i]+(e.put?'放好了':'到手'),l?`还差 ${l} 个`:`去找${CAST[e.to||e.by].n}`,2000);save()}
async function questTalk(id,run){for(const e of mine()){const to=e.to||e.by;if(qOn(e)&&!qLeft(e).length&&to===id){await script(e.end);if(run!==RUN)return;S.q[e.id]=1;if(!store.er.includes(e.id))store.er.push(e.id);save();SFX.cup();toast('委托完成：'+e.n,'写进了档案的“委托”里。',2600);checkTro();continue}
 if(e.by===id&&!S.q[e.id]){await script(e.ask);if(run!==RUN)return;const a=await line('egg','（要帮忙吗？）',{o:['交给我','等一下再说'],sub:'委托：'+e.n});if(run!==RUN)return;endTalk();if(a===0){S.q[e.id]=[];questSpots(e);save();toast('接下委托：'+e.n,e.put?'黄色光圈就是要放的地方。':'黄色光圈里就是要找的东西。',3000)}}}}
// 头顶的感叹号：有委托可接，或者可以交
function questMarks(){if(!qMark){qMark=[0,1,2].map(()=>{const g=group(mesh(Cy(.13,.07,.42),glow('#ff5a3c',.7),0,.3,0),mesh(BALL,glow('#ff5a3c',.7),0,-.05,0,.09));g.traverse(m=>m.castShadow=false);g.scale.setScalar(1.7);manor.add(g);return g})}const L=mode==='walk'?mine().map(e=>!S.q[e.id]?e.by:qOn(e)&&!qLeft(e).length?e.to||e.by:'').filter((i,k,a)=>i&&N[i].on&&a.indexOf(i)===k):[];qMark.forEach((g,k)=>{const i=L[k];g.visible=!!i;if(i){const n=N[i];g.position.set(n.x,n.o.h+n.y+.6+Math.sin(T*4)*.1,n.z);g.rotation.y=T*2}})}
