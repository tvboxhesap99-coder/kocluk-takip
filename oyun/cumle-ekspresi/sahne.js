// 3B dünya: raylar, makas, istasyonlar, arazi, gökyüzü ve makinist kabini.
import * as T from 'three';
import {Insanlar,trenKur,KAPILAR} from './yolcular.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const KOL = 240;          // makastan sonraki kol uzunluğu
const YAY = 110, R = 260;        // yan kolun kavis uzunluğu ve yarıçapı
const DOSE = 60;                 // düz ray parçası boyu
export const ONDE = 45;          // öndeki vagonun mesafesi
export const DURAK = 206.5;      // kol başından makinistin durduğu nokta
export const YOLCU = 20;         // her duraktaki yolcu sayısı
const V = (x,y,z)=>new T.Vector3(x,y,z);
const rnd = (a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);

/* ---------- yol matematiği (yerel: ileri = -z) ---------- */
export function kolNokta(kol,s){
  if(!kol) return {x:0,z:-s,a:0};
  const t=Math.min(Math.max(s,0),YAY),a=t/R;
  let x=R*(1-Math.cos(a)),z=-R*Math.sin(a);
  if(s>YAY){x+=Math.sin(a)*(s-YAY);z-=Math.cos(a)*(s-YAY)}
  return {x:kol*x,z:s<0?-s:z,a:-kol*a};
}

/* ---------- dokular ---------- */
function tuval(w,h,ciz){const c=document.createElement('canvas');c.width=w;c.height=h;ciz(c.getContext('2d'),w,h);return c}
function doku(c,tekrar=true,renk=true){
  const t=new T.CanvasTexture(c);if(renk)t.colorSpace=T.SRGBColorSpace;
  if(tekrar)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
function normalden(c,guc){
  const w=c.width,h=c.height,s=c.getContext('2d').getImageData(0,0,w,h).data;
  return tuval(w,h,g=>{const o=g.createImageData(w,h),L=(x,y)=>s[(((y+h)%h)*w+(x+w)%w)*4];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const dx=(L(x-1,y)-L(x+1,y))/255*guc,dy=(L(x,y+1)-L(x,y-1))/255*guc,n=1/Math.hypot(dx,dy,1),i=(y*w+x)*4;
      o.data[i]=(dx*n*.5+.5)*255;o.data[i+1]=(-dy*n*.5+.5)*255;o.data[i+2]=(n*.5+.5)*255;o.data[i+3]=255}
    g.putImageData(o,0,0)})}
// kenarda kesilmeyen çizim
function sarili(g,w,h,x,y,r,f){for(const dx of[-w,0,w])for(const dy of[-h,0,h])if(x+dx>-r&&x+dx<w+r&&y+dy>-r&&y+dy<h+r){g.save();g.translate(x+dx,y+dy);f();g.restore()}}

const cBalast=tuval(512,512,(g,w,h)=>{
  g.fillStyle='#3b3632';g.fillRect(0,0,w,h);
  for(let i=0;i<5200;i++){const r=rnd(5,12),k=rnd(70,165)|0,x=rnd(w),y=rnd(h),a=rnd(6.3),n=5+(rnd(3)|0),p=[];
    for(let j=0;j<n;j++){const b=j/n*6.283;p.push([Math.cos(b)*r*rnd(.7,1.1),Math.sin(b)*r*rnd(.55,.9)])}
    sarili(g,w,h,x,y,14,()=>{g.rotate(a);
      const yol=()=>{g.beginPath();p.forEach(q=>g.lineTo(...q));g.closePath()};
      g.save();g.translate(1.4,1.8);yol();g.fillStyle='rgba(18,14,12,.65)';g.fill();g.restore();
      yol();g.fillStyle=`rgb(${k+4},${k},${k-5})`;g.fill();
      g.scale(.6,.55);g.translate(-1.5,-1.5);yol();g.fillStyle=`rgba(255,250,240,${rnd(.04,.17)})`;g.fill()})}
});
const cOt=tuval(512,512,(g,w,h)=>{
  g.fillStyle='#4e5a2b';g.fillRect(0,0,w,h);
  for(let i=0;i<26000;i++){const u=rnd(),l=rnd(5,15);
    g.strokeStyle=`hsla(${rnd(58,88)},${rnd(24,42)}%,${u<.15?rnd(44,56):rnd(18,40)}%,.55)`;g.lineWidth=rnd(.6,1.6);
    const x=rnd(w),y=rnd(h),dx=rnd(-5,5);
    sarili(g,w,h,x,y,16,()=>{g.beginPath();g.moveTo(0,0);g.lineTo(dx,-l);g.stroke()})}
});
const cBeton=tuval(256,256,(g,w,h)=>{
  g.fillStyle='#a9a59c';g.fillRect(0,0,w,h);
  for(let i=0;i<9000;i++){const k=rnd(95,205)|0;g.fillStyle=`rgba(${k},${k-2},${k-8},.25)`;g.fillRect(rnd(w),rnd(h),rnd(1,3),rnd(1,3))}
  g.strokeStyle='rgba(60,56,50,.5)';g.lineWidth=2;g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke()});
const cKiremit=tuval(256,256,(g,w,h)=>{
  for(let y=0;y<8;y++)for(let x=0;x<16;x++){const k=rnd(-14,14),G=g.createLinearGradient(x*16,0,x*16+16,0);
    G.addColorStop(0,`rgb(${96+k},${42+k/2},28)`);G.addColorStop(.5,`rgb(${178+k},${88+k/2},58)`);G.addColorStop(1,`rgb(${88+k},${38+k/2},26)`);
    g.fillStyle=G;g.fillRect(x*16,y*32,16,32);g.fillStyle='rgba(20,6,2,.4)';g.fillRect(x*16,y*32+28,16,4)}});
function cCephe(gece){return tuval(1024,256,(g,w,h)=>{
  g.fillStyle=gece?'#000':'#dccfae';g.fillRect(0,0,w,h);
  if(!gece){for(let i=0;i<5000;i++){g.fillStyle=`rgba(${rnd()<.5?'70,55,30':'255,250,235'},.05)`;g.fillRect(rnd(w),rnd(h),rnd(2,14),rnd(2,14))}
    g.fillStyle='#8a7a66';g.fillRect(0,h-38,w,38);g.fillStyle='#efe6cf';g.fillRect(0,0,w,12)}
  for(let i=0;i<8;i++){const x=34+i*124,kapi=i==3||i==4,y=58,H=kapi?198:120;
    const yol=(d)=>{g.beginPath();g.moveTo(x-d,y+H+(kapi?0:d));g.lineTo(x-d,y+30);g.arc(x+36,y+30,36+d,Math.PI,0);g.lineTo(x+72+d,y+H+(kapi?0:d));g.closePath()};
    if(!gece){yol(8);g.fillStyle='#f3ecd9';g.fill()}
    yol(0);const G=g.createLinearGradient(0,y,0,y+H);
    if(gece){G.addColorStop(0,'#ffcf8a');G.addColorStop(1,'#b5722e')}else{G.addColorStop(0,'#5a7180');G.addColorStop(.5,'#26343d');G.addColorStop(1,'#1a2226')}
    g.fillStyle=G;g.fill();g.strokeStyle=gece?'#000':'#5a2a1a';g.lineWidth=5;g.stroke();
    g.beginPath();g.moveTo(x+36,y-4);g.lineTo(x+36,y+H);g.moveTo(x,y+44);g.lineTo(x+72,y+44);g.stroke()}
})}
// ağaç görselleri: çok sayıda yaprak vuruşu, ışık sol üstten
function cAgac(tur){return tuval(512,512,(g,w,h)=>{
  g.lineCap='round';
  const dal=(x,y,a,l,k)=>{if(l<14)return;const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;g.strokeStyle=k>9?'#4a3a2b':'#3d3022';g.lineWidth=k;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
    dal(X,Y,a-rnd(.25,.6),l*.72,k*.65);dal(X,Y,a+rnd(.25,.6),l*.72,k*.65)};
  const yaprak=(x,y,b,ton,acik)=>{g.fillStyle=`hsl(${ton+rnd(-7,7)},${rnd(26,42)}%,${acik}%)`;g.beginPath();g.ellipse(x,y,b*rnd(.6,1),b*rnd(.35,.6),rnd(3.1),0,6.3);g.fill()};
  if(tur=='cam'){
    g.strokeStyle='#3e2e20';g.lineWidth=11;g.beginPath();g.moveTo(256,508);g.lineTo(256,60);g.stroke();
    for(let k=0;k<30;k++){const u=k/29,y=36+u*410,W=14+u*150*rnd(.82,1.1);
      for(let i=0;i<60+u*170;i++){const t=rnd(-1,1),x=256+t*W,yy=y+Math.abs(t)*30+rnd(-9,12);
        g.strokeStyle=`hsl(${rnd(96,128)},${rnd(20,34)}%,${rnd(9,17)+(t<0?7:0)+(1-u)*5}%)`;g.lineWidth=rnd(1.4,3);g.beginPath();g.moveTo(x,yy);g.lineTo(x+t*15+rnd(-3,3),yy+rnd(5,15));g.stroke()}}
  }else if(tur=='kavak'){
    g.strokeStyle='#6b6253';g.lineWidth=12;g.beginPath();g.moveTo(256,510);g.lineTo(256,120);g.stroke();
    for(let i=0;i<5200;i++){const u=rnd(),W=62*Math.sin(Math.PI*Math.pow(u,.75))+6,t=rnd(-1,1)*Math.sqrt(rnd()),x=256+t*W,y=14+u*440;
      yaprak(x,y,rnd(4,8),82,20+(t<0?11:0)+rnd(-6,10)*(i/5200)+4)}
  }else{
    dal(256,510,-1.57,120,22);
    const top=[];for(let i=0;i<26;i++){const a=rnd(6.3),r=Math.sqrt(rnd())*130;top.push([256+Math.cos(a)*r*1.18,190+Math.sin(a)*r*.88,rnd(44,74)])}
    top.sort((a,b)=>b[1]-a[1]);
    for(const [X,Y,q] of top)for(let i=0;i<330;i++){const a=rnd(6.3),r=Math.sqrt(rnd())*q,dx=Math.cos(a)*r,dy=Math.sin(a)*r*.8;
      yaprak(X+dx,Y+dy,rnd(4,9),78,24-(dx+dy*1.5)/q*9+rnd(-4,5))}
  }})}
const cTutam=tuval(256,128,(g,w,h)=>{for(let i=0;i<150;i++){const t=(rnd()+rnd()+rnd())/1.5-1,x=w/2+t*w*.42,l=rnd(.45,1)*112*(1-t*t*.75),e=t*34+rnd(-14,14);
  g.strokeStyle=`hsl(${rnd(52,84)},${rnd(26,42)}%,${rnd(20,50)}%)`;g.lineWidth=rnd(1.4,2.8);g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x,h-l*.6,x+e,h-l);g.stroke()}});
const cIsik=tuval(128,128,(g)=>{const G=g.createRadialGradient(64,64,0,64,64,64);G.addColorStop(0,'rgba(255,255,255,1)');G.addColorStop(.12,'rgba(255,255,255,.75)');G.addColorStop(.35,'rgba(255,255,255,.18)');G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G;g.fillRect(0,0,128,128)});

/* ---------- geometri yardımcıları ---------- */
const kutu=(w,h,d,x=0,y=0,z=0,ry=0)=>{const g=new T.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);return g.translate(x,y,z)};
const silindir=(r,h,x,y,z,n=8,r2=r)=>new T.CylinderGeometry(r2,r,h,n).translate(x,y,z);
const birles=a=>mergeGeometries(a.map(g=>g.index?g.toNonIndexed():g));
// profil süpürme: profil [[x,y],...], yol örnekleri [{x,z,a}]
function supur(profil,yol,olcek,duzlemsel){
  const p=[],u=[],ix=[];let L=0;const pl=[0];for(let i=1;i<profil.length;i++)pl.push(pl[i-1]+Math.hypot(profil[i][0]-profil[i-1][0],profil[i][1]-profil[i-1][1]));
  const n=profil.length;
  yol.forEach((q,i)=>{if(i)L+=Math.hypot(q.x-yol[i-1].x,q.z-yol[i-1].z);const c=Math.cos(q.a),s=Math.sin(q.a);
    profil.forEach(([a,b],j)=>{const X=q.x+a*c,Z=q.z-a*s;p.push(X,b,Z);duzlemsel?u.push(X/olcek,Z/olcek):u.push(pl[j]/olcek,L/olcek);
      if(i&&j){const A=(i-1)*n+j-1,B=A+1,C=i*n+j-1,D=C+1;ix.push(A,B,C,B,D,C)}})});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
const pBalast=[[-3.1,.0],[-1.95,.42],[1.95,.42],[3.1,.0]];
const RY=.62, IZ=.75;             // ray üst kotu, yarım hat açıklığı
const pRay=o=>[[o-.075,.44],[o-.07,.47],[o-.012,.5],[o-.012,RY-.05],[o-.037,RY-.04],[o-.037,RY-.004],[o+.037,RY-.004],[o+.037,RY-.04],[o+.012,RY-.05],[o+.012,.5],[o+.07,.47],[o+.075,.44]];
const pBas=o=>[[o-.036,RY],[o+.036,RY]];
const duzYol=(L,n=1)=>Array.from({length:n+1},(_,i)=>({x:0,z:-L*i/n,a:0}));
function rayGeo(yol){return{
  balast:supur(pBalast,yol,3.2,true),
  govde:birles([supur(pRay(-IZ),yol,1),supur(pRay(IZ),yol,1)]),
  bas:birles([supur(pBas(-IZ),yol,1),supur(pBas(IZ),yol,1)])}}
const travers=(w,x,z,a)=>birles([kutu(w,.16,.26,0,.41,0),kutu(.16,.06,.2,-IZ,.5,0),kutu(.16,.06,.2,IZ,.5,0)]).rotateY(a).translate(x,0,z);

export async function sahneKur(canvas,ilerle){
  const bekle=()=>new Promise(r=>setTimeout(r));
  const rd=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  rd.toneMapping=T.ACESFilmicToneMapping;rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.15,4200);
  sc.fog=new T.FogExp2(0xffffff,.0016);
  await ilerle('Çakıllar döşeniyor');await bekle();

  /* malzemeler */
  const tBalast=doku(cBalast),nBalast=doku(normalden(cBalast,2.2),true,false);
  const mBalast=new T.MeshStandardMaterial({map:tBalast,normalMap:nBalast,roughness:.95,color:0xc4c6c4});
  const tBeton=doku(cBeton);
  const mBeton=new T.MeshStandardMaterial({map:tBeton,roughness:.9,color:0xb9b3a8});
  const mGovde=new T.MeshStandardMaterial({color:0x5a3625,roughness:.8,metalness:.35});
  const mBas=new T.MeshStandardMaterial({color:0xd4d8dc,roughness:.22,metalness:1});
  const mDirek=new T.MeshStandardMaterial({color:0x7f8686,roughness:.55,metalness:.6});
  const mTel=new T.MeshBasicMaterial({color:0x1b1d1e});
  await ilerle('Otlar ve ağaçlar büyüyor');await bekle();
  const tOt=doku(cOt),nOt=doku(normalden(cOt,1.6),true,false);
  const mOt=new T.MeshStandardMaterial({map:tOt,normalMap:nOt,roughness:1});
  // geniş ölçekli renk lekeleri: tekrar eden dokuyu gizler, tarlaları andırır
  mOt.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <fog_vertex>','#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
float a1=nz(vW.xz*.011),a2=nz(vW.xz*.05+7.),a3=nz(vW.xz*.31);
vec3 kuru=vec3(1.75,1.35,.95),yas=vec3(.72,.95,.6);
diffuseColor.rgb*=mix(yas,kuru,smoothstep(.35,.75,a1*.7+a2*.3))*(.78+.42*a3);`)};

  /* gökyüzü */
  const gU={ust:{value:new T.Color()},ufuk:{value:new T.Color()},gunes:{value:V(0,1,0)},gRenk:{value:new T.Color()},bulut:{value:.5},bRenk:{value:new T.Color()},yildiz:{value:0},z:{value:0}};
  const mGok=new T.ShaderMaterial({uniforms:gU,side:T.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 ust,ufuk,gunes,gRenk,bRenk;uniform float bulut,yildiz,z;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);
vec3 c=mix(ufuk,ust,pow(y,.48));float g=max(dot(v,normalize(gunes)),0.);
c+=gRenk*(pow(g,6.)*.12+pow(g,60.)*.28+smoothstep(.9994,.9998,g)*5.);
if(yildiz>0.&&v.y>0.){vec2 q=v.xz/(v.y+.35)*230.;float s=h(floor(q));c+=yildiz*step(.996,s)*smoothstep(.45,.0,length(fract(q)-.5))*smoothstep(.06,.35,v.y)*vec3(.9,.95,1.);}
if(v.y>0.){vec2 p=v.xz/(v.y+.12)*1.15+z*.006;float f=fb(p),f2=fb(p-normalize(gunes).xz*.12);
float k=smoothstep(1.-bulut-.08,1.22-bulut*.62,f+.12);float isik=clamp(.62+(f-f2)*3.4,.25,1.25);
c=mix(c,bRenk*isik+gRenk*pow(g,8.)*.3,k*smoothstep(.0,.16,v.y)*.93);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const gok=new T.Mesh(new T.SphereGeometry(3600,48,24),mGok);gok.renderOrder=-10;gok.frustumCulled=false;sc.add(gok);
  const pm=new T.PMREMGenerator(rd),gokSc=new T.Scene();{const m=new T.Mesh(new T.SphereGeometry(50,32,16),mGok);gokSc.add(m);
    const y=new T.Mesh(new T.CircleGeometry(48,24).rotateX(-Math.PI/2).translate(0,-3,0),new T.MeshBasicMaterial({color:0x2c2f20}));y.name='yer';gokSc.add(y)}
  let cevre=null;

  /* ışıklar */
  const gun=new T.DirectionalLight(0xffffff,3);gun.castShadow=true;gun.shadow.mapSize.set(2048,2048);
  Object.assign(gun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:10,far:420});gun.shadow.bias=-.0006;gun.shadow.normalBias=.06;
  const yari=new T.HemisphereLight(0xffffff,0x4a4a32,.5);sc.add(gun,gun.target,yari);

  /* zemin ve uzak dağlar */
  const ZT=8,yer=new T.Mesh(new T.PlaneGeometry(4000,4000).rotateX(-Math.PI/2),mOt);yer.receiveShadow=true;sc.add(yer);
  {const uv=yer.geometry.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*4000/ZT,uv.getY(i)*4000/ZT)}
  const daglar=new T.Group();sc.add(daglar);const dagM=[];
  const gurultu=(a,k)=>{let s=0,g=1;for(let i=1;i<7;i++){s+=Math.sin(a*k*i*1.7+i*i*k)*g;g*=.56}return s};
  [[1500,150,3,.80],[1050,72,5,.58],[720,30,8,.3]].forEach(([r,H,k,pus])=>{
    const n=260,p=[],c=[],ix=[];
    for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,h=H*(.62+.3*gurultu(a,k))+H*.15;
      for(const [q,b] of[[0,1],[.45,.94],[1,.9]]){p.push(Math.cos(a)*r*b,Math.max(4,q==0?-2:q==1?h:h*q)*(q==0?1:1),Math.sin(a)*r*b);}
      if(i<n){const A=i*3;for(let j=0;j<2;j++)ix.push(A+j,A+j+1,A+3+j,A+j+1,A+4+j,A+3+j)}}
    // halkanın başı ve sonu aynı yükseklikte bitsin
    for(let j=0;j<3;j++)p[(n*3+j)*3+1]=p[j*3+1];
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
    const m=new T.MeshBasicMaterial({fog:false,side:T.DoubleSide});m.userData.pus=pus;dagM.push(m);const me=new T.Mesh(g,m);me.renderOrder=-9+daglar.children.length;me.frustumCulled=false;daglar.add(me)});

  /* ortak geometri */
  await ilerle('Raylar kaynatılıyor');await bekle();
  const gDuz=rayGeo(duzYol(DOSE,2));
  const gTravers=birles(Array.from({length:100},(_,i)=>travers(2.5,0,-(i+.5)*.6,0)));
  // elektrikli hat direği (her döşeme başında bir tane), gergi teli
  const direk=x=>{const k=Math.sign(x);return[silindir(.13,7.4,x,3.7,-2,8,.1),kutu(Math.abs(x),.07,.07,x/2,6.55,-2),kutu(.05,1.1,.05,x*.5,6.05,-2),kutu(Math.abs(x)*.55,.05,.05,x*.28,5.75,-2),kutu(.18,.4,.18,x-k*.35,6.55,-2),kutu(.6,.5,.6,x,.2,-2)]};
  const gDirek=birles(direk(3.4)),gTel=birles([kutu(.022,.022,DOSE,0,5.75,-DOSE/2),kutu(.026,.026,DOSE,0,6.6,-DOSE/2),...Array.from({length:7},(_,i)=>kutu(.012,.85,.012,0,6.18,-(i+.5)*DOSE/7))]);
  const kolYol=k=>Array.from({length:61},(_,i)=>kolNokta(k,i*KOL/60));
  const gKol=[-1,0,1].map(k=>rayGeo(kolYol(k)));
  const gKolTr=[-1,0,1].map(k=>{const a=[];for(let s=.3;s<KOL;s+=.6){if(k&&s<40)continue;const q=kolNokta(k,s),w=!k&&s<40?2.5+2*kolNokta(1,s).x:2.5;a.push(travers(w,q.x,q.z,q.a))}return birles(a)});
  const gMakasBalast=(()=>{const yol=Array.from({length:12},(_,i)=>i*4);const p=[],ix=[],u=[];yol.forEach((s,i)=>{const x=kolNokta(1,s).x+1.95;for(const q of[-x,x]){p.push(q,.415,-s);u.push(q/3.2,-s/3.2)}if(i){const a=i*2-2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g})();
  const gKolDirek=birles([-1,0,1].flatMap(k=>[62,118,178,236].filter(s=>k||s>62).map(s=>{const q=kolNokta(k,s);return birles(direk(-(k||1)*3.4)).translate(0,0,2).rotateY(q.a).translate(q.x,0,q.z)})));
  const gKolTel=birles([-1,0,1].flatMap(k=>{const y=kolYol(k);return[supur([[-.012,5.75],[.012,5.75],[0,5.77],[-.012,5.75]],y,1),supur([[-.014,6.6],[.014,6.6],[0,6.62],[-.014,6.6]],y,1)]}));

  /* istasyon */
  await ilerle('İstasyonlar açılıyor');await bekle();
  const mCephe=new T.MeshStandardMaterial({map:doku(cCephe(false)),emissiveMap:doku(cCephe(true)),emissive:0xffffff,emissiveIntensity:0,roughness:.9});
  const mKiremit=new T.MeshStandardMaterial({map:doku(cKiremit),roughness:.85,side:T.DoubleSide});
  const mSari=new T.MeshStandardMaterial({color:0xe2b21d,roughness:.7});
  const mBoyali=new T.MeshStandardMaterial({color:0x7d1a1c,roughness:.45,metalness:.3});
  const mAhsap=new T.MeshStandardMaterial({color:0x6a4426,roughness:.75});
  const mLamba=new T.MeshStandardMaterial({color:0xfff4dd,emissive:0xffd9a0,emissiveIntensity:0});
  const mParlama=new T.PointsMaterial({map:doku(cIsik,false),color:0xffc98a,size:5,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,fog:true});
  const P0=108,PL=112; // peron başlangıcı ve boyu
  function istasyonGeo(){ // x: raydan dışa doğru, z: 0..-PL
    const duv=kutu(6,4.6,26,10.6,3.3,-56),roof=[];
    {const u=duv.attributes.uv;for(let i=0;i<u.count;i++)if(i>=16)u.setX(i,u.getX(i)*.23)}
    const cati=new T.BufferGeometry();{const a=[7,5.5,-42.2],b=[14.2,5.5,-42.2],c=[14.2,5.5,-69.8],d=[7,5.5,-69.8],e=[10.6,8,-45.5],f=[10.6,8,-66.5];
      const t=[a,e,d,e,f,d, b,c,e,c,f,e, a,b,e, c,d,f].flat();const uv=[0,0,.6,2,9,0,.6,2,8.4,2,9,0, 0,0,9,0,.6,2,9,0,8.4,2,.6,2, 0,0,2.4,0,1.2,2, 0,0,2.4,0,1.2,2];
      cati.setAttribute('position',new T.Float32BufferAttribute(t,3));cati.setAttribute('uv',new T.Float32BufferAttribute(uv,2));cati.computeVertexNormals()}
    const demir=[],lam=[],ah=[];
    for(let i=0;i<6;i++){const z=-32-i*9.6;demir.push(silindir(.1,3.7,5.2,2.8,z),kutu(3.6,.12,.12,4.6,4.62,z),kutu(.07,1,.07,4.7,4.2,z))}
    demir.push(kutu(4.2,.1,54,4.7,4.75,-56),kutu(.14,.36,54,2.62,4.72,-56));
    for(const z of[-8,-22,-90,-104]){demir.push(silindir(.07,4.6,6.2,3.2,z),kutu(1.3,.07,.07,5.6,5.5,z));lam.push(kutu(.6,.1,.24,5,5.44,z))}
    for(let i=0;i<5;i++)lam.push(kutu(.16,.08,1.6,4.3,4.66,-36.8-i*9.6));
    for(const z of[-14,-38,-74,-97])ah.push(kutu(.5,.08,2.2,6.1,1.45,z),kutu(.08,.55,2.2,6.36,1.8,z),kutu(.4,.45,.1,6.1,1.2,z-.8),kutu(.4,.45,.1,6.1,1.2,z+.8));
    const zem=kutu(6.4,1,PL,4.95,.5,-PL/2);{const u=zem.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3,u.getY(i)*(i>=8&&i<16?56:1))}
    return{zem:birles([zem]),sari:birles([kutu(.35,.02,PL,2.35,1.005,-PL/2)]),duv,cati,demir:birles(demir),lam:birles(lam),ah:birles(ah),
      nokta:[-8,-22,-90,-104].map(z=>[5,5.35,z]).concat([[4.3,4.5,-46],[4.3,4.5,-65]])}}
  const ig=istasyonGeo();

  /* bitki örtüsü */
  const agacTur=['mese','kavak','cam'].map(t=>{const m=new T.MeshStandardMaterial({map:doku(cAgac(t),false),alphaTest:.45,side:T.DoubleSide,roughness:1,color:0xf2f0e6});return m});
  // iki yüzü de aynı ışığı alsın, arka yüz kararmasın
  const ikiYuz=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};return m};
  agacTur.forEach(ikiYuz);
  const capraz=(w,h,n=2,yk)=>{const a=[];for(let i=0;i<n;i++){const g=new T.PlaneGeometry(w,h).translate(0,h/2,0).rotateY(i*Math.PI/n);a.push(g)}
    const g=birles(a),no=g.attributes.normal,po=g.attributes.position;for(let i=0;i<no.count;i++){const v=V(po.getX(i)*.6,yk?1:h*.45,po.getZ(i)*.6).normalize();no.setXYZ(i,v.x,v.y,v.z)}return g};
  const gAgac=capraz(8,8,3),gTutam=capraz(.95,.46,3,true);
  const mTutam=new T.MeshStandardMaterial({map:doku(cTutam,false),alphaTest:.35,side:T.DoubleSide,roughness:1,color:0xc9c8a8});ikiYuz(mTutam);
  const gTepe=new T.SphereGeometry(1,28,10,0,6.284,0,Math.PI/2);{const u=gTepe.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*24,u.getY(i)*6)}
  const gEv=birles([kutu(8,4.4,11,0,2.2,0)]),gEvCati=(()=>{const g=new T.BufferGeometry(),a=[-4.7,4.3,6.2],b=[4.7,4.3,6.2],c=[4.7,4.3,-6.2],d=[-4.7,4.3,-6.2],e=[0,7,5.2],f=[0,7,-5.2];
    g.setAttribute('position',new T.Float32BufferAttribute([a,e,d,e,f,d,b,c,e,c,f,e,a,b,e,c,d,f].flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,2,5,0,0,2,5,2,5,0,0,0,5,0,0,2,5,0,5,2,0,2,0,0,3,0,1.5,2,0,0,3,0,1.5,2],2));g.computeVertexNormals();return g})();

  /* yazılı levhalar */
  const yazi=(c,metin,renk,ok)=>{const g=c.getContext('2d'),w=c.width,h=c.height;g.fillStyle='#f6f4ec';g.fillRect(0,0,w,h);g.fillStyle=renk;g.fillRect(10,10,w-20,h-20);
    g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let b=h*.5;const X=w/2+(ok!==undefined?ok*0:0);
    do{g.font=`700 ${b}px Overpass, "Arial Narrow", Arial, sans-serif`;b-=3}while(g.measureText(metin).width>w-70);
    g.fillText(metin,X,ok===undefined?h*.54:h*.36);
    if(ok!==undefined){g.strokeStyle='#fff';g.lineWidth=12;g.lineJoin=g.lineCap='round';g.save();g.translate(w/2,h*.76);g.rotate(ok*.8);g.beginPath();g.moveTo(0,h*.12);g.lineTo(0,-h*.12);g.moveTo(-20,-h*.02);g.lineTo(0,-h*.13);g.lineTo(20,-h*.02);g.stroke();g.restore()}};
  const levha=(w,h,cw,ch)=>{const c=tuval(cw,ch,()=>{}),t=doku(c,false);const m=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.12,roughness:.4});const me=new T.Mesh(new T.PlaneGeometry(w,h),m);me.userData={c,t};return me};
  // istasyon adı: mavi zemin, beyaz yazı
  const adYaz=(l,ad)=>{yazi(l.userData.c,ad,'#123f86');l.userData.t.needsUpdate=true};
  const isikM=()=>new T.MeshBasicMaterial({color:0x222222,fog:false});
  const hale=(renk,b)=>{const s=new T.Sprite(new T.SpriteMaterial({map:mParlama.map,color:renk,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));s.scale.setScalar(b);return s};

  /* ---------- bölüm ---------- */
  const mat4=new T.Matrix4(),q4=new T.Quaternion(),sc3=V(1,1,1),po3=V(0,0,0),YU=V(0,1,0);
  const MAXD=12,KUY=5;
  class Bolum{
    constructor(){
      const g=this.g=new T.Group();sc.add(g);
      const mk=(geo,mat,n,gol,al=true)=>{const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=!!gol;m.receiveShadow=al;g.add(m);return m};
      const N=MAXD+3*KUY;this.dos=[mk(gDuz.balast,mBalast,N),mk(gDuz.govde,mGovde,N),mk(gDuz.bas,mBas,N),mk(gTravers,mBeton,N),mk(gDirek,mDirek,N,true),mk(gTel,mTel,N,false,false)];
      // makas ve kollar (yaklaşma boyuna göre kaydırılır)
      const k=this.k=new T.Group();g.add(k);
      const ekle=(geo,mat,gol,ust=k)=>{const m=new T.Mesh(geo,mat);m.castShadow=!!gol;m.receiveShadow=true;ust.add(m);return m};
      gKol.forEach((a,i)=>{ekle(a.balast,mBalast);ekle(a.govde,mGovde);ekle(a.bas,mBas);ekle(gKolTr[i],mBeton)});
      ekle(gMakasBalast,mBalast);ekle(gKolDirek,mDirek,true);ekle(gKolTel,mTel);
      // makas dilleri
      this.dil=new T.Group();for(const o of[-IZ+.09,IZ-.09])this.dil.add(new T.Mesh(kutu(.06,.1,11,o,RY-.035,-6),mBas));k.add(this.dil);
      ekle(birles([kutu(.7,.42,1.1,-2.5,.6,-1.5),kutu(1.6,.05,.08,-1.4,.5,-1.5)]),mSari,true);
      // sinyal köprüsü
      const kop=new T.Group();kop.position.z=34;k.add(kop);
      const kafes=[kutu(.3,7.6,.3,-6.6,3.8,0),kutu(.3,7.6,.3,6.6,3.8,0),kutu(13.5,.16,.16,0,7.5,.4),kutu(13.5,.16,.16,0,7.5,-.4),kutu(13.5,.16,.16,0,8.4,0),kutu(1,.7,1,-6.6,.3,0),kutu(1,.7,1,6.6,.3,0)];
      for(let i=0;i<18;i++){const x=-6.4+i*.75,e=kutu(.07,1.18,.07);e.rotateZ(i%2?.7:-.7);kafes.push(e.translate(x+.37,7.95,0))}
      ekle(birles(kafes),mDirek,true,kop);
      this.lev=[-1,0,1].map(i=>{const l=levha(4.1,1.75,512,220);l.position.set(i*4.3,9.5,.3);kop.add(l);ekle(kutu(4.2,1.85,.12,i*4.3,9.5,.2),mDirek,true,kop);return l});
      this.isik=[-1,0,1].map(i=>{const m=new T.Mesh(new T.CircleGeometry(.2,20),isikM());m.position.set(i*4.3,6.75,.33);kop.add(m);const h=hale(0xff0000,2.6);h.position.set(i*4.3,6.75,.4);kop.add(h);
        ekle(birles([kutu(.75,.85,.3,i*4.3,6.75,.15)]),new T.MeshStandardMaterial({color:0x101112,roughness:.6}),true,kop);return{m,h}});
      // istasyonlar
      this.ist=[-1,0,1].map(i=>{const q=kolNokta(i,P0),s=new T.Group();s.position.set(q.x,0,q.z);s.rotation.y=q.a;k.add(s);
        const ic=new T.Group();const ay=i<0?-1:1;ic.scale.x=ay;s.add(ic);
        for(const [ge,ma,go] of[[ig.zem,mBeton,1],[ig.sari,mSari],[ig.duv,mCephe,1],[ig.cati,mKiremit,1],[ig.demir,mBoyali,1],[ig.lam,mLamba],[ig.ah,mAhsap,1]])ekle(ge,ma,go,ic);
        const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(ig.nokta.flat(),3));ic.add(new T.Points(pg,mParlama));
        const l1=levha(5.2,1.3,640,160),l2=levha(4.4,1.1,640,160);l1.position.set(ay*4.9,3.3,.4);l2.position.set(ay*4.5,3.7,-29);s.add(l1,l2);
        const l3=levha(2.9,.72,640,160);l3.position.set(ay*3.9,3.72,-72.5);l3.rotation.y=Math.PI;s.add(l3);ekle(kutu(2.98,.8,.06,ay*3.9,3.72,-72.45),mDirek,true,s);
        ekle(birles([silindir(.08,3,ay*2.9,2,.3),silindir(.08,3,ay*6.9,2,.3)]),mBoyali,true,s);
        const f=new T.Mesh(new T.CircleGeometry(.17,18),isikM());f.position.set(-ay*2.6,3.6,6);const fh=hale(0xff0000,2.2);fh.position.set(-ay*2.6,3.6,6.1);s.add(f,fh);
        ekle(birles([silindir(.07,4,-ay*2.6,2,5.9),kutu(.5,1,.24,-ay*2.6,3.6,5.86)]),mDirek,true,s);
        return{l1,l2,l3,f,fh}});
      this.ins=new Insanlar(3*YOLCU,k);
      // bitkiler
      this.bit=[...agacTur.map(m=>mk(gAgac,m,190,true,false)),mk(gTutam,mTutam,2600),mk(gTepe,mOt,14),mk(gEv,mCephe,8,true),mk(gEvCati,mKiremit,8,true)];
      this.sayi=[190,150,170,2600,14,8,8];
    }
    kur(poz,aci,yaklasma,turler,ad='Ceyhan'){
      this.poz=poz.clone();this.aci=aci;this.A=yaklasma;this.kol=0;this.sonraki=null;this.turler=turler;
      this.g.position.copy(poz);this.g.rotation.y=aci;this.g.visible=true;this.g.updateMatrixWorld();this.k.position.z=-yaklasma;
      let n=0;const koy=(x,z,a)=>{mat4.makeRotationY(a).setPosition(x,0,z);this.dos.forEach(m=>m.setMatrixAt(n,mat4));n++};
      for(let i=0;i<yaklasma/DOSE;i++)koy(0,-i*DOSE,0);
      this.kuy={};for(const k of[-1,0,1]){this.kuy[k]=n;for(let i=0;i<KUY;i++){const q=kolNokta(k,KOL+i*DOSE);koy(q.x,q.z-yaklasma,q.a)}}
      this.dos.forEach(m=>{m.count=n;m.instanceMatrix.needsUpdate=true});
      turler.forEach((t,i)=>{yazi(this.lev[i].userData.c,t.ad,t.renk,i-1);this.lev[i].userData.t.needsUpdate=true;
        const q=this.ist[i];yazi(q.l1.userData.c,t.ad,t.renk);q.l1.userData.t.needsUpdate=true;adYaz(q.l2,ad);adYaz(q.l3,ad)});
      this.sinyal(null);this.dagit();this.yolcuDiz();
    }
    // peron noktası (x: raydan dışa, z: peron boyunca) -> makas grubu konumu
    peron(kol,x,z){const q=kolNokta(kol,P0),X=(kol<0?-x:x),c=Math.cos(q.a),s=Math.sin(q.a);return{x:q.x+X*c+z*s,z:q.z-X*s+z*c,a:q.a}}
    yolcuDiz(){this.yl=[-1,0,1].map(kol=>Array.from({length:YOLCU},(_,i)=>{const kapi=i%4,sira=i>>2,kz=-(100-KAPILAR[kapi]);
        return{kol,kz,sira,x:2.95+sira*.5+rnd(-.12,.12),z:kz+(sira%2?1:-1)*rnd(.35,.8)+rnd(-.2,.2),d:rnd(-.5,.5),bindi:false}}));
      for(const k of[-1,0,1])this.yolcuCiz(k,0,0,0)}
    // t: binişin kaçıncı saniyesi (0: bekliyorlar). Binen yolcu sayısını döndürür.
    yolcuCiz(kol,t,salla,saat){let say=0;const ay=kol<0?-1:1;
      this.yl[kol+1].forEach((y,i)=>{const n=(kol+1)*YOLCU+i;let x=y.x,z=y.z,a=ay*Math.PI/2+y.d,gen=0,adim=0,Y=1;
        const u=t-.2-y.sira*.72;
        if(t>0&&u>0){const yol=u*1.75,d1=Math.hypot(y.x-2.15,y.z-y.kz);
          if(yol<d1){const f=yol/d1;x=y.x+(2.15-y.x)*f;z=y.z+(y.kz-y.z)*f;a=Math.atan2(ay*(y.x-2.15),(y.z-y.kz))}else{x=2.15-(yol-d1);z=y.kz;a=ay*Math.PI/2;Y=1+Math.min(1,Math.max(0,(1.95-x)/.3))*.13}
          gen=1;adim=yol*4.3+y.d*4;if(x<.85){say++;this.ins.gizle(n);return}}
        const q=this.peron(kol,x,z);this.ins.koy(n,q.x,Y,q.z,q.a+a,adim,gen,salla*(i%3?1:0),saat)});
      this.ins.bitir();return say}
    // yerel noktanın hatlara uzaklığı
    uzak(x,z){let d=1e9;if(z>-this.A-20)d=Math.abs(x);
      for(const p of Bolum.orn){const u=Math.hypot(x-p[0],z+this.A-p[1]);if(u<d)d=u}return d}
    dagit(){const A=this.A,son=-A-KOL-260;
      const yerles=(m,n,f)=>{let i=0,d=0;while(i<n&&d<n*4){d++;if(f(i)){m.setMatrixAt(i,mat4);i++}}m.count=i;m.instanceMatrix.needsUpdate=true};
      const M=(x,y,z,r,a,b=a,c=a)=>mat4.compose(po3.set(x,y,z),q4.setFromAxisAngle(YU,r),sc3.set(a,b,c));
      for(let t=0;t<3;t++)yerles(this.bit[t],this.sayi[t],()=>{const x=rnd(-1,1)*(rnd()<.4?60:190),z=rnd(-30,son),d=this.uzak(x,z);if(d<(z<-A+20?17:9))return;
        const b=t==1?rnd(1.5,2.2):t==2?rnd(.9,1.7):rnd(.8,1.45);M(x,-.1,z,rnd(6.3),b*(t==1?.8:1),b,b*(t==1?.8:1));return true});
      yerles(this.bit[3],this.sayi[3],()=>{const x=(rnd()<.5?-1:1)*(3+Math.pow(rnd(),1.6)*16),z=rnd(-10,-A-60),d=this.uzak(x,z);if(d<3)return;M(x,-.03,z,rnd(6.3),rnd(.6,1.5));return true});
      yerles(this.bit[4],14,()=>{const x=(rnd()<.5?-1:1)*rnd(110,330),z=rnd(-20,son-60),r=rnd(40,95);if(this.uzak(x,z)<r+14)return;M(x,-1.5,z,rnd(6.3),r,rnd(6,17),r*rnd(.7,1.3));return true});
      const ev=[];yerles(this.bit[5],7,()=>{const x=(rnd()<.5?-1:1)*rnd(30,95),z=rnd(-60,-A+20);if(this.uzak(x,z)<24||ev.some(e=>Math.hypot(e[0]-x,e[1]-z)<17))return;ev.push([x,z]);M(x,-.05,z,rnd(6.3),rnd(.85,1.2));this.bit[6].setMatrixAt(ev.length-1,mat4);return true});
      this.bit[6].count=ev.length;this.bit[6].instanceMatrix.needsUpdate=true}
    // yeni bölümün hattına düşen eski bitkileri kaldır
    temizle(b){const v=V(0,0,0),ters=b.g.matrixWorld.clone().invert();
      this.bit.forEach((m,t)=>{for(let i=0;i<m.count;i++){m.getMatrixAt(i,mat4);v.setFromMatrixPosition(mat4).applyMatrix4(this.g.matrixWorld).applyMatrix4(ters);
        const pay=t==3?3:t==4?sc3.setFromMatrixScale(mat4).x+12:12;if(v.z<5&&b.uzak(v.x,v.z)<pay){mat4.makeScale(0,0,0);m.setMatrixAt(i,mat4)}}m.instanceMatrix.needsUpdate=true})}
    kolKapat(k){mat4.makeScale(0,0,0);for(let i=0;i<KUY;i++)this.dos.forEach(m=>m.setMatrixAt(this.kuy[k]+i,mat4));this.dos.forEach(m=>m.instanceMatrix.needsUpdate=true)}
    // secili: -1|0|1|null. sonuc: 'dogru'|'yanlis'|undefined
    sinyal(secili,sonuc){this.isik.forEach((o,i)=>boya(o.m,o.h,secili===i-1));this.ist.forEach((o,i)=>boya(o.f,o.fh,secili===i-1&&sonuc!=='yanlis'));this.secili=secili}
    nokta(s,o={}){ // bölüm başından s metre ilerideki dünya konumu
      let q;if(s<=this.A)q={x:0,z:-s,a:0};else{if(s>this.A+KOL&&this.sonraki)return this.sonraki.nokta(s-this.A-KOL,o);q=kolNokta(this.kol,s-this.A);q.z-=this.A}
      o.p=(o.p||V(0,0,0)).set(q.x,0,q.z).applyMatrix4(this.g.matrixWorld);o.a=this.aci+q.a;return o}
  }
  Bolum.orn=[-1,0,1].flatMap(k=>Array.from({length:55},(_,i)=>{const q=kolNokta(k,i*10);return[q.x,q.z]}));
  function boya(m,h,yesil){m.material.color.setHex(yesil?0x4dff8a:0xff3b28);h.material.color.setHex(yesil?0x20ff70:0xff2412)}
  const havuz=[new Bolum(),new Bolum()];

  /* ---------- öndeki vagon ---------- */
  await ilerle('Vagon bağlanıyor');await bekle();
  const vagon=new T.Group();sc.add(vagon);
  const cVag=tuval(512,512,()=>{}),tVag=doku(cVag,false);
  {const sac=new T.MeshStandardMaterial({color:0x8e1f1d,roughness:.55,metalness:.35});const on=new T.MeshStandardMaterial({map:tVag,roughness:.55,metalness:.25});
    const yan=[];for(let i=0;i<24;i++)for(const x of[-1.3,1.3])yan.push(kutu(.07,2.5,.22,x,2.95,-.35-i*.5));
    const a=new T.Mesh(birles([kutu(2.56,2.62,12,0,2.95,-6.1),...yan]),sac),b=new T.Mesh(new T.PlaneGeometry(2.6,2.62).translate(0,2.95,-.09),on);
    const alt=[kutu(2.6,.3,12.8,0,1.5,-6.2),kutu(2.5,.35,.2,0,1.42,.1)];for(const z of[-2,-3.8,-9,-10.8])for(const x of[-IZ,IZ]){alt.push(new T.CylinderGeometry(.44,.44,.13,20).rotateZ(Math.PI/2).translate(x,RY+.44,z))}
    for(const x of[-.88,.88])alt.push(new T.CylinderGeometry(.1,.1,.5,12).rotateX(Math.PI/2).translate(x,1.45,.4),new T.CylinderGeometry(.23,.23,.07,18).rotateX(Math.PI/2).translate(x,1.45,.66));
    const c=new T.Mesh(birles(alt),new T.MeshStandardMaterial({color:0x26282a,roughness:.6,metalness:.6}));
    for(const m of[a,b,c]){m.castShadow=m.receiveShadow=true;vagon.add(m)}
    for(const x of[-1.12,1.12]){const h=hale(0xff2a18,1.1);h.position.set(x,1.5,.25);vagon.add(h)}}
  function vagonYaz(no,top){const g=cVag.getContext('2d');g.fillStyle='#8e1f1d';g.fillRect(0,0,512,512);for(let i=0;i<14;i++){g.fillStyle=i%2?'rgba(0,0,0,.18)':'rgba(255,255,255,.05)';g.fillRect(i*37,0,18,512)}
    for(let i=0;i<60;i++){g.fillStyle='rgba(50,20,10,.12)';g.fillRect(rnd(512),rnd(300,512),rnd(3,9),rnd(20,160))}
    g.strokeStyle='#d9d2c4';g.lineWidth=5;for(const x of[70,190,322,442]){g.beginPath();g.moveTo(x,20);g.lineTo(x,492);g.stroke()}
    g.fillStyle='#f3ede0';g.fillRect(96,130,320,210);g.fillStyle='#1b1b1b';g.textAlign='center';g.textBaseline='middle';g.font='700 46px Overpass, Arial, sans-serif';g.fillText('CÜMLE',256,176);g.font='800 118px Overpass, Arial, sans-serif';g.fillText(no+'/'+top,256,268);tVag.needsUpdate=true}
  vagonYaz(1,12);

  /* ---------- yolcu treni ve peron kamerası ---------- */
  await ilerle('Yolcular perona geliyor');await bekle();
  const tren=trenKur(doku,tuval);sc.add(tren.g);tren.g.visible=false;
  const disCam=new T.PerspectiveCamera(46,1,.15,4200);sc.add(disCam);
  const pIsik=[0,1].map(()=>{const l=new T.PointLight(0xffd9a6,0,34,1.3);sc.add(l);return l});
  const kalabalik=new T.Group();sc.add(kalabalik);let kal=null,kalN=0;
  function sonDurak(b,n){ // toplanan bütün yolcular peronda
    if(!kal){kal=new Insanlar(20*YOLCU,kalabalik)}
    const yer=[];for(let z=-86;z<=-24;z+=.8)for(let x=2.7;x<7.1;x+=.72)yer.push([x+rnd(-.15,.15),z+rnd(-.17,.17)]);
    yer.sort((p,q)=>Math.abs(p[1]+72)-Math.abs(q[1]+72));kalN=n;kal.yer=yer.filter(p=>Math.abs(p[0]-5.2)>.32&&!(p[0]>5.6&&Math.abs(p[1]+74)<1.6)&&p[1]>-84).slice(0,n);
    kalabalik.position.set(0,0,-b.A);kalabalik.visible=true;for(let i=0;i<kal.n;i++)kal.gizle(i);kal.b=b;for(let i=0;i<3*YOLCU;i++)b.ins.gizle(i);b.ins.bitir()}

  /* ---------- kabin ---------- */
  await ilerle('Kabin hazırlanıyor');await bekle();
  const rig=new T.Group();sc.add(rig);const kafa=new T.Group();rig.add(kafa);kafa.add(cam);
  const kab=new T.Group();kafa.add(kab);
  const mKon=new T.MeshStandardMaterial({color:0x2b3032,roughness:.72,metalness:.1}),mKoyu=new T.MeshStandardMaterial({color:0x121415,roughness:.6}),mGri=new T.MeshStandardMaterial({color:0x7d8482,roughness:.95,metalness:0});
  const cerceve=new T.Group();kab.add(cerceve);
  const direkS=new T.Mesh(kutu(.16,1.7,.16),mGri),direkG=direkS.clone(),tavan=new T.Mesh(kutu(1,.3,.3),mGri),siper=new T.Mesh(kutu(1,.13,.02),new T.MeshStandardMaterial({color:0x1c2426,roughness:.3,transparent:true,opacity:.86}));
  const masa=new T.Mesh(kutu(1,.5,.62,0,-.25,0),mKon),masaUst=new T.Mesh(kutu(1,.03,.1,0,.012,-.3),mKoyu);cerceve.add(direkS,direkG,tavan,siper,masa,masaUst);
  // hız göstergesi
  const cHiz=tuval(512,512,(g)=>{g.fillStyle='#0c0e0f';g.beginPath();g.arc(256,256,252,0,6.3);g.fill();g.strokeStyle='#b9bfbf';g.lineWidth=9;g.stroke();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f4f4ee';g.strokeStyle='#f4f4ee';
    for(let k=0;k<=200;k+=5){const a=(-225+k/200*270)*Math.PI/180,b=k%20==0;g.lineWidth=b?8:3;g.beginPath();g.moveTo(256+Math.cos(a)*228,256+Math.sin(a)*228);g.lineTo(256+Math.cos(a)*(b?194:210),256+Math.sin(a)*(b?194:210));g.stroke();if(k%40==0){g.font='700 44px Overpass, Arial';g.fillText(k,256+Math.cos(a)*150,256+Math.sin(a)*150+4)}}
    g.font='600 32px Overpass, Arial';g.fillStyle='#c9cdc9';g.fillText('km/sa',256,372)});
  const saat=new T.Group();kab.add(saat);const tHiz=doku(cHiz,false);saat.add(new T.Mesh(new T.CircleGeometry(.105,48),new T.MeshStandardMaterial({map:tHiz,emissiveMap:tHiz,emissive:0xffffff,emissiveIntensity:.55,roughness:.4})));
  saat.add(new T.Mesh(new T.TorusGeometry(.107,.009,10,48),mGri));const ibre=new T.Mesh(new T.PlaneGeometry(.007,.085).translate(0,.034,.004),new T.MeshBasicMaterial({color:0xff4a2a}));saat.add(ibre);
  saat.add(new T.Mesh(new T.CircleGeometry(.012,20).translate(0,0,.005),mKoyu));
  // makas kolu
  const kolG=new T.Group();kab.add(kolG);{const pl=new T.Mesh(kutu(.24,.02,.13),mKoyu);kolG.add(pl);for(const i of[-1,0,1])kolG.add(new T.Mesh(kutu(.012,.004,.05,i*.07,.012,.03),mSari))}
  const kolP=new T.Group();kolG.add(kolP);kolP.add(new T.Mesh(silindir(.011,.2,0,.1,0,12,.009),new T.MeshStandardMaterial({color:0xd9dcdc,metalness:1,roughness:.2})));
  {const t=new T.Mesh(new T.SphereGeometry(.031,24,16).translate(0,.215,0),new T.MeshStandardMaterial({color:0xc01717,roughness:.25}));kolP.add(t)}
  // ikaz lambası
  const ikaz=new T.PointLight(0xff2010,0,4);ikaz.position.set(0,.4,-.5);kab.add(ikaz);
  // yağmur damlalı cam
  const cCam=tuval(1024,512,()=>{}),tCam=doku(cCam,false),cam2=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tCam,transparent:true,depthWrite:false,fog:false,toneMapped:false}));cam2.renderOrder=5;cerceve.add(cam2);
  const sil=new T.Group();kab.add(sil);sil.add(new T.Mesh(kutu(.012,.5,.008,0,.27,0),mKoyu),new T.Mesh(kutu(.022,.4,.006,0,.36,.006),mKoyu));
  // farlar
  const far=new T.SpotLight(0xfff0d2,0,260,.46,1,1.1);far.position.set(0,-.6,-1.6);far.target.position.set(0,-3.2,-60);kafa.add(far,far.target);
  // yağmur çizgileri
  const YN=1500,yg=new T.BufferGeometry(),yp=new Float32Array(YN*6),yh=[];for(let i=0;i<YN;i++)yh.push([rnd(-22,22),rnd(-3,14),rnd(-55,-1.8)]);yg.setAttribute('position',new T.BufferAttribute(yp,3));
  const yagmur=new T.LineSegments(yg,new T.LineBasicMaterial({color:0xcfdbe2,transparent:true,opacity:.32,fog:false}));yagmur.frustumCulled=false;kafa.add(yagmur);

  /* ---------- hava ---------- */
  const C=h=>new T.Color(h);
  const HAVA={
    gunduz:{ust:C(0x1c5cb0),ufuk:C(0xb4d3ea),gunes:V(.62,.74,.3),gRenk:C(0xfff0d8),isik:3.6,yari:.75,bulut:.4,bRenk:C(0xffffff),yildiz:0,sis:.00125,lamba:0,yagmur:0,poz:1,cev:.8},
    batim:{ust:C(0x2f5597),ufuk:C(0xeab48e),gunes:V(-.36,.15,-.8),gRenk:C(0xffb888),isik:2.7,yari:1,bulut:.55,bRenk:C(0xd89a86),yildiz:0,sis:.0016,lamba:.55,yagmur:0,poz:.95,cev:.75},
    gece:{ust:C(0x04070f),ufuk:C(0x141d2b),gunes:V(.4,.5,-.75),gRenk:C(0x8fa9d6),isik:.5,yari:.22,bulut:.34,bRenk:C(0x1a222e),yildiz:1,sis:.0022,lamba:1,yagmur:0,poz:1.15,cev:.6},
    yagmur:{ust:C(0x55616b),ufuk:C(0x98a3a9),gunes:V(.4,.8,.2),gRenk:C(0x9aa4aa),isik:.75,yari:.8,bulut:.95,bRenk:C(0x8a9499),yildiz:0,sis:.0034,lamba:.5,yagmur:1,poz:.9,cev:.75},
  };
  const kop=h=>Object.fromEntries(Object.entries(h).map(([k,v])=>[k,v.clone?v.clone():v]));
  let simdi=kop(HAVA.gunduz),bas=null,hedef=null,gt=1,sonCevre=-1;
  function uygula(cev){const h=simdi;
    gU.ust.value.copy(h.ust);gU.ufuk.value.copy(h.ufuk);gU.gunes.value.copy(h.gunes);gU.gRenk.value.copy(h.gRenk);gU.bulut.value=h.bulut;gU.bRenk.value.copy(h.bRenk);gU.yildiz.value=h.yildiz;
    sc.fog.color.copy(h.ufuk);sc.fog.density=h.sis;gun.color.copy(h.gRenk);gun.intensity=h.isik;yari.color.copy(h.ust).lerp(h.ufuk,.6);yari.intensity=h.yari;
    rd.toneMappingExposure=h.poz;mLamba.emissiveIntensity=h.lamba*5;mCephe.emissiveIntensity=h.lamba*.95;mParlama.opacity=h.lamba*.9;far.intensity=h.lamba*h.lamba*300;
    const par=Math.min(1,.12+h.lamba*.45);for(const b of havuz){b.lev.forEach(l=>l.material.emissiveIntensity=par);b.ist.forEach(o=>{o.l1.material.emissiveIntensity=o.l2.material.emissiveIntensity=o.l3.material.emissiveIntensity=par})}
    yagmur.visible=h.yagmur>.05;yagmur.material.opacity=.34*h.yagmur;mBalast.roughness=.95-.45*h.yagmur;mBeton.roughness=.9-.55*h.yagmur;
    const lum=(h.ust.r+h.ufuk.g+h.ufuk.r)/2;dagM.forEach(m=>m.color.setRGB(.13,.17,.11).multiplyScalar(Math.min(1,.12+lum)).lerp(h.ufuk,Math.min(.95,m.userData.pus+h.yagmur*.3)));
    if(cev){const y=gokSc.getObjectByName('yer');y.material.color.setRGB(.11,.12,.06).multiplyScalar(.2+lum);const e=pm.fromScene(gokSc,.02);if(cevre)cevre.dispose();cevre=e;sc.environment=e.texture}
    sc.environmentIntensity=h.cev}
  function hava(ad,sure=7){hedef=HAVA[ad];bas=kop(simdi);gt=sure?0:1;sonCevre=0;if(!sure){simdi=kop(hedef);uygula(true)}hava.sure=sure;hava.ad=ad}
  hava('gunduz',0);

  /* ---------- ekran boyutu ---------- */
  let kalite=1,golge=true,yw=1,disKay=false,aktif=cam;
  function boyut(){const w=canvas.clientWidth||1,h=canvas.clientHeight||1,o=w/h;
    rd.setPixelRatio(Math.min(devicePixelRatio||1,kalite>=1?2:1)*(kalite<.6?.7:1));rd.setSize(w,h,false);
    cam.aspect=o;cam.fov=o>1?52:Math.min(82,2*Math.atan(Math.tan(.44)/o)*57.3);cam.updateProjectionMatrix();
    disCam.aspect=o;disCam.fov=o>1?44:Math.min(66,2*Math.atan(.42/o)*57.3);if(disKay&&w>900)disCam.setViewOffset(w,h,w*.24,0,w,h);else disCam.setViewOffset(w,h,0,o>1?h*.1:h*.12,w,h);disCam.updateProjectionMatrix();
    const t=Math.tan(cam.fov/114.6),Z=1,hy=t*Z,hx=hy*o;yw=hx;
    cam.rotation.x=o>1?-.075:-.16;
    // pencere çerçevesi görüntü kenarına oturur
    cerceve.position.set(0,0,0);kab.rotation.x=cam.rotation.x;
    const inc=Math.min(.09,hx*.12);direkS.position.set(-hx-.08+inc,0,-Z);direkG.position.set(hx+.08-inc,0,-Z);direkS.rotation.z=.05;direkG.rotation.z=-.05;direkS.scale.y=direkG.scale.y=hy*1.6;
    tavan.position.set(0,hy+.15-hy*.06,-Z);tavan.scale.x=hx*2.4;siper.position.set(0,hy-hy*.12,-Z+.1);siper.scale.x=hx*1.75;
    const my=-hy*(o>1?.6:.52);masa.position.set(0,my,-.93);masa.rotation.x=.16;masa.scale.x=hx*2.6;masaUst.position.set(0,my,-.93);masaUst.rotation.x=.16;masaUst.scale.x=hx*2.6;
    cam2.position.set(0,0,-Z-.03);cam2.scale.set(hx*2.1,hy*2.1,1);
    const yan=o>1.45;saat.visible=kolG.visible=yan;saat.position.set(0,-hy*.52,-.78);saat.scale.setScalar(Math.min(1.1,hy*1.9));saat.position.x=-hx*.78*.82;saat.rotation.x=-.2;
    kolG.position.set(hx*.78*.82,-hy*.78*.8,-.78);kolG.scale.setScalar(.8);kolG.position.x-=hx*.03;kolG.rotation.x=.3;
    sil.position.set(hx*.12,my+.02,-Z-.015);sil.scale.setScalar(hy*1.7)}
  function kaliteAyar(k,g){kalite=k;golge=g;gun.castShadow=g;for(const b of havuz){b.sayi[3]=g?2600:900;b.bit[3].count=Math.min(b.sayi[3],b.bit[3].count)}boyut()}
  let hazir=false;const ro=new ResizeObserver(()=>{boyut();if(hazir)rd.render(sc,aktif)});ro.observe(canvas);boyut();

  /* cam damlaları */
  const dam=[];let camT=0,silT=0,silA=0;
  function camCiz(dt,y){const g=cCam.getContext('2d');camT+=dt;if(camT<.05)return;camT=0;
    if(y<.05){if(dam.length){dam.length=0;g.clearRect(0,0,1024,512);tCam.needsUpdate=true}cam2.visible=false;return}
    cam2.visible=true;for(let i=0;i<9*y;i++)if(dam.length<420)dam.push({x:rnd(1024),y:rnd(512),r:rnd(1.6,6.5),v:0});
    // silecek süpürmesi: mil çevresinde açı
    const px=512+1024*.057,py=512*.79,boy=512*.86*.72;
    g.clearRect(0,0,1024,512);
    for(let i=dam.length-1;i>=0;i--){const d=dam[i];if(d.r>4.6)d.v+=.6;d.y+=d.v;const a=Math.atan2(d.x-px,py-d.y),u=Math.hypot(d.x-px,py-d.y);
      if(d.y>530||(u<boy&&Math.abs(a-silA)<.17)){dam.splice(i,1);continue}
      const G=g.createLinearGradient(0,d.y-d.r,0,d.y+d.r);G.addColorStop(0,'rgba(20,28,34,.45)');G.addColorStop(.6,'rgba(150,165,172,.25)');G.addColorStop(1,'rgba(240,248,252,.7)');
      g.fillStyle=G;g.beginPath();g.ellipse(d.x,d.y,d.r*.85,d.r*(1+Math.min(1.2,d.v*.12)),0,0,6.3);g.fill();
      g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(d.x-d.r*.25,d.y-d.r*.35,d.r*.16,0,6.3);g.fill()}
    tCam.needsUpdate=true}

  const o1={},o2={},o3={};let zaman=0,kolA=0,egim=0,yat=0;
  const azHareket=matchMedia('(prefers-reduced-motion: reduce)');
  return{
    Bolum,havuz,hava,sonDurak,kaydir(b){disKay=b;boyut()},vagonYaz,boyut,kaliteAyar,rd,HAVA,DOSE,
    // ekran kartı programlarını sayfayı kilitlemeden hazırla
    hazirla:async()=>{await rd.compileAsync(sc,cam)},
    bilgi:()=>rd.info.render,
    // d: {bolum,s,v,ivme,kol,alarm,dis,kapi,disT,son}
    ciz(d,dt){zaman+=dt;
      if(gt<1){gt=Math.min(1,gt+dt/hava.sure);const e=gt*gt*(3-2*gt);for(const k in simdi){const a=bas[k],b=hedef[k];if(a.isColor)simdi[k].lerpColors(a,b,e);else if(a.isVector3)simdi[k].lerpVectors(a,b,e).normalize();else simdi[k]=a+(b-a)*e}
        const n=Math.floor(gt*5);uygula(n!==sonCevre);sonCevre=n}
      gU.z.value=zaman;
      const b=d.bolum,q=b.nokta(d.s,o1),w=b.nokta(d.s+ONDE,o2),ile=b.nokta(d.s+14,o3);
      rig.position.copy(q.p);rig.position.y=RY;rig.rotation.y=q.a;
      vagon.position.copy(w.p);const w2=b.nokta(d.s+ONDE+12,{});vagon.rotation.y=Math.atan2(w.p.x-w2.p.x,w.p.z-w2.p.z);vagon.position.y=Math.sin(zaman*9)*.006;
      const sar=azHareket.matches?0:Math.min(1,d.v/40),T1=zaman*(7+d.v*.35);
      egim+=((-(d.ivme||0)*.0042)-egim)*Math.min(1,dt*4);const don=ile.a-q.a;yat+=(don*.5-yat)*Math.min(1,dt*3);
      kafa.position.set(Math.sin(T1*.53)*.012*sar,2.55+(Math.sin(T1)*.009+Math.sin(T1*2.7)*.005)*sar,0);
      kafa.rotation.set(azHareket.matches?0:-egim,don*.55,Math.sin(T1*.41)*.0028*sar+yat*.12);
      cam.position.set(0,0,0);
      ibre.rotation.z=(135-Math.min(200,d.v*3.6)/200*270)*Math.PI/180;
      kolA+=((d.kol===null?0:-d.kol*.25)-kolA)*Math.min(1,dt*13);kolP.rotation.z=kolA;kolP.rotation.x=d.kol===0?-.25:.12;
      b.dil.position.x+=((d.kol||0)*.09-b.dil.position.x)*Math.min(1,dt*6);b.dil.rotation.y=-(d.kol||0)*.012;
      ikaz.intensity=d.alarm?(Math.sin(zaman*11)>0?2.6:.2):0;
      if(simdi.yagmur>.05){silT+=dt*2.6;silA=Math.sin(silT)*.95-.05}else silA+=(1.35-silA)*Math.min(1,dt*2);sil.rotation.z=-silA;camCiz(dt,simdi.yagmur);
      if(yagmur.visible)for(let i=0;i<YN;i++){const y=yh[i];y[1]-=dt*13;y[2]+=dt*(d.dis?0:d.v);if(y[1]<-3||y[2]>-1.6){y[0]=rnd(-22,22);y[1]=y[1]<-3?rnd(6,14):rnd(-3,14);y[2]=rnd(-55,-6)}
        const j=i*6;yp[j]=yp[j+3]=y[0];yp[j+1]=y[1];yp[j+4]=y[1]+.42;yp[j+2]=y[2];yp[j+5]=y[2]-(d.dis?0:.03*d.v)}
      if(yagmur.visible)yg.attributes.position.needsUpdate=true;
      // peron görünümü: tren dışarıdan, kapılar ve yolcular
      const dis=!!d.dis;aktif=dis?disCam:cam;tren.g.visible=dis;kafa.visible=true;kab.visible=!dis;vagon.visible=!d.son;kalabalik.visible=!!d.son;
      if(yagmur.parent!==(dis?disCam:kafa))(dis?disCam:kafa).add(yagmur);
      if(dis){for(const r of tren.araclar){const a=b.nokta(d.s+1.5-r.o,{}),c=b.nokta(d.s+1.5-r.o-r.l,{});r.g.position.copy(a.p);r.g.rotation.y=Math.atan2(c.p.x-a.p.x,c.p.z-a.p.z)}
        const ay=b.kol<0?-1:1,ka=(d.kapi||0);for(const k of tren.kanat){const e=k.y===ay?ka*ka*(3-2*ka):0;k.q.position.z=k.d*.62*e;k.q.position.x=k.y*.05*Math.min(1,e*4)}
        const yer=(x,y,z)=>{const q=b.peron(b.kol,x,z);return V(q.x,y,q.z-b.A).applyMatrix4(b.g.matrixWorld)},u0=Math.min(1,(d.disT||0)/11),u=u0*u0*(3-2*u0);
        disCam.position.copy(d.son?yer(5.9-u*.7,4.1,-93.5):yer(4.9-u*.35,3.05-u*.4,-90.5+u*5.6));disCam.lookAt(d.son?yer(2.9,1.7,-70):yer(2.1,1.95,-67));
        pIsik[0].position.copy(yer(4,4.1,-82));pIsik[1].position.copy(yer(3.6,4.2,-56));
        if(d.son&&kal){const n=Math.min(kalN,d.son.sayi);for(let i=0;i<kal.yer.length;i++)if(i<n){const [x,z]=kal.yer[i],q=b.peron(b.kol,x,z);kal.koy(i,q.x,1,q.z,q.a+(4.4-x)*.12*ay+Math.sin(i*7)*.3,0,0,i%3==0?1:0,zaman)}kal.bitir()}}
      pIsik.forEach(l=>l.intensity=dis?simdi.lamba*26:0);tren.mYan.emissiveIntensity=.06+simdi.lamba*.9;tren.mIc.emissiveIntensity=.35+simdi.lamba*.5;far.visible=true;
      const kx=Math.round(q.p.x/ZT)*ZT,kz=Math.round(q.p.z/ZT)*ZT;yer.position.set(kx,-.02,kz);gok.position.set(q.p.x,0,q.p.z);daglar.position.set(q.p.x,0,q.p.z);
      const ex=q.p.x-Math.sin(q.a)*58,ez=q.p.z-Math.cos(q.a)*58;const gi=simdi.gunes;gun.target.position.set(Math.round(ex),0,Math.round(ez));gun.position.copy(gun.target.position).addScaledVector(po3.copy(gi).setY(Math.max(gi.y,.2)).normalize(),200);
      hazir=true;rd.render(sc,aktif)}
  };
}
