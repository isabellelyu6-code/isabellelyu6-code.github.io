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
  const p=popup({title:'生日',right:done,left:back,cls:'st',body});
  p.on('closed',()=>{flush();checkSpecial(true)});
  const CAND=['#ff8fb1','#ffd166','#7fd8ff','#b8f2a0'];
  const info=s=>{if(!okMd(s)||!s.year)return null;const pr=prep(s,true);return{age:pr.age,days:dayNum(pr.occ)-dayNum(todayStr()),occ:pr.occ}};

  /* 画一次整页 */
  function draw(){
    body.replaceChildren();
    const arr=SP();
    /* 顶部：谁的生日 */
    const tabs=h('div',{class:'bde-tabs'},arr.map((s,i)=>h('a',{href:'#',class:i===sel?'on':'',onclick:tap(()=>{sel=i;draw()})},nameOf(s.who),h('small',{},okMd(s)?(+s.md.slice(0,2))+'.'+(+s.md.slice(3)):'未设置'))),
      h('a',{href:'#',class:'add',onclick:tap(()=>{arr.push({id:uid(),md:'',year:2007,who:arr.length%2,gift:''});sel=arr.length-1;later();draw()}),'aria-label':'添加'},h('i',{class:'f7-icons'},'plus')));

    const preview=async(sp,jump)=>{await flush();window.bdBack=()=>openBirthdayEditor(sel,fromSettings);p.close();setTimeout(()=>showBirthday({...sp,preview:true,jump}),350)};
    body.append(tabs);
    if(!arr.length){
      const demo={demo:true,age:20,occ:todayStr(),md:todayStr().slice(5),short:true,gift:'下一份礼物 来找我领一个抱抱'};
      body.append(h('div',{class:'bde-card cake-demo'},h('small',{},'HAPPY BIRTHDAY'),h('div',{class:'bd-h'},'给你的一天'),h('p',{},'吹蜡烛 拆礼物'),h('button',{class:'cake-seal',onclick:()=>preview(demo)},'试看 · 20 岁示例')),birthdayRestore(draw));return
    }
    const s=arr[sel];
    /* 预览卡片：和生日页开头长得一样 */
    const card=h('div',{class:'bde-card'}),days=h('div',{class:'bde-pill'});
      const refresh=()=>{
      const i=info(s),age=i?i.age:null;
      card.replaceChildren(h('div',{class:'bde-t1'},okMd(s)?(+s.md.slice(0,2))+' 月 '+(+s.md.slice(3))+' 日':'生日'),h('div',{class:'bde-num'},age?String(age):'—'),h('div',{class:'bde-t2'},s.greeting||nameOf(s.who)+' 生日快乐呀'));
      days.textContent=i?(i.days===0?'就是今天':'还有 '+i.days+' 天 · '+i.occ.replace(/-/g,'.')):'';
    };
    body.append(card,days,h('div',{class:'bde-try'},[['整页',''],['蛋糕','cake'],['礼盒','play'],['结尾','end']].map(([t,j])=>h('button',{type:'button',onclick:()=>{if(!info(s))return toast('先填好生日日期');preview(prep(s,true),j||undefined)}},j?t:'从头看'))));

    const F=(obj,key,ph,min,max,c)=>{const e=min?h('textarea',{'data-min':min,maxlength:max||1500,placeholder:ph},obj[key]||''):h('input',{type:'text',maxlength:max||48,placeholder:ph,value:obj[key]||'',class:c||''});e.addEventListener('input',()=>{obj[key]=e.value;later();if(key==='greeting')refresh()});return e};
    const who=h('select',{onchange:e=>{s.who=+e.target.value;later();refresh();tabs.children[sel].firstChild.textContent=nameOf(s.who)}},opts([[0,nameOf(0)],[1,nameOf(1)]],s.who));
    const dt=h('input',{type:'date',value:okMd(s)&&s.year?String(s.year).padStart(4,'0')+'-'+s.md:'',onchange:e=>{const v=e.target.value;if(/^\d{4}-\d\d-\d\d$/.test(v)){s.year=+v.slice(0,4);s.md=v.slice(5);later();draw()}}});
    const leadSel=h('select',{onchange:e=>{s.lead=+e.target.value;later()}},opts([...new Set([0,1,2,3,7,leadOf(s)])].sort((a,b)=>a-b).map(n=>[n,n?'提前 '+n+' 天':'当天']),leadOf(s)));
    /* 灰字就是不填时会显示的话 */
    const cards=Array.isArray(s.cards)?s.cards:[],stack=h('div'),saveCards=()=>{s.cards=cards;later();paint()};
    function paint(){stack.replaceChildren(...cards.map((c,i)=>{
      const mv=(d,ic)=>h('button',{type:'button',class:'fm-mv','aria-label':d<0?'往前':'往后',onclick:()=>{const j=i+d;cards.splice(i,1);cards.splice(j,0,c);saveCards()}},h('i',{class:'f7-icons'},ic));
      return fmPaper(F(c,'title','小纸条标题'),F(c,'text','小纸条内容',60),h('div',{class:'fm-bar'},h('span',{},i>0&&mv(-1,'arrow_up'),i<cards.length-1&&mv(1,'arrow_down')),h('button',{type:'button',class:'fm-x','aria-label':'删掉',onclick:()=>{const go=()=>{cards.splice(i,1);saveCards()};c.title||c.text?confirmDel('删掉这张？',go):go()}},'×')))}))}
    paint();
    const name=l=>(l.title||'一封信')+(l.openOn?' · '+fmtDate(l.openOn):''),sort=S.letters.slice().sort((a,b)=>(b.openOn||'').localeCompare(a.openOn||'')),found=birthdayLetter(prep(Object.assign({},s,{letterId:''}),true));
    const which=h('select',{onchange:e=>{s.letterId=e.target.value;later()}},opts([['',found?name(found):'自动'],...sort.filter(l=>l!==found).map(l=>[l.id,name(l)]),['none','不放']],found&&s.letterId===found.id?'':s.letterId||''));
    body.append(h('div',{class:'fm'},fmMeta(['是谁',who],['生日',dt],['弹出',leadSel]),
      fmFold('开场',false,fmPaper(F(s,'greeting',nameOf(s.who)+' 生日快乐呀'),F(s,'intro','这一页是给你的',0,48,'sm'))),
      fmFold('许愿',false,fmPaper(F(s,'wishPrompt','按住蜡烛 许个愿',0,48,'sm'),F(s,'wished','愿望收到啦',0,48,'sm'))),
      fmFold('信',false,fmMeta(['放哪封',which]),fmPaper(F(s,'birthdayNote','另外写几句',110,5000))),
      fmFold('礼盒',false,fmPaper(F(s,'boxTitle','有礼物哦'),F(s,'gift','留言',54,120)),stack,h('button',{type:'button',class:'fm-more','aria-label':'加一张小纸条',onclick:()=>{cards.push({title:'',text:''});saveCards();stack.lastElementChild.querySelector('input').focus()}},h('i',{class:'f7-icons'},'plus'))),
      fmFold('最后一页',false,fmPaper(F(s,'finalTitle','怎么还有个礼物！是什么呢'),F(s,'finalText','我们在一起第 … 天啦',70),F(s,'bookTitle','我们的回忆录',0,48,'sm'))),
      fmDel('删除','删掉这个生日？',async()=>{arr.splice(sel,1);later();sel=Math.max(0,sel-1);await flush();draw()})));refresh();
  }
  draw();
}

function birthdayRestore(draw){
 const box=h('details',{class:'cake-box'}),status=h('p',{'aria-live':'polite'}),file=h('input',{type:'file',accept:'.orbit'}),actions=h('div');
 box.append(h('summary',{},'从旧备份找回生日'),file,status,actions);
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
