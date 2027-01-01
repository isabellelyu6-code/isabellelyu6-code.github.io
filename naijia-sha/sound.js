// 声音：音效和音乐全部现场合成，没有音频文件。
let AC,busM,busS,noiseB,mute=false,mt=0,mi=0,mood='',tuneNow='';
const VOL={mus:6,sfx:8};
function audio(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.connect(AC.destination);busS=AC.createGain();busM=AC.createGain();busS.connect(c);
 // 音乐加一点房间回声
 const d=AC.createDelay(.6),fb=AC.createGain(),wet=AC.createGain(),lp=AC.createBiquadFilter();d.delayTime.value=.27;fb.gain.value=.28;wet.gain.value=.22;lp.type='lowpass';lp.frequency.value=2200;busM.connect(c);busM.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet);wet.connect(c);
 noiseB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const b=noiseB.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;volume()}if(AC.state==='suspended')AC.resume()}catch{}}
function volume(){if(!AC)return;const t=AC.currentTime;busS.gain.setTargetAtTime(mute?0:VOL.sfx/8,t,.03);busM.gain.setTargetAtTime(mute?0:VOL.mus/4.5,t,.08)}
function beep(f,d=.1,v=.08,ty='triangle',to=f,at=0,bus){if(!AC||mute)return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(bus||busS);o.start(t);o.stop(t+d+.02)}
function hiss(d,v,f=3000,at=0,ty='highpass',bus){if(!AC||mute)return;const t=AC.currentTime+at,s=AC.createBufferSource(),q=AC.createBiquadFilter(),a=AC.createGain();s.buffer=noiseB;q.type=ty;q.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q).connect(a).connect(bus||busS);s.start(t,Math.random()*.2);s.stop(t+d+.02)}
// 柔和的长音，给和弦铺底
function pad(f,d,v,at){const t=AC.currentTime+at,o=AC.createOscillator(),q=AC.createBiquadFilter(),a=AC.createGain();o.type='sawtooth';o.frequency.value=f;q.type='lowpass';q.frequency.value=620;a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+d*.3);a.gain.linearRampToValueAtTime(.0001,t+d);o.connect(q).connect(a).connect(busM);o.start(t);o.stop(t+d+.02)}
const SFX={get:()=>[660,880,1100].forEach((f,i)=>beep(f,.16,.07,'triangle',f,i*.07)),hit:()=>{beep(180,.4,.16,'sawtooth',60);hiss(.35,.14,900);[784,988,1319].forEach((f,i)=>beep(f,.3,.07,'square',f,.08+i*.06))},bad:()=>beep(220,.35,.1,'square',90),bell:()=>[0,.5,1].forEach(a=>beep(196,.9,.12,'triangle',190,a)),jump:()=>beep(300,.15,.07,'triangle',600),thud:()=>{beep(90,.5,.2,'sine',40);hiss(.2,.08,300,0,'lowpass')},
 step:r=>{const hard=/kitchen|pool|hall/.test(r);hiss(.045,hard?.05:.03,hard?1500:500,0,hard?'bandpass':'lowpass');beep(hard?210:150,.05,.022,'sine',90)},cup:()=>[523,659,784,1047,1319].forEach((f,i)=>beep(f,.35,.07,'triangle',f,i*.09)),page:()=>hiss(.12,.04,2500),tick:()=>beep(1200,.04,.03,'square')};
/* 曲子：每行是 [每拍秒数, 和弦, 旋律(八分音符, 0 是休止), 选项]。和弦写成根音+类型，旋律写半音数，从 A3 算起。 */
const HZ=n=>220*Math.pow(2,n/12),CH={m:[0,3,7],M:[0,4,7],7:[0,4,10]};
const SONG={
title:[.6,'0m 0m 5m 5m -4M 3M -5M -57',[12,0,0,15,0,14,12,0, 7,0,0,0,0,0,10,11, 12,0,0,17,0,15,14,0, 12,0,0,0,0,0,0,0, 8,0,12,0,15,0,14,12, 10,0,7,0,3,0,0,0, 11,0,0,14,0,11,7,0, 4,0,0,0,7,0,11,0],{pad:.016,bass:'walk',br:1}],
walk:[.54,'3M 0m -4M -2M 3M 0m 5m -2M',[7,0,10,0,15,0,14,10, 12,0,7,0,0,0,3,5, 8,0,12,0,15,0,12,8, 10,0,5,0,0,0,7,8, 7,0,10,0,15,0,19,17, 15,0,12,0,0,0,7,0, 8,0,5,0,12,0,10,8, 10,0,14,0,0,0,0,0],{pad:.011,bass:'two',br:1}],
inv:[.68,'0m 0m -4M -57 0m 5m -57 0m',[0,0,12,0,0,0,15,0, 0,14,0,0,11,0,0,0, 0,0,8,0,0,0,12,0, 0,11,0,0,7,0,0,0, 0,0,12,0,0,0,19,0, 0,17,0,0,15,0,0,0, 0,0,14,0,0,0,11,0, 12,0,0,0,0,0,0,0],{pad:.02,bass:'one'}],
court:[.42,'-7m -7m -3M -57 -7m 1M -7m -57',[5,0,5,8,0,5,0,12, 0,10,0,8,0,7,5,0, 9,0,5,0,0,12,0,9, 11,0,7,0,4,0,7,11, 5,0,5,8,0,12,0,17, 0,13,0,12,0,8,0,5, 5,0,8,0,12,0,10,8, 7,0,11,0,14,0,0,0],{pad:.013,bass:'run',dr:1}],
duel:[.33,'0m 0m 3M -2M 0m 0m -4M -57',[12,12,0,12,15,0,14,12, 0,7,0,10,12,0,0,0, 15,15,0,15,19,0,17,15, 14,0,10,0,14,0,17,0, 12,12,0,12,15,0,17,19, 0,24,0,22,19,0,15,0, 20,0,15,0,12,0,15,0, 11,14,17,20,0,0,0,0],{pad:.012,bass:'run',dr:2}],
seek:[.38,'-4M 1M 3M -4M -4M 1M 3M -4M',[8,0,12,0,15,0,12,0, 17,0,13,0,8,0,0,0, 10,0,15,0,19,0,15,0, 20,0,15,0,12,0,0,0, 8,12,15,12,20,0,15,0, 17,13,8,13,17,0,20,0, 19,0,17,0,15,0,10,0, 8,0,0,0,0,0,0,0],{bass:'two',dr:1,br:1}],
night:[1.1,'0m -4M 0m -57',[0,0,0,0,12,0,0,0, 0,0,0,0,8,0,0,0, 0,0,0,0,15,0,14,0, 0,0,0,0,11,0,0,0],{pad:.024,bass:'one'}],
end:[.62,'3M -2M 0m -4M 3M -2M -4M 3M',[7,0,10,0,15,0,0,14, 10,0,5,0,0,0,0,0, 12,0,15,0,19,0,0,17, 15,0,12,0,0,0,0,0, 7,0,10,0,15,0,17,19, 22,0,17,0,14,0,10,0, 12,0,15,0,20,0,19,15, 15,0,0,0,0,0,0,0],{pad:.018,bass:'two',br:1}]};
for(const k in SONG){const s=SONG[k];s[1]=s[1].split(' ').map(c=>[+c.slice(0,-1),CH[c.slice(-1)]])}
// 现在该放哪首
function tune(){if(typeof mode==='undefined'||mode==='load')return'';if(rolling)return'end';if(mode==='title')return'title';if(view==='vig')return'';if(HS)return HS.kind==='dodge'&&HS.U?(HS.U.st==='chase'||HS.U.st==='hold'?'duel':HS.prep>0||HS.done?'seek':'inv'):'seek';if(U)return'duel';if(night)return'night';if(view==='manor')return S&&S.ph==='inv'?(mood?'inv':''):'walk';return mood}
function music(){if(!AC||mute||document.hidden)return;const k=tune(),now=AC.currentTime;if(k!==tuneNow){tuneNow=k;mi=0;mt=now+.45}const s=SONG[k];if(!s||!VOL.mus)return;if(mt<now)mt=now+.05;
 const e=s[0]/2,L=s[2].length,o=s[3];while(mt<now+.4){const at=mt-now,i=mi%L,[r,c]=s[1][(i/8|0)%s[1].length],b=i%8,n=s[2][i],lap=mi/L|0,soft=o.br&&lap%3===2;
  if(n&&!soft){beep(HZ(n),.34,.03,'triangle',HZ(n),at,busM);beep(HZ(n)*2,.16,.007,'sine',HZ(n)*2,at,busM)}
  if(soft&&b%2===0)beep(HZ(r+12+c[(b/2)%3]),.26,.018,'triangle',HZ(r+12+c[(b/2)%3]),at,busM);
  if(b===0&&o.pad)c.forEach(q=>pad(HZ(r+q),e*8,o.pad,at));
  let bn=null;if(o.bass==='one'){if(b===0)bn=r}else if(o.bass==='two'){if(b===0)bn=r;if(b===4)bn=r+c[2]}else if(o.bass==='walk'){if(b%2===0)bn=r+[c[0],c[1],c[2],c[1]][b/2]}else bn=b%4===3?r+12:r;
  if(bn!==null){while(bn>-2)bn-=12;beep(HZ(bn-12),Math.min(.5,e*1.8),.075,'triangle',HZ(bn-12),at,busM)}
  if(o.dr){if(b%4===0)beep(130,.13,.1,'sine',45,at,busM);if(b%4===2)hiss(.09,.045,1800,at,'bandpass',busM);if(o.dr>1||b%2===0)hiss(.03,.016,7000,at,'highpass',busM)}
  mi++;mt+=e}}
