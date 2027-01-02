// 声音：音效、人声和音乐全部现场合成，没有音频文件。
let AC,busM,busS,noiseB,mute=false,mood='',tuneNow='';
const VOL={mus:6,sfx:8};
function audio(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.connect(AC.destination);busS=AC.createGain();busM=AC.createGain();busS.connect(c);
 // 音乐加一点房间回声
 const d=AC.createDelay(.6),fb=AC.createGain(),wet=AC.createGain(),lp=AC.createBiquadFilter();d.delayTime.value=.27;fb.gain.value=.28;wet.gain.value=.22;lp.type='lowpass';lp.frequency.value=2200;busM.connect(c);busM.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet);wet.connect(c);
 noiseB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const b=noiseB.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;volume();ownLoad()}if(AC.state==='suspended')AC.resume()}catch{}}
function volume(){if(!AC)return;const t=AC.currentTime;busS.gain.setTargetAtTime(mute?0:VOL.sfx/8,t,.03);busM.gain.setTargetAtTime(mute?0:VOL.mus/4.5,t,.08)}
function beep(f,d=.1,v=.08,ty='triangle',to=f,at=0,bus){if(!AC||mute)return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(bus||busS);o.start(t);o.stop(t+d+.02)}
function hiss(d,v,f=3000,at=0,ty='highpass',bus){if(!AC||mute)return;const t=AC.currentTime+at,s=AC.createBufferSource(),q=AC.createBiquadFilter(),a=AC.createGain();s.buffer=noiseB;q.type=ty;q.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q).connect(a).connect(bus||busS);s.start(t,Math.random()*.2);s.stop(t+d+.02)}
const SFX={get:()=>[660,880,1100].forEach((f,i)=>beep(f,.16,.07,'triangle',f,i*.07)),hit:()=>{beep(180,.4,.16,'sawtooth',60);hiss(.35,.14,900);[784,988,1319].forEach((f,i)=>beep(f,.3,.07,'square',f,.08+i*.06))},bad:()=>beep(220,.35,.1,'square',90),bell:()=>[0,.5,1].forEach(a=>beep(196,.9,.12,'triangle',190,a)),jump:()=>beep(300,.15,.07,'triangle',600),thud:()=>{beep(90,.5,.2,'sine',40);hiss(.2,.08,300,0,'lowpass')},
 step:r=>{const hard=/kitchen|pool|hall/.test(r);hiss(.045,hard?.05:.03,hard?1500:500,0,hard?'bandpass':'lowpass');beep(hard?210:150,.05,.022,'sine',90)},cup:()=>[523,659,784,1047,1319].forEach((f,i)=>beep(f,.35,.07,'triangle',f,i*.09)),page:()=>hiss(.12,.04,2500),tick:()=>beep(1200,.04,.03,'square')};
/* ========== 主题曲《屋顶上的奶家人》==========
 原创。快速的同音连弹、跳来跳去的低音、小调，急急忙忙又有点滑稽。全游戏只有这一个旋律，每个场景换一种编配。
 一小节 16 格：数字是从 A3 算起的半音数，. 是休止，- 是把前一个音拖长。 */
const HZ=n=>220*Math.pow(2,n/12),CH={m:[0,3,7],M:[0,4,7],7:[0,4,10]};
const TUNE=[
['0m','12 12 . 12 12 . 15 . 14 . 12 . 7 . . .'],['0m','12 12 . 12 12 . 15 . 17 . 15 . 14 . . .'],
['-4M','15 15 . 15 15 . 17 . 15 . 12 . 8 . . .'],['-57','11 11 . 11 11 . 14 . 12 . 11 . 7 . . .'],
['0m','12 12 . 12 12 . 15 . 19 . 17 . 15 . 14 .'],['3M','19 19 . 19 19 . 22 . 19 . 15 . 10 . . .'],
['5m','17 . 15 . 14 . 12 . 11 . 12 . 14 . 11 .'],['0m','12 . 12 12 12 . 7 . 12 - - . . . . .'],
['-4M','20 - - - - . 19 . 17 - - . 15 . 17 .'],['3M','19 - - - - . 15 . 10 - - - . . . .'],
['-2M','14 . 14 14 14 . 17 . 22 - - . 17 . 14 .'],['0m','15 . 14 . 12 - - - - . . . 12 . 14 .'],
['-4M','15 15 . 15 17 . 15 . 20 - - . 15 . 12 .'],['5m','17 17 . 17 20 . 17 . 24 - - . 20 . 17 .'],
['-57','23 . 19 . 17 . 14 . 11 . 14 . 17 . 19 .'],['-57','14 14 14 . 17 17 17 . 19 . 19 . 23 . . .']
].map(([c,l])=>[[+c.slice(0,-1),CH[c.slice(-1)]],l.split(' ').map(x=>x==='.'?null:x==='-'?'-':+x)]);
// 每个场景：bpm 速度，lead 主奏音色，oct 高低八度，arp 连弹，bass 低音走法，dr 鼓，pad 铺底，v 总音量
const SONG={
title:{bpm:132,lead:'piano',arp:.5,bass:'run',dr:2,pad:1,v:1},
walk:{bpm:116,lead:'pizz',arp:.32,bass:'two',dr:1,pad:.6,v:.8},
inv:{bpm:100,lead:'vibe',arp:.3,bass:'two',dr:0,pad:1,v:.75,oct:0,thin:1},
court:{bpm:126,lead:'piano',arp:.45,bass:'run',dr:1,pad:.8,v:.85},
duel:{bpm:152,lead:'brass',arp:.55,bass:'run',dr:3,pad:.8,v:1},
seek:{bpm:120,lead:'pizz',arp:.2,bass:'two',dr:1,pad:.5,v:.6},
night:{bpm:72,lead:'vibe',arp:0,bass:'one',dr:0,pad:1.2,v:.7,oct:12,thin:1},
end:{bpm:112,lead:'piano',arp:.4,bass:'two',dr:1,pad:1.2,v:.95}};
// 开始放之前先把整段波形算好再循环：画面卡一下，音乐也不会断。一小节一小节地算，不挡画面
const RATE=32000,WV={sine:x=>Math.sin(x*6.28318),triangle:x=>x<.5?4*x-1:3-4*x};
const blep=(x,d)=>x<d?(x/=d,x+x-x*x-1):x>1-d?(x=(x-1)/d,x*x+x+x+1):0; // 锯齿波去毛刺
// 一个音：频率、秒数、音量、波形；f0→f1 低通从亮到暗，at 起音，sus 拖住不衰减
function tone(f,d,v,ty,{f0=3000,f1=800,at=.004,sus=0,det=0}={}){const n=Math.ceil((d+.02)*RATE),o=new Float32Array(n),st=f*Math.pow(2,det/1200)/RATE,w=WV[ty],kf=Math.pow(f1/f0,1/(d*RATE)),ke=Math.pow(1e-3,1/(d*RATE)),aN=at*RATE,rel=Math.max(aN+1,(d-.09)*RATE);let ph=ty==='sine'?0:.25,fc=f0,e=1,l=0,l2=0;
 for(let i=0;i<n;i++){let x;if(w)x=w(ph);else{x=2*ph-1-blep(ph,st);if(ty==='square'){let q=ph+.5;if(q>=1)q--;x-=2*q-1-blep(q,st)}}ph+=st;if(ph>=1)ph--;const g=1-Math.exp(-6.283*fc/RATE);l+=(x-l)*g;l2+=(l-l2)*g;fc*=kf;if(sus)e=i<rel?1:Math.max(0,1-(i-rel)/(n-rel));else e*=ke;o[i]=l2*v*e*(i<aN?i/aN:1)*(i>n-200?(n-i)/200:1)}return o}
function puffN(d,v,f,hi){const n=Math.ceil(d*RATE),o=new Float32Array(n),g=1-Math.exp(-6.283*Math.min(f,RATE*.4)/RATE),g2=1-Math.exp(-6.283*f*.45/RATE),ke=Math.pow(1e-3,1/n);let a=0,b=0,e=1;for(let i=0;i<n;i++){const x=Math.random()*2-1;a+=(x-a)*g;b+=(a-b)*g2;o[i]=(hi?x-a:a-b)*v*e*1.6;e*=ke}return o}
async function score(k){const s=SONG[k],e=60/s.bpm/4,N=Math.round(e*16*TUNE.length*RATE),L=new Float32Array(N),R2=new Float32Array(N),W2=new Float32Array(N),C={};
 const put=(x,t,pn=0,echo=0)=>{let i=Math.round(t*RATE)%N;const a=pn>0?1-pn:1,b=pn<0?1+pn:1;for(let j=0;j<x.length;j++){const q=x[j];L[i]+=q*a;R2[i]+=q*b;if(echo)W2[i]+=q*echo;if(++i>=N)i=0}};
 const get=(id,f)=>C[id]||(C[id]=f()),note=(f,t,d,v,ty,o,pn,ec)=>put(get(`${f.toFixed(1)}|${d.toFixed(3)}|${v.toFixed(3)}|${ty}|${o?o.f0+'/'+(o.det||0):''}`,()=>tone(f,d,v,ty,o)),t,pn,ec),nz=(t,d,v,f,hi,pn)=>put(get('n'+d+v+f,()=>puffN(d,v,f,hi)),t,pn);
 const LEAD={piano:(f,t,d)=>{const D=Math.max(.34,d+.12);note(f,t,D,.3,'triangle',{f0:5200,f1:900},0,.5);note(f*1.003,t,D*.7,.1,'sawtooth',{f0:4200,f1:500});note(f*2,t,.13,.06,'sine');nz(t,.018,.06,2600)},
  pizz:(f,t,d)=>{note(f,t,.24,.32,'triangle',{f0:3600,f1:500},0,.6);note(f*2,t,.09,.07,'triangle');nz(t,.014,.06,1800)},
  vibe:(f,t,d)=>{note(f,t,Math.max(.9,d),.24,'sine',undefined,0,.7);note(f*4,t,.22,.05,'sine')},
  brass:(f,t,d)=>{const D=Math.max(.17,d*.92);for(const z of[-7,7])note(f,t,D,.1,'sawtooth',{f0:1500,f1:2800,at:.018,det:z,sus:1},0,.3);note(f,t,D,.11,'square',{f0:2600,f1:900})}}[s.lead];
 for(let bar=0;bar<TUNE.length;bar++){const[[r,h],M]=TUNE[bar],T0=bar*e*16,B=bar>=8;
  M.forEach((n,i)=>{const t=T0+i*e;if(typeof n==='number'&&!(s.thin&&i%2)){let d=1;while(M[i+d]==='-')d++;const f=HZ(n+(s.oct||0));LEAD(f,t,d*e);if(s.lead==='piano'&&B)note(f/2,t,d*e+.15,.1,'triangle',{f0:1800,f1:500})}
   // 噔噔噔噔：十六分音符的同音连弹，每拍第一下重一点
   if(s.arp&&!(s.thin&&i%2)){const q=HZ(h[[0,0,2,0,1,1,2,1,0,0,2,0,2,2,1,2][i]]+r+(r<-2?12:0));note(q,t,.13,.13*s.arp*(i%4?.6:1),'square',{f0:1900,f1:380},i%2?-.5:.5,.25)}
   let b=null;if(s.bass==='run'){if(i%2===0)b=i%8===6?r+12:i%8===4?r+h[2]:r}else if(s.bass==='two'){if(i===0||i===6)b=r;if(i===8||i===14)b=r+h[2]}else if(i===0)b=r;
   if(b!==null){while(b>2)b-=12;const f=HZ(b-24),d=s.bass==='one'?e*14:s.bass==='two'?e*2.6:e*1.7;note(f,t,d,.5,'triangle',{f0:900,f1:300});note(f*2,t,d*.6,.1,'sawtooth',{f0:1100,f1:200})}
   if(s.dr){if(i%8===0||s.dr>1&&i%4===0||s.dr>2&&i===14)put(get('kick',()=>{const n=RATE*.2|0,o=new Float32Array(n);let ph=0;for(let j=0;j<n;j++){const u=j/RATE;ph+=(44+95*Math.exp(-u*34))/RATE;o[j]=Math.sin(ph*6.283)*.42*Math.exp(-u*22)}return o}),t);
    if(i%8===4){nz(t,.12,.16,2600);note(190,t,.08,.08,'triangle')}if(i%2===0&&s.dr>1||i%4===2)nz(t,.03,.04,6500,1,i%4?.5:-.5);if(bar%8===7&&i>=12&&s.dr>1)nz(t,.07,.11,1700+i*90)}});
  if(s.pad)h.forEach((q,j)=>note(HZ(q+r+(r<-3?12:0)),T0,e*16,.04*s.pad,'sawtooth',{f0:520,f1:760,at:e*3,sus:1},(j-1)*.5));await new Promise(r=>setTimeout(r,0))}
 // 一点房间回声，首尾相接，循环时听不出接缝
 const D1=Math.round(e*3*RATE);let lp=0;for(let pass=0,g=.34;pass<3;pass++,g*=.34){const off=D1*(pass+1);for(let i=0;i<N;i++){lp+=(W2[i]-lp)*.34;const j=(i+off)%N;(pass%2?L:R2)[j]+=lp*g;(pass%2?R2:L)[j]+=lp*g*.45}}
 let pk=.01;for(let i=0;i<N;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R2[i]));const G=.78/pk*s.v,o=AC.createBuffer(2,N,RATE),x=o.getChannelData(0),y=o.getChannelData(1);for(let i=0;i<N;i++){x[i]=Math.tanh(L[i]*G*1.25)/1.1;y[i]=Math.tanh(R2[i]*G*1.25)/1.1}return o}
const BUF=new Map();let play1=null,wantB='',ownB=null;
function songBuf(k){if(ownB&&ownB.buf)return Promise.resolve(ownB.buf);if(BUF.has(k)){const q=BUF.get(k);BUF.delete(k);BUF.set(k,q);return q}const q=score(k);BUF.set(k,q);q.catch(()=>BUF.delete(k));while(BUF.size>3)BUF.delete(BUF.keys().next().value);return q}
function fadeOut(x,s=.7){if(!x)return;const t=AC.currentTime;try{x.g.gain.cancelScheduledValues(t);x.g.gain.setTargetAtTime(0,t,s/3);x.s.stop(t+s*2)}catch{}}
// 现在该放哪种编配
function tune(){if(typeof mode==='undefined'||mode==='load')return'';if(rolling)return'end';if(mode==='title')return'title';if(view==='vig')return'night';if(HS)return HS.kind==='dodge'&&HS.U?(HS.U.st==='chase'||HS.U.st==='hold'?'duel':'seek'):'seek';if(U)return'duel';if(night)return'night';if(view==='manor')return S&&S.ph==='inv'?'inv':'walk';return SONG[mood]?mood:'inv'}
function music(){if(!AC||mute||document.hidden||!VOL.mus||AC.state!=='running')return;const k=tune(),want=ownB&&k?'own':k;if(want===tuneNow)return;tuneNow=want;if(!k){fadeOut(play1);play1=null;return}
 songBuf(k).then(b=>{if(tuneNow!==want)return;fadeOut(play1);const s=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime;s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.95,t+.35);s.connect(g).connect(busM);s.start();play1={s,g}}).catch(()=>{})}
/* ---------- 用自己的音乐文件：只存在这台设备的浏览器里，不上传 ---------- */
const bgmDb=f=>new Promise((ok,no)=>{try{const q=indexedDB.open('naijia-bgm',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=()=>no(q.error);q.onsuccess=()=>{const d=q.result,t=d.transaction('f','readwrite'),r=f(t.objectStore('f'));t.oncomplete=()=>{d.close();ok(r&&r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}}catch(e){no(e)}});
async function ownSet(file){if(!file){ownB=null;tuneNow='?';await bgmDb(s=>s.delete('bgm')).catch(()=>{});return true}if(file.size>3e7)throw new Error('big');audio();const a=await file.arrayBuffer(),buf=await AC.decodeAudioData(a.slice(0));if(buf.duration>600)throw new Error('long');ownB={name:file.name,buf};tuneNow='?';return bgmDb(s=>s.put({name:file.name,data:a},'bgm')).then(()=>true,()=>false)}
let ownTry=0;function ownLoad(){if(ownTry++)return;bgmDb(s=>s.get('bgm')).then(async r=>{if(!r||!AC||ownB)return;ownB={name:r.name,buf:await AC.decodeAudioData(r.data)};tuneNow='?'}).catch(()=>{})}

/* ========== 合成人声：不是录音，是用共振峰捏出来的卡通嗓子 ========== */
const PHO={a:[860,1350,2700],o:[520,900,2500],u:[360,760,2300],i:[300,2350,3100],n:[270,1250,2400],l:[370,1150,2600]};
// 每段：[音, 时长, 起音高, 落音高, 前面的辅音]
const CRY={andy:[['a',.2,1,1.12],['n',.1,1.12,1.06],['i',.3,1.18,1.5,'d'],['i',.75,1.5,1.12]],
 hora:[['o',.1,1.05,.95,'h'],['u',.14,.95,1.05],['a',.16,1.35,1.5,'l'],['a',.34,1.5,1.08]],
 spicy:[['a',.13,1,.96,'g'],['a',.13,1.02,.98,'g'],['i',.12,1.12,1.06,'d'],['a',.16,1.16,1.05,'l'],['a',.42,1.3,.86,'x']],
 good:[['n',.1,1,1.05],['n',.22,1.05,1.35]],
 laugh:null};
const VOX=(id)=>{const q=(typeof CAST!=='undefined'&&CAST[id]||{}).p||400;return{f:Math.max(95,Math.min(430,95+q*.52)),k:Math.max(.86,Math.min(1.42,.84+q/1150))}};
function cry(k,id,to,at=0,loud=1){if(!AC||mute)return;const{f,k:K}=VOX(id),t0=AC.currentTime+at+.02;let L=CRY[k];
 if(k==='laugh'){const n=/sigma|powder|frog/.test(id)?8:/dog|tea/.test(id)?12:10,d=/sigma|powder|frog/.test(id)?.2:.15;L=[];for(let i=0;i<n;i++){const u=i/(n-1),p=1.28-.42*u+(i%4===0?.14:0);L.push(['a',d*(.62+.1*Math.random()),p,p*.84,'h'])}}
 if(!L)return;const o=AC.createOscillator(),o2=AC.createOscillator(),src=AC.createGain(),out=AC.createGain(),F=[0,1,2].map(i=>{const b=AC.createBiquadFilter(),g=AC.createGain();b.type='bandpass';b.Q.value=[6,9,10][i];g.gain.value=[1.15,.72,.34][i];src.connect(b).connect(g).connect(out);return b});
 const low=AC.createBiquadFilter();low.type='lowpass';low.frequency.value=f*2.2;src.connect(low).connect(out);o.type='sawtooth';o2.type='triangle';const g2=AC.createGain();g2.gain.value=.5;o.connect(src);o2.connect(g2).connect(src);const vb=AC.createOscillator(),vg=AC.createGain();vb.frequency.value=6.2;vg.gain.value=f*.018;vb.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);
 src.gain.setValueAtTime(0,t0);out.gain.value=.3*loud;out.connect(to||busS);let t=t0,prev=null;const sh=(d,v,fr,ty)=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=noiseB;b.type=ty;b.frequency.value=fr*K;b.Q.value=1.4;a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+d*.4);a.gain.linearRampToValueAtTime(.0001,t+d);s.connect(b).connect(a).connect(out);s.start(t,Math.random()*.2,d+.02)};
 for(const[p,d,a,b,c]of L){if(c){src.gain.setTargetAtTime(.0001,t,.008);const G={h:[.055,.3,1100],d:[.03,.5,3600],g:[.035,.6,1600],l:[.03,.05,900],x:[.11,.55,4300]}[c];sh(G[0]+.02,G[1],G[2],'bandpass');t+=G[0]}
  PHO[p].forEach((z,i)=>{const q=F[i].frequency;if(prev===null||c)q.setValueAtTime(z*K*(c==='l'?.72:.9),t);q.linearRampToValueAtTime(z*K,t+.045);q.setValueAtTime(z*K,t+Math.max(.046,d-.02))});
  for(const q of[o,o2]){q.frequency.setValueAtTime(f*a,t);q.frequency.exponentialRampToValueAtTime(f*b,t+d)}src.gain.setTargetAtTime(p==='n'?.32:.62,t,.012);t+=d;prev=p;if(c==='h'&&k==='laugh'){src.gain.setTargetAtTime(.0001,t-.02,.012);t+=.03}}
 src.gain.setTargetAtTime(.0001,t-.03,.03);for(const q of[o,o2,vb]){q.start(t0);q.stop(t+.25)}o.onended=()=>{try{out.disconnect()}catch{}};return t-t0}
