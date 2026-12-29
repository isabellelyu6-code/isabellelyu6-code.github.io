// 奶家人的“捏泥”系统：用平滑融合的距离场拼身体，再转成网格。角色都面朝 +z。
const col=h=>new THREE.Color(h);
const E=(x,y,z,rx,ry,rz,c,o={})=>({t:0,p:[x,y,z,rx,ry,rz],c,...o});            // 椭球
const C=(x,y,z,X,Y,Z,r,R,c,o={})=>({t:1,p:[x,y,z,X,Y,Z,r,R],c,...o});          // 锥形胶囊
const Y=(x,y,z,r,h,b,c,o={})=>({t:2,p:[x,y,z,r,h,b],c,...o});                  // 圆柱
const flip=q=>({...q,m:0,p:q.t===1?[-q.p[0],q.p[1],q.p[2],-q.p[3],...q.p.slice(4)]:[-q.p[0],...q.p.slice(1)]});
function dist(q,x,y,z){const p=q.p;
 if(q.g){const s=1-q.g*Math.max(-1.1,Math.min(1.1,(y-p[1])/p[4]));return dist({t:0,p},p[0]+(x-p[0])/s,y,p[2]+(z-p[2])/s)*.88} // 蛋形：上窄下宽
 if(q.t===0){const a=(x-p[0])/p[3],b=(y-p[1])/p[4],c=(z-p[2])/p[5],k=Math.sqrt(a*a+b*b+c*c);if(k<1e-4)return -Math.min(p[3],p[4],p[5]);const u=a/p[3],v=b/p[4],w=c/p[5];return k*(k-1)/Math.sqrt(u*u+v*v+w*w)}
 if(q.t===1){const bx=p[3]-p[0],by=p[4]-p[1],bz=p[5]-p[2],ax=x-p[0],ay=y-p[1],az=z-p[2],t=Math.max(0,Math.min(1,(ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz)));return Math.hypot(ax-bx*t,ay-by*t,az-bz*t)-(p[6]+(p[7]-p[6])*t*t*(3-2*t))}
 if(q.t===3){const Y=y-p[1]-(x*p[5]),R=Math.hypot(x,z)-p[3];return(Math.hypot(R,Y*1.12)-p[4])*.92}
 const dx=Math.hypot(x-p[0],z-p[2])-p[3]+p[5],dy=Math.abs(y-p[1])-p[4]+p[5];return Math.min(Math.max(dx,dy),0)+Math.hypot(Math.max(dx,0),Math.max(dy,0))-p[5]}
const O=(y,R,t,tilt,c,o={})=>({t:3,p:[0,y,0,R,t,tilt],c,...o}); // 圆环
function field(list){const L=[];for(const q of list){L.push(q);if(q.m)L.push(flip(q))}
 const f=(x,y,z)=>{let d=9;for(let i=0;i<L.length;i++){const q=L[i],e=dist(q,x,y,z),k=q.k===undefined?.14:q.k,a=d>e?d-e:e-d;if(d>e)d=e;if(a<k){const h=(k-a)/k;d-=h*h*k/4}}return d};f.L=L;return f}
function clay(list,paint=[],res=40){const f=field(list);let lo=[9,9,9],hi=[-9,-9,-9];
 for(const q of f.L){const p=q.p,B=q.t===0?[-1,1].map(e=>[p[0]+e*p[3]*(1+(q.g||0)),p[1]+e*p[4],p[2]+e*p[5]*(1+(q.g||0))]):q.t===1?[[0,1,2].map(i=>Math.min(p[i],p[i+3])-Math.max(p[6],p[7])),[0,1,2].map(i=>Math.max(p[i],p[i+3])+Math.max(p[6],p[7]))]:q.t===3?[[-p[3]-p[4],p[1]-p[4]*1.3,-p[3]-p[4]],[p[3]+p[4],p[1]+p[4]*1.3,p[3]+p[4]]]:[[p[0]-p[3],p[1]-p[4],p[2]-p[3]],[p[0]+p[3],p[1]+p[4],p[2]+p[3]]];for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],B[0][i]);hi[i]=Math.max(hi[i],B[1][i])}}
 const mg=Math.max(...f.L.map(q=>q.k??.14))/4;lo=lo.map(v=>v-mg);hi=hi.map(v=>v+mg);
 const s=Math.max(...hi.map((h,i)=>h-lo[i]))/res;lo=lo.map(v=>v-s*2.5);const n=hi.map((h,i)=>Math.ceil((h-lo[i])/s)+3),[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
 // 先粗看 4 格一块，离表面远的整块跳过
 for(let k=0;k<nz;k+=4)for(let j=0;j<ny;j+=4)for(let i=0;i<nx;i+=4){const K=Math.min(k+4,nz),J=Math.min(j+4,ny),I=Math.min(i+4,nx),d=f(lo[0]+(i+1.5)*s,lo[1]+(j+1.5)*s,lo[2]+(k+1.5)*s),far=Math.abs(d)>s*6;for(let c=k;c<K;c++)for(let b=j;b<J;b++)for(let a=i;a<I;a++)V[id(a,b,c)]=far?d:f(lo[0]+a*s,lo[1]+b*s,lo[2]+c*s)}
 const at=new Int32Array(V.length).fill(-1),pos=[],nor=[],cl=[],ix=[],ED=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))ED.push([a,a|b]);
 const cs=f.L.map(q=>col(q.c)),pc=paint.map(q=>col(q.c));
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=[];let m=0;for(let a=0;a<8;a++){v[a]=V[id(i+(a&1),j+(a>>1&1),k+(a>>2))];if(v[a]<0)m++}if(!m||m===8)continue;
  let x=0,y=0,z=0,c=0;for(const[a,b]of ED)if(v[a]<0!==v[b]<0){const t=v[a]/(v[a]-v[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;c++}
  x=lo[0]+(i+x/c)*s;y=lo[1]+(j+y/c)*s;z=lo[2]+(k+z/c)*s;
  const e=.012,q1=f(x+e,y-e,z-e),q2=f(x-e,y-e,z+e),q3=f(x-e,y+e,z-e),q4=f(x+e,y+e,z+e),gx=q1-q2-q3+q4,gy=q3+q4-q1-q2,gz=q2+q4-q1-q3,l=Math.hypot(gx,gy,gz)||1;
  at[id(i,j,k)]=pos.length/3;pos.push(x,y,z);nor.push(gx/l,gy/l,gz/l);
  let r=0,g=0,b=0,w=0,nd=9,nc='',np=0;f.L.forEach((q,i)=>{const e=dist(q,x,y,z);if(e<nd){nd=e;nc=q.c;np=q.np}const u0=1/((e>0?e:0)+.03),u=u0*u0*u0*u0*u0;r+=cs[i].r*u;g+=cs[i].g*u;b+=cs[i].b*u;w+=u});r/=w;g/=w;b/=w;
  if(nc!==DARK&&!np)paint.forEach((q,i)=>{const t=Math.max(0,Math.min(1,.5-dist(q,x,y,z)/(q.soft||.1)));r+=(pc[i].r-r)*t;g+=(pc[i].g-g)*t;b+=(pc[i].b-b)*t});
  const nl=l||1,o1=f(x+gx/nl*.1,y+gy/nl*.1,z+gz/nl*.1)/.1,o2=f(x+gx/nl*.28,y+gy/nl*.28,z+gz/nl*.28)/.28,ao=1-Math.max(0,Math.min(1,1-(o1*.4+o2*.6)))*.5,gy2=1-Math.max(0,Math.min(1,1-(y-lo[1])/(hi[1]-lo[1])*1.15))*.42;
  cl.push(r*(.68+.32*ao)*(.96+.04*gy2),g*(.46+.54*ao)*(.93+.07*gy2),b*(.32+.68*ao)*(.8+.2*gy2))}
 const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const v=V[id(i,j,k)]<0;
  if(v!==V[id(i+1,j,k)]<0)quad(at[id(i,j-1,k-1)],at[id(i,j,k-1)],at[id(i,j,k)],at[id(i,j-1,k)],v);
  if(v!==V[id(i,j+1,k)]<0)quad(at[id(i-1,j,k-1)],at[id(i-1,j,k)],at[id(i,j,k)],at[id(i,j,k-1)],v);
  if(v!==V[id(i,j,k+1)]<0)quad(at[id(i-1,j-1,k)],at[id(i,j-1,k)],at[id(i,j,k)],at[id(i-1,j,k)],v)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));G.setIndex(ix);G.f=f;return G}

const CLAY=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,envMapIntensity:.7});
// 软糖质感：边缘一圈暖光
CLAY.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float rm=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);outgoingLight+=diffuseColor.rgb*vec3(1.,.9,.62)*rm*.6;\n#include <opaque_fragment>')};
const flatM={};const mat=(c,o={})=>{const k=c+JSON.stringify(o);return flatM[k]||(flatM[k]=new THREE.MeshStandardMaterial({color:c,roughness:.6,...o}))};
const mesh=(g,m,x=0,y=0,z=0,s=1)=>{const o=new THREE.Mesh(g,typeof m==='string'?mat(m):m);o.position.set(x,y,z);Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.castShadow=true;o.receiveShadow=true;return o};
const BALL=new THREE.SphereGeometry(1,20,14),HALF=new THREE.SphereGeometry(1,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2);
const DARK='#4b3a26',YEL='#f7c23c',PALE='#fbe3ae',GREEN='#6fa36a';

function hit(f,x,y){let z=2.4;for(let i=0;i<90;i++){const d=f(x,y,z);if(d<.002)break;z-=Math.max(d*.7,.002);if(z<-2)break}const e=.01,n=new THREE.Vector3(f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)).normalize();return{p:new THREE.Vector3(x,y,z),n}}
const Z1=new THREE.Vector3(0,0,1);
function stick(f,x,y,o,out=0){const h=hit(f,x,y),g=new THREE.Group();g.add(o);g.position.copy(h.p).addScaledVector(h.n,out);g.quaternion.setFromUnitVectors(Z1,h.n);return g}
// 灰绿眼圈 + 大黑瞳孔，长在头两侧
const LID=new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2);
const EYEG=(()=>{const g=new THREE.SphereGeometry(1,36,24),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.5+.5,p.getY(i)*.5+.5);return g})(),EYEM={};
function eyeMat(o,n,ps){const k=o+n+ps;if(EYEM[k])return EYEM[k];const q=document.createElement('canvas');q.width=q.height=256;const c=q.getContext('2d'),g=c.createRadialGradient(128,128,0,128,128,128),a=.66*ps;g.addColorStop(0,'#07080a');g.addColorStop(a-.05,'#0b0d09');g.addColorStop(a+.02,n);g.addColorStop(a+.12,n);g.addColorStop(Math.min(.93,a+.24),o);g.addColorStop(1,o);c.fillStyle=g;c.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(q);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return EYEM[k]=new THREE.MeshStandardMaterial({map:t,roughness:.13,envMapIntensity:.9})}
function eye(r,o='#b3c47e',n='#5f8a4c',lid,ang=0,lv=0,ps=1){const g=new THREE.Group(),w=mat('#ffffff',{emissive:'#ffffff',emissiveIntensity:.75}),L=[mesh(EYEG,eyeMat(o,n,ps),0,0,-r*.1,[r*1.52,r*1.58,r*.88]),mesh(BALL,w,r*.36,r*.46,r*.64,[r*.2,r*.22,r*.1]),mesh(BALL,w,-r*.34,-r*.4,r*.67,r*.075)];if(lid){const q=mesh(LID,mat(lid,{roughness:.42}),0,r*lv,-r*.06,[r*1.66,r*1.74,r*1.02]);q.rotation.z=ang;L.push(q)}for(const m of L){m.castShadow=false;g.add(m)}g.name='eye';return g}
function curve(f,pts,r=.017,c='#6b4416'){const v=pts.map(([x,y])=>{const h=hit(f,x,y);return h.p.addScaledVector(h.n,.002)});const m=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v),18,r,6),c);m.castShadow=false;return m}
const T5=[-1,-.6,-.25,0,.25,.6,1];
let FX=null;const mth=(o,f,y,w)=>{o.name='mouth';if(FX)FX.m=[f,y,w];return o};
const smile=(f,y,w,k=.03,r=.012)=>mth(curve(f,T5.map(t=>[t*w,y+k*t*t]),r),f,y,w);
const shut=(f,x,y,w,k=-.05,c='#2c2a18')=>curve(f,T5.map(t=>[x+t*w,y+k*t*t]),.02,c);
// 贴着身体表面的一片：嘴、牙、舌头、领带、眼白
function patch(f,g,c,out=.006,nu=18,nv=8,o={}){const p=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const[x,y]=g(i/nu*2-1,j/nv),h=hit(f,x,y);h.p.addScaledVector(h.n,out);p.push(h.p.x,h.p.y,h.p.z);if(i&&j){const a=j*(nu+1)+i,b=a-1,d=a-nu-1,e=d-1;ix.push(e,b,a,e,a,d)}}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(ix);G.computeVertexNormals();const m=mesh(G,mat(c,{roughness:.45,side:THREE.DoubleSide,...o}));m.castShadow=false;return m}
const disc=(f,x,y,w,h,c,out,o)=>patch(f,(u,v)=>{const a=(u+1)*Math.PI;return[x+Math.cos(a)*w*v,y+Math.sin(a)*h*v]},c,out,24,4,o);
// 月牙形大笑
function grin(f,y,w,h,k=.05,teeth=1,c='#23100d'){if(FX&&!FX.m)FX.g=1;const top=u=>y+k*u*u,dep=u=>h*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.3)),.75),L=[patch(f,(u,v)=>[u*w,top(u)-dep(u)*v],c,.007),patch(f,(u,v)=>{const q=u*.62,b=top(q)-dep(q)*.97;return[q*w,b+h*.36*Math.sqrt(Math.max(0,1-u*u))*(1-v)]},'#d8685c',.011)];if(teeth)L.push(patch(f,(u,v)=>[u*w*.86,top(u*.86)-Math.min(dep(u*.86),h*.17)*v],'#fffaf0',.012));return L}
const eyes=(f,x,y,r,o,n,lid,a,v,ps)=>{if(FX)FX.e=[f,x,y,r];return[stick(f,x,y,eye(r,o,n,lid,a,v,ps),-r*.08),stick(f,-x,y,eye(r,o,n,lid,a&&-a,v,ps),-r*.08)]};
const tint=(g,c)=>{const n=g.attributes.position.count,k=col(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const bit=(g,x=0,y=0,z=0,s=1)=>mesh(g,CLAY,x,y,z,s);
// 有手指的手，指尖朝 +x
const HAND={};const handG=c=>HAND[c]||(HAND[c]=clay([E(.01,0,0,.12,.115,.085,c),...[.072,.024,-.024,-.07].map((y,i)=>C(.06,y,.012,[.165,.19,.185,.155][i],y*1.12,.02,.036,.033,c,{k:.028})),C(-.01,.08,.03,.055,.165,.05,.042,.036,c,{k:.045}),C(-.05,0,0,-.16,0,-.03,.095,.1,c,{k:.08})],[],34));
const hand=(c,x,y,z,s=1,ry=0,rz=0,k=1)=>{const o=bit(handG(c),x,y,z,[s*k,k,k]);o.rotation.set(0,ry,rz);return o};
const BROWN='#5a4a2c',FOOT2='#2f4a35';

// 成年奶蛙：小头、粗脖子、梨形大肚子、细脚踝、长脚趾
const legs=(c,foot,w=.27)=>[C(w,.86,-.03,w+.02,.2,-.03,.26,.115,c,{m:1,k:.16}),E(w+.03,.09,.13,.15,.09,.25,foot,{m:1,k:.1}),...[-.075,.0,.075].map(x=>E(w+.03+x,.075,.33-Math.abs(x)*.5,.052,.06,.08,foot,{m:1,k:.05}))];
const frog=(c,foot,o={})=>[E(0,2.4,.05,.285,.3,.3,c,{k:.3}),E(0,2.285,.26,.17,.085,.15,c,{k:.16}),C(0,2.2,.02,0,1.6,-.02,.27,.5,c,{k:.35}),E(0,1.2,.07,.69,.68,.65,c,{k:.45}),E(0,.92,-.05,.5,.3,.45,c,{k:.3}),...legs(c,foot),
 ...(o.arms||[C(.3,1.74,.1,.62,1.36,.3,.15,.155,c,{m:1,k:.14}),C(.62,1.36,.3,.41,1.24,.7,.155,.105,c,{m:1,k:.085})])];
const ankle=c=>[E(.29,.1,.06,.3,.36,.42,c,{soft:.34}),E(-.29,.1,.06,.3,.36,.42,c,{soft:.34})];
const belly=(x,y,z,a,b,c,q='#ffecb8',s=.12)=>E(x,y,z,a,b,c,q,{soft:s});
const bellyHands=c=>[hand(c,.27,1.21,.76,-1,.4,.1,1.02),hand(c,-.27,1.21,.76,1,-.4,-.1,1.02)];
const Yl='#fbd653';
const MODEL={
egg(){const c='#fbd968',g=clay([E(0,.85,0,.65,.87,.63,c,{g:.15}),E(0,1.235,.47,.15,.06,.1,c,{k:.16})],[],56),f=g.f;return{g,h:1.72,add:[...eyes(f,.225,1.375,.062,'#8fb35e','#4c8044',0,0,0,.84),smile(f,1.222,.1,.016,.01)]}},
chick(){const c=Yl,L=[E(0,.72,0,.57,.52,.6,c),C(0,.95,.1,0,1.62,.2,.46,.27,c,{k:.35}),E(0,1.72,.22,.27,.28,.27,c),E(0,1.6,.48,.085,.06,.11,'#f0b035',{k:.07}),E(.53,.86,.02,.12,.32,.36,c,{m:1,k:.05}),C(.53,.7,-.1,.56,.52,-.26,.12,.06,c,{m:1,k:.06}),C(.21,.35,.02,.21,.12,.05,.17,.12,c,{m:1}),E(.21,.07,.14,.14,.075,.22,c,{m:1,k:.06})];
 [[1.42,1.05,.15],[1.13,1.2,.17],[.84,1.24,.175],[.55,1.14,.165],[.26,.95,.14]].forEach(([a,l,w],i)=>{const by=.95,bz=-.42,sx=(i%2-.5)*.05,m=[sx,by+Math.sin(a)*l*.6+.08,bz-Math.cos(a)*l*.6],e=[sx,by+Math.sin(a-.22)*l,bz-Math.cos(a-.22)*l];L.push(C(0,by-.05,bz+.1,...m,.13,w,c,{k:.02}),C(...m,...e,w,w*.8,c,{k:.02}))});
 const R1='#d6372a';L.push(E(0,2.0,.36,.085,.12,.1,R1,{k:.05}),E(0,2.12,.2,.09,.16,.12,R1,{k:.05}),E(0,2.02,.03,.085,.13,.11,R1,{k:.05}),E(.048,1.44,.47,.058,.1,.055,R1,{m:1,k:.03}));const g=clay(L,[],58);return{g,h:2.2,add:[...eyes(g.f,.17,1.77,.055),smile(g.f,1.575,.06,.015,.008)]}},
frog(){const c='#f9cf50',g=clay(frog(c,BROWN),[...ankle(BROWN),belly(0,1.36,.52,.46,.54,.36)],62),f=g.f;return{g,h:2.7,add:[...eyes(f,.19,2.46,.058),smile(f,2.27,.13,.006,.01),...bellyHands(BROWN)]}},
baby(){const c='#ffd450',g=clay([E(0,1.24,.02,.44,.43,.42,c),E(0,.72,0,.49,.44,.45,c,{k:.26}),C(-.17,.42,0,-.18,.12,.02,.18,.15,c),E(-.18,.09,.05,.16,.09,.19,c,{k:.06}),C(.2,.5,.08,.34,.5,.46,.18,.13,c),E(.37,.53,.6,.165,.21,.085,c,{k:.05})],[],50),arm=clay([C(0,0,0,.24,.04,.02,.14,.11,c),C(.24,.04,.02,.4,.12,.04,.11,.075,c,{k:.05})],[],22),f=g.f;
 return{g,h:1.7,add:[...eyes(f,.235,1.36,.085,'#b9c67c','#7f9c56'),...grin(f,1.17,.17,.16,.05,0,'#7a2115')],parts:[['armR',arm,[.38,.86,.03],1],['armL',arm,[-.38,.86,.03],-1]]}},
sigma(){const c='#fac93f',g=clay([E(0,2.2,.04,.37,.37,.36,c),E(0,2.05,.3,.2,.1,.15,c,{k:.16}),C(0,1.95,0,0,1.62,-.02,.34,.44,c,{k:.24}),E(.26,1.55,.2,.33,.27,.27,c,{m:1,k:.09}),E(.64,1.6,-.02,.29,.29,.29,c,{m:1,k:.15}),E(0,1.02,0,.53,.5,.45,c,{k:.26}),C(.72,1.52,.04,.68,1.2,.32,.24,.21,c,{m:1,k:.09}),C(-.66,1.2,.34,.16,1.24,.62,.2,.145,c,{k:.085}),C(.66,1.22,.34,-.14,1.42,.66,.2,.145,c,{k:.075}),...legs(c,BROWN,.25).map((q,i)=>i?q:C(.25,.62,-.01,.27,.2,-.03,.28,.14,c,{m:1,k:.18}))],[E(.28,.1,.06,.3,.3,.42,BROWN,{soft:.26}),E(-.28,.1,.06,.3,.3,.42,BROWN,{soft:.26}),belly(0,.9,.45,.3,.24,.24,'#ffedb8',.2)],66),f=g.f;
 return{g,h:2.57,add:[...eyes(f,.205,2.26,.074,'#a9ba74','#6d8f50','#f6bf38',.1,.12),hand(BROWN,.24,1.26,.72,1,-.25,.05,1.1),hand(BROWN,-.22,1.46,.76,-1,.25,.1,1.1),mth(curve(f,[[-.12,2.035],[-.06,2.05],[0,2.055],[.06,2.05],[.12,2.03]],.012),f,2.05,.1)]}},
bean(){const c='#fcdb48',g=clay([E(0,.74,0,.62,.6,.59,c),C(.27,.32,.03,.28,.1,.05,.17,.115,c,{m:1,k:.1}),E(0,.72,.56,.16,.055,.07,c,{k:.1})],[],54),f=g.f;return{g,h:1.34,add:[...eyes(f,.36,.9,.094,'#c2d58c','#6f9a58'),smile(f,.69,.18,.024,.012)]}},
powder(){const c='#f3a0bd',D=FOOT2,g=clay([...frog(c,D),],[...ankle(D)],62),f=g.f;return{g,h:2.7,add:[...eyes(f,.195,2.46,.064,'#c9ddd0','#7fa79a','#f093b3',.3,.32),mth(curve(f,[[-.13,2.265],[-.05,2.245],[.05,2.25],[.12,2.275],[.16,2.31]],.011,'#8a3355'),f,2.262,.13),...bellyHands(D)]}},
mouse(){const c='#fad95f',g=clay([E(0,.66,0,.545,.53,.48,c),C(0,.95,.02,0,1.36,.05,.36,.29,c,{k:.42}),E(0,1.24,.32,.13,.06,.1,c,{k:.12}),C(.42,.92,.02,.62,.52,.12,.13,.075,c,{k:.08}),C(.21,.3,0,.21,.12,.04,.17,.13,c,{m:1}),E(.21,.07,.1,.14,.075,.19,c,{m:1,k:.06}),E(.36,1.5,-.02,.12,.12,.07,c,{m:1,k:.1})],[],50),f=g.f,
  ear=new THREE.LatheGeometry([[0,.0],[.14,.012],[.25,.04],[.315,.085],[.345,.075],[.35,.03],[.3,-.025],[.18,-.05],[0,-.055]].reverse().map(p=>new THREE.Vector2(...p)),36);ear.rotateX(Math.PI/2);tint(ear,'#f7d560');{const p=ear.attributes.position,k=ear.attributes.color,a=col('#f8dc9a');for(let i=0;i<p.count;i++){const q=Math.hypot(p.getX(i),p.getY(i));if(p.getZ(i)>-.001&&q<.27)k.setXYZ(i,a.r,a.g,a.b)}}
  const ears=[1,-1].map(q=>{const e=bit(ear,q*.5,1.72,.0);e.rotation.set(-.05,q*.22,0);return e}),arm=clay([C(0,0,0,.24,.24,.06,.125,.09,c),E(.28,.32,.08,.115,.115,.08,c,{k:.06}),C(.25,.36,.08,.21,.46,.08,.042,.038,c,{k:.05}),C(.3,.38,.08,.31,.49,.09,.042,.038,c,{k:.05}),C(.35,.34,.08,.42,.42,.09,.042,.036,c,{k:.05})],[],26),
  tail=bit(tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.1,.3,-.38],[.4,.14,-.55],[.72,.2,-.55],[.92,.4,-.5],[1.15,.42,-.48]].map(v=>new THREE.Vector3(...v))),28,.034,8),c));return{g,h:2.05,add:[...ears,...eyes(f,.2,1.42,.058),smile(f,1.215,.1,.02,.01),tail],parts:[['wave',arm,[-.36,.95,.03],-1]]}},
dog(){const c='#f0cb5e',D='#54483a',g=clay([E(0,.88,-.22,.37,.36,.6,c),C(0,1.0,.2,0,1.32,.36,.35,.31,c,{k:.2}),E(0,1.5,.38,.33,.31,.32,c),E(0,1.33,.56,.24,.17,.17,c,{k:.15}),C(.23,.75,.22,.25,.2,.25,.17,.115,c,{m:1}),C(.24,.75,-.6,.26,.2,-.6,.18,.115,c,{m:1}),E(.25,.085,.31,.125,.085,.17,D,{m:1,k:.06}),E(.26,.085,-.54,.125,.085,.17,D,{m:1,k:.06})],[belly(0,.72,.42,.22,.24,.2,'#ffeebc',.2),E(0,.52,-.15,.24,.16,.4,'#ffeebc',{soft:.2}),E(.25,.12,.28,.2,.16,.24,D,{soft:.16}),E(-.25,.12,.28,.2,.16,.24,D,{soft:.16}),E(.26,.12,-.56,.2,.16,.24,D,{soft:.16}),E(-.26,.12,-.56,.2,.16,.24,D,{soft:.16})],58),f=g.f;

 const earG=clay([C(-.06,-.02,0,.12,.03,.02,.07,.085,D,{k:.06}),C(.12,.02,.02,.21,-.2,.06,.1,.055,D,{k:.09}),C(.02,-.03,.03,.19,-.17,.07,.07,.05,D,{k:.09})],[],34),ears=[1,-1].map(q=>{const e=bit(earG,q*.27,1.8,.34,[q,1,1]);e.rotation.set(-.15,q*.15,0);return e}),tail=clay([C(0,0,0,0,.24,-.17,.1,.085,c),C(0,.24,-.17,.0,.5,-.13,.085,.045,c)],[],22);
 return{g,h:1.92,add:[...ears,shut(f,.155,1.6,.075,-.045),shut(f,-.155,1.6,.075,-.045),...grin(f,1.46,.2,.25,.04)],parts:[['tail',tail,[0,1.08,-.72],1]]}},
poop(){const c='#f6d077',g=clay([O(.25,.46,.25,.05,c,{k:.09}),E(0,.25,0,.5,.22,.5,c,{k:.09}),O(.62,.33,.225,-.07,c,{k:.07}),E(0,.6,0,.36,.22,.36,c,{k:.09}),O(.95,.2,.2,.08,c,{k:.07}),E(0,.95,0,.24,.2,.24,c,{k:.09}),E(0,1.3,.01,.31,.27,.3,c,{k:.05}),C(0,1.45,0,.03,1.66,0,.2,.1,c,{k:.12}),C(.03,1.66,0,-.08,1.82,.02,.09,.03,c,{k:.06})],[],62),f=g.f;return{g,h:1.88,add:[...eyes(f,.165,1.38,.055,'#a9ba74','#5f8a60'),smile(f,1.23,.085,.022,.011)]}},
cat(){const c='#f2d549',g=clay([E(0,.55,-.42,.66,.54,.78,c),E(0,.62,.2,.5,.56,.42,c,{k:.3}),E(0,1.12,.3,.44,.36,.37,c,{k:.3}),E(0,.99,.62,.12,.05,.07,c,{k:.1}),C(.25,1.34,.25,.35,1.6,.22,.15,.03,c,{m:1,k:.07}),C(.29,.3,.35,.31,.1,.55,.16,.12,c,{m:1}),E(.31,.08,.62,.135,.08,.16,c,{m:1,k:.05}),...[-.075,0,.075].map(x=>E(.31+x,.065,.76,.045,.05,.055,'#f8c92a',{m:1,k:.025})),E(.56,.2,-.62,.22,.2,.36,c,{m:1,k:.1}),E(.62,.08,-.34,.12,.075,.2,c,{m:1,k:.06}),C(-.3,.18,-1.1,-.72,.13,-.72,.12,.09,c,{k:.08})],[E(.31,1.44,.36,.06,.1,.09,'#f8c23a',{soft:.05}),E(-.31,1.44,.36,.06,.1,.09,'#f8c23a',{soft:.05})],60),f=g.f;return{g,h:1.68,add:[...eyes(f,.235,1.2,.075,'#b4c67c','#86a45c'),smile(f,.965,.1,.014,.01)]}},
fish(){const c='#f7d064',T1='#a87d2c',g=clay([E(0,1.78,.1,.29,.3,.3,c),E(0,1.67,.32,.16,.08,.14,c,{k:.14}),C(0,1.6,.04,0,1.1,.02,.31,.43,c,{k:.3}),C(0,1.05,.02,0,.6,-.08,.43,.31,c,{k:.3}),C(0,.6,-.08,0,.24,-.4,.3,.15,c,{k:.2}),C(0,.24,-.4,0,.16,-.75,.15,.08,c,{k:.1}),E(.18,.16,-.95,.22,.07,.15,c,{m:1,k:.1}),C(.36,1.35,.04,.6,.98,.12,.14,.1,c,{m:1,k:.08}),E(.64,.86,.14,.09,.18,.06,c,{m:1,k:.08})],[belly(0,1.0,.45,.36,.5,.3,'#ffeec2',.1),E(.3,.15,-1.02,.16,.1,.14,T1,{soft:.2}),E(-.3,.15,-1.02,.16,.1,.14,T1,{soft:.2})],58),f=g.f;return{g,h:2.1,add:[...eyes(f,.18,1.85,.053),smile(f,1.655,.12,.01,.01)]}},
rabbit(){const c='#fad650',g=clay([E(0,.7,0,.55,.54,.5,c),E(0,1.34,.02,.37,.34,.34,c,{k:.3}),E(0,1.25,.34,.1,.045,.07,c,{k:.1}),C(.14,1.58,-.02,.2,1.82,-.04,.09,.1,c,{m:1,k:.1}),E(.24,2.0,-.05,.165,.4,.085,c,{m:1,k:.13}),E(.29,2.16,-.06,.15,.24,.08,c,{m:1,k:.12}),C(.38,.98,.0,.6,1.3,.04,.16,.14,c,{m:1,k:.12}),C(.6,1.3,.04,.33,1.63,.08,.14,.115,c,{m:1,k:.05}),C(.2,.35,0,.21,.12,.04,.18,.135,c,{m:1}),E(.21,.08,.12,.14,.08,.2,c,{m:1,k:.06}),E(-.16,.52,-.47,.15,.15,.14,'#fbe6a4',{k:.04})],[E(.255,2.04,.05,.075,.27,.06,'#fbc99a',{soft:.08}),E(-.255,2.04,.05,.075,.27,.06,'#fbc99a',{soft:.08})],58),f=g.f;return{g,h:2.45,add:[...eyes(f,.2,1.42,.062),smile(f,1.225,.095,.018,.01)]}},
tea(){const c='#f0ce62',D='#57503f',L=[Y(0,1.2,0,.6,.46,.1,c),E(0,.74,0,.58,.36,.54,c,{k:.18}),C(.25,.5,0,.27,.2,.02,.18,.13,c,{m:1}),E(.27,.09,.08,.16,.095,.2,D,{m:1,k:.05}),C(.56,1.18,.06,.68,.92,.32,.125,.11,c,{m:1,k:.08}),C(.68,.92,.32,.36,.88,.62,.11,.085,c,{m:1,k:.05})];
 for(let i=0;i<14;i++){const F2=t=>{const a=-1.5+t*3;return[.6+Math.cos(a)*.4,1.24+Math.sin(a)*.34]},a=F2(i/14),b=F2((i+1)/14);L.push(C(a[0],a[1],-.05,b[0],b[1],-.05,.085,.085,c,{k:.045}))}
 const g=clay(L,[belly(0,.72,.56,.32,.26,.2,'#fff0c4',.2)],58),f=g.f,cup=mesh(new THREE.LatheGeometry([[.6,1.6],[.6,1.68],[.575,1.71],[.53,1.7],[.515,1.6],[.5,1.45]].map(p=>new THREE.Vector2(...p)),40),mat('#fbefcf',{side:THREE.DoubleSide,roughness:.35})),t=mesh(new THREE.CylinderGeometry(.52,.52,.03,32),mat('#5a4218',{roughness:.08}),0,1.672,0),lv=[];for(let i=0;i<9;i++){const a=i*2.4,q=.08+i%4*.09,m=mesh(BALL,i%2?'#3a3a1a':'#c9b877',Math.cos(a)*q,1.69,Math.sin(a)*q,[.09,.012,.022]);m.rotation.y=a*1.7;lv.push(m)}
 return{g,h:1.85,add:[cup,t,...lv,shut(f,.21,1.42,.085,-.05,'#34402a'),shut(f,-.21,1.42,.085,-.05,'#34402a'),...grin(f,1.29,.2,.24,.045),hand(D,.25,.88,.71,-1,.35,.35,1.05),hand(D,-.25,.88,.71,1,-.35,-.35,1.05)]}}};

const built={};
const pack=(n,L)=>{const g=new THREE.Group();g.name=n;g.visible=false;g.add(...L);return g};
function make(id){FX={};const m=MODEL[id](),{e,m:q}=FX;FX=null;if(e){const[f,x,y,r]=e;m.add.push(pack('haE',[1,-1].map(k=>shut(f,k*x,y-r*.3,r*1.5,-r*.95))))}
 if(q){const[f,y,w]=q;m.add.push(pack('ha',grin(f,y+w*.12,w*1.25,w*1.35,w*.3)),pack('talk',grin(f,y+w*.1,w*.8,w*.62,w*.1,0)),pack('oh',[disc(f,0,y-w*.12,w*.42,w*.5,'#3a1410',.018),disc(f,0,y-w*.3,w*.26,w*.2,'#d8685c',.022)]))}return m}
// 表情：'' 平静，talk 说话，ha 大笑，oh 惊讶
function pose3(o,k){if(o.mk===k)return;o.mk=k;const F=o.fx,h=k==='ha',m=!!F.mouth;if(F.haE){F.haE.visible=h;for(const e of o.eyes)e.visible=!h}for(const e of o.eyes)e.scale.setScalar(k==='oh'?1.14:1);if(m){F.mouth.visible=!k;for(const n of['ha','talk','oh'])if(F[n])F[n].visible=n===k}}
const feel=t=>/[哈嘿嘻]|耶|好吃|谢谢|太好了|赢了/.test(t)?'ha':/！！|？！|！？|什么？|糟|不可能|不好了|吓|啊！/.test(t)?'oh':'talk';
function build(id){const m=built[id]||(built[id]=make(id)),root=new THREE.Group(),b=new THREE.Group();root.add(b);const k=mesh(m.g,CLAY);b.add(k);m.add.forEach(o=>b.add(o.clone()));root.body=b;root.bl=Math.random()*4;root.eyes=[];b.traverse(o=>{if(o.name==='eye')root.eyes.push(o)});root.fx={};b.children.forEach(o=>{if(o.name&&o.name!=='eye')root.fx[o.name]=o});root.mk='';root.h=m.h;root.parts={};
 (m.parts||[]).forEach(([n,g,p,s])=>{const o=mesh(g,CLAY,...p);o.scale.x=s;b.add(o);root.parts[n]=o});
 return root}
