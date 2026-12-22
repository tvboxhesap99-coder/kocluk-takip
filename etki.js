// Koçluk Takip · İşe yaradı mı?
// Üzerinde çalışılan bir konunun denemelerdeki başarısını, çalışmaya başlamadan önce ve sonra karşılaştırır. Yalnızca öğretmen görür; yeni kayıt tutmaz.
// Çalışma sayılanlar: verilen konu paketi, bitirilen kazanım testi, haftalık planda o konudan çözülen en az 20 soru.
// Önce: başlangıç gününe kadarki son 3 deneme. Sonra: başlangıçtan sonraki son 3 deneme. Yüzdeler, bu denemelerdeki soruların toplamından çıkar.
(function () {
  let C = null;
  const EN_AZ_SORU = 4, EN_AZ_COZULEN = 20, FARK = .15;
  const gunOf = ms => new Date(ms).toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
  const topla = L => L.reduce((t, x) => ({ d: t.d + x.d, soru: t.soru + x.soru, n: t.n + 1 }), { d: 0, soru: 0, n: 0 });
  const oran = x => x.soru ? x.d / x.soru : 0;

  // Denemelerdeki konular: anahtar → [{ tarih, d, soru }]
  function gecmis(o) {
    const ders = C.secDers(o), m = new Map();
    for (const dn of C.denemeler(o)) for (const k of dn.konular || []) {
      if (!ders.includes(k.ders) || !(+k.soru > 0)) continue;
      const a = k.ders + '|' + k.konu; if (!m.has(a)) m.set(a, []);
      m.get(a).push({ tarih: dn.tarih, d: +k.d || 0, soru: +k.soru });
    }
    return m;
  }
  // Paket ya da çalışma adı denemedeki konu adıyla birebir aynı olmayabilir; iki yönde de benziyorsa eşleşir.
  function esle(ders, konu, m) {
    if (m.has(ders + '|' + konu)) return ders + '|' + konu;
    let en = null, puan = 0;
    for (const a of m.keys()) { const [d, k] = a.split('|'); if (d !== ders) continue; const p = Math.min(C.etBenzer(k, konu), C.etBenzer(konu, k)); if (p > puan) { puan = p; en = a; } }
    return puan >= .75 ? en : null;
  }
  function olc(kayit, bas) {
    const once = topla(kayit.filter(x => x.tarih <= bas).slice(-3)), sonra = topla(kayit.filter(x => x.tarih > bas).slice(-3));
    const a = oran(once), b = oran(sonra), fark = b - a;
    const durum = !sonra.soru ? 'bekle' : !once.soru ? 'oncesiz' : once.soru < EN_AZ_SORU || sonra.soru < EN_AZ_SORU ? 'az' : a >= .8 && b >= .8 ? 'korundu' : fark >= FARK ? 'artti' : fark <= -FARK ? 'dustu' : 'ayni';
    return { once, sonra, a, b, fark, durum };
  }
  const DURUM = {
    artti: ['Arttı', 't-ok'], korundu: ['Güçlü korundu', 't-ok'], ayni: ['Belirgin değişim yok', 't-mid'], dustu: ['Düştü', 't-bad'],
    az: ['Soru sayısı az', 't-gray'], oncesiz: ['Öncesi yok', 't-gray'], bekle: ['Sonraki deneme bekleniyor', 't-gray']
  };
  function oneri(x) {
    if (x.durum === 'artti') return x.b >= .8 ? 'Arada tekrar yeterli.' : 'Aynı yöntemle devam et.';
    if (x.durum === 'korundu') return 'Arada tekrar yeterli.';
    if (x.durum === 'ayni' && x.b >= .8) return 'Başarı zaten yüksek; arada tekrar yeterli.';
    if (x.durum === 'ayni' || x.durum === 'dustu') return x.coz >= 60 ? 'Çok soru çözülmüş ama başarı artmamış; konu anlatımına dön.' : 'Konu anlatımını yeniden ver, soru sayısını artır.';
    return '';
  }
  function hesapla(o) {
    const S = C.S, m = gecmis(o), is = new Map(), disarida = new Set();
    const ekle = (ders, konu, tarih, tur, soru) => {
      if (!C.secDers(o).includes(ders) || !tarih) return;
      const a = esle(ders, konu, m); if (!a) { if (tur !== 'soru') disarida.add(konu); return; }
      const x = is.get(a) || { a, paket: 0, test: 0, coz: 0, bas: null, ilkSoru: null };
      if (tur === 'soru') { x.coz += soru; if (!x.ilkSoru || tarih < x.ilkSoru) x.ilkSoru = tarih; }
      else { x[tur]++; if (!x.bas || tarih < x.bas) x.bas = tarih; }
      is.set(a, x);
    };
    for (const c of C.calismalar(o)) ekle(c.ders, c.konu, c.tarih, 'paket');
    for (const e of C.etutleri(o)) for (const s of Object.values(e.ilerleme || {})) if (s && s.bitti) ekle(e.ders, e.konu, gunOf(C.msOf(s.bitti)), 'test');
    for (const t of (S.dSoru || []).filter(x => x.ogrenci === o.id)) {
      const k = (C.haftaKaydi(o, t.hafta) || {}).kalemler || {};
      for (const v of Object.values(k)) if (+v.cozulen > 0) ekle(v.ders, v.konu, t.hafta, 'soru', +v.cozulen);
    }
    const L = [];
    for (const x of is.values()) {
      if (x.coz >= EN_AZ_COZULEN && (!x.bas || x.ilkSoru < x.bas)) x.bas = x.ilkSoru;
      if (!x.bas) continue;
      const [ders, konu] = x.a.split('|'); L.push({ ...x, ders, konu, ...olc(m.get(x.a), x.bas) });
    }
    const SIRA = { dustu: 0, ayni: 1, artti: 2, korundu: 3, az: 4, oncesiz: 5, bekle: 6 };
    L.sort((p, q) => SIRA[p.durum] - SIRA[q.durum] || p.fark - q.fark);
    // Karşılaştırma: aynı dönemde üzerinde çalışılmayan konular ne yaptı?
    const olculen = L.filter(x => ['artti', 'korundu', 'ayni', 'dustu'].includes(x.durum));
    const orta = olculen.map(x => x.bas).sort()[Math.floor(olculen.length / 2)];
    const diger = orta ? [...m].filter(([a]) => !is.has(a)).map(([, k]) => olc(k, orta)).filter(x => ['artti', 'korundu', 'ayni', 'dustu'].includes(x.durum)) : [];
    const ort = A => A.reduce((t, x) => t + x.fark, 0) / A.length;
    return { L, olculen, disarida: [...disarida], fark: olculen.length >= 3 && diger.length >= 3 ? [ort(olculen), ort(diger), diger.length] : null };
  }
  const isaretli = f => { const p = Math.round(f * 100); return p ? (p > 0 ? '+' : '−') + Math.abs(p) : '0'; };
  const yuzde = (x, y) => x.soru ? `<b>${C.pct(y)}</b> <span class="small">${x.d}/${x.soru} soru</span>` : '—';
  const etiket = x => { const [ad, cls] = DURUM[x.durum]; return `<span class="tag ${cls}">${ad}</span>`; };

  function kart(o) {
    if (C.S.rol !== 'ogretmen') return '';
    const h = hesapla(o), e = C.esc, bas = '<h2 style="margin-top:0">İşe yaradı mı?</h2>';
    if (!h.L.length) return `<section class="card ek-kart">${bas}<p class="small" style="margin:0">Bir konuda paket verildiğinde, kazanım testi bitirildiğinde ya da haftalık plandan en az ${EN_AZ_COZULEN} soru çözüldüğünde, o konunun denemelerdeki değişimi burada görünür.</p></section>`;
    const say = d => h.olculen.filter(x => d.includes(x.durum)).length, iyi = say(['artti', 'korundu']);
    const ozet = h.olculen.length ? `Ölçülebilen <b>${h.olculen.length}</b> konunun <b>${iyi}</b> tanesinde başarı arttı ya da yüksek kaldı.` : 'Henüz sonucu ölçülebilen konu yok; sonraki denemeler işlendikçe dolacak.';
    const kiyas = h.fark ? `<p class="small ek-kiyas">Çalışılan konularda ortalama değişim <b>${isaretli(h.fark[0])} puan</b>, çalışılmayan ${h.fark[2]} konuda <b>${isaretli(h.fark[1])} puan</b>.</p>` : '';
    const yaptigi = x => [x.paket ? 'konu paketi' : '', x.test ? `${x.test} kazanım testi` : '', x.coz ? `${x.coz} soru` : ''].filter(Boolean).join(' · ');
    return `<section class="card ek-kart">${bas}<p style="margin:0 0 4px">${ozet}</p>${kiyas}
    <table class="stack ek-tablo"><thead><tr><th>Konu</th><th>Yapılan çalışma</th><th>Önce</th><th>Sonra</th><th>Sonuç</th></tr></thead><tbody>${h.L.map(x => `<tr><td data-l="Konu"><b>${e(x.konu)}</b><div class="small">${e(C.dersAdi(x.ders))}</div></td><td data-l="Çalışma">${e(yaptigi(x))}<div class="small">${C.trTarih(x.bas)} tarihinden beri</div></td><td data-l="Önce">${yuzde(x.once, x.a)}</td><td data-l="Sonra">${yuzde(x.sonra, x.b)}</td><td data-l="Sonuç">${etiket(x)}${oneri(x) ? `<div class="small">${oneri(x)}</div>` : ''}</td></tr>`).join('')}</tbody></table>
    <details class="ek-nasil"><summary>Nasıl hesaplanıyor?</summary><p class="small">Çalışmanın başladığı günden önceki son 3 deneme ile sonraki son 3 deneme karşılaştırılır. ${FARK * 100} puandan küçük farklar değişim sayılmaz. İki tarafta da en az ${EN_AZ_SORU} soru yoksa sonuç söylenmez. Denemelerin zorluğu farklı olabileceği için bunu kesin kanıt değil, yol gösterici bilgi say.</p>${h.disarida.length ? `<p class="small">Denemelerdeki bir konuyla eşleşmediği için ölçülemeyenler: ${h.disarida.map(e).join(', ')}.</p>` : ''}</details></section>`;
  }
  // "Verilen konu anlatımları" tablosundaki "Düzeldi mi?" sütunu da aynı hesabı kullanır.
  function hucre(o, c) {
    const m = gecmis(o), a = esle(c.ders, c.konu, m); if (!a) return '<span class="small">Denemelerde bu konu yok</span>';
    const x = olc(m.get(a), c.tarih);
    return (x.once.soru && x.sonra.soru ? `<span class="small">${C.pct(x.a)} → ${C.pct(x.b)}</span> ` : '') + etiket(x);
  }
  window.KT_Etki = { init(c) { C = c; }, kart, hucre };
})();
