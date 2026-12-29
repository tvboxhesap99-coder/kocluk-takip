// Yolcular ve yolcu treninin dış görünümü.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const birles=a=>mergeGeometries(a.map(g=>g.index?g.toNonIndexed():g));
const kutu=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
const rnd=(a,b)=>a+Math.random()*(b-a),sec=a=>a[Math.random()*a.length|0];

/* ---------- insan: ileri = -z, ayak y=0, boy yaklaşık 1.72 ---------- */
const uzuv=(r1,r2,l)=>birles([new T.CylinderGeometry(r1,r2,l,9).translate(0,-l/2,0),new T.SphereGeometry(r1,9,6),new T.SphereGeometry(r2,9,6).translate(0,-l,0)]);
const gGovde=(()=>{const g=new T.LatheGeometry([[0,-.03],[.15,-.02],[.168,.06],[.15,.2],[.165,.34],[.187,.45],[.16,.535],[.07,.575],[.05,.6]].map(p=>new T.Vector2(...p)),14);g.scale(1.12,1,.7);return g})();
const gKafa=birles([new T.SphereGeometry(.1,14,11).scale(.88,1.2,1),new T.CylinderGeometry(.047,.052,.12,9).translate(0,-.13,.01),new T.SphereGeometry(.017,6,5).scale(.8,1.2,1.2).translate(0,-.012,-.102)]);
const gYuz=birles([...[-1,1].flatMap(x=>[new T.SphereGeometry(.0115,7,5).scale(1,1,.5).translate(x*.034,.012,-.0945),kutu(.032,.006,.008,x*.035,.036,-.0935)]),kutu(.036,.006,.006,0,-.056,-.0885)]);
const gSac=birles([new T.SphereGeometry(.11,14,9,0,6.284,0,1.5).scale(.94,1.18,1.02).rotateX(.42).translate(0,.014,.012),new T.SphereGeometry(.1,10,8).scale(.9,1.1,.55).translate(0,-.02,.058)]);
const gKol=uzuv(.05,.038,.52),gEl=new T.SphereGeometry(.043,8,6).scale(.7,1.35,.9).translate(0,-.58,0);
const gUyluk=uzuv(.08,.06,.43),gBaldir=uzuv(.06,.043,.4),gPabuc=kutu(.09,.07,.25,0,-.435,-.05);
const gCanta=birles([kutu(.27,.36,.13,0,.3,.17),kutu(.21,.16,.05,0,.23,.25),kutu(.035,.34,.02,-.1,.38,-.118),kutu(.035,.34,.02,.1,.38,-.118)]);
const ust=[0x2f4a73,0x8c2f2b,0x3e5b43,0x2a2c30,0xc7b48f,0x6b4a35,0xb9bcc0,0x54688a,0xd0a13a,0x7a3e58,0x3b7480,0xe4e0d6],alt=[0x1f2733,0x2b3a55,0x3a3632,0x5d5344,0x18191c,0x6c6a66],ten=[0xe3b592,0xd9a27c,0xc98d66,0xb87c57,0xeec3a4],sac=[0x17120f,0x2b1c13,0x4a3020,0x6e4a2a,0x8f8b86,0x1d1a1a],can=[0x9c2a2a,0x22406b,0x33363a,0x4f6b3a,0xb06c1c];
const M=()=>new T.Matrix4(),B=M(),L=M(),D=M(),R=M(),SIFIR=M().makeScale(0,0,0),C=new T.Color();
export class Insanlar{
  constructor(n,ust_){this.n=n;const m=(r=.85)=>new T.MeshStandardMaterial({roughness:r});
    const mk=(g,k,p,gol=true,r)=>{const q=new T.InstancedMesh(g,m(r),n*k);q.frustumCulled=false;q.castShadow=gol;q.receiveShadow=true;for(let i=0;i<n*k;i++)q.setMatrixAt(i,SIFIR);ust_.add(q);return q};
    this.p={govde:mk(gGovde,1),kafa:mk(gKafa,1,0,true,.6),sac:mk(gSac,1,0,false,.7),yuz:mk(gYuz,1,0,false,.4),kol:mk(gKol,2),el:mk(gEl,2,0,false,.6),uyluk:mk(gUyluk,2),baldir:mk(gBaldir,2),pabuc:mk(gPabuc,2,0,false,.5),canta:mk(gCanta,1)};
    this.k=[];for(let i=0;i<n;i++){const y=C.setHex(sec(ust)).clone(),a=C.setHex(sec(alt)).clone(),t=C.setHex(sec(ten)).clone(),c=(q,r)=>q.setColorAt(i,r),iki=(q,r)=>{q.setColorAt(i*2,r);q.setColorAt(i*2+1,r)};
      c(this.p.govde,y);iki(this.p.kol,y);c(this.p.kafa,t);c(this.p.yuz,C.setHex(0x24130d));iki(this.p.el,t);c(this.p.sac,C.setHex(sec(sac)));iki(this.p.uyluk,a);iki(this.p.baldir,a);iki(this.p.pabuc,C.setHex(sec([0x141414,0x3a2415,0xd8d8d4])));c(this.p.canta,C.setHex(sec(can)));
      const cocuk=Math.random()<.22;this.k.push({b:cocuk?rnd(.74,.86):rnd(.93,1.07),e:rnd(.92,1.13),canta:Math.random()<(cocuk?.85:.38),f:rnd(0,6.28),uz:Math.random()<.42?rnd(1.35,1.75):1})}}
  gizle(i){for(const [a,q] of Object.entries(this.p)){const k=q.count/this.n;for(let j=0;j<k;j++)q.setMatrixAt(i*k+j,SIFIR)}}
  // adım: yürüyüş evresi, gen: yürüyüş genliği 0..1, salla: el sallama 0..1
  koy(i,x,y,z,aci,adim=0,gen=0,salla=0,t=0){const o=this.k[i],p=this.p,S=Math.sin(adim)*.52*gen,zip=Math.abs(Math.cos(adim))*.025*gen,ne=Math.sin(t*1.3+o.f)*.02*(1-gen);
    B.makeRotationY(aci).setPosition(x,y+zip-.02*gen,z);B.scale(new T.Vector3(o.b*o.e,o.b,o.b*o.e));
    const kur=(q,j,X,Y,Z,rx,rz=0,ana=B)=>{L.makeRotationX(rx);if(rz)L.multiply(R.makeRotationZ(rz));L.setPosition(X,Y,Z);D.multiplyMatrices(ana,L);q.setMatrixAt(j,D);return D};
    kur(p.govde,i,0,.9,0,-.05*gen,ne);kur(p.canta,i,0,.9,0,-.05*gen);if(!o.canta)p.canta.setMatrixAt(i,SIFIR);
    p.yuz.setMatrixAt(i,kur(p.kafa,i,0,1.6,-.02*gen,0,ne*1.5));L.makeScale(1,o.uz,1).setPosition(0,1.6-(o.uz-1)*.06,-.02*gen);D.multiplyMatrices(B,L);p.sac.setMatrixAt(i,D);
    for(const s of[0,1]){const y_=s?1:-1,f=S*y_,j=i*2+s,uy=kur(p.uyluk,j,y_*.085,.9,0,f+.08*gen).clone(),diz=-(gen*(.18+.55*Math.max(0,Math.sin(adim*1+(s?0:Math.PI)-1.9))));
      const b=kur(p.baldir,j,0,-.43,0,diz,0,uy);p.pabuc.setMatrixAt(j,b);
      const w=s?salla:0,ka=kur(p.kol,j,y_*.2,1.39,0,-f*.85*(1-w)+w*2.75+.04,y_*.09+w*(.15+Math.sin(t*9+o.f)*.32));p.el.setMatrixAt(j,ka)}}
  bitir(){for(const q of Object.values(this.p))q.instanceMatrix.needsUpdate=true}
}

/* ---------- tren: ileri = -z, burun z=0 ---------- */
export const KAPILAR=[22.5,35.5,43.5,56.5];   // burundan kapılara uzaklık
export function trenKur(doku,tuval){
  const g=new T.Group(),s=(r,m=.3,ro=.38)=>new T.MeshStandardMaterial({color:r,metalness:m,roughness:ro});
  const beyaz=s(0xe9e9e4),kirmizi=s(0xa5161b),koyu=s(0x23272a,.5,.6),cam=s(0x0d1418,.6,.08),gri=s(0x8d9496,.6,.45);
  const ekle=(geo,m,u)=>{const q=new T.Mesh(geo,m);q.castShadow=q.receiveShadow=true;u.add(q);return q};
  const kesit=(boy,y0,y1)=>{const c=new T.Shape();c.moveTo(-1.42,y0);c.lineTo(1.42,y0);c.lineTo(1.45,y1);c.quadraticCurveTo(1.42,y1+.42,.75,y1+.58);c.lineTo(-.75,y1+.58);c.quadraticCurveTo(-1.42,y1+.42,-1.45,y1);c.closePath();return new T.ExtrudeGeometry(c,{depth:boy,bevelEnabled:false,curveSegments:8})};
  const boji=z=>{const a=[kutu(2.1,.3,3.1,0,.95,z)];for(const d of[-1.1,1.1])for(const x of[-.75,.75])a.push(new T.CylinderGeometry(.44,.44,.13,22).rotateZ(Math.PI/2).translate(x,1.06,z+d));return a};
  // yan yüz: pencereler, şeritler
  const yan=gece=>doku(tuval(2048,256,(c,w,h)=>{c.fillStyle=gece?'#000':'#e9e9e4';c.fillRect(0,0,w,h);const m=w/20;
    if(!gece){c.fillStyle='#a5161b';c.fillRect(0,176,w,46);c.fillStyle='#1c3f7c';c.fillRect(0,226,w,12);c.fillStyle='#a5161b';c.fillRect(0,0,w,20)}
    for(let i=0;i<7;i++){const x=(4.75+i*1.55)*m,W=1.22*m;const G=c.createLinearGradient(0,52,0,150);if(gece){G.addColorStop(0,'#ffe0ad');G.addColorStop(1,'#b98a50')}else{G.addColorStop(0,'#3d535f');G.addColorStop(.5,'#16222a');G.addColorStop(1,'#25343c')}
      if(!gece){c.fillStyle='#4a4f51';c.beginPath();c.roundRect(x-5,47,W+10,108,14);c.fill()}c.fillStyle=G;c.beginPath();c.roundRect(x,52,W,98,10);c.fill();
      c.fillStyle=gece?'#6b4a26':'#39454b';c.fillRect(x+8,118,W*.3,32);c.fillRect(x+W*.6,118,W*.3,32)}
    if(!gece){c.fillStyle='#fff';c.font='700 34px Overpass, Arial';c.textBaseline='middle';c.fillText('CÜMLE EKSPRESİ',w*.4,201)}}),false);
  const mYan=new T.MeshStandardMaterial({map:yan(0),emissiveMap:yan(1),emissive:0xffffff,emissiveIntensity:.1,roughness:.35,metalness:.25});
  const tIc=doku(tuval(128,192,(c,w,h)=>{const G=c.createLinearGradient(0,0,0,h);G.addColorStop(0,'#fff3d8');G.addColorStop(.2,'#cbb58e');G.addColorStop(1,'#54483a');c.fillStyle=G;c.fillRect(0,0,w,h);c.fillStyle='#2b3f63';c.fillRect(0,92,30,80);c.fillRect(98,92,30,80);c.fillStyle='#7d6f58';c.fillRect(36,40,56,132);c.fillStyle='#d8b11e';c.fillRect(32,30,4,142);c.fillRect(92,30,4,142);c.fillStyle='#222';c.fillRect(0,176,w,16)}),false);
  const mIc=new T.MeshStandardMaterial({map:tIc,emissiveMap:tIc,emissive:0xffffff,emissiveIntensity:.35,roughness:.9});
  const araclar=[],kanat=[];
  // lokomotif
  {const a=new T.Group();g.add(a);araclar.push({g:a,o:0,l:18});
    const p=new T.Shape();[[.55,1.15],[.12,1.7],[.1,2.35],[.95,3.75],[1.5,4.02],[17.6,4.02],[18,3.6],[18,1.15]].forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();
    const h=new T.ExtrudeGeometry(p,{depth:2.9,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2}).rotateY(-Math.PI/2).translate(1.45,0,0);ekle(h,kirmizi,a);
    ekle(birles([kutu(3.02,.34,17,0,1.62,9.2),kutu(3.02,.1,17,0,2.02,9.2)]),beyaz,a);
    const on=new T.PlaneGeometry(2.45,1.28).rotateY(Math.PI).rotateX(.545).translate(0,3.07,.47);ekle(on,cam,a);ekle(birles([kutu(3.03,.8,1.1,0,2.95,2.4),kutu(3.02,.55,2,0,3,6),kutu(3.02,.55,2,0,3,9.4),kutu(3.02,.55,2,0,3,12.8)]),cam,a);
    ekle(birles([...boji(3.6),...boji(14.2),kutu(2.3,.5,5,0,.95,9),kutu(2.7,.35,.3,0,1.1,.35),kutu(2.2,.3,.2,0,.72,.5)]),koyu,a);
    ekle(birles([kutu(1.4,.12,2.2,0,4.16,4.5),kutu(.05,.05,1.7,-.5,4.75,4.4).rotateX(0),kutu(.05,.05,1.7,.5,4.75,4.4),kutu(1.7,.05,.3,0,5.72,4.2),kutu(.06,1.5,.06,0,4.95,4.2),kutu(1.6,.35,4,0,4.2,11)]),gri,a);
    const mF=new T.MeshBasicMaterial({color:0xfff6dc});for(const x of[-.95,.95])a.add(new T.Mesh(new T.CircleGeometry(.14,20).rotateY(Math.PI).translate(x,1.92,.04),mF))}
  for(let v=0;v<3;v++){const a=new T.Group(),o=19+21*v;g.add(a);araclar.push({g:a,o,l:20});
    ekle(kesit(20,1.05,3.55),beyaz,a);ekle(birles([...boji(3.2),...boji(16.8),kutu(2.2,.45,7,0,.9,10),kutu(1.8,2.3,1.1,0,2.4,-.5)]),koyu,a);ekle(birles([kutu(1.3,.22,3,0,4.2,5),kutu(1.3,.22,3,0,4.2,15)]),gri,a);
    for(const y of[-1,1]){const pl=new T.PlaneGeometry(20,2.35).rotateY(y*Math.PI/2).translate(y*1.462,2.3,10);ekle(pl,mYan,a);
      const ic=birles([3.5,16.5].map(z=>new T.PlaneGeometry(1.3,2.1).rotateY(y*Math.PI/2).translate(y*1.47,2.2,z)));ekle(ic,mIc,a);
      const e=birles([3.5,16.5].map(z=>kutu(.35,.05,1.4,y*1.6,1.1,z)));ekle(e,gri,a);
      for(const d of[-1,1]){const kp=birles([3.5,16.5].map(z=>kutu(.04,2.12,.66,y*1.5,2.2,z+d*.33))),c=birles([3.5,16.5].map(z=>kutu(.05,.95,.42,y*1.5,2.6,z+d*.33)));const q=new T.Group();ekle(kp,kirmizi,q);ekle(c,cam,q);a.add(q);kanat.push({q,y,d})}}}
  return{g,araclar,kanat,mYan,mIc}}
