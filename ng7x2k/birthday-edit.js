/* ============ 生日编辑页：所见即所得 ============ */
function openBirthdayEditor(start,fromSettings){
  if(!Array.isArray(S.cfg.specials))S.cfg.specials=[];
  const SP=()=>S.cfg.specials,okMd=s=>/^\d\d-\d\d$/.test(s.md||'');
  let sel=Math.min(start||0,Math.max(0,SP().length-1)),t=0;
  const flush=()=>{if(!t)return;clearTimeout(t);t=0;return saveCfg().catch(()=>toast('保存失败'))};
  const later=()=>{clearTimeout(t);t=setTimeout(flush,600)};
  const body=h('div',{class:'st-body bde'});
  const back=h('a',{class:'link',href:'#',onclick:tap(async()=>{await flush();p.close();if(fromSettings)setTimeout(()=>openSettings(),350)})},fromSettings?'‹ 设置':'关闭');
  const done=h('a',{class:'link',href:'#',onclick:tap(async()=>{await flush();checkSpecial(true);render();p.close()})},'完成');
  const p=popup({title:'生日预览与编辑',right:done,left:back,cls:'st',body});
  p.on('closed',()=>{flush();checkSpecial(true)});
  const CAND=['#ff8fb1','#ffd166','#7fd8ff','#b8f2a0'];
  const info=s=>{if(!okMd(s)||!s.year)return null;const pr=prep(s,true);return{age:pr.age,days:dayNum(pr.occ)-dayNum(todayStr()),occ:pr.occ}};

  /* 画一次整页 */
  function draw(){
    body.replaceChildren();
    const arr=SP();
    /* 顶部：谁的生日 */
    const tabs=h('div',{class:'bde-tabs'},arr.map((s,i)=>h('a',{href:'#',class:i===sel?'on':'',onclick:tap(()=>{sel=i;draw()})},nameOf(s.who),h('small',{},okMd(s)?(+s.md.slice(0,2))+'.'+(+s.md.slice(3)):'未设置'))),
      h('a',{href:'#',class:'add',onclick:tap(()=>{arr.push({id:uid(),md:'',year:2007,who:arr.length%2,gift:''});sel=arr.length-1;later();draw()})},'＋ 添加'));

    const preview=async(sp,jump)=>{await flush();window.bdBack=()=>openBirthdayEditor(sel,fromSettings);p.close();setTimeout(()=>showBirthday({...sp,preview:true,jump}),350)};
    body.append(tabs);
    if(!arr.length){
      const demo={demo:true,age:20,occ:todayStr(),md:todayStr().slice(5),short:true,gift:'下一份礼物 来找我领一个抱抱'};
      body.append(h('div',{class:'bde-card cake-demo'},h('small',{},'HAPPY BIRTHDAY'),h('div',{class:'bd-h'},'给你的一天'),h('p',{},'吹蜡烛 拆礼物'),h('button',{class:'cake-seal',onclick:()=>preview(demo)},'试看 · 20 岁示例'),h('p',{},'示例不会保存。点上方「＋ 添加」设置生日。')),birthdayRestore(draw));return
    }
    const s=arr[sel];
    /* 预览卡片：和生日页开头长得一样 */
    const card=h('div',{class:'bde-card'}),days=h('div',{class:'bde-pill'});
    const gmsg=h('div',{class:'bde-gift'});
    const refresh=()=>{
      const i=info(s),age=i?i.age:null;
      card.replaceChildren(h('div',{class:'bde-t1'},okMd(s)?(+s.md.slice(0,2))+' 月 '+(+s.md.slice(3))+' 日':'生日'),h('div',{class:'bde-num'},age?String(age):'—'),h('div',{class:'bde-t2'},s.greeting||nameOf(s.who)+'，生日快乐'));
      days.textContent=i?(i.days===0?'就是今天':'还有 '+i.days+' 天 · '+i.occ.replace(/-/g,'.')):'填好生日，这里会显示倒计时';
      gmsg.replaceChildren(h('small',{},'最后的惊喜'),h('span',{},s.gift||'（还没写，结尾就不会出现这一块）'));
      gmsg.classList.toggle('empty',!s.gift);
    };
    body.append(card,days,h('div',{class:'bde-prev'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(async()=>{if(!okMd(s)||!s.year){toast('先填好生日日期');return}await flush();window.bdBack=()=>openBirthdayEditor(sel,fromSettings);p.close();setTimeout(()=>showBirthday(prep(s,true)),350)})},h('i',{class:'f7-icons'},'play_circle'),'整页预览')));

    /* 基本信息 */
    const who=h('select',{onchange:e=>{s.who=+e.target.value;later();refresh();tabs.children[sel].firstChild.textContent=nameOf(s.who)}},[0,1].map(k=>h('option',{value:k,selected:s.who===k},nameOf(k))));
    const dt=h('input',{type:'date',value:okMd(s)&&s.year?String(s.year).padStart(4,'0')+'-'+s.md:'',onchange:e=>{const v=e.target.value;if(/^\d{4}-\d\d-\d\d$/.test(v)){s.year=+v.slice(0,4);s.md=v.slice(5);later();draw()}}});
    body.append(h('div',{class:'st-h'},'是谁，哪天出生'),list(row('是谁',who,true),row('出生日期（包含年份）',dt)));


    const btn=(label,onclick)=>h('button',{type:'button',class:'cake-mode',onclick},label);
    const peek=jump=>{if(!info(s))return toast('请先填写生日');preview(prep(s,true),jump)};
    const field=(obj,key,label,placeholder,n=1)=>h('label',{class:'sugar-field'},label,h('textarea',{'aria-label':label,rows:n,maxlength:n>1?1500:48,placeholder,oninput:e=>{obj[key]=e.target.value;later();if(key==='greeting')refresh()}},obj[key]||''));
    const group=(name,...kids)=>h('details',{class:'cake-box sugar'},h('summary',{},name),...kids);
    body.append(h('div',{class:'sugar-bar'},btn('试看蛋糕',()=>peek('cake')),btn('试看礼盒',()=>peek('play')),btn('试看结尾',()=>peek('end'))),
      foot('修改后自动保存。生日当天自动播放，平时点预览才会播放。'),
      group('01　生日祝福与蛋糕',field(s,'greeting','祝福标题',nameOf(s.who)+'，生日快乐'),field(s,'wishPrompt','许愿提示','按住蜡烛，许一个愿'),field(s,'wished','吹灭蜡烛后','愿望收到了。'),field(s,'boxTitle','礼盒标题','有份礼物给你')));
    const cards=Array.isArray(s.cards)?s.cards:[],stack=h('div');
    function paint(){
      stack.replaceChildren(...cards.map((c,i)=>{
        const move=j=>{if(j<0||j>=cards.length)return;cards.splice(i,1);cards.splice(j,0,c);saveCards()};
        return h('div',{class:'sugar-card'},field(c,'title','第 '+(i+1)+' 张 · 标题','比如：一张约会券'),field(c,'text','展开后的内容','写一段悄悄话或约会计划…',4),h('div',{class:'sugar-bar'},i?btn('上移',()=>move(i-1)):null,i<cards.length-1?btn('下移',()=>move(i+1)):null,btn('删除',()=>{if((c.title||c.text)&&!confirm('删除这张卡片？'))return;cards.splice(i,1);saveCards()})))
      }))
    }
    function saveCards(){s.cards=cards;later();paint()}
    paint();
    body.append(group('02　礼盒里的惊喜卡片',stack,btn('＋ 添加卡片',()=>{cards.push({title:'',text:''});saveCards();stack.lastElementChild.querySelector('textarea').focus()})),
      group('03　最后一页与回忆录',field(s,'finalTitle','结尾标题','礼物，其实是这里。'),field(s,'finalText','结尾正文','留空时自动计算在一起的天数并显示默认寄语',4),field(s,'bookTitle','双人票上的文字','我们的回忆录')));

    const intro=h('textarea',{maxlength:48,placeholder:'这一页，是为你留的。',oninput:e=>{s.intro=e.target.value;later()}},s.intro||'');
    const note=h('textarea',{maxlength:5000,rows:6,placeholder:'在这里写给这个人的生日信…',oninput:e=>{s.birthdayNote=e.target.value;later()}},s.birthdayNote||'');
    body.append(h('div',{class:'st-h'},'开场想对你说'),h('div',{class:'cake-box'},intro),h('button',{class:'cake-mode',onclick:()=>{if(!info(s))return toast('先填好生日日期');preview(prep(s,true),'play')}},'直接试玩礼盒'),h('div',{class:'st-h'},'信封里的生日信'));
    const name=l=>(l.title||'一封信')+(l.openOn?' · '+fmtDate(l.openOn):''),sort=S.letters.slice().sort((a,b)=>(b.openOn||'').localeCompare(a.openOn||''));
    const tip=foot(''),say=()=>{const i=info(s),l=i&&birthdayLetter(prep(s,true));tip.textContent=l?'现在放的是「'+name(l)+'」'+(s.letterId?'，生日那天直接能看，和信箱里的打开日期没关系。':'。换了打开日期怕找不到，就在上面直接选它。'):'现在没有放信箱里的信，只会显示下面写的。'};
    const which=h('select',{onchange:e=>{s.letterId=e.target.value;later();say()}},[['','自动找'],...sort.map(l=>[l.id,name(l)]),['none','不放']].map(([v,t])=>h('option',{value:v,selected:(s.letterId||'')===v},t)));say();
    body.append(list(row('放哪封信',which,true)),tip,h('div',{class:'cake-box'},note),foot('这里也可以另外写几句，会和上面那封信放在一起。不写就只放信。'));
    /* 惊喜 */
    const gift=h('textarea',{maxlength:120,placeholder:'比如：礼物藏在背包夹层里',oninput:e=>{s.gift=e.target.value;later();refresh()}},s.gift||'');
    body.append(h('div',{class:'st-h'},'最后的惊喜'),list(h('li',{class:'item-content item-input'},h('div',{class:'item-inner'},h('div',{class:'item-input-wrap'},gift)))),gmsg,foot('这段短留言会在礼物弹出后显示。'));

    body.append(h('div',{class:'list inset st-list st-out'},h('ul',{},h('li',{},h('a',{class:'item-link item-content st-item st-red',href:'#',onclick:tap(()=>confirmDel('确定删除这个生日吗？',async()=>{arr.splice(sel,1);later();sel=Math.max(0,sel-1);await flush();draw()}))},h('div',{class:'item-media'},h('i',{class:'f7-icons'},'trash')),h('div',{class:'item-inner'},h('div',{class:'item-title'},'删除这个生日')))))));
    body.append(birthdayRestore(draw));refresh();
  }
  draw();
}

function birthdayRestore(draw){
 const box=h('details',{class:'cake-box'}),status=h('p',{'aria-live':'polite'}),file=h('input',{type:'file',accept:'.orbit'}),actions=h('div');
 box.append(h('summary',{},'从旧备份找回生日'),h('p',{},'选择迁移前的 .orbit 文件。只在本机读取设置，不上传文件。'),file,status,actions);
 file.onchange=async()=>{
  actions.replaceChildren();const f=file.files[0];if(!f)return;
  status.textContent='正在核对…';
  try{
   const [a,b,c]=(await f.slice(0,1048576).text()).split('\n',3).map(x=>JSON.parse(x));
   if(a.format!=='orbit-archive'||a.version!==1||b.kind!=='sys'||c.kind!=='cfg'||c.id!=='main')throw Error();
   let old;
   try{old=await decJSON(c)}catch{
    const w=JSON.parse(b.ct);if(!Number.isInteger(w.i)||w.i<1||w.i>1500000)throw Error();
    const pw=h('input',{type:'password',autocomplete:'off',placeholder:'原小宇宙密码'});
    status.textContent='需要原密码在本机解锁备份';
    actions.append(pw,h('button',{class:'cake-mode',onclick:async()=>{
     try{const key=await importKey(await open_(await deriveKek(pw.value,ub64(w.s),w.i),w));pw.value='';inspect(JSON.parse(TD.decode(await open_(key,c))))}catch{status.textContent='未解锁，请核对密码或文件'}
    }},'解锁'));return
   }
   inspect(old)
  }catch{status.textContent='未读到设置，请选迁移前的完整备份'}
 };
 function inspect(old){
  actions.replaceChildren();
  const valid=(old.specials||[]).filter(x=>x&&/^[0-9]{2}-[0-9]{2}$/.test(x.md)&&+x.year>=1900&&+x.year<=new Date().getFullYear()&&[0,1].includes(+x.who));
  const notes=(old.notes||[]).filter(x=>typeof x==='string'&&x.trim());
  if(!valid.length&&!notes.length){status.textContent='备份里没有生日或纸条，可以直接添加。';return}
  status.textContent='找到 '+valid.length+' 个生日、'+notes.length+' 条纸条。仅补充缺少的条目。';
  const add=h('button',{class:'cake-seal',onclick:async()=>{
   add.disabled=true;
   try{
    const {data,error}=await T().select('iv,ct').eq('kind','cfg').eq('id','main').single();if(error||!data)throw Error();
    const cfg=await decJSON(data),specials=[...(cfg.specials||[])],merged=[...(cfg.notes||[])];
    for(const x of valid)if(!specials.some(s=>+s.who===+x.who&&s.md===x.md))specials.push({id:uid(),year:+x.year,who:+x.who,md:x.md,gift:typeof x.gift==='string'?x.gift:''});
    for(const n of notes)if(!merged.includes(n))merged.push(n);
    if(specials.length===(cfg.specials||[]).length&&merged.length===(cfg.notes||[]).length){status.textContent='已全部存在';return}
    const next={...cfg,id:'main',specials,notes:merged};await Store.put('cfg',next);Object.assign(S.cfg,next);draw();toast('生日内容已补回')
   }catch{status.textContent='未能确认保存，请检查网络再试';add.disabled=false}
  }},'补回生日和纸条');
  actions.append(add)
 }
 return box
}
