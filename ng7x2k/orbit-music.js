'use strict';
/* music: (1) a gentle generative piano-pad written with WebAudio (original, no copyright issue)
   (2) the couple's own uploaded song, stored encrypted in chunks (kind 'au'). Browsers need a tap to start sound. */
const Music={
  ctx:null,master:null,fx:null,timer:null,on:false,audio:null,url:null,step:0,chord:0,nextT:0,
  CH:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],
  mode(){return(S.cfg.music)||'synth'},
  hz:m=>440*Math.pow(2,(m-69)/12),
  async start(){
    if(this.on)return;const m=this.mode();if(m==='off')return;
    if(m==='file'&&S.cfg.musicChunks){
      try{if(!this.url)await this.loadFile();this.audio=this.audio||Object.assign(new Audio(),{loop:true,src:this.url});this.audio.volume=.8;await this.audio.play();this.on=true;this.sync();return}catch(e){toast('歌曲播放失败，改用内置音乐')}
    }
    this.startSynth();this.on=true;this.sync();
  },
  startSynth(){
    const C=this.ctx=this.ctx||new (window.AudioContext||window.webkitAudioContext)();C.resume&&C.resume();
    if(!this.master){
      this.master=C.createGain();this.master.gain.value=0;
      const d=C.createDelay(1.5);d.delayTime.value=.42;const fb=C.createGain();fb.gain.value=.46;const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;
      d.connect(fb);fb.connect(lp);lp.connect(d);this.fx=C.createGain();this.fx.gain.value=.8;this.fx.connect(d);d.connect(this.master);this.master.connect(C.destination);
    }
    this.master.gain.cancelScheduledValues(C.currentTime);this.master.gain.linearRampToValueAtTime(.8,C.currentTime+2);
    this.nextT=C.currentTime+.1;this.step=0;this.chord=0;
    clearInterval(this.timer);this.timer=setInterval(()=>this.sched(),120);
  },
  sched(){
    const C=this.ctx;while(this.nextT<C.currentTime+.6){
      const ch=this.CH[(this.chord+(this.chapter||0))%4].map(n=>n+[0,2,-5,5][this.chapter||0]),t=this.nextT;
      if(this.step%8===0){for(const n of ch)this.pad(n,t)}
      const pick=[0,1,2,1,2,0,1,2][this.step%8],oct=(this.step%8===5)?24:12;
      if(Math.random()>.12)this.pluck(ch[pick]+oct,t,.09+Math.random()*.03);
      if(this.step%8===4&&Math.random()>.4)this.pluck(ch[2]+24,t+.28,.05);
      this.step++;if(this.step%8===0)this.chord++;this.nextT+=.56;
    }
  },
  pad(n,t){const C=this.ctx,o=C.createOscillator(),g=C.createGain();o.type='triangle';o.frequency.value=this.hz(n);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+1.2);g.gain.linearRampToValueAtTime(0,t+4.8);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+5)},
  pluck(n,t,v){const C=this.ctx,o=C.createOscillator(),o2=C.createOscillator(),g=C.createGain();o.type='sine';o2.type='sine';o.frequency.value=this.hz(n);o2.frequency.value=this.hz(n)*2;const g2=C.createGain();g2.gain.value=.18;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+2.2);o.connect(g);o2.connect(g2);g2.connect(g);g.connect(this.master);g.connect(this.fx);o.start(t);o2.start(t);o.stop(t+2.4);o2.stop(t+2.4)},
  stop(){
    this.on=false;clearInterval(this.timer);
    if(this.master&&this.ctx){const C=this.ctx;this.master.gain.cancelScheduledValues(C.currentTime);this.master.gain.linearRampToValueAtTime(0,C.currentTime+.8)}
    if(this.audio)this.audio.pause();this.sync();
  },
  toggle(){this.on?this.stop():this.start()},
  sync(){document.querySelectorAll('.us-music').forEach(b=>{b.classList.toggle('on',this.on);b.firstChild.textContent=this.on?'speaker_2_fill':'speaker_slash_fill'})},
  button(){return h('a',{class:'us-music',href:'#',onclick:e=>{e.preventDefault();e.stopPropagation();if(this.mode()==='off'){toast('音乐已关闭，到「设置→背景音乐」里打开');return}this.toggle()}},h('i',{class:'f7-icons'},this.on?'speaker_2_fill':'speaker_slash_fill'))},
  async loadFile(){
    let b='';for(let i=0;i<S.cfg.musicChunks;i++){const s=await Store.getStr('au','m'+i);if(s==null)throw new Error('缺少歌曲数据');b+=s}
    this.url=URL.createObjectURL(new Blob([ub64(b)],{type:S.cfg.musicType||'audio/mpeg'}));
  },
  async upload(file){
    if(file.size>14*1024*1024){toast('歌曲太大了（最多 14MB），请压缩成 mp3 再传');return}
    toast('上传中…');
    const buf=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsArrayBuffer(file)});
    const s=b64(buf),N=380000,n=Math.ceil(s.length/N),old=S.cfg.musicChunks||0;
    for(let i=0;i<n;i++)await Store.putStr('au','m'+i,s.slice(i*N,(i+1)*N));
    for(let i=n;i<old;i++)Store.del('au','m'+i).catch(()=>{});
    Object.assign(S.cfg,{music:'file',musicChunks:n,musicName:file.name,musicType:file.type||'audio/mpeg'});await saveCfg();
    this.stop();this.url=null;this.audio=null;toast('歌曲已保存 🎵');
  }
};
function openMusicSheet(){
  const cur=Music.mode();
  const opt=(m,label,sub)=>h('li',{},h('label',{class:'item-radio item-content'},h('input',{type:'radio',name:'mm',value:m,checked:cur===m,onchange:async()=>{S.cfg.music=m;Music.stop();if(!VIEW){try{await saveCfg()}catch(e){}}if(m!=='off')Music.start()}}),h('i',{class:'icon icon-radio'}),h('div',{class:'item-inner'},h('div',{class:'item-title'},label,h('div',{class:'item-footer'},sub)))));
  sheet(h('h3',{style:'margin:0 0 8px;font-family:var(--us-serif)'},'🎵 背景音乐'),
    h('div',{class:'list list-strong-ios list-outline-ios'},h('ul',{},opt('synth','轻柔钢琴（内置）','每次都是即兴的，不会重复'),(!VIEW||S.cfg.musicName)&&opt('file','我们的歌',S.cfg.musicName?'当前：'+S.cfg.musicName:'还没上传，下面选一首'),opt('off','不放音乐',''))),
    !VIEW&&h('a',{class:'button button-tonal button-round',href:'#',onclick:tap(()=>{const f=h('input',{type:'file',accept:'audio/*'});f.onchange=async()=>{if(f.files[0]){try{await Music.upload(f.files[0]);Music.start()}catch(e){toast('上传失败：'+(e.message||e))}}};f.click()})},'＋ 上传我们的歌（mp3 / m4a，14MB 以内）'),
    !VIEW&&h('div',{class:'block-footer'},'歌曲和照片一样加密保存。只上传你们自己有权使用的音乐。手机浏览器需要点一下才会出声。'));
}
