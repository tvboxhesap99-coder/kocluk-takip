/* Oyunun akışı: harita, olay yerleri, görüşmeler, sorular ve final. */
'use strict';

/* ---------- duraklar ---------- */
const KOORD = {
  okul: [37.01978, 35.82148], ev: [37.0274, 35.8112], sahaf: [37.02518, 35.81669], saat: [37.0285, 35.81298], kopru: [37.0321, 35.8118],
  muze: [36.92343, 35.88531], haluk: [37.0255, 35.814], gar: [37.01834, 35.81711], gol: [37.0307, 35.8103], merkez: [37.02627, 35.81175],
  /* eski adlar: kozan = Tumlu Kalesi, varda = Misis Köprüsü, belemedik = Sirkeli, gol = ırmak kıyısı, muze = kervansaray */
  kozan: [37.15042, 35.70125], yilan: [37.0144, 35.7478], anavarza: [37.2513, 35.8951], varda: [36.95674, 35.6259], belemedik: [37.00165, 35.7431]
};
/* şehir içindeki duraklar: haritada yakın görünümü olanlar */
const SEHIR = ['okul', 'ev', 'sahaf', 'saat', 'kopru', 'haluk', 'gar', 'gol', 'merkez'];
const YERI = { gece: 'merkez', son: 'okul' };
const nerede = id => YERI[id] || id;

/* Bir durağın açılması için bitmesi gereken duraklar */
const KOSUL = {
  ev: ['okul'], sahaf: ['ev'], saat: ['ev'], kopru: ['ev'], muze: ['sahaf'], haluk: ['sahaf'], gar: ['kopru'],
  gol: ['kopru', 'muze', 'haluk'],
  gece: ['okul', 'ev', 'sahaf', 'saat', 'kopru', 'muze', 'haluk', 'gol', 'gar'],
  kozan: ['gece'], yilan: ['gece'], anavarza: ['gece'],
  varda: ['kozan', 'yilan', 'anavarza'], belemedik: ['varda'], son: ['belemedik']
};
const HABER = {
  gol: 'Merkezden cevap geldi. Siyah cipi “KV Yapım” kiralamış. Sahibi Kaan Vural, “Kayıp Hazineler” programının sunucusu. Bugün Ceyhan Nehri kıyısında çekim yapıyor.',
  gece: 'Şehirdeki bütün duraklar tamam. Merkeze gel, parçaları birleştirelim.',
  varda: 'Üç kalenin zarfı da elimizde. Kartpostaldaki taş köprü Misis’te. Siyah cip de cuma gecesi o yöne gitmiş. Haydi yola!'
};
const SURE = { soru: 6, yanlis: 8, ipucu: 5, gorusme: 5 };
const SIMGE = {
  konus: '<path d="M3 4h18v12.500H10.500L5 21v-4.500H3z"/>',
  belge: '<path fill-rule="evenodd" d="M5 2h10l5 5v15H5zM8 11h9v1.800H8zm0 4h9v1.800H8z"/>',
  goz: '<path fill-rule="evenodd" d="M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 11.500a4.500 4.500 0 1 1 0-9 4.500 4.500 0 0 1 0 9zm0-6.800a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600z"/>',
  kilit: '<path fill-rule="evenodd" d="M6.500 10V7.500a5.500 5.500 0 0 1 11 0V10H19v11H5V10zm2.500 0h6V7.500a3 3 0 0 0-6 0z"/>',
  tik: '<path d="M9.500 19.400 2.800 12.700l2.400-2.400 4.300 4.300 9.300-9.300 2.400 2.400z"/>',
  kapi: '<path fill-rule="evenodd" d="M5 2h14v20H5zm9.600 9.200v2.200h2.200v-2.200z"/>',
  ok: '<path d="M13 4.500 21 12l-8 7.500V15H3V9h10z"/>',
  yukari: '<path d="M12 5l8.500 10h-17z"/>', asagi: '<path d="M12 19 3.500 9h17z"/>',
  dosya: '<path d="M2 4.500h7.500l2.200 3H22v12H2z"/>',
  ses: '<path d="M3 9h4.200L13 4v16l-5.800-5H3z"/><path fill="none" stroke="currentColor" stroke-width="2" d="M16 8.500a5 5 0 0 1 0 7M18.500 5.500a9.200 9.200 0 0 1 0 13"/>',
  sessiz: '<path d="M3 9h4.200L13 4v16l-5.800-5H3z"/><path fill="none" stroke="currentColor" stroke-width="2.200" d="m16 9 6 6m0-6-6 6"/>',
  okul: '<path fill-rule="evenodd" d="M11 1h6.500v4H12.500v2l8.500 4.500V21H3v-9.500L11 7zM9.700 21h4.600v-5.500H9.700z"/>',
  ev: '<path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z"/>',
  sahaf: '<path d="M2 4c3.500-.9 6.600-.7 9.200 1.200V20C8.500 18.300 5.500 18 2 18.700zM22 4c-3.500-.9-6.600-.7-9.200 1.200V20c2.700-1.700 5.700-2 9.200-1.300z"/>',
  saat: '<path fill-rule="evenodd" d="M8.500 22V8.500L12 1.500l3.500 7V22zM12 9.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',
  kopru: '<path d="M1 7h22v3.200h-1.800V19h-2.600a3.300 3.300 0 0 0-6.600-.2h0A3.300 3.300 0 0 0 5.400 19H2.800v-8.800H1z"/>',
  muze: '<path d="M12 2 2 7.500V10h20V7.500zM4 11.500h3.200v6H4zm6.400 0h3.200v6h-3.200zm6.400 0H20v6h-3.200zM2 19h20v3H2z"/>',
  haluk: '<path d="M8.500 2h7v2.200l-1.200 2C17.500 7.700 19 10.500 19 13.700c0 3.300-1.700 6.300-3.300 8.300H8.300C6.700 20 5 17 5 13.700c0-3.200 1.500-6 4.700-7.500l-1.200-2z"/>',
  gol: '<path d="M11.200 2v10H4zm2 2.200c3.800 1.200 6 4.200 6.500 7.800h-6.500zM2 13.800h20L18.700 20H5.300z"/>',
  gar: '<path fill-rule="evenodd" d="M6 2h12a2 2 0 0 1 2 2v11a3 3 0 0 1-3 3l2.200 4h-2.700l-1.100-2H8.600l-1.100 2H4.800L7 18a3 3 0 0 1-3-3V4a2 2 0 0 1 2-2zm.300 3v5.500h11.400V5zM8 12.800a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zm8 0a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800z"/>',
  gece: '<path d="m12 1.800 3 6.500 7.100.8-5.200 4.900 1.400 7L12 17.500 5.700 21l1.400-7L1.900 9.100 9 8.300z"/>',
  kale: '<path d="M3 4h3.200v3.200h2.900V4h5.800v3.200h2.900V4H21v7l-2 1.500V21h-4.800v-4.600a2.200 2.200 0 0 0-4.400 0V21H5v-8.500L3 11z"/>',
  carsi: '<path fill-rule="evenodd" d="M4 2.500h16l2.500 6.300a3.300 3.300 0 0 1-2 3V21.500h-17v-9.700a3.300 3.300 0 0 1-2-3zM6.200 13v5.500h6V13zm8.300 0v8.500h3.300V13z"/>',
  han: '<path fill-rule="evenodd" d="M2 21.500V8.500L12 2.500l10 6v13h-5.200v-6.200a4.800 4.800 0 0 0-9.600 0v6.200zM12 6.200a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200z"/>',
  irmak: '<path fill="none" stroke="currentColor" stroke-width="2.700" stroke-linecap="round" d="M2.500 6.500c2.400-2.300 4.700-2.300 7.100 0s4.700 2.300 7.100 0c1.600-1.500 3.200-2 4.800-1.500M2.500 12.500c2.400-2.300 4.700-2.300 7.100 0s4.700 2.300 7.100 0c1.600-1.500 3.200-2 4.800-1.500M2.500 18.500c2.400-2.300 4.700-2.300 7.100 0s4.700 2.300 7.100 0c1.600-1.500 3.200-2 4.800-1.500"/>'
};
const simge = ad => `<svg viewBox="0 0 24 24" aria-hidden="true">${SIMGE[ad]}</svg>`;
const YERSIMGE = { saat: 'carsi', muze: 'han', gol: 'irmak', kozan: 'kale', yilan: 'kale', anavarza: 'kale', varda: 'kopru', belemedik: 'gar', son: 'okul' };
const yersimge = id => simge(YERSIMGE[id] || id);
const KALEM = { dogru: '<svg class="kalemiz" viewBox="0 0 52 52" aria-hidden="true"><path d="M7 28 19 43 47 6"/></svg>', yanlis: '<svg class="kalemiz" viewBox="0 0 52 52" aria-hidden="true"><path d="M9 9 43 43M43 9 9 43"/></svg>' };

/* ---------- durum ---------- */
const ANAHTAR = 'son-ders-ceyhan-donem1';
const YENI = () => ({ s: 2, ad: '', t: 485, yer: 'merkez', bitenYer: [], girilen: [], nokta: [], sorulan: [], harf: {}, kanit: [], soru: {}, mesaj: [], duyuru: [], ses: true, gec: false, son: false, basladi: false });
let D = YENI(), S = null, sahne3, yuz3, konusuyor = false;
const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); } catch { } };
const oku = () => { try { const d = JSON.parse(localStorage.getItem(ANAHTAR)); return d?.s === 2 ? d : null; } catch { return null; } };
const acikMi = id => id === 'okul' || (KOSUL[id] || ['yok']).every(k => D.bitenYer.includes(k));
const bittiMi = id => D.bitenYer.includes(id);
const siradakiler = () => Object.keys(YER).filter(id => id !== 'son' && acikMi(id) && !bittiMi(id));
const unvan = () => 'Dedektif' + (D.ad ? ' ' + D.ad : '');

/* ---------- saat ---------- */
const GUN = ['Cumartesi', 'Pazar', 'Pazartesi'];
const saatYaz = t => { t = Math.round(t); return `${String(Math.floor(t % 1440 / 60)).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`; };
const sureYaz = d => d < 60 ? `${d} dakika` : `${Math.floor(d / 60)} saat${d % 60 ? ` ${d % 60} dakika` : ''}`;
function saatGoster(t = D.t) {
  $('#saat span').textContent = `${GUN[Math.floor(t / 1440)]} ${saatYaz(t)}`;
  const h = t % 1440 / 60, k = h < 5 || h > 21 ? .58 : h > 17.5 ? (h - 17.5) / 3.5 * .58 : h < 7 ? (7 - h) / 2 * .58 : 0;
  /* akşam ve gece yalnızca uydu görüntüsü kararır, tabelalar parlak kalır */
  const f = k / .58, aksam = h > 17.5 && h < 19.7 ? f : 0; $('#gok').style.opacity = 0;
  zemin.style.filter = harita.getPane('tilePane').style.filter = k ? `brightness(${(1 - .56 * f).toFixed(2)}) saturate(${(1 - .35 * f).toFixed(2)}) sepia(${(.35 * aksam).toFixed(2)})` : '';
}
function gecir(dk) { D.t += dk; saatGoster(); }

/* ---------- harita ---------- */
let harita, ben, pinler = {}, cizgi = [], secili = null, yolda = false;
const SINIR = L.latLngBounds([36.55, 35.16], [37.56, 36.42]);
const ETIKET = [
  ['Ceyhan', 37.043, 35.876, 'b1', 9, 12.4], ['Adana', 37.0, 35.325, 'b2', 9, 13], ['Kozan', 37.4478, 35.8166, 'b2', 9, 13], ['Kadirli', 37.3739, 36.0961, 'b2', 9, 13], ['Osmaniye', 37.0742, 36.2478, 'b2', 9, 13], ['Yumurtalık', 36.7676, 35.7916, 'b2', 9, 13],
  ['İmamoğlu', 37.2577, 35.6613, 'b3', 9.8, 13], ['Yakapınar', 36.9625, 35.6085, 'b3', 10.5, 14.5], ['Sağkaya', 37.1785, 35.689, 'b3', 10.8, 14.5], ['Mercimek', 37.1016, 35.7931, 'b3', 10.8, 14.5], ['Dumlu', 37.1502, 35.7105, 'b3', 12.2, 15.5], ['Kurtkulağı', 36.9185, 35.8861, 'b3', 12.2, 15.5], ['Sirkeli', 36.9955, 35.7514, 'b3', 12.2, 15.5],
  ['Çukurova', 36.86, 35.5, 'b2 dag', 9, 11.4], ['Akdeniz', 36.6, 35.62, 'b2 su', 9, 12], ['İskenderun Körfezi', 36.72, 35.98, 'b2 su', 9, 12], ['Ceyhan Nehri', 37.0338, 35.8085, 'b3 su', 14.5, 19], ['Ceyhan Nehri', 37.0588, 35.8033, 'b3 su', 11.6, 14.4], ['Ceyhan Nehri', 36.9598, 35.6245, 'b3 su', 13, 19], ['Ceyhan Nehri', 37.0056, 35.742, 'b3 su', 13, 19],
  ['Büyük Atatürk Parkı', 37.0292, 35.8082, 'b3', 15.6, 19], ['Çifte Minare Camii', 37.02196, 35.8191, 'b3', 16, 19], ['Devlet Hastanesi', 37.0261, 35.8196, 'b3', 15.6, 19], ['Hükümet Konağı', 37.02665, 35.8169, 'b3', 16.6, 19],
  ['Burhaniye', 37.0229, 35.8213, 'b3', 14.6, 16.9], ['Muradiye', 37.0205, 35.8098, 'b3', 14.6, 16.9], ['Mithatpaşa', 37.0205, 35.8262, 'b3', 14.6, 16.9], ['Zübeyde Hanım', 37.0337, 35.8152, 'b3', 14.6, 16.9], ['Büyükkırım', 37.0234, 35.8108, 'b3', 14.6, 16.9], ['Ulus', 37.0285, 35.8236, 'b3', 14.6, 16.9]
];
function haritaKur() {
  harita = L.map('harita', { zoomControl: false, zoomSnap: .25, zoomDelta: 1, maxZoom: 18, maxBounds: SINIR, maxBoundsViscosity: 1, wheelPxPerZoomLevel: 90 });
  const enAz = () => harita.setMinZoom(Math.min(12, harita.getBoundsZoom(SINIR, true)));
  harita.setView(KOORD.kopru, 12); enAz(); harita.on('resize', enAz);
  new Uydu({ tileSize: INCE ? 512 : 1024, minZoom: 8, maxZoom: 18, bounds: SINIR, keepBuffer: 1, updateWhenZooming: false,
    attribution: 'Uydu: Copernicus Sentinel 2025. Yollar, binalar: © OpenStreetMap, Overture Maps' }).addTo(harita);
  harita.attributionControl.setPrefix('').setPosition('bottomright');
  harita.createPane('etiket').style.zIndex = 460; harita.createPane('yol').style.zIndex = 455;
  const et = ETIKET.map(([ad, a, b, s, z0, z1]) => ({ m: L.marker([a, b], { icon: L.divIcon({ className: 'yeradi ' + s, html: ad, iconSize: null }), interactive: false, keyboard: false, pane: 'etiket' }), z0, z1 }));
  const adlar = () => { const z = harita.getZoom(); et.forEach(e => { const v = z >= e.z0 && z <= e.z1; if (v !== harita.hasLayer(e.m)) v ? e.m.addTo(harita) : e.m.remove(); }); };
  const goster = () => { const z = harita.getZoom(); adlar(); for (const id in pinler) pinler[id].getElement()?.classList.toggle('uzak', bittiMi(id) && z < 13); direkBoyu(); };
  harita.on('zoom', adlar); harita.on('zoomend', goster); goster(); harita._etiket = goster;
  harita.on('click', () => kartKapat()); zeminKur();
}
/* uçarken harita boş kalmasın: karelerin altında bütün bölgenin tek parça uydu zemini */
let zemin;
function zeminKur() {
  const im = [], ciz = () => {
    const { x: w, y: h } = harita.getSize(); if (zemin.width !== w) zemin.width = w; if (zemin.height !== h) zemin.height = h;
    const x = zemin.getContext('2d');
    for (const [r, a, b] of im) {
      const p = harita.latLngToContainerPoint(a), k = (harita.latLngToContainerPoint(b).x - p.x) / r.width, sx = Math.max(0, -p.x / k), sy = Math.max(0, -p.y / k), ex = Math.min(r.width, (w - p.x) / k), ey = Math.min(r.height, (h - p.y) / k);
      if (ex > sx && ey > sy) x.drawImage(r, sx, sy, ex - sx, ey - sy, p.x + sx * k, p.y + sy * k, (ex - sx) * k + .5, (ey - sy) * k + .5);
    }
  };
  zemin = document.createElement('canvas'); zemin.className = 'zemin'; harita.getContainer().prepend(zemin); harita.on('move moveend resize', ciz);
  setTimeout(() => { for (const [x, y] of [[153, 99], [153, 100]]) yukle(`harita/8-${x}-${y}.webp`).then(r => { im.push([r, harita.unproject([x * 256, y * 256], 8), harita.unproject([x * 256 + 256, y * 256 + 256], 8)]); ciz(); }).catch(() => { }); }, 300);
}
/* üst üste binen tabelaları daha uzun direğe kaldır */
function direkBoyu() {
  const kon = [], p = Object.keys(pinler).filter(id => !bittiMi(id)).map(id => { const e = pinler[id].getElement(), t = $('.tabela', e); return { e, w: t.offsetWidth, h: t.offsetHeight, n: harita.latLngToContainerPoint(pinler[id].getLatLng()) }; });
  for (const { e, w, h, n } of p.sort((a, b) => b.n.y - a.n.y)) {
    let boy = 14, k = 0;
    const carp = () => kon.find(o => Math.abs(o.x - n.x) < (o.w + w) / 2 + 6 && n.y - boy - h < o.alt + 6 && n.y - boy > o.ust - 6);
    for (let o; k < 6 && (o = carp()); k++) boy = n.y - o.ust + 8;
    kon.push({ x: n.x, w, ust: n.y - boy - h, alt: n.y - boy }); e.style.setProperty('--boy', Math.round(boy) + 'px');
  }
}
function pinleriCiz() {
  for (const id in pinler) pinler[id].remove(); pinler = {};
  for (const id of Object.keys(YER)) {
    if (id === 'son' || !acikMi(id)) continue;
    const y = YER[id], b = bittiMi(id); if (b && id === 'gece') continue;
    const html = b ? `<div><div class="tabela ${y.renk} bitti">${simge('tik')}</div><span class="direk"></span></div>` : `<div><div class="tabela ${y.renk} yeni">${yersimge(id)}<span>${y.ad}</span></div><span class="direk"></span></div>`;
    const m = L.marker(KOORD[nerede(id)], { icon: L.divIcon({ className: 'pin' + (b ? ' eski' : ''), html, iconSize: null }), title: y.ad, alt: y.ad + (b ? ', tamamlandı' : ''), zIndexOffset: b ? 0 : 1000, riseOnHover: true }).addTo(harita);
    m.on('click', () => kartAc(id)); m.getElement().addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); kartAc(id); } }); m.getElement().setAttribute('aria-label', y.ad + (b ? ', tamamlandı' : ', yeni durak')); pinler[id] = m;
  }
  if (!ben) ben = L.marker(KOORD[nerede(D.yer)], { icon: L.divIcon({ className: 'buradayim', html: '', iconSize: null }), interactive: false, keyboard: false, zIndexOffset: 500 }).addTo(harita);
  ben.setLatLng(KOORD[nerede(D.yer)]); harita._etiket();
}
/* verilen noktaların tabelalarıyla birlikte sığdığı en yakın görünüm. nokta: [konum, yarı genişlik, üst pay] */
function sigdir(n, ust, alt, pay, enCok, sure) {
  const { x: en, y: boy } = harita.getSize(), enAz = harita.getMinZoom(); let z = enCok, k;
  for (; ; z -= .25) {
    k = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
    for (const [c, g, y] of n) { const p = harita.project(c, z); k = [Math.min(k[0], p.x - g), Math.max(k[1], p.x + g), Math.min(k[2], p.y - y), Math.max(k[3], p.y + 16)]; }
    if (z <= enAz || k[1] - k[0] <= en - pay && k[3] - k[2] <= boy - ust - alt) break;
  }
  const m = harita.unproject([(k[0] + k[1]) / 2, (k[2] + k[3] + alt - ust) / 2], z);
  sure && !SAKIN ? harita.flyTo(m, z, { duration: sure }) : harita.setView(m, z, { animate: false });
}
const tabelaPayi = id => { const e = pinler[id]?.getElement(); return (e ? $('.tabela', e).offsetWidth / 2 : 60) + 14; };
function odakla(hizli) {
  const kisa = innerHeight < 520;
  sigdir([...siradakiler().map(id => [KOORD[nerede(id)], tabelaPayi(id), 66]), [KOORD[nerede(D.yer)], 24, 24]], kisa ? 62 : 84, kisa ? 26 : 116, innerWidth < 700 ? 8 : 150, 16.75, hizli ? 0 : 1.4);
}
/* bir sonraki görünümün uydu karelerini önceden getir */
function karoHazirla(yer, z) {
  const tz = Math.round(z), Z = tz - 2 + INCE, T = INCE ? 512 : 1024, n = harita.project(yer, tz), y = harita.getSize().divideBy(2).multiplyBy(2 ** (tz - z));
  for (let a = Math.floor((n.x - y.x) / T); a <= (n.x + y.x) / T; a++) for (let b = Math.floor((n.y - y.y) / T); b <= (n.y + y.y) / T; b++) {
    let k = 0; while (Z - k > 7 && !KARO.has(`${Z - k}-${a >> k}-${b >> k}`)) k++;
    if (Z - k > 7) yukle(`harita/${Z - k}-${a >> k}-${b >> k}.webp`).catch(() => { });
  }
}
function hedefYaz() {
  const s = siradakiler(), h = $('#hedef'); h.hidden = !s.length || yolda || !!secili || !$('#sahne').hidden;
  h.innerHTML = s.length === 1 ? `Sıradaki durak: <b>${YER[s[0]].ad}</b>. Tabelasına dokun.` : `<b>${s.length} durak</b> seni bekliyor. İstediğin tabeladan başla.`;
}
function rota(a, b) {
  a = nerede(a); b = nerede(b); if (a === b) return null;
  const d = YOL[a + '-' + b], t = YOL[b + '-' + a], r = d || t; if (!r) return { tur: 'a', km: 1, dk: 5, p: [KOORD[a], KOORD[b]] };
  const p = yolcoz(r[3]); return { tur: r[0], km: r[1], dk: r[2], p: d ? p : p.reverse() };
}
function rotaCiz(r) {
  cizgi.forEach(c => c.remove());
  cizgi = r ? [['#fff', 10, .95], ['#1a73e8', 6, 1]].map(([color, weight, opacity]) => L.polyline(r.p, { color, weight, opacity, pane: 'yol', interactive: false, lineJoin: 'round' }).addTo(harita)) : [];
}
function kartAc(id) {
  if (yolda) return; Ses.cal('tik'); secili = id; const y = YER[id], r = rota(D.yer, id), k = $('#yerkart');
  rotaCiz(r); hedefYaz();
  k.innerHTML = `<div class="foto" style="background-image:url(gorsel/${y.sahne[0].resim}.webp)"><div class="tabela ${y.renk}">${yersimge(id)}<span>${y.ad}<small>${y.alt}</small></span></div></div>
    <button class="kapa" type="button" aria-label="Kapat">×</button>
    <div class="ic"><p>${r ? `<b>${String(r.km).replace('.', ',')} km</b>${r.tur === 'y' ? 'Yürüyerek' : 'Arabayla'} ${sureYaz(r.dk)}` : bittiMi(id) ? 'Burayı tamamladın.' : 'Buradasın.'}</p><button class="dugme git" type="button">${r ? 'Yola çık' : 'İçeri gir'}</button></div>`;
  k.hidden = false; $('.kapa', k).onclick = kartKapat; $('.git', k).onclick = () => git(id, r); $('.git', k).focus({ preventScroll: true });
  yukle(`gorsel/${y.sahne[0].resim}.webp`).catch(() => { }); yukle(`gorsel/${y.sahne[0].resim}-d.webp`).catch(() => { });
  const kisa = innerHeight < 520;
  sigdir([[KOORD[nerede(id)], tabelaPayi(id), 66], ...(r ? r.p.map(q => [q, 16, 16]) : [])], kisa ? 56 : 76, Math.min(k.offsetHeight + (kisa ? 30 : 44), innerHeight * .55), innerWidth < 700 ? 8 : 120, 17, .9);
}
function kartKapat() { if (yolda) return; $('#yerkart').hidden = true; secili = null; rotaCiz(null); hedefYaz(); }
/* açık pencerenin arkasında kalanlar klavyeye ve ekran okuyucuya kapalı */
function katman() {
  const a = s => !$(s).hidden, on = a('#konus') || a('#incele');
  $('#harita').inert = on || a('#sahne') || a('#son') || a('#acilis') || a('#girisyazi'); $('#sahne').inert = on; $('#ust').inert = a('#konus');
}
new MutationObserver(katman).observe(document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
/* Esc: açık olan en üstteki pencereyi kapatır */
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || $('dialog[open]')) return;
  if (!$('#incele').hidden) $('#incele button').click(); else if (!$('#konus').hidden) $('#konus .ayril')?.click();
  else if (!$('#yerkart').hidden) { const p = pinler[secili]; kartKapat(); p?.getElement()?.focus({ preventScroll: true }); }
});

const ARABA = '<svg viewBox="-22 -22 44 44"><g><rect x="-8.500" y="-18" width="17" height="36" rx="6.500" fill="#f3f5f6"/><path d="M-6.800-8.500Q0-12 6.800-8.500L5.600-3.500H-5.600z" fill="#1c2a37"/><path d="M-6 9.500H6l.8 4.200Q0 16-6.800 13.700z" fill="#1c2a37"/><path d="M-8.500-16l3.500-1.500v2zM8.500-16 5-17.500v2z" fill="#ffe9a8"/><path d="M-7.500-2.500v11M7.500-2.500v11" stroke="#1c2a37" stroke-width="1.800"/></g></svg>';
const YAYA = '<svg viewBox="-22 -22 44 44"><circle r="13" fill="#1a73e8" stroke="#fff" stroke-width="3"/><path d="M0-21-6-13H6z" fill="#fff"/></svg>';
async function git(id, r) {
  if (yolda) return; yolda = true; $('#yerkart').hidden = true; $('#hedef').hidden = true;
  if (r) {
    Ses.ortam('yol'); const arac = L.marker(r.p[0], { icon: L.divIcon({ className: 'arac', html: r.tur === 'y' ? YAYA : ARABA, iconSize: null }), interactive: false, keyboard: false, zIndexOffset: 3000 }).addTo(harita);
    ben.setOpacity(0); harita.flyToBounds(L.latLngBounds(r.p), { padding: [60, 90], maxZoom: 17.5, duration: SAKIN ? 0 : .7 }); await bekle(SAKIN ? 60 : 800);
    const t0 = D.t, z = 14, k = r.p.map(q => harita.project(q, z)), u = [0]; for (let i = 1; i < k.length; i++) u.push(u[i - 1] + k[i].distanceTo(k[i - 1]));
    const top = u.at(-1) || 1, sure = SAKIN ? 1 : sinirla(2600 + r.km * 42, 2800, 6500); let atla = false, i = 1, aci = null;
    const g = $('#gec'); g.hidden = false; g.onclick = () => { atla = true; };
    await new Promise(son => {
      let b0 = null; const adim = z0 => {
        b0 ??= z0; let f = atla ? 1 : Math.min(1, (z0 - b0) / sure); f = f < 1 ? (f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2) : 1;
        const m = f * top; while (i < u.length - 1 && u[i] < m) i++;
        const a = k[i - 1], b = k[i], q = (m - u[i - 1]) / ((u[i] - u[i - 1]) || 1), p = L.point(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q);
        arac.setLatLng(harita.unproject(p, z)); const yon = Math.atan2(b.x - a.x, a.y - b.y) * 180 / Math.PI;
        if (aci === null) aci = yon; else { let d = ((yon - aci) % 360 + 540) % 360 - 180; aci += d * .18; }
        const s = arac.getElement()?.querySelector('svg'); if (s) s.style.transform = `rotate(${aci}deg)`;
        saatGoster(t0 + r.dk * f); f < 1 ? requestAnimationFrame(adim) : son();
      }; requestAnimationFrame(adim);
    });
    g.hidden = true; arac.remove(); D.t = t0 + r.dk; D.yer = id; ben.setOpacity(1); ben.setLatLng(KOORD[nerede(id)]); rotaCiz(null); saatGoster(); kaydet();
    if (!SAKIN) { harita.flyTo(KOORD[nerede(id)], SEHIR.includes(nerede(id)) ? 17.5 : 15, { duration: .9 }); await bekle(900); }
  } else rotaCiz(null);
  yolda = false; secili = null; sahneAc(id);
}

/* ---------- olay yeri ---------- */
const nk = (yer, n) => yer + '.' + n.id;
const noktaBitti = (yer, n) => D.nokta.includes(nk(yer, n));
const hepsi = id => YER[id].sahne.flatMap(s => s.nokta);
const zorunlu = n => n.tur !== 'gecis' && (n.tur !== 'bak' || n.kanit);
const kilitli = (yer, n) => (n.gerek || []).find(g => !D.nokta.includes(yer + '.' + g));
const NTUR = { kisi: 'konus', belge: 'belge', bak: 'goz', gecis: 'ok', harf: 'belge', suclama: 'konus', kapi: 'kapi', aday: 'goz' };
const ORTAM = { sinif: 'sinif', ev: 'ic', sahaf: 'ic', cami: 'sehir', bakir: 'cekic', demirkopru: 'su', handis: 'ruzgar', han: 'ic', antika: 'ic', irmak: 'su', gardis: 'sehir', salon: 'gar', masa: 'gece', tumlu: 'ruzgar', yilan: 'ruzgar', anavarza: 'ruzgar', misis: 'su', vagondis: 'gece', vagonic: 'gece' };

async function sahneAc(id) {
  const y = YER[id]; let on = [];
  if (id === 'belemedik' && !D.girilen.includes(id)) {
    const erken = 1440 + 19 * 60 + 40;
    if (D.t < erken && D.t > erken - 20) { D.t = erken; saatGoster(); }
    if (D.t < erken) { on = [['elif', `Saat ${saatYaz(D.t)}. Dürbünle baktım: Siyah cip orada. Kaan en öndeki vagonun kapısını zorluyor ama açamıyor. Kapı içeriden sürgülü! Demek Burak Hoca içeride ve güvende.`], ['elif', 'Ova dümdüz. Gündüz yaklaşırsak bizi hemen görür. Komutan “Hava kararınca gireceğiz.” diyor. Höyüğün ardında bekleyelim.']]; D.bekle = erken; }
    else D.gec = D.t > 1440 + 21 * 60 + 30;
  }
  /* şehir turu erken biterse akşamı bekle */
  if (id === 'gece' && D.t < 18 * 60 + 30) await karart(() => { D.t = 19 * 60 + 10; saatGoster(); }, 'Cumartesi, 19.10');
  S = { id, i: 0 }; $('#hedef').hidden = true; $('#yerkart').hidden = true; $('#ust').classList.add('sahnede');
  $('#sahne').hidden = false; await sahneKur(0);
  if (!D.girilen.includes(id)) {
    if (on.length) { await anlat(on); await karart(() => { D.t = D.bekle; delete D.bekle; saatGoster(); }, saatYaz(D.bekle)); }
    await anlat(id === 'belemedik' && D.gec ? y.girisGec : y.giris); D.girilen.push(id); kaydet();
    if (innerWidth < innerHeight) { const h = yap('<div class="surukle">Etrafa bakmak için sürükle</div>'); $('#bak').append(h); setTimeout(() => h.remove(), 3600); }
  }
}
/* yuvarlak simgede yüz tam ortada dursun: gözlerle ağzın ölçüsünden hesaplanır */
function yuzKonum(k) {
  const y = YUZ[k]; if (!y) return '';
  const gx = (y.g1[0] + y.g2[0]) / 2, gy = (y.g1[1] + y.g2[1]) / 2, o = 1 / (4.1 * Math.hypot(y.m1[0] - gx, y.m1[1] - gy));
  const yer = (g, m, boy) => ((.5 - (g * .62 + m * .38) * o) / (1 - boy * o) * 100).toFixed(1) + '%';
  return `;background-size:${(1080 * o * 100).toFixed(0)}% auto;background-position:${yer(gx, y.m1[0], 1080)} ${yer(gy, y.m1[1], 1350)}`;
}
async function sahneKur(i) {
  const id = S.id, y = YER[id], sh = y.sahne[i]; S.i = i;
  const t = $('#yeradi'); t.className = 'tabela ' + y.renk; t.innerHTML = `${yersimge(id)}<span>${y.ad}</span>`;
  $('#perde').style.opacity = 1; noktalariCiz(); Ses.ortam(ORTAM[sh.resim]);
  await sahne3.goster(sh.resim).catch(() => bildir('elif', 'Fotoğraf yüklenemedi. Bağlantını kontrol edip durağı yeniden aç.'));
  sahne3.duzey = sh.duzey || 0; $('#perde').style.opacity = 0;
  /* dar ekranda resmin yalnız bir dilimi görünür: bakış, sıradaki nokta görünene kadar kaysın */
  const ilk = sh.nokta.find(n => !['bak', 'gecis', 'bulmaca'].includes(n.tur) && !noktaBitti(id, n) && !kilitli(id, n)), o = sahne3.o;
  if (ilk && o && o.px * o.s > o.w * .12) { const yari = (o.w / 2 - 84 * o.k) / o.s / o.iw, x = ilk.x / 100; sahne3.odak(sinirla(.5, x - yari, x + yari), .5); }
  for (const n of hepsi(id)) if (n.kisi) { yukle(`gorsel/${n.kisi}.webp`).catch(() => { }); yukle(`gorsel/${n.kisi}-d.webp`).catch(() => { }); }
}
function noktalariCiz() {
  const id = S.id, sh = YER[id].sahne[S.i], kap = $('#noktalar'), lis = $('#serit .liste'); kap.replaceChildren(); lis.replaceChildren(); S.dugme = [];
  for (const n of sh.nokta) {
    if (n.tur === 'bulmaca') continue;
    const b = noktaBitti(id, n), k = !b && kilitli(id, n), c = b ? 'bitti' : k ? 'kilit' : '', ic = b ? 'tik' : k ? 'kilit' : NTUR[n.tur];
    const yz = n.kisi && !k ? `<span class="yuzlu" style="background-image:url(gorsel/${n.kisi}.webp)${yuzKonum(n.kisi)}">${b ? simge('tik') : ''}</span>` : `<span>${simge(ic)}</span>`, d = yap(`<button type="button" class="nokta ${c}${n.kisi && !k ? ' kisi' : ''}">${yz}<b>${n.ad}</b></button>`), e = yap(`<button type="button" class="${c}">${simge(ic)}${n.ad}</button>`);
    d.tabIndex = -1; d.setAttribute('aria-hidden', 'true'); d.onclick = () => noktaAc(n); e.onclick = () => { sahne3.odak(n.x / 100, n.y / 100); setTimeout(() => noktaAc(n), sahne3.o && sahne3.o.px * sahne3.o.s > sahne3.o.w * .12 ? 420 : 0); };
    kap.append(d); lis.append(e); S.dugme.push([d, n]);
  }
  const bit = bittiMi(id); $('#cikis').className = 'dugme' + (bit ? '' : ' acik'); $('#cikis').hidden = id === 'son';
}
async function noktaAc(n) {
  if (S.mesgul) return; const id = S.id, g = kilitli(id, n);
  if (g && !noktaBitti(id, n)) { const o = hepsi(id).find(p => p.id === g); Ses.cal('yanlis'); bildir('elif', o.tur === 'kisi' ? `Önce ${KISI[o.kisi].ad} ile konuşalım.` : `Önce şuna bakalım: ${o.ad}.`); return; }
  Ses.cal('tik'); S.mesgul = true;
  try {
    const once = noktaBitti(id, n); let tamam = false;
    if (n.tur === 'gecis') { S.mesgul = false; await sahneKur(n.hedef); return; }
    if (n.tur === 'kisi') tamam = await konusAc(n);
    else if (n.tur === 'belge') tamam = await soruAc(n.soru, n);
    else if (n.tur === 'harf') tamam = await soruAc('harf', n);
    else if (n.tur === 'bak') { await incele(n.ad, n.t, n.resim); tamam = true; }
    else if (n.tur === 'suclama') tamam = once || await sucla();
    else if (n.tur === 'kapi') { tamam = once; if (!once) { for (const q of ['q38', 'q39', 'q40']) if (!D.soru[q]?.ok && !await soruAc(q, n)) return; tamam = true; } }
    else if (n.tur === 'aday') { S.mesgul = false; return n.is(); }
    if (tamam && !once) {
      D.nokta.push(nk(id, n)); if (n.kanit) kanitEkle(n.kanit); kaydet(); noktalariCiz();
      if (n.resimSon) await incele(n.ad, '', n.resimSon);
      if (n.son) await anlat(n.tur === 'suclama' && D.gec ? [['elif', 'Kaan bizden önce havalimanına yola çıkmış. Jandarma onu otoyol gişelerinde durdurdu!'], ...n.son.slice(1)] : n.son);
      if (n.tur === 'kapi') { Ses.cal('kapi'); await sahneKur(1); }
      await yerKontrol();
    } else if (tamam && n.tur === 'kapi') await sahneKur(1);
  } finally {
    if (S) S.mesgul = false;
    /* klavyeyle oynayan kaldığı yerden sürdürsün */
    if (S && document.activeElement === document.body) { const i = YER[S.id].sahne[S.i].nokta.filter(p => p.tur !== 'bulmaca').indexOf(n); (bittiMi(S.id) ? $('#cikis') : $('#serit .liste').children[i])?.focus({ preventScroll: true }); }
  }
}
async function yerKontrol() {
  const id = S.id; if (bittiMi(id) || !hepsi(id).filter(zorunlu).every(n => noktaBitti(id, n))) return;
  await anlat(YER[id].bitis); const once = siradakiler(); D.bitenYer.push(id); kaydet(); noktalariCiz(); Ses.cal('kanit');
  if (id === 'belemedik') return sonDers();
  if (id === 'gece') { await karart(() => { D.t = 1440 + 540; saatGoster(); }, 'Pazar, 09.00'); sahneKapat(); bildir('elif', 'Günaydın! Araba hazır. Üç kaleyi en az yol yapacağın sırayla gez.'); return; }
  const yeni = siradakiler().filter(k => !once.includes(k));
  for (const k of yeni) if (HABER[k]) mesaj(HABER[k]);
  if (yeni.length) bildir('simge', `<b>Haritada yeni durak</b>${yeni.map(k => YER[k].ad).join(', ')}`, yersimge(yeni[0]));
}
function sahneKapat() {
  $('#sahne').hidden = true; $('#ust').classList.remove('sahnede'); S = null; Ses.ortam('sehir'); pinleriCiz(); odakla(); hedefYaz(); kaydet();
}
async function karart(is, yazi) {
  const p = yap(`<div class="karart"><p>${yazi}</p></div>`); document.body.append(p); p.getBoundingClientRect(); p.style.opacity = 1; await bekle(SAKIN ? 50 : 900); is(); await bekle(SAKIN ? 900 : 1500); p.style.opacity = 0; await bekle(SAKIN ? 0 : 800); p.remove();
}

/* ---------- yazı akışı ---------- */
function yazdir(p, metin, hiz = 46) {
  let bit; const son = new Promise(r => { bit = r; }); let i = 0, dur = false; $('#oku').textContent = metin;
  if (SAKIN) { p.textContent = metin; bit(); return { son, bitir() { }, bitti: () => true }; }
  p.innerHTML = '<span></span><span style="visibility:hidden"></span>'; const [a, b] = p.children, t0 = performance.now(); konusuyor = true;
  const adim = t => { if (dur) return; i = Math.min(metin.length, (t - t0) / 1000 * hiz | 0); a.textContent = metin.slice(0, i); b.textContent = metin.slice(i); if (i >= metin.length) return kapat(); requestAnimationFrame(adim); };
  const kapat = () => { if (dur) return; dur = true; konusuyor = false; a.textContent = metin; b.textContent = ''; bit(); };
  b.textContent = metin; requestAnimationFrame(adim); return { son, bitir: kapat, bitti: () => dur };
}
async function anlat(satirlar) {
  if (!satirlar?.length) return; const k = $('#altyazi');
  for (const [kim, m] of satirlar) {
    k.innerHTML = `<img src="gorsel/${kim}.webp" alt=""><span class="m"><b>${KISI[kim].ad}</b><span class="p"></span><span class="ok">Devam ${simge('ok')}</span></span>`; k.hidden = false; k.focus({ preventScroll: true });
    const y = yazdir($('.p', k), m); await new Promise(r => { k.onclick = () => { if (y.bitti()) r(); else y.bitir(); }; });
  }
  k.hidden = true; konusuyor = false;
}
function incele(ad, metin, resim) {
  return new Promise(r => {
    const k = $('#incele'); k.innerHTML = `${resim ? `<img src="gorsel/${resim}.webp" alt="${ad}">` : ''}<div class="ic"><h3>${ad}</h3>${metin ? `<p>${metin}</p>` : ''}<button class="dugme" type="button">Tamam</button></div>`; k.hidden = false; Ses.cal('kagit');
    $('button', k).focus({ preventScroll: true }); $('button', k).onclick = () => { k.hidden = true; r(); };
  });
}

/* ---------- görüşme ---------- */
async function konusAc(n) {
  const id = nk(S.id, n), k = $('#konus'), laf = $('.laf', k), dev = $('.devam', k), sor = $('.sorular', k); let kim = null;
  const portre = async a => { if (a === kim) return; kim = a; const t = $('.tabela', k); t.className = 'tabela ' + YER[S.id].renk; t.innerHTML = `<span>${KISI[a].ad}<small>${KISI[a].rol}</small></span>`; await yuz3.goster(a, YUZ[a]).catch(() => { }); };
  const soyle = async ([a, m]) => { await portre(a); sor.replaceChildren(); dev.hidden = false; dev.focus({ preventScroll: true }); const y = yazdir(laf, m); await new Promise(r => { dev.onclick = () => { if (y.bitti()) r(); else y.bitir(); }; laf.onclick = () => y.bitir(); }); dev.hidden = true; };
  k.hidden = false; const ilk = !D.sorulan.includes(id);
  for (const s of ilk ? n.konus : n.konus.slice(-1)) await soyle(s);
  if (ilk) { D.sorulan.push(id); kaydet(); }
  for (; ;) {
    await portre(n.kisi); const eksik = n.sor.some((s, i) => s[2] && !D.sorulan.includes(id + i));
    const c = await new Promise(r => {
      sor.replaceChildren(...n.sor.map((s, i) => { const b = yap(`<button type="button" class="${D.sorulan.includes(id + i) ? 'sorulan' : ''}">${s[0]}</button>`); b.onclick = () => r(i); return b; }));
      const a = yap(`<button type="button" class="dugme acik ayril">${eksik ? 'Şimdilik ayrıl' : 'Teşekkür et ve ayrıl'}</button>`); a.onclick = () => r(-1); sor.append(a); $('button', sor).focus({ preventScroll: true });
    });
    Ses.cal('tik');
    if (c < 0) { k.hidden = true; sor.replaceChildren(); if (eksik) { bildir('elif', 'Ona önemli bir şeyi sormadık. Birazdan yeniden konuşalım.'); return false; } if (!D.nokta.includes(id)) gecir(SURE.gorusme); return true; }
    if (!D.sorulan.includes(id + c)) { D.sorulan.push(id + c); kaydet(); }
    for (const s of n.sor[c][1]) await soyle(s);
  }
}

/* ---------- sorular ---------- */
SORU.harf = { k: 'akil', tip: 'harf', b: 'Dokuz zarf, dokuz harf', belge: 'harfler', t: 'Harfleri zarf numaralarına göre sırala. İki sözcük çıkacak. Burak Hoca’nın son ders için seçtiği yer neresi?', ip: 'Harflerin üstündeki küçük sayılara bak: Birinci harf 1 numaralı zarftan geliyor.', ok: 'ESKİ VAGON! Peki ama hangi eski vagon? Bunu bilse bilse eski bir demir yolcu bilir.' };
BELGE.harfler = () => `<div class="b-form"><h4>Zarflardan çıkan harfler</h4><p>Burak Hoca, son dersin yerini harflere böldü, Ceyhan’a ve çevresine dağıttı. Dokuz zarfın dokuzunu da buldun.</p><table><tr><th>Zarf</th><th>Bulunduğu yer</th><th>Harf</th></tr>${[[1, 'Irmak kıyısı'], [2, 'Eski çarşı'], [3, 'Yılankale'], [4, 'Okul'], [5, 'Kervansaray'], [6, 'Anavarza'], [7, 'Sahaf Rıza'], [8, 'Tumlu Kalesi'], [9, 'Demir Köprü']].sort((a, b) => a[1].localeCompare(b[1], 'tr')).map(([n, y]) => `<tr><td>${n}</td><td>${y}</td><td>${HARF[n]}</td></tr>`).join('')}</table></div>`;
const OVGU = [['Aferin!', 'Çok iyi!', 'İşte bu!', 'Harika!'], ['Şimdi oldu.', 'Buldun!'], ['Pes etmedin, güzel.']], UYARI = ['Bir daha düşün.', 'Dikkatli oku.', 'Az kaldı.'];
const rast = a => a[Math.random() * a.length | 0];
const karistir = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const soruPuan = k => Math.max(10, ([100, 60, 30][k.y] ?? 10) - (k.ip ? 20 : 0));

function soruAc(qid, n) {
  return new Promise(son => {
    const q = SORU[qid], d = $('#belge'), k = D.soru[qid] ??= { y: 0, ip: 0, ok: 0 }, p = $('#sorupan'); let tamam = false;
    $('#masa').innerHTML = (n.resimOn ? `<img class="onresim" src="gorsel/${n.resimOn}.webp" alt="${n.ad}">` : '') + BELGE[q.belge](q);
    p.innerHTML = `<div class="baslik"><div><h2>${q.b}</h2><p class="konu">${KONU[q.k]}</p></div><button type="button" class="kapat" aria-label="Kapat">×</button></div><p class="soru">${q.t}</p><div class="alan"></div><div class="geri" aria-live="polite" hidden></div><div class="altsatir"></div>`;
    const alan = $('.alan', p), geri = $('.geri', p), alt = $('.altsatir', p);
    const kapat = () => { sesDur(); d.close(); }; $('.kapat', p).onclick = kapat; d.onclose = () => { d.onclose = null; sesDur(); son(tamam); };
    const goster = html => { geri.innerHTML = html; geri.hidden = false; geri.scrollIntoView({ block: 'nearest', behavior: SAKIN ? 'auto' : 'smooth' }); };
    const yanlis = m => { k.y++; gecir(SURE.yanlis); kaydet(); Ses.cal('yanlis'); goster(`<p class="el">${UYARI[Math.min(k.y - 1, 2)]}</p>${m ? `<p>${m}</p>` : ''}`); };
    const dogru = () => {
      if (k.ok) return; k.ok = 1; k.p = soruPuan(k); tamam = true; gecir(SURE.soru); Ses.cal('dogru'); $('.ipucu', p)?.remove(); $('.ipkutu', p)?.remove();
      if (q.zarf) D.harf[q.zarf] = HARF[q.zarf]; kaydet();
      goster(`<p class="el">${rast(OVGU[Math.min(k.y, 2)])}</p><p>${q.ok}</p><p class="kazanc">${q.zarf ? `<span class="pul">${HARF[q.zarf]}</span> Zarf ${q.zarf}, harfi ${HARF[q.zarf]}` : `+${k.p} puan`}</p>`);
      const b = yap('<button type="button" class="dugme">Devam</button>'); b.onclick = kapat; alt.replaceChildren(b); b.focus({ preventScroll: true });
    };
    if (k.ok) { tamam = true; alan.innerHTML = cevapYaz(q); goster(`<p>${q.ok}</p>`); const b = yap('<button type="button" class="dugme">Kapat</button>'); b.onclick = kapat; alt.append(b); }
    else {
      TUR[q.tip](q, alan, { dogru, yanlis, k });
      const i = yap('<button type="button" class="ipucu">Alya Duru’ya sor (20 puan eksilir)</button>');
      const ac = () => { i.replaceWith(yap(`<div class="ipkutu"><img src="gorsel/elif.webp" alt=""><p>${q.ip}</p></div>`)); }; alt.append(i);
      if (k.ip) ac(); else i.onclick = () => { k.ip = 1; gecir(SURE.ipucu); kaydet(); Ses.cal('tik'); ac(); };
    }
    Ses.cal('kagit'); d.showModal(); d.querySelector('.govde').scrollTop = 0; $('#masa').scrollTop = 0; p.scrollTop = 0;
    const sb = $('[data-ses]', d); if (sb) { sesBagla(sb); if (qid === 'q38' && D.ses && !k.ok) sb.click(); }
  });
}
const isaretli = m => m.replace(/\*([^*]+)\*/g, '<b class="kirmizi">$1</b>');
function cevapYaz(q) {
  if (q.tip === 'sec') return `<p class="cevap">Cevap: <b>${q.s[0][0]}</b></p>`;
  if (q.tip === 'belge') return `<p class="cevap">Cevap: <b>${q.s[0][1]}</b></p>`;
  if (q.tip === 'bul') return `<p class="isaret">${isaretli(q.m)}</p>`;
  if (q.tip === 'esle') return `<div class="esle">${q.e.map(([m, g]) => `<div class="dogru"><p>${m}</p><b>${q.g[g]}</b></div>`).join('')}</div>`;
  if (q.tip === 'nokta') return `<p class="isaret">${q.m.map((m, i) => m + (q.d[i] ? `<b class="kirmizi">${q.d[i]}</b>` : '')).join('')}</p>`;
  if (q.tip === 'sira') return `<ol class="cevap">${q.m.map(m => `<li>${m.split('|')[0]}</li>`).join('')}</ol>`;
  return `<p class="cevap">Cevap: <b>${q.kod || 'ESKİ VAGON'}</b></p>`;
}
const HF = 'ABCDEFGH';
const TUR = {
  sec(q, a, o) {
    const u = yap('<ol class="sik"></ol>');
    karistir(q.s).forEach(([m, neden, harf], i) => {
      const b = yap(`<li><button type="button"><span class="h">${HF[i]}</span><span>${m}</span>${harf ? `<span class="pul">${harf}</span>` : ''}</button></li>`), d = b.firstChild;
      d.onclick = () => {
        if (o.k.ok || d.disabled) return;
        if (m === q.s[0][0]) { d.classList.add('dogru'); d.insertAdjacentHTML('beforeend', KALEM.dogru); u.querySelectorAll('button').forEach(x => { x.disabled = true; }); o.dogru(); }
        else { d.disabled = true; d.classList.add('yanlis'); d.insertAdjacentHTML('beforeend', KALEM.yanlis); o.yanlis(neden); }
      }; u.append(b);
    }); a.append(u);
  },
  belge(q, a, o) {
    const u = yap('<div class="belgesec"></div>');
    karistir(q.s).forEach(([kod, ad, m, neden]) => {
      const d = yap(`<button type="button"><b>${ad}</b><span>${m}</span></button>`);
      d.onclick = () => {
        if (o.k.ok || d.disabled) return;
        if (kod === q.s[0][0]) { d.classList.add('dogru'); d.insertAdjacentHTML('beforeend', KALEM.dogru); u.querySelectorAll('button').forEach(x => { x.disabled = true; }); o.dogru(); }
        else { d.disabled = true; d.classList.add('yanlis'); d.insertAdjacentHTML('beforeend', KALEM.yanlis); o.yanlis(neden); }
      }; u.append(d);
    }); a.append(u);
  },
  bul(q, a, o) {
    const p = yap(`<p class="isaret ${q.belge === 'not' ? 'not' : ''}"></p>`); let kalan = (q.m.match(/\*/g) || []).length / 2;
    q.m.split(' ').forEach((w, i) => {
      const dg = w.includes('*'), [, bas, ic, sonu] = w.replace(/\*/g, '').match(/^([^\p{L}\d]*)(.*?)([^\p{L}\d]*)$/u), b = yap(`<button type="button">${bas}${ic}${sonu}</button>`);
      b.onclick = () => { if (o.k.ok || b.disabled) return; b.disabled = true; if (dg) { b.classList.add('bulundu'); if (!--kalan) o.dogru(); else Ses.cal('dogru'); } else { b.classList.add('degil'); o.yanlis(`“${ic}” aradığımız sözcüklerden biri değil.`); } };
      if (i) p.append(' '); p.append(b);
    }); a.append(p);
  },
  esle(q, a, o) {
    const kap = yap('<div class="esle"></div>'), sec = q.e.map(() => -1), sat = karistir(q.e.map((e, i) => i)), kutu = {};
    for (const i of sat) {
      const k = kutu[i] = yap(`<div><p>${q.e[i][0]}</p><div class="grup" role="group"></div></div>`);
      q.g.forEach((g, j) => { const b = yap(`<button type="button" aria-pressed="false">${g}</button>`); b.onclick = () => { if (o.k.ok || k.classList.contains('dogru')) return; sec[i] = j; k.classList.remove('hata'); [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', x === b)); d.disabled = sec.includes(-1); Ses.cal('tik'); }; $('.grup', k).append(b); });
      kap.append(k);
    }
    const d = yap('<button type="button" class="dugme" disabled>Kontrol et</button>');
    d.onclick = () => { let h = 0; q.e.forEach((e, i) => { const t = sec[i] === e[1]; h += !t; kutu[i].classList.toggle('dogru', t); kutu[i].classList.toggle('hata', !t); }); if (h) o.yanlis(`${h} satır yanlış grupta. Kırmızı çerçeveli olanlara yeniden bak.`); else { d.remove(); o.dogru(); } };
    a.append(kap, d);
  },
  nokta(q, a, o) {
    const p = yap('<p class="isaret"></p>'), ss = [];
    q.m.forEach((m, i) => { p.append(m); if (q.d[i]) { const s = yap(`<select aria-label="${i + 1}. boşluk"><option value=""></option>${q.g.map(g => `<option>${g}</option>`).join('')}</select>`); s.onchange = () => { s.classList.remove('hata'); d.disabled = ss.some(x => !x.value); }; ss.push(s); p.append(s); } });
    const d = yap('<button type="button" class="dugme" disabled>Kontrol et</button>');
    d.onclick = () => { let h = 0; ss.forEach((s, i) => { const t = s.value === q.d[i]; h += !t; s.classList.toggle('dogru', t); s.classList.toggle('hata', !t); s.disabled = t; }); if (h) o.yanlis(`${h} işaret yerine uymuyor.`); else { d.remove(); o.dogru(); } };
    a.append(p, d);
  },
  sira(q, a, o) {
    let s; do s = karistir(q.m.map((m, i) => i)); while (s.every((v, i) => v === i)); const u = yap('<ol class="sira"></ol>'), d = yap('<button type="button" class="dugme">Kontrol et</button>');
    const ciz = (od, yon) => {
      u.replaceChildren(...s.map((v, i) => {
        const [m, z] = q.m[v].split('|'), l = yap(`<li><span class="no">${i + 1}</span><span><b>${m}</b><small>${z}</small></span><span class="yon"><button type="button" aria-label="Yukarı al: ${m}">${simge('yukari')}</button><button type="button" aria-label="Aşağı al: ${m}">${simge('asagi')}</button></span></li>`);
        l.querySelectorAll('button').forEach((b, j) => { const h = i + (j ? 1 : -1); b.disabled = h < 0 || h >= s.length || !!o.k.ok; b.onclick = () => { [s[i], s[h]] = [s[h], s[i]]; Ses.cal('tik'); ciz(h, j); }; }); return l;
      })); if (od != null) { const b = u.children[od].querySelectorAll('button'); (b[yon].disabled ? b[1 - yon] : b[yon]).focus({ preventScroll: true }); }
    }; ciz();
    d.onclick = () => { let h = 0; s.forEach((v, i) => { const t = v === i; h += !t; u.children[i].classList.add(t ? 'dogru' : 'hata'); }); if (h) o.yanlis('Kırmızı çerçeveli olaylar yanlış sırada.'); else { d.remove(); o.dogru(); u.querySelectorAll('button').forEach(b => { b.disabled = true; }); } };
    a.append(u, d);
  },
  kilit(q, a, o) {
    const v = [0, 0], kap = yap('<div class="kilit-kutu"></div>'), d = yap('<button type="button" class="dugme">Kilidi aç</button>');
    ['Geçmiş', 'Gelecek'].forEach((ad, i) => {
      const t = yap(`<div class="tek"><span>${ad}</span><button type="button" aria-label="${ad} sayısını artır">${simge('yukari')}</button><output aria-live="polite">0</output><button type="button" aria-label="${ad} sayısını azalt">${simge('asagi')}</button></div>`), [b1, b2] = t.querySelectorAll('button');
      const dn = k => { if (o.k.ok) return; v[i] = (v[i] + k + 10) % 10; $('output', t).textContent = v[i]; Ses.ton(1400, .03, .06, 'square'); }; b1.onclick = () => dn(1); b2.onclick = () => dn(-1); kap.append(t);
    });
    d.onclick = () => { if (v.join('') === q.kod) { Ses.cal('kilit'); d.remove(); o.dogru(); } else o.yanlis(v[0] !== 3 ? 'Kilit açılmadı. Geçmiş zamanlı fiilleri yeniden say.' : 'İlk rakam doğru! Gelecek zamanlı fiilleri yeniden say.'); };
    a.append(kap, d);
  },
  harf(q, a, o) {
    const kap = yap('<div class="harfbul"><div class="yuva"></div><div class="taslar"></div></div>'), yv = $('.yuva', kap), ts = $('.taslar', kap), dizi = Array(9).fill(0), tas = {}, d = yap('<button type="button" class="dugme" disabled>Kontrol et</button>');
    const ciz = () => { [...yv.children].forEach((b, i) => { b.textContent = dizi[i] ? HARF[dizi[i]] : ''; b.classList.toggle('dolu', !!dizi[i]); b.setAttribute('aria-label', `${i + 1}. yer: ${dizi[i] ? HARF[dizi[i]] : 'boş'}`); }); for (const n in tas) tas[n].disabled = dizi.includes(+n); d.disabled = dizi.includes(0); };
    for (let i = 0; i < 9; i++) { const b = yap('<button type="button"></button>'); b.onclick = () => { if (!o.k.ok) { dizi[i] = 0; ciz(); } }; if (i === 3) b.style.marginRight = 'clamp(9px,2.6vw,28px)'; yv.append(b); }
    for (const n of karistir([1, 2, 3, 4, 5, 6, 7, 8, 9])) { const b = tas[n] = yap(`<button type="button" aria-label="Zarf ${n}, harf ${HARF[n]}"><small>${n}</small>${HARF[n]}</button>`); b.onclick = () => { const i = dizi.indexOf(0); if (i >= 0) { dizi[i] = n; Ses.cal('tik'); ciz(); } }; ts.append(b); }
    ciz(); d.onclick = () => { if (dizi.map(n => HARF[n]).join('') === 'ESKİVAGON') { d.remove(); ts.remove(); o.dogru(); } else o.yanlis('Bu sıralamadan anlamlı iki sözcük çıkmıyor. Çıkarmak istediğin harfe dokun.'); };
    a.append(kap, d);
  }
};

/* ses kaydı: varsa gerçek dosya çalar */
function sesDur() { if (Ses.kayit) { Ses.kayit.pause(); Ses.kayit = null; } }
function sesBagla(b) {
  const c = [...b.querySelectorAll('i')], sr = $('.t-sure', b);
  b.onclick = () => {
    if (Ses.kayit) { sesDur(); b.classList.remove('caliyor'); return; }
    const a = Ses.kayit = new Audio(`ses/${b.dataset.ses}.mp3`); b.classList.add('caliyor');
    a.ontimeupdate = () => { const f = a.currentTime / (a.duration || 1); c.forEach((x, i) => x.classList.toggle('gecti', i / c.length < f)); sr.textContent = `0.${String(Math.floor(a.currentTime)).padStart(2, '0')}`; };
    a.onended = () => { b.classList.remove('caliyor'); Ses.kayit = null; }; a.play().catch(() => { b.classList.remove('caliyor'); Ses.kayit = null; const d = b.parentNode.querySelector('details'); if (d) d.open = true; });
  };
}

/* ---------- komutana cevap ---------- */
const DEGIL = {
  nejat: 'Nejat Bey ziyaretçiyi sakladı, bu yanlıştı. Ama yazılarında o üç yanlış yok ve cip de onun değil.',
  riza: 'Rıza Bey sırrı ağzından kaçırdı ve para aldı. Ama “hâlâ” ve “er geç” sözlerini doğru yazıyor; notu o yazmadı.',
  selin: 'Selin Hanım cuma günü kapanışa kadar Adana Müzesi’ndeydi. Kamera kayıtları bunu doğruladı.',
  haluk: 'Haluk Erdem o saatlerde Mersin’de müzayededeydi. Mektubunda da yazım yanlışı yoktu.'
};
function sucla() {
  return new Promise(son => {
    const d = $('#suc'), ic = $('.ic', d); let tamam = false; d.onclose = () => { d.onclose = null; son(tamam); };
    const adim1 = () => {
      ic.innerHTML = `<div class="baslik"><h2>“Kimi arıyoruz?”</h2><button type="button" class="kapat" aria-label="Kapat">×</button></div><p>Komutan telsizden cevabını bekliyor. Burak Hoca’yı buraya kim getirdi?</p><div class="supheliler"></div><div class="geri" aria-live="polite" hidden></div>`;
      $('.kapat', ic).onclick = () => d.close(); const g = $('.geri', ic);
      for (const id of karistir(Object.keys(KISI).filter(k => KISI[k].supheli))) {
        const b = yap(`<button type="button"><img src="gorsel/${id}.webp" alt=""><b>${KISI[id].ad}</b></button>`);
        b.onclick = () => { if (id === 'kaan') { Ses.cal('dogru'); adim2(); } else { b.classList.add('elendi'); b.disabled = true; D.sucYanlis = (D.sucYanlis || 0) + 1; gecir(SURE.yanlis); kaydet(); Ses.cal('yanlis'); g.hidden = false; g.innerHTML = `<p class="el">Bir daha düşün.</p><p>${DEGIL[id]}</p>`; } }; $('.supheliler', ic).append(b);
      }
    };
    const adim2 = () => {
      let bul = 0; ic.innerHTML = `<div class="baslik"><h2>“Elinizde ne var?”</h2><button type="button" class="kapat" aria-label="Kapat">×</button></div><p>Kaan Vural’ı bu olaya doğrudan bağlayan <b>üç kanıt</b> seç.</p><div class="kanitsec"></div><div class="geri" aria-live="polite" hidden></div>`;
      $('.kapat', ic).onclick = () => d.close(); const g = $('.geri', ic);
      for (const id of D.kanit) {
        const k = KANIT[id], b = yap(`<button type="button" aria-pressed="false"><b>${k.ad}</b><span>${k.t}</span></button>`);
        b.onclick = () => {
          if (b.disabled || bul >= 3) return; b.disabled = true;
          if (k.guc) { bul++; b.classList.add('kabul'); b.setAttribute('aria-pressed', 'true'); Ses.cal('kanit'); g.hidden = false; g.innerHTML = `<p class="el">${bul < 3 ? `${bul} kanıt tamam.` : 'Bu üç kanıt yeter!'}</p>`; if (bul === 3) { tamam = true; const x = yap('<button type="button" class="dugme">Harekete geç</button>'); x.onclick = () => d.close(); g.append(x); x.focus(); g.scrollIntoView({ block: 'nearest' }); } }
          else { b.classList.add('red'); D.sucYanlis = (D.sucYanlis || 0) + 1; gecir(SURE.yanlis); kaydet(); Ses.cal('yanlis'); g.hidden = false; g.innerHTML = `<p class="el">Bu yetmez.</p><p>${k.neden}</p>`; g.scrollIntoView({ block: 'nearest' }); }
        }; $('.kanitsec', ic).append(b);
      }
    };
    adim1(); d.showModal();
  });
}

/* ---------- son ders ---------- */
async function sonDers() {
  D.bulunma = D.bulunma || D.t; kaydet();
  await karart(() => { $('#sahne').hidden = true; D.t = 2 * 1440 + 540; D.yer = 'son'; saatGoster(); }, 'Pazartesi, 09.00'); await sonSahne();
}
async function sonSahne() {
  S = { id: 'son', i: 0, mesgul: true }; $('#ust').classList.add('sahnede'); $('#sahne').hidden = false; $('#hedef').hidden = true;
  const dg = (x, y, ad, c) => ({ id: ad, tur: 'aday', x, y, ad, is: async () => { if (typeof c === 'string') { D.sonYanlis = (D.sonYanlis || 0) + 1; Ses.cal('yanlis'); bildir('burak2', c); } else await c(); } });
  const y = ADAY; YER.son.sahne[0].nokta = [
    dg(...y.tahta, 'Yazı tahtası', 'Tahta silinir. Kartpostalda duran bir saatten söz ettim.'), dg(...y.masa, 'Öğretmen masası', 'Masam mı? Orada yalnızca kırmızı kalemlerim var.'),
    dg(...y.pencere, 'Pencere', 'Pencereden şehir görünür. Ama ben “her gün dünyaya giden” çocuklardan söz ettim.'), dg(...y.sira, 'Sıralar', 'Sıralarda çocuklar oturur. Dünyaya ise nereden giderler?'),
    dg(...y.kitaplik, 'Sınıf kitaplığı', async () => {
      S.mesgul = true; Ses.cal('dogru'); D.son = true; kaydet(); await anlat([['defne', 'Hocam, burada! Sözlüklerin arasındaymış!']]);
      await incele('Raycı Halil’in cönkü', 'Burak Hoca, yüz yıldan eski sayfaları ilk kez 7-B’nin önünde çeviriyor.', 'conk');
      await anlat([['burak2', 'İşte dokuz harfin gösterdiği eski vagon! Bu raflar bir zamanlar raylarda yol alıyordu, bu saat bir garın saatiydi. Demir yolu burada sustu. Ama siz her gün bu raftan dünyaya gidiyorsunuz.'], ['burak2', 'Kaan o sözü duydu ama düşünmedi. Siz okudunuz, düşündünüz ve buldunuz. Son dersimiz buydu.']]);
      sonEkran();
    })];
  await sahneKur(0); if (D.son) return sonEkran(); await anlat(YER.son.giris); S.mesgul = false;
}
function sonEkran() {
  $('#bildir').replaceChildren();
  const kon = {}; let top = 0, en = 0; for (const q in SORU) { const k = D.soru[q]; if (!k?.ok) continue; const a = kon[SORU[q].k] ??= { p: 0, n: 0 }; a.p += k.p; a.n++; top += k.p; en += 100; }
  const yz = Math.max(0, Math.round((top - (D.sucYanlis || 0) * 20) / (en || 1) * 100)), rut = yz >= 90 ? 'Dil Dedektifi' : yz >= 75 ? 'Başdedektif' : yz >= 50 ? 'Dedektif' : 'Çaylak Dedektif', gun = (D.bulunma || D.t) - 485;
  const e = $('#son'), l = Object.entries(kon).map(([k, a]) => [KONU[k], Math.round(a.p / a.n), a.n]).sort((a, b) => a[1] - b[1]), z = l.filter(x => x[1] < 70);
  e.innerHTML = `<div class="kapak" style="background-image:url(gorsel/conk.webp)"><h1>Son ders bitti.</h1></div>
    <div class="bant"><div class="iki"><div class="metin"><p>Raycı Halil’in cönkü o gün 7-B’nin ellerinden müzeye teslim edildi, kervansaraydaki serginin ilk vitrinine kondu. İsmail Dayı en ön sırada oturuyordu. Defne defteri açtı ve ilk türküyü okudu. İsmail Dayı, dedesinin sesini ilk kez duydu.</p><p>Kaan Vural hakkında soruşturma açıldı, programı yayından kaldırıldı. Nejat Tunç sakladıklarını emniyette bir bir anlattı, gezi otobüsü için 7-B’den para almadı. Rıza Bey aldığı parayı müzeye bağışladı.</p><p>Burak Hoca salı sabahı yine ilk derse girdi. Tahtada tek bir cümle vardı: “Dikkatli okuyan, iz sürer.”</p></div>
    <div class="siir">${TURKU.map(x => x || '&nbsp;').join('<br>')}</div></div>
    <section class="karne"><div class="bas"><p>${unvan()}<b>${rut}</b></p><p>Başarı<b>%${yz}</b></p><p>Burak Hoca’yı bulma süren<b>${Math.floor(gun / 1440) ? Math.floor(gun / 1440) + ' gün ' : ''}${Math.floor(gun % 1440 / 60)} saat</b></p></div>
    <h2>Konu karnen</h2><ul>${l.map(([k, p]) => `<li class="${p < 70 ? 'zayif' : ''}"><span>${k}</span><span class="cubuk"><i style="width:${p}%"></i></span><span>%${p}</span></li>`).join('')}</ul>
    <p>${z.length ? `Tekrar etmen gereken konular: <b>${z.map(x => x[0]).join(', ')}</b>.` : 'Bütün konularda çok iyisin. Burak Hoca seninle gurur duyardı.'}</p></section>
    <div class="altsatir"><button type="button" class="dugme yeniden">Yeniden oyna</button><button type="button" class="dugme acik kunyeac">Kaynaklar ve künye</button></div></div>`;
  e.hidden = false; e.scrollTop = 0; $('#sahne').hidden = true; Ses.ortam('sinif'); $('.yeniden', e).onclick = () => { bastan(); }; $('.kunyeac', e).onclick = () => dosyaAc('kunye'); D.son = true; kaydet();
}

/* ---------- dosya ---------- */
function kanitEkle(id) { if (D.kanit.includes(id)) return; D.kanit.push(id); rozet(); setTimeout(() => { Ses.cal('kanit'); bildir('simge', `<b>Yeni kanıt</b>${KANIT[id].ad}`, simge('dosya')); }, 250); }
function rozet() { const b = $('#b-dosya'); b.innerHTML = simge('dosya') + (D.kanit.length ? `<i>${D.kanit.length}</i>` : ''); b.setAttribute('aria-label', `Dosyayı aç, ${D.kanit.length} kanıt`); }
function mesaj(m) { if (D.mesaj.some(x => x.m === m)) return; D.mesaj.push({ t: D.t, m }); bildir('elif', m, null, 9000); }
function bildir(kim, m, svg, sure = 5200) {
  const d = yap(`<div>${kim === 'simge' ? svg : `<img src="gorsel/${kim}.webp" alt="">`}<span>${kim === 'simge' ? '' : `<b>${KISI[kim].ad}</b>`}${m}</span></div>`), k = $('#bildir'); while (k.children.length > 2) k.firstChild.remove(); k.append(d); setTimeout(() => d.remove(), sure);
}
function dosyaAc(sekme = 'kanit') {
  const d = $('#dosya'), ic = $('.icerik', d), SEK = { kanit: 'Kanıtlar', zarf: 'Zarflar', kisi: 'Kişiler', mesaj: 'Mesajlar', kunye: 'Künye' };
  const goster = s => {
    $('header', d).innerHTML = `<h2>Soruşturma dosyası</h2><button type="button" class="kapat" aria-label="Kapat">×</button><nav role="tablist">${Object.entries(SEK).map(([k, a]) => `<button type="button" role="tab" data-s="${k}" aria-selected="${k === s}">${a}</button>`).join('')}</nav>`;
    $('.kapat', d).onclick = () => d.close(); d.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { goster(b.dataset.s); $(`[data-s=${b.dataset.s}]`, d).focus(); }; });
    const kisi = [...new Set(['burak', 'elif', ...D.sorulan.map(x => hepsi(x.split('.')[0]).find(n => nk(x.split('.')[0], n) === x)?.kisi).filter(Boolean)])].filter(k => k !== 'burak2');
    ic.innerHTML = {
      kanit: () => D.kanit.length ? `<div class="kanitlar">${D.kanit.map(k => `<div class="kanit"><b>${KANIT[k].ad}</b><p>${KANIT[k].t}</p><small>${YER[KANIT[k].yer].ad}</small></div>`).join('')}</div>` : '<p>Henüz kanıt yok. İlk kanıtı okulda bulacaksın.</p>',
      zarf: () => `<div class="harfler">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<div class="${D.harf[i] ? 'var' : ''}"><small>${i}</small>${D.harf[i] || ''}</div>`).join('')}</div><p>Burak Hoca dokuz yere dokuz zarf bıraktı. Her sorunun doğru seçeneğinde bir harf var. Harfler zarf numarasına göre dizilince son dersin yeri ortaya çıkacak.</p>`,
      kisi: () => `<div class="kisiler">${kisi.map(k => `<div class="kisi"><img src="gorsel/${k}.webp" alt=""><b>${KISI[k].ad}</b><small>${KISI[k].rol}</small></div>`).join('')}</div>`,
      mesaj: () => D.mesaj.length ? `<div class="mesajlar">${D.mesaj.map(x => `<p><small>Alya Duru, ${GUN[Math.floor(x.t / 1440)]} ${saatYaz(x.t)}</small>${x.m}</p>`).join('')}</div>` : '<p>Henüz mesaj yok. Alya Duru yeni bir şey öğrenince buraya yazacak.</p>',
      kunye: () => `<div class="kunye">${KUNYE}<div class="altsatir"><button type="button" class="dugme acik sifir">Oyunu baştan başlat</button></div></div>`
    }[s](); ic.scrollTop = 0;
    const z = $('.sifir', ic); if (z) z.onclick = () => { if (z.dataset.e) { d.close(); bastan(); } else { z.dataset.e = 1; z.textContent = 'Emin misin? İlerlemen silinecek'; } };
  };
  goster(sekme); Ses.cal('kagit'); d.showModal();
}

/* ---------- açılış ---------- */
function bastan() { const s = D.ses; D = YENI(); D.ses = s; kaydet(); $('#son').hidden = true; $('#sahne').hidden = true; $('#ust').hidden = true; $('#ust').classList.remove('sahnede'); S = null; rozet(); acilis(); }
function acilis() {
  const a = $('#acilis'), b = $('#basla'); a.hidden = false; a.style.opacity = 1; $('#hedef').hidden = true; for (const id in pinler) pinler[id].remove(); pinler = {}; ben?.remove(); ben = null;
  harita.setView([37.0302, 35.8152], innerWidth < 700 ? 15.5 : 16, { animate: false }); $('#gok').style.opacity = .28;
  if (!D.basladi) setTimeout(() => karoHazirla(...GIRIS[0]), 1500);
  if (D.basladi) {
    b.innerHTML = `<button type="button" class="dugme">Kaldığın yerden devam et</button><button type="button" class="dugme acik">Baştan başla</button>`; const [x, y] = b.children;
    x.onclick = () => { Ses.kur(); kapat(); if (D.son || (D.yer === 'son')) { $('#ust').hidden = false; saatGoster(); sonSahne(); } else if (bittiMi('belemedik')) sonDers(); else oyna(true); };
    y.onclick = () => { if (y.dataset.e) bastan(); else { y.dataset.e = 1; y.textContent = 'Emin misin? İlerlemen silinecek'; } };
  } else {
    b.innerHTML = '<label>Adın (istersen)<input maxlength="18" autocomplete="off" spellcheck="false"></label><button type="button" class="dugme">Göreve başla</button>';
    const g = $('input', b), baslat = () => { D.ad = g.value.trim().replace(/[<>&"]/g, ''); D.basladi = true; kaydet(); Ses.kur(); kapat(); giris(); }; $('button', b).onclick = baslat; g.onkeydown = e => { if (e.key === 'Enter') baslat(); };
  }
  function kapat() { a.style.opacity = 0; setTimeout(() => { a.hidden = true; }, SAKIN ? 0 : 800); }
}
const GIRIS = [[[37.05, 35.79], 10.5], [KOORD.kopru, 17.5], [[37.04, 35.79], 12], [KOORD.okul, 17]];
async function giris() {
  const g = $('#girisyazi'); saatGoster(); let atla = false;
  const s = [`Günaydın ${unvan()}. Ben komiser yardımcısı Alya Duru. Ceyhan’da bir öğretmen kayboldu.`, 'Burak Hoca, Türkçe öğretmeni. Telefonu dün akşam 19.34’te burada, Demir Köprü’nün başında kapandı. O saatten beri haber yok.',
    'Pazartesi günü 7-B’yle özel bir son ders yapacaktı. Bunun için Ceyhan’da ve çevresinde dokuz yere zarf bırakmış. Her zarfta bir Türkçe sorusu var.', 'Onu bulmak için onun gibi okumamız gerekiyor. Önce okuldan başlayalım.'];
  Ses.ortam('sehir'); g.hidden = false;
  for (const [i, m] of s.entries()) {
    if (atla) break; const [yer, z] = GIRIS[i]; if (GIRIS[i + 1]) karoHazirla(...GIRIS[i + 1]); const en = Math.max(z, harita.getMinZoom()); SAKIN ? harita.setView(yer, en, { animate: false }) : harita.flyTo(yer, en, { duration: 2.4 });
    g.innerHTML = `<div class="kim"><img src="gorsel/elif.webp" alt="">Alya Duru</div><p></p><div class="sira1"><button type="button" class="dugme">Devam</button><button type="button" class="dugme sade">Girişi geç</button></div>`; const [d, x] = g.querySelectorAll('button'); d.focus({ preventScroll: true });
    const y = yazdir($('p', g), m, 40); await new Promise(r => { d.onclick = () => { if (y.bitti()) r(); else y.bitir(); }; x.onclick = () => { atla = true; y.bitir(); r(); }; });
  }
  g.hidden = true; oyna();
}
function oyna(devam) { $('#ust').hidden = false; saatGoster(); rozet(); sesDugme(); pinleriCiz(); odakla(devam); hedefYaz(); Ses.ortam('sehir'); }
function sesDugme() { const b = $('#b-ses'); b.innerHTML = simge(D.ses ? 'ses' : 'sessiz'); b.setAttribute('aria-label', D.ses ? 'Sesi kapat' : 'Sesi aç'); }

/* ---------- çizim döngüsü ---------- */
let kirpma = { t: 1500, a: 0 };
function dongu(t) {
  requestAnimationFrame(dongu); if (document.hidden) return; const pencere = document.querySelector('dialog[open]');
  if (!$('#konus').hidden && !pencere) {
    const k = kirpma; if (t > k.t + 190) { k.t = t + 2200 + Math.random() * 3600; if (Math.random() < .15) k.t = t + 160; }
    const f = (t - k.t) / 190; yuz3.kirp = f > 0 && f < 1 && !SAKIN ? Math.sin(Math.PI * f) ** .7 : 0;
    const h = konusuyor && !SAKIN ? Math.max(0, .42 + .38 * Math.sin(t * .0171) + .3 * Math.sin(t * .0293 + 1) - .22 * Math.sin(t * .0061)) : 0; yuz3.agiz += (h - yuz3.agiz) * .32; if (yuz3.agiz < .01) yuz3.agiz = 0;
    yuz3.ciz();
  } else if (!$('#sahne').hidden && !pencere && sahne3.im) {
    sahne3.ciz(); const w = sahne3.o.w / sahne3.o.k, h = sahne3.o.h / sahne3.o.k;
    for (const r of S?.dugme || []) {
      const [d, n] = r, [x, y] = sahne3.yer(n.x / 100, n.y / 100), g = r[2] ??= d.lastChild.offsetWidth / 2 + 6; d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; d.style.visibility = x < 8 || x > w - 8 || y < 8 || y > h - 8 ? 'hidden' : '';
      const k = Math.round(x < g ? g - x : x > w - g ? w - g - x : 0); if (k !== r[3]) { r[3] = k; d.lastChild.style.setProperty('--kay', k + 'px'); }
    }
  }
}
function bakisBagla() {
  const b = $('#bak'); let s = null;
  b.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; s = { x: e.clientX, y: e.clientY, o: [...sahne3.hedefOrta] }; b.setPointerCapture(e.pointerId); b.style.cursor = 'grabbing'; });
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); if (e.pointerType === 'mouse') sahne3.fare = [((e.clientX - r.left) / r.width - .5) * 2, ((e.clientY - r.top) / r.height - .5) * 2]; const m = sahne3.o; if (s && m) sahne3.bak(s.o[0] - (e.clientX - s.x) * m.k / m.s / (m.px || 1), s.o[1] - (e.clientY - s.y) * m.k / m.s / (m.py || 1)); });
  for (const o of ['pointerup', 'pointercancel']) b.addEventListener(o, () => { s = null; b.style.cursor = ''; });
  $('#konus .yuz').addEventListener('pointermove', e => { if (e.pointerType === 'mouse') yuz3.fare = [(e.offsetX / e.target.clientWidth - .5) * 2, (e.offsetY / e.target.clientHeight - .5) * 2]; });
  b.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') sahne3.bak(sahne3.hedefOrta[0] - .3); if (e.key === 'ArrowRight') sahne3.bak(sahne3.hedefOrta[0] + .3); });
}

function start(veri) {
  D = veri?.s === 2 ? veri : oku() || YENI(); Ses.acik = D.ses;
  haritaKur(); sahne3 = new Derin($('#bak canvas')); yuz3 = new Derin($('#konus canvas')); yuz3.guc = .02; yuz3.yak = 1.06;
  rozet(); sesDugme(); bakisBagla();
  $('#b-dosya').onclick = () => dosyaAc(); $('#b-ses').onclick = () => { D.ses = !D.ses; Ses.ayarla(D.ses); sesDugme(); kaydet(); };
  $('#cikis').onclick = () => { if (!S?.mesgul) { Ses.cal('tik'); sahneKapat(); } };
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d && d.id === 'dosya') d.close(); }));
  acilis(); requestAnimationFrame(dongu); window.claude?.hot?.snapshot?.(() => D);
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
