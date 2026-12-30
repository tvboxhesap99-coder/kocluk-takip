// Koçluk Takip · koç araçları
// Yalnızca öğretmen girişinde yüklenir (index.html → kocYukle); ziyaretçi, öğrenci ve veli bu dosyayı indirmez.
// 1) Optik Analiz'den gelen denemeyi alma  2) gelecek haftanın plan taslağı  3) Bugün sayfasından onay  4) veliye haftalık mesaj
// 5) başvuruya hazır cevap  6) aylık koçluk raporu  7) deneme sonrası telafi testi
// 8) yedekten geri dönme denemesi  9) veliye kılavuz mesajı
window.KT_KocKur = function (B) {
  if (window.KT_Koc) return;
  const { S, fs, $, esc, trTarih, f1, gunEkle, bugun, ogrenci, ogrAc, secDers, denemeler, calismalar, konuIstat, ciz, durumYaz, hataMetni, msOf, adSade, dersAd, toplamNet, planKalemleri, haftaKaydiHam, etBenzer, bekleyenler, istekKart, sdSiniflar, sdSonuclar, sdPuan, sdYayinla, sdYayinYaz, skAyar, skYayinda, skYenile, CZ_GUN, czBuHafta, czBugunGun, czHaftaSon, czGirisSon, czProgram, czHaftaDoc, czGunDoc, czGunProg, czDurum, czToplam, czOzet, czSay, czDers, czGirisOku, net, api, haftaBas, czBugun, yedekTopla, canlan, YEDEK_GERI, AY, kadTemiz, ePosta, ogrtKad, yeniSifre, hesapListesi, cevrimici, sonGorulmeMetni, durumNokta, hesapSil } = B; // index.html'den gelen ortak işlevler
  const DAKIKA = 60000, kisa = t => trTarih(t).slice(0, 5), ilkAd = o => String(o.ad || '').split(' ')[0];
  const AY_AD = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const aralik = h => { const [, a, g] = h.split('-').map(Number), [, a2, g2] = gunEkle(h, 6).split('-').map(Number); return a === a2 ? `${g}–${g2} ${AY_AD[a - 1]}` : `${g} ${AY_AD[a - 1]} – ${g2} ${AY_AD[a2 - 1]}`; };
  const wa = m => 'https://wa.me/?text=' + encodeURIComponent(m);
  const damga = () => firebase.firestore.FieldValue.serverTimestamp();
  const stil = document.createElement('style');
  stil.textContent = `.kc-kart{border:1.5px solid color-mix(in srgb,var(--teal) 45%,var(--line));margin-bottom:16px}
.kc-neden{margin:10px 0 14px;padding-left:18px}.kc-neden li{margin:5px 0;font-size:14px}
.kc-prog textarea,.kc-mesaj{border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--paper);color:var(--ink);resize:vertical}.kc-prog textarea{width:100%;font:inherit;font-size:14px}.kc-prog input[type=text]{width:100%;min-height:40px}.kc-gun.degisti{border-left:4px solid var(--teal);padding-left:10px}
.kc-hd{display:grid;gap:8px;margin:14px 0}.kc-hd input{width:100%;min-height:40px}
.kc-alt{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0 0}.kc-alt button,.kc-alt .btn-teal,.kc-gd button{min-height:44px}
.kc-gd{border:1px solid var(--line);border-radius:10px;padding:0 12px;margin-top:8px}.kc-gd>summary{cursor:pointer;padding:11px 0;font-weight:600}.kc-gd[open]{padding-bottom:12px}
.kc-mesaj{width:100%;font:15px/1.6 Inter,sans-serif;margin:10px 0}.kc-form{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}.kc-form label{flex:1 1 200px}.kc-form input,.kc-form select{width:100%;min-height:44px}
.kc-link{display:inline-flex;align-items:center;padding:7px 14px;border-radius:8px;text-decoration:none}
.kc-secim{display:flex;gap:10px;align-items:flex-start;margin:10px 0}.kc-secim input{margin-top:4px;flex:none}
.tp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin:12px 0}
.tp-kutu{border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--paper)}
.tp-kutu h3{margin:0 0 6px;font-size:14.5px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.tp-satir{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:6px;font-size:13.5px}
.tp-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:12px 0}
.tp-form label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}
.tp-form input,.tp-form select{width:100%;min-height:42px}`;
  document.head.appendChild(stil);

  // ---------- 1) Optik Analiz'den gelen deneme ----------
  // Optik Analiz siteyi yeni sekmede açar; sonuçlar iki pencere arasında aktarılır, adres çubuğuna ya da başka bir sunucuya yazılmaz.
  const YEREL = /^http:\/\/(127\.0\.0\.1|localhost)(:\d{2,5})?$/;
  const sinifAn = s => String(s || '').toLocaleUpperCase('tr').replace(/[^0-9A-ZÇĞİÖŞÜ]/g, '');
  function temizle(v) {
    if (!v || typeof v !== 'object') return null;
    const soru = +v.soru, anahtar = String(v.anahtar || '').toUpperCase();
    if (!Number.isInteger(soru) || soru < 1 || soru > 120 || !/^\d{4}-\d{2}-\d{2}$/.test(v.tarih) || !new RegExp(`^[A-E]{${soru}}$`).test(anahtar) || !Array.isArray(v.siniflar)) return null;
    const metin = (x, n) => String(x == null ? '' : x).slice(0, n), harf = new RegExp(`^[A-E-]{${soru}}$`);
    const siniflar = v.siniflar.slice(0, 12).map(s => ({
      ad: metin(s.ad, 20), satirlar: (Array.isArray(s.satirlar) ? s.satirlar : []).slice(0, 80).map(r => {
        const no = String(r.no || '').replace(/\D/g, '').slice(0, 6); if (!no) return null;
        const t = { no: String(+no), ad: metin(r.ad, 80) };
        if (typeof r.c === 'string' && harf.test(r.c)) return { ...t, c: r.c };
        const d = +r.d, y = +r.y; return Number.isInteger(d) && Number.isInteger(y) && d >= 0 && y >= 0 && d + y <= soru ? { ...t, d, y } : null;
      }).filter(Boolean)
    })).filter(s => s.satirlar.length);
    if (!siniflar.length) return null;
    return { id: metin(v.id, 40), ad: metin(v.ad, 80).replace(/\s*\(optik\)\s*$/i, ''), tarih: v.tarih, soru, anahtar, siniflar,
      konular: Array.isArray(v.konular) && v.konular.length === soru ? v.konular.map(x => metin(x, 120).trim()) : [], uyarilar: (Array.isArray(v.uyarilar) ? v.uyarilar : []).slice(0, 6).map(x => metin(x, 200)) };
  }
  let bekleyen = null;
  if (window.opener && /[?&]aktar=1/.test(location.search)) {
    const sor = () => { if (S.aktar || !window.opener || window.opener.closed) { clearInterval(bekleyen); return; } window.opener.postMessage({ tur: 'kt-aktar-hazir' }, '*'); };
    addEventListener('message', e => {
      if (e.source !== window.opener || !YEREL.test(e.origin) || !e.data || e.data.tur !== 'kt-aktar-veri' || S.rol !== 'ogretmen' || S.aktar) return;
      const v = temizle(e.data.veri); clearInterval(bekleyen);
      e.source.postMessage({ tur: 'kt-aktar-alindi', tamam: !!v }, e.origin);
      S.aktar = v ? { v, sure: '24' } : { hata: 'Optik Analiz\'den gelen dosya okunamadı. Denemenin cevap anahtarı ve öğrenci cevapları tam mı, kontrol edip yeniden gönder.' };
      try { history.replaceState(null, '', location.pathname + '#sinifsonuc'); } catch (x) { }
      ciz(); scrollTo({ top: 0 });
    });
    bekleyen = setInterval(sor, 700); sor(); setTimeout(() => clearInterval(bekleyen), 5 * DAKIKA);
  }
  // Gelen listeyi sitedeki sınıf listeleriyle eşleştirir
  function esle(v) {
    const satirlar = {}, gecen = [], yok = [], fark = [], sinifYok = [];
    for (const s of v.siniflar) {
      const hedef = sdSiniflar().find(x => sinifAn(x.ad) === sinifAn(s.ad)); if (!hedef) { sinifYok.push(s); continue; }
      const L = new Map((hedef.ogrenciler || []).map(o => [String(+o.no), o])), al = [];
      for (const r of s.satirlar) {
        const o = L.get(r.no); if (!o) { yok.push(`${s.ad} · ${r.no} ${r.ad}`); continue; }
        if (r.ad && adSade(r.ad) !== adSade(o.ad)) fark.push(`${s.ad} · ${r.no}: Optik Analiz'de ${r.ad}, sitede ${o.ad}`);
        al.push(r.c != null ? { no: r.no, c: r.c } : { no: r.no, d: r.d, y: r.y });
      }
      if (al.length) { satirlar[hedef.id] = al; gecen.push({ ad: hedef.ad, n: al.length }); }
    }
    return { satirlar, gecen, yok, fark, sinifYok };
  }
  const eskisi = v => (S.dSD || []).find(d => v.id && d.optikId === v.id && d.tarih === v.tarih) || (S.dSD || []).find(d => d.tarih === v.tarih && String(d.anahtar || '').toUpperCase() === v.anahtar) || null;
  // Koçluk panelinde kaydı olan öğrenciler: ad soyad birebir ve tek kişiyle eşleşmeli
  function kocluk(v) {
    const L = []; for (const s of v.siniflar) for (const r of s.satirlar) {
      if (!r.ad) continue; const b = S.ogr.filter(o => !o.test && adSade(o.ad) === adSade(r.ad)); if (b.length !== 1) continue;
      const id = 'optik_' + (v.id || v.tarih).replace(/[^A-Za-z0-9_-]/g, '') + '_' + b[0].id;
      const cift = denemeler(b[0]).some(d => d.id !== id && d.tarih === v.tarih && d.dersler && d.dersler.turkce && +d.dersler.turkce.soru === v.soru);
      L.push({ o: b[0], r, id, cift });
    } return L;
  }
  function denemeKaydi(x, v) {
    const p = sdPuan(x.r, v.anahtar, v.soru), m = new Map();
    if (x.r.c != null) v.konular.forEach((konu, i) => { if (!konu) return; const k = m.get(konu) || { ders: 'turkce', konu, soru: 0, d: 0, y: 0, b: 0 }, c = x.r.c[i]; k.soru++; c === '-' ? k.b++ : c === v.anahtar[i] ? k.d++ : k.y++; m.set(konu, k); });
    return { ogrenci: x.o.id, ad: v.ad, tarih: v.tarih, dersler: { turkce: { soru: v.soru, d: p.d, y: p.y, b: p.b } }, konular: [...m.values()], silindi: false, kaynak: 'optik' };
  }
  function aktarKart() {
    const A = S.aktar; if (!A) return '';
    if (A.hata) return `<section class="card kc-kart"><h2 style="margin-top:0">Optik Analiz</h2><p>${esc(A.hata)}</p><button type="button" data-kc-kapat>Kapat</button></section>`;
    if (A.bitti) return `<section class="card kc-kart"><h2 style="margin-top:0">${esc(A.bitti.baslik)}</h2><p>${esc(A.bitti.metin)}</p><div class="kc-alt">${A.bitti.mesaj ? `<button type="button" class="btn-teal" data-kc-grup>Sınıf grubu mesajını kopyala</button>` : ''}<button type="button" data-kc-kapat>Kapat</button><span class="small" id="kcDurum" role="status"></span></div></section>`;
    const v = A.v, m = esle(v), e = eskisi(v), ko = kocluk(v), yeni = ko.filter(x => !x.cift), n = m.gecen.reduce((t, x) => t + x.n, 0), ac = e ? msOf(e.acilis) : 0;
    const L = (b, x) => x.length ? `<p class="note" style="margin:10px 0">${b}: ${esc(x.join(', '))}</p>` : '';
    return `<section class="card kc-kart" id="kcAktar"><h2 style="margin-top:0">Optik Analiz'den gelen deneme</h2>
      <p class="small">${e ? `Bu deneme sitede zaten var; aynı kayıt güncellenir${skYayinda(e.id) ? ' ve yayındaki sonuçlar yenilenir' : ''}.` : 'Kontrol et, uygunsa yayınla.'}</p>
      <div class="kc-form"><label>Deneme adı<input type="text" id="kcAd" data-korun maxlength="80" value="${esc(v.ad)}"></label><label>Sonuçlar ne zaman açılsın?${ac ? `<select id="kcSure" disabled><option>${ac > Date.now() ? 'Sayaç sürüyor: ' + esc(saat(ac)) : 'Sayaç bitti, hemen açılır'}</option></select>` : `<select id="kcSure" data-korun><option value="24"${A.sure === '24' ? ' selected' : ''}>24 saat sonra (anahtar şimdi)</option><option value="0"${A.sure === '0' ? ' selected' : ''}>Hemen (anahtar da sonuç da)</option></select>`}</label></div>
      <p><b>${trTarih(v.tarih)}</b> · ${v.soru} soru · cevap anahtarı <code>${esc(v.anahtar)}</code></p>
      <p>${m.gecen.length ? `Aktarılacak: ${m.gecen.map(x => `<b>${esc(x.ad)}</b> ${x.n} öğrenci`).join(', ')}.` : '<b>Sitedeki sınıf listeleriyle eşleşen öğrenci yok.</b> Önce aşağıdan sınıfı ve öğrencilerini ekle.'}</p>
      ${L('Sitede bu sınıfın listesi yok, aktarılmaz', m.sinifYok.map(s => `${s.ad} (${s.satirlar.length} öğrenci)`))}${L('Sınıf listesinde bulunmayan numaralar aktarılmaz', m.yok)}${L('Numara aynı ama ad farklı, yayınlamadan önce bak', m.fark)}${L('Optik Analiz notu', v.uyarilar)}
      ${yeni.length ? `<label class="kc-secim"><input type="checkbox" id="kcKoc"${A.koc ? ' checked' : ''}><span>Koçluk panelindeki <b>${yeni.length} öğrencinin</b> denemelerine de ekle<span class="small" style="display:block">${esc(yeni.slice(0, 4).map(x => x.o.ad).join(', '))}${yeni.length > 4 ? ' ve diğerleri' : ''}. Bu deneme onların "son denemesi" olur; yalnızca Türkçe içerdiği için kapalı gelir.</span></span></label>` : ''}
      <div class="kc-alt"><button type="button" class="btn-teal" data-kc-yayinla${n ? '' : ' disabled'}>${e && skYayinda(e.id) ? 'Yayını güncelle' : 'Yayınla'}</button><button type="button" data-kc-sakla${n ? '' : ' disabled'}>Yalnızca kaydet</button><button type="button" class="baglanti" data-kc-kapat>Vazgeç</button><span class="small" id="kcDurum" role="status"></span></div></section>`;
  }
  const saat = ms => new Date(ms).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
  async function aktarYaz(yayinla) {
    const A = S.aktar, v = { ...A.v, ad: ($('kcAd').value.trim() || A.v.ad).slice(0, 80) }, m = esle(v), e = eskisi(v), kocSec = !!($('kcKoc') && $('kcKoc').checked);
    const ref = e ? fs.doc('sinifDeneme/' + e.id) : fs.collection('sinifDeneme').doc(), id = ref.id;
    const kayit = { ad: v.ad, tarih: v.tarih, soru: v.soru, anahtar: v.anahtar, satirlar: { ...((e && e.satirlar) || {}), ...m.satirlar }, optikId: v.id, ...(v.konular.some(Boolean) ? { konular: v.konular } : {}) };
    let acilis = (e && e.acilis) || null; const yeniAnahtar = yayinla && !acilis;
    if (yeniAnahtar) { acilis = firebase.firestore.Timestamp.fromMillis(Date.now() + (A.sure === '0' ? -DAKIKA : 864e5)); kayit.acilis = acilis; }
    if (!e) Object.assign(kayit, { yayinda: false, olusturma: damga() });
    const bt = fs.batch(); bt.set(ref, kayit, { merge: true });
    if (kocSec) for (const x of kocluk(v).filter(x => !x.cift)) bt.set(fs.doc('denemeler/' + x.id), denemeKaydi(x, v));
    await bt.commit(); S.sdSec = id;
    const n = m.gecen.reduce((t, x) => t + x.n, 0), den = { ...(e || {}), ...kayit, acilis };
    if (!yayinla) {
      if (e && skYayinda(id)) await sdYayinYaz(id, den, sdSonuclar(den).L);
      return { baslik: 'Kaydedildi', metin: `${v.ad}: ${n} öğrencinin sonucu "Sınıf denemeleri" listesinde. ${e && skYayinda(id) ? 'Deneme zaten yayında olduğu için sayfa da güncellendi.' : 'Henüz yayınlanmadı.'}` };
    }
    // Haftalık kod eski haftadan kaldıysa önce yenilenir
    if (skAyar() && skAyar().hafta !== czBuHafta()) await skYenile(false);
    await sdYayinYaz(id, den, sdSonuclar(den).L);
    if (yeniAnahtar) await fs.doc('sonucAcik/aktif').set({ deneme: id, tarih: v.tarih, soru: v.soru, anahtar: v.anahtar, acilis, yayin: damga() });
    const a = msOf(acilis), ileri = a > Date.now() + 1000, son = await fs.doc('sonucKodAyar/aktif').get(), kod = (son.exists && son.data().kod) || '';
    const mesaj = `${ileri ? `${v.ad} cevap anahtarı yayında. Sonuçlar ${saat(a)} itibarıyla açılacak.` : `${v.ad} sonuçları yayında.`}\nkocluktakip.com.tr/sonuclar.html?kod=${kod}\nSınıf kodu: ${kod}`;
    return { baslik: 'Yayınlandı', metin: `${v.ad}: ${n} öğrenci. ${ileri ? `Cevap anahtarı şu an açık, sonuçlar ${saat(a)} itibarıyla açılır.` : 'Sonuçlar şu an açık.'}`, mesaj: kod ? mesaj : '' };
  }

  // ---------- 2) Gelecek haftanın plan taslağı ----------
  // Bu haftanın programını şablon alır. Güncel konu, kurs, deneme ve tekrar etütlerine dokunmaz;
  // yalnızca "eksik konu:" ve "paket:" satırlarını, yapılıp yapılmadığına ve denemelerdeki başarıya göre günceller.
  const EKSIK = /^(.*?eks[iİ]k konu\s*:\s*)(.+)$/i, PAKET = /^(.*?paket[iİı]?\s*:\s*)(.+)$/i;
  const DERS_BUYUK = { turkce: 'TÜRKÇE', matematik: 'MATEMATİK', fen: 'FEN', sosyal: 'SOSYAL', din: 'DİN', ingilizce: 'İNGİLİZCE' };
  const PAKET_ADIM = { 1: ['konu anlatımı + Test 1'], 2: ['konu anlatımı + klasik sorular', 'Test 1 + Test 2'] }, PAKET_COK = ['konu anlatımı', 'klasik sorular', 'Test 1 + Test 2', 'Test 3 + Test 4', 'Test 5 + Test 6'];
  // Pazartesi ve Salı, bu haftanın programı hâlâ girilmemişse taslak bu hafta içindir; diğer günlerde gelecek hafta için
  function taslakHafta(o) { const bu = czBuHafta(), d = czHaftaDoc(o, bu); return czBugunGun() <= 1 && !(d && d.program) ? bu : gunEkle(bu, 7); }
  const taslakBitti = (o, t) => { const d = czHaftaDoc(o, t); return !!(d && d.program); };
  function oncelik(o, ders) { return konuIstat({ ...o, dersler: [ders] }).filter(k => k.basari < .85).sort((a, b) => b.kayip * (1 - b.basari) - a.kayip * (1 - a.basari)); }
  function etutDurum(o, h, g, a) {
    const d = czGunDoc(o, h, g), pr = czGunProg(o, h, g), i = (pr.e || []).findIndex(x => x.a === a);
    if (!d || (d.onay && d.onay.durum === 'sifir')) return Date.now() >= czGirisSon(h, g) ? 'yok' : 'belirsiz';
    if (i < 0) return 'belirsiz'; return (((d.giris || {}).e || {})[i] || {}).d || 'yok';
  }
  function taslakUret(o, t) {
    const h = gunEkle(t, -7), P = czProgram(o, h); if (!P) return null;
    const neden = [], kullanilan = [], G = P.map(d => ({ ...d, e: (d.e || []).map(x => ({ ...x })) })), degisen = new Set(), S2 = [];
    G.forEach((d, g) => d.e.forEach(x => { const m = x.a.match(EKSIK), p = !m && x.a.match(PAKET); if (m || p) S2.push({ g, x, bas: (m || p)[1], konu: (m || p)[2].trim(), tur: m ? 'eksik' : 'paket', ders: czDers(x.a), d: etutDurum(o, h, g, x.a) }); }));
    const bos = (ders, haric) => oncelik(o, ders).find(k => !kullanilan.some(u => u === ders + '|' + k.konu) && !haric.some(x => etBenzer(x, k.konu) >= .75));
    const yuzde = k => `denemelerde %${Math.round(k.basari * 100)}`;
    const eksik = S2.filter(x => x.tur === 'eksik' && x.ders);
    for (const x of eksik.filter(x => x.d !== 'tam')) { const k = oncelik(o, x.ders).find(k => etBenzer(x.konu, k.konu) >= .75); if (k) kullanilan.push(x.ders + '|' + k.konu); if (x.d !== 'belirsiz') neden.push(`${dersAd(x.ders)}, ${x.konu}: ${x.d === 'yarim' ? 'yarım kaldı' : 'yapılmadı'}, yerinde bıraktım.`); }
    const paketler = new Map(); for (const x of S2.filter(x => x.tur === 'paket' && x.ders)) paketler.set(x.ders, [...(paketler.get(x.ders) || []), x]);
    for (const [ders, L] of paketler) {
      const tam = L.filter(x => x.d === 'tam').length, eski = L.map(x => x.konu.split(',')[0].trim());
      if (tam < L.length) { if (L.some(x => x.d === 'yok' || x.d === 'yarim')) neden.push(`${dersAd(ders)} paketi bitmedi (${tam}/${L.length}), aynı paket sürüyor.`); continue; }
      const sinir = gunEkle(t, -28), verilen = calismalar(o).filter(c => c.ders === ders && (c.tarih || '') >= sinir).map(c => c.konu), k = bos(ders, [...eski, ...verilen]);
      if (!k) { neden.push(`${dersAd(ders)} paketi bitti ama sıradaki eksik konuyu bulamadım. Yeni paketi sen yaz.`); continue; }
      kullanilan.push(ders + '|' + k.konu); neden.push(`${dersAd(ders)} paketi bitti. Sıradaki paket: ${k.konu} (${yuzde(k)}).`);
      const ad = PAKET_ADIM[L.length] || PAKET_COK; L.forEach((x, i) => { x.x.a = `${x.bas}${k.konu}, ${ad[i] || 'tekrar'}`.slice(0, 140); degisen.add(x.g); });
    }
    for (const x of eksik.filter(x => x.d === 'tam')) {
      const k = bos(x.ders, [x.konu]); degisen.add(x.g);
      if (k) { kullanilan.push(x.ders + '|' + k.konu); x.x.a = (x.bas + k.konu).slice(0, 140); neden.push(`${dersAd(x.ders)}, ${x.konu}: tamamlandı. Yerine ${k.konu} geldi (${yuzde(k)}).`); }
      else { x.x.a = `${DERS_BUYUK[x.ders]} güncel konu`; neden.push(`${dersAd(x.ders)}, ${x.konu}: tamamlandı. Başka eksik konu olmadığı için güncel konu yazdım.`); }
    }
    const bilinmeyen = S2.filter(x => x.ders && x.d === 'belirsiz').length; if (bilinmeyen) neden.push(`${bilinmeyen} etüdün sonucu henüz belli değil. Öğrenci girince taslak kendiliğinden güncellenir.`);
    const zor = []; for (let g = 0; g < 7; g++) { const d = czGunDoc(o, h, g), z = d && d.giris && String(d.giris.z || '').trim(); if (z) zor.push(`${z} (${CZ_GUN[g]})`); }
    if (zor.length) neden.push(`Zorlandığını yazdığı konular: ${zor.join(', ')}.`);
    if (!neden.length) neden.push('Bu haftanın programı aynen geçti.');
    // üç hedef
    const plan = G.reduce((n, d) => n + d.e.length, 0), oz = czOzet(o, h), tp = czToplam(o, h), ks = Object.values(planKalemleri(o)), hd = [];
    if (plan) hd.push(`En az ${Math.ceil(plan * (oz.yap >= oz.iyi ? 16 : 13) / 18 - 1e-9)} etüt tamamla (toplam ${plan})`);
    if (ks[0]) hd.push(`${ks[0].konu} konusundan ${ks[0].hedef} soru çöz`);
    if (G.some(d => +d.k) && tp.kelGun < 6) hd.push('İngilizce kelimeyi her gün çalış'); else if (G.some(d => d.p)) hd.push('Paragraf sorularını hiçbir gün atlama'); else if (G.some(d => d.kt)) hd.push('Her gün kitap oku');
    if (hd.length < 3 && ks[1]) hd.push(`${ks[1].konu} konusundan ${ks[1].hedef} soru çöz`);
    return { G, neden, degisen, hd: hd.map(x => x.slice(0, 120)) };
  }
  function taslakKart(o) {
    if (S.rol !== 'ogretmen') return ''; const t = taslakHafta(o), key = o.id + '_' + t;
    if (taslakBitti(o, t)) return `<section class="card kc-kart"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><span><b>${aralik(t)} haftasının programı hazır.</b></span><button type="button" data-kc-cizelge="${t}">Günlük çizelgede gör</button></div></section>`;
    const T = taslakUret(o, t); if (!T) return ''; const y = (S.kcTaslak || {})[key], G = y ? y.G : T.G, hd = y ? y.hd : T.hd;
    return `<section class="card kc-kart" id="kcTaslak" data-key="${esc(key)}" data-hafta="${t}"><h2 style="margin-top:0">Haftalık plan taslağı · ${aralik(t)}</h2>
      <ul class="kc-neden">${T.neden.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <details${y || S.kcAcik === key ? ' open' : ''} data-kc-ac="${esc(key)}"><summary style="cursor:pointer;font-weight:700;padding:8px 0">Programı gör ve düzenle</summary>
      <p class="small">Her satır bir etüt. Gün notu çizelgede o günün altında görünür (örneğin "Kurs var, etüt 18.30'da başlar") ve sonraki haftalara da geçer.</p>
      <div class="cz-prog kc-prog">${G.map((d, g) => `<div class="cz-pg kc-gun${T.degisen.has(g) ? ' degisti' : ''}"><b>${CZ_GUN[g]}${T.degisen.has(g) ? ' <span class="tag t-teal">Değişti</span>' : ''}</b><textarea data-korun data-kct="e${g}" rows="${Math.max(2, d.e.length + 1)}" aria-label="${CZ_GUN[g]} etütleri">${esc(d.e.map(x => x.a).join('\n'))}</textarea>
        <input type="text" data-korun data-kct="n${g}" maxlength="80" value="${esc(d.n || '')}" placeholder="Gün notu (isteğe bağlı)" aria-label="${CZ_GUN[g]} notu">
        <span class="row" style="gap:10px"><label class="cz-cb small"><input type="checkbox" data-kct="p${g}"${d.p ? ' checked' : ''}> Paragraf</label><label class="small">Kelime <input type="number" min="0" max="200" data-korun data-kct="k${g}" value="${+d.k || 0}" style="width:70px"></label><label class="cz-cb small"><input type="checkbox" data-kct="t${g}"${d.kt ? ' checked' : ''}> Kitap</label></span></div>`).join('')}</div></details>
      <div class="kc-hd"><b>Haftanın 3 hedefi</b>${[0, 1, 2].map(i => `<input type="text" data-korun data-kct="h${i}" maxlength="120" value="${esc(hd[i] || '')}" placeholder="${i + 1}. hedef" aria-label="${i + 1}. hedef">`).join('')}</div>
      <div class="kc-alt"><button type="button" class="btn-teal" data-kc-onay>Onayla ve haftaya işle</button>${y ? '<button type="button" data-kc-bastan>Taslağı baştan üret</button>' : ''}<span class="small" id="kcTDurum" role="status">Onaylayınca öğrenci yeni haftada bu programı görür.</span></div></section>`;
  }
  function taslakOku() {
    const al = k => document.querySelector(`#kcTaslak [data-kct="${k}"]`), G = [0, 1, 2, 3, 4, 5, 6].map(g => {
      const d = { e: al('e' + g).value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 10).map(a => ({ a: a.slice(0, 140) })), p: al('p' + g).checked, k: Math.max(0, +al('k' + g).value || 0), kt: al('t' + g).checked }, n = al('n' + g).value.trim().slice(0, 80);
      if (n) d.n = n; return d;
    }); return { G, hd: [0, 1, 2].map(i => al('h' + i).value.trim().slice(0, 120)) };
  }

  // ---------- 4) Veliye haftalık mesaj ----------
  // Pazartesi–Çarşamba geçen haftayı, diğer günlerde içinde bulunulan haftayı anlatır
  const mesajHafta = () => czBugunGun() <= 2 ? gunEkle(czBuHafta(), -7) : czBuHafta();
  function haftaMesaji(o, h) {
    const oz = czOzet(o, h), t = czToplam(o, h), bitti = Date.now() >= czHaftaSon(h), P = [];
    P.push(`Merhaba, ${ilkAd(o)} için ${aralik(h)} haftasının ${bitti || czBugunGun() === 6 ? 'özeti' : 'şu ana kadarki özeti'}:`);
    const yap = oz.yap + (bitti ? 0 : oz.bek), c = [];
    c.push(yap ? `Programdaki ${oz.plan} etütten ${czSay(yap)} tanesini ${oz.bek && bitti ? 'onaylı olarak ' : ''}tamamladı.` : 'Çizelgeye henüz tamamlanan etüt işlenmedi.');
    const coz = [t.soru ? `${t.soru} etüt sorusu` : '', t.par ? `${t.par} paragraf sorusu` : ''].filter(Boolean); if (coz.length) c.push(`Onaylanan günlerde ${coz.join(' ve ')} çözdü.`);
    if (t.sy) c.push(`${t.sy} sayfa kitap okudu.`); if (t.kelGun) c.push(`İngilizce kelimeyi ${t.kelGun} gün çalıştı.`); P.push(c.join(' '));
    const d = denemeler(o).filter(x => x.tarih >= h && x.tarih <= gunEkle(h, 6)).pop();
    if (d) { const r = toplamNet(d, secDers(o)); if (r.soru) P.push(`Haftanın denemesi (${d.ad || 'Deneme'}): ${r.soru} soruda ${f1(r.net)} net.`); }
    const bek = [0, 1, 2, 3, 4, 5, 6].filter(g => czDurum(o, h, g, Date.now()).k === 'bekliyor').length; if (bek) P.push(`${bek} günün çizelgesi onayınızı bekliyor. Son saat Pazar 23.59.`);
    const nt = (S.dNot || []).find(x => x.ogrenci === o.id && x.hafta === h && x.metin && x.veliPaylas); if (nt) P.push(`Koç notu: ${nt.metin}`);
    const s = czHaftaDoc(o, gunEkle(h, 7)), H = ((s && s.hedefler) || []).map(x => x && x.m).filter(Boolean);
    if (H.length) P.push(`${bitti ? 'Bu haftanın' : 'Gelecek haftanın'} hedefleri:\n${H.map((x, i) => `${i + 1}. ${x}`).join('\n')}`);
    P.push('İyi haftalar dilerim.\nKoçluk Takip'); return P.join('\n\n');
  }
  const mesajGitti = (o, h) => { const d = czHaftaDoc(o, h); return !!(d && d.veliMesaj); };
  function mesajAlani(o, h, satir) {
    const m = (S.kcMesaj || {})[o.id + '_' + h] ?? haftaMesaji(o, h);
    return `<textarea class="kc-mesaj" data-korun data-kc-mesaj="${esc(o.id)}|${h}" rows="${satir}" aria-label="Veliye gidecek mesaj">${esc(m)}</textarea><div class="kc-alt"><a class="wa-dug" data-kc-wa="${esc(o.id)}|${h}" href="${esc(wa(m))}" target="_blank" rel="noopener">WhatsApp'tan gönder ↗</a><button type="button" data-kc-kopya="${esc(o.id)}|${h}">Metni kopyala</button><span class="small" data-kc-md="${esc(o.id)}|${h}" role="status">${mesajGitti(o, h) ? 'Bu haftanın mesajı gönderildi olarak işaretli.' : 'WhatsApp açılınca kişiyi sen seçersin.'}</span></div>`;
  }
  function mesajKart(o) { const h = mesajHafta(); if (S.rol !== 'ogretmen' || !czProgram(o, h)) return ''; return `<section class="card kc-kart" style="max-width:760px"><h2 style="margin-top:0">Haftalık veli mesajı · ${aralik(h)}</h2>${mesajAlani(o, h, 15)}</section>`; }

  // ---------- 3) Bugün: işi sayfadan ayrılmadan bitirme ----------
  function bugunEk(ekle) {
    const g = czBugunGun();
    for (const o of S.ogr) {
      if (o.test) continue;
      if (!czProgram(o, czBuHafta())) continue; const t = taslakHafta(o);
      if ((g >= 5 || t === czBuHafta()) && !taslakBitti(o, t)) ekle(g === 5 ? 2 : 1, `${o.ad}: ${aralik(t)} plan taslağı onayını bekliyor`, 'Program ve üç hedef hazır; bakıp onaylaman yeterli.', 'plan', o.id);
      const h = mesajHafta(); if ((g === 6 || g <= 1) && czProgram(o, h) && !mesajGitti(o, h)) ekle(2, `${o.ad}: haftalık veli mesajı hazır`, `${aralik(h)} haftasının özeti.`, 'veli', o.id, { tur: 'mesaj', h });
      const ay = raporAyi(), gn = +czBugun().slice(8); if ((gn >= 28 || gn <= 5) && o.aylikRapor !== ay && !aylikVeri(o, ay).bos) ekle(2, `${o.ad}: ${ayAd(ay)} raporu hazır`, 'Hedeflere bakıp PDF olarak kaydedebilirsin.', 'veli', o.id);
    }
  }
  function gunDetay(o, h, g) {
    const d = czGunDoc(o, h, g), k = `g|${o.id}|${h}|${g}`; if (!d) return '';
    return `<details class="kc-gd" data-kc-ac="${esc(k)}"><summary>${CZ_GUN[g]} ${kisa(gunEkle(h, g))}</summary>${czGirisOku(d.giris, czGunProg(o, h, g))}<div class="kc-alt"><button type="button" class="btn-teal" data-kc-gun="${esc(o.id)}|${h}|${g}">Bu günü onayla</button></div></details>`;
  }
  const acik = new Set(), secim = {};
  function bugunAlt(x) {
    const k = x.ek; if (!k) return ''; const o = x.ogr && S.ogr.find(y => y.id === x.ogr);
    if (k.tur === 'gunler' && o) return `<div>${k.g.map(g => gunDetay(o, k.h, g)).join('')}<div class="kc-alt">${k.g.length > 1 ? `<button type="button" data-kc-gunler="${esc(o.id)}|${k.h}|${k.g.join('')}">${k.g.length} günün hepsini onayla</button>` : ''}${k.hatirlat ? `<a class="wa-dug" target="_blank" rel="noopener" href="${esc(wa(`Merhaba, ${ilkAd(o)} için ${k.g.length} günün çizelgesi onayınızı bekliyor. Son saat Pazar 23.59.\nkocluktakip.com.tr`))}">Veliye hatırlat ↗</a>` : ''}</div></div>`;
    if (k.tur === 'istek') return bekleyenler().map(i => istekKart(i, true)).join('');
    if (k.tur === 'etut') return `<div class="kc-alt"><button type="button" class="btn-teal" data-kc-etut="${esc(k.id)}">Soruları gör ve onayla</button></div>`;
    if (k.tur === 'fas') return `<div class="kc-alt"><button type="button" data-fas-hazir="${esc(k.id)}">Hazırlandı olarak işaretle</button></div>`;
    if (k.tur === 'sinif') return `<div class="kc-alt"><button type="button" class="btn-teal" data-kc-sinif="${esc(k.id)}">Sonuçları yayınla</button></div>`;
    if (k.tur === 'hatirlat' && o) return `<div class="kc-alt"><a class="wa-dug" target="_blank" rel="noopener" href="${esc(wa(k.metin))}">Veliye yaz ↗</a></div>`;
    if (k.tur === 'mesaj' && o) { const a = `m|${o.id}|${k.h}`; return `<details class="kc-gd" data-kc-ac="${esc(a)}"><summary>Mesajı gör ve gönder</summary>${mesajAlani(o, k.h, 12)}</details>`; }
    return '';
  }
  // Yeniden çizimde elle seçilen öğrenci kaybolmasın (yanlış kayda bağlamayı önler)
  function bugunSonra(p) { for (const el of p.querySelectorAll('details[data-kc-ac]')) el.open = acik.has(el.dataset.kcAc); for (const i of p.querySelectorAll('.istek[data-uid] select')) { const v = secim[i.closest('.istek').dataset.uid]; if (v && [...i.options].some(x => x.value === v)) i.value = v; } }

  // ---------- olaylar ----------
  // Açık kutular yeniden çizimde açık kalır; tıklama anında kaydedilir, çünkü sayfa o sırada yenilenebilir
  const kutu = (el, ac) => { const k = el.dataset.kcAc; if (el.closest('#kcTaslak')) { if (ac) S.kcAcik = k; else if (S.kcAcik === k) S.kcAcik = null; } else ac ? acik.add(k) : acik.delete(k); };
  document.addEventListener('click', e => { const s = e.target.closest('summary'), el = s && s.parentElement; if (el && el.dataset.kcAc) kutu(el, !el.open); }, true);
  document.addEventListener('change', e => {
    const i = e.target.closest && e.target.closest('.istek[data-uid]'); if (i && e.target.matches('select')) secim[i.dataset.uid] = e.target.value;
    if (e.target.id === 'kcKoc' && S.aktar) S.aktar.koc = e.target.checked; if (e.target.id === 'kcSure' && S.aktar) S.aktar.sure = e.target.value;
  });
  document.addEventListener('input', e => {
    const x = e.target; if (x.id === 'kcAd' && S.aktar && S.aktar.v) S.aktar.v.ad = x.value;
    if (x.dataset && x.dataset.kct) { const k = $('kcTaslak').dataset.key; (S.kcTaslak = S.kcTaslak || {})[k] = taslakOku(); }
    if (x.dataset && x.dataset.kcMesaj) { const k = x.dataset.kcMesaj; (S.kcMesaj = S.kcMesaj || {})[k.replace('|', '_')] = x.value; const a = x.parentElement.querySelector('[data-kc-wa]'); if (a) a.href = wa(x.value); }
  });
  const gunOnayla = async (oid, h, L) => { const bt = fs.batch(); for (const g of L) bt.update(fs.doc(`cizelgeGun/${oid}_${h}_${g}`), { onay: { durum: 'onayli', kim: 'ogretmen', zaman: damga() } }); await bt.commit(); };
  document.addEventListener('click', async e => {
    if (S.rol !== 'ogretmen') return;
    const a = e.target.closest('[data-kc-wa]'); if (a) { const [oid, h] = a.dataset.kcWa.split('|'); fs.doc('cizelgeHafta/' + oid + '_' + h).set({ ogrenci: oid, hafta: h, veliMesaj: damga() }, { merge: true }).catch(() => { }); return; }
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    try {
      if ('kcKapat' in d) { S.aktar = null; ciz(); return; }
      if ('kcYayinla' in d || 'kcSakla' in d) { for (const x of document.querySelectorAll('#kcAktar button')) x.disabled = true; durumYaz('kcDurum', 'Kaydediliyor…'); try { const s = await aktarYaz('kcYayinla' in d); S.aktar = { bitti: s }; ciz(); } catch (x) { for (const y of document.querySelectorAll('#kcAktar button')) y.disabled = false; durumYaz('kcDurum', 'Tamamlanamadı: ' + hataMetni(x) + ' Yeniden deneyebilirsin, kayıt iki kez açılmaz.'); } return; }
      if ('kcGrup' in d) { const m = S.aktar.bitti.mesaj; try { await navigator.clipboard.writeText(m); durumYaz('kcDurum', 'Kopyalandı.'); } catch (x) { prompt('Mesajı kopyala:', m); } return; }
      if (d.kcCizelge) { S.czHafta = d.kcCizelge; location.hash = '#cizelge'; return; }
      if ('kcBastan' in d) { delete S.kcTaslak[$('kcTaslak').dataset.key]; ciz(); return; }
      if ('kcOnay' in d) {
        const o = ogrenci(), kart = $('kcTaslak'), t = kart.dataset.hafta, key = kart.dataset.key; if (key !== o.id + '_' + t) return; const y = taslakOku();
        if (!y.G.some(x => x.e.length)) { durumYaz('kcTDurum', 'Programda hiç etüt yok.'); return; }
        b.disabled = true; durumYaz('kcTDurum', 'Kaydediliyor…'); const bt = fs.batch();
        bt.set(fs.doc('cizelgeHafta/' + key), { ogrenci: o.id, hafta: t, program: y.G, hedefler: y.hd.filter(Boolean).map(m => ({ m, t: false })) }, { merge: true });
        const kal = planKalemleri(o); if (!haftaKaydiHam(o, t) && Object.keys(kal).length) bt.set(fs.doc('soruTakip/' + key), { ogrenci: o.id, hafta: t, kalemler: kal, guncelleme: bugun });
        try { await bt.commit(); if (S.kcTaslak) delete S.kcTaslak[key]; ciz(); } catch (x) { b.disabled = false; durumYaz('kcTDurum', 'Kaydedilemedi: ' + hataMetni(x)); } return;
      }
      if (d.kcGun || d.kcGunler) { const [oid, h, L] = (d.kcGun || d.kcGunler).split('|'); if (d.kcGunler && !confirm(L.length + ' günün hepsi onaylansın mı?')) return; b.disabled = true; await gunOnayla(oid, h, [...L]); return; }
      if (d.kcEtut) { const et = (S.dEtut || []).find(x => x.id === d.kcEtut); if (!et) return; ogrAc(et.ogrenci); S.etutAlt = 'etut'; S.etDuz = et.id; S.etTaslak = null; location.hash = '#etutler'; scrollTo({ top: 0 }); return; }
      if (d.kcSinif) { await sdYayinla(d.kcSinif); return; }
      if (d.kcKopya) { const t = [...document.querySelectorAll('[data-kc-mesaj]')].find(x => x.dataset.kcMesaj === d.kcKopya), y = [...document.querySelectorAll('[data-kc-md]')].find(x => x.dataset.kcMd === d.kcKopya); try { await navigator.clipboard.writeText(t.value); y.textContent = 'Kopyalandı.'; } catch (x) { t.select(); y.textContent = 'Kopyalanamadı; metin seçildi, elle kopyala.'; } return; }
    } catch (x) { alert(hataMetni(x)); b.disabled = false; }
  });
  // ---------- 5) Başvuru ve soruya hazır cevap ----------
  // Form, başvuruyu tek metin olarak kaydeder: [sınıf] [Ön görüşme] Hedef: … · Uygun zaman: …
  function basvuru(x) {
    const s = String(x.soru || ''), sinif = (s.match(/^\[(\d\. sınıf(?: \(LGS\))?)\]/) || [])[1] || '', g = s.match(/\[Ön görüşme\] Hedef: (.*?) · Uygun zaman: ([^\n]*)/);
    return { sinif, gorusme: !!g, hedef: g && g[1] !== 'belirtilmedi' ? g[1] : '', zaman: g && g[2] !== 'fark etmez' ? g[2] : '' };
  }
  const telNo = t => { const n = String(t || '').replace(/\D/g, ''); return !/^[+0-9 ()-]{10,}$/.test(String(t || '').trim()) ? '' : n.length === 10 && n[0] === '5' ? '90' + n : n.length === 11 && n.startsWith('05') ? '9' + n : /^905\d{9}$/.test(n) ? n : ''; };
  function cevapMetni(x) {
    const b = basvuru(x), ogr = x.rol === 'ogrenci', ad = String(x.ad || '').trim().split(/\s+/)[0];
    if (!b.gorusme) return `Merhaba ${ad}, Koçluk Takip'e yazdığın${ogr ? '' : 'ız'} için teşekkür ederim.\n\n`;
    if (ogr) return `Merhaba ${ad}, Koçluk Takip'ten yazıyorum. Ön görüşme isteğini aldım, teşekkür ederim.\n\nGörüşmeyi velinle birlikte yapmak istiyorum. Bu mesajı ona gösterip ${b.zaman ? b.zaman.toLocaleLowerCase('tr') + ' için ' : ''}size uygun bir gün ve saat yazar mısın?`;
    return `Merhaba ${ad}, Koçluk Takip'ten yazıyorum. ${b.sinif ? b.sinif + ' öğrenciniz için ' : ''}ön görüşme isteğinizi aldım, teşekkür ederim.\n\nGörüşmede öğrencinin son denemelerine, çalışma düzenine${b.hedef ? ` ve hedefine (${b.hedef})` : ' ve hedefine'} birlikte bakarız. ${b.zaman ? `${b.zaman} uygun olduğunuzu yazmışsınız. ` : ''}Hangi gün ve saatte arayayım?\n\nElinizde varsa son iki deneme sonucunu da gönderebilirsiniz.`;
  }
  const epostaMi = t => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(t || '').trim());
  const cevapYol = (x, m) => { const t = telNo(x.iletisim); return t ? `https://wa.me/${t}?text=${encodeURIComponent(m)}` : epostaMi(x.iletisim) ? `mailto:${x.iletisim.trim()}?subject=${encodeURIComponent('Koçluk Takip')}&body=${encodeURIComponent(m)}` : ''; };
  function cevapAlani(x) {
    if (x.durum !== 'yeni') return ''; const m = (S.kcCevap || {})[x.id] ?? cevapMetni(x), y = cevapYol(x, m), k = 'c|' + x.id;
    return `<details class="kc-gd" data-kc-ac="${esc(k)}"${acik.has(k) ? ' open' : ''}><summary>Hazır cevabı gör ve gönder</summary><textarea class="kc-mesaj" data-korun data-kc-cevap="${esc(x.id)}" rows="8" aria-label="Gönderilecek cevap">${esc(m)}</textarea><div class="kc-alt">${y ? `<a class="${y.startsWith('mailto') ? 'btn-teal kc-link' : 'wa-dug'}" data-kc-cy="${esc(x.id)}" href="${esc(y)}" target="_blank" rel="noopener">${y.startsWith('mailto') ? 'E-posta ile gönder' : 'WhatsApp\'tan gönder ↗'}</a>` : '<span class="small">Telefon numarası tanınmadı; metni kopyalayıp gönderebilirsin.</span>'}<button type="button" data-kc-ck="${esc(x.id)}">Metni kopyala</button><span class="small" data-kc-cd="${esc(x.id)}" role="status">Gönderince aşağıdan "Cevaplandı"ya bas.</span></div></details>`;
  }

  // ---------- 6) Aylık koçluk raporu ----------
  const ayAd = a => AY_AD[+a.slice(5) - 1] + ' ' + a.slice(0, 4), ayKay = (a, n) => { const d = new Date(Date.UTC(+a.slice(0, 4), +a.slice(5) - 1 + n, 1)); return d.toISOString().slice(0, 7); };
  // Ayın 25'inden sonra bu ay, öncesinde geçen ay açılır
  const raporAyi = () => { const b = czBugun(); return +b.slice(8) >= 25 ? b.slice(0, 7) : ayKay(b.slice(0, 7), -1); };
  function aylikVeri(o, ay) {
    const ders = secDers(o), sayi = d => ders.reduce((t, k) => t + (+((d.dersler || {})[k] || {}).soru || 0), 0), nt = d => ders.reduce((t, k) => { const x = (d.dersler || {})[k]; return t + (x ? net(x.d, x.y) : 0); }, 0);
    const tum = denemeler(o).filter(d => sayi(d) > 0 && (d.tarih || '').slice(0, 7) <= ay), bu = tum.filter(d => d.tarih.slice(0, 7) === ay), once = tum.filter(d => d.tarih.slice(0, 7) < ay);
    // Yalnızca soru sayısı aynı olan denemeler karşılaştırılır: ay içinde en çok yapılan tür, eşitlikte soru sayısı fazla olan
    const say = {}; bu.forEach(d => { const n = sayi(d); say[n] = (say[n] || 0) + 1; }); const boy = +Object.keys(say).sort((a, b) => say[b] - say[a] || b - a)[0] || 0;
    const seri = bu.filter(d => sayi(d) === boy), son = seri[seri.length - 1] || null, bas = once.filter(d => sayi(d) === boy).pop() || (seri.length > 1 ? seri[0] : null);
    const dersler = son ? ders.filter(k => (son.dersler || {})[k]).map(k => { const x = son.dersler[k], y = bas && (bas.dersler || {})[k]; return { ad: dersAd(k), soru: +x.soru, net: net(x.d, x.y), fark: y && +y.soru === +x.soru ? net(x.d, x.y) - net(y.d, y.y) : null }; }) : [];
    const topla = L => { const m = new Map(); for (const d of L) for (const k of d.konular || []) { if (!ders.includes(k.ders) || !(+k.soru > 0)) continue; const a = k.ders + '|' + k.konu, x = m.get(a) || { ders: k.ders, konu: k.konu, d: 0, soru: 0 }; x.d += +k.d || 0; x.soru += +k.soru; m.set(a, x); } return m; };
    const A = topla(once.slice(-3)), B = topla(bu), or = x => x.d / x.soru;
    const iyi = [...B].filter(([a, x]) => A.has(a) && A.get(a).soru >= 3 && x.soru >= 3 && or(A.get(a)) < .7 && or(x) >= .8).map(([a, x]) => ({ ...x, once: or(A.get(a)), son: or(x) })).sort((a, b) => (b.son - b.once) - (a.son - a.once)).slice(0, 5);
    const zayif = [...B.values()].filter(x => x.soru >= 3 && or(x) < .7).map(x => ({ ...x, son: or(x) })).sort((a, b) => a.son - b.son || b.soru - a.soru).slice(0, 5);
    const c = { plan: 0, yap: 0, onaysiz: 0, soru: 0, par: 0, sy: 0, kel: 0 }, bugunT = czBugun();
    for (let h = haftaBas(ay + '-01'); h.slice(0, 7) <= ay; h = gunEkle(h, 7)) { if (!czProgram(o, h)) continue; for (let g = 0; g < 7; g++) {
      const t = gunEkle(h, g); if (t.slice(0, 7) !== ay || t > bugunT) continue; const d = czGunDoc(o, h, g), pr = czGunProg(o, h, g), n = (pr.e || []).length; c.plan += n; if (!d) continue;
      const v = d.giris || {}, e = v.e || {}, yp = (pr.e || []).reduce((s, _, i) => s + (((e[i] || {}).d) === 'tam' ? 1 : ((e[i] || {}).d) === 'yarim' ? .5 : 0), 0);
      if (!d.onay || d.onay.durum !== 'onayli') { if (!(d.onay && d.onay.durum === 'sifir')) c.onaysiz += yp; continue; }
      c.yap += yp; (pr.e || []).forEach((x, i) => { const y = e[i] || {}; if (y.d && !/^DENEME(?!\s+ANAL)/i.test(x.a) && +y.s > 0) c.soru += +y.s; });
      if (v.p && v.p.v) c.par += +v.p.s || 0; if (v.kt && v.kt.v) c.sy += +v.kt.sy || 0; if (+pr.k && v.k) c.kel++; } }
    const ks = Object.values(planKalemleri(o)), hd = [ks[0] && `${ks[0].konu} konusunda başarıyı %80'in üstüne çıkarmak`, ks[1] && `${ks[1].konu} konusundaki eksikleri kapatmak`, c.plan ? 'Haftalık programdaki etütleri düzenli tamamlamak' : 'Her gün düzenli paragraf sorusu çözmek'].filter(Boolean);
    return { boy, seri: seri.map(d => ({ ad: d.ad || 'Deneme', tarih: d.tarih, net: nt(d) })), son: son && nt(son), basla: bas && { ad: bas.ad || 'Deneme', tarih: bas.tarih, net: nt(bas) }, fark: son && bas ? nt(son) - nt(bas) : null, diger: bu.length - seri.length, dersler, iyi, zayif, c, hd, bos: !bu.length && !c.plan };
  }
  const isaret = x => (x > 0.004 ? '+' : x < -0.004 ? '−' : '') + f1(Math.abs(x));
  const ayTaslak = (o, ay, v) => (S.kcAy || {})[o.id + ay] || { hd: v.hd, not: '' };
  function aylikKart(o) {
    if (S.rol !== 'ogretmen') return ''; const ay = S.kcAySec || raporAyi(), v = aylikVeri(o, ay), t = ayTaslak(o, ay, v), son = czBugun().slice(0, 7);
    const sec = [0, 1, 2, 3, 4, 5].map(i => ayKay(son, -i)).map(a => `<option value="${a}"${a === ay ? ' selected' : ''}>${ayAd(a)}</option>`).join('');
    return `<section class="card kc-kart" id="kcAylik" data-key="${esc(o.id + ay)}" data-ay="${ay}" style="max-width:760px"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><h2 style="margin:0">Aylık koçluk raporu</h2><select id="kcAySec" aria-label="Rapor ayı">${sec}</select></div>
      ${v.bos ? `<p>${ayAd(ay)} için deneme ya da çizelge kaydı yok. Başka bir ay seçebilirsin.</p>` : `<ul class="kc-neden">${v.son != null ? `<li>Son deneme ${f1(v.son)} net (${v.boy} soru)${v.fark != null ? `, ${trTarih(v.basla.tarih)} denemesine göre ${isaret(v.fark)} net` : ''}.</li>` : '<li>Bu ay deneme yok.</li>'}${v.c.plan ? `<li>Programdaki ${v.c.plan} etütten ${czSay(v.c.yap)} tanesi tamamlandı ve onaylandı${v.c.onaysiz ? `, ${czSay(v.c.onaysiz)} etüt onay bekliyor` : ''}.</li>` : ''}<li>Toparlanan konu: ${v.iyi.length}, çalışılacak konu: ${v.zayif.length}.</li></ul>
      <div class="kc-hd"><b>${ayAd(ayKay(ay, 1))} hedefleri</b>${[0, 1, 2].map(i => `<input type="text" data-korun data-kcay="h${i}" maxlength="110" value="${esc(t.hd[i] || '')}" placeholder="${i + 1}. hedef" aria-label="${i + 1}. hedef">`).join('')}</div>
      <label><b>Koç değerlendirmesi</b> <span class="small">(isteğe bağlı, boş bırakırsan raporda yer almaz)</span><textarea class="kc-mesaj" data-korun data-kcay="not" rows="4" maxlength="450">${esc(t.not)}</textarea></label>
      <div class="kc-alt"><button type="button" class="btn-teal" data-kc-aypdf>Raporu aç ve PDF kaydet</button><a class="wa-dug" target="_blank" rel="noopener" href="${esc(wa(`Merhaba, ${ilkAd(o)} için ${ayAd(ay)} koçluk raporu hazır. Raporu bu mesajın ardından gönderiyorum. İnceledikten sonra aklınıza takılanları yazabilirsiniz.\n\nKoçluk Takip`))}">Veliye haber ver ↗</a><span class="small">Açılan pencerede hedef olarak "PDF olarak kaydet"i seç, sonra dosyayı WhatsApp'a ekle.</span></div>`}</section>`;
  }
  const BASKI = `*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font:13px/1.5 Inter,"Segoe UI",Arial,sans-serif;color:#1b2430;background:#fff}h1,h2,p{margin:0}`;
  function pencere(html) { const w = window.open('', '_blank'); if (!w) { alert('Yazdırma penceresi açılamadı. Tarayıcının açılır pencere iznini kontrol et.'); return false; } w.document.write(html); w.document.close(); return true; }
  const YAZDIR = '<script>addEventListener("load",function(){setTimeout(function(){print()},250)})<\/script>';
  // Logo sayfanın içine çizilir; yazdırma penceresi resim beklemez
  const logoSvg = () => { const d = document.createElement('div'); try { window.zirveLogo(d, { oran: 1, hareket: false }); } catch (x) { } return (d.querySelector('svg') || { outerHTML: '' }).outerHTML; };
  function aylikHtml(o, ay, t) {
    const v = aylikVeri(o, ay), c = v.c, L = v.seri.slice(-6), mx = Math.max(1, ...L.map(x => x.net), v.basla ? v.basla.net : 0), G = [...(v.basla && !v.seri.some(x => x.tarih === v.basla.tarih && x.ad === v.basla.ad) ? [{ ...v.basla, eski: 1 }] : []), ...L];
    const kpi = (b, a) => `<div class="k"><b>${b}</b><span>${a}</span></div>`, li = (A, f, bos) => A.length ? `<ul>${A.map(f).join('')}</ul>` : `<p class="b">${bos}</p>`, yz = x => '%' + Math.round(x * 100), hd = t.hd.filter(Boolean);
    return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(o.ad)} - ${ayAd(ay)} Koçluk Raporu</title><style>${BASKI}@page{size:A4;margin:12mm}
.ust{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #0f766e;padding-bottom:10px}.ust .m{display:flex;gap:10px;align-items:center;font-weight:800;font-size:15px}.lg{width:52px;display:block}.lg svg{display:block;width:100%;height:auto}.ust .t{text-align:right}h1{font-size:19px}.g{color:#526074}
.kim{display:flex;justify-content:space-between;margin:12px 0;font-size:15px;font-weight:700}.ks{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.k{background:#eef7f5;border-radius:10px;padding:9px 11px}.k b{display:block;font-size:20px;line-height:1.25}.k span{color:#526074;font-size:11.5px}
.iki{display:grid;grid-template-columns:1fr 1fr;gap:10px}.kt{border:1px solid #d9e0e8;border-radius:10px;padding:10px 12px;margin-top:10px;break-inside:avoid}h2{font-size:14px;margin-bottom:6px;color:#0f766e}ul,ol{margin:0;padding-left:17px}li{margin:3px 0}.b{color:#526074}
.gr{display:flex;align-items:flex-end;gap:10px;height:118px}.gr div{flex:1;text-align:center;font-size:10.5px;min-width:0}.gr i{display:block;background:#14a08d;border-radius:5px 5px 0 0;margin:2px auto 4px;width:70%;max-width:46px}.gr .e i{background:#b9c4d1}.gr b{font-size:12px}.gr span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
table{width:100%;border-collapse:collapse}td,th{padding:4px 6px;text-align:right;border-bottom:1px solid #e6ebf1}td:first-child,th:first-child{text-align:left}th{font-size:11px;color:#526074}.alt{margin-top:12px;display:flex;justify-content:space-between;color:#526074;font-size:11px}</style></head><body>
<div class="ust"><div class="m"><span class="lg">${logoSvg()}</span>Koçluk Takip</div><div class="t"><h1>Aylık Koçluk Raporu</h1><span class="g">${ayAd(ay)}</span></div></div>
<div class="kim"><span>${esc(o.ad)}</span><span class="g">${o.sinif ? esc(o.sinif) + '. sınıf' : ''}</span></div>
<div class="ks">${kpi(v.son != null ? f1(v.son) : '—', v.son != null ? `son deneme neti (${v.boy} soru)` : 'bu ay deneme yok')}${kpi(v.fark != null ? isaret(v.fark) : '—', v.fark != null ? `net, ${trTarih(v.basla.tarih).slice(0, 5)} denemesine göre` : 'karşılaştırma için deneme yok')}${kpi(c.plan ? `${czSay(c.yap)} / ${c.plan}` : '—', c.plan ? 'onaylanan etüt' : 'çizelge kaydı yok')}${kpi(c.soru + c.par || '—', 'çözülen soru (etüt ve paragraf)')}</div>
<div class="iki"><div class="kt"><h2>Denemeler${v.boy ? ` (${v.boy} soruluk)` : ''}</h2>${G.length ? `<div class="gr">${G.map(x => `<div class="${x.eski ? 'e' : ''}"><b>${f1(x.net)}</b><i style="height:${Math.max(4, Math.round(Math.max(0, x.net) / mx * 66))}px"></i><span>${trTarih(x.tarih).slice(0, 5)}</span><span class="g">${esc(x.ad)}</span></div>`).join('')}</div>${G.some(x => x.eski) ? '<p class="b" style="font-size:11px">Gri sütun: önceki dönemin son denemesi.</p>' : ''}` : '<p class="b">Bu ay işlenen deneme yok.</p>'}</div>
<div class="kt"><h2>Son denemede dersler</h2>${v.dersler.length ? `<table><tr><th>Ders</th><th>Net</th><th>Değişim</th></tr>${v.dersler.map(x => `<tr><td>${esc(x.ad)}</td><td><b>${f1(x.net)}</b> / ${x.soru}</td><td>${x.fark == null ? '—' : isaret(x.fark)}</td></tr>`).join('')}</table>` : '<p class="b">Ders ayrıntısı yok.</p>'}</div></div>
<div class="iki"><div class="kt"><h2>Toparlanan konular</h2>${li(v.iyi, x => `<li><b>${esc(x.konu)}</b> <span class="g">${esc(dersAd(x.ders))} · ${yz(x.once)} → ${yz(x.son)}</span></li>`, 'Bu ay %80 eşiğini yeni geçen konu yok.')}</div>
<div class="kt"><h2>Üzerinde çalışacağımız konular</h2>${li(v.zayif, x => `<li><b>${esc(x.konu)}</b> <span class="g">${esc(dersAd(x.ders))} · ${yz(x.son)}</span></li>`, 'Bu ayın denemelerinde %70 altında kalan konu yok.')}</div></div>
${c.plan ? `<div class="kt"><h2>Çalışma düzeni</h2><p>Bu ay programdaki ${c.plan} etütten ${czSay(c.yap)} tanesi tamamlandı ve onaylandı. ${[c.soru ? `${c.soru} etüt sorusu` : '', c.par ? `${c.par} paragraf sorusu` : ''].filter(Boolean).join(' ve ')}${c.soru + c.par ? ' çözüldü. ' : ''}${c.sy ? `${c.sy} sayfa kitap okundu. ` : ''}${c.kel ? `İngilizce kelime ${c.kel} gün çalışıldı.` : ''}</p></div>` : ''}
${hd.length ? `<div class="kt"><h2>${ayAd(ayKay(ay, 1))} hedefleri</h2><ol>${hd.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}${t.not.trim() ? `<div class="kt"><h2>Koç değerlendirmesi</h2><p style="white-space:pre-line">${esc(t.not.trim())}</p></div>` : ''}
<div class="alt"><span>Net = doğru − yanlış ÷ 3</span><span>kocluktakip.com.tr</span></div>${YAZDIR}</body></html>`;
  }

  // ---------- 7) Deneme sonrası telafi testi ----------
  // Konu bilgisi Optik Analiz'den gelir. Taslak sinifDeneme belgesinde durur (yalnızca öğretmen okur).
  function konuBasari(den) {
    const A = String(den.anahtar || '').toUpperCase(), K = den.konular || [], m = new Map(); if (!A || K.length !== A.length) return [];
    for (const L of Object.values(den.satirlar || {})) for (const x of L) { if (x.c == null) continue; for (let i = 0; i < A.length; i++) { if (!K[i]) continue; const k = m.get(K[i]) || { konu: K[i], d: 0, n: 0 }; k.n++; if (x.c[i] === A[i]) k.d++; m.set(K[i], k); } }
    return [...m.values()].map(k => ({ konu: k.konu, oran: k.d / k.n })).sort((a, b) => a.oran - b.oran);
  }
  const DAGILIM = { 1: [10], 2: [5, 5], 3: [4, 3, 3], 4: [3, 3, 2, 2] };
  const telafiSecim = den => { const L = konuBasari(den).filter(k => k.oran < .75).slice(0, 4); return L.map((k, i) => ({ ...k, adet: DAGILIM[L.length][i] })); };
  const SEVIYE_NOT = { 1: 'orta düzeyde olsun', 2: 'biri kolay, biri orta düzeyde olsun', 3: 'biri kolay, biri orta, biri zor (LGS yeni nesil) olsun', 4: 'biri kolay, ikisi orta, biri zor (LGS yeni nesil) olsun', 5: 'ikisi kolay, ikisi orta, biri zor (LGS yeni nesil) olsun', 10: 'üçü kolay, dördü orta, üçü zor (LGS yeni nesil) olsun' };
  function telafiKart(den) {
    if (!den) return ''; const Z = telafiSecim(den), t = S.kcTel && S.kcTel.id === den.id ? S.kcTel : den.telafi ? { id: den.id, sorular: den.telafi.sorular, onay: den.telafi.onay } : null;
    if (S.kcTelYuk === den.id) return '<section class="card kc-kart"><h2 style="margin-top:0">Telafi testi</h2><p>Sorular hazırlanıyor, yaklaşık bir dakika sürebilir. Sayfadan ayrılma.</p></section>';
    if (!t) return `<section class="card kc-kart"><h2 style="margin-top:0">Telafi testi</h2>${Z.length ? `<p>Sınıfın bu denemede en çok zorlandığı konulardan 10 soruluk bir taslak hazırlanır. Sen inceleyip onaylayınca PDF olur.</p><ul class="kc-neden">${Z.map(k => `<li><b>${esc(k.konu)}</b>: sınıf başarısı %${Math.round(k.oran * 100)}, ${k.adet} soru</li>`).join('')}</ul><div class="kc-alt"><button type="button" class="btn-teal" data-kc-telafi="${esc(den.id)}">Taslağı hazırla</button><span class="small" id="kcTelDurum" role="status"></span></div>` : `<p class="small">${(den.konular || []).some(Boolean) ? 'Bu denemede sınıf başarısı %75\'in altında kalan konu yok.' : 'Bu denemede soruların konusu kayıtlı değil. Optik Analiz\'de konuları girip denemeyi "Siteye gönder" ile yeniden aktarırsan burada telafi testi hazırlayabilirsin.'}</p>`}</section>`;
    const uy = t.sorular.filter(q => q.uyari).length;
    return `<section class="card kc-kart" id="kcTel" data-id="${esc(den.id)}"><h2 style="margin-top:0">Telafi testi ${t.onay ? '<span class="tag t-ok">Onaylandı</span>' : '<span class="tag t-mid">Taslak</span>'}</h2><p class="small">${t.sorular.length} soru. ${uy ? `<b>${uy} soruda ikinci kontrol farklı bir cevap buldu</b>, bunlara özellikle bak.` : 'Soruları oku, gerekirse düzelt ya da çıkar.'}</p>
      ${t.sorular.map((q, i) => `<div class="et-q ${q.uyari ? 'uyari' : ''}"><div class="row" style="justify-content:space-between;gap:8px"><b>${i + 1}. soru <span class="small">· ${esc(q.konu)}</span></b><span class="row" style="gap:6px">${q.uyari ? '<span class="tag t-kotu">⚠ Cevabı kontrol et</span>' : ''}<button type="button" class="baglanti" data-kc-tsil="${i}">Soruyu çıkar</button></span></div><textarea data-korun data-kct2="${i}|metin" rows="${Math.min(10, 2 + Math.ceil(String(q.metin).length / 80))}" aria-label="${i + 1}. soru metni">${esc(q.metin)}</textarea><div class="et-siklar">${[0, 1, 2, 3].map(j => `<label class="et-sik ${q.dogru === 'ABCD'[j] ? 'dogru' : ''}"><input type="radio" name="kct_${i}" data-kct2="${i}|dogru|${'ABCD'[j]}"${q.dogru === 'ABCD'[j] ? ' checked' : ''}><b>${'ABCD'[j]})</b><input data-korun data-kct2="${i}|sik${j}" value="${esc(q.siklar[j] || '')}" aria-label="${i + 1}. soru ${'ABCD'[j]} şıkkı"></label>`).join('')}</div><label class="small">Çözüm<textarea data-korun data-kct2="${i}|cozum" rows="2">${esc(q.cozum || '')}</textarea></label></div>`).join('')}
      <div class="kc-alt"><button type="button" class="btn-teal" data-kc-tonay>${t.onay ? 'PDF aç' : 'Onayla ve PDF aç'}</button><button type="button" data-kc-tkay>Taslağı kaydet</button><button type="button" class="baglanti" data-kc-telafi="${esc(den.id)}">Yeniden hazırla</button><span class="small" id="kcTelDurum" role="status"></span></div></section>`;
  }
  async function telafiUret(den) {
    const Z = telafiSecim(den), S1 = await Promise.allSettled(Z.map(k => api('/test-uret', { ders: 'turkce', konu: k.konu, sinif: 7, seviye: 'orta', adet: k.adet, ek: `Bu sorular sınıf denemesinden sonra telafi için kullanılacak. ${k.adet} sorunun ${SEVIYE_NOT[k.adet]}. Metinleri kendin yaz, kısa tut.` })));
    const sorular = S1.flatMap((r, i) => r.status === 'fulfilled' ? (r.value.sorular || []).slice(0, Z[i].adet).map(q => ({ konu: Z[i].konu, metin: q.metin, siklar: q.siklar, dogru: q.dogru, cozum: q.cozum || '', uyari: !!q.uyari })) : []);
    if (!sorular.length) throw new Error((S1[0] && S1[0].reason && S1[0].reason.message) || 'Soru hazırlanamadı.');
    return { sorular, eksik: Z.filter((_, i) => S1[i].status !== 'fulfilled').map(k => k.konu) };
  }
  function telafiHtml(den, Q) {
    const m = x => esc(x).replace(/\n/g, '<br>');
    return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(den.ad)} - Telafi Testi</title><style>${BASKI}@page{size:A4;margin:12mm}body{font-size:13.5px}.ust{background:#eef7f5;border-left:5px solid #0f766e;border-radius:8px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center}h1{font-size:18px}.kim{display:flex;gap:20px;margin:12px 0 14px}.kim span{flex:1;border-bottom:1px solid #7b8794;padding-bottom:3px}.kim span:last-child{flex:0 0 110px}
.q{columns:2;column-gap:9mm;column-rule:1px solid #d9e0e8}.s{break-inside:avoid;margin-bottom:16px}.s>b{display:inline-block;background:#0f766e;color:#fff;border-radius:6px;padding:0 8px;margin-bottom:4px}.o{margin-top:5px;display:grid;grid-template-columns:20px 1fr;gap:3px 2px}.anh{break-before:page}.anh table{width:100%;border-collapse:collapse;margin-top:12px}.anh td,.anh th{border:1px solid #d9e0e8;padding:6px 8px;text-align:left;vertical-align:top}.anh th{background:#eef7f5}</style></head><body>
<div class="ust"><div><h1>Türkçe Telafi Testi</h1><span>${esc(den.ad)} · ${trTarih(den.tarih)}</span></div><b>${Q.length} soru</b></div><div class="kim"><span>Adı Soyadı:</span><span>Sınıfı / No:</span></div>
<div class="q">${Q.map((q, i) => `<div class="s"><b>${i + 1}</b><div>${m(q.metin)}</div><div class="o">${q.siklar.slice(0, 4).map((x, j) => `<span>${'ABCD'[j]})</span><span>${m(x)}</span>`).join('')}</div></div>`).join('')}</div>
<div class="anh"><div class="ust"><h1>Cevap Anahtarı ve Çözümler</h1><b>Öğretmen sayfası</b></div><table><tr><th>Soru</th><th>Cevap</th><th>Konu</th><th>Çözüm</th></tr>${Q.map((q, i) => `<tr><td>${i + 1}</td><td><b>${esc(q.dogru)}</b></td><td>${esc(q.konu)}</td><td>${m(q.cozum || '')}</td></tr>`).join('')}</table></div>${YAZDIR}</body></html>`;
  }
  const telafiDen = () => { const k = $('kcTel'); return k && (S.dSD || []).find(x => x.id === k.dataset.id); };
  function telAc(den) { if (!S.kcTel || S.kcTel.id !== den.id) S.kcTel = { id: den.id, onay: !!den.telafi.onay, sorular: JSON.parse(JSON.stringify(den.telafi.sorular)) }; return S.kcTel; }
  const telKaydet = t => fs.doc('sinifDeneme/' + t.id).update({ telafi: { sorular: t.sorular, onay: !!t.onay, tarih: damga() } });

  document.addEventListener('input', e => {
    const x = e.target, d = x.dataset || {};
    if (d.kcCevap) { (S.kcCevap = S.kcCevap || {})[d.kcCevap] = x.value; const b = (S.dSor || []).find(y => y.id === d.kcCevap), a = x.parentElement.querySelector('[data-kc-cy]'); if (a && b) a.href = cevapYol(b, x.value); }
    if (d.kcay) { const k = $('kcAylik'), al = n => k.querySelector(`[data-kcay="${n}"]`).value; (S.kcAy = S.kcAy || {})[k.dataset.key] = { hd: [al('h0'), al('h1'), al('h2')], not: al('not') }; }
    if (d.kct2 && x.type !== 'radio') { const den = telafiDen(); if (!den) return; const t = telAc(den), [i, a] = d.kct2.split('|'), q = t.sorular[+i]; if (a.startsWith('sik')) q.siklar[+a.slice(3)] = x.value; else q[a] = x.value; t.onay = false; }
  });
  document.addEventListener('change', e => {
    const x = e.target, d = x.dataset || {}; if (x.id === 'kcAySec') { S.kcAySec = x.value; ciz(); return; }
    if (d.kct2 && x.type === 'radio') { const den = telafiDen(); if (!den) return; const t = telAc(den), [i, , h] = d.kct2.split('|'); t.sorular[+i].dogru = h; t.sorular[+i].uyari = false; t.onay = false; ciz(); }
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || S.rol !== 'ogretmen') return; const d = b.dataset;
    try {
      if (d.kcCk) { const t = [...document.querySelectorAll('[data-kc-cevap]')].find(x => x.dataset.kcCevap === d.kcCk), y = [...document.querySelectorAll('[data-kc-cd]')].find(x => x.dataset.kcCd === d.kcCk); try { await navigator.clipboard.writeText(t.value); y.textContent = 'Kopyalandı.'; } catch (x) { t.select(); y.textContent = 'Metin seçildi, elle kopyala.'; } return; }
      if ('kcAypdf' in d) { const o = ogrenci(), k = $('kcAylik'); if (!k.dataset.key.startsWith(o.id)) return; const ay = k.dataset.ay; if (pencere(aylikHtml(o, ay, ayTaslak(o, ay, aylikVeri(o, ay)))) && o.aylikRapor !== ay) await fs.doc('ogrenciler/' + o.id).update({ aylikRapor: ay }); return; }
      if (d.kcTelafi) { const den = (S.dSD || []).find(x => x.id === d.kcTelafi); if (!den) return; if (den.telafi && !confirm('Şimdiki sorular silinip yenileri hazırlansın mı?')) return; S.kcTelYuk = den.id; ciz();
        try { const r = await telafiUret(den); S.kcTel = { id: den.id, onay: false, sorular: r.sorular }; await telKaydet(S.kcTel); if (r.eksik.length) alert('Şu konularda soru hazırlanamadı: ' + r.eksik.join(', ')); } finally { S.kcTelYuk = null; ciz(); } return; }
      if (d.kcTsil != null) { const t = telAc(telafiDen()); t.sorular.splice(+d.kcTsil, 1); t.onay = false; ciz(); return; }
      if ('kcTkay' in d) { const t = telAc(telafiDen()); await telKaydet(t); durumYaz('kcTelDurum', 'Kaydedildi.'); return; }
      if ('kcTonay' in d) { const den = telafiDen(), t = telAc(den), eksik = t.sorular.findIndex(q => !q.metin.trim() || q.siklar.some(x => !String(x).trim()) || !q.dogru); if (!t.sorular.length) return; if (eksik >= 0) { alert(`${eksik + 1}. soruda boş alan var.`); return; }
        const uy = t.sorular.filter(q => q.uyari).length; if (uy && !confirm(`${uy} soruda "Cevabı kontrol et" işareti var. Yine de onaylansın mı?`)) return;
        if (pencere(telafiHtml(den, t.sorular))) { t.onay = true; await telKaydet(t); ciz(); } return; }
    } catch (x) { alert(x && x.code ? hataMetni(x) : 'Tamamlanamadı: ' + (x.message || x)); b.disabled = false; }
  });
  // ---------- 8) Yedekten geri dönme denemesi ----------
  // Yedeği geri yüklemedeki yolun aynısından geçirir, bugünkü kayıtlarla karşılaştırır; veritabanına hiçbir şey yazmaz.
  const KOL_AD = { ogrenciler: 'Öğrenciler', denemeler: 'Denemeler', calismalar: 'Konu paketleri', soruTakip: 'Haftalık planlar', notlar: 'Koç notları', soruGiris: 'Soru girişleri', rozetler: 'Rozetler', cizelgeGun: 'Çizelge günleri', cizelgeHafta: 'Haftalık programlar', programPdf: 'Program PDF listesi', programPdfVeri: 'Program PDF dosyaları', yanlisDefteri: 'Yanlış defteri', sinifListe: 'Sınıf listeleri', sinifDeneme: 'Sınıf denemeleri', etutler: 'Kazanım çalışmaları', etutAnahtar: 'Çalışma anahtarları', soruBankasi: 'Soru bankası', sorular: 'Gelen sorular', fasikulTalep: 'Anlatım istekleri', kutuphaneTest: 'Kütüphane testleri', kutuphaneSoru: 'Kütüphane soruları', kutuphaneAnahtar: 'Kütüphane anahtarı', kullanicilar: 'Hesap kayıtları', duyurular: 'Yayın arşivi' };
  const duz = y => Array.isArray(y) ? y.map(duz) : y && typeof y === 'object' ? (typeof y.toMillis === 'function' ? { __ts: y.toMillis() } : Object.fromEntries(Object.keys(y).sort().map(k => [k, duz(y[k])]))) : y;
  const iz = y => JSON.stringify(duz(y)), kimliksiz = ({ id, ...v }) => v; // eslint-disable-line no-unused-vars
  async function yedekDene(gun) {
    const { v } = await yedekTopla(gun), sonuc = [], sorun = []; let n = 0;
    for (const c of YEDEK_GERI) {
      durumYaz('kcYDurum', `${KOL_AD[c] || c} karşılaştırılıyor…`);
      const L = v[c] || [], sn = await fs.collection(c).get(), S1 = new Map(sn.docs.map(d => [d.id, iz(kimliksiz(d.data()))])), s = { c, yedek: L.length, ayni: 0, degisen: 0, silinen: 0, yeni: 0 }, gor = new Set();
      for (const x of L) {
        if (!x || !x.id) { sorun.push(`${KOL_AD[c] || c}: kimliği olmayan kayıt`); continue; } gor.add(x.id); n++;
        const ham = kimliksiz(x), y = iz(canlan(ham)); if (y !== iz(ham)) { sorun.push(`${KOL_AD[c] || c}: ${x.id} çevrilirken değişti`); continue; }
        if (y.length > 1000000) sorun.push(`${KOL_AD[c] || c}: ${x.id} tek kayıt sınırını aşıyor`);
        if (!S1.has(x.id)) s.silinen++; else if (S1.get(x.id) === y) s.ayni++; else s.degisen++;
      }
      s.yeni = [...S1.keys()].filter(id => !gor.has(id)).length; if (!v[c] && S1.size) sorun.push(`${KOL_AD[c] || c}: yedekte hiç yok, sitede ${S1.size} kayıt var`); sn.docs.forEach(d => { const i = d.data().id; if (i !== undefined && i !== d.id) sorun.push(`${KOL_AD[c] || c}: ${d.id} kaydının "id" alanı geri yüklemede kaybolur`); }); if (s.yedek || s.yeni) sonuc.push(s);
    }
    return { gun, n, sonuc, sorun };
  }
  function yedekDeneKart() {
    const r = S.kcYedek; let ic = '';
    if (r) { const t = a => r.sonuc.reduce((s, x) => s + x[a], 0);
      ic = `<div class="note" style="margin:10px 0 0"><b>${r.sorun.length ? `Yedekte ${r.sorun.length} sorun var` : 'Yedek sağlam, geri yüklenebilir'}</b><p style="margin:4px 0 0">${trTarih(r.gun)} yedeğindeki ${r.n} kaydın ${r.sorun.length ? 'incelemesi bitti' : 'tamamı okundu ve geri yükleme biçimine çevrildi'}. ${t('ayni')} kayıt bugünküyle aynı, ${t('degisen')} kayıt yedekten sonra değişmiş, ${t('silinen')} kayıt silinmiş, ${t('yeni')} yeni kayıt eklenmiş. Hiçbir kayda yazılmadı.</p>${r.sorun.length ? `<ul class="kc-neden">${r.sorun.slice(0, 8).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
      <details class="kc-gd"><summary>Bölüm bölüm gör</summary><div class="scroll"><table><thead><tr><th>Bölüm</th><th>Yedekte</th><th>Aynı</th><th>Değişmiş</th><th>Silinmiş</th><th>Yeni</th></tr></thead><tbody>${r.sonuc.map(x => `<tr><td>${esc(KOL_AD[x.c] || x.c)}</td><td>${x.yedek}</td><td>${x.ayni}</td><td>${x.degisen}</td><td>${x.silinen}</td><td>${x.yeni}</td></tr>`).join('')}</tbody></table></div></details>`; }
    return `<div style="margin-top:12px"><button type="button" data-kc-ydene>Geri dönüşü dene (kayıtlara dokunmaz)</button> <span class="small" id="kcYDurum" role="status"></span>${ic}</div>`;
  }

  // ---------- 9) Yeni veliye kılavuz mesajı ----------
  const KILAVUZ = 'Merhaba, Koçluk Takip\'e hoş geldiniz. Veli hesabınız açıldı.\n\nGiriş: kocluktakip.com.tr, sağ üstteki "Giriş yap" düğmesi, Veli sekmesi.\n\nİlk hafta neye bakacağınızı ve günleri nasıl onaylayacağınızı bu sayfada resimlerle anlattım:\nhttps://kocluktakip.com.tr/veli-kilavuzu.html\n\nTakıldığınız yerde bana yazabilirsiniz.';
  const kilavuzKart = () => `<section class="card"><h2>Yeni veliye kılavuz gönder</h2><p class="small">Hesabı açtıktan sonra gönder. Mesajda şifre yer almaz.</p><div class="kc-alt"><a class="wa-dug" target="_blank" rel="noopener" href="${esc(wa(KILAVUZ))}">WhatsApp'tan gönder ↗</a><button type="button" data-kc-kilavuz>Mesajı kopyala</button><a href="veli-kilavuzu.html" target="_blank" rel="noopener">Kılavuzu gör</a><span class="small" id="kcKDurum" role="status"></span></div></section>`;
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-kc-ydene],[data-kc-kilavuz]'); if (!b || S.rol !== 'ogretmen') return;
    if ('kcKilavuz' in b.dataset) { try { await navigator.clipboard.writeText(KILAVUZ); durumYaz('kcKDurum', 'Kopyalandı.'); } catch (x) { prompt('Mesajı kopyala:', KILAVUZ); } return; }
    const gun = ($('yedekSec') || {}).value; if (!gun) return; b.disabled = true; S.kcYedek = null; durumYaz('kcYDurum', 'Yedek okunuyor…');
    try { S.kcYedek = await yedekDene(gun); S.yedekAcik = true; durumYaz('yedekDurum', ''); ciz(); } catch (x) { b.disabled = false; durumYaz('kcYDurum', 'Deneme tamamlanamadı: ' + hataMetni(x)); }
  });

  // ---------- 10) Gizli Test Profilleri (Yalnızca Öğretmen / Denetim) ----------
  // Siteye eklenen yeni özellikleri gerçek öğrenci ve veli gözüyle denetlemek için 1 boş öğrenci + 1 veli profili.
  // Hiçbir sahte veri içermez; gerçek öğrencilerin vitrin, sınıf analizi ve günlük bildirimlerine karışmaz.
  const TP_KOLEKSIYON = ['denemeler', 'calismalar', 'soruTakip', 'notlar', 'soruGiris', 'rozetler', 'cizelgeGun', 'cizelgeHafta', 'programPdf', 'programPdfVeri', 'yanlisDefteri', 'etutler', 'etutAnahtar', 'fasikulTalep', 'kutuphaneTest', 'sunuIlerleme'];
  const testOgrBul = () => (S.ogr || []).find(o => o.test) || null;
  function testVeriSayisi(o) {
    if (!o) return { toplam: 0, parca: [] };
    const say = [
      ['deneme', (S.dDen || []).filter(x => x.ogrenci === o.id && !x.silindi).length],
      ['çizelge', (S.dCzG || []).filter(x => x.ogrenci === o.id).length + (S.dCzH || []).filter(x => x.ogrenci === o.id).length],
      ['plan/not', (S.dSoru || []).filter(x => x.ogrenci === o.id).length + (S.dNot || []).filter(x => x.ogrenci === o.id).length + (S.dGir || []).filter(x => x.ogrenci === o.id).length],
      ['çalışma', (S.dEtut || []).filter(x => x.ogrenci === o.id).length + (S.dCal || []).filter(x => x.ogrenci === o.id && !x.silindi).length],
      ['kütüphane/sunu', (S.dKut || []).filter(x => x.ogrenci === o.id).length + (S.dSunu || []).filter(x => x.ogrenci === o.id).length],
      ['yanlış/rozet', (S.dYan || []).filter(x => x.ogrenci === o.id).length + (S.dRoz || []).filter(x => x.ogrenci === o.id).length]
    ].filter(([, n]) => n > 0);
    return { toplam: say.reduce((t, [, n]) => t + n, 0), parca: say.map(([ad, n]) => `${n} ${ad}`) };
  }
  function testProfilKart() {
    if (S.rol !== 'ogretmen') return '';
    const o = testOgrBul();
    const notKutu = S.tpNot ? `<div class="note" style="margin-top:10px">${S.tpNot}${S.tpKopya ? ` <button type="button" class="baglanti" data-tp-kopya>Giriş bilgilerini kopyala</button>` : ''}</div>` : '';
    if (!o) {
      const sOgr = S.tpS1 || (S.tpS1 = yeniSifre() + 't');
      const sVel = S.tpS2 || (S.tpS2 = yeniSifre() + 'v');
      return `<section class="card kc-kart" id="tpKart"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><h2 style="margin:0">Test Profilleri (Denetim)</h2><span class="tag t-mid">Gizli · Yalnızca Biz</span></div>
        <p class="small" style="margin-top:6px">Siteye koyduğumuz özellikleri gerçek öğrenci ve veli gözüyle denetlemek için <b>1 öğrenci + 1 veli</b> test profili oluşturur. Profiller <b>tamamen boş (sıfır veri)</b> açılır; bizim yüklemediğimiz hiçbir örnek veri yer almaz. Diğer kullanıcılara açılmaz, sınıf analizi ve vitrine karışmaz.</p>
        <form id="tpForm" autocomplete="off">
          <div class="tp-form">
            <label>Test profili adı<input id="tpAd" required maxlength="60" value="Test Öğrenci"></label>
            <label>Başlangıç sınıfı<select id="tpSinif">${[5, 6, 7, 8].map(s => `<option value="${s}"${s === 7 ? ' selected' : ''}>${s}. sınıf${s === 8 ? ' (LGS)' : ''}</option>`).join('')}</select></label>
            <label>Öğrenci kullanıcı adı<input id="tpOgrKad" required maxlength="30" autocapitalize="none" value="test.ogrenci"></label>
            <label>Öğrenci şifresi<input id="tpOgrSif" required minlength="6" maxlength="40" value="${esc(sOgr)}"></label>
            <label>Veli kullanıcı adı<input id="tpVelKad" required maxlength="30" autocapitalize="none" value="test.veli"></label>
            <label>Veli şifresi<input id="tpVelSif" required minlength="6" maxlength="40" value="${esc(sVel)}"></label>
          </div>
          <div class="kc-alt"><button type="submit" class="btn-teal" id="tpKur">Öğrenci ve Veli Test Profillerini Oluştur</button><span class="small" id="tpDurum" role="status"></span></div>
        </form>${notKutu}</section>`;
    }
    const H = hesapListesi();
    const hOgr = H.find(h => h.uid === o.uid) || H.find(h => h.rol !== 'veli' && h.ogrenci === o.id);
    const vUids = o.veliler || [];
    const hVel = H.find(h => vUids.includes(h.uid)) || H.find(h => h.rol === 'veli' && h.ogrenci === o.id);
    const vSay = testVeriSayisi(o);
    return `<section class="card kc-kart" id="tpKart"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><h2 style="margin:0">Test Profilleri (Denetim)</h2><span class="tag t-ok">Aktif · Gizli</span></div>
      <p class="small" style="margin-top:6px">Yalnızca bizim denetimimiz için ayrılmış izole test profilleri. Gerçek öğrencilerin listesine, sınıf analizine, vitrinine ve günlük hatırlatmalarına karışmaz.</p>
      <div class="tp-grid">
        <div class="tp-kutu"><h3><span>Test Öğrencisi</span><span class="tag t-teal">Öğrenci</span></h3>
          <div><b>${esc(o.ad)}</b> · <code>@${esc((hOgr && hOgr.kad) || o.kullanici || '—')}</code></div>
          <div class="tp-satir">${hOgr ? `${durumNokta(hOgr)}<span class="small">${esc(sonGorulmeMetni(hOgr))}</span>` : '<span class="small">Hesap bağlı değil</span>'}</div>
          <div class="tp-satir"><label class="small" style="display:flex;align-items:center;gap:6px">Test sınıfı:<select data-tp-sinif="${esc(o.id)}" aria-label="Test sınıf düzeyi" style="min-height:34px;padding:2px 8px">${[5, 6, 7, 8].map(s => `<option value="${s}"${(+o.sinif || 7) === s ? ' selected' : ''}>${s}. sınıf${s === 8 ? ' (LGS)' : ''}</option>`).join('')}</select></label></div>
        </div>
        <div class="tp-kutu"><h3><span>Test Velisi</span><span class="tag t-mid">Veli</span></h3>
          <div><b>${esc((hVel && hVel.ad) || ('Veli · ' + o.ad))}</b> · <code>@${esc((hVel && hVel.kad) || (o.veliKullanicilar || [])[0] || '—')}</code></div>
          <div class="tp-satir">${hVel ? `${durumNokta(hVel)}<span class="small">${esc(sonGorulmeMetni(hVel))}</span>` : '<span class="small">Hesap bağlı değil</span>'}</div>
          <div class="tp-satir"><span class="small">Bağlı öğrenci: <b>${esc(o.ad)}</b> (yalnızca bu profili görür)</span></div>
        </div>
      </div>
      <div class="small" style="margin:4px 0 8px"><b>Mevcut test verisi:</b> ${vSay.toplam ? `${esc(vSay.parca.join(' · '))}` : 'Tamamen boş (0 kayıt) — yalnızca yüklediğiniz veriler burada görünür.'}</div>
      <div class="kc-alt">
        <button type="button" class="btn-teal" data-tp-ac="${esc(o.id)}">Test öğrencisinin panelini aç</button>
        <button type="button" data-tp-sifirla="${esc(o.id)}"${vSay.toplam ? '' : ' disabled'}>Test verilerini sıfırla</button>
        <button type="button" class="red" data-tp-kaldir="${esc(o.id)}">${S.tpSilOnay === o.id ? 'Emin misin? İki hesabı da sil' : 'Test profillerini kaldır'}</button>
        <span class="small" id="tpDurum" role="status"></span>
      </div>${notKutu}</section>`;
  }
  async function testVerileriTemizle(oid) {
    let silinen = 0;
    for (const kol of TP_KOLEKSIYON) {
      const sn = await fs.collection(kol).where('ogrenci', '==', oid).get();
      let bt = fs.batch(), say = 0;
      for (const d of sn.docs) { bt.delete(d.ref); say++; silinen++; if (say >= 400) { await bt.commit(); bt = fs.batch(); say = 0; } }
      if (say) await bt.commit();
    }
    try { await fs.doc('vitrin/' + oid).delete(); } catch (x) { }
    return silinen;
  }
  async function testProfilleriOlustur() {
    const ad = ($('tpAd').value || '').trim();
    const sinif = +($('tpSinif').value || 7);
    const ogrKad = kadTemiz($('tpOgrKad').value);
    const ogrSif = ($('tpOgrSif').value || '').trim();
    const velKad = kadTemiz($('tpVelKad').value);
    const velSif = ($('tpVelSif').value || '').trim();
    if (ad.length < 2) return durumYaz('tpDurum', 'Profil adını yazın.');
    if (ogrKad.length < 3 || velKad.length < 3) return durumYaz('tpDurum', 'Kullanıcı adları en az 3 karakter olmalı.');
    if (ogrKad === velKad) return durumYaz('tpDurum', 'Öğrenci ve veli kullanıcı adları farklı olmalı.');
    if (ogrKad === ogrtKad() || velKad === ogrtKad()) return durumYaz('tpDurum', 'Öğretmen kullanıcı adı kullanılamaz.');
    if (ogrSif.length < 6 || velSif.length < 6) return durumYaz('tpDurum', 'Şifreler en az 6 karakter olmalı.');
    const dug = $('tpKur'); if (dug) dug.disabled = true;
    durumYaz('tpDurum', 'Test hesapları oluşturuluyor…');
    const FV = firebase.firestore.FieldValue;
    let ogrUser = null, velUser = null;
    try {
      const app = firebase.apps.find(a => a.name === 'kayit') || firebase.initializeApp(AY.firebase, 'kayit');
      const c1 = await app.auth().createUserWithEmailAndPassword(ePosta(ogrKad), ogrSif);
      ogrUser = c1.user; const ogrUid = ogrUser.uid;
      await app.auth().signOut();
      try {
        const c2 = await app.auth().createUserWithEmailAndPassword(ePosta(velKad), velSif);
        velUser = c2.user; const velUid = velUser.uid;
        await app.auth().signOut();
        const oid = 'test_' + Date.now().toString(36);
        await fs.doc('ogrenciler/' + oid).set({
          ad, sinif, dersler: ['turkce'], test: true, olusturma: bugun,
          uid: ogrUid, kullanici: ogrKad, veliler: [velUid], veliKullanicilar: [velKad], erisenler: [ogrUid, velUid]
        });
        await fs.doc('kullanicilar/' + ogrUid).set({ kad: ogrKad, ad, rol: 'ogrenci', durum: 'onayli', ogrenci: oid, test: true, kaynak: 'test', olusturma: FV.serverTimestamp(), onayTarihi: FV.serverTimestamp() });
        await fs.doc('kullanicilar/' + velUid).set({ kad: velKad, ad: 'Veli · ' + ad, rol: 'veli', durum: 'onayli', ogrenci: oid, test: true, kaynak: 'test', olusturma: FV.serverTimestamp(), onayTarihi: FV.serverTimestamp() });
        S.tpS1 = null; S.tpS2 = null;
        S.tpKopya = `Koçluk Takip — Gizli Test Profilleri (Sadece Yönetim)\nAdres: https://kocluktakip.com.tr\n\n[Öğrenci Sekmesi]\nKullanıcı adı: ${ogrKad}\nŞifre: ${ogrSif}\n\n[Veli Sekmesi]\nKullanıcı adı: ${velKad}\nŞifre: ${velSif}`;
        S.tpNot = `<b>Gizli test profilleri hazır (0 veri).</b> Öğrenci: <code>${esc(ogrKad)}</code> / <code>${esc(ogrSif)}</code> · Veli: <code>${esc(velKad)}</code> / <code>${esc(velSif)}</code>. Bu bilgileri yalnızca kendi notunuza kaydedin; başka kimseye vermeyin.`;
        S.hZorla = true; ciz();
      } catch (x2) {
        if (ogrUser) { try { await api('/yonetim', { islem: 'sil', uid: ogrUser.uid }); } catch (e) { } }
        throw x2;
      }
    } catch (x) {
      if (dug) dug.disabled = false;
      durumYaz('tpDurum', (x && x.code === 'auth/email-already-in-use') ? 'Bu kullanıcı adlarından biri zaten kullanılıyor; farklı bir kullanıcı adı yazın.' : hataMetni(x));
    }
  }
  document.addEventListener('submit', e => {
    if (e.target.id !== 'tpForm' || S.rol !== 'ogretmen') return;
    e.preventDefault(); testProfilleriOlustur();
  });
  document.addEventListener('change', async e => {
    const s = e.target.closest && e.target.closest('[data-tp-sinif]');
    if (!s || S.rol !== 'ogretmen') return;
    const oid = s.dataset.tpSinif, sn = +s.value || 7;
    try { await fs.doc('ogrenciler/' + oid).update({ sinif: sn }); durumYaz('tpDurum', `Test profili ${sn}. sınıf olarak güncellendi.`); }
    catch (x) { durumYaz('tpDurum', 'Güncellenemedi: ' + hataMetni(x)); }
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-tp-ac],[data-tp-sifirla],[data-tp-kaldir],[data-tp-kopya]');
    if (!b || S.rol !== 'ogretmen') return;
    const d = b.dataset;
    if ('tpKopya' in d) {
      const m = S.tpKopya || '';
      try { await navigator.clipboard.writeText(m); b.textContent = 'Kopyalandı ✓'; }
      catch (x) { prompt('Test giriş bilgilerini kopyala:', m); }
      return;
    }
    if (d.tpAc) { ogrAc(d.tpAc); location.hash = '#ozet'; return; }
    if (d.tpSifirla) {
      if (!confirm('Test öğrencisine yüklediğiniz tüm deneme, çizelge, plan, not, etüt ve sunu ilerlemeleri silinip profil tekrar sıfır verili hâle getirilsin mi? (Giriş hesapları korunur.)')) return;
      b.disabled = true; durumYaz('tpDurum', 'Test verileri temizleniyor…');
      try { const n = await testVerileriTemizle(d.tpSifirla); S.tpNot = `Test profili sıfırlandı (${n} kayıt temizlendi). Profil yeniden tamamen boş.`; S.hZorla = true; ciz(); }
      catch (x) { b.disabled = false; durumYaz('tpDurum', 'Temizlenemedi: ' + hataMetni(x)); }
      return;
    }
    if (d.tpKaldir) {
      const oid = d.tpKaldir;
      if (S.tpSilOnay !== oid) { S.tpSilOnay = oid; S.hZorla = true; ciz(); return; }
      S.tpSilOnay = null; b.disabled = true; durumYaz('tpDurum', 'Test profilleri kaldırılıyor…');
      try {
        const o = S.ogr.find(x => x.id === oid);
        await testVerileriTemizle(oid);
        const H = hesapListesi().filter(h => h.ogrenci === oid || (o && (o.erisenler || []).includes(h.uid)));
        for (const h of H) { try { await hesapSil(h); } catch (er) { } }
        await fs.doc('ogrenciler/' + oid).delete();
        S.tpNot = 'Test profilleri ve tüm test verileri kalıcı olarak kaldırıldı.'; S.tpKopya = ''; S.hZorla = true; ciz();
      } catch (x) { b.disabled = false; durumYaz('tpDurum', 'Kaldırılamadı: ' + hataMetni(x)); }
    }
  });

  window.KT_Koc = { aktarKart, taslakKart, mesajKart, bugunEk, bugunAlt, bugunSonra, taslakUret, haftaMesaji, temizle, esle, cevapAlani, aylikKart, aylikVeri, telafiKart, yedekDeneKart, kilavuzKart, testProfilKart };
};
