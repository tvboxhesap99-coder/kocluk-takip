// Koçluk Takip · Kütüphane & Akıllı 6×15 Test Sistemi
// 7. sınıf kaynak kitaplarındaki 2.595 özgün sorudan öğrencinin eksiklerine ve haftalık planına göre
// rastgele, tekrar etmeyen 15 soruluk 6 testlik paketler ve serbest testler üretir.
(function(){
  let C = null; // index.html içinden verilen yardımcılar
  const HARF = 'ABCD';
  const DERS_SIRA = ['turkce', 'matematik', 'fen', 'sosyal', 'ingilizce', 'din'];
  const KAYNAK_AD = {
    unite: 'Ünite Kitabı',
    kavra: 'Kavra ★☆☆',
    gelistir: 'Geliştir ★★☆',
    zirve: 'Zirve ★★★',
    konu: 'Konu Testi'
  };
  const SV_AD = { 1: 'Temel', 2: 'Orta', 3: 'Zirve' };

  const K = {
    yukleniyor: false,
    yuklendi: false,
    hata: null,
    sorular: [],
    harita: new Map(),
    coz: null,
    onizleId: null,
    saat: null,
    filtre: { ders: 'matematik', unite: '', kaynak: '', adet: 15, sureli: true },
    paketMod: 'karma',
    uretiliyor: false,
    mesaj: ''
  };

  // Soru bankası (cevap anahtarı içermez) için 24 saatlik IndexedDB önbelleği — gizli modda/hatada sessizce Firestore'a düşer
  const IDB_AD = 'kt_kutuphane_cache_v1', IDB_STORE = 'banka', IDB_KEY = 'sorular_7', IDB_TTL = 24 * 60 * 60 * 1000;
  function idbAc() {
    return new Promise((res, rej) => {
      try {
        if (!window.indexedDB) return rej(new Error('no-idb'));
        const req = indexedDB.open(IDB_AD, 1);
        req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE); };
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error);
      } catch (e) { rej(e); }
    });
  }
  function idbOku() {
    return idbAc().then(db => new Promise(res => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const g = tx.objectStore(IDB_STORE).get(IDB_KEY);
        g.onsuccess = () => {
          const v = g.result;
          db.close();
          if (v && Array.isArray(v.sorular) && v.sorular.length && (Date.now() - (+v.t || 0) < IDB_TTL)) res(v.sorular);
          else res(null);
        };
        g.onerror = () => { db.close(); res(null); };
      } catch (e) { try { db.close(); } catch (_) {} res(null); }
    })).catch(() => null);
  }
  function idbYaz(sorular) {
    return idbAc().then(db => new Promise(res => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ t: Date.now(), sorular }, IDB_KEY);
        tx.oncomplete = () => { db.close(); res(true); };
        tx.onerror = () => { db.close(); res(false); };
      } catch (e) { try { db.close(); } catch (_) {} res(false); }
    })).catch(() => false);
  }

  function bankYukle() {
    if (K.yuklendi || K.yukleniyor) return;
    // Hatadan sonra 30 saniye beklenir; yoksa sayfa her çizimde yeniden yüklemeye çalışır. "Tekrar dene" düğmesi hatayı temizleyip beklemeden dener.
    if (K.hata && Date.now() - K.hataAn < 30000) return;
    K.yukleniyor = true;
    K.hata = null;
    if (!C.fs()) { K.yukleniyor = false; return; }
    // Sorular girişin arkasında (Firestore) durur ve cevap içermez. Cevap anahtarını yalnızca öğretmen okur;
    // öğrenci ve veli, test bittikten sonra sunucunun teste yazdığı anahtarı görür.
    const ogrt = C.S.rol === 'ogretmen';
    const bitir = (sorular, an) => {
      const kopya = ogrt ? sorular.map(q => ({ ...q })) : sorular;
      const cvp = an && an.exists ? JSON.parse(an.data().cevap) : {};
      if (ogrt) for (const q of kopya) q.a = cvp[q.id];
      K.sorular = kopya;
      K.harita = new Map(K.sorular.map(q => [q.id, q]));
      K.yuklendi = true;
      K.yukleniyor = false;
      if (C) C.ciz();
    };
    idbOku().then(onbellek => {
      if (onbellek) {
        return (ogrt ? C.fs().doc('kutuphaneAnahtar/7').get() : Promise.resolve(null))
          .then(an => bitir(onbellek, an));
      }
      return Promise.all([
        C.fs().collection('kutuphaneSoru').get(),
        ogrt ? C.fs().doc('kutuphaneAnahtar/7').get() : null
      ]).then(([sn, an]) => {
        const L = sn.docs.filter(x => x.id !== 'icerik').map(x => x.data()).sort((a, b) => a.sira - b.sira);
        if (!L.length) throw new Error('soru bulunamadı');
        const sorular = L.flatMap(x => JSON.parse(x.veri));
        idbYaz(sorular);
        bitir(sorular, an);
      });
    }).catch(err => {
      K.yukleniyor = false;
      K.hataAn = Date.now();
      K.hata = 'Kütüphane soruları yüklenemedi: ' + (err && err.message ? err.message : err);
      if (C) C.ciz();
    });
  }

  // Biten testin anahtarını ve sonucunu sunucudan al (sunucu bunları test kaydına da yazar)
  const istenen = new Map();
  function anahtarAl(t, zorla) {
    if (!t || !t.bitti || t.anahtar) return Promise.resolve(!!(t && t.anahtar));
    if (istenen.has(t.id) && !zorla) return istenen.get(t.id);
    const is = C.api('/kutuphane-bitir', { test: t.id })
      .then(r => {
        const g = (C.S.dKut || []).find(x => x.id === t.id) || t;
        for (const x of new Set([t, g])) { x.anahtar = r.anahtar; x.sonuc = r.sonuc; }
        return true;
      })
      .catch(() => { istenen.delete(t.id); return false; });
    istenen.set(t.id, is);
    return is;
  }

  function fmtZengin(str) {
    if (!str) return '';
    // Önce HTML kaçışını yap, sonra kontrollü biçimlendirmeleri uygula
    let s = C.esc(String(str));
    // İzin verilen temel HTML etiketlerini (em, sub, sup) geri aç
    s = s.replace(/&lt;(\/?(?:em|sub|sup|b|i|u))&gt;/gi, '<$1>');
    // <u-key>...</u-key>
    s = s.replace(/&lt;u-key&gt;(.*?)&lt;\/u-key&gt;/gi, '<span class="kt-u">$1</span>');
    // [[frac:pay|payda]]
    s = s.replace(/\[\[frac:([^|\]]+)\|([^\]]+)\]\]/g, (_, num, den) =>
      `<span class="kt-frac"><span class="kt-fn">${num}</span><span class="kt-fd">${den}</span></span>`
    );
    // [[kelime|I]]
    s = s.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (_, word, idx) =>
      `<span class="kt-nw"><span class="kt-nwt">${word}</span><span class="kt-nwi">${idx}</span></span>`
    );
    // **kalın** ve __altı çizili__
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__(.+?)__/g, '<u>$1</u>');
    s = s.replace(/\n/g, '<br>');
    return s;
  }

  function karistir(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function ogrTestleri(o) {
    const ogrt = C.S.rol === 'ogretmen';
    return (C.S.dKut || [])
      .filter(x => x.ogrenci === o.id && (ogrt || x.durum !== 'taslak'))
      .sort((a, b) => (C.msOf(b.olusturma) || 0) - (C.msOf(a.olusturma) || 0));
  }

  // Öğrencinin daha önce çözdüğü soruların haritası: id -> { dogruMu, zaman }
  function cozulenHarita(o) {
    const m = new Map();
    for (const t of ogrTestleri(o)) {
      const z = t.bitti || C.msOf(t.olusturma) || 0;
      const cv = t.cevap || {};
      (t.soruIds || []).forEach((qid, idx) => {
        const sec = cv[idx];
        const dogruMu = !!(t.anahtar && sec && sec === t.anahtar[idx]);
        const eski = m.get(qid);
        if (!eski || z >= eski.zaman) {
          m.set(qid, { dogruMu, zaman: z, bitti: !!t.bitti });
        }
      });
    }
    return m;
  }

  // Öğrencinin haftalık planı + deneme eksiklerinden konu öncelikleri
  function hedefKonular(o) {
    const hedefler = [];
    const gorulen = new Set();
    const h = C.buHafta();
    const kayit = C.haftaKaydi(o, h);
    const kal = kayit ? kayit.kalemler : C.planKalemleri(o);
    for (const key in (kal || {})) {
      const x = kal[key];
      if (!x || !x.ders || !x.konu) continue;
      const k = x.ders + '|' + C.etNorm(x.konu);
      if (gorulen.has(k)) continue;
      gorulen.add(k);
      hedefler.push({
        ders: x.ders,
        konu: x.konu,
        oncelik: (1 - (x.basari || 0)) * 2 + 1.2, // haftalık plan konuları en yüksek öncelikte
        kaynak: 'plan'
      });
    }
    try {
      const ist = C.konuIstat(o)
        .filter(k => k.basari < 0.85)
        .sort((a, b) => (b.kayip * (1 - b.basari)) - (a.kayip * (1 - a.basari)));
      for (const x of ist) {
        const k = x.ders + '|' + C.etNorm(x.konu);
        if (gorulen.has(k)) continue;
        gorulen.add(k);
        hedefler.push({
          ders: x.ders,
          konu: x.konu,
          oncelik: (1 - x.basari) + Math.min(1, (x.kayip || 0) / 10),
          kaynak: 'eksik'
        });
      }
    } catch (e) {}
    return hedefler.sort((a, b) => b.oncelik - a.oncelik);
  }

  // Aday havuzundan tekrar etmeden, öncelikli ve rastgele N soru seç
  function soruSec(havuz, adet, cozMap, haricSet, hedefKonuListesi) {
    const uygun = havuz.filter(q => !haricSet.has(q.id));
    if (!uygun.length) return [];

    // Her soruyu öğrencinin hedef konularıyla eşleştir (skorla)
    const puanli = uygun.map(q => {
      let eslesme = 0;
      if (hedefKonuListesi && hedefKonuListesi.length) {
        const metin = q.u + ' ' + q.k;
        for (const h of hedefKonuListesi) {
          if (h.ders !== q.d) continue;
          const b = Math.max(C.etBenzer(metin, h.konu), C.etBenzer(h.konu, metin));
          if (b > 0.28) eslesme = Math.max(eslesme, b * h.oncelik);
        }
      }
      const gecmis = cozMap.get(q.id);
      // Kova: 0 = hiç çözülmedi, 1 = yanlış/boş, 2 = doğru yapıldı
      const kova = !gecmis ? 0 : (!gecmis.dogruMu ? 1 : 2);
      return { q, eslesme, kova, zaman: gecmis ? gecmis.zaman : 0 };
    });

    const secilen = [];
    const ekle = liste => {
      for (const x of liste) {
        if (secilen.length >= adet) break;
        if (haricSet.has(x.q.id)) continue;
        secilen.push(x.q);
        haricSet.add(x.q.id);
      }
    };

    // Önce hedef konularla eşleşenleri (en fazla %75'i, böylece her testte pekiştirme de olur)
    const hedefKota = hedefKonuListesi && hedefKonuListesi.length ? Math.min(adet, Math.ceil(adet * 0.75)) : 0;
    if (hedefKota > 0) {
      const eslesen = puanli.filter(x => x.eslesme > 0);
      for (const kova of [0, 1, 2]) {
        const grup = karistir(eslesen.filter(x => x.kova === kova))
          .sort((a, b) => (b.eslesme - a.eslesme) * 0.5 + (Math.random() - 0.5) * 0.4);
        for (const x of grup) {
          if (secilen.length >= hedefKota) break;
          if (haricSet.has(x.q.id)) continue;
          secilen.push(x.q);
          haricSet.add(x.q.id);
        }
      }
    }

    // Kalanı genel havuzdan (hiç çözülmemiş -> yanlış yapılan -> en eski doğru yapılan)
    for (const kova of [0, 1, 2]) {
      let grup = puanli.filter(x => x.kova === kova && !haricSet.has(x.q.id));
      grup = kova === 2
        ? grup.sort((a, b) => a.zaman - b.zaman)
        : karistir(grup);
      ekle(grup);
    }

    return karistir(secilen);
  }

  // 15 soruluk 6 testlik haftalık/kişisel paket oluştur
  async function paketOlustur(o, mod) {
    if (!K.yuklendi || !K.sorular.length || K.uretiliyor || !C.fs()) return;
    K.uretiliyor = true;
    K.mesaj = '6×15 test paketin hazırlanıyor…';
    C.ciz();

    try {
      const cozMap = cozulenHarita(o);
      const hedefler = hedefKonular(o);
      const secilenDersler = C.secDers(o);
      const haricSet = new Set();
      const paketId = 'p' + Date.now().toString(36);
      const hafta = C.buHafta();

      // 6 testin ders/konu planını belirle
      let testPlanlari = [];
      if (mod === 'eksik' && hedefler.length) {
        // En zayıf konulara ağırlıklı 6 test dağıt
        const dersSayac = {};
        for (const h of hedefler) {
          if (testPlanlari.length >= 6) break;
          if (!DERS_SIRA.includes(h.ders)) continue;
          dersSayac[h.ders] = (dersSayac[h.ders] || 0) + 1;
          if (dersSayac[h.ders] > 2) continue; // tek dersten en fazla 2 test
          testPlanlari.push({
            ders: h.ders,
            odak: [h],
            baslik: `${C.dersAdi(h.ders)} · ${h.konu}`
          });
        }
        // 6'ya tamamla
        for (const d of DERS_SIRA) {
          if (testPlanlari.length >= 6) break;
          if (!testPlanlari.some(t => t.ders === d)) {
            const odak = hedefler.filter(h => h.ders === d);
            testPlanlari.push({
              ders: d,
              odak,
              baslik: `${C.dersAdi(d)} · Karma Tekrar`
            });
          }
        }
      } else {
        // Karma: 6 dersin her birinden 15 soruluk 1 test (eksik/plan konuları ağırlıklı)
        const siraliDersler = [
          ...DERS_SIRA.filter(d => secilenDersler.includes(d)),
          ...DERS_SIRA.filter(d => !secilenDersler.includes(d))
        ].slice(0, 6);

        testPlanlari = siraliDersler.map(d => {
          const odak = hedefler.filter(h => h.ders === d);
          const etiket = odak.length
            ? odak.slice(0, 2).map(x => x.konu).join(', ')
            : 'Genel Tekrar';
          return {
            ders: d,
            odak,
            baslik: `${C.dersAdi(d)} · ${etiket}`.slice(0, 110)
          };
        });
      }

      const bat = C.fs().batch();
      let olusan = 0;

      testPlanlari.forEach((tp, idx) => {
        const havuz = K.sorular.filter(q => q.d === tp.ders);
        const sec = soruSec(havuz, 15, cozMap, haricSet, tp.odak);
        if (!sec.length) return;
        const id = `kt_${paketId}_${idx + 1}`;
        const konular = [...new Set(sec.map(q => q.k))].slice(0, 5);
        const sureDk = (tp.ders === 'matematik' || tp.ders === 'fen') ? 25 : 20;
        const belge = {
          ogrenci: o.id,
          hafta,
          tur: 'paket',
          paketId,
          sira: idx + 1,
          baslik: tp.baslik,
          ders: tp.ders,
          konular,
          mod: mod || 'karma',
          soruIds: sec.map(q => q.id),
          sureDk,
          bas: null,
          cevap: {},
          bitti: null,
          sure: null,
          sonuc: null,
          planaIslendi: false,
          olusturma: firebase.firestore.FieldValue.serverTimestamp()
        };
        if (C.S.rol === 'ogretmen') belge.durum = 'taslak';
        bat.set(C.fs().doc('kutuphaneTest/' + id), belge);
        olusan++;
      });

      if (olusan) await bat.commit();
      K.mesaj = olusan
        ? (C.S.rol === 'ogretmen'
          ? `${olusan} testlik taslak paket hazır! Soruları "Önizle" ile kontrol edip onayladığınızda öğrenciye açılır.`
          : `${olusan} testlik (15'er soruluk) yeni paketin hazır!`)
        : 'Uygun soru bulunamadı.';
    } catch (err) {
      K.mesaj = 'Paket hazırlanamadı: ' + C.hataMetni(err);
    } finally {
      K.uretiliyor = false;
      C.ciz();
    }
  }

  // Serbest kütüphane testi oluştur ve hemen aç
  async function serbestTestOlustur(o) {
    if (!K.yuklendi || !K.sorular.length || K.uretiliyor || !C.fs()) return;
    const f = K.filtre;
    let havuz = K.sorular.slice();
    if (f.ders && f.ders !== 'tumu') havuz = havuz.filter(q => q.d === f.ders);
    if (f.unite) havuz = havuz.filter(q => q.u === f.unite);
    if (f.kaynak) havuz = havuz.filter(q => q.ky === f.kaynak);

    if (!havuz.length) {
      K.mesaj = 'Seçili filtrelere uygun soru bulunamadı. Filtreleri genişletip tekrar dene.';
      C.ciz();
      return;
    }

    K.uretiliyor = true;
    K.mesaj = 'Serbest test hazırlanıyor…';
    C.ciz();

    try {
      const cozMap = cozulenHarita(o);
      const adet = Math.min(havuz.length, Math.max(5, +f.adet || 15));
      const sec = soruSec(havuz, adet, cozMap, new Set(), []);
      const id = 'kt_s_' + Date.now().toString(36);
      const dersEt = f.ders === 'tumu' ? 'Karma Dersler' : C.dersAdi(f.ders);
      const altEt = f.unite ? f.unite : (f.kaynak ? (KAYNAK_AD[f.kaynak] || f.kaynak) : 'Serbest Çalışma');
      const baslik = `${dersEt} · ${altEt}`.slice(0, 120);
      const sureDk = f.sureli ? Math.max(10, Math.round(sec.length * ((f.ders === 'matematik' || f.ders === 'fen') ? 1.6 : 1.3))) : 0;

      const kayit = {
        ogrenci: o.id,
        hafta: C.buHafta(),
        tur: 'serbest',
        paketId: '',
        sira: 0,
        baslik,
        ders: f.ders === 'tumu' ? 'karma' : f.ders,
        konular: [...new Set(sec.map(q => q.k))].slice(0, 5),
        mod: 'serbest',
        soruIds: sec.map(q => q.id),
        sureDk,
        bas: null,
        cevap: {},
        bitti: null,
        sure: null,
        sonuc: null,
        planaIslendi: false,
        olusturma: firebase.firestore.FieldValue.serverTimestamp()
      };
      if (C.S.rol === 'ogretmen') kayit.durum = 'taslak';
      await C.fs().doc('kutuphaneTest/' + id).set(kayit);
      K.mesaj = C.S.rol === 'ogretmen' ? 'Taslak test oluşturuldu. Soruları kontrol edip onaylayabilirsiniz.' : '';
      const lokal = { ...kayit, id, olusturma: Date.now() };
      if (!(C.S.dKut || []).some(x => x.id === id)) {
        C.S.dKut = [lokal, ...(C.S.dKut || [])];
      }
      if (C.S.rol === 'ogrenci') {
        ktCozAc(id, 'coz');
      } else if (C.S.rol === 'ogretmen') {
        ktOnizleAc(id);
      }
    } catch (err) {
      K.mesaj = 'Test başlatılamadı: ' + C.hataMetni(err);
    } finally {
      K.uretiliyor = false;
      C.ciz();
    }
  }

  // Test sonuçlarını öğrencinin bu haftaki Haftalık Planına (soruGiris) yansıt
  async function planaYansit(testId) {
    const o = C.ogrenci();
    const t = (C.S.dKut || []).find(x => x.id === testId);
    if (!o || !t || !t.bitti || t.planaIslendi || C.S.rol !== 'ogrenci') return;

    if (!(await anahtarAl(t, true))) { alert('Sonuç henüz hesaplanamadı. Biraz sonra tekrar dene.'); return; }
    const h = t.hafta || C.buHafta();
    const kayit = C.haftaKaydi(o, h);
    const kal = kayit ? kayit.kalemler : C.girdiUygula(o, h, C.planKalemleri(o));
    const planKeys = Object.keys(kal || {});
    if (!planKeys.length) {
      alert('Bu hafta için tanımlı plan kalemi bulunamadı. Sonuç Kütüphane geçmişinde kayıtlı.');
      return;
    }

    // Testteki her soruyu en yakın plan kalemiyle eşleştir
    const eklenen = {}; // planKey -> { c, d }
    const cv = t.cevap || {};
    (t.soruIds || []).forEach((qid, idx) => {
      const q = K.harita.get(qid);
      if (!q) return;
      let enIyiKey = null, enIyiSkor = 0;
      const qMetin = q.u + ' ' + q.k;
      for (const pk of planKeys) {
        const pkObj = kal[pk];
        if (!pkObj || pkObj.ders !== q.d) continue;
        const skor = Math.max(C.etBenzer(qMetin, pkObj.konu), C.etBenzer(pkObj.konu, qMetin));
        if (skor > enIyiSkor) { enIyiSkor = skor; enIyiKey = pk; }
      }
      // Aynı derste tek bir plan kalemi varsa ve eşleşme zayıfsa bile o dersin plan kalemine say
      if (!enIyiKey || enIyiSkor < 0.25) {
        const ayniDers = planKeys.filter(pk => kal[pk] && kal[pk].ders === q.d);
        if (ayniDers.length) enIyiKey = ayniDers[0];
      }
      if (!enIyiKey) return;
      eklenen[enIyiKey] = eklenen[enIyiKey] || { c: 0, d: 0 };
      eklenen[enIyiKey].c += 1;
      if (cv[idx] && cv[idx] === t.anahtar[idx]) eklenen[enIyiKey].d += 1;
    });

    const eslesenKeys = Object.keys(eklenen);
    if (!eslesenKeys.length) {
      alert('Bu testteki ders/konular bu haftanın plan kalemleriyle eşleşmedi. Sonuç Kütüphane geçmişinde kayıtlı.');
      return;
    }

    // Mevcut soruGiris verisini al ve üstüne ekle
    const mevcutDoc = (C.S.dGir || []).find(x => x.ogrenci === o.id && x.hafta === h);
    const yeniGirdi = JSON.parse(JSON.stringify((mevcutDoc && mevcutDoc.girdi) || {}));
    for (const pk of eslesenKeys) {
      const oncekiC = Number((yeniGirdi[pk] && yeniGirdi[pk].cozulen) ?? (kal[pk] && ('hamC' in kal[pk] ? kal[pk].hamC : kal[pk].cozulen)) ?? 0) || 0;
      const oncekiD = Number((yeniGirdi[pk] && yeniGirdi[pk].dogru) ?? (kal[pk] && ('hamD' in kal[pk] ? kal[pk].hamD : kal[pk].dogru)) ?? 0) || 0;
      yeniGirdi[pk] = {
        cozulen: oncekiC + eklenen[pk].c,
        dogru: oncekiD + eklenen[pk].d
      };
    }

    try {
      const bat = C.fs().batch();
      bat.set(C.fs().doc('soruGiris/' + o.id + '_' + h), {
        ogrenci: o.id,
        hafta: h,
        girdi: yeniGirdi,
        guncelleme: firebase.firestore.FieldValue.serverTimestamp()
      });
      bat.update(C.fs().doc('kutuphaneTest/' + t.id), { planaIslendi: true });
      await bat.commit();
      t.planaIslendi = true;
      K.mesaj = `Haftalık Plan'a işlendi (${eslesenKeys.map(k => kal[k].konu).join(', ')}).`;
      if (K.coz && K.coz.id === t.id) ktCozCiz();
      C.ciz();
    } catch (err) {
      alert('Plana işlenemedi: ' + C.hataMetni(err));
    }
  }

  // ---------- ÖĞRETMEN ÖNİZLEME, SORU DEĞİŞTİRME VE ONAY ----------
  function ktOnizleAc(testId) {
    if (C.S.rol !== 'ogretmen') return;
    if (!K.yuklendi) { bankYukle(); return; }
    K.onizleId = testId;
    let d = document.getElementById('ktOnizle');
    if (!d) {
      d = document.createElement('div');
      d.id = 'ktOnizle';
      d.className = 'kt-onizle-modal';
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      document.body.appendChild(d);
    }
    document.body.classList.add('coz-acik');
    ktOnizleCiz();
  }

  function ktOnizleKapat() {
    K.onizleId = null;
    const d = document.getElementById('ktOnizle');
    if (d) d.remove();
    if (!K.coz) document.body.classList.remove('coz-acik');
  }

  function ktOnizleCiz() {
    const d = document.getElementById('ktOnizle');
    if (!d || !K.onizleId) return;
    const t = (C.S.dKut || []).find(x => x.id === K.onizleId);
    if (!t) { ktOnizleKapat(); return; }
    const taslak = t.durum === 'taslak';
    const ids = t.soruIds || [];

    const sorularHtml = ids.map((qid, idx) => {
      const q = K.harita.get(qid);
      if (!q) return `<div class="kt-oq"><p class="small">${idx + 1}. soru kütüphanede bulunamadı.</p></div>`;
      return `<article class="kt-oq">
        <div class="kt-oq-ust">
          <div>
            <b>${idx + 1}. soru</b>
            <span class="small"> · ${C.esc(C.dersAdi(q.d))} · ${C.esc(q.k)} · ${C.esc(KAYNAK_AD[q.ky] || q.ky)}</span>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <span class="tag t-ok">Cevap: ${C.esc(q.a)}</span>
            ${taslak ? `<button type="button" data-kt-degistir="${C.esc(t.id)}|${idx}" title="Havuzdan başka bir soruyla değiştir">↻ Değiştir</button><button type="button" class="baglanti" data-kt-cikar="${C.esc(t.id)}|${idx}">✕ Çıkar</button>` : ''}
          </div>
        </div>
        <div class="kt-oq-govde">
          ${ktSoruGovdeHtml(q)}
          ${ktSiklarHtml(q, null, true, q.a)}
        </div>
      </article>`;
    }).join('');

    d.innerHTML = `<div class="kt-onizle-kutu">
      <div class="kt-onizle-ust">
        <div>
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
            <b>${C.esc(t.baslik)}</b>
            ${taslak ? '<span class="tag t-mid">Taslak · Öğrenci henüz görmüyor</span>' : '<span class="tag t-ok">Onaylı · Öğrenciye açık</span>'}
          </div>
          <span class="small">${ids.length} soru${t.sureDk ? ' · ' + t.sureDk + ' dk' : ' · Süresiz'} · Soruları kontrol edip beğenmediklerinizi değiştirebilirsiniz.</span>
        </div>
        <div class="row" style="gap:8px;flex-wrap:wrap">
          ${taslak ? `<button type="button" class="btn-teal" data-kt-onayla="${C.esc(t.id)}">✓ Onayla ve Öğrenciye Gönder</button>` : ''}
          <button type="button" class="cz-kapat" data-kt-onizle-kapat aria-label="Kapat">✕</button>
        </div>
      </div>
      <div class="kt-onizle-govde">${sorularHtml || '<p class="small">Bu testte soru kalmadı.</p>'}</div>
      ${taslak ? `<div class="kt-onizle-alt"><span class="small">Kontrolünüz bittiyse testi öğrenciye açabilirsiniz.</span><button type="button" class="btn-teal" data-kt-onayla="${C.esc(t.id)}">✓ Onayla ve Öğrenciye Gönder</button></div>` : ''}
    </div>`;
  }

  async function ktSoruDegistir(testId, idx) {
    const t = (C.S.dKut || []).find(x => x.id === testId);
    if (!t || t.durum !== 'taslak' || C.S.rol !== 'ogretmen') return;
    const eskiId = (t.soruIds || [])[idx];
    const eskiQ = K.harita.get(eskiId);
    const mevcutSet = new Set(t.soruIds || []);
    const ders = eskiQ ? eskiQ.d : (t.ders === 'karma' ? null : t.ders);
    let adaylar = K.sorular.filter(q => (!ders || q.d === ders) && !mevcutSet.has(q.id));
    if (eskiQ) {
      const ayniKonu = adaylar.filter(q => q.k === eskiQ.k || q.u === eskiQ.u);
      if (ayniKonu.length) adaylar = ayniKonu;
    }
    if (!adaylar.length) {
      alert('Değiştirilebilecek başka uygun soru bulunamadı.');
      return;
    }
    const yeniQ = adaylar[Math.floor(Math.random() * adaylar.length)];
    const yeniIds = t.soruIds.slice();
    yeniIds[idx] = yeniQ.id;
    const konular = [...new Set(yeniIds.map(id => (K.harita.get(id) || {}).k).filter(Boolean))].slice(0, 5);
    try {
      await C.fs().doc('kutuphaneTest/' + testId).update({ soruIds: yeniIds, konular });
      t.soruIds = yeniIds;
      t.konular = konular;
      ktOnizleCiz();
      C.ciz();
    } catch (err) {
      alert('Soru değiştirilemedi: ' + C.hataMetni(err));
    }
  }

  async function ktSoruCikar(testId, idx) {
    const t = (C.S.dKut || []).find(x => x.id === testId);
    if (!t || t.durum !== 'taslak' || C.S.rol !== 'ogretmen') return;
    if ((t.soruIds || []).length <= 1) { alert('Testte en az 1 soru kalmalıdır.'); return; }
    const yeniIds = t.soruIds.slice();
    yeniIds.splice(idx, 1);
    try {
      await C.fs().doc('kutuphaneTest/' + testId).update({ soruIds: yeniIds });
      t.soruIds = yeniIds;
      ktOnizleCiz();
      C.ciz();
    } catch (err) {
      alert('Soru çıkarılamadı: ' + C.hataMetni(err));
    }
  }

  async function ktTestOnayla(testId) {
    const t = (C.S.dKut || []).find(x => x.id === testId);
    if (!t || C.S.rol !== 'ogretmen') return;
    try {
      await C.fs().doc('kutuphaneTest/' + testId).update({ durum: 'onayli', onay: firebase.firestore.FieldValue.serverTimestamp() });
      t.durum = 'onayli';
      K.mesaj = `"${t.baslik}" onaylandı ve öğrenciye gönderildi.`;
      ktOnizleKapat();
      C.ciz();
    } catch (err) {
      alert('Onaylanamadı: ' + C.hataMetni(err));
    }
  }

  async function ktPaketOnayla(paketId) {
    if (C.S.rol !== 'ogretmen') return;
    const taslaklar = (C.S.dKut || []).filter(x => x.paketId === paketId && x.durum === 'taslak');
    if (!taslaklar.length) return;
    if (!confirm(`${taslaklar.length} taslak test onaylanıp öğrenciye gönderilsin mi?`)) return;
    try {
      const bat = C.fs().batch();
      for (const t of taslaklar) {
        bat.update(C.fs().doc('kutuphaneTest/' + t.id), { durum: 'onayli', onay: firebase.firestore.FieldValue.serverTimestamp() });
      }
      await bat.commit();
      for (const t of taslaklar) t.durum = 'onayli';
      K.mesaj = `${taslaklar.length} test onaylandı ve öğrenciye gönderildi!`;
      C.ciz();
    } catch (err) {
      alert('Paket onaylanamadı: ' + C.hataMetni(err));
    }
  }

  // ---------- ZENGİN SORU ÇÖZME EKRANI ----------
  function ktCozAc(id, mod) {
    if (!K.yuklendi) { bankYukle(); return; }
    const t = (C.S.dKut || []).find(x => x.id === id);
    if (!t) return;
    const bitmis = !!t.bitti;
    const gercekMod = mod || (bitmis ? 'incele' : 'coz');
    if (gercekMod === 'coz' && C.S.rol !== 'ogrenci') return;

    K.coz = {
      id,
      i: 0,
      mod: gercekMod,
      cevap: { ...(t.cevap || {}) },
      arac: null,
      cizim: {},
      bas: t.bas || null,
      bitiyor: false
    };

    let d = document.getElementById('cozucu');
    if (!d) {
      d = document.createElement('div');
      d.id = 'cozucu';
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      document.body.appendChild(d);
    }
    d.dataset.kt = '1';
    document.body.classList.add('coz-acik');

    if (K.coz.mod === 'coz' && !t.bas) {
      const bas = Date.now();
      K.coz.bas = bas;
      t.bas = bas;
      C.fs().doc('kutuphaneTest/' + id).update({ bas }).catch(() => {});
    }
    ktCozCiz();
    ktCozSaat();
  }

  function ktCozKapat() {
    if (K.coz && K.coz.mod === 'coz') ktCizimSakla();
    clearInterval(K.saat);
    K.coz = null;
    const d = document.getElementById('cozucu');
    if (d && d.dataset.kt === '1') d.remove();
    document.body.classList.remove('coz-acik');
    C.ciz();
  }

  function ktKalan() {
    const c = K.coz;
    const t = c && (C.S.dKut || []).find(x => x.id === c.id);
    if (!t || !t.sureDk || !c.bas) return null;
    return t.sureDk * 60 - (Date.now() - c.bas) / 1000;
  }

  function ktCozSaat() {
    clearInterval(K.saat);
    K.saat = setInterval(() => {
      const c = K.coz;
      if (!c) { clearInterval(K.saat); return; }
      if (c.mod !== 'coz') return;
      const k = ktKalan();
      if (k == null) return;
      const el = document.getElementById('czSaat');
      if (el) {
        el.textContent = C.etSure(k);
        el.classList.toggle('az', k <= 60);
      }
      if (k <= 0) {
        clearInterval(K.saat);
        ktCozBitir(true);
      }
    }, 500);
  }

  function ktSoruGovdeHtml(q) {
    if (!q) return '<p class="small">Soru bulunamadı.</p>';
    const parts = [];
    if (q.p) parts.push(`<div class="kt-passage">${fmtZengin(q.p)}</div>`);
    if (q.mb) parts.push(`<div class="kt-mathbox">${fmtZengin(q.mb)}</div>`);
    if (q.po && q.po.length) {
      parts.push(`<div class="kt-poem">${q.po.map(fmtZengin).join('<br>')}</div>`);
    }
    if (q.bl && q.bl.length) {
      parts.push(`<div class="kt-bullets">${q.bl.map(b => `<div>${fmtZengin(b)}</div>`).join('')}</div>`);
    }
    if (q.tb && q.tb.h && q.tb.r) {
      parts.push(`<div class="kt-tbl-wrap"><table class="kt-tbl"><thead><tr>${q.tb.h.map(h => `<th>${fmtZengin(h)}</th>`).join('')}</tr></thead><tbody>${q.tb.r.map(r => `<tr>${r.map(x => `<td>${fmtZengin(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    }
    if (q.svg) {
      parts.push(`<div class="kt-svg-box">${q.svg}</div>`);
    }
    if (q.img) {
      const lbls = (q.il && q.il.length === 2)
        ? `<span class="kt-img-lbl l">${C.esc(q.il[0])}</span><span class="kt-img-lbl r">${C.esc(q.il[1])}</span>`
        : '';
      parts.push(`<div class="kt-img-box"><img src="${C.esc(q.img)}" alt="Soru görseli" draggable="false">${lbls}</div>`);
    }
    if (q.st) parts.push(`<div class="kt-stem">${fmtZengin(q.st)}</div>`);
    return parts.join('');
  }

  function ktSiklarHtml(q, secilen, bak, dg) {
    if (!q || !q.op) return '';
    if (q.io) {
      return `<div class="cz-siklar kt-sik-img-grid">${[0, 1, 2, 3].map(j => {
        const h = HARF[j], src = q.op[j] || '';
        const sec = secilen === h;
        const cls = bak && dg ? (h === dg ? 'dogru' : (sec ? 'yanlis' : '')) : '';
        return `<button type="button" class="cz-sik kt-sik-img ${sec ? 'secili' : ''} ${cls}" data-kt-sik="${h}"${bak ? ' disabled' : ''}><b>${h}</b><img src="${C.esc(src)}" alt="Seçenek ${h}" draggable="false"></button>`;
      }).join('')}</div>`;
    }
    if (q.mh && q.mh.length) {
      const baslik = `<div class="kt-mh-row"><span></span><span class="kt-mat-cells">${q.mh.map(h => `<span>${fmtZengin(h)}</span>`).join('')}</span></div>`;
      return `<div class="cz-siklar">${baslik}${[0, 1, 2, 3].map(j => {
        const h = HARF[j], raw = q.op[j];
        const hucreler = Array.isArray(raw) ? raw : String(raw || '').split('|').map(s => s.trim());
        const sec = secilen === h;
        const cls = bak && dg ? (h === dg ? 'dogru' : (sec ? 'yanlis' : '')) : '';
        return `<button type="button" class="cz-sik kt-sik-mat ${sec ? 'secili' : ''} ${cls}" data-kt-sik="${h}"${bak ? ' disabled' : ''}><b>${h}</b><span class="kt-mat-cells">${hucreler.map(c => `<span>${fmtZengin(c)}</span>`).join('')}</span></button>`;
      }).join('')}</div>`;
    }
    return `<div class="cz-siklar">${[0, 1, 2, 3].map(j => {
      const h = HARF[j], s = q.op[j] || '';
      const sec = secilen === h;
      const cls = bak && dg ? (h === dg ? 'dogru' : (sec ? 'yanlis' : '')) : '';
      return `<button type="button" class="cz-sik ${sec ? 'secili' : ''} ${cls}" data-kt-sik="${h}"${bak ? ' disabled' : ''}><b>${h}</b><span>${fmtZengin(s)}</span></button>`;
    }).join('')}</div>`;
  }

  function ktSonucHesap(t, cev) {
    const ids = t.soruIds || [];
    const c = cev || t.cevap || {};
    let d = 0, y = 0, b = 0;
    ids.forEach((qid, idx) => {
      const v = c[idx];
      if (!v) b++;
      else if (t.anahtar && v === t.anahtar[idx]) d++;
      else y++;
    });
    return { d, y, b, soru: ids.length, net: Math.round((d - y / 3) * 100) / 100 };
  }

  function ktCozCiz() {
    const c = K.coz, d = document.getElementById('cozucu');
    if (!c || !d) return;
    const t = (C.S.dKut || []).find(x => x.id === c.id);
    if (!t) { ktCozKapat(); return; }

    if ((c.mod === 'sonuc' || c.mod === 'incele') && !t.anahtar) {
      const olmadi = c.olmadi;
      d.innerHTML = `<div class="cz-ust"><div><span class="small">Kütüphane</span><b>${C.esc(t.baslik)}</b></div><button type="button" class="cz-kapat" data-kt-kapat aria-label="Kapat">✕</button></div>
        <div class="cz-sonuc"><p>${olmadi ? 'Cevapların kaydedildi ama sonuç şu an hesaplanamadı. İnternetini kontrol edip tekrar dene.' : 'Sonuç hesaplanıyor…'}</p>${olmadi ? '<button type="button" class="btn-teal" data-kt-hesapla>Tekrar dene</button>' : ''}</div>`;
      if (!olmadi && !c.bekle) {
        c.bekle = true;
        anahtarAl(t, true).then(ok => { c.bekle = false; if (!ok) c.olmadi = true; if (K.coz === c) ktCozCiz(); });
      }
      return;
    }
    if (c.mod === 'sonuc') {
      const r = t.sonuc || ktSonucHesap(t, c.cevap);
      const ogrMi = C.S.rol === 'ogrenci';
      d.innerHTML = `<div class="cz-ust"><div><span class="small">${C.esc(t.ders === 'karma' ? 'Karma' : C.dersAdi(t.ders))} · Kütüphane</span><b>${C.esc(t.baslik)} · Bitti</b></div><button type="button" class="cz-kapat" data-kt-kapat aria-label="Kapat">✕</button></div>
        <div class="cz-sonuc">
          <div class="cz-skor">
            <div><b>${r.d}</b><span>Doğru</span></div>
            <div><b>${r.y}</b><span>Yanlış</span></div>
            <div><b>${r.b}</b><span>Boş</span></div>
            <div><b>${C.f1(r.net)}</b><span>Net</span></div>
            ${t.sure ? `<div><b>${C.etSure(t.sure)}</b><span>Süre</span></div>` : ''}
          </div>
          <p>${r.d === r.soru ? 'Harika, hepsi doğru!' : r.net >= r.soru * 0.7 ? 'Çok iyi gidiyorsun!' : r.net >= r.soru * 0.4 ? 'İyi bir çalışma; yanlış bıraktığın sorulara mutlaka göz at.' : 'Bu konuları biraz daha pekiştirebilirsin; yanlışlarını incele.'}</p>
          <div class="row" style="gap:10px;justify-content:center;flex-wrap:wrap">
            <button type="button" data-kt-incele>Cevapları İncele</button>
            ${ogrMi && r.d < r.soru && window.KT_Yanlis && window.KT_Yanlis.nedensiz(C.ogrenci(), t.id) ? `<button type="button" class="btn-teal" data-yd-neden="${C.esc(t.id)}">Yanlışlarının nedenini seç</button>` : ''}
            ${ogrMi && !t.planaIslendi ? `<button type="button" class="btn-teal" data-kt-plana="${C.esc(t.id)}">Haftalık Plan'a Yansıt</button>` : (t.planaIslendi ? '<span class="tag t-ok">✓ Haftalık Plan\'a işlendi</span>' : '')}
            <button type="button" data-kt-kapat>Kütüphaneye Dön</button>
          </div>
        </div>`;
      return;
    }

    const ids = t.soruIds || [];
    const q = K.harita.get(ids[c.i]);
    const inc = c.mod === 'incele';
    const dg = inc && t.anahtar ? t.anahtar[c.i] : null;
    const k = !inc ? ktKalan() : null;

    d.innerHTML = `<div class="cz-ust">
        <div><span class="small">${C.esc(q ? C.dersAdi(q.d) + ' · ' + q.k : t.baslik)}</span><b>${C.esc(t.baslik)}${inc ? ' · İnceleme' : ''}</b></div>
        ${!inc && k != null ? `<span class="cz-saat${k <= 60 ? ' az' : ''}" id="czSaat" title="Kalan süre">${C.etSure(k)}</span>` : ''}
        <button type="button" class="cz-kapat" data-kt-kapat aria-label="Kapat">✕</button>
      </div>
      <div class="cz-numaralar">${ids.map((qid, i) => {
        const v = c.cevap[i];
        const qq = K.harita.get(qid);
        const r = inc && qq ? (v && v === t.anahtar[i] ? 'dogru' : (v ? 'yanlis' : 'bos')) : '';
        return `<button type="button" data-kt-git="${i}" class="${i === c.i ? 'simdi' : ''} ${v ? 'dolu' : ''} ${r}">${i + 1}</button>`;
      }).join('')}</div>
      <div class="cz-govde">
        <div class="cz-arac" role="toolbar" aria-label="Çizim araçları">
          ${[['', 'Seç', '#64748b'], ['kalem', 'Kalem', '#1d4ed8'], ['kirmizi', 'Kırmızı', '#dc2626'], ['fosfor', 'Fosforlu', '#eab308'], ['silgi', 'Silgi', '#94a3b8']].map(([a, ad, r]) =>
            `<button type="button" data-kt-arac="${a}" class="${(c.arac || '') === a ? 'secili' : ''}"><i style="background:${r}"></i>${ad}</button>`
          ).join('')}
          <button type="button" data-kt-temizle>Temizle</button>
          <span class="small cz-ipucu">${c.arac ? 'Soru üzerine çizebilirsin.' : 'Not almak için kalem seç.'}</span>
        </div>
        <div class="cz-soru" id="czSoru">
          <div class="cz-sno">${c.i + 1}. soru ${q ? `<span class="small">· ${C.esc(KAYNAK_AD[q.ky] || q.ky)} · ${C.esc(SV_AD[q.sv] || '')}</span>` : ''}</div>
          ${ktSoruGovdeHtml(q)}
          <canvas id="czTuval" class="${c.arac ? 'aktif' : ''}"></canvas>
        </div>
        ${ktSiklarHtml(q, c.cevap[c.i], inc, dg)}
        ${inc && dg ? `<div class="cz-cozum ${c.cevap[c.i] === dg ? 'iyi' : 'kotu'}"><b>${!c.cevap[c.i] ? 'Boş bırakıldı.' : (c.cevap[c.i] === dg ? 'Doğru!' : 'Yanlış.')}</b> Doğru cevap: <b>${dg}</b> <span class="small">· Ünite: ${C.esc(q.u)}</span></div>` : ''}
      </div>
      <div class="cz-alt">
        <button type="button" data-kt-git="${c.i - 1}"${c.i ? '' : ' disabled'}>← Önceki</button>
        <span class="small">${c.i + 1} / ${ids.length}</span>
        ${c.i < ids.length - 1
          ? `<button type="button" data-kt-git="${c.i + 1}">Sonraki →</button>`
          : (inc
            ? `<button type="button" data-kt-kapat>Kapat</button>`
            : `<button type="button" class="btn-teal" data-kt-bitir>Testi Bitir</button>`)}
      </div>`;
    ktCizimKur();
  }

  async function ktCozBitir(sureDoldu) {
    const c = K.coz;
    if (!c || c.bitiyor) return;
    const t = (C.S.dKut || []).find(x => x.id === c.id);
    if (!t) return;
    const n = (t.soruIds || []).length;
    if (!sureDoldu) {
      const bos = n - Object.keys(c.cevap).filter(k => c.cevap[k]).length;
      if (bos && !confirm(`${bos} soru boş. Testi bitirmek istediğine emin misin?`)) return;
      if (!bos && !confirm('Testi bitirip sonucunu görmek istiyor musun?')) return;
    }
    c.bitiyor = true;
    ktCizimSakla();
    clearInterval(K.saat);

    const sure = c.bas
      ? Math.min((t.sureDk ? t.sureDk * 60 : 7200), Math.max(1, Math.round((Date.now() - c.bas) / 1000)))
      : null;
    const bitti = Date.now();

    try {
      await C.fs().doc('kutuphaneTest/' + c.id).update({
        cevap: c.cevap,
        bitti,
        sure
      });
      t.cevap = { ...c.cevap };
      t.bitti = bitti;
      t.sure = sure;
    } catch (err) {
      c.bitiyor = false;
      alert('Sonuç kaydedilemedi: ' + C.hataMetni(err));
      return;
    }
    if (sureDoldu) alert('Süre doldu, test kapandı.');
    c.mod = 'sonuc';
    ktCozCiz();
  }

  const ktKaydet = (() => {
    let z = null;
    return () => {
      clearTimeout(z);
      z = setTimeout(() => {
        const c = K.coz;
        if (!c || c.mod !== 'coz') return;
        C.fs().doc('kutuphaneTest/' + c.id).update({ cevap: c.cevap }).catch(() => {});
      }, 700);
    };
  })();

  function ktCizimSakla() {
    const c = K.coz, cv = document.getElementById('czTuval');
    if (!c || !cv || !cv.width || !cv.__cizildi || cv.__yukleniyor) return;
    c.cizim[c.i] = cv.toDataURL();
  }

  function ktCizimKur() {
    const c = K.coz, cv = document.getElementById('czTuval'), kap = document.getElementById('czSoru');
    if (!c || !cv || !kap) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const boyut = () => {
      const w = kap.clientWidth, h = kap.clientHeight;
      if (!w || !h) return;
      const eski = cv.width ? cv.toDataURL() : null;
      cv.width = w * dpr; cv.height = h * dpr;
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const kay = c.cizim[c.i] || (cv.__cizildi ? eski : null);
      if (kay) {
        const im = new Image();
        cv.__yukleniyor = (cv.__yukleniyor || 0) + 1;
        im.onload = im.onerror = () => {
          ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
          if (im.naturalWidth) ctx.drawImage(im, 0, 0, cv.width, cv.height);
          ctx.restore(); cv.__yukleniyor--;
        };
        im.src = kay; cv.__cizildi = true;
      }
    };
    boyut();
    if (cv.__ro) cv.__ro.disconnect();
    cv.__ro = new ResizeObserver(() => {
      if (Math.abs(cv.clientWidth - kap.clientWidth) > 2 || Math.abs(cv.clientHeight - kap.clientHeight) > 2) boyut();
    });
    cv.__ro.observe(kap);

    let son = null, yol = null, kopya = null;
    const ctx = cv.getContext('2d');
    const nokta = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = e => {
      if (!c.arac) return;
      e.preventDefault(); cv.setPointerCapture(e.pointerId);
      son = nokta(e); cv.__cizildi = true;
      const a = c.arac;
      ctx.globalCompositeOperation = a === 'silgi' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = a === 'kirmizi' ? '#dc2626' : a === 'fosfor' ? 'rgba(250,204,21,.38)' : '#1d4ed8';
      ctx.lineWidth = a === 'silgi' ? 22 : a === 'fosfor' ? 16 : 2.6;
      ctx.lineCap = ctx.lineJoin = 'round';
      yol = a === 'fosfor' ? [son] : null;
      if (yol) kopya = ctx.getImageData(0, 0, cv.width, cv.height);
      ctx.beginPath(); ctx.moveTo(son[0], son[1]); ctx.lineTo(son[0] + 0.01, son[1]); ctx.stroke();
    };
    cv.onpointermove = e => {
      if (!son) return;
      const p = nokta(e);
      if (yol) {
        yol.push(p); ctx.putImageData(kopya, 0, 0);
        ctx.beginPath(); ctx.moveTo(yol[0][0], yol[0][1]);
        for (const q of yol) ctx.lineTo(q[0], q[1]);
        ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(son[0], son[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      }
      son = p;
    };
    cv.onpointerup = cv.onpointercancel = () => { son = null; yol = null; kopya = null; };
  }

  // ---------- 8. SINIF TÜRKÇE LGS MODÜLLERİ (YALNIZCA 8. SINIF ÖĞRENCİLERİNE) ----------
  const LGS8_MODULLER = [
    {
      no: 'Modül 1',
      etiket: 'Takip & Analiz',
      baslik: 'LGS Türkçe Takip ve Hata Analiz Panosu',
      ozet: 'LGS geri sayım, 15 konu takip çizelgesi, deneme net grafiği, hata analizi ve yaklaşık LGS puanı.',
      dosya: 'turkce-8/01-lgs-turkce-takip-ve-analiz.html'
    },
    {
      no: 'Modül 2',
      etiket: '32 Özgün Soru',
      baslik: 'Kazanım Bazlı Etkileşimli Alıştırmalar',
      ozet: 'Fiilimsi, Cümlenin Ögeleri, Yazım-Noktalama ve Sözel Mantık kategorilerinde 32 soruluk pratik.',
      dosya: 'turkce-8/02-kazanim-alistirmalari.html'
    },
    {
      no: 'Modül 3',
      etiket: '7 Soru · 16 Kart',
      baslik: 'Ortak Yazılı Simülatörü ve 16 Özet Kartı',
      ozet: 'MEB formatında 100 puanlık açık uçlu yazılı provası, rubrik puanlama ve 16 çevirmeli özet kartı.',
      dosya: 'turkce-8/03-yazili-ve-ozet-kartlari.html'
    },
    {
      no: 'Modül 4',
      etiket: '3 Föy · Çizelge',
      baslik: 'LGS Çalışma Föyleri ve Haftalık Çizelge',
      ozet: 'SVG grafikli 3 yeni nesil çalışma föyü, 7 günlük soru takip çizelgesi ve 6 kartlı LGS cep föyü.',
      dosya: 'turkce-8/04-lgs-foy-ve-cizelge-merkezi.html'
    },
    {
      no: 'Modül 5',
      etiket: 'Günlük Pratik',
      baslik: 'Günün LGS Sorusu, Paragraf Hızı ve Strateji',
      ozet: '10 günlük LGS soru arşivi, kronometreli paragraf hız ölçer ve 6 altın sınav stratejisi rehberi.',
      dosya: 'turkce-8/05-gunun-sorusu-ve-strateji.html'
    }
  ];

  function sekizinciSinifMi(o) {
    if (!o) return false;
    return (+o.sinif === 8) || /^8(?:[a-zçğıöşü]|\/|-|\s|$)/i.test(String(o.sube || '').trim());
  }

  function lgs8ModullerKart(o) {
    if (!sekizinciSinifMi(o)) return '';
    return `<section class="card kt-lgs8-bolum" data-lgs8-modul="1">
      <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start">
        <div>
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
            <h2 style="margin:0">8. Sınıf Türkçe · LGS Çalışma Modülleri</h2>
            <span class="tag t-teal">Sadece 8. Sınıf</span>
            <span class="tag t-gray">5 Etkileşimli Modül</span>
          </div>
          <p class="small" style="margin:6px 0 0">8. sınıf LGS Türkçe hazırlığı için özel olarak hazırlanan etkileşimli takip, alıştırma, yazılı provası, föy ve strateji araçları. Baskıya hazır A4 PDF çıktıları yalnızca öğretmen onayıyla açılır.</p>
        </div>
      </div>
      <div class="kt-grid" style="margin-top:14px">
        ${LGS8_MODULLER.map(m => `<div class="kt-tkart">
          <div class="row" style="justify-content:space-between;gap:6px;align-items:center">
            <span class="tag t-teal">${C.esc(m.no)}</span>
            <span class="tag t-gray">${C.esc(m.etiket)}</span>
          </div>
          <h3 class="kt-tbas">${C.esc(m.baslik)}</h3>
          <p class="small kt-tkonu">${C.esc(m.ozet)}</p>
          <div class="row" style="gap:8px;margin-top:auto;padding-top:10px">
            <a class="btn-teal" href="${C.esc(m.dosya)}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:9px;font-size:13px;font-weight:600">Modülü Aç ↗</a>
          </div>
        </div>`).join('')}
      </div>
    </section>`;
  }

  // ---------- KÜTÜPHANE SAYFASI RENDER ----------
  function sayfa(o) {
    bankYukle();
    const rol = C.S.rol;
    const ogrMi = rol === 'ogrenci';
    const ogrtMi = rol === 'ogretmen';
    const veliMi = rol === 'veli';
    const lgs8Kart = lgs8ModullerKart(o);
    const sinifEt = (+o.sinif === 7) ? '7. Sınıf · Senin Sınıfın' : '7. Sınıf Kütüphanesi';

    if (K.hata) {
      return lgs8Kart + `<section class="card"><h2 style="margin-top:0">Soru Kütüphanesi</h2><p class="small">${C.esc(K.hata)}</p><button type="button" data-kt-tekrar>Tekrar dene</button></section>`;
    }
    if (!K.yuklendi) {
      return lgs8Kart + `<section class="card"><h2 style="margin-top:0">Soru Kütüphanesi</h2><p class="small">2.595 özgün soru kütüphanesi yükleniyor…</p></section>`;
    }

    const tumTestler = ogrTestleri(o);
    const buHafta = C.buHafta();
    const paketTestler = tumTestler.filter(x => x.tur === 'paket');
    const enSonPaketId = paketTestler.length ? paketTestler[0].paketId : null;
    const aktifPaket = enSonPaketId
      ? paketTestler.filter(x => x.paketId === enSonPaketId).sort((a, b) => (a.sira || 0) - (b.sira || 0))
      : [];
    const taslakPaketSay = aktifPaket.filter(x => x.durum === 'taslak').length;

    // İstatistik özeti
    const bitenler = tumTestler.filter(x => x.bitti);
    let topSoru = 0, topDogru = 0;
    // Anahtarı henüz yazılmamış eski testleri tamamla
    for (const t of bitenler) if (!t.anahtar && !istenen.has(t.id)) anahtarAl(t).then(ok => { if (ok && !K.coz) C.ciz(); });
    for (const t of bitenler) {
      const r = t.sonuc || ktSonucHesap(t);
      topSoru += r.soru || 0;
      topDogru += r.d || 0;
    }
    const cozSay = cozulenHarita(o).size;
    const dogOran = topSoru ? Math.round(topDogru / topSoru * 100) : 0;
    const hedefler = hedefKonular(o);

    // Üst özet kartı
    const ustKart = `<section class="card kt-ust">
      <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start">
        <div>
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
            <h2 style="margin:0">Soru Kütüphanesi</h2>
            <span class="tag t-teal">${sinifEt}</span>
            <span class="tag t-gray">${K.sorular.length.toLocaleString('tr-TR')} özgün soru</span>
          </div>
          <p class="small" style="margin:6px 0 0">${veliMi
            ? `${C.esc(o.ad)} için eksik konulara ve haftalık plana göre hazırlanan 15 soruluk testler ve kütüphane çalışma geçmişi.`
            : 'Deneme eksiklerine ve haftalık çalışma planına göre her seferinde rastgele, tekrar etmeyen 15 soruluk 6 test hazırlanır. İstediğin zaman kendi testini de oluşturabilirsin.'}</p>
        </div>
      </div>
      <div class="kt-kpi">
        <div><b>${bitenler.length}</b><span>Tamamlanan Test</span></div>
        <div><b>${topSoru}</b><span>Çözülen Soru</span></div>
        <div><b>${topSoru ? '%' + dogOran : '—'}</b><span>Doğruluk</span></div>
        <div><b>${cozSay} / ${K.sorular.length}</b><span>Görülen Soru</span></div>
      </div>
      ${hedefler.length ? `<div class="kt-hedef-serit"><span class="small"><b>Öncelikli hedefler:</b></span>${hedefler.slice(0, 6).map(h => `<span class="tag ${h.kaynak === 'plan' ? 't-teal' : 't-mid'}">${C.esc(C.dersAdi(h.ders))}: ${C.esc(h.konu)}</span>`).join('')}</div>` : ''}
      ${K.mesaj ? `<p class="small" style="margin:10px 0 0;color:var(--teal);font-weight:600" role="status">${C.esc(K.mesaj)}</p>` : ''}
    </section>`;

    // 6×15 Haftalık Akıllı Test Paketi Kartı
    const testKart = t => {
      const bit = !!t.bitti;
      const taslak = t.durum === 'taslak';
      const r = bit ? (t.sonuc || ktSonucHesap(t)) : null;
      const devam = !bit && !taslak && (t.bas || Object.keys(t.cevap || {}).length > 0);
      const soruSay = (t.soruIds || []).length;
      return `<div class="kt-tkart ${bit ? 'bitti' : (taslak ? 'taslak' : (devam ? 'devam' : ''))}">
        <div class="row" style="justify-content:space-between;gap:6px;align-items:flex-start">
          <span class="tag t-gray">${t.tur === 'paket' ? `Test ${t.sira || ''}` : 'Serbest'} · ${C.esc(t.ders === 'karma' ? 'Karma' : C.dersAdi(t.ders))}</span>
          ${taslak ? '<span class="tag t-mid">Taslak</span>' : (bit ? `<span class="tag t-ok">✓ %${r.soru ? Math.round(r.d / r.soru * 100) : 0}</span>` : (devam ? '<span class="tag t-mid">Devam ediyor</span>' : `<span class="small">${soruSay} soru${t.sureDk ? ' · ' + t.sureDk + ' dk' : ''}</span>`))}
        </div>
        <h3 class="kt-tbas">${C.esc(t.baslik)}</h3>
        ${bit
          ? `<div class="et-sonuc"><i class="d">${r.d} D</i><i class="y">${r.y} Y</i><i class="b">${r.b} B</i><i>${C.f1(r.net)} net</i>${t.sure ? `<i>${C.etSure(t.sure)}</i>` : ''}</div>`
          : `<p class="small kt-tkonu">${C.esc((t.konular || []).slice(0, 3).join(' · '))}</p>`}
        <div class="row" style="gap:6px;margin-top:auto;padding-top:10px;flex-wrap:wrap">
          ${ogrtMi
            ? `${taslak
                ? `<button type="button" class="btn-teal" data-kt-onizle="${C.esc(t.id)}">Önizle &amp; Kontrol Et</button><button type="button" class="baglanti" data-kt-onayla="${C.esc(t.id)}">Onayla</button>`
                : (bit
                  ? `<button type="button" class="baglanti" data-kt-incele="${C.esc(t.id)}">Sonucu İncele</button>`
                  : `<button type="button" class="baglanti" data-kt-onizle="${C.esc(t.id)}">Soruları Önizle</button>`)}<button type="button" class="baglanti" data-kt-sil="${C.esc(t.id)}" style="margin-left:auto">Sil</button>`
            : (bit
              ? `<button type="button" class="baglanti" data-kt-incele="${C.esc(t.id)}">İncele</button>${ogrMi && !t.planaIslendi ? `<button type="button" class="baglanti" data-kt-plana="${C.esc(t.id)}">Plana işle</button>` : (t.planaIslendi ? '<span class="small" style="color:var(--ok)">✓ Planda</span>' : '')}`
              : (ogrMi ? `<button type="button" class="btn-teal" data-kt-basla="${C.esc(t.id)}">${devam ? 'Devam Et' : 'Teste Başla'}</button>` : '<span class="small">Çözülmedi</span>'))}
        </div>
      </div>`;
    };

    const paketKart = `<section class="card">
      <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">
        <div>
          <h2 style="margin:0">Haftalık 6×15 Test Paketi</h2>
          <p class="small" style="margin:4px 0 0">${aktifPaket.length ? `${C.trTarih(aktifPaket[0].hafta || buHafta)} haftası · ${aktifPaket.filter(x => x.bitti).length} / ${aktifPaket.length} test tamamlandı${ogrtMi && taslakPaketSay ? ` · <b>${taslakPaketSay} taslak onay bekliyor</b>` : ''}` : (ogrtMi ? 'Öğrencinin eksiklerine ve haftalık planına göre 15 soruluk 6 taslak test hazırlayın; önizleyip onaylayınca öğrenciye açılır.' : 'Koçunuz bu haftanın 6×15 paketini onayladığında testler burada görünür. Aşağıdaki Serbest Kütüphane\'den hemen kendi testinizi de oluşturabilirsiniz.')}</p>
        </div>
        ${ogrtMi ? `<div class="row" style="gap:8px;flex-wrap:wrap">
          <select id="ktPaketMod" aria-label="Paket dağılım modu">
            <option value="karma"${K.paketMod === 'karma' ? ' selected' : ''}>6 Ders · Eksik Ağırlıklı</option>
            <option value="eksik"${K.paketMod === 'eksik' ? ' selected' : ''}>Sadece En Zayıf Konular</option>
          </select>
          <button type="button" class="${taslakPaketSay ? '' : 'btn-teal'}" data-kt-yeni-paket${K.uretiliyor ? ' disabled' : ''}>${K.uretiliyor ? 'Hazırlanıyor…' : (aktifPaket.length ? 'Yeni 6 Taslak Hazırla' : '6×15 Taslak Paketi Hazırla')}</button>
          ${taslakPaketSay ? `<button type="button" class="btn-teal" data-kt-paket-onayla="${C.esc(enSonPaketId)}">✓ ${taslakPaketSay} Testi Onayla ve Gönder</button>` : ''}
        </div>` : ''}
      </div>
      ${aktifPaket.length
        ? `<div class="kt-grid" style="margin-top:14px">${aktifPaket.map(testKart).join('')}</div>`
        : `<p class="small" style="margin-top:12px">${K.uretiliyor ? '15 soruluk 6 test hazırlanıyor…' : (ogrtMi ? 'Henüz paket oluşturulmadı. Yukarıdaki düğmeden taslak 6×15 paketi hazırlayıp soruları kontrol edebilirsiniz.' : 'Şu an atanmış haftalık paket yok. Aşağıdan kendi testini oluşturup hemen çözebilirsin.')}</p>`}
    </section>`;

    // Serbest Kütüphane Test Oluşturucu (Öğrenci ve Öğretmen için)
    const f = K.filtre;
    const uniteListe = f.ders && f.ders !== 'tumu'
      ? [...new Set(K.sorular.filter(q => q.d === f.ders).map(q => q.u))]
      : [];
    const serbestHavuzSay = K.sorular.filter(q =>
      (f.ders === 'tumu' || q.d === f.ders) &&
      (!f.unite || q.u === f.unite) &&
      (!f.kaynak || q.ky === f.kaynak)
    ).length;

    const serbestKart = !veliMi ? `<section class="card">
      <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap">
        <div>
          <h2 style="margin:0">Kendi Testini Oluştur · Serbest Kütüphane</h2>
          <p class="small" style="margin:4px 0 0">İstediğin ders, ünite ve seviyeyi seç; kütüphaneden rastgele, çözmediğin sorulardan anında test hazırlansın.</p>
        </div>
        <span class="tag t-gray">${serbestHavuzSay} uygun soru</span>
      </div>
      <div class="kt-filtre-grid" style="margin-top:12px">
        <label><span>Ders</span>
          <select id="ktFDers">
            <option value="tumu"${f.ders === 'tumu' ? ' selected' : ''}>Tüm Dersler (Karma)</option>
            ${DERS_SIRA.map(d => `<option value="${d}"${f.ders === d ? ' selected' : ''}>${C.esc(C.dersAdi(d))}</option>`).join('')}
          </select>
        </label>
        <label><span>Ünite / Konu</span>
          <select id="ktFUnite"${!uniteListe.length ? ' disabled' : ''}>
            <option value="">Tüm Üniteler</option>
            ${uniteListe.map(u => `<option value="${C.esc(u)}"${f.unite === u ? ' selected' : ''}>${C.esc(u)}</option>`).join('')}
          </select>
        </label>
        <label><span>Kaynak / Seviye</span>
          <select id="ktFKaynak">
            <option value="">Tümü (Karma Seviye)</option>
            <option value="kavra"${f.kaynak === 'kavra' ? ' selected' : ''}>Kavra · Temel (★☆☆)</option>
            <option value="gelistir"${f.kaynak === 'gelistir' ? ' selected' : ''}>Geliştir · Orta (★★☆)</option>
            <option value="zirve"${f.kaynak === 'zirve' ? ' selected' : ''}>Zirve · Yeni Nesil (★★★)</option>
            <option value="unite"${f.kaynak === 'unite' ? ' selected' : ''}>Ünite Soru Bankaları</option>
            <option value="konu"${f.kaynak === 'konu' ? ' selected' : ''}>Konu Anlatım Testleri</option>
          </select>
        </label>
        <label><span>Soru Sayısı</span>
          <select id="ktFAdet">
            ${[10, 15, 20].map(n => `<option value="${n}"${+f.adet === n ? ' selected' : ''}>${n} soru</option>`).join('')}
          </select>
        </label>
      </div>
      <div class="row" style="gap:12px;margin-top:12px;flex-wrap:wrap;align-items:center">
        <label class="row small" style="gap:6px;cursor:pointer"><input type="checkbox" id="ktFSureli"${f.sureli ? ' checked' : ''}> Süreli test olsun</label>
        <button type="button" class="btn-teal" data-kt-serbest${K.uretiliyor || !serbestHavuzSay ? ' disabled' : ''}>${ogrMi ? 'Testi Hazırla ve Başla' : 'Öğrenciye Serbest Test Ekle'}</button>
      </div>
    </section>` : '';

    // Geçmiş / Serbest Testler Listesi
    const digerTestler = tumTestler.filter(x => x.paketId !== enSonPaketId || x.tur === 'serbest');
    const gecmisKart = `<section class="card">
      <h2 style="margin-top:0">Serbest Testler ve Geçmiş <span class="small">(${digerTestler.length})</span></h2>
      ${digerTestler.length
        ? `<div class="kt-grid">${digerTestler.slice(0, 18).map(testKart).join('')}</div>`
        : '<p class="small">Henüz serbest test veya önceki paket kaydı yok.</p>'}
    </section>`;

    return lgs8Kart + ustKart + paketKart + serbestKart + gecmisKart;
  }

  function olaylariBagla() {
    document.addEventListener('change', e => {
      const t = e.target;
      if (t.id === 'ktPaketMod') { K.paketMod = t.value; return; }
      if (t.id === 'ktFDers') { K.filtre.ders = t.value; K.filtre.unite = ''; C.ciz(); return; }
      if (t.id === 'ktFUnite') { K.filtre.unite = t.value; C.ciz(); return; }
      if (t.id === 'ktFKaynak') { K.filtre.kaynak = t.value; C.ciz(); return; }
      if (t.id === 'ktFAdet') { K.filtre.adet = +t.value || 15; return; }
      if (t.id === 'ktFSureli') { K.filtre.sureli = t.checked; return; }
    });

    document.addEventListener('click', async e => {
      const b = e.target.closest('[data-kt-tekrar],[data-kt-hesapla],[data-kt-yeni-paket],[data-kt-serbest],[data-kt-basla],[data-kt-incele],[data-kt-plana],[data-kt-sil],[data-kt-onizle],[data-kt-onizle-kapat],[data-kt-onayla],[data-kt-paket-onayla],[data-kt-degistir],[data-kt-cikar],[data-kt-kapat],[data-kt-git],[data-kt-sik],[data-kt-arac],[data-kt-temizle],[data-kt-bitir]');
      if (!b && e.target && e.target.id === 'ktOnizle') { ktOnizleKapat(); return; }
      if (!b) return;
      const o = C.ogrenci();

      if (b.hasAttribute('data-kt-tekrar')) { K.hata = null; bankYukle(); C.ciz(); return; }
      if (b.hasAttribute('data-kt-yeni-paket') && o) { await paketOlustur(o, K.paketMod); return; }
      if (b.hasAttribute('data-kt-serbest') && o) { await serbestTestOlustur(o); return; }
      if (b.dataset.ktOnizle) { ktOnizleAc(b.dataset.ktOnizle); return; }
      if (b.hasAttribute('data-kt-onizle-kapat')) { ktOnizleKapat(); return; }
      if (b.dataset.ktOnayla) { await ktTestOnayla(b.dataset.ktOnayla); return; }
      if (b.dataset.ktPaketOnayla) { await ktPaketOnayla(b.dataset.ktPaketOnayla); return; }
      if (b.dataset.ktDegistir) { const [tid, idx] = b.dataset.ktDegistir.split('|'); await ktSoruDegistir(tid, +idx); return; }
      if (b.dataset.ktCikar) { const [tid, idx] = b.dataset.ktCikar.split('|'); await ktSoruCikar(tid, +idx); return; }
      if (b.dataset.ktBasla) { ktCozAc(b.dataset.ktBasla, 'coz'); return; }
      if (b.hasAttribute('data-kt-incele')) {
        const id = b.dataset.ktIncele;
        if (K.coz && !id) { K.coz.mod = 'incele'; K.coz.i = 0; ktCozCiz(); return; }
        if (id) ktCozAc(id, 'incele');
        return;
      }
      if (b.dataset.ktPlana) { await planaYansit(b.dataset.ktPlana); return; }
      if (b.dataset.ktSil && C.S.rol === 'ogretmen') {
        if (!confirm('Bu kütüphane testi silinsin mi?')) return;
        try { await C.fs().doc('kutuphaneTest/' + b.dataset.ktSil).delete(); } catch (err) { alert(C.hataMetni(err)); }
        return;
      }

      if (!K.coz) return;
      const c = K.coz;
      if (b.hasAttribute('data-kt-hesapla')) { c.olmadi = false; ktCozCiz(); return; }
      if (b.hasAttribute('data-kt-kapat')) {
        const t = (C.S.dKut || []).find(x => x.id === c.id);
        if (c.mod === 'coz' && t && t.sureDk && !confirm('Test kapatılsa da süre işlemeye devam eder. Kapatılsın mı?')) return;
        ktCozKapat(); return;
      }
      if (b.dataset.ktGit != null) { ktCizimSakla(); c.i = Math.max(0, +b.dataset.ktGit); ktCozCiz(); return; }
      if (b.dataset.ktSik) {
        if (c.mod !== 'coz') return;
        c.cevap[c.i] = c.cevap[c.i] === b.dataset.ktSik ? null : b.dataset.ktSik;
        if (!c.cevap[c.i]) delete c.cevap[c.i];
        ktKaydet(); ktCizimSakla(); ktCozCiz(); return;
      }
      if (b.dataset.ktArac != null) {
        c.arac = b.dataset.ktArac || null;
        for (const x of document.querySelectorAll('#cozucu [data-kt-arac]')) {
          x.classList.toggle('secili', (x.dataset.ktArac || '') === (c.arac || ''));
        }
        const cv = document.getElementById('czTuval');
        if (cv) cv.classList.toggle('aktif', !!c.arac);
        const ip = document.querySelector('#cozucu .cz-ipucu');
        if (ip) ip.textContent = c.arac ? 'Soru üzerine çizebilirsin.' : 'Not almak için kalem seç.';
        return;
      }
      if (b.hasAttribute('data-kt-temizle')) {
        const cv = document.getElementById('czTuval');
        if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
        delete c.cizim[c.i]; return;
      }
      if (b.hasAttribute('data-kt-bitir')) { ktCozBitir(false); return; }
    });

    addEventListener('keydown', e => {
      if (K.onizleId && e.key === 'Escape') { e.preventDefault(); ktOnizleKapat(); return; }
      const c = K.coz;
      if (!c || c.mod === 'sonuc') return;
      if (e.target.matches('input,textarea,select')) return;
      if (e.key === 'Escape') { e.preventDefault(); const k = document.querySelector('#cozucu [data-kt-kapat]'); if (k) k.click(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const b = document.querySelector(`#cozucu .cz-alt [data-kt-git="${c.i + (e.key === 'ArrowRight' ? 1 : -1)}"]`);
        if (b) b.click();
      } else if (/^[abcdABCD]$/.test(e.key) && c.mod === 'coz') {
        const b = document.querySelector(`#cozucu [data-kt-sik="${e.key.toUpperCase()}"]`);
        if (b && !b.disabled) b.click();
      }
    });
  }

  window.KT_Kutuphane = {
    init(ctx) {
      C = ctx;
      olaylariBagla();
    },
    sayfa,
    yukle: bankYukle,
    hazir: () => K.yuklendi,
    soru: id => K.harita.get(id),
    govde: q => ktSoruGovdeHtml(q),
    siklar: (q, sec, bak, dg) => ktSiklarHtml(q, sec, bak, dg),
    kapat: () => { if (K.coz) ktCozKapat(); },
    sifirla() {
      ktCozKapat();
      ktOnizleKapat();
      K.mesaj = '';
      K.sorular = []; K.harita = new Map(); K.yuklendi = false; istenen.clear();
    }
  };
})();
