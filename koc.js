// Koçluk Takip · koç araçları
// Yalnızca öğretmen girişinde yüklenir (index.html → kocYukle); ziyaretçi, öğrenci ve veli bu dosyayı indirmez.
// 1) Optik Analiz'den gelen denemeyi alma  2) gelecek haftanın plan taslağı  3) Bugün sayfasından onay  4) veliye haftalık mesaj
window.KT_KocKur = function (B) {
  if (window.KT_Koc) return;
  const { S, fs, $, esc, trTarih, f1, gunEkle, bugun, ogrenci, ogrAc, secDers, denemeler, calismalar, konuIstat, ciz, durumYaz, hataMetni, msOf, adSade, dersAd, toplamNet, planKalemleri, haftaKaydiHam, etBenzer, bekleyenler, istekKart, sdSiniflar, sdSonuclar, sdPuan, sdYayinla, sdYayinYaz, skAyar, skYayinda, skYenile, CZ_GUN, czBuHafta, czBugunGun, czHaftaSon, czGirisSon, czProgram, czHaftaDoc, czGunDoc, czGunProg, czDurum, czToplam, czOzet, czSay, czDers, czGirisOku } = B; // index.html'den gelen ortak işlevler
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
.kc-secim{display:flex;gap:10px;align-items:flex-start;margin:10px 0}.kc-secim input{margin-top:4px;flex:none}`;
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
      if (!r.ad) continue; const b = S.ogr.filter(o => adSade(o.ad) === adSade(r.ad)); if (b.length !== 1) continue;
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
    const kayit = { ad: v.ad, tarih: v.tarih, soru: v.soru, anahtar: v.anahtar, satirlar: { ...((e && e.satirlar) || {}), ...m.satirlar }, optikId: v.id };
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
      if (!czProgram(o, czBuHafta())) continue; const t = taslakHafta(o);
      if ((g >= 5 || t === czBuHafta()) && !taslakBitti(o, t)) ekle(g === 5 ? 2 : 1, `${o.ad}: ${aralik(t)} plan taslağı onayını bekliyor`, 'Program ve üç hedef hazır; bakıp onaylaman yeterli.', 'plan', o.id);
      const h = mesajHafta(); if ((g === 6 || g <= 1) && czProgram(o, h) && !mesajGitti(o, h)) ekle(2, `${o.ad}: haftalık veli mesajı hazır`, `${aralik(h)} haftasının özeti.`, 'veli', o.id, { tur: 'mesaj', h });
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
  window.KT_Koc = { aktarKart, taslakKart, mesajKart, bugunEk, bugunAlt, bugunSonra, taslakUret, haftaMesaji, temizle, esle };
};
