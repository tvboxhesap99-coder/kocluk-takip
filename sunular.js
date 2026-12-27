// Koçluk Takip · 7. Sınıf Türkçe 21 Etkileşimli Ders Sunusu & Öğrenci İlerleme Takibi
// Sunular içindeki kt-ders / kt-ders-bas postMessage protokolüyle her öğrencinin
// kaldığı slayt, soru cevapları ve etkinlik hata sayıları Firestore'a (sunuIlerleme) kaydedilir.
(function () {
  let C = null;
  let filtre = 'tumu';
  let acik = null; // { sunu, ogrenciId, saltOkunur, veri, zamanlayici, kirli }

  const KATEGORILER = [
    { id: 'tumu', ad: 'Tümü (21)' },
    { id: 'Yazım & Noktalama', ad: 'Yazım & Noktalama' },
    { id: 'Anlam Bilgisi', ad: 'Anlam Bilgisi' },
    { id: 'Metin & Şiir', ad: 'Metin & Şiir' },
    { id: 'Dil Bilgisi', ad: 'Dil Bilgisi' },
    { id: 'Mantık & Görsel', ad: 'Mantık & Görsel' }
  ];

  const SUNULAR = [
    { id: 'noktalama', ad: 'Noktalama İşaretleri', kat: 'Yazım & Noktalama', dosya: 'turkce-7/sunular/Noktalama_Isaretleri_Sunusu.html', slayt: 159, soru: 137, etkinlik: 35, acik: true, ozet: '14 noktalama işareti, karıştırılan kurallar, örnek metinler ve 35 etkileşimli etkinlik.' },
    { id: 'yazim', ad: 'Yazım Kuralları', kat: 'Yazım & Noktalama', dosya: 'turkce-7/sunular/Yazim_Kurallari_Sunusu.html', slayt: 114, soru: 92, etkinlik: 19, acik: true, ozet: 'Büyük harfler, sayıların, kısaltmaların, de/ki/mi ve birleşik sözcüklerin güncel TDK yazımı.' },
    { id: 'metinde-anlam', ad: 'Metinde Anlam', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Metinde_Anlam_Sunusu.html', slayt: 110, soru: 76, etkinlik: 5, acik: true, ozet: 'Konu, başlık, ana fikir, yardımcı fikir, paragraf yapısı, akışı bozan cümle ve derin anlam.' },
    { id: 'soz-sanatlari', ad: 'Söz Sanatları', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Soz_Sanatlari_Sunusu.html', slayt: 63, soru: 61, etkinlik: 7, acik: true, ozet: 'Benzetme, kişileştirme, konuşturma, karşıtlık ve abartma sanatları; ayırt edici örnekler.' },
    { id: 'sozcukte-anlam', ad: 'Sözcükte Anlam', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Sozcukte_Anlam_Sunusu.html', slayt: 67, soru: 54, etkinlik: 12, acik: false, ozet: 'Gerçek, yan, mecaz, terim anlam; somut-soyut ve nicel-nitel anlam ayrımları.' },
    { id: 'sozcukler-arasi', ad: 'Sözcükler Arası Anlam İlişkileri', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Sozcukler_Arasi_Anlam_Iliskileri_Sunusu.html', slayt: 46, soru: 38, etkinlik: 8, acik: false, ozet: 'Eş anlam, yakın anlam, zıt anlam, eş sesli sözcükler ve genel-özel anlam ilişkileri.' },
    { id: 'soz-gruplari', ad: 'Söz Grupları', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Soz_Gruplari_Sunusu.html', slayt: 69, soru: 58, etkinlik: 12, acik: false, ozet: 'Kalıp sözler, nezaket ifadeleri, deyimler, atasözleri ve özdeyişler.' },
    { id: 'ikilemeler', ad: 'İkilemeler', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Ikilemeler_Sunusu.html', slayt: 38, soru: 41, etkinlik: 9, acik: false, ozet: 'İkilemelerin oluşum yolları, cümleye kattığı anlamlar ve yazım/noktalama kuralları.' },
    { id: 'cumlede-anlam', ad: 'Cümlede Anlam', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Cumlede_Anlam_Sunusu.html', slayt: 108, soru: 98, etkinlik: 14, acik: false, ozet: 'Öznel-nesnel, neden-sonuç, amaç-sonuç, koşul, karşılaştırma ve cümlede duygu.' },
    { id: 'gecis-baglanti', ad: 'Geçiş ve Bağlantı İfadeleri', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Gecis_ve_Baglanti_Ifadeleri_Sunusu.html', slayt: 59, soru: 54, etkinlik: 6, acik: false, ozet: 'Düşüncenin yönünü değiştiren, destekleyen, özetleyen ve sıralayan ifadeler.' },
    { id: 'dusunceyi-gelistirme', ad: 'Düşünceyi Geliştirme Yolları', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Dusunceyi_Gelistirme_Yollari_Sunusu.html', slayt: 54, soru: 52, etkinlik: 8, acik: false, ozet: 'Tanımlama, karşılaştırma, örneklendirme, tanık gösterme, sayısal veri ve benzetme.' },
    { id: 'ikna-teknikleri', ad: 'İkna Teknikleri', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Ikna_Teknikleri_Sunusu.html', slayt: 51, soru: 48, etkinlik: 17, acik: false, ozet: 'Toplumsal kanıt, otorite, kıtlık, karşılıkta bulunma ve etkileşimli ikna sahneleri.' },
    { id: 'metin-turleri', ad: 'Metin Türleri', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Metin_Turleri_Sunusu.html', slayt: 116, soru: 79, etkinlik: 13, acik: false, ozet: 'Söyleşi, deneme, hikâye, roman, masal, fabl, destan, anı, günlük, gezi, mektup, biyografi, tiyatro ve haber.' },
    { id: 'metin-yapilari', ad: 'Metin Yapıları', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Metin_Yapilari_Sunusu.html', slayt: 69, soru: 51, etkinlik: 9, acik: false, ozet: 'Zaman sırası, neden-sonuç, sorun-çözüm, karşılaştırma ve betimleme metin yapıları.' },
    { id: 'siir-bilgisi', ad: 'Şiir Bilgisi', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Siir_Bilgisi_Sunusu.html', slayt: 76, soru: 68, etkinlik: 11, acik: false, ozet: 'Ölçü, durak, redif, kafiye çeşitleri, kafiye düzeni ve şiir türleri.' },
    { id: 'isim-cekim', ad: 'İsim Çekim Ekleri', kat: 'Dil Bilgisi', dosya: 'turkce-7/sunular/Isim_Cekim_Ekleri_Sunusu.html', slayt: 62, soru: 51, etkinlik: 11, acik: false, ozet: 'Çoğul, hâl (durum), iyelik ve ilgi ekleri; karıştırılan ek ayrımları.' },
    { id: 'fiil-cekim', ad: 'Fiil Çekim Ekleri', kat: 'Dil Bilgisi', dosya: 'turkce-7/sunular/Fiil_Cekim_Ekleri_Sunusu.html', slayt: 85, soru: 98, etkinlik: 22, acik: false, ozet: 'Haber (zaman) ve dilek kipleri, kişi ekleri, olumsuzluk ve soru eki.' },
    { id: 'zarflar', ad: 'Zarflar', kat: 'Dil Bilgisi', dosya: 'turkce-7/sunular/Zarflar_Sunusu.html', slayt: 59, soru: 56, etkinlik: 11, acik: false, ozet: 'Durum, zaman, yer-yön, miktar ve soru zarfları; sıfatla karışan yönler.' },
    { id: 'islev-temelli', ad: 'İşlev Temelli Dil Yapıları', kat: 'Dil Bilgisi', dosya: 'turkce-7/sunular/Islev_Temelli_Dil_Yapilari_Sunusu.html', slayt: 44, soru: 38, etkinlik: 6, acik: false, ozet: 'Edat, bağlaç ve ünlemlerin cümleye kattığı işlev ve anlam ilişkileri.' },
    { id: 'sozel-mantik', ad: 'Sözel Mantık ve Muhakeme', kat: 'Mantık & Görsel', dosya: 'turkce-7/sunular/Sozel_Mantik_ve_Muhakeme_Sunusu.html', slayt: 44, soru: 30, etkinlik: 5, acik: false, ozet: 'Sıralama, eşleştirme, tablo kurma, şifreleme ve çoklu olasılık stratejileri.' },
    { id: 'tablo-grafik', ad: 'Tablo, Grafik ve Görsel Okuma', kat: 'Mantık & Görsel', dosya: 'turkce-7/sunular/Tablo_Grafik_ve_Gorsel_Okuma_Sunusu.html', slayt: 35, soru: 28, etkinlik: 7, acik: false, ozet: 'Sütun, çizgi, daire grafikleri, infografik ve karikatür yorumlama.' }
  ];

  function stilEkle() {
    if (document.getElementById('ktSunuStil')) return;
    const s = document.createElement('style');
    s.id = 'ktSunuStil';
    s.textContent = `
      .kts-filtre{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
      .kts-filtre button{border:1px solid var(--line,#dbe3ec);background:var(--bg,#f8fafc);color:var(--ink,#0f172a);border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:600;cursor:pointer;min-height:32px}
      .kts-filtre button[aria-pressed="true"]{background:var(--teal,#0f766e);border-color:var(--teal,#0f766e);color:#fff}
      .kts-bar{height:7px;border-radius:999px;background:var(--line,#e2e8f0);overflow:hidden;margin:8px 0 6px}
      .kts-bar i{display:block;height:100%;background:linear-gradient(90deg,#0f766e,#14b8a6);border-radius:999px;transition:width .25s}
      .kts-meta{display:flex;flex-wrap:wrap;gap:6px 10px;font-size:12px;color:var(--mute,#64748b);margin:4px 0 0}
      .kts-meta b{color:var(--ink,#0f172a)}
      .kts-modal{position:fixed;inset:0;z-index:1200;background:rgba(9,16,30,.86);display:flex;flex-direction:column;backdrop-filter:blur(4px)}
      .kts-ust{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;background:#0d1b2f;color:#fff;border-bottom:1px solid rgba(255,255,255,.12);flex-wrap:wrap}
      .kts-ust-sol{display:flex;align-items:center;gap:10px;min-width:0}
      .kts-ust-sol b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .kts-roz{font-size:12px;padding:3px 9px;border-radius:999px;background:rgba(127,224,208,.16);color:#7fe0d0;font-weight:700;white-space:nowrap}
      .kts-roz.uyari{background:rgba(244,162,97,.2);color:#ffd2a6}
      .kts-ust-sag{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
      .kts-durum{font-size:12.5px;color:#cbd5e1}
      .kts-kapat{background:#ef4444;color:#fff;border:0;border-radius:9px;padding:7px 14px;font-size:13px;font-weight:700;cursor:pointer}
      .kts-kapat:hover{background:#dc2626}
      .kts-cerceve{flex:1;width:100%;border:0;background:#0d1b2f}
      @media (max-width:640px){.kts-ust{padding:8px 10px}.kts-ust-sol b{font-size:13.5px}.kts-durum{font-size:11.5px}}
    `;
    document.head.appendChild(s);
  }

  function kayitBul(ogrId, sunuId) {
    const L = (C && C.S && C.S.dSunu) || [];
    return L.find(x => x.id === ogrId + '_' + sunuId || (x.ogrenci === ogrId && x.sunu === sunuId)) || null;
  }

  function etkinlikOzet(et) {
    const vals = Object.values(et || {});
    let tamam = vals.length, hata = 0, goster = 0;
    for (const v of vals) {
      if (v && typeof v === 'object') {
        hata += +v.h || 0;
        if (v.t === 2) goster++;
      }
    }
    return { tamam, hata, goster };
  }

  function durumGuncelle() {
    const el = document.getElementById('ktsDurumYazi');
    if (!el || !acik) return;
    const v = acik.veri;
    const top = v.toplam || acik.sunu.slayt;
    const slaytNo = Math.min((v.son || 0) + 1, top);
    const cvpSay = Object.keys(v.cevap || {}).length;
    const et = etkinlikOzet(v.etkinlik);
    el.textContent = `Slayt ${slaytNo}/${top} · ${cvpSay} cevap · ${et.tamam} etkinlik${et.hata ? ' (' + et.hata + ' hata)' : ''}${acik.saltOkunur ? ' · Önizleme' : ''}`;
  }

  async function kaydetSimdi() {
    if (!acik || acik.saltOkunur || !acik.kirli || !C || !C.fs()) return;
    clearTimeout(acik.zamanlayici);
    acik.zamanlayici = null;
    acik.kirli = false;
    const v = acik.veri;
    const docId = acik.ogrenciId + '_' + acik.sunu.id;
    const payload = {
      ogrenci: acik.ogrenciId,
      sunu: acik.sunu.id,
      son: Math.max(0, Math.floor(+v.son || 0)),
      enIleri: Math.max(0, Math.floor(+v.enIleri || 0)),
      toplam: Math.max(1, Math.floor(+v.toplam || acik.sunu.slayt)),
      cevap: v.cevap || {},
      etkinlik: v.etkinlik || {},
      guncelleme: firebase.firestore.FieldValue.serverTimestamp()
    };
    try {
      await C.fs().doc('sunuIlerleme/' + docId).set(payload, { merge: true });
    } catch (err) {
      if (window.KT_Hata) KT_Hata.ekle('Sunu ilerleme kaydı başarısız: ' + (err && err.code || err), 'sunu');
    }
  }

  function kayitPlanla() {
    if (!acik || acik.saltOkunur) return;
    acik.kirli = true;
    clearTimeout(acik.zamanlayici);
    acik.zamanlayici = setTimeout(kaydetSimdi, 1200);
  }

  function sunuAc(sunuId, o) {
    if (!o) return;
    const sunu = SUNULAR.find(x => x.id === sunuId);
    if (!sunu) return;
    stilEkle();
    const rol = C.S.rol;
    const saltOkunur = rol !== 'ogrenci';
    const mevcut = kayitBul(o.id, sunu.id);
    const veri = {
      son: mevcut ? (+mevcut.son || 0) : 0,
      enIleri: mevcut ? (+mevcut.enIleri || +mevcut.son || 0) : 0,
      toplam: mevcut && mevcut.toplam ? +mevcut.toplam : sunu.slayt,
      cevap: mevcut && mevcut.cevap ? JSON.parse(JSON.stringify(mevcut.cevap)) : {},
      etkinlik: mevcut && mevcut.etkinlik ? JSON.parse(JSON.stringify(mevcut.etkinlik)) : {}
    };
    acik = { sunu, ogrenciId: o.id, saltOkunur, veri, zamanlayici: null, kirli: false };

    let modal = document.getElementById('ktsModal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'ktsModal';
    modal.className = 'kts-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', sunu.ad);
    modal.innerHTML = `
      <div class="kts-ust">
        <div class="kts-ust-sol">
          <b>${C.esc(sunu.ad)}</b>
          <span class="kts-roz${saltOkunur ? ' uyari' : ''}">${saltOkunur ? 'Önizleme (kaydedilmez)' : 'Otomatik Takip Açık'}</span>
        </div>
        <div class="kts-ust-sag">
          <span class="kts-durum" id="ktsDurumYazi">Yükleniyor…</span>
          <button type="button" class="kts-kapat" data-kts-kapat>✕ Kapat</button>
        </div>
      </div>
      <iframe class="kts-cerceve" id="ktsFrame" src="${C.esc(sunu.dosya)}" title="${C.esc(sunu.ad)}" allow="fullscreen"></iframe>
    `;
    document.body.appendChild(modal);
    document.documentElement.style.overflow = 'hidden';
    durumGuncelle();
  }

  function sunuKapat() {
    if (!acik) return;
    if (acik.kirli) kaydetSimdi();
    clearTimeout(acik.zamanlayici);
    acik = null;
    const modal = document.getElementById('ktsModal');
    if (modal) modal.remove();
    document.documentElement.style.overflow = '';
    if (C && C.ciz) C.ciz();
  }

  function mesajDinle(e) {
    if (!acik || !e.data || e.data.tur !== 'kt-ders') return;
    const frame = document.getElementById('ktsFrame');
    if (!frame || e.source !== frame.contentWindow) return;
    const d = e.data;
    const v = acik.veri;

    if (d.olay === 'hazir') {
      if (d.toplam) v.toplam = +d.toplam;
      const targetOrigin = location.origin === 'null' ? '*' : location.origin;
      try {
        frame.contentWindow.postMessage({
          tur: 'kt-ders-bas',
          son: acik.saltOkunur ? 0 : (v.son || 0),
          cevap: acik.saltOkunur ? {} : (v.cevap || {})
        }, targetOrigin);
      } catch (err) {}
      durumGuncelle();
      return;
    }

    if (d.olay === 'slayt') {
      const n = Math.max(0, +d.n || 0);
      v.son = n;
      if (n > (v.enIleri || 0)) v.enIleri = n;
      durumGuncelle();
      kayitPlanla();
    } else if (d.olay === 'cevap' && d.k) {
      v.cevap[String(d.k)] = +d.v;
      durumGuncelle();
      kayitPlanla();
    } else if (d.olay === 'etkinlik' && d.k) {
      v.etkinlik[String(d.k)] = { t: +d.t || 1, h: Math.max(0, +d.h || 0) };
      durumGuncelle();
      kayitPlanla();
    }
  }

  function kart(o) {
    if (!C || !o) return '';
    stilEkle();
    const rol = C.S.rol;
    const ogrMi = rol === 'ogrenci';

    let baslanan = 0, biten = 0, topCevap = 0, topEtkinlik = 0, topHata = 0;
    for (const s of SUNULAR) {
      const k = kayitBul(o.id, s.id);
      if (!k) continue;
      baslanan++;
      const top = k.toplam || s.slayt;
      const il = Math.max(+k.enIleri || 0, +k.son || 0) + 1;
      if (il >= top) biten++;
      topCevap += Object.keys(k.cevap || {}).length;
      const et = etkinlikOzet(k.etkinlik);
      topEtkinlik += et.tamam;
      topHata += et.hata;
    }

    const liste = filtre === 'tumu' ? SUNULAR : SUNULAR.filter(s => s.kat === filtre);

    const kartlarHtml = liste.map(s => {
      const k = kayitBul(o.id, s.id);
      const top = (k && k.toplam) ? k.toplam : s.slayt;
      const son = k ? (+k.son || 0) : -1;
      const enIleri = k ? Math.max(+k.enIleri || 0, son) : -1;
      const yuzde = k ? Math.min(100, Math.round(((enIleri + 1) / top) * 100)) : 0;
      const tamam = k && (enIleri + 1 >= top);
      const cvpSay = k ? Object.keys(k.cevap || {}).length : 0;
      const et = k ? etkinlikOzet(k.etkinlik) : { tamam: 0, hata: 0, goster: 0 };
      const gunMs = k ? C.msOf(k.guncelleme) : 0;
      const tarihYazi = gunMs ? new Date(gunMs).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '';

      const durumEtiket = !k
        ? '<span class="tag t-gray">Başlanmadı</span>'
        : tamam
          ? '<span class="tag t-ok">✓ Tamamlandı</span>'
          : `<span class="tag t-mid">%${yuzde} · ${son + 1}/${top}</span>`;

      const dugmeYazi = ogrMi
        ? (k ? (tamam ? 'Tekrar İncele' : 'Kaldığın Yerden Devam Et') : 'Sunuya Başla')
        : 'Sunuyu Önizle';

      return `<div class="kt-tkart${tamam ? ' bitti' : (k ? ' devam' : '')}">
        <div class="row" style="justify-content:space-between;gap:6px;align-items:center">
          <span class="tag t-teal">${C.esc(s.kat)}</span>
          ${durumEtiket}
        </div>
        <h3 class="kt-tbas">${C.esc(s.ad)}</h3>
        <p class="small kt-tkonu">${C.esc(s.ozet)}</p>
        <div class="kts-bar" aria-label="İlerleme %${yuzde}"><i style="width:${yuzde}%"></i></div>
        <div class="kts-meta">
          <span><b>${s.slayt}</b> slayt</span>
          <span><b>${cvpSay}/${s.soru}</b> soru</span>
          <span><b>${et.tamam}/${s.etkinlik}</b> etkinlik${et.hata ? ` (${et.hata} hata)` : ''}${et.goster && !ogrMi ? ` · ${et.goster} gösterildi` : ''}</span>
          ${tarihYazi ? `<span>Son: ${C.esc(tarihYazi)}</span>` : ''}
        </div>
        <div class="row" style="gap:8px;margin-top:auto;padding-top:10px;align-items:center">
          <button type="button" class="btn-teal" data-kts-ac="${C.esc(s.id)}">${dugmeYazi}</button>
          ${s.acik ? '<span class="small" style="color:var(--teal);font-weight:600">Vitrin</span>' : ''}
        </div>
      </div>`;
    }).join('');

    return `<section class="card" id="ktSunularBolum">
      <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start">
        <div>
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
            <h2 style="margin:0">7. Sınıf Türkçe · Etkileşimli Ders Sunuları</h2>
            <span class="tag t-teal">21 Sunu · Takipli</span>
            <span class="tag t-gray">1.500+ Slayt · 1.280+ Soru</span>
          </div>
          <p class="small" style="margin:6px 0 0">${ogrMi
            ? 'Tüm 21 konu sunusuna buradan ulaşabilirsin. Kaldığın slayt, verdiğin cevaplar ve etkinliklerin hesabına otomatik kaydedilir.'
            : `${C.esc(o.ad)} için 21 Türkçe sunusundaki slayt ilerlemesi, çözülen sorular ve etkinlik hata sayıları anlık takip edilir.`}</p>
        </div>
      </div>
      <div class="kt-kpi">
        <div><b>${baslanan} / ${SUNULAR.length}</b><span>Başlanan Sunu</span></div>
        <div><b>${biten}</b><span>Tamamlanan</span></div>
        <div><b>${topCevap}</b><span>Cevaplanan Soru</span></div>
        <div><b>${topEtkinlik}${topHata ? ' · ' + topHata + 'H' : ''}</b><span>Etkinlik</span></div>
      </div>
      <div class="kts-filtre" role="group" aria-label="Sunu kategorileri">
        ${KATEGORILER.map(kt => `<button type="button" data-kts-kat="${C.esc(kt.id)}" aria-pressed="${filtre === kt.id}">${C.esc(kt.ad)}</button>`).join('')}
      </div>
      <div class="kt-grid" style="margin-top:14px">${kartlarHtml}</div>
    </section>`;
  }

  function olaylariBagla() {
    window.addEventListener('message', mesajDinle);
    window.addEventListener('beforeunload', () => { if (acik && acik.kirli) kaydetSimdi(); });
    document.addEventListener('click', e => {
      const kat = e.target.closest('[data-kts-kat]');
      if (kat) { filtre = kat.dataset.ktsKat; if (C && C.ciz) C.ciz(); return; }
      const acBtn = e.target.closest('[data-kts-ac]');
      if (acBtn && C) { sunuAc(acBtn.dataset.ktsAc, C.ogrenci()); return; }
      if (e.target.closest('[data-kts-kapat]')) { sunuKapat(); return; }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && acik) { e.preventDefault(); sunuKapat(); }
    });
  }

  window.KT_Sunular = {
    init(ctx) {
      C = ctx;
      olaylariBagla();
    },
    kart,
    sayfa: kart,
    kapat: sunuKapat,
    liste: SUNULAR
  };
})();
