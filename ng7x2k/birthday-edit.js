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
  const noteList=()=>(S.cfg.notes&&S.cfg.notes.length)?S.cfg.notes:null;

  /* 画一次整页 */
  function draw(){
    body.replaceChildren();
    const arr=SP();
    /* 顶部：谁的生日 */
    const tabs=h('div',{class:'bde-tabs'},arr.map((s,i)=>h('a',{href:'#',class:i===sel?'on':'',onclick:tap(()=>{sel=i;draw()})},nameOf(s.who),h('small',{},okMd(s)?(+s.md.slice(0,2))+'.'+(+s.md.slice(3)):'未设置'))),
      h('a',{href:'#',class:'add',onclick:tap(()=>{arr.push({id:uid(),md:'',year:2007,who:arr.length%2,gift:''});sel=arr.length-1;later();draw()})},'＋ 添加'));

    const preview=(sp,jump)=>{window.bdBack=()=>openBirthdayEditor(sel,fromSettings);p.close();setTimeout(()=>showBirthday({...sp,preview:true,jump}),350)};
    body.append(tabs);
    if(!arr.length){
      const demo={demo:true,age:20,occ:todayStr(),md:todayStr().slice(5),short:true,gift:'下一份礼物，来找我领一个拥抱。'};
      body.append(h('div',{class:'bde-card cake-demo'},h('small',{},'HAPPY BIRTHDAY'),h('div',{class:'bd-h'},'留给你的一天'),h('p',{},'许个愿，翻翻我们的照片，再拆一份礼物。'),h('button',{class:'cake-seal',onclick:()=>preview(demo)},'试看 · 20 岁示例'),h('p',{},'示例不会保存。点上方「＋ 添加」设置生日。')),birthdayRestore(draw));return
    }
    const s=arr[sel];
    /* 预览卡片：和生日页开头长得一样 */
    const card=h('div',{class:'bde-card'}),days=h('div',{class:'bde-pill'}),bal=h('div',{class:'bde-bal'}),balTxt=h('div',{class:'bde-cap'});
    const gmsg=h('div',{class:'bde-gift'});
    const refresh=()=>{
      const i=info(s),age=i?i.age:null;
      card.replaceChildren(h('div',{class:'bde-t1'},okMd(s)?(+s.md.slice(0,2))+' 月 '+(+s.md.slice(3))+' 日':'生日'),h('div',{class:'bde-num'},age?String(age):'—'),h('div',{class:'bde-t2'},nameOf(s.who)+'，生日快乐'));
      days.textContent=i?(i.days===0?'就是今天':'还有 '+i.days+' 天 · '+i.occ.replace(/-/g,'.')):'填好生日，这里会显示倒计时';
      /* 这一岁的小卡片：一岁一张，偶数位优先放照片，其余是小纸条 */
      const n=s.short?Math.min(6,age||0):age||0,np=Math.min(allPhotos().length,Math.ceil(n/2)),nn=Math.max(0,n-np),pool=(noteList()||DEFAULT_NOTES).length;
      bal.replaceChildren(...Array.from({length:n},(_,k)=>h('i',{class:(k%2===0&&Math.floor(k/2)<np)?'ph':'nt'})));
      balTxt.textContent=n?n+' 张卡片：'+np+' 张照片 + '+nn+' 条小纸条'+(nn>pool?'（纸条不够，会重复出现）':''):'';
      gmsg.replaceChildren(h('small',{},'最后的惊喜'),h('span',{},s.gift||'（还没写，结尾就不会出现这一块）'));
      gmsg.classList.toggle('empty',!s.gift);
    };
    body.append(card,days,h('div',{class:'bde-prev'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(async()=>{if(!okMd(s)||!s.year){toast('先填好生日日期');return}await flush();window.bdBack=()=>openBirthdayEditor(sel,fromSettings);p.close();setTimeout(()=>showBirthday(prep(s,true)),350)})},h('i',{class:'f7-icons'},'play_circle'),'整页预览')));

    /* 基本信息 */
    const who=h('select',{onchange:e=>{s.who=+e.target.value;later();refresh();tabs.children[sel].firstChild.textContent=nameOf(s.who)}},[0,1].map(k=>h('option',{value:k,selected:s.who===k},nameOf(k))));
    const dt=h('input',{type:'date',value:okMd(s)&&s.year?String(s.year).padStart(4,'0')+'-'+s.md:'',onchange:e=>{const v=e.target.value;if(/^\d{4}-\d\d-\d\d$/.test(v)){s.year=+v.slice(0,4);s.md=v.slice(5);later();draw()}}});
    body.append(h('div',{class:'st-h'},'是谁，哪天出生'),list(row('是谁',who,true),row('出生日期（包含年份）',dt)));


    const intro=h('textarea',{maxlength:48,placeholder:'这一页，是为你留的。',oninput:e=>{s.intro=e.target.value;later()}},s.intro||'');
    const mode=h('button',{class:'cake-mode',onclick:()=>{s.short=!s.short;later();refresh();label()}});
    function label(){mode.textContent=(s.short?'精简 · 最多 6 张':'完整 · 一岁一张')+'　⇄ 切换'}
    label();
    body.append(h('div',{class:'st-h'},'开场想对你说'),h('div',{class:'cake-box'},intro,mode),h('button',{class:'cake-mode',onclick:()=>{if(!info(s))return toast('先填好生日日期');preview(prep(s,true),'fin')}},'只看结尾 · 试拆礼物'));
    /* 惊喜 */
    const gift=h('textarea',{maxlength:120,placeholder:'比如：礼物藏在背包夹层里',oninput:e=>{s.gift=e.target.value;later();refresh()}},s.gift||'');
    body.append(h('div',{class:'st-h'},'最后的惊喜'),list(h('li',{class:'item-content item-input'},h('div',{class:'item-inner'},h('div',{class:'item-input-wrap'},gift)))),gmsg,foot('翻完所有卡片，最后一页会一个字一个字打出来。'));

    /* 气球 */
    body.append(h('div',{class:'st-h'},'这一岁的小卡片'),h('div',{class:'bde-box'},bal,balTxt,h('div',{class:'bde-lg'},h('span',{class:'ph'},'照片'),h('span',{class:'nt'},'小纸条'))),foot('一岁一张，翻到的是一张照片或一条小纸条。照片是随机从相册里挑的。'));

    /* 小纸条（两个人的生日共用） */
    const ns=noteList(),cur=ns||[],nbox=h('div',{class:'bde-notes'});
    const redrawNotes=()=>{
      const list2=S.cfg.notes||[];
      nbox.replaceChildren(...list2.map((tx,k)=>h('div',{class:'bde-note c'+(k%4)},
        h('input',{type:'text',value:tx,maxlength:60,oninput:e=>{S.cfg.notes[k]=e.target.value;later()},onchange:e=>{if(!e.target.value.trim()){S.cfg.notes.splice(k,1);later();redrawNotes();refresh()}}}),
        h('a',{href:'#',class:'x',onclick:tap(()=>{S.cfg.notes.splice(k,1);later();redrawNotes();refresh()})},'×'))));
      if(!list2.length)nbox.append(h('div',{class:'bde-empty'},'现在用的是默认祝福。'),h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>{S.cfg.notes=DEFAULT_NOTES.slice();later();redrawNotes();refresh()})},'改成我自己写的（先复制一份默认的）'));
      else nbox.append(h('a',{class:'button button-tonal button-round bde-addn',href:'#',onclick:tap(()=>{S.cfg.notes.push('');later();redrawNotes();refresh();const ins=nbox.querySelectorAll('input');ins[ins.length-1].focus()})},'＋ 写一条新的'));
    };
    redrawNotes();
    body.append(h('div',{class:'st-h'},'小纸条（两个人的生日共用）'),nbox,foot('可以用 {age} 代表岁数，比如「愿你 {age} 岁，每天都开心」。清空一条的内容再点别处，就会删掉它。'));

    body.append(h('div',{class:'list inset st-list st-out'},h('ul',{},h('li',{},h('a',{class:'item-link item-content st-item st-red',href:'#',onclick:tap(()=>confirmDel('确定删除这个生日吗？',async()=>{arr.splice(sel,1);sel=Math.max(0,sel-1);await flush();draw()}))},h('div',{class:'item-media'},h('i',{class:'f7-icons'},'trash')),h('div',{class:'item-inner'},h('div',{class:'item-title'},'删除这个生日')))))));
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
