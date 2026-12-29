// Güzergâh haritası ve oyun altındaki hat şeridi.
import {BATI,DOGU,VARIS_,KARA,NEHIR} from './guzergah.js';
export const HAT={bati:BATI,dogu:DOGU},VARIS=VARIS_;
// ayrılma eki: Ereğli'den, Çakmak'tan
export function ek(ad){const u=[...ad.toLocaleLowerCase('tr')].filter(c=>'aıoueiöü'.includes(c)).pop(),son=ad.slice(-1).toLocaleLowerCase('tr');
  return `${ad}'${'fstkçşhp'.includes(son)?'t':'d'}${'aıou'.includes(u)?'an':'en'}`}
const G=1000,DK=.72,Y=490,B={x0:34.2,x1:37.6,y1:37.8},ko=G/(B.x1-B.x0),oran=1/Math.cos(37.1*Math.PI/180);
const P=(lon,lat)=>[+((lon-B.x0)*ko).toFixed(1),+((B.y1-lat)*ko*oran).toFixed(1)];
const yol=a=>'M'+a.map(p=>P(...p).join(' ')).join('L');
const buyuk=new Set(['Ulukışla','Pozantı','Hacıkırı','Yenice','Adana','Osmaniye','Fevzipaşa','Türkoğlu','Pazarcık']);
const YER={Pozantı:[18,2,'start'],Hacıkırı:[20,8,'start'],Yenice:[-6,34,'middle'],Osmaniye:[0,40,'middle'],Fevzipaşa:[14,28,'start'],Türkoğlu:[-16,-12,'end'],Pazarcık:[0,-20,'middle'],Ulukışla:[6,-20,'middle']},UC=new Set(['Ulukışla','Adana','Pazarcık']);
export function haritaCiz(el,yon,bas,enAz){
  const L=HAT[yon],sec=L[bas],n=L.length-bas,kon=d=>P(d.lon,d.lat);
  const nokta=Object.entries(HAT).flatMap(([y,l])=>l.map((d,i)=>{const [x,z]=kon(d),aktif=y==yon&&i>=bas,uygun=i<=l.length-enAz,s=y==yon&&i==bas;
    return `<g ${uygun?`data-sec="${y}:${i}" class="sec"`:''}><title>${d.ad}</title><circle cx="${x}" cy="${z}" r="15" fill="transparent"/><circle cx="${x}" cy="${z}" r="${s?11:6}" class="${s?'bas':aktif?'yolda':'dis'}"/></g>`})).join('');
  const etiket=Object.values(HAT).flat().filter(d=>buyuk.has(d.ad)&&d!==sec&&Math.hypot(d.lon-sec.lon,d.lat-sec.lat)>.3).map(d=>{const [x,z]=kon(d);const [ex,ey,yer]=YER[d.ad]||[0,-16,'middle'];return `<text x="${x+ex}" y="${z+ey}" style="text-anchor:${yer}"${UC.has(d.ad)?'':' class="ara"'}>${d.ad}</text>`}).join('');
  const [vx,vz]=kon(VARIS),[sx,sz]=kon(sec),hat=l=>yol([...l,VARIS].flatMap(d=>[[d.lon,d.lat],...(d.yol||[])]));
  el.innerHTML=`<legend>Nereden başlayalım?</legend>
<div class="uc">${Object.entries(HAT).map(([y,l])=>`<button type="button" data-sec="${y}:0" aria-pressed="${y==yon&&!bas}"><b>${l[0].ad}</b>${l.length} durak, ${y=='bati'?'batıdan':'doğudan'}</button>`).join('')}</div>
<svg viewBox="0 0 ${G} ${Y}" role="img" aria-label="${sec.ad} ile Ceyhan arasındaki demiryolu haritası">
<rect width="${G}" height="${Y}" class="deniz"/><path d="${KARA.map(yol).join('Z')}Z" class="kara"/><path d="${NEHIR.map(yol).join('')}" class="nehir"/>
<path d="${hat(BATI)}${hat(DOGU)}" class="ray"/><path d="${hat(L.slice(bas))}" class="secili"/>${nokta}${etiket}
<text x="330" y="${Y-40}" class="su">Akdeniz</text>
<circle cx="${vx}" cy="${vz}" r="12" class="varis"/><text x="${vx+14}" y="${vz+44}" class="buyuk">Ceyhan</text><text x="${Math.min(890,Math.max(105,sx))}" y="${sz-24}" class="buyuk">${sec.ad}</text></svg>
<label for="baslangic">Başlangıç durağı</label><select id="baslangic" name="baslangic">${Object.entries(HAT).map(([y,l])=>`<optgroup label="${y=='bati'?'Batıdan':'Doğudan'}">${l.slice(0,l.length-enAz+1).map((d,i)=>`<option value="${y}:${i}"${y==yon&&i==bas?' selected':''}>${d.ad} (${l.length-i} durak)</option>`).join('')}</optgroup>`).join('')}</select>
<p>${ek(sec.ad)} Ceyhan'a <b>${n} durak</b>, yaklaşık ${Math.round(n*DK)} dakika.</p>`}
// oyun altındaki şerit: batıdan gelen tren sağa, doğudan gelen sola gider
export function seritCiz(el,ad,cevap,yon,konum){
  const n=ad.length,yer=i=>{const u=(i+.5)/(n+.5)*94+1;return yon=='bati'?u:100-u},s=Math.min(n-1,Math.max(0,Math.ceil(konum)));
  el.innerHTML=`<i class="hat"></i>${ad.map((a,i)=>`<i class="n ${i<cevap.length?(cevap[i].dogru?'bindi':'gecti'):''}" style="left:${yer(i)}%" title="${a}"></i>`).join('')}
<i class="n son" style="left:${yer(n)}%"></i><b class="tren" style="left:${yer(konum)}%"><svg viewBox="0 0 30 16" style="transform:scaleX(${yon=='bati'?1:-1})"><path d="M1 2H20Q25 2 29 11V13H1Z" fill="#a5161b"/><path d="M19 4H21.5Q24 5 26 9H19ZM4 4h5v4H4zM11 4h5v4h-5z" fill="#fff"/><circle cx="7" cy="14" r="2"/><circle cx="21" cy="14" r="2"/></svg></b>
${konum<n-1.2||n==1?`<span style="left:clamp(46px,${yer(s)}%,calc(100% - 46px))">${ad[s]}</span>`:''}<span class="ceyhan" style="${yon=='bati'?'right:0':'left:0'}">Ceyhan</span>`}
