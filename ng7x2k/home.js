'use strict';
const Nest=(()=>{
 const all=type=>(S.home||[]).filter(x=>x.type===type&&!x.removed).sort((a,b)=>b.at-a.at);
 const get=id=>(S.home||[]).find(x=>x.id===id&&!x.removed);
 const me=()=>get('studio')?.dual&&localStorage.getItem('orbit-seat')==='1'?1:0;
 const el=(tag,...kids)=>h(tag,{},...kids),p=t=>el('p',t),small=t=>el('small',t),title=t=>el('h2',t);
 const paper=(...kids)=>h('div',{class:'paper'},...kids);
 const btn=(label,fn,primary=false)=>h('button',{type:'button',class:primary?'primary':'',onclick:async e=>{
   const b=e.currentTarget;b.disabled=true;try{await fn(e)}catch(err){toast('未完成，请检查连接或输入内容')}finally{b.disabled=false}
 }},label);
 const field=(hint,v='',type='text')=>h('input',{placeholder:hint,'aria-label':hint,type,value:v});
 const memo=(hint,v='')=>h('textarea',{'aria-label':hint,placeholder:hint,rows:4},v);
 const select=(values,v)=>h('select',{},values.map(([key,t])=>h('option',{value:key,selected:String(key)===String(v)},t)));
 const root=()=>$('#nest');
 let panel=null;
 function open(dest='main'){
   if(!root())panel=popup({title:'更多功能',left:h('a',{class:'link popup-close',href:'#'},'关闭'),body:h('div',{id:'nest',class:'nest'})});
   go(dest);
 }
 function leave(fn){if(panel){panel.close();panel=null;setTimeout(fn,380)}else fn()}
 let page='main',arg=null;
 const go=(dest,data)=>{page=dest;arg=data;draw();const sc=root()?.closest?.('.page-content');if(sc)sc.scrollTop=0};
 const today=()=>todayStr(),shift=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
 async function put(type,values,id=uid()){
  const row={type,at:Date.now(),who:me(),...values,id};
  await Store.put('home',row);
  S.home=[row,...S.home.filter(x=>x.id!==id)];return row
 }
 const remove=x=>btn('收起',async()=>{await put(x.type,{...x,removed:true},x.id);draw()});
 function picture(id,cls='print'){
  const im=h('img',{class:cls,alt:'回忆照片',loading:'lazy',onclick:()=>openLB([id],0,[])});
  fetchPhoto('th',id).then(u=>{if(u&&im.isConnected)im.src=u}).catch(()=>{});return im
 }
 function choosePhoto(id){
  const list=allPhotos().sort((a,b)=>b.day.localeCompare(a.day));
  const menu=select([['','不选照片'],...list.map((x,i)=>[x.id,x.day+' · '+(x.cap||'照片')+' #'+(i+1)])],id||'');
  const view=el('div'),show=()=>view.replaceChildren(...(menu.value?[picture(menu.value)]:[]));menu.onchange=show;show();
  return {menu,box:el('div',menu,view)}
 }
 const pair=()=>h('img',{class:'pair',src:'img/mascot.png',alt:'两只奶蛋',onclick:e=>buddyBurst(e.clientX,e.clientY,6)});
 function front(){
  const studio=get('studio')||{},hours=new Date().getHours(),night=hours>=20||hours<6;
  const list=allPhotos(),same=list.filter(x=>x.day===String(+today().slice(0,4)-1)+today().slice(4));
  const x=arg==='shuffle'?list[Math.floor(Math.random()*list.length)]:same[0]||list[Math.floor(Math.random()*list.length)];
  const days=together(),live=liveStart(),events=(S.cfg.specials||[]).map(a=>[a.md,a.who!=null?nameOf(a.who)+'的生日':'特别的日子']);
  if(S.cfg.since)events.push([S.cfg.since.slice(5),'相遇纪念日']);
  const next=events.filter(([md])=>/^\d\d-\d\d$/.test(md)).map(([md,t])=>{let y=+today().slice(0,4);if(md<today().slice(5))y++;return [dayNum(y+'-'+md)-dayNum(today()),t]}).filter(e=>Number.isFinite(e[0])).sort((a,b)=>a[0]-b[0])[0];
  const note=all('note').find(n=>n.who!==me()&&n.day<=today())||all('note').find(n=>n.day<=today());
  const activeTrip=all('trip').find(t=>!t.plan&&t.day<=today()&&t.end>=today());
  const winter=today().slice(5,7)==='12',rain=studio.weather==='rain';
  const welcome=Number(localStorage.getItem('orbit-last')||Date.now())<Date.now()-3*86400000;
  const buddy=h('div',{class:'buddy'+(night?' nap':'')+(rain?' rain':'')+(winter?' winter':'')},pair(),
   activeTrip?small(activeTrip.city+' · 旅行中'):welcome?p('好久不见，给你留了个位置。'):null);
  const menu=[['room','冰箱上的纸条','想念、心情与睡前留言'],['ask','今天，想问你','交换彼此的答案'],['atlas','旅行护照','足迹、邮戳与旅行册'],['wish','想一起做的事','许愿和兑现'],['caps','时间胶囊','留给未来的两个人'],['year','这一年','翻开年度回忆'],['studio','礼物准备室','编辑开场与预演'],['tools','保管箱','离线、同步与回收站']];
  return [h('div',{class:'sky'+(night?' night':hours>=17?' evening':'')},small(today().replaceAll('-','  /  ')),el('h1',night?'晚安，回家啦':hours<11?'早安，今天也在一起':hours<17?'午后好，欢迎回家':'傍晚好，慢慢来'),buddy,p(days?'在一起的第 '+days+' 天':nameOf(0)+'  &  '+nameOf(1)),live&&live<=today()?small('一起住了 '+(dayNum(today())-dayNum(live)+1)+' 天'):null,next?p(next[0]?'离'+next[1]+'还有 '+next[0]+' 天':'今天是'+next[1]):null),
   !Store.ready||Store.offline?paper('当前只读 · 暂停编辑，保留本机内容'):null,
   studio.dual?paper('正在以 '+nameOf(me())+' 的身份查看',btn('切换身份',()=>{localStorage.setItem('orbit-seat',String(1-me()));draw()})):null,
   note?paper(small(nameOf(note.who)+' 留下的纸条'),p(note.text)):null,
   x?paper(picture(x.id),small(same.includes(x)?'去年今日':'偶然翻到这一页'),title(x.cap||x.day),btn('换一张',()=>go('main','shuffle')),btn('翻开故事',()=>leave(()=>S.story?openStory():openSettings()))):null,
   h('div',{class:'navgrid'},menu.map(([k,t,d])=>btn([t,small(d)],()=>go(k)))),
   small(studio.dual?'双人模式 · 共用一个账号':'准备中 · 双人入口尚未开启')];
 }
 function studio(){
  const cfg=arg?.preview?arg:get('studio')||{},msg=memo('第一眼想让他看到的话',cfg.text||''),pick=choosePhoto(cfg.photo),song=field('结尾的一句话',cfg.end||'');
  const weather=select([['clear','跟随当地时间'],['rain','雨天 · 奶蛋撑伞']],cfg.weather);
  const values=()=>({weather:weather.value,text:msg.value,photo:pick.menu.value,end:song.value,dual:!!cfg.dual});
  return [title('把第一次打开留给他'),p('开场白和照片会加密保存。预演不发送消息。'),msg,pick.box,song,weather,
    btn('预演开场',()=>go('reveal',{...values(),preview:true})),btn('保存开场',async()=>{await put('studio',values(),'studio');go('main')},true),
    paper(title('等你准备好'),p('开启后，新设备首次进入会播放开场，双方可切换身份。身份只区分署名，使用共同密码的人都能编辑。'),
    btn(cfg.dual?'回到准备模式':'开启双人模式',async()=>{if(!confirm(cfg.dual?'关闭双人入口？':'确定现在揭晓？新设备下次登录会看到开场。'))return;await put('studio',{...values(),dual:!cfg.dual},'studio');localStorage.setItem('orbit-intro','seen');go('main')}))];
 }
 function reveal(){
  const c=arg||get('studio')||{};
  return [h('div',{class:'reveal'},small('写给你的一页'),pair(),el('h1',c.text||'有件事，想慢慢讲给你听。'),c.photo?picture(c.photo):null,p(c.end||'接下来的每一页，想和你一起写。'),btn('打开我们的故事',()=>{if(!c.preview)localStorage.setItem('orbit-intro','seen');Music.start();leave(()=>{if(S.story)openStory()})},true))];
 }
 function room(){
  const text=memo('想留下一句什么？'),board=h('div',{class:'board'}),m=me();
  const notes=all('note').filter(x=>x.day<=today());
  notes.slice(0,4).forEach((x,i)=>{
   const handle=el('b',nameOf(x.who)+'  ·  拖动'),node=h('div',{class:'note',style:'left:'+(x.x??(4+48*(i%2)))+'%;top:'+(x.y??(4+45*Math.floor(i/2)))+'%'},handle,p(x.text),remove(x));board.append(node);
   handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);node.style.zIndex=3;const rect=board.getBoundingClientRect();let pos;
    handle.onpointermove=v=>{pos={x:Math.max(0,Math.min(57,100*(v.clientX-rect.left)/rect.width-20)),y:Math.max(0,Math.min(57,100*(v.clientY-rect.top)/rect.height-5))};node.style.left=pos.x+'%';node.style.top=pos.y+'%'};
    handle.onpointerup=async()=>{handle.onpointermove=null;if(pos)try{await put('note',{...x,...pos},x.id)}catch{draw();toast('位置未保存')}}};
  });
  const send=async(t,d=today())=>{if(!t.trim())return;await put('note',{text:t.trim(),day:d});draw();toast(d===today()?'贴好了':'明天再打开')};
  const hugged=i=>get('hug-'+today()+'-'+i);
  return [title('冰箱上的纸条'),board,text,btn('贴上去',()=>send(text.value),true),btn('明早再看',()=>send(text.value,shift(1))),btn('想你了',()=>send('突然很想你。')),
  paper(title('今天的心情'),[0,1].filter(i=>!i||get('studio')?.dual).map(i=>p(nameOf(i)+' · '+(get('mood-'+today()+'-'+i)?.text||'还没记录'))),
  ['开心','平静','有点累','想抱抱'].map(t=>btn(t,async()=>{await put('mood',{text:t,day:today()},'mood-'+today()+'-'+m);draw()})),
  hugged(0)&&hugged(1)?[pair(),p('今天的拥抱已送达')]:btn(hugged(m)?'已经伸出手啦':'给你一个抱抱',async e=>{await put('hug',{day:today()},'hug-'+today()+'-'+m);buddyBurst(e.clientX,e.clientY,5);draw()})),
  ...all('mood').filter(x=>x.day<today()).slice(0,14).map(x=>paper(small(x.day+' · '+nameOf(x.who)),p(x.text))),
  ...notes.slice(4).map(n=>paper(small(n.day+' · '+nameOf(n.who)),p(n.text),remove(n)))];
 }
 function ask(){
  const questions=['想再过一次我们在一起的哪一天？','哪件小事让你开始期待以后？','第一次见面时，有什么没说出口？','你最喜欢我们一起走过的哪条路？','如果明天放假，想怎么度过？','哪张合照你偷偷看了很多遍？','想给一年后的我们留什么话？','什么时候觉得我特别像小朋友？','我们最默契的一次是什么时候？','最近有什么想让我帮忙的？','如果家里能多一个角落，想放什么？','哪首歌会让你想到我？','有什么习惯是跟我学来的？','最想一起复刻哪顿饭？'];
  const q=questions[dayNum(today())%questions.length],input=memo('写下你的答案'),one=get('answer-'+today()+'-'+me());
  const history=[...new Set(all('answer').map(a=>a.day))].map(d=>{const a=get('answer-'+d+'-0'),b=get('answer-'+d+'-1');return paper(small(d),title((a||b).q),a&&b?[p(nameOf(0)+' · '+a.text),p(nameOf(1)+' · '+b.text)]:p('等两个人都回答后揭晓'))});
  return [title(q),one?p('你的回答已经收好。'):[input,btn('封存答案',async()=>{if(input.value.trim()){await put('answer',{day:today(),q,text:input.value},'answer-'+today()+'-'+me());draw()}},true)],...history]
 }

 function wish(){
  const text=field('想一起完成的事'),when=field('期待日期','','date'),desc=memo('为什么想做这件事？'),photo=choosePhoto();
  return [title('等我们一起去'),text,when,desc,photo.box,btn('写下愿望',async()=>{if(!text.value.trim())return toast('请写下愿望');await put('wish',{text:text.value,day:when.value,desc:desc.value,photo:photo.menu.value});draw()},true),
  ...all('wish').map(x=>paper(small(nameOf(x.who)+' · '+(x.day||'有一天')),title(x.text),p(x.desc),x.photo?picture(x.photo):null,x.done?p('已实现 · '+x.done):btn('今天实现了',async()=>{
   const id='wish-'+x.id,rec={id,date:today(),title:x.text,text:'当时的愿望\n'+x.desc,photos:x.photo?[x.photo]:[],created:Date.now()};
   if(!S.mem.some(m=>m.id===id)){await Store.put('mem',rec);S.mem.push(rec)}
   await put('wish',{...x,done:today()},x.id);UI.render();draw()
  }),remove(x)))];
 }
 function caps(){
  const text=field('写给未来的哪一天？'),day=field('开启日期',shift(365),'date'),body=memo('那时候，我们会在哪里？'),pic=choosePhoto();
  return [title('留给未来的信'),p('到期后才显示正文。共用密钥，日期只控制页面展示。'),text,day,body,pic.box,btn('封入胶囊',async()=>{
    if(!body.value.trim()||!day.value||day.value<=today())return toast('请填好正文和未来的日期');
    await put('caps',{text:text.value||'写给未来的我们',day:day.value,body:body.value,photo:pic.menu.value});draw()},true),
  ...all('caps').map(x=>{
   const reply=get('reply-'+x.id),input=memo('把另一封信也放进来');
   return paper(small(x.day+' · '+nameOf(x.who)),title(x.text),x.day>today()?[p('还有 '+(dayNum(x.day)-dayNum(today()))+' 天'),x.who!==me()&&!reply?[input,btn('一起封存',async()=>{if(input.value.trim()){await put('reply',{body:input.value},'reply-'+x.id);draw()}})]:small(reply?'两封信已就位':'已封存')]:
   btn('拆开',()=>{Music.start();go('opened',x)}))
  })]
 }
 function opened(){const x=arg,r=get('reply-'+x.id);return [h('div',{class:'reveal'},pair(),title(x.text),x.photo?picture(x.photo):null,p(x.body),r?paper(small(nameOf(r.who)),p(r.body)):null,btn('收起音乐',()=>Music.stop()))]}
 function year(){
  const y=String(arg||today().slice(0,4)),matches=d=>String(d||'').startsWith(y),dates=S.dates.filter(d=>matches(d.date)&&d.date<=today()),pics=allPhotos().filter(a=>matches(a.day)),peak=xs=>{const n=new Map();xs.filter(Boolean).forEach(x=>n.set(x,1+(n.get(x)||0)));return [...n].sort((a,b)=>b[1]-a[1])[0]?.join(' · ')||'—'};
  const years=[...new Set([today(),...S.dates.map(d=>d.date),...S.mem.map(d=>d.date),...pics.map(x=>x.day)].filter(Boolean).map(t=>t.slice(0,4)))].sort().reverse();
  const trips=all('trip').filter(x=>matches(x.day)&&!x.plan);
  const start=[y+'-01-01',S.cfg.since||''].sort().pop(),end=[today(),y+'-12-31'].sort()[0];
  return [years.map(k=>btn(k,()=>go('year',k),k===y)),el('h1',y+' · 我们的这一年'),paper(small('从日历里数出来的'),title(S.cfg.since?Math.max(0,dayNum(end)-dayNum(start)+1)+' 天在一起':'我们的记录'),p(dates.length+' 次约会 · '+pics.length+' 张照片'),p('约会最常去的地方　'+peak(dates.map(d=>d.place))),p('拍照最多的一天　'+peak(pics.map(a=>a.day))),p('旅行护照　'+new Set(trips.map(x=>x.country)).size+' 个国家或地区 · '+new Set(trips.map(x=>x.city)).size+' 座城市'),p(S.letters.filter(l=>l.created&&matches(ymd(new Date(l.created)))).length+' 封信 · '+all('wish').filter(x=>matches(x.done)).length+' 个愿望成真')),
  h('div',{class:'strip'},pics.slice(0,9).map(x=>picture(x.id,'tile'))),pics.length?btn('放映这一年',()=>leave(()=>openShow(slides().filter(s=>pics.some(x=>x.id===s.id)))),true):null,pair()]
 }


 function atlas(){
  const trips=all('trip'),map=h('div',{class:'map'});
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 360 180');
  const land=document.createElementNS(svg.namespaceURI,'path');
  land.setAttribute('fill','#adc2ad');land.setAttribute('d','M12 24L32 19 48 20 56 15 83 18 98 27 119 33 112 44 98 49 91 60 82 61 77 69 91 80 85 82 72 72 62 57 54 42 39 32 20 31Z M99 9L133 6 155 12 139 25 122 31 112 18Z M100 81L111 78 127 87 145 95 138 109 126 117 114 142 107 145 108 116 99 102 98 93Z M163 54L170 62 183 53 195 55 204 60 216 68 222 80 231 79 221 92 215 112 207 124 197 124 192 108 188 95 179 94 174 84 164 83 162 72 171 56Z M171 54L170 47 180 40 187 37 184 30 199 20 210 22 216 28 237 22 255 18 286 15 305 18 327 19 355 23 339 31 327 36 317 46 307 48 301 61 287 69 286 78 278 73 271 65 262 70 258 82 250 68 238 65 230 75 221 63 209 51 191 44 185 47 180 54Z M293 112L307 108 316 102 323 106 331 116 328 128 320 129 313 123 296 126Z M166 33L173 31 180 38 176 41 170 39Z M311 58L322 46 321 52 316 57Z M276 85L295 90 304 94 288 95Z M347 136L355 127 353 134 346 138Z');
  svg.append(land);map.append(svg);
  trips.forEach((x,i)=>{const dot=btn(String(i+1),()=>go('trip',x));dot.style.cssText='left:'+((x.lon+180)/3.6)+'%;top:'+((90-x.lat)/1.8)+'%;border:'+(x.plan?'2px dashed':'1px solid');dot.title=x.city;map.append(dot)});
  const city=field('城市'),country=field('国家或地区'),start=field('抵达',today(),'date'),end=field('离开',today(),'date'),lat=field('纬度','','number'),lon=field('经度','','number'),note=memo('旅途中的一句话');
  const presets=[['伦敦','英国',51.51,-.13],['上海','中国',31.23,121.47],['东京','日本',35.68,139.69],['大阪','日本',34.69,135.5],['特罗姆瑟','挪威',69.65,18.96],['奥斯陆','挪威',59.91,10.75],['赫尔辛基','芬兰',60.17,24.94],['斯德哥尔摩','瑞典',59.33,18.07],['罗马','意大利',41.9,12.5]];
  const preset=select([['','快速填入城市'],...presets.map((r,i)=>[i,r[0]])],'');preset.onchange=()=>{if(preset.value!=='')[city.value,country.value,lat.value,lon.value]=presets[+preset.value]};
  map.onclick=e=>{if(e.target.closest('button'))return;const r=map.getBoundingClientRect();lat.value=(90-180*(e.clientY-r.top)/r.height).toFixed(2);lon.value=(360*(e.clientX-r.left)/r.width-180).toFixed(2);toast('已填入位置')};
  async function stamp(plan){
   if(!city.value.trim()||!country.value.trim()||!lat.value||!lon.value||Math.abs(+lat.value)>90||Math.abs(+lon.value)>180||!start.value||end.value<start.value)return toast('请补全城市、位置和起止日期');
   await put('trip',{city:city.value,country:country.value,lat:+lat.value,lon:+lon.value,day:start.value,end:end.value,text:note.value,plan});draw()
  }
  return [title('我们的旅行护照'),small('世界示意图 · 点地图选位置，点编号翻开旅行册'),map,
    ...trips.map((x,i)=>h('button',{class:'stamp',style:x.plan?'border-style:dashed':'border-style:solid',onclick:()=>go('trip',x)},(i+1)+' · '+x.city+' / '+x.country,el('br'),(x.plan?'想去　':'到访　')+x.day)),
    paper(title('新的一站'),preset,city,country,lat,lon,small('抵达与离开日期'),start,end,note,btn('想去',()=>stamp(true)),btn('盖章',()=>stamp(false),true))];
 }
 function trip(){
  const x=arg,within=d=>d>=x.day&&d<=x.end,photos=allPhotos().filter(a=>within(a.day)),events=[...S.mem,...S.dates].filter(a=>within(a.date));
  return [small(x.country+' · '+x.day+' — '+x.end),title(x.city),p(x.text),x.plan?btn('已经到访',async()=>{await put('trip',{...x,plan:false},x.id);go('atlas')}):null,
   p('按拍摄与记录日期收录 · '+photos.length+' 张照片'),h('div',{class:'strip'},photos.slice(0,24).map(a=>picture(a.id,'tile'))),photos.length?btn('翻看全部',()=>openLB(photos.map(a=>a.id),0,photos.map(a=>a.day))):null,
   ...events.map(a=>paper(small(a.date),title(a.title||a.place||'这一天'),p(a.text))),...(S.story?.chapters||[]).map((c,i)=>c.from<=x.end&&(c.to||c.from)>=x.day?btn(c.title||'查看故事',()=>leave(()=>openStory(i+1))):null),btn('移除邮戳',async()=>{await put('trip',{...x,removed:true},x.id);go('atlas')})]
 }
 function toolsPage(){
  const status=p('按照片编号检查本机缓存…');
  const ids=new Set(allPhotos().map(a=>a.id));for(const x of [...S.letters,...S.home])if(x.photo)ids.add(x.photo);for(const c of S.story?.chapters||[])for(const i of c.imgs||[])ids.add(i);
  Promise.all([Cache.keys('th'),Cache.keys('ph')]).then(([sm,big])=>{status.textContent='照片 '+ids.size+' 张 · 缺大图 '+[...ids].filter(i=>!big.has(i)).length+' · 缺缩略图 '+[...ids].filter(i=>!sm.has(i)).length});
  const verify=async()=>{let missing=0,i=0;for(const id of ids){for(const k of ['ph','th']){try{const row=await Cache.get(k,id);if(!row||!(await open_(KEY,row)).length)missing++}catch{missing++}}status.textContent='本机核对 '+(++i)+' / '+ids.size+' · 缺失或无法解密 '+missing;if(!status.isConnected)break}};
  return [title('保管箱'),small('建议定期导出加密副本。回收站中的照片仍占用云端空间。'),paper(small(Store.ready&&!Store.offline&&!isOff()?'已连接 · 独立账号':'当前只读'),status,btn('核验离线照片',verify),btn('为离线做准备',prepOffline),btn('设置与加密备份',()=>leave(()=>openSettings()))),
   title('最近删除'),p('保留新版删除的回忆、约会和信件。恢复时会生成新条目。'),
   ...all('trash').map(x=>paper(small(ymd(new Date(x.at))),p(x.record.title||'未命名'),btn('恢复',async()=>{
     const record={...x.record,id:'restored-'+x.id};
     await Store.put(x.kind,record);await put('trash',{...x,removed:true},x.id);await loadAll();UI.render();draw()
   })))];
 }
 const screens={main:front,room,ask,wish,caps,opened,atlas,trip,year,studio,reveal,tools:toolsPage};
 function draw(){
   const r=root();if(!r||!KEY)return;
   const parent=page==='trip'?'atlas':page==='opened'?'caps':page==='reveal'&&arg?.preview?'studio':'main';
   const content=screens[page]();
   r.replaceChildren(...[page==='main'?null:btn('‹ 返回',()=>go(parent,parent==='studio'?arg:null)),...content.flat(3)].filter(x=>x&&x.nodeType));
 }
 function refresh(){if(!root())return;
  if(page==='main'||!root()?.childNodes.length)draw();
  else if(['room','ask','caps','wish','atlas','year','tools'].includes(page)&&!root().querySelector('textarea:focus,input:focus')&&![...root().querySelectorAll('input,textarea')].some(n=>n.value!==n.defaultValue))draw()
 }
 function begin(){if(get('studio')?.dual&&!localStorage.getItem('orbit-intro'))open('reveal');localStorage.setItem('orbit-last',Date.now())}
 return {refresh,begin,go,draw,open}
})();

