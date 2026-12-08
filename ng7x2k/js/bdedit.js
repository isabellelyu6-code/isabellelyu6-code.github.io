/* ============ 生日编辑页：所见即所得 ============ */
function openBirthdayEditor(start,fromSettings){
  if(!Array.isArray(S.cfg.specials))S.cfg.specials=[];
  const SP=()=>S.cfg.specials,okMd=s=>/^\d\d-\d\d$/.test(s.md||'');
  let sel=Math.min(start||0,Math.max(0,SP().length-1)),t=0;
  const flush=()=>{clearTimeout(t);t=0;return saveCfg().catch(()=>toast('保存失败'))};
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
    body.append(tabs);
    if(!arr.length){body.append(h('div',{class:'us-empty'},h('div',{class:'e'},'🎂'),'还没有生日。点上面的「＋ 添加」'));return}
    const s=arr[sel];
    /* 预览卡片：和生日页开头长得一样 */
    const card=h('div',{class:'bde-card'}),days=h('div',{class:'bde-pill'}),bal=h('div',{class:'bde-bal'}),balTxt=h('div',{class:'bde-cap'});
    const gmsg=h('div',{class:'bde-gift'});
    const refresh=()=>{
      const i=info(s),age=i?i.age:null;
      card.replaceChildren(h('div',{class:'bde-t1'},'Happy Birthday'),h('div',{class:'bde-t2'},nameOf(s.who)+(age?' · '+age+' 岁生日快乐':' 的生日')),
        h('div',{class:'bde-cdl'},(age?String(age):'?').split('').map((d,k)=>h('span',{style:'background:'+CAND[k%4]},h('i'),d))));
      days.textContent=i?(i.days===0?'就是今天':'还有 '+i.days+' 天 · '+i.occ.replace(/-/g,'.')):'填好生日，这里会显示倒计时';
      /* 这一岁的气球：一岁一个，偶数位优先放照片，其余是小纸条 */
      const n=age||0,np=Math.min(allPhotos().length,Math.ceil(n/2)),nn=Math.max(0,n-np),pool=(noteList()||DEFAULT_NOTES).length;
      bal.replaceChildren(...Array.from({length:n},(_,k)=>h('i',{class:(k%2===0&&Math.floor(k/2)<np)?'ph':'nt'})));
      balTxt.textContent=n?n+' 个气球：'+np+' 张照片 + '+nn+' 条小纸条'+(nn>pool?'（纸条不够，会重复出现）':''):'';
      gmsg.replaceChildren(h('small',{},'最后的惊喜'),h('span',{},s.gift||'（还没写，生日页最后就不会出现这一块）'));
      gmsg.classList.toggle('empty',!s.gift);
    };
    body.append(card,days,h('div',{class:'bde-prev'},h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(async()=>{if(!okMd(s)||!s.year){toast('先填好生日日期');return}await flush();window.bdBack=()=>openBirthdayEditor(sel,fromSettings);p.close();setTimeout(()=>showBirthday(prep(s,true)),350)})},h('i',{class:'f7-icons'},'play_circle'),'整页预览')));

    /* 基本信息 */
    const who=h('select',{onchange:e=>{s.who=+e.target.value;later();refresh();tabs.children[sel].firstChild.textContent=nameOf(s.who)}},[0,1].map(k=>h('option',{value:k,selected:s.who===k},nameOf(k))));
    const dt=h('input',{type:'date',value:okMd(s)&&s.year?String(s.year).padStart(4,'0')+'-'+s.md:'',onchange:e=>{const v=e.target.value;if(/^\d{4}-\d\d-\d\d$/.test(v)){s.year=+v.slice(0,4);s.md=v.slice(5);later();draw()}}});
    body.append(h('div',{class:'st-h'},'是谁，哪天出生'),list(row('是谁',who,true),row('出生日期（包含年份）',dt)));

    /* 惊喜 */
    const gift=h('textarea',{maxlength:120,placeholder:'比如：礼物藏在背包夹层里',oninput:e=>{s.gift=e.target.value;later();refresh()}},s.gift||'');
    body.append(h('div',{class:'st-h'},'最后的惊喜'),list(h('li',{class:'item-content item-input'},h('div',{class:'item-inner'},h('div',{class:'item-input-wrap'},gift)))),gmsg,foot('放完烟花、拼出照片爱心之后，会一个字一个字打出来。'));

    /* 气球 */
    body.append(h('div',{class:'st-h'},'这一岁的气球'),h('div',{class:'bde-box'},bal,balTxt,h('div',{class:'bde-lg'},h('span',{class:'ph'},'照片'),h('span',{class:'nt'},'小纸条'))),foot('一岁一个气球，戳破就会飘出一张照片或一条小纸条。照片是随机从相册里挑的。'));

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
    refresh();
  }
  draw();
}
