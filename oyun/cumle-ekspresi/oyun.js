// Oyun kuralları ve ekran.
import {HATLAR} from './cumleler.js';
import {sahneKur,KOL,DURAK,YOLCU} from './sahne.js';
import {sesKur} from './ses.js';
import {HAT,VARIS,haritaCiz,seritCiz,ek} from './harita.js';

const $=i=>document.getElementById(i),EN_AZ=4,KILIT=60;
const kacis=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const karis=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const depo={al(k,v){try{return JSON.parse(localStorage.getItem('ce-'+k))??v}catch{return v}},koy(k,v){try{localStorage.setItem('ce-'+k,JSON.stringify(v))}catch{}}};
const ses=sesKur();
let W,ayar=Object.assign({hat:'anlam',zor:1,hava:'degisen',grafik:'oto',sessiz:false,yon:'bati',bas:0},depo.al('ayar',{}));
let O=null,durak=false,son=0,menude=true,demo={s:0,v:15};

/* ---------- sefer ---------- */
const uzunluk=()=>HAT[ayar.yon].length-ayar.bas;
function sirala(hat,zor,n){ // türler dengeli dağılır, art arda en çok iki aynı tür
  const H=HATLAR[hat],g=H.turler.map(t=>karis(H.cumleler.filter(c=>c.t==t.k)).sort((a,b)=>Math.abs(a.z-zor)-Math.abs(b.z-zor))),pay=karis([0,1,2]);
  let l;do{l=karis(g.flatMap((a,i)=>a.slice(0,Math.floor(n/3)+(pay[i]<n%3?1:0))))}while(l.some((c,i)=>i>1&&c.t==l[i-1].t&&c.t==l[i-2].t));
  return l}
function sure(c,seri){const n=(c.c+' '+(c.d||'')).split(/\s+/).length+(c.d?1:0);
  return n*.46+[0,5.6,4.3,3.3][ayar.zor]-Math.min(1,seri*.12)}
function turDizi(){const t=HATLAR[ayar.hat].turler;return ayar.zor==3?karis(t):t}
function havaSec(i){return ayar.hava!='degisen'?ayar.hava:['gunduz','yagmur','batim','gece'][Math.min(3,Math.floor(i/Math.max(1,O?O.n/4:1)))]}
// duraktan kalkıp hızlanmaya ya da açıklamayı okumaya yetecek ek yol bırakılır
const boy=(v,T,ek=0)=>Math.min(12,Math.ceil((v*T+KILIT+25+ek)/W.DOSE))*W.DOSE;

let bekleyen=false;
function basla(liste){
  ses.ac();if(!W){bekleyen=true;$('basla').textContent='Tren hazırlanıyor';return}
  ses.sessiz(ayar.sessiz);menude=false;
  O={liste:liste||sirala(ayar.hat,ayar.zor,uzunluk()),i:0,yolcu:0,seri:0,enSeri:0,cevap:[],hedefV:23,v:12,s:0,top:0,ivme:0,evre:'yol',secim:null};
  O.n=O.liste.length;O.ad=HAT[ayar.yon].slice(-O.n).map(d=>d.ad);
  W.hava(havaSec(0),0);sifirla();
  document.body.className='oyunda';goster(null);perde(false);ses.korna(1.1)}
function sifirla(){W.kaydir(false); // yeni düz hat başlangıcı
  const b=W.havuz[0],T=turDizi();W.havuz[1].g.visible=false;W.havuz[1].sonraki=null;
  b.kur({x:0,y:0,z:0,clone(){return this}},0,boy(O.hedefV,sure(O.liste[O.i],O.seri))+W.DOSE,T,O.ad[O.i]);
  O.bolum=b;O.v=O.hedefV*.85;
  // ilk cümle yaklaşık iki saniye sonra gelsin
  O.s=Math.max(8,b.A-KILIT-O.hedefV*(sure(O.liste[O.i],O.seri)+1.8));hazirla()}
function hazirla(){O.evre='yol';O.secim=null;O.kilitli=false;O.alarm=false;O.fren=0;O.dis=false;O.kapi=0;O.tur=O.bolum.turler;
  W.vagonYaz(O.i+1,O.n);W.hava.ad!=havaSec(O.i)&&W.hava(havaSec(O.i),7);panel(null);ust()}

/* ---------- gösterge paneli ---------- */
function panel(c){
  const p=$('panel');p.dataset.durum=c?'soru':'bos';
  $('soru').textContent=c?HATLAR[ayar.hat].soru:`Sıradaki istasyon: ${O.ad[O.i]}`;
  p.dataset.kip='';
  if(!c){$('cumle').textContent='Yol açık. Hazır ol.';$('raylar').querySelectorAll('button').forEach(b=>{b.disabled=true;b.setAttribute('aria-pressed','false')})}
  else{if(c.d)$('cumle').innerHTML=`${kacis(c.c)} <span class="bos" id="bosluk">bağlantı yok</span> ${kacis(c.d)}`;else $('cumle').textContent=c.c}
  $('raylar').querySelectorAll('button').forEach((b,i)=>{b.disabled=!c;b.querySelector('span').textContent=O.tur[i].ad;b.style.setProperty('--r',O.tur[i].renk)});
  $('gaz').hidden=true;$('sure').style.transform=`scaleX(${c?1:0})`}
function ust(){$('sayac').textContent=`${Math.min(O.i+1,O.n)} / ${O.n}`;$('yolcu').textContent=O.yolcu;$('seri').textContent=O.seri;$('durakAd').textContent=O.evre=='son'?VARIS.ad:O.ad[Math.min(O.i,O.n-1)];serit()}
function serit(){if(O)seritCiz($('serit'),O.ad,O.cevap,ayar.yon,O.evre=='son'||O.evre=='bitti'?O.n:O.i+(['yanas','binis','kapan','kalk','gec'].includes(O.evre)?0:-.5))}
function sec(k){if(!O||durak||O.evre!='soru'||O.kilitli)return;
  if(O.secim===k)return;
  O.secim=k;ses.kol();O.bolum.sinyal(k);
  $('raylar').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i-1===k)));
  const b=$('bosluk');if(b){b.textContent=O.tur[k+1].ad;b.classList.add('dolu')}}
function gazla(){if(O&&O.evre=='binis')O.acele=true} // yalnızca binişi hızlandırır

// durak bilgisi: kabin ekranı açıklama gösterir
function durakPanel(dogru){const c=O.liste[O.i],T=HATLAR[ayar.hat],t=O.tur.find(x=>x.k==c.t),s=O.secim===null?null:O.tur[O.secim+1],p=$('panel');p.dataset.kip=dogru?'dogru':'yanlis';
  $('soru').textContent=dogru?`${O.ad[O.i]} istasyonu, doğru ray: ${t.ad}`:`${s?`${s.ad} yanlış ray`:'Makas çevrilmedi'}, doğrusu ${t.ad}. Tren ${O.ad[O.i]} istasyonunda durmadı, ${YOLCU} yolcu kaldı.`;
  $('cumle').innerHTML=`<em>${c.d?`${kacis(c.c)} <b>${t.ad}</b> ${kacis(c.d)}`:kacis(c.c)}</em> ${kacis(c.a)}${!dogru&&s?' '+kacis(T.ayrim[c.t+s.k]):''}`;
  $('gaz').hidden=true}

/* ---------- akış ---------- */
function kilitle(){ // makas noktası: seçim kesinleşir
  const c=O.liste[O.i],b=O.bolum,k=O.secim;O.kilitli=true;O.evre='makas';b.kol=k??0;
  O.dogru=k!==null&&O.tur[k+1].k===c.t;O.yeniV=O.dogru?Math.min(32,O.hedefV+1.5):Math.max(20,O.hedefV-4);O.sonuncu=O.i==O.n-1;
  $('raylar').querySelectorAll('button').forEach(x=>x.disabled=true);$('gaz').hidden=true;$('sure').style.transform='scaleX(0)';$('soru').textContent=k===null?'Makas kolu çevrilmedi':'Makas kilitlendi';
  if(k!==null)ses.kilit();
  if(O.dogru){O.seri++;O.enSeri=Math.max(O.enSeri,O.seri)}else O.seri=0;
  if(!O.sonuncu){const y=W.havuz[b===W.havuz[0]?1:0],n=b.nokta(b.A+KOL,{});y.kur(n.p,n.a,boy(O.yeniV,sure(O.liste[O.i+1],O.seri),Math.max(120,O.yeniV*O.yeniV/5-30)),turDizi(),O.ad[O.i+1]);b.sonraki=y;b.kolKapat(b.kol);b.temizle(y)}}
function acikla(){ // vagon kola girdi: sonuç belli olur
  const c=O.liste[O.i];O.cevap.push({c,secilen:O.secim===null?null:O.tur[O.secim+1].k,dogru:O.dogru});O.saat=0;durakPanel(O.dogru);ust();
  if(O.dogru){O.evre='yanas';O.dur=O.bolum.A+DURAK;O.frenA=Math.max(1.9,O.v*O.v/(2*(O.dur-O.s-6)));ses.dogru();O.bolum.sinyal(O.secim,'dogru')}
  else{O.evre='gec';O.alarm=true;O.hedefV=O.yeniV;ses.kacti();ses.uyari();O.bolum.sinyal(O.secim,'yanlis');document.body.classList.add('alarm');
    // aynı türden yeni bir cümle birkaç vagon sonra geri gelsin
    const H=HATLAR[ayar.hat],var_=new Set(O.liste),ad=karis(H.cumleler.filter(x=>x.t==c.t&&!var_.has(x))).sort((a,b)=>Math.abs(a.z-ayar.zor)-Math.abs(b.z-ayar.zor))[0];
    const yer=O.i+3;if(ad&&yer<O.n)O.liste[yer]=ad}}
function durdu(){O.evre='binis';O.v=0;ses.durdu();O.saat=0;O.binen=0;O.acele=false;ses.kapi(true);$('gaz').textContent='Hemen kalk';$('gaz').hidden=false}
function binis(dt){ // kapılar açılır, yolcular biner, kapılar kapanır
  O.saat+=dt*(O.acele?4:1);const b=O.bolum;
  if(O.evre=='binis'){O.kapi=Math.min(1,O.saat/.9);const n=W.havuz.includes(b)?b.yolcuCiz(b.kol,Math.max(0,O.saat-.8),0,O.saat):0;
    while(O.binen<n){O.binen++;O.yolcu++;ses.bin();ust();$('yolcu').parentNode.animate?.([{background:'#17c964',color:'#06230f'},{}],350)}
    if(n==YOLCU){O.evre='kapan';O.saat=0;$('gaz').hidden=true;ses.kapi(false)}}
  else{O.kapi=Math.max(0,1-O.saat/.8);if(O.saat>1.1){O.kapi=0;if(O.sonuncu)sonDurak();else{O.evre='kalk';O.saat=0;O.hedefV=O.yeniV;ses.duduk();ses.korna(.5)}}}}
function sonDurak(){O.evre='gecis';O.alarm=false;document.body.classList.remove('alarm');perde(true);
  setTimeout(()=>{const T=[0,1,2].map(()=>({k:'',ad:'Son durak',renk:'#a5161b'})),b=W.havuz[0];W.havuz[1].g.visible=false;W.havuz[1].sonraki=null;
    b.kur({x:0,y:0,z:0,clone(){return this}},0,240,T,VARIS.ad);O.bolum=b;O.s=b.A+DURAK;O.v=0;b.kol=0;b.sinyal(0);O.dis=true;O.kapi=1;O.saat=0;O.son={sayi:0};W.sonDurak(b,O.yolcu);
    O.evre='son';const p=$('panel');p.dataset.kip='dogru';p.dataset.durum='bos';$('gaz').hidden=true;$('sure').style.transform='scaleX(0)';
    ust();$('soru').textContent=`Son durak ${VARIS.ad} Garı`;$('cumle').innerHTML='<b id="inen">0</b> yolcu trenden iniyor';ses.kapi(true);perde(false)},520)}
const perde=b=>$('perde').classList.toggle('acik',b);

/* ---------- rapor ---------- */
function rapor(){O.evre='bitti';document.body.className='raporda';W.kaydir(true);
  const H=HATLAR[ayar.hat],d=O.cevap.filter(x=>x.dogru).length,n=O.cevap.length,y=O.cevap.filter(x=>!x.dogru);
  const an=ayar.hat+ayar.zor+'-'+n,en=depo.al('yolcu',{}),eski=en[an],rek=!O.calisma&&O.yolcu>(en[an]||0);if(rek){en[an]=O.yolcu;depo.koy('yolcu',en)}
  $('rBaslik').textContent=O.yolcu?`${VARIS.ad}'a ${O.yolcu} yolcu getirdin`:'Bu seferde yolcu binmedi';
  $('rAlt').textContent=d==n?`${ek(O.ad[0])} başlayıp ${n} istasyonun hepsinde durdun, peronda kimse kalmadı.`:`${ek(O.ad[0])} başlayan ${n} istasyonda toplam ${n*YOLCU} yolcu bekliyordu, ${(n-d)*YOLCU} yolcu peronda kaldı.`+(eski&&rek?' Yine de bu hattaki en iyi seferin.':'');
  const kisi='<svg viewBox="0 0 10 22"><circle cx="5" cy="3.2" r="2.7"/><path d="M1 8.2Q1 6.8 2.6 6.8H7.4Q9 6.8 9 8.2V14H7.6V22H5.5V15.5H4.5V22H2.4V14H1Z"/></svg>';
  $('rDurak').innerHTML=O.cevap.map((x,i)=>`<div class="${x.dogru?'bindi':'kaldi'}"><span>${kacis(O.ad[i])}</span><i>${kisi.repeat(YOLCU)}</i><b>${x.dogru?YOLCU+' bindi':'geçildi'}</b></div>`).join('');
  $('rSayi').innerHTML=[[`${d}/${n}`,'doğru makas'],[O.enSeri,'en uzun seri'],[Math.round(O.top*3.6),'km/sa en yüksek hız']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('');
  $('rTur').innerHTML=H.turler.map(t=>{const a=O.cevap.filter(x=>x.c.t==t.k),k=a.filter(x=>x.dogru).length;return a.length?`<div class="cubuk"><span>${t.ad}</span><i><u style="width:${k/a.length*100}%;background:${t.renk}"></u></i><b>${k}/${a.length}</b></div>`:''}).join('');
  const say={};y.forEach(x=>{if(x.secilen){const k=x.c.t+x.secilen;say[k]=(say[k]||0)+1}});const [k,v]=Object.entries(say).sort((a,b)=>b[1]-a[1])[0]||[];
  const ad=z=>H.turler.find(t=>t.k==z).ad;
  $('rYorum').textContent=!y.length?(ayar.zor<3?'Bütün cümleleri doğru raya soktun. Bir üst zorluğu dene.':'En zor seferi hatasız bitirdin.'):k?`${v>1?'En çok karıştırdığın':'Karıştırdığın'}: ${ad(k[0])} cümlesini ${ad(k[1])} sanmak${v>1?` (${v} kez)`:''}. ${H.ayrim[k]}`:'Hataların makası zamanında çevirmemekten geldi. Türü bulunca beklemeden kolu çevir.';
  $('rYanlis').innerHTML=y.map(x=>`<li><p>${kacis(x.c.c)} ${x.c.d?`<b>${ad(x.c.t)}</b> ${kacis(x.c.d)}`:''}</p><span><b>${ad(x.c.t)}</b>${x.secilen?`, sen ${ad(x.secilen)} dedin`:', makas çevrilmedi'}. ${kacis(x.c.a)}</span></li>`).join('');
  $('rYB').hidden=$('rCalis').hidden=!y.length;goster('rapor');$('rapor').scrollTop=0}
function calis(){const H=HATLAR[ayar.hat],y=O.cevap.filter(x=>!x.dogru).map(x=>x.c),t=[...new Set(y.map(c=>c.t))];
  const ek=karis(H.cumleler.filter(c=>t.includes(c.t)&&!y.includes(c)&&c.z<=ayar.zor)).slice(0,Math.max(0,6-y.length));basla(karis([...y,...ek]));O.calisma=true}

/* ---------- ekranlar ---------- */
function goster(id){for(const e of document.querySelectorAll('.ekran'))e.hidden=e.id!==id}
function menu(){O=null;menude=true;ses.durdur(true);document.body.className='menude';goster('menu');menuCiz();if(W)demoKur()}
function demoKur(){const b=W.havuz[0];W.havuz[1].g.visible=false;b.kur({x:0,y:0,z:0,clone(){return this}},0,480,HATLAR[ayar.hat].turler);demo.s=150;demo.v=9;W.hava(havaSec(ayar.hava=='degisen'?0:0),0);W.vagonYaz(1,uzunluk())}
function menuCiz(){for(const f of['hat','zor','hava','grafik'])for(const r of document.querySelectorAll(`[name=${f}]`))r.checked=r.value==String(ayar[f]);
  const e=depo.al('yolcu',{})[ayar.hat+ayar.zor+'-'+uzunluk()];$('rekor').textContent=e?`Bu seferdeki rekorun ${e} yolcu.`:`Her istasyonda ${YOLCU} yolcu bekliyor.`;
  haritaCiz($('harita'),ayar.yon,ayar.bas,EN_AZ);
  for(const b of document.querySelectorAll('.sesD')){b.textContent=ayar.sessiz?'Sesi aç':'Sesi kapat'}}
function duraklat(b){if(!O||['bitti','gecis','son'].includes(O.evre)||durak===b)return;durak=b;ses.durdur(b);goster(b?'mola':null);if(b)$('mDevam').focus()}

/* ---------- döngü ---------- */
let yavas=0,olc=0;
function adim(dt){
  if(menude){demo.s+=demo.v*dt;if(demo.s>395){demo.s=150;}W.ciz({bolum:W.havuz[0],s:demo.s,v:demo.v,ivme:0,kol:null},dt);return}
  const b=O.bolum,kilitS=b.A-KILIT;let a=0;
  if(O.evre=='yanas'){ // hızlanma yok: tek ve düzgün bir frenle perona yanaş
    const kal=Math.max(0,O.dur-O.s),v=Math.min(O.v,Math.sqrt(2*O.frenA*kal)+.12);a=Math.max(-6,Math.min(0,(v-O.v)*6));O.v=Math.max(0,O.v+a*dt);O.fren=a<-1?1:0;
    if(kal<16&&!O.dis){O.dis=true;O.saat=0}if(O.dis)O.saat+=dt;
    if(kal<.12){O.disT=O.saat;durdu()}}
  else if(O.evre=='binis'||O.evre=='kapan')binis(dt);
  else if(O.evre=='son'){O.saat+=dt;const n=Math.round(O.yolcu*Math.min(1,Math.max(0,O.saat-.6)/2.6));if(n!=O.son.sayi){O.son.sayi=n;const e=$('inen');if(e)e.textContent=n;if(Math.random()<.4)ses.bin()}if(O.saat>4.6)rapor()}
  else if(!['gecis','bitti'].includes(O.evre)){a=Math.max(-1.5,Math.min(2.6,(O.hedefV-O.v)*.8));a=O.ivme+Math.max(-2.5*dt,Math.min(2.5*dt,a-O.ivme)); // ivme de yavaşça değişir
    O.v=Math.max(0,O.v+a*dt)}
  if(O.evre=='kalk'&&O.dis){O.saat+=dt;if(O.saat>1.5){O.dis=false;O.disT=0}}
  if(O.evre=='gec'){O.saat+=dt;O.bolum.yolcuCiz(O.bolum.kol,0,1,O.saat);if(O.saat>2.6&&O.alarm){O.alarm=false;document.body.classList.remove('alarm')}}
  if(O.dis)O.disT=(O.disT||0)+dt;else O.disT=0;
  O.ivme=a;O.s+=O.v*dt;O.top=Math.max(O.top,O.v);
  if(O.evre=='yol'){const T=sure(O.liste[O.i],O.seri);if((kilitS-O.s)<=O.v*T||O.s>b.A-KILIT-40){if(O.v>O.hedefV*.8||kilitS-O.s<O.hedefV*T){O.evre='soru';O.basS=O.s;panel(O.liste[O.i]);ses.gelen()}}}
  if(O.evre=='soru'){O.kalan=Math.max(0,(kilitS-O.s)/(kilitS-O.basS));$('sure').style.transform=`scaleX(${O.kalan})`;$('panel').classList.toggle('az',O.kalan<.3&&O.secim===null);if(O.s>=kilitS)kilitle()}
  if(O.evre=='makas'&&O.s>=b.A-22)acikla();
  if(O.s>=b.A&&O.makasB!==b){O.makasB=b;if(O.evre=='yanas'||O.evre=='gec')ses.makas(O.v)}
  if(O.evre=='gec'&&O.sonuncu&&O.s>=b.A+KOL-10)sonDurak();
  if((O.evre=='kalk'||O.evre=='gec')&&b.sonraki&&O.s>=b.A+KOL){O.s-=b.A+KOL;O.bolum=b.sonraki;O.i++;hazirla()}
  $('hiz').textContent=Math.round(O.v*3.6);
  W.ciz({bolum:O.bolum,s:O.s,v:O.v,ivme:O.ivme,kol:O.evre=='yol'?null:O.secim,alarm:O.alarm,dis:O.dis,kapi:O.kapi,disT:O.disT,son:O.son},dt);
  ses.kare(O.v,dt,{fren:O.evre=='yanas'&&O.fren>0&&O.v>1,ivme:O.ivme,dis:O.dis,yagmur:W.hava.ad=='yagmur'?1:0})}
function dongu(t){requestAnimationFrame(dongu);const ham=(t-son)/1000;son=t;if(durak||document.hidden)return;
  const dt=Math.min(.05,Math.max(0,ham));adim(dt);
  // yavaş cihazda grafiği kademeli düşür
  if(ayar.grafik=='oto'&&ham<.5){olc++;if(ham>.03)yavas++;if(olc>=90){if(yavas>50&&dongu.k<2){dongu.k++;W.kaliteAyar(dongu.k==1?.8:.5,dongu.k==1)}olc=yavas=0}}}
dongu.k=0;
function grafik(){dongu.k=0;W.kaliteAyar(ayar.grafik=='dusuk'?.5:1,ayar.grafik!='dusuk')}

/* ---------- olaylar ---------- */
$('raylar').addEventListener('click',e=>{const b=e.target.closest('button');if(b)sec(+b.dataset.k)});
$('gaz').onclick=gazla;$('mDevam').onclick=()=>duraklat(false);$('dur').onclick=()=>duraklat(true);
$('basla').onclick=()=>basla();$('rTekrar').onclick=()=>basla();$('rCalis').onclick=calis;$('rMenu').onclick=menu;$('mMenu').onclick=()=>{durak=false;menu()};
document.querySelectorAll('.sesD').forEach(b=>b.onclick=()=>{ayar.sessiz=!ayar.sessiz;ses.sessiz(ayar.sessiz);depo.koy('ayar',ayar);menuCiz()});
// haritadan başlangıç seçimi: 'bati:0' gibi
function basSec(v){const [y,b]=v.split(':');ayar.yon=y;ayar.bas=Math.min(+b,HAT[y].length-EN_AZ);depo.koy('ayar',ayar);menuCiz()}
$('harita').addEventListener('click',e=>{const b=e.target.closest('[data-sec]');if(b)basSec(b.dataset.sec)});
// geniş ekranda harita sahnenin altında, telefonda menünün içinde durur
const genis=matchMedia('(min-width:900px)'),haritaYeri=$('harita').nextElementSibling,tasi=()=>genis.matches?document.body.append($('harita')):haritaYeri.before($('harita'));
genis.addEventListener('change',tasi);tasi();
document.addEventListener('change',e=>{if(!e.target.closest('#menu,#harita'))return;const n=e.target.name;if(n=='baslangic'){basSec(e.target.value);return}ayar[n]=n=='zor'||n=='bas'?+e.target.value:e.target.value;depo.koy('ayar',ayar);menuCiz();if(!W)return;if(n=='grafik')grafik();else if(n=='hava')W.hava(havaSec(0),1.5);else if(n=='hat')demoKur()});
addEventListener('keydown',e=>{if(!O)return;const k={ArrowLeft:-1,ArrowUp:0,ArrowDown:0,ArrowRight:1,1:-1,2:0,3:1}[e.key];
  if(k!==undefined&&O.evre=='soru'&&!durak){e.preventDefault();if(!e.repeat)sec(k)}
  else if((e.key==' '||e.key=='Enter')&&O.evre=='binis'&&!durak){e.preventDefault();gazla()}
  else if(e.key=='Escape'||e.key.toLowerCase()=='p')duraklat(!durak)});
// sahnede kaydırma ya da dokunma kolu çevirir
{let x0=null,y0,tasi=false;const c=$('sahne');
 c.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;tasi=false;c.setPointerCapture(e.pointerId)});
 c.addEventListener('pointermove',e=>{if(x0===null||tasi)return;const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.abs(dx)>42||dy<-42){tasi=true;const k=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):0;if(O&&O.secim!==k)sec(k)}});
 c.addEventListener('pointerup',e=>{if(x0!==null&&!tasi){const u=e.clientX/innerWidth,k=u<.36?-1:u>.64?1:0;if(O&&O.secim!==k)sec(k)}x0=null})}
document.addEventListener('visibilitychange',()=>{if(document.hidden)duraklat(true)});

/* ---------- açılış: menü hemen gelir, 3B dünya arkada hazırlanır ---------- */
menu();
(async()=>{try{
  try{await Promise.race([document.fonts.load('700 40px Overpass','Çşğ'),new Promise(r=>setTimeout(r,700))])}catch{}
  let n=0;const D=await sahneKur($('sahne'),m=>{$('yukMetin').textContent=m;$('yukCubuk').style.transform=`scaleX(${++n/9})`});
  $('yukMetin').textContent='Son kontroller yapılıyor';await D.hazirla();
  W=D;grafik();demoKur();adim(.001);$('yukle').classList.add('bitti');setTimeout(()=>$('yukle').hidden=true,600);
  $('basla').textContent='Sefere çık';if(bekleyen)basla();
  requestAnimationFrame(t=>{son=t;dongu(t)});
  globalThis.__oyun={get O(){return O},W,ayar,basla,sec,gazla,adim,ses,set durak(v){durak=v}}
}catch(h){console.error(h);$('basla').disabled=true;$('basla').textContent='3B görüntü açılamadı';$('rekor').textContent='Tarayıcını güncelle ya da başka bir cihazda dene.'}})();
