// 奶家人的“捏泥”系统：用平滑融合的距离场拼身体，再转成网格。角色都面朝 +z。
const col=h=>new THREE.Color(h);
const E=(x,y,z,rx,ry,rz,c,o={})=>({t:0,p:[x,y,z,rx,ry,rz],c,...o});            // 椭球
const C=(x,y,z,X,Y,Z,r,R,c,o={})=>({t:1,p:[x,y,z,X,Y,Z,r,R],c,...o});          // 锥形胶囊
const Y=(x,y,z,r,h,b,c,o={})=>({t:2,p:[x,y,z,r,h,b],c,...o});                  // 圆柱
const boneLR=(b,k)=>Array.isArray(b)?b.map(x=>typeof x==='string'?x.replace('*',k):x):b&&b.replace('*',k);
const flip=q=>({...q,m:0,b:boneLR(q.b,'R'),p:q.t===1?[-q.p[0],q.p[1],q.p[2],-q.p[3],...q.p.slice(4)]:[-q.p[0],...q.p.slice(1)]});
function dist(q,x,y,z){const p=q.p;
 if(q.g){const s=1-q.g*Math.max(-1.1,Math.min(1.1,(y-p[1])/p[4]));return dist({t:0,p},p[0]+(x-p[0])/s,y,p[2]+(z-p[2])/s)*.88} // 蛋形：上窄下宽
 if(q.t===0){const a=(x-p[0])/p[3],b=(y-p[1])/p[4],c=(z-p[2])/p[5],k=Math.sqrt(a*a+b*b+c*c);if(k<1e-4)return -Math.min(p[3],p[4],p[5]);const u=a/p[3],v=b/p[4],w=c/p[5];return k*(k-1)/Math.sqrt(u*u+v*v+w*w)}
 if(q.t===1){const bx=p[3]-p[0],by=p[4]-p[1],bz=p[5]-p[2],ax=x-p[0],ay=y-p[1],az=z-p[2],t=Math.max(0,Math.min(1,(ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz)));return Math.hypot(ax-bx*t,ay-by*t,az-bz*t)-(p[6]+(p[7]-p[6])*(q.l?t:t*t*(3-2*t)))}
 if(q.t===3){const Y=y-p[1]-(x*p[5]),R=Math.hypot(x,z)-p[3];return(Math.hypot(R,Y*1.12)-p[4])*.92}
 if(q.t===4){const H=p[4],t0=(y-p[1])/H,t=t0<0?0:t0>1?1:t0,e=t-EGGK;let s=0,d=0;for(const k of EGGC){d=d*e+s;s=s*e+k}s+=(t0-t)*d;const R=Math.hypot(x,z)/p[3],m=Math.sqrt(R*R+s*s);if(m<.05)return -p[3]*.6;const D=(m-1)*m/Math.hypot(R/p[3],s*d/H),F=p[1]-y,h=Math.max(.16-Math.abs(D-F),0)/.16;return Math.max(D,F)+h*h*.04}
 const dx=Math.hypot(x-p[0],z-p[2])-p[3]+p[5],dy=Math.abs(y-p[1])-p[4]+p[5];return Math.min(Math.max(dx,dy),0)+Math.hypot(Math.max(dx,0),Math.max(dy,0))-p[5]}
const O=(y,R,t,tilt,c,o={})=>({t:3,p:[0,y,0,R,t,tilt],c,...o}); // 圆环
// 奶蛋：剖面曲线是从原片轮廓量出来的（宽高比 .835，最宽在 38% 高，底部压平）
const EGGC=[15.332,-15.087,-0.666,5.935,-1.611,-1.123,2.192,-0.008],EGGK=0.399;
const EG=(y,r,H,c,o={})=>({t:4,p:[0,y,0,r,H],c,...o});
function field(list){const L=[];for(const q of list){L.push({...q,b:boneLR(q.b,'L')});if(q.m)L.push(flip(q))}
 for(const q of L)if(q.t===1){const p=q.p;q.bs=[(p[0]+p[3])/2,(p[1]+p[4])/2,(p[2]+p[5])/2,Math.hypot(p[0]-p[3],p[1]-p[4],p[2]-p[5])/2+Math.max(p[6],p[7])+(q.k===undefined?.14:q.k)]}
 const f=(x,y,z)=>{let d=9;for(let i=0;i<L.length;i++){const q=L[i],s=q.bs;if(s){const r=s[3]+d;if(r<0)continue;const a=x-s[0],b=y-s[1],c=z-s[2];if(a*a+b*b+c*c>r*r)continue}const e=dist(q,x,y,z),k=q.k===undefined?.14:q.k,a=d>e?d-e:e-d;if(d>e)d=e;if(a<k){const h=(k-a)/k;d-=h*h*k/4}}return d};f.L=L;return f}
// bones：骨头名单。每个顶点按离哪块泥近来分配骨头，弯的时候皮是连着的
function clay(list,paint=[],res=40,bones=null){const f=field(list);let lo=[9,9,9],hi=[-9,-9,-9];
 for(const q of f.L){const p=q.p,B=q.t===0?[-1,1].map(e=>[p[0]+e*p[3]*(1+(q.g||0)),p[1]+e*p[4],p[2]+e*p[5]*(1+(q.g||0))]):q.t===1?[[0,1,2].map(i=>Math.min(p[i],p[i+3])-Math.max(p[6],p[7])),[0,1,2].map(i=>Math.max(p[i],p[i+3])+Math.max(p[6],p[7]))]:q.t===3?[[-p[3]-p[4],p[1]-p[4]*1.3,-p[3]-p[4]],[p[3]+p[4],p[1]+p[4]*1.3,p[3]+p[4]]]:q.t===4?[[-p[3],p[1],-p[3]],[p[3],p[1]+p[4],p[3]]]:[[p[0]-p[3],p[1]-p[4],p[2]-p[3]],[p[0]+p[3],p[1]+p[4],p[2]+p[3]]];for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],B[0][i]);hi[i]=Math.max(hi[i],B[1][i])}}
 const mg=Math.max(...f.L.map(q=>q.k??.14))/4;lo=lo.map(v=>v-mg);hi=hi.map(v=>v+mg);
 const s=Math.max(...hi.map((h,i)=>h-lo[i]))/res;lo=lo.map(v=>v-s*2.5);const n=hi.map((h,i)=>Math.ceil((h-lo[i])/s)+3),[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
 // 先粗看 4 格一块，离表面远的整块跳过
 for(let k=0;k<nz;k+=4)for(let j=0;j<ny;j+=4)for(let i=0;i<nx;i+=4){const K=Math.min(k+4,nz),J=Math.min(j+4,ny),I=Math.min(i+4,nx),d=f(lo[0]+(i+1.5)*s,lo[1]+(j+1.5)*s,lo[2]+(k+1.5)*s),far=Math.abs(d)>s*6;for(let c=k;c<K;c++)for(let b=j;b<J;b++)for(let a=i;a<I;a++)V[id(a,b,c)]=far?d:f(lo[0]+a*s,lo[1]+b*s,lo[2]+c*s)}
 const at=new Int32Array(V.length).fill(-1),pos=[],nor=[],cl=[],ix=[],ED=[],si=[],sw=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))ED.push([a,a|b]);
 const cs=f.L.map(q=>col(q.c)),pc=paint.map(q=>col(q.c));
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=[];let m=0;for(let a=0;a<8;a++){v[a]=V[id(i+(a&1),j+(a>>1&1),k+(a>>2))];if(v[a]<0)m++}if(!m||m===8)continue;
  let x=0,y=0,z=0,c=0;for(const[a,b]of ED)if(v[a]<0!==v[b]<0){const t=v[a]/(v[a]-v[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;c++}
  x=lo[0]+(i+x/c)*s;y=lo[1]+(j+y/c)*s;z=lo[2]+(k+z/c)*s;
  const e=.012,q1=f(x+e,y-e,z-e),q2=f(x-e,y-e,z+e),q3=f(x-e,y+e,z-e),q4=f(x+e,y+e,z+e),gx=q1-q2-q3+q4,gy=q3+q4-q1-q2,gz=q2+q4-q1-q3,l=Math.hypot(gx,gy,gz)||1;
  {const G=Math.hypot(gx,gy,gz)/(4*e)||1,D=Math.max(-s*.5,Math.min(s*.5,f(x,y,z)))/Math.max(G,.5);x-=gx/l*D;y-=gy/l*D;z-=gz/l*D}
  at[id(i,j,k)]=pos.length/3;pos.push(x,y,z);nor.push(gx/l,gy/l,gz/l);
  if(bones){const A=new Float32Array(bones.length);for(const q of f.L){const e=dist(q,x,y,z),u=1/Math.pow((e>0?e:0)+(q.ws||.05),3);if(Array.isArray(q.b)){let t=(y-q.b[3])/(q.b[2]-q.b[3]);t=Math.max(0,Math.min(1,t));t=t*t*(3-2*t);A[bones.indexOf(q.b[0])]+=u*t;A[bones.indexOf(q.b[1])]+=u*(1-t)}else A[Math.max(0,bones.indexOf(q.b||'body'))]+=u}const I=[...A.keys()].sort((a,b)=>A[b]-A[a]).slice(0,4);let S=0;for(const k of I)S+=A[k];for(let k=0;k<4;k++){si.push(I[k]||0);sw.push(k<I.length?A[I[k]]/S:0)}}
  let r=0,g=0,b=0,w=0,nd=9,nc='',np=0;f.L.forEach((q,i)=>{const e=dist(q,x,y,z);if(e<nd){nd=e;nc=q.c;np=q.np}const u0=1/((e>0?e:0)+.03),u=u0*u0*u0*u0*u0;r+=cs[i].r*u;g+=cs[i].g*u;b+=cs[i].b*u;w+=u});r/=w;g/=w;b/=w;
  if(!np)paint.forEach((q,i)=>{const t=Math.max(0,Math.min(1,.5-dist(q,x,y,z)/(q.soft||.1)));r+=(pc[i].r-r)*t;g+=(pc[i].g-g)*t;b+=(pc[i].b-b)*t});
  const nl=l||1,o1=f(x+gx/nl*.1,y+gy/nl*.1,z+gz/nl*.1)/.1,o2=f(x+gx/nl*.28,y+gy/nl*.28,z+gz/nl*.28)/.28,ao=1-Math.max(0,Math.min(1,1-(o1*.4+o2*.6)))*.34,gy2=bones?1-Math.max(0,Math.min(1,1-(y-lo[1])/(hi[1]-lo[1])*1.15))*.42:1;
  cl.push(r*(.94+.06*ao),g*(.84+.16*ao)*(.86+.14*gy2),b*(.6+.4*ao)*(.62+.38*gy2))}
 const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const v=V[id(i,j,k)]<0;
  if(v!==V[id(i+1,j,k)]<0)quad(at[id(i,j-1,k-1)],at[id(i,j,k-1)],at[id(i,j,k)],at[id(i,j-1,k)],v);
  if(v!==V[id(i,j+1,k)]<0)quad(at[id(i-1,j,k-1)],at[id(i-1,j,k)],at[id(i,j,k)],at[id(i,j,k-1)],v);
  if(v!==V[id(i,j,k+1)]<0)quad(at[id(i-1,j-1,k)],at[id(i,j-1,k)],at[id(i,j,k)],at[id(i-1,j,k)],v)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));if(bones){G.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4))}G.setIndex(ix);G.f=f;return G}

/* ---------- 皮肤：光滑软糯的哑光软胶。光绕过去、透进去，暗处发暖橙，不反光，只留一点很宽很淡的亮面 ---------- */
const CLAY=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.74,envMapIntensity:.5});
const WARM={value:0}; // 实景地图里（冷光）为 1
CLAY.onBeforeCompile=s=>{s.uniforms.wm=WARM;s.vertexShader=s.vertexShader.replace('#include <shadowmap_vertex>',THREE.ShaderChunk.shadowmap_vertex.replace(/shadowNormalBias/g,'shadowNormalBias*3.2'));
 
 const K=THREE.ShaderChunk,one=(t,a,b)=>t.includes(a)?t.replace(a,b):(console.warn('skin',a),t);
 const phys=one(K.lights_physical_pars_fragment,'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
  'vec3 wr=vec3(.52,.36,.2);float nl=dot(geometryNormal,directLight.direction);vec3 wl=clamp((vec3(nl)+wr)/(1.+wr),0.,1.);wl*=wl*(1.5-.5*wl);reflectedLight.directDiffuse+=wl*directLight.color*BRDF_Lambert(material.diffuseColor);');
 const beg=K.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\(([^;]*)\) : 1\.0;/g,
  'directLight.color*=(directLight.visible&&receiveShadow)?mix(1.,getShadow($1),smoothstep(.12,.6,dot(geometryNormal,directLight.direction))):1.;');
 s.fragmentShader=`uniform float wm;
`+s.fragmentShader.replace('#include <lights_physical_pars_fragment>',phys).replace('#include <lights_fragment_begin>',beg)
 .replace('#include <opaque_fragment>',`vec3 al=max(diffuseColor.rgb,vec3(.015)),ir=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/al;
float l=max(dot(ir,vec3(.35,.5,.15)),1e-4),nv=clamp(dot(normalize(vViewPosition),normal),0.,1.);
vec3 tn=mix(vec3(1.),ir/l,mix(.42,.5,wm));float k=pow(l/(l+.5),mix(.72,.86,wm))*mix(1.32,1.36,wm),sa=clamp((al.r-al.b)/al.r*1.5,0.,1.);k/=1.+max(k-.78,0.)*.75; // 压住反差，像泡棉里散开的光
float dk=clamp(1.-k*1.05,0.,1.);
vec3 sk=pow(al,1.+vec3(.0,.42,.75)*dk*sa+vec3(0.,mix(.17,.33,wm),mix(.72,.6,wm))*sa)*k*tn; // 越暗越橙
sk+=mix(al,vec3(1.,.95,.82),.35)*pow(1.-nv,2.6)*k*.15; // 一圈柔边
sk=mix(sk,vec3(1.,.96,.84)*k,smoothstep(.7,1.3,k)*.16); // 受光面泛奶油色
vec3 vn=normalize(normal);float sb=exp(-pow((abs(vn.x)-.66)/.19,2.))*smoothstep(-.55,.25,vn.y)*(1.-smoothstep(.55,.85,vn.y))+.75*exp(-pow((vn.y-.8)/.2,2.))*exp(-vn.x*vn.x*7.); // 棚拍那种两侧长条柔光
sk=mix(sk,min(mix(al,vec3(1.,.9,.62),.6)*(k*1.2+.02),vec3(1.1)),sb*.2);
outgoingLight=sk+(reflectedLight.directSpecular+reflectedLight.indirectSpecular)*.3;
#include <opaque_fragment>`)};
const flatM={};const mat=(c,o={})=>{const k=c+JSON.stringify(o);return flatM[k]||(flatM[k]=new THREE.MeshStandardMaterial({color:c,roughness:.6,...o}))};
const mesh=(g,m,x=0,y=0,z=0,s=1)=>{const o=new THREE.Mesh(g,typeof m==='string'?mat(m):m);o.position.set(x,y,z);Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.castShadow=true;o.receiveShadow=true;return o};
const BALL=new THREE.SphereGeometry(1,20,14),HALF=new THREE.SphereGeometry(1,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2);

function hit(f,x,y){let z=2.4;for(let i=0;i<90;i++){const d=f(x,y,z);if(d<.002)break;z-=Math.max(d*.7,.002);if(z<-2)break}const e=.01,n=new THREE.Vector3(f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)).normalize();return{p:new THREE.Vector3(x,y,z),n}}
const Z1=new THREE.Vector3(0,0,1),X1=new THREE.Vector3(1,0,0);
function curve(f,pts,r=.017,c='#6b4416',out=.002){const v=pts.map(([x,y])=>{const h=hit(f,x,y);return h.p.addScaledVector(h.n,out)}),g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v),22,r,7),p=g.attributes.position,q=new THREE.Vector3(),k=new THREE.CatmullRomCurve3(v);for(let i=0;i<p.count;i++){const t=Math.floor(i/8)/22,w=.25+.75*Math.pow(Math.sin(Math.PI*Math.max(.02,Math.min(.98,t))),.6);k.getPointAt(t,q);p.setXYZ(i,q.x+(p.getX(i)-q.x)*w,q.y+(p.getY(i)-q.y)*w,q.z+(p.getZ(i)-q.z)*w)}const m=mesh(g,c);m.castShadow=false;return m}
const T5=[-1,-.6,-.25,0,.25,.6,1];
const tint=(g,c)=>{const n=g.attributes.position.count,k=col(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const bit=(g,x=0,y=0,z=0,s=1)=>mesh(g,CLAY,x,y,z,s);

/* ---------- 眼睛：一片微微鼓起的浅绿圆片嵌在头侧，黑瞳孔会转，肉色眼皮会合 ---------- */
const EYEG=(()=>{const g=new THREE.SphereGeometry(1,48,32),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.5+.5,p.getY(i)*.5+.5);return g})(),EYEM={},
 PUP=new THREE.SphereGeometry(1.055,40,10,0,Math.PI*2,0,.52).rotateX(Math.PI/2),LID=new THREE.SphereGeometry(1.1,28,12,0,Math.PI*2,0,Math.PI/2);
function eyeMat(o,n){const k=o+n;if(EYEM[k])return EYEM[k];const q=document.createElement('canvas');q.width=q.height=256;const c=q.getContext('2d'),g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,n);g.addColorStop(.52,n);g.addColorStop(.68,o);g.addColorStop(.82,o);g.addColorStop(.91,n);g.addColorStop(.965,'#2a3a1e');g.addColorStop(1,'#2a3a1e');c.fillStyle=g;c.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(q);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return EYEM[k]=new THREE.MeshStandardMaterial({map:t,roughness:.3,envMapIntensity:.4})}
function eye(r,o='#86a866',n='#4f7d40',lid,tilt=0,low=0){const g=new THREE.Group(),b=new THREE.Group();b.scale.set(r,r*1.07,r*.5);g.add(b);const L=[mesh(EYEG,eyeMat(o,n)),mesh(PUP,mat('#050605',{roughness:.35,envMapIntensity:.15}),0,0,0,[.94,1.06,1]),mesh(BALL,mat('#ffffff',{emissive:'#ffffff',emissiveIntensity:.55}),.22,.4,.94,[.12,.15,.05])];L[1].name='pup';if(lid){const q=new THREE.Group(),m=mesh(LID,mat(lid,{roughness:.5,envMapIntensity:.6}));m.name='lid';m.rotation.x=-1.4+low;q.rotation.z=tilt;q.add(m);b.add(q);g.userData.low=low;m.castShadow=false}for(const m of L){m.castShadow=m.receiveShadow=false;b.add(m)}g.name='eye';return g}
let FX=null;
const eyes=(f,x,y,r,o={})=>{if(FX)FX.e=[f,x,y,r];return[1,-1].map(k=>{const h=hit(f,k*x,y),g=eye(r,o.o,o.n,o.lid||FX.c,-k*(o.tilt||0),o.low||0),n=h.n.clone().lerp(Z1,o.face??.25);n.y*=.62;n.normalize();g.position.copy(h.p).addScaledVector(h.n,-r*(o.sink??.1));{const X=new THREE.Vector3(0,1,0).cross(n).normalize();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,n.clone().cross(X),n))}g.children[0].scale.y*=o.sy||1.12;return g})};
const arcs=(f,x,y,w,c='#3a2f1c')=>[1,-1].map(k=>{const m=curve(f,T5.map(t=>[k*x+t*w,y-w*.62*t*t+k*t*-.006]),w*.2,c,.006);m.name='arc';return m});

/* ---------- 嘴：一张网格，在 抿着 / 说话 / 大笑 / 惊讶 之间平滑变形 ---------- */
const MOUTHM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.25,side:THREE.DoubleSide});
function mouth(f,y,w,o={}){const nu=22,nv=6,S={shut:o.low?{w:w*.98,h:w*o.deep*.66,k:w*.16,d:0}:{w,h:.0075,k:o.k??.03,d:0},talk:{w:w*.82,h:w*.55,k:.02,d:0},ha:{w:w*(o.big||1.2),h:w*(o.deep||1.15),k:w*.2,d:0},oh:{w:w*.46,h:w*.62,k:0,d:w*.3}},
 lay=(s,open)=>{const P=[],top=u=>y+s.k*u*u+s.d*Math.sqrt(1-u*u*.999),dep=u=>s.h*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.7)),.72)+s.d*Math.sqrt(1-u*u*.999),out=(x,Y,e)=>{const h=hit(f,x,Y);h.p.addScaledVector(h.n,e+(o.lift||0));P.push(h.p.x,h.p.y,h.p.z)},
  sheet=(F,e)=>{for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const[a,b]=F(i/nu*2-1,j/nv);out(a,b,e)}},R=open?o.low?.006:.009:.0025;
  sheet((u,v)=>[u*(s.w+R),top(u)+R*.6-(dep(u)+R*1.5)*v],.003);
  sheet((u,v)=>[u*s.w,top(u)-dep(u)*v],.006);
  const th=open===2?1:open===1?.6:0;
  sheet((u,v)=>{const q=u*.6,D=dep(q),b=top(q)-D*.96;return[q*s.w,b+D*(open?.34:0)*Math.sqrt(1-u*u*.999)*(1-v)]},.008);
  sheet((u,v)=>{const q=u*.88,jag=1+.28*Math.cos(u*Math.PI*4.5);return[q*s.w,top(q)-Math.min(dep(q)*.9,s.h*.17*jag*th)*v]},.01);
  sheet((u,v)=>{const q=u*.56,D=dep(q),b=top(q)-D*.93;return[q*s.w,b+(o.low&&open===2?s.h*.13*(1+.25*Math.cos(u*Math.PI*3)):0)*(1-v)]},.011);return P};
 const base=lay(S.shut,o.low?2:0),G=new THREE.BufferGeometry(),n=base.length/3,ix=[],c=new Float32Array(n*3),per=(nu+1)*(nv+1);
 for(let L=0;L<5;L++)for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=L*per+j*(nu+1)+i;col([o.lip||'#6e4a20','#341611','#8d3c33','#f3ecdc','#eee6d4'][L]).multiplyScalar(L===1?.75+.5*j/nv:1).toArray(c,a*3);if(i&&j){const b=a-1,d=a-nu-1,e=d-1;ix.push(e,b,a,e,a,d)}}
 G.setAttribute('position',new THREE.Float32BufferAttribute(base,3));G.setAttribute('color',new THREE.BufferAttribute(c,3));G.setIndex(ix);const nn=new Float32Array(n*3);for(let i=0;i<n;i++)hit(f,base[i*3],base[i*3+1]).n.toArray(nn,i*3);G.setAttribute('normal',new THREE.BufferAttribute(nn,3));G.morphAttributes.position=[lay(S.talk,1),lay(S.ha,2),lay(S.oh,3)].map(p=>new THREE.Float32BufferAttribute(p,3));
 const m=new THREE.Mesh(G,MOUTHM);m.name='mouth';m.frustumCulled=false;if(FX)FX.m=[f,y,w,o];return m}

// 上唇：从脸上鼓出来的一片小嘴沿，底下是往里收的。跟嘴一起变形
function lip(g,f,y,w,o={}){const nu=30,nv=16,A=w*(o.pout??.17),H=w*(o.rise||1),rim=o.rim??.07,P0=g.attributes.position,C0=g.attributes.color;
 const S=[{w,k:o.k??.03,d:0,a:1},{w:w*.84,k:.02,d:0,a:.9},{w:w*(o.big||1.2),k:w*.2,d:0,a:.42},{w:w*.5,k:0,d:w*.3,a:.7}];
 const lay=s=>{const P=[],E=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv,e=Math.pow(1-u*u,.9),q=Math.min(1,v/.72),th=Math.max(0,(v-.72)/.28)*Math.PI/2,x=u*s.w*1.06,yE=y+rim*w*e+s.k*u*u+s.d*Math.sqrt(1-u*u*.999),Y=yE+(1-q)*H*Math.sqrt(e+.0001)+(v>.72?-.004-rim*w*e*Math.sin(th):0),b=q*q*(3-2*q),O=A*s.a*e*(v>.72?Math.cos(th)*1:Math.pow(b,1.25)),h=hit(f,x,Y);h.p.addScaledVector(h.n,O*.8+.0008);P.push(h.p.x,h.p.y,h.p.z+O*.45);E.push(O)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(ix);G.computeVertexNormals();const N=G.attributes.normal,n=new THREE.Vector3();for(let i=0;i<N.count;i++){const h=hit(f,P[i*3],P[i*3+1]).n,t=clip(E[i]/(A*.16),0,1)*(i>=N.count-nu-1?1:1);n.fromBufferAttribute(N,i).lerp(h,1-t).normalize();N.setXYZ(i,n.x,n.y,n.z)}return G};
 const ix=[];for(let j=1;j<=nv;j++)for(let i=1;i<=nu;i++){const a=j*(nu+1)+i,b=a-1,d=a-nu-1,e=d-1;ix.push(e,b,a,e,a,d)}
 const G=lay(S[0]),p=G.attributes.position,c=new Float32Array(p.count*3),u=col(o.under||'#8f6636'),t=new THREE.Color(),near=[];for(let i=0;i<P0.count;i++)if(P0.getZ(i)>0&&Math.abs(P0.getX(i))<w*1.5&&Math.abs(P0.getY(i)-y)<w*2)near.push(i);
 for(let i=0;i<p.count;i++){let r=0,gg=0,b=0,W=0;for(const n of near){const d=(P0.getX(n)-p.getX(i))**2+(P0.getY(n)-p.getY(i))**2;if(d>.005)continue;const k=1/(d+1e-5)**2;r+=C0.getX(n)*k;gg+=C0.getY(n)*k;b+=C0.getZ(n)*k;W+=k}t.setRGB(r/W,gg/W,b/W);const v=Math.floor(i/(nu+1))/nv;if(v>.74)t.lerp(u,Math.min(1,(v-.74)/.14)*.8);t.toArray(c,i*3)}
 G.setAttribute('color',new THREE.BufferAttribute(c,3));const M=S.slice(1).map(lay);G.morphAttributes.position=M.map(m=>m.attributes.position);G.morphAttributes.normal=M.map(m=>m.attributes.normal);
 const m=new THREE.Mesh(G,CLAY);m.name='lip';m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;return m}
// 眼窝和嘴唇底下那片暖暖的影子，直接画进皮肤颜色里
function shade(g,[f,ex,ey,er],[mf,y,w]){const p=g.attributes.position,c=g.attributes.color;for(let i=0;i<p.count;i++){if(p.getZ(i)<0)continue;const x=p.getX(i),Y=p.getY(i),d=(Y-y+w*.5)/(w*.75),e=Math.exp(-((x/(w*1.15))**2)-d*d)*clip((y+.01-Y)/.03,0,1),q=Math.hypot(Math.abs(x)-ex,Y-ey)/er,s=Math.exp(-Math.max(0,q-1)*5)*.6,k=Math.min(1,e*1.15+s);c.setXYZ(i,c.getX(i)*(1-.17*k),c.getY(i)*(1-.24*k),c.getZ(i)*(1-.4*k))}}

/* ---------- 手脚 ---------- */
const DK='#6f6854';
// 手：指尖朝 +x，拇指朝 +y
const HAND={};const handG=(c,n)=>HAND[c+n]||(HAND[c+n]=n>3?clay([E(.06,-.005,0,.125,.1,.068,c),...[.078,.026,-.026,-.076].map((y,i)=>C(.1,y*.95,.0,[.215,.24,.23,.19][i],y*1.25,.045,.043,.032,c,{k:.02,l:1})),C(.0,.06,.02,.1,.145,.045,.05,.032,c,{k:.07,l:1}),C(-.1,0,0,.03,0,0,.07,.088,c,{k:.1})],[],44):
 clay([E(.02,0,0,.105,.09,.072,c),...[.052,0,-.052].map(y=>C(.06,y*.9,0,.145-Math.abs(y)*.5,y*1.2,.01,.041,.031,c,{k:.025,l:1})),C(0,.05,.01,.05,.115,.02,.04,.03,c,{k:.06,l:1})],[],32));
const frameQ=(d,t)=>{const x=new THREE.Vector3(...d).normalize(),y=new THREE.Vector3(...t);y.addScaledVector(x,-x.dot(y)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,new THREE.Vector3().crossVectors(x,y)))};
const mir=o=>{const g=new THREE.Group();g.scale.x=-1;g.add(o);return g};
// 左右各一只，装在前臂骨头上
function hands(E0,W,c=DK,s=1,n=4){const mk=()=>{const o=bit(handG(c,n),...W,s);o.quaternion.copy(frameQ([W[0]-E0[0],W[1]-E0[1],W[2]-E0[2]],[0,0,1]));return o};return[['foreL',mk()],['foreR',mir(mk())]]}
// 奶蛙的脚：细脚踝，往外撇的长脚掌，趾尖发灰
const FOOT={};const footG=(c,d)=>FOOT[c]||(FOOT[c]=clay([C(0,.16,-.02,0,.075,.02,.088,.085,c,{k:.08}),E(0,.045,.14,.12,.05,.2,c,{k:.07}),...[-1,0,1].map(x=>C(x*.05,.05,.18,x*.13,.034,.39-Math.abs(x)*.05,.06,.042,c,{k:.055,l:1}))],[E(0,.03,.44,.3,.12,.2,d,{soft:.2})],40));
const feet=(x,z,c,d=DK,ry=.5,b='shin',s=1)=>{const mk=()=>{const o=bit(footG(c,d),x,0,z,s);o.rotation.y=ry;return o};return[[b+'L',mk()],[b+'R',mir(mk())]]};
// 圆桩短腿：平平的脚底；paw 有颜色就是带趾头的爪子
const stub=(x,z,r,h,c,o={})=>[Y(x,h/2+.01,z,r,h/2+.01,Math.min(r,h/2)*.75,c,{m:1,k:o.k||.12,b:'leg*'}),C(x*.96,h*.9,z*.6,x,h*.3,z,r*1.02,r*.98,c,{m:1,k:.18,b:'leg*'})];
const paws=(x,y,z,r,c,n=3,b='leg')=>{const mk=()=>{const L=[E(0,.085,-r*.02,r*1.02,.115,r*1.0,c,{k:.05})],sp=r*2/n;for(let i=0;i<n;i++){const u=(i-(n-1)/2)*sp;L.push(E(u,.074,r*.62-Math.abs(u)*.45,sp*.56,.088,r*.62,c,{k:.02}))}return bit(HAND['p'+r+c+n]||(HAND['p'+r+c+n]=clay(L,[],56)),x,y,z)};return[[b+'L',mk()],[b+'R',mir(mk())]]};
const arm2=(S,E0,W,a,b,c0,c,k=.13)=>[C(...S,...E0,a,b,c,{m:1,k,b:'arm*'}),C(...E0,...W,b,c0,c,{m:1,k:.06,b:'fore*'})];
const belly=(x,y,z,a,b,c,q='#f4e4ce',s=.07)=>E(x,y,z,a,b,c,q,{soft:s});

/* ---------- 每个人 ---------- */
const Yl='#f4c650',mirB=b=>({...b,...Object.fromEntries(Object.entries(b).filter(([k])=>k.endsWith('L')).map(([k,v])=>[k.slice(0,-1)+'R',[-v[0],v[1],v[2],v[3].endsWith('L')?v[3].slice(0,-1)+'R':v[3]]]))});
// 成年蛙：小头一路滑到溜肩，大肚子，细脚踝
function frogish(c,o={}){const S=[.5,1.68,0],e=[.85,1.37,.03],W=[1.14,1.05,.08],B=mirB({root:[0,0,0],body:[0,.8,0,'root'],belly:[0,1.22,0,'body'],head:[0,2.05,0,'body'],armL:[...S,'body'],foreL:[...e,'armL'],legL:[.3,.8,0,'root'],shinL:[.37,.44,0,'legL']}),
 L=[E(0,2.43,.03,.262,.285,.275,c,{k:.3,b:'head'}),E(0,2.315,.235,.165,.07,.115,c,{k:.15,b:'head'}),C(0,2.5,.03,0,1.4,-.01,.25,.62,c,{k:.3,b:['head','body',2.3,1.78]}),E(0,1.19,.08,.78,.7,.72,c,{k:.3,b:'belly'}),E(0,.86,-.02,.58,.34,.5,c,{k:.3}),E(0,.72,-.4,.1,.09,.2,c,{k:.25}),
  C(.05,2.1,-.01,.47,1.66,-.01,.2,.185,c,{m:1,k:.2}),...arm2(S,e,W,.18,.15,.095,c),C(.3,.84,-.02,.37,.44,0,.28,.175,c,{m:1,k:.14,l:1,b:'leg*'}),C(.37,.44,0,.4,.14,-.02,.175,.08,c,{m:1,k:.08,l:1,b:'shin*'})],
 g=clay(L,[belly(0,1.3,.55,.68,.57,.55,'#f4e3cd',.07),E(W[0],W[1],W[2],.2,.2,.2,DK,{soft:.26}),E(-W[0],W[1],W[2],.2,.2,.2,DK,{soft:.26})],74,Object.keys(B)),f=g.f;
 return{g,f,c,h:2.7,bones:B,A:{S,E:e,W,bp:[.36,1.27,.79],hang:[.96,.88,.12],by:1.2,bz:.77,bw:.78,hip:1.0,hd:[.3,2.5]},leg:.8,add:[...hands(e,W),...feet(.4,-.02,c)]}}
const MODEL={
egg(){const c='#f8c552',B={root:[0,0,0],body:[0,.36,0,'root'],head:[0,.84,0,'body']},g=clay([EG(0,.695,1.66,c,{b:['head','body',1.1,.3]}),E(0,1.21,.45,.13,.055,.09,c,{k:.16,b:'head'})],[],84,Object.keys(B)),f=g.f;FX.c=c;return{g,h:1.66,bones:B,jelly:1,add:[...eyes(f,.224,1.315,.088,{face:.8,sy:1.06,sink:-.36}).map(o=>['head',o]),['head',mouth(f,1.178,.122,{k:.034,pout:.36,rise:.72,rim:.15})]]}},
chick(){const c='#f3c552',B=mirB({root:[0,0,0],body:[0,.5,0,'root'],belly:[0,.7,0,'body'],head:[0,1.35,0,'body'],comb:[0,1.9,.05,'head'],armL:[.42,1.18,.02,'body'],legL:[.25,.35,0,'root'],tail:[0,.85,-.38,'body']}),R1='#cf4038',
 L=[E(0,1.66,.06,.29,.3,.29,c,{b:'head',k:.3}),C(0,1.74,.05,0,.72,.0,.28,.56,c,{k:.3,b:['head','body',1.55,1.05]}),E(0,.66,.02,.57,.5,.55,c,{k:.3,b:'belly'}),E(0,1.49,.36,.1,.05,.11,'#efc452',{k:.1,b:'head'}),
  E(.47,.92,.01,.12,.22,.2,c,{m:1,k:.2,b:'arm*'}),E(.59,.68,-.01,.085,.25,.2,c,{m:1,k:.06,b:'arm*'}),...stub(.25,.03,.17,.24,c)];
 const TL=[];[[1.62,1.12],[1.3,1.16],[1.0,1.12],[.7,1.02],[.4,.88],[.1,.7]].forEach(([a,l],i)=>{let x=(i%2-.5)*.05,y=.1,z=-.02,q=a+.12;const P=[[x,y,z]];for(let j=0;j<6;j++){q-=j<2?.02:.3;y+=Math.sin(q)*l/6;z-=Math.cos(q)*l/6;P.push([x,y,z])}for(let j=0;j<6;j++)TL.push(C(...P[j],...P[j+1],[.05,.09,.125,.15,.155,.15][j],[.09,.125,.15,.155,.15,.12][j],c,{k:.02}))});const tl=bit(clay(TL,[],TOUCH?84:100),0,.78,-.34,[.72,1,1]);
  FX.c=c;const cm=bit(clay([E(0,.02,.02,.06,.1,.21,R1,{k:.05}),E(0,.11,.15,.055,.1,.075,R1,{k:.05}),E(0,.19,.01,.06,.16,.08,R1,{k:.04}),E(0,.12,-.14,.055,.13,.07,R1,{k:.04})],[],56),0,1.93,.05);
 const g=clay(L,[],76,Object.keys(B)),f=g.f;return{g,h:2.2,bones:B,wing:1,soft:{comb:[.5,17,.16],tail:[.35,11,.2]},add:[['comb',cm],['tail',tl],...eyes(f,.2,1.72,.076).map(o=>['head',o]),['head',mouth(f,1.487,.085,{k:.012,big:1.35})]]}},
frog(){const c=Yl;FX.c=c;const m=frogish(c),f=m.f;m.add.push(...eyes(f,.19,2.51,.074,{o:'#74b85e',n:'#378a3e'}).map(o=>['head',o]),['head',mouth(f,2.315,.125,{k:.006})]);return m},
powder(){const c='#ea96ad';FX.c=c;const m=frogish(c),f=m.f;m.add.push(...eyes(f,.19,2.51,.066,{o:'#86cf98',n:'#3c9468',tilt:.28,low:.3}).map(o=>['head',o]),['head',mouth(f,2.315,.125,{k:.014,lip:'#8d4358'})]);return m},
baby(){const c='#fbcb48',S=[.38,.8,.03],e=[.57,.7,.06],W=[.73,.64,.1],B=mirB({root:[0,0,0],body:[0,.4,0,'root'],belly:[0,.6,0,'body'],head:[0,.95,0,'body'],armL:[...S,'body'],foreL:[...e,'armL'],legL:[.2,.42,0,'root']});FX.c=c;
 const g=clay([E(0,1.24,.02,.45,.45,.43,c,{b:'head',k:.2}),E(0,.66,.01,.49,.43,.45,c,{k:.24,b:'belly'}),...arm2(S,e,W,.145,.135,.11,c,.14),...stub(.235,.03,.155,.36,c,{k:.09}),E(.24,.07,.1,.155,.07,.2,c,{m:1,k:.06,b:'leg*'}),E(0,1.15,.4,.13,.05,.07,c,{k:.1,b:'head'})],[],58,Object.keys(B)),f=g.f;return{g,h:1.7,bones:B,leg:.38,A:{S,E:e,W,bp:[.42,.62,.44],hang:[.66,.46,.14],by:.66,bz:.5,bw:.5,hip:.55,hd:[.36,1.35]},add:[...eyes(f,.245,1.34,.108,{o:'#b6cc8c',n:'#82a866'}).map(o=>['head',o]),['head',mouth(f,1.15,.14,{k:.03,deep:1})]]}},
sigma(){const c='#f0b43a',S=[.6,1.68,-.02],e=[.9,1.32,0],W=[1.14,1.02,.1],B=mirB({root:[0,0,0],body:[0,.95,0,'root'],belly:[0,1.2,0,'body'],head:[0,2.0,0,'body'],armL:[...S,'body'],foreL:[...e,'armL'],legL:[.27,.92,0,'root'],shinL:[.31,.5,0,'legL']});FX.c=c;
 const g=clay([E(0,2.34,.03,.275,.27,.28,c,{b:'head',k:.18}),E(0,2.13,.1,.215,.17,.215,c,{b:'head',k:.12}),E(0,2.03,.22,.11,.07,.09,c,{b:'head',k:.07}),E(.13,2.385,.225,.085,.035,.06,c,{m:1,b:'head',k:.05}),
  C(0,2.15,-.03,0,1.7,-.05,.25,.36,c,{k:.16,l:1,b:['head','body',2.1,1.85]}),C(.1,1.98,-.06,.46,1.72,-.06,.13,.17,c,{m:1,k:.14}),E(.25,1.52,.17,.29,.23,.2,c,{m:1,k:.05}),E(0,1.46,-.05,.55,.32,.33,c,{k:.22}),E(0,1.1,.0,.37,.36,.3,c,{k:.24,b:'belly'}),E(0,.86,-.02,.38,.24,.33,c,{k:.16}),
  E(.6,1.64,-.02,.25,.25,.25,c,{m:1,k:.09,b:'arm*'}),E(.78,1.46,.06,.17,.19,.17,c,{m:1,k:.07,b:'arm*'}),...arm2(S,e,W,.2,.165,.095,c,.1),E(.98,1.22,.04,.155,.155,.14,c,{m:1,k:.08,b:'fore*'}),C(.25,.86,-.01,.31,.5,.0,.24,.165,c,{m:1,k:.12,b:'leg*'}),C(.31,.5,0,.33,.14,-.02,.165,.09,c,{m:1,k:.07,b:'shin*'})],
  [E(W[0],W[1],W[2],.19,.19,.19,DK,{soft:.24}),E(-W[0],W[1],W[2],.19,.19,.19,DK,{soft:.24})],80,Object.keys(B)),f=g.f;
 return{g,h:2.57,bones:B,leg:.85,A:{S,E:e,W,hang:[.86,.98,.08],by:1.36,bz:.42,bw:.55,hip:.95,hd:[.28,2.42]},add:[...hands(e,W,DK,1.06),...feet(.33,-.02,c,DK,.35),...eyes(f,.165,2.315,.062,{o:'#9dbd84',n:'#527f48',tilt:.3,low:.62}).map(o=>['head',o]),['head',mouth(f,2.115,.11,{k:-.014})]]}},
bean(){const c='#f6d050',B=mirB({root:[0,0,0],body:[0,.4,0,'root'],head:[0,.7,0,'body'],legL:[.26,.3,0,'root']});FX.c=c;
 const g=clay([E(0,.74,0,.61,.605,.59,c,{b:['head','body',1.1,.35]}),C(.25,.28,.02,.29,.065,.03,.15,.085,c,{m:1,k:.1,l:1,b:'leg*'}),E(0,.625,.545,.17,.05,.06,c,{k:.14,b:'head'})],[],76,Object.keys(B)),f=g.f;return{g,h:1.34,bones:B,leg:.26,jelly:.7,add:[...eyes(f,.345,.87,.135,{o:'#b9cda4',n:'#8fb08a',face:.35}).map(o=>['head',o]),['head',mouth(f,.625,.17,{k:.022,deep:.95,lift:.008,pout:.1})]]}},
mouse(){const c='#f4c956',S=[.38,.96,.02],e=[.58,.8,.05],W=[.75,.68,.08],B=mirB({root:[0,0,0],body:[0,.5,0,'root'],belly:[0,.62,0,'body'],head:[0,1.15,0,'body'],earL:[.27,1.62,0,'head'],armL:[...S,'body'],foreL:[...e,'armL'],legL:[.29,.32,0,'root'],tail:[0,.25,-.42,'body'],tail2:[.55,.16,-.62,'tail']});FX.c=c;
 const g=clay([E(0,1.47,.03,.31,.3,.3,c,{b:'head',k:.3}),C(0,1.58,.03,0,.72,0,.29,.56,c,{k:.3,b:['head','body',1.45,1]}),E(0,.64,.01,.585,.5,.53,c,{k:.3,b:'belly'}),E(0,1.3,.31,.13,.055,.09,c,{k:.13,b:'head'}),...arm2(S,e,W,.15,.14,.095,c,.16),...stub(.3,.04,.165,.24,c)],[],70,Object.keys(B)),f=g.f,
  ear=new THREE.LatheGeometry([[0,.0],[.14,.01],[.22,.032],[.27,.07],[.298,.105],[.318,.098],[.322,.06],[.29,-.005],[.19,-.05],[0,-.065]].reverse().map(p=>new THREE.Vector2(...p)),44);ear.rotateX(Math.PI/2);tint(ear,c);{const p=ear.attributes.position,k=ear.attributes.color,a=col('#f4b98c'),b=col(c);for(let i=0;i<p.count;i++){const q=Math.hypot(p.getX(i),p.getY(i));if(p.getZ(i)>-.001&&q<.29){const m=b.clone().lerp(a,Math.min(1,(.3-q)*9));k.setXYZ(i,m.r,m.g,m.b)}}}
  const ears=()=>{const o=bit(ear,.475,1.77,-.02);o.rotation.set(-.08,.2,0);return o},tp=[[.0,.3,-.4],[.28,.16,-.58],[.55,.16,-.62],[.85,.24,-.58],[1.02,.42,-.52],[1.2,.5,-.5]].map(v=>new THREE.Vector3(...v)),tl=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp),40,.044,9);{const p=tl.attributes.position,k=new THREE.CatmullRomCurve3(tp),q=new THREE.Vector3();for(let i=0;i<p.count;i++){const t=Math.floor(i/10)/40,w=1.25-t*.75;k.getPointAt(t,q);p.setXYZ(i,q.x+(p.getX(i)-q.x)*w,q.y+(p.getY(i)-q.y)*w,q.z+(p.getZ(i)-q.z)*w)}}
  return{g,h:2.05,bones:B,leg:.32,A:{S,E:e,W,bp:[.43,.8,.45],hang:[.69,.66,.08],by:.8,bz:.56,bw:.6,hip:.7,hd:[.3,1.6]},soft:{earL:[.42,15,.13],earR:[.42,15,.13],tail:[.4,8,.16]},add:[['earL',ears()],['earR',mir(ears())],['tail',bit(tint(tl,c))],...eyes(f,.215,1.52,.08,{o:'#c3d3a2',n:'#86a877'}).map(o=>['head',o]),['head',mouth(f,1.295,.11,{k:.022})]]}},
dog(){const c='#e9ca72',D='#7d745c',B=mirB({root:[0,0,0],body:[0,.8,-.2,'root'],belly:[0,.75,0,'body'],head:[0,1.2,.25,'body'],earL:[.2,1.78,.28,'head'],legL:[.24,.66,.24,'root'],hindL:[.25,.66,-.58,'root'],tail:[0,1.0,-.72,'body'],tail2:[0,1.25,-.92,'tail']});FX.c=c;
 const g=clay([E(0,.9,-.28,.39,.37,.58,c,{k:.24}),C(0,.92,.14,0,1.4,.36,.43,.34,c,{k:.24,b:['head','belly',1.5,1.0]}),E(0,1.54,.36,.315,.32,.31,c,{k:.2,b:'head'}),E(0,1.34,.5,.235,.22,.17,c,{k:.2,b:'head'}),
  C(.245,.72,.24,.26,.16,.27,.205,.15,c,{m:1,k:.14,b:'leg*'}),C(.25,.72,-.58,.27,.16,-.58,.215,.145,c,{m:1,k:.14,b:'hind*'}),C(0,1.0,-.72,0,1.25,-.92,.11,.09,c,{k:.1,b:'tail'}),C(0,1.25,-.92,0,1.62,-.9,.09,.055,c,{k:.06,b:'tail2'})],
  [belly(0,.7,.46,.25,.2,.2,'#f4e6d0',.06),E(0,.5,-.15,.24,.14,.42,'#f4e6d0',{soft:.1})],76,Object.keys(B)),f=g.f,
  earG=clay([C(-.08,-.16,0,.03,.08,0,.13,.125,D,{k:.08}),C(.03,.09,.02,.17,.07,.1,.12,.15,D,{k:.07}),C(.17,.04,.14,.335,-.2,.27,.165,.085,D,{k:.06,l:1})],[],52),ears=()=>{const o=bit(earG,.25,1.79,.24,[1.05,1.05,.42]);o.rotation.set(-.05,.25,0);return o};
 return{g,h:1.92,bones:B,quad:1,leg:.6,rest:'ha',soft:{earL:[.6,13,.12],earR:[.6,13,.12]},add:[['earL',ears()],['earR',mir(ears())],...paws(.26,0,.3,.15,D),...paws(.27,0,-.55,.145,D,3,'hind'),...arcs(f,.155,1.63,.072).map(o=>['head',o]),['head',mouth(f,1.475,.19,{big:1.08,deep:1.45,k:.02,low:1})]]}},
poop(){const c='#ebbd5e',B={root:[0,0,0],t0:[0,.1,0,'root'],t1:[0,.45,0,'t0'],t2:[0,.8,0,'t1'],head:[0,1.08,0,'t2'],tip:[0,1.55,0,'head']};FX.c=c;
 const g=clay([O(.23,.53,.235,.03,c,{k:.07,b:'t0'}),E(0,.22,0,.55,.2,.55,c,{k:.09,b:'t0'}),O(.6,.4,.215,-.05,c,{k:.1,b:'t1'}),E(0,.58,0,.42,.2,.42,c,{k:.09,b:'t1'}),O(.93,.25,.2,.05,c,{k:.1,b:'t2'}),E(0,.93,0,.3,.2,.3,c,{k:.09,b:'t2'}),E(0,1.26,.01,.35,.26,.34,c,{k:.07,b:'head'}),C(0,1.38,0,.03,1.62,-.01,.28,.125,c,{k:.2,b:['tip','head',1.7,1.4]}),C(.03,1.62,-.01,-.02,1.78,.02,.11,.055,c,{k:.05,b:'tip'}),C(-.02,1.78,.02,-.1,1.86,.05,.055,.022,c,{k:.03,b:'tip'})],[],96,Object.keys(B)),f=g.f;return{g,h:1.88,bones:B,soft:{t1:[.1,10,.14],t2:[.13,10,.13],head:[.16,10,.12],tip:[.5,13,.12]},add:[...eyes(f,.185,1.34,.072,{o:'#a6c584',n:'#5d9456'}).map(o=>['head',o]),['head',mouth(f,1.2,.095,{k:.012,lift:.006})]]}},
cat(){const c='#f6d05c',B=mirB({root:[0,0,0],body:[0,.3,0,'root'],belly:[0,.5,-.2,'body'],head:[0,.95,.25,'body'],earL:[.2,1.42,.26,'head'],legL:[.3,.3,.4,'root'],tail:[-.3,.18,-1,'body']});FX.c=c;
 const g=clay([E(0,.52,-.45,.64,.52,.74,c,{k:.3,b:'belly'}),C(0,1.1,.28,0,.45,.14,.35,.58,c,{k:.3,b:['head','body',1.1,.6]}),E(0,1.16,.28,.32,.32,.31,c,{k:.2,b:'head'}),E(0,.97,.57,.12,.05,.07,c,{k:.12,b:'head'}),C(.17,1.34,.25,.275,1.58,.22,.17,.05,c,{m:1,k:.05,l:1,b:'ear*'}),C(.24,1.3,.25,.275,1.56,.22,.13,.05,c,{m:1,k:.05,l:1,b:'ear*'}),C(.31,.34,.32,.33,.1,.5,.18,.13,c,{m:1,k:.14,b:'leg*'}),E(.54,.2,-.66,.22,.2,.36,c,{m:1,k:.1}),C(-.3,.18,-1.1,-.74,.13,-.7,.12,.085,c,{k:.08,b:'tail'})],[E(.255,1.47,.35,.045,.1,.07,'#f0bd55',{soft:.05}),E(-.255,1.47,.35,.045,.1,.07,'#f0bd55',{soft:.05})],72,Object.keys(B)),f=g.f;return{g,h:1.68,bones:B,lazy:1,soft:{earL:[.25,18,.2],earR:[.25,18,.2],tail:[.3,7,.2]},add:[...paws(.33,0,.56,.15,c,4),...paws(.6,0,-.36,.12,c,3,'leg').map(([b,o])=>['body',o]),...eyes(f,.19,1.24,.09,{o:'#b7cf92',n:'#8fb475'}).map(o=>['head',o]),['head',mouth(f,.965,.105,{k:.014})]]}},
fish(){const c='#efca76',T1='#b99a55',B=mirB({root:[0,0,0],body:[0,.9,0,'root'],belly:[0,1.0,0,'body'],head:[0,1.5,0,'body'],armL:[.34,1.34,.03,'body'],tail:[0,.62,-.06,'body'],tail2:[0,.24,-.4,'tail']});FX.c=c;
 const g=clay([E(0,1.78,.08,.275,.29,.285,c,{b:'head',k:.28}),E(0,1.66,.3,.15,.07,.12,c,{k:.14,b:'head'}),C(0,1.82,.05,0,1.05,.03,.26,.43,c,{k:.3,b:['head','belly',1.65,1.3]}),C(0,1.1,.03,0,.6,-.07,.43,.3,c,{k:.3,b:['belly','tail',.95,.6]}),C(0,.6,-.07,0,.24,-.4,.3,.14,c,{k:.2,b:'tail'}),C(0,.24,-.4,0,.17,-.75,.14,.075,c,{k:.1,b:'tail2'}),E(.17,.16,-.95,.22,.055,.15,c,{m:1,k:.09,b:'tail2'}),C(.3,1.28,.04,.64,1.0,.1,.11,.075,c,{m:1,k:.1,b:'arm*'}),E(.66,.99,.11,.1,.15,.05,c,{m:1,k:.07,b:'arm*'})],[belly(0,1.0,.42,.33,.46,.28,'#f6e8d2',.07),E(.3,.15,-1.02,.16,.1,.14,T1,{soft:.2}),E(-.3,.15,-1.02,.16,.1,.14,T1,{soft:.2})],72,Object.keys(B)),f=g.f;return{g,h:2.1,bones:B,wing:.8,swim:1,add:[...eyes(f,.18,1.83,.064,{o:'#b9c9a0',n:'#6f8f66'}).map(o=>['head',o]),['head',mouth(f,1.655,.115,{k:.01})]]}},
rabbit(){const c='#f4cc5c',S=[.35,1.0,.01],e=[.55,.81,.04],W=[.71,.64,.08],B=mirB({root:[0,0,0],body:[0,.5,0,'root'],belly:[0,.66,0,'body'],head:[0,1.2,0,'body'],earL:[.17,1.7,-.02,'head'],armL:[...S,'body'],foreL:[...e,'armL'],legL:[.25,.32,0,'root'],tail:[0,.5,-.48,'body']});FX.c=c;
 const g=clay([E(0,1.46,.03,.32,.33,.31,c,{b:'head',k:.28}),C(0,1.58,.03,0,.74,.01,.295,.53,c,{k:.3,b:['head','body',1.45,1.02]}),E(0,.68,.01,.55,.52,.5,c,{k:.3,b:'belly'}),E(0,1.3,.32,.11,.05,.08,c,{k:.12,b:'head'}),C(.13,1.64,-.02,.2,1.78,-.03,.1,.085,c,{m:1,k:.1,b:['ear*','head',1.8,1.66]}),...arm2(S,e,W,.14,.13,.09,c,.16),...stub(.25,.04,.165,.24,c),E(0,.52,-.5,.14,.14,.13,'#f8e2a0',{k:.05,b:'tail'})],[],76,Object.keys(B)),f=g.f;const eg=clay([E(0,.33,0,.145,.38,.06,c,{g:-.14}),C(0,-.05,0,0,.12,0,.08,.09,c,{k:.1})],[E(0,.36,.075,.085,.27,.05,'#f0bd92',{soft:.07})],44),er=()=>{const o=bit(eg,.18,1.75,-.03);o.rotation.set(-.06,.1,-.24);return o};return{g,h:2.45,bones:B,leg:.32,A:{S,E:e,W,bp:[.41,.82,.43],hang:[.66,.6,.08],by:.82,bz:.52,bw:.56,hip:.72,hd:[.34,1.85]},soft:{earL:[.55,9,.1],earR:[.55,9,.1],tail:[.3,18,.15]},add:[['earL',er()],['earR',mir(er())],...eyes(f,.215,1.52,.082,{o:'#b9cf98',n:'#7fa873',low:.25}).map(o=>['head',o]),['head',mouth(f,1.3,.105,{k:.016})]]}},
tea(){const c='#f2c65a',S=[.6,1.14,.06],e=[.86,.98,.16],W=[1.07,.86,.26],B=mirB({root:[0,0,0],body:[0,.5,0,'root'],belly:[0,.8,0,'body'],head:[0,1.1,0,'body'],armL:[...S,'body'],foreL:[...e,'armL'],legL:[.28,.45,0,'root']});FX.c=c;
 const L=[Y(0,1.32,0,.64,.37,.09,c,{b:'head'}),E(0,.84,0,.655,.47,.61,c,{k:.2,b:'belly'}),C(.28,.5,0,.3,.14,.02,.215,.175,c,{m:1,k:.13,b:'leg*'}),...arm2(S,e,W,.145,.135,.1,c,.1)];
 for(let i=0;i<16;i++){const F2=t=>{const a=-1.35+t*2.75;return[.64+Math.cos(a)*.4,1.24+Math.sin(a)*.35]},a=F2(i/16),b=F2((i+1)/16);L.push(C(a[0],a[1],-.06,b[0],b[1],-.06,.078,.078,c,{k:.04,b:'head'}))}
 const g=clay(L,[belly(0,.86,.55,.5,.36,.4,'#f5e6d0',.06),E(W[0],W[1],W[2],.19,.19,.19,DK,{soft:.24}),E(-W[0],W[1],W[2],.19,.19,.19,DK,{soft:.24})],76,Object.keys(B)),f=g.f,cup=mesh(new THREE.LatheGeometry([[.6,1.66],[.622,1.685],[.618,1.71],[.595,1.72],[.57,1.71],[.555,1.62],[.54,1.45]].map(p=>new THREE.Vector2(...p)),48),mat('#f6ecd2',{side:THREE.DoubleSide,roughness:.4})),t=mesh(new THREE.CylinderGeometry(.555,.555,.03,40),mat('#4f4a1e',{roughness:.12}),0,1.655,0),lv=[];for(let i=0;i<16;i++){const a=i*2.4,q=.06+i%5*.095,m=mesh(BALL,['#4b5a24','#6e7433','#39451c'][i%3],Math.cos(a)*q,1.69+i%3*.018,Math.sin(a)*q,[.11,.014,.02]);m.rotation.set(0,a*1.7,(i%5-2)*.18);lv.push(m)}
 return{g,h:1.85,bones:B,leg:.45,rest:'ha',A:{S,E:e,W,hang:[.9,.72,.2],by:.84,bz:.66,bw:.66,hip:.7,hd:[.5,1.5],home:'belly',gap:.24},add:[...[cup,t,...lv].map(o=>['head',o]),...hands(e,W,DK,1.02),...paws(.31,0,.07,.185,DK),...arcs(f,.235,1.5,.085).map(o=>['head',o]),['head',mouth(f,1.345,.2,{big:1.08,deep:1.3,k:.02,low:1})]]}}};

/* ---------- 统一骨架：十四个人都是同一副 13 根骨头，名字、上下级都一样 ----------
 奶蛋没有胳膊腿，就把这几根藏在身体里；动作只写一份，谁都能做。 */
const RIG={root:[0,0,0],body:[0,.3,0,'root'],belly:[0,.42,0,'body'],head:[0,.62,0,'body'],armL:[.2,.5,0,'body'],foreL:[.26,.42,0,'armL'],legL:[.12,.2,0,'root'],shinL:[.12,.1,0,'legL'],tail:[0,.25,-.2,'body']};
for(const n of Object.keys(RIG))if(/L$/.test(n)){const[x,y,z,q]=RIG[n];RIG[n.slice(0,-1)+'R']=[-x,y,z,q.replace(/L$/,'R')]}
const fullRig=(b,h)=>{for(const n in RIG)if(!b[n]){const[x,y,z,q]=RIG[n];b[n]=[x*h,y*h,z*h,q]}return b};
const built={};
function make(id){FX={};const m=MODEL[id](),{e,m:mo}=FX;FX=null;if(m.bones){const b=m.bones;m.own=Object.keys(b);if(!b.armL)m.noArm=1;if(!b.legL)m.noLeg=1;if(!b.tail)m.noTail=1;fullRig(b,m.h)}if(e&&mo){shade(m.g,e,mo);m.add.push(['head',lip(m.g,...mo)])}if(e){const[f,x,y,r]=e;m.add.push(...arcs(f,x*.95,y+r*.1,r*.95,id==='powder'?'#6b2f40':'#4a3a1c').map(o=>['head',o]))}return m}
// 表情：'' 平静，talk 说话，ha 大笑，oh 惊讶。真正的变形在 animate3() 里慢慢过渡
function pose3(o,k){o.mk=k||''}
const feel=t=>/[哈嘿嘻]|耶|好吃|谢谢|太好了|赢了/.test(t)?'ha':/！！|？！|！？|什么？|糟|不可能|不好了|吓|啊！/.test(t)?'oh':'talk';
function build(id){const m=built[id]||(built[id]=make(id)),root=new THREE.Group(),b=new THREE.Group();root.add(b);root.body=b;root.bl=Math.random()*4;root.eyes=[];root.fx={};root.mk='';root.h=m.h;root.parts={};
 if(!m.bones){b.add(mesh(m.g,CLAY));m.add.forEach(o=>b.add(o.clone()));b.traverse(o=>{if(o.name==='eye')root.eyes.push(o)});return root}
 const B={},names=Object.keys(m.bones),k=new THREE.SkinnedMesh(m.g,CLAY);k.castShadow=k.receiveShadow=true;
 for(const n of names){const q=B[n]=new THREE.Bone(),[x,y,z,p]=m.bones[n];if(p){const a=m.bones[p];q.position.set(x-a[0],y-a[1],z-a[2]);B[p].add(q)}else q.position.set(x,y,z);q.rest=q.position.clone()}
 b.add(k);k.add(B.root);const sk=new THREE.Skeleton(names.map(n=>B[n]),names.map(n=>new THREE.Matrix4().makeTranslation(-m.bones[n][0],-m.bones[n][1],-m.bones[n][2])));k.bind(sk,new THREE.Matrix4());k.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,m.h/2,0),m.h*.95);
 root.skin=k;root.B=B;root.m=m;root.id3=id;root.wear=(o,n='head')=>{const g=new THREE.Group(),p=m.bones[n]||m.bones.root;g.position.set(-p[0],-p[1],-p[2]);g.add(o);(B[n]||B.root).add(g);return g};
 for(const[n,o]of m.add)root.wear(o.clone(),n);root.arc=[];b.traverse(o=>{if(o.name==='eye')root.eyes.push(o);if(o.name==='mouth')root.lips=o;if(o.name==='lip')root.lip=o;if(o.name==='arc')root.arc.push(o)});if(root.lip)root.lip.morphTargetInfluences=root.lips.morphTargetInfluences;root.lid=root.eyes.map(e=>e.getObjectByName('lid'));root.pup=root.eyes.map(e=>e.getObjectByName('pup'));root.fx={ha:1,haE:1};
 root.updateMatrixWorld=function(f){animate3(this);THREE.Group.prototype.updateMatrixWorld.call(this,f)};return root}

/* ========== 活起来：骨头 + 弹簧 ==========
 每个人自己量自己走多快、转多急、跳多高，肚子耳朵尾巴跟着晃。游戏别处只管放位置和给表情。 */
const V3a=new THREE.Vector3(),V3b=new THREE.Vector3(),V3c=new THREE.Vector3(),V3d=new THREE.Vector3(),Qa=new THREE.Quaternion(),Ma=new THREE.Matrix4();
let CLK=null; // 测试时可以接管时钟
const mixq=(a,b,t)=>a+(b-a)*t,clip=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>t*t*(3-2*t);
// 手的姿势：手腕要去哪、手肘往哪拐、拇指朝哪。s=1 左手，-1 右手（x 已按左手写，右手会镜像）
const ACT={
 hang:(a,t,s,q)=>[a.hang[0],a.hang[1],a.hang[2]+q.sw*s,1,-.1,-.5,-.75,.1,.7],
 belly:(a,t,s,q)=>a.bp?[a.bp[0],a.bp[1]+Math.sin(t*2)*.02,a.bp[2],1,-.2,-.4,0,1,.3]:[(a.gap||.25)+Math.sin(t*1.7)*.03,a.by+Math.sin(t*1.7)*.02+(s>0?0:.03),a.bz+.07,1,-.5,-.3,.1,1,.1],
 rub:(a,t,s,q)=>s<0?[.3+Math.cos(t*3)*.1,a.by+.12+Math.sin(t*3)*.12,a.bz+.04,1,-.5,-.2,.1,1,.1]:ACT.hang(a,t,s,q),
 hip:(a)=>[a.bw*1.0,a.hip,.1,1,.1,-.55,0,.4,1],
 wave:(a,t,s,q)=>s<0?[a.S[0]+a.len*.62+Math.sin(t*9)*.13*a.len,a.S[1]+a.len*.72,.12,1,-.6,-.1,-1,.2,.2]:ACT.hang(a,t,s,q),
 up:(a,t,s)=>[a.S[0]+a.len*.55+Math.sin(t*16+s)*.05,a.S[1]+a.len*.78,.15,1,-.3,-.1,-1,.2,.2],
 cross:(a,t,s)=>s>0?[-.27,a.by+.03,a.bz+.1,1,-.35,.25,.2,1,0]:[-.25,a.by+.15,a.bz+.2,1,-.3,.3,.2,1,0],
 ears:(a,t,s)=>[a.hd[0],a.hd[1]+Math.sin(t*2)*.03,.02,1,.25,-.1,-1,0,.4],
 think:(a,t,s,q)=>s<0?[.1,a.hd[1]-a.len*.66,a.bz*.5+.08,1,-.7,.2,.3,1,.2]:ACT.belly(a,t,s,q),
 tee:(a,t,s)=>[a.S[0]+a.len*.97,a.S[1]-.04+Math.sin(t*1.3)*.01,.04,0,-1,-.2,0,.2,1],
 thumb:(a,t,s,q)=>s<0?[a.S[0]*.55,a.by+.28,a.bz+.22,1,-.5,0,0,1,0]:ACT.hang(a,t,s,q),
 reach:(a,t,s)=>[a.S[0]*.55,a.S[1]-.06*a.len+Math.sin(t*12+s*1.5)*.06,a.S[2]+a.len*.97,1,-.5,0,.2,1,0],
 call:(a,t,s,q)=>s<0?[a.hd[0]+.34*a.len,a.hd[1]-a.len*.5,a.bz*.45+.1,1,-.7,-.2,-.35,1,.3]:ACT.hip(a),
 beck:(a,t,s,q)=>s<0?[a.S[0]+a.len*.12,a.S[1]-a.len*.08,a.S[2]+a.len*(.78+.2*Math.sin(t*9)),1,-.7,0,0,1,.1]:ACT.hip(a),
 good:(a,t,s,q)=>s<0?ACT.thumb(a,t,s,q):ACT.hip(a),
 kungfu:(a,t,s)=>s<0?[a.S[0]+a.len*.55,a.S[1]+.1,a.len*.72,1,-.4,-.2,0,1,0]:[.36,a.by+.12,a.bz+.02,1,-.3,0,.2,1,0]};
// 闲着时各人的小动作，从视频里学的
const IDLE={frog:['hang','belly','rub','hang','think','kungfu'],powder:['hip','hang','hip','think','belly'],sigma:['cross','cross','hip','cross'],mouse:['hang','wave','belly','hang','wave'],rabbit:['hang','ears','hang','ears','belly'],baby:['hang','wave','up','belly'],tea:['belly','belly','belly','wave']};
/* ---------- 招牌动作：照视频里的样子写的，全家共用 ----------
 每帧给出：rx 前后仰 ry 转 rz 左右歪 y 离地 sq 压扁 hx hz 头 arm 手势 mk 表情 kick 蹬腿 */
const bell=(x,a,b,c,d)=>x<=a||x>=d?0:x<b?ease((x-a)/(b-a)):x>c?ease((d-x)/(d-c)):1;
const MOVE={
 laugh:{n:'捧腹大笑',s:'哈哈哈哈哈哈！',d:3.3,f:t=>{const e=bell(t,0,.3,2.7,3.3),bow=bell(t,1.2,1.6,2.0,2.5),q=Math.sin(t*19);return{ry:0,rx:(-.2+bow*.5)*e+q*.018*e,rz:Math.sin(t*3.1)*.07*e,hx:(-.3+bow*.2)*e+q*.03*e,y:Math.abs(Math.sin(t*9.5))*.07*e,sq:q*.025*e,arm:'belly',mk:'ha',kick:bow*.25*Math.max(0,Math.sin(t*9.5)),flop:bell(t,.25,.8,2.5,3.2)}}},
 andy:{n:'安迪～',s:'安——迪～',d:2.5,f:t=>{const w=bell(t,0,.16,.18,.34),e=bell(t,.2,.44,1.95,2.5),v=Math.sin(t*13)*bell(t,.7,1,1.8,2.2);return{rx:w*.24-e*.13,ry:e*.34+v*.03,rz:-e*.14,hx:w*.2-e*.32,hz:e*.16+v*.04,y:e*.03,sq:w*.12-e*.05+v*.012,open:1,arm:'call',mk:t<.24?'':t<.66?'ha':t<2?'talk':'',kick:0}}},
 hora:{n:'吼啦！',s:'吼啦！！',d:1.55,f:t=>{const w=bell(t,0,.2,.24,.36),u=clip((t-.28)/.62,0,1),j=4*u*(1-u),l=bell(t,.88,.95,1,1.3),e=bell(t,.2,.34,1.15,1.55);return{rx:w*.16-e*.12,ry:ease(u)*Math.PI*2,rz:0,hx:-e*.24+w*.15,y:j*.62,sq:w*.2+l*.17-j*.07,arm:t<.22?'hang':'up',mk:t<.26?'oh':'ha',kick:j*.7}}},
 spicy:{n:'嘎嘎滴辣虾',s:'嘎嘎滴辣虾！',d:2.5,f:t=>{const e=bell(t,0,.28,2.05,2.5),b=Math.abs(Math.sin(t*6.6));return{rx:e*(.07+b*.05),ry:e*.36,rz:e*.1,hx:e*(.06-b*.12),hz:-e*.2,y:b*.05*e,sq:b*.03*e,arm:'beck',mk:t>.2&&t<2&&Math.sin(t*15.7)>-.4?'talk':'',kick:0}}},
 good:{n:'点赞',s:'稳了。',d:1.9,f:t=>{const e=bell(t,0,.25,1.5,1.9),p=bell(t,.3,.42,.46,.7);return{rx:-e*.08+p*.1,ry:-e*.2,rz:e*.06,hx:p*.3-e*.08,hz:-e*.1,y:p*.07,sq:-p*.05,arm:'good',mk:e>.5?'talk':'',kick:0}}}};
function perform(o,k){if(!o||!MOVE[k])return;o.mv={k,t:0}}
const GAL=(o,n)=>{const s=o.S3[n]||(o.S3[n]=[0,0]);return s};
function sp(o,n,to,w,z,dt,push=0){const s=GAL(o,n);s[1]+=((to-s[0])*w*w-2*z*w*s[1]+push)*dt;s[0]+=s[1]*dt;if(!isFinite(s[0]))s[0]=s[1]=0;return s[0]}
function boneTo(bn,rd,ru,d,u,par){ // 把骨头从休息方向转到目标方向，扭转也管住
 const fr=(x,y,M)=>{V3c.copy(y).addScaledVector(x,-x.dot(y)).normalize();V3d.crossVectors(x,V3c);return M.makeBasis(x,V3c,V3d)};const a=new THREE.Quaternion().setFromRotationMatrix(fr(rd,ru,Ma)),b=Qa.setFromRotationMatrix(fr(d,u,Ma)).multiply(a.invert());bn.quaternion.copy(b);if(par)bn.quaternion.premultiply(par.clone().invert());return b.clone()}
function limb(o,side,T,dt,now){const m=o.m,a=m.A,k=side>0?'L':'R',S=new THREE.Vector3(a.S[0]*side,a.S[1],a.S[2]),E0=new THREE.Vector3(a.E[0]*side,a.E[1],a.E[2]),W0=new THREE.Vector3(a.W[0]*side,a.W[1],a.W[2]);
 const g=i=>{const v=T[i]*(i%3?1:side);return now?(GAL(o,k+i)[0]=v,GAL(o,k+i)[1]=0,v):i<3?sp(o,k+i,v,15,.42,dt):sp(o,k+i,v,11,1,dt)};
 const H=new THREE.Vector3(g(0),g(1),g(2)),P=new THREE.Vector3(g(3),g(4),g(5)),U=new THREE.Vector3(g(6),g(7),g(8)),l1=S.distanceTo(E0),l2=E0.distanceTo(W0);
 const D=H.clone().sub(S);let d=D.length();const mx=(l1+l2)*.995;if(d>mx)D.multiplyScalar(mx/d),d=mx;if(d<.12)d=.12;D.normalize();P.addScaledVector(D,-P.dot(D)).normalize();const c=clip((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),E1=S.clone().addScaledVector(D,l1*c).addScaledVector(P,l1*Math.sqrt(1-c*c)),W1=S.clone().addScaledVector(D,d);
 const r1=E0.clone().sub(S).normalize(),r2=W0.clone().sub(E0).normalize(),d1=E1.clone().sub(S).normalize(),d2=W1.clone().sub(E1).normalize(),z=Z1;
 const um=U.clone().lerp(z,.55);if(Math.abs(um.clone().normalize().dot(d1))>.96)um.copy(P);if(Math.abs(U.clone().normalize().dot(d2))>.96)U.set(0,.3,1);const q=boneTo(o.B['arm'+k],r1,z,d1,um,null);boneTo(o.B['fore'+k],r2,z,d2,U,q)}
function animate3(o){const now=CLK===null?performance.now()/1000:CLK,m=o.m;if(o.still&&o.S3)return;let first=!o.S3||o.snap;if(!o.S3){o.S3={};o.ph3=o.bl*3;o.mw=[0,0,0];o.lp=new THREE.Vector3();o.lv=new THREE.Vector3();o.t3=now;o.ly=0;o.act3='';o.actT=0}
 let dt=now-o.t3;if(!first&&dt<.004)return;o.t3=now;const gone=dt>.4,rawDt=dt;dt=Math.min(dt,.05)||.016;if(!o.visible&&!first)return;const calm=typeof CALM!=='undefined'&&CALM,B=o.B,t=now+o.bl*7,g=o.parent;
 // 量速度
 V3a.copy(o.position);V3a.y+=o.body.position.y*o.scale.y;let yaw=o.rotation.y,sc=o.scale.y;if(g){V3a.applyMatrix4(g.matrixWorld);const e=g.matrixWorld.elements;yaw+=Math.atan2(e[8],e[0]);sc*=Math.hypot(e[4],e[5],e[6])}sc=sc||1;
 const ox=o.lv.x,oy=o.lv.y,oz=o.lv.z;V3b.copy(V3a).sub(o.lp).divideScalar(dt*sc);if(first||gone||V3b.length()>26)V3b.set(0,0,0);o.lp.copy(V3a);const cy=Math.cos(yaw),sy=Math.sin(yaw),vx=V3b.x*cy-V3b.z*sy,vz=V3b.x*sy+V3b.z*cy,f=1-Math.exp(-dt*16);o.lv.set(mixq(ox,vx,f),mixq(oy,V3b.y,1-Math.exp(-dt*26)),mixq(oz,vz,f));
 const ax=clip((o.lv.x-ox)/dt,-26,26),ay=clip((o.lv.y-oy)/dt,-50,50),az=clip((o.lv.z-oz)/dt,-26,26);let yr=first||gone?0:Math.atan2(Math.sin(yaw-o.ly),Math.cos(yaw-o.ly))/dt;yr=clip(yr,-9,9);o.ly=yaw;o.yr=mixq(o.yr||0,yr,f);
 const sx=o.lv.x,sz=o.lv.z,s=Math.hypot(sx,sz),air=Math.abs(o.lv.y)>1.6,go=clip((s-.25)/.9,0,1)*(air?.25:1),run=clip((s-4)/4,0,1),dir=sz<-.3?-1:1;
 // 表情
 let M=null;if(o.mv){const q=MOVE[o.mv.k];o.mv.t+=Math.min(.2,Math.max(dt,rawDt));if(o.mv.t>=q.d)o.mv=null;else M=q.f(o.mv.t)}const mk=M?M.mk:o.mk,R=m.rest==='ha',tg=mk==='ha'?[0,1,0]:mk==='oh'?[0,0,1]:mk==='talk'?(R?[0,1,0]:[1,0,0]):[0,R?.35:0,0],mf=first?1:1-Math.exp(-dt*(mk==='talk'||o.pm==='talk'?26:15));for(let i=0;i<3;i++)o.mw[i]=mixq(o.mw[i],tg[i],mf);if(o.pm!==mk){if(!mk||mk==='talk')o.tk=now;if(mk==='oh')GAL(o,'sq')[1]-=3.2;if(mk==='ha')GAL(o,'sq')[1]+=1.6;o.pm=mk}
 const ha=o.mw[1]*(R?clip((o.mw[1]-.4)*1.8,0,1):1),oh=o.mw[2],tk=now-(o.tk||-9)<.3&&!first?1:0;if(o.lips)o.lips.morphTargetInfluences.forEach((_,i,a)=>{a[i]=o.mw[i]*(i===1&&ha>.5?1-Math.abs(Math.sin(t*9.5))*.1:1)});
 const sm=!R&&ha>.5&&!(M&&M.open);for(const a of o.arc)a.visible=sm||R;const ot=(t%4.7),bl=first?0:ot<.16?Math.sin(ot/.16*Math.PI):ot>2&&ot<2.14&&o.bl>2?Math.sin((ot-2)/.14*Math.PI):0;
 if((o.lkT=(o.lkT||0)-dt)<0){o.lkT=.7+Math.random()*2.6;o.lk=tk?[0,0]:[(Math.random()-.5)*.7,(Math.random()-.5)*.3]}o.eyes.forEach((e,i)=>{e.visible=!sm;e.scale.setScalar(1+oh*.16);const L=o.lid[i],P=o.pup[i],low=e.userData.low||0;if(L){L.rotation.x=mixq(-1.4+low*(1-oh)+ha*.55+(m.lazy&&!tk?.35+.25*Math.sin(t*.35):0),1.5,bl);L.visible=L.rotation.x>-1.1}if(P){const q=1-Math.exp(-dt*22);P.rotation.y=mixq(P.rotation.y,clip(o.lk?o.lk[0]:0,-.4,.4)*.6,q);P.rotation.x=mixq(P.rotation.x,(o.lk?o.lk[1]:0)*.6,q);{const q=1-oh*.2;P.scale.set(.94*q,1.06*q,1)}}});
 // 步子：一步跨多大按腿长来，脚不打滑
 const lg=m.leg||.4,am=clip(.24+s*.09/lg*.5,0,m.quad?.6:.72),stride=2*lg*Math.sin(am)+.08;if(s>.2)o.ph3+=Math.min(Math.PI*s/stride,21)*dt*dir;const ph=o.ph3,sn=Math.sin(ph),cs=Math.cos(ph),br=Math.sin(t*1.9);
 // 身体
 const sq=clip(sp(o,'sq',0,16,.2,dt,first||calm?0:-ay*2.6),-.24,.24),kk=calm?.35:1,lx=clip(sp(o,'lx',sz*.018*(1+run)+(o.lean||0),12,.35,dt,first?0:-az*.9),-.4,.4)*kk,lz=clip(sp(o,'lz',clip(-o.yr*s*.006,-.16,.16),12,.35,dt,first?0:ax*.9),-.35,.35)*kk,r=B.root;
 const hop=!m.leg&&!m.swim&&!m.quad?go:0,bob=(m.quad?.035:.06)*go*(1+run),gig=ha*Math.sin(t*19)*.022*kk,S0=sq+br*.008+gig-(tk?Math.abs(Math.sin(t*9))*.018:0);r.scale.set(1+S0*.55,1-S0,1+S0*.55);r.rotation.set(lx+ha*-.05+oh*-.06,0,lz+(m.leg?sn*.055*go:0)+(m.jelly&&!m.leg?Math.sin(t*.9)*.025:0));r.position.x=0;r.position.y=r.rest.y+(m.swim?Math.sin(t*2)*.05:0);
 const bd=B.body;if(bd){bd.position.y=bd.rest.y+Math.abs(cs)*bob-bob*.4+(m.jelly?0:0);bd.rotation.set(run*.16+(m.quad?Math.sin(ph*2)*.03*go:0),sn*.1*go*(m.quad?.4:1)+(tk?Math.sin(t*2.6)*.07:0),(m.leg&&!m.quad?-sn*.05*go:0)+Math.sin(t*.8)*.014)}
 if(m.own.includes('belly')){const b=B.belly,w=m.quad?15:11.5,p=first||calm?0:1;const by=sp(o,'by',0,w,.15,dt,(-ay*1+Math.cos(ph*2)*go*(9+run*16)+ha*Math.sin(t*19)*26)*p),bx=sp(o,'bx',0,w,.15,dt,(-ax*.9+cs*go*9-o.yr*1.5)*p),bz=sp(o,'bz',0,w,.17,dt,(-az*.7)*p);b.position.set(b.rest.x+clip(bx,-.13,.13),b.rest.y+clip(by,-.13,.13),b.rest.z+clip(bz,-.1,.1));const q=1+br*.014;b.scale.set(q+clip(by,-.1,.1)*-.25,1+clip(by,-.1,.1)*.35,q+clip(by,-.1,.1)*-.25)}
 // 头：转身时慢半拍，说话点头，没事东张西望
 if(B.head){const h=B.head;if((o.hdT=(o.hdT||0)-dt)<0){o.hdT=1.6+Math.random()*3.4;o.hd3=[(Math.random()-.5)*.6,(Math.random()-.5)*.16,(Math.random()-.5)*(m.lazy?.7:.16)]}const q=o.hd3||[0,0,0],id=first?0:(1-go)*(tk||ha>.5?.15:1)*(m.jelly?.35:o.id3==='tea'?.3:1)*(o.freeze?0:1),p=first||calm?0:1,hw=m.jelly?10:13,z=m.jelly?.13:.3;
  const hx=sp(o,'hx',q[1]*id+(tk?Math.sin(t*8.5)*.05:0)-ha*.16-oh*.06+(o.peek||0),hw,z,dt,(-az*1.1-Math.cos(ph*2)*go*2.2)*p),hy=sp(o,'hy',q[0]*id,10,.45,dt,-(o.yr*2.4)*p),hz=sp(o,'hz',q[2]*id+(o.tilt||0)+(tk?Math.sin(t*3.1)*.045:0)-(m.leg?sn*.05*go:0),hw,z,dt,(ax*1.1)*p),K=m.jelly?.9:1;h.rotation.set(clip(hx,-.5,.5)*K,clip(hy,-.8,.8),clip(hz,-.5,.5)*K);if(m.jelly)h.position.set(h.rest.x,h.rest.y+clip(-sq*.3,-.05,.05),h.rest.z)
  if(o.id3==='chick'){const pk=go>.1?Math.pow(Math.abs(sn),3):0;h.position.z=h.rest.z+pk*.09}}
 // 耳朵尾巴这些软的
 if(m.soft)for(const n in m.soft){const[G0,w,z]=m.soft[n],b=B[n],sd=n.endsWith('R')?-1:n.endsWith('L')?1:0,p=first||calm?0:G0*3;const rx=sp(o,n+'x',0,w,z,dt,(-az*1.2+ay*.35-Math.cos(ph*2)*go*(5+run*9)+ha*Math.sin(t*19)*9)*p),rz=sp(o,n+'z',0,w,z,dt,(ax*1.2+sd*(ay*.5+Math.cos(ph*2)*go*(6+run*10))+o.yr*1.2+ha*sd*Math.cos(t*19)*9)*p),tw=sd&&(t+sd*1.3)%5.1<.24&&!calm?Math.sin(((t+sd*1.3)%5.1)/.24*Math.PI*2)*.14:0;b.rotation.x=clip(rx,-.7,.7)+(o.B.t1?Math.sin(t*1.5+w+n.length)*.02:0);b.rotation.z=clip(rz,-.7,.7)+tw+(o.B.t1?Math.cos(t*1.3+n.length)*.025:0)}
 if(B.tail&&m.quad){const w=Math.sin(t*(ha>.5||R&&mk?17:10))*.5*kk;B.tail.rotation.set(0,w*.3,w);B.tail2.rotation.set(0,0,Math.sin(t*(ha>.5||R&&mk?17:10)-.9)*.6*kk)}else if(o.id3==='mouse'){B.tail.rotation.y=Math.sin(t*1.9)*.22*kk;B.tail2.rotation.y=Math.sin(t*1.9-1)*.4*kk;B.tail2.rotation.z=Math.sin(t*1.3)*.25*kk}else if(m.swim){const w=s*.5+2.3,a=.16+Math.min(.3,s*.05);B.tail.rotation.x=Math.sin(t*w)*a;B.tail2.rotation.x=Math.sin(t*w-1)*a*1.4}else if(m.lazy&&!m.noTail)B.tail.rotation.y=Math.sin(t*1.1)*.3*kk;
 if(B.tail){const u=o.tuck&&!m.swim?.05:1;if(B.tail.scale.x!==u)B.tail.scale.setScalar(u);if(o.tuck&&m.swim){B.tail.rotation.x=-.25;B.tail2.rotation.x=-.3}}
 // 腿
 if(!m.noLeg){const Lf=(n,p,z=1)=>{const b=B[n];if(!b)return;const a=Math.sin(p)*am*go*z,u=Math.max(0,Math.cos(p))*go;b.rotation.x=-a;b.position.y=b.rest.y+u*lg*(m.quad?.1:.14)+(air?.05:0);b.rotation.z=(n.endsWith('L')?1:-1)*(u*.1+(air?.18:0));const sh=B['shin'+n.slice(-1)];if(sh){sh.rotation.x=u*(.5+run*.6)+(air?.5:0);sh.rotation.y=0}};if(m.quad){Lf('legL',ph);Lf('hindR',ph+.25);Lf('legR',ph+Math.PI);Lf('hindL',ph+Math.PI+.25)}else if(m.lazy){Lf('legL',ph,.5);Lf('legR',ph+Math.PI,.5)}else{Lf('legL',ph);Lf('legR',ph+Math.PI)}
  if(o.id3==='baby'&&!o.freeze&&go<.1&&o.act3==='wave'){const u=Math.max(0,Math.sin(t*4));B.legL.rotation.x=-.9*u}}
 // 胳膊
 if(m.A){const a=m.A;a.len=a.len||Math.hypot(...a.S.map((v,i)=>v-a.E[i]))+Math.hypot(...a.E.map((v,i)=>v-a.W[i]));if((o.actT-=dt)<0){const L=IDLE[o.id3]||['hang'];o.actT=3.2+Math.random()*3.5;o.idle=L[Math.random()*L.length|0]}
  const q={sw:sn*go*a.len*(.24+run*.34)};let A=M?M.arm:o.act||(first&&!o.S3.L0?(a.home||L0(o)):mk==='oh'||air&&s>1?'up':ha>.5?'belly':go>.3?(run>.55&&!o.hunter?'hang':a.home||'hang'):tk&&o.id3!=='tea'?a.bp?(Math.sin(t*.9)>.3?'wave':'belly'):(Math.sin(t*.9)>.2?'think':'hang'):o.freeze?a.home||'hang':o.idle||'hang');if(calm&&/rub|up|wave/.test(A)&&!M)A='hang';o.act3=A;const F=ACT[A]||ACT.hang;limb(o,1,F(a,t,1,q),dt,first);limb(o,-1,F(a,t,-1,q),dt,first)}
 else if(m.wing){const fl=M?(M.arm==='up'?Math.abs(Math.sin(t*20))*1.3+.3:M.arm==='belly'?.12+Math.abs(Math.sin(t*9.5))*.4:M.arm==='hang'?0:.75+Math.sin(t*9)*.25):oh>.4||air?Math.abs(Math.sin(t*22))*1.3:ha>.5?Math.abs(Math.sin(t*15))*.5:go*(.12+.1*Math.abs(sn))+(t%7.3<.5?Math.abs(Math.sin(t*19))*.55:0),v=sp(o,'wg',calm?0:fl,24,.5,dt);B.armL.rotation.z=v*m.wing+(m.swim?Math.sin(t*2.3)*.14:0);B.armR.rotation.z=-v*m.wing-(m.swim?Math.sin(t*2.3+.6)*.14:0)}
 if(M)stunt(o,M,t,calm?.35:1);o.snap=0}
// 把招牌动作叠到那副骨头上。四条腿的没法抱肚子，就照视频里那样笑到打滚
function stunt(o,M,t,K){const B=o.B,m=o.m,r=B.root,leg4=m.quad||m.lazy,up=leg4&&M.arm!=='belly'?1:0,c=Math.cos(M.ry*K),s=Math.sin(M.ry*K);
 r.rotation.x+=M.rx*K*(leg4?.5:1)-up*.34*K*(M.mk||M.arm==='up'?1:.3);r.rotation.z+=M.rz*K*(m.noLeg||m.jelly?1.5:1);r.rotation.y=K<1?0:M.ry;r.position.y+=M.y*K;const q=1-M.sq*K;r.scale.y*=q;r.scale.x*=1+M.sq*K*.5;r.scale.z*=1+M.sq*K*.5;
 if(up)r.position.y+=.2*K*(m.quad?1:.5);
 B.head.rotation.x+=M.hx*K*(m.jelly?.5:1);B.head.rotation.z+=(M.hz||0)*K;
 if(!m.noLeg&&M.kick){B.legL.rotation.x-=M.kick*.5;B.legR.rotation.x+=M.kick*.35;if(B.hindL){B.hindL.rotation.x+=M.kick*.4;B.hindR.rotation.x+=M.kick*.4}}
 if(up&&!m.noLeg){const w=Math.sin(t*9)*.3;B.legL.rotation.x=-.5-(M.arm==='up'?.5:0);B.legR.rotation.x=-1.15+(M.arm==='beck'||M.arm==='call'?w:0)}
 if(m.quad&&M.flop&&K===1){const a=M.flop*1.95,h=.8;r.rotation.z+=a;r.rotation.x*=1-M.flop;r.position.x=Math.sin(a)*h;r.position.y=h+M.flop*-.08-Math.cos(a)*h;B.head.rotation.x+=M.flop*.3;const k=Math.sin(t*13)*.35*M.flop;B.legL.rotation.x=-.3+k;B.legR.rotation.x=-.3-k;B.hindL.rotation.x=.3-k;B.hindR.rotation.x=.3+k}else if(r.position.x)r.position.x=0}
const L0=o=>({sigma:'cross',powder:'hip'})[o.id3]||'hang';
