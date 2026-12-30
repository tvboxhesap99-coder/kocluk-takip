// Koçluk Takip · Hata kaydı
// Giriş yapan birinin ekranında bir şey bozulursa kısa teknik kayıt tutar; yalnızca öğretmen "Bugün" sayfasında görür.
// Kişi başına günde en çok 10 kayıt. Ad, not, soru metni kaydedilmez. 30 günden eski kayıtlar öğretmen paneli açılınca silinir.
// Kayıt: hataKaydi/{uid}_{gün}_{0-9} = { uid, rol, sayfa, mesaj, yer, cihaz, surum, gun, zaman }
(function () {
  let C = null, kuyruk = [], gonderiliyor = false, L = null, yuklendi = 0;
  const ESKI = 30, BEKLE = 'kt_hata_bekleyen';
  // Sitenin hatası olmayanlar: tarayıcı eklentileri ve anlık bağlantı kopmaları
  const ATLA = /ResizeObserver loop|^Script error|-extension:|Failed to fetch|NetworkError|Load failed|network-request-failed|AbortError|aborted|client is offline|unavailable|play\(\) request/i;
  const gunu = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
  const temiz = (s, n) => String(s == null ? '' : s).replace(/[^\s@"']+@[^\s@"']+/g, '(e-posta)').replace(/\d{7,}/g, '(sayı)').replace(/\s+/g, ' ').trim().slice(0, n);
  const surum = () => (document.querySelector('meta[name=surum]') || {}).content || '';
  function cihaz() {
    const u = navigator.userAgent, b = r => (u.match(r) || [])[1];
    const sis = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : 'Diğer';
    const t = [['Edge', /Edg\w*\/(\d+)/], ['Samsung', /SamsungBrowser\/(\d+)/], ['Opera', /OPR\/(\d+)/], ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS)\/(\d+)/], ['Safari', /Version\/(\d+)/]].find(x => b(x[1]));
    return sis + (t ? ' · ' + t[0] + ' ' + b(t[1]) : '');
  }
  function yerBul(e, dosya, satir) {
    const iz = e && e.stack ? (String(e.stack).match(/([\w.-]+\.(?:js|html)|\/)(?:\?[^\s:)]*)?:(\d+):\d+/) || []) : [];
    const d = iz[1] || String(dosya || '').split('?')[0].split('/').pop(), s = iz[2] || satir;
    return temiz((d === '/' || !d ? 'index.html' : d) + (s ? ':' + s : ''), 80);
  }
  function ekle(mesaj, yer) {
    try {
      mesaj = temiz(mesaj, 300); if (!mesaj || ATLA.test(mesaj)) return;
      const k = 'kt_hata_' + gunu(); let g = [];
      try { g = JSON.parse(localStorage.getItem(k) || '[]'); } catch (x) {}
      const iz = mesaj.slice(0, 80) + '|' + yer; if (g.includes(iz) || g.length >= 10) return;
      try {
        for (const a of Object.keys(localStorage)) if (/^kt_hata_\d/.test(a) && a !== k) localStorage.removeItem(a);
        localStorage.setItem(k, JSON.stringify([...g, iz]));
      } catch (x) {}
      kuyruk.push({ sayfa: temiz((location.hash || '#').split('?')[0], 40), mesaj, yer: yer || '', cihaz: cihaz(), surum: surum(), gun: gunu() });
      sakla(); gonder();
    } catch (x) {}
  }
  const sakla = () => { try { kuyruk.length ? localStorage.setItem(BEKLE, JSON.stringify(kuyruk.slice(-10))) : localStorage.removeItem(BEKLE); } catch (x) {} };
  // Giriş yapılmamışsa kayıt tarayıcıda bekler, girişten sonra gider.
  async function gonder() {
    if (gonderiliyor || !kuyruk.length || !C || !C.fs() || !C.S.kullanici || !C.S.yuklendi) return;
    gonderiliyor = true;
    try {
      const uid = C.S.kullanici.uid, bugun = gunu();
      kuyruk = kuyruk.filter(x => x.gun >= gunu(Date.now() - 7 * 864e5)); // bekleyen kayıt girişten sonra, o günün tarihiyle gider
      while (kuyruk.length) {
        const v = { ...kuyruk[0], gun: bugun, uid, rol: C.S.rol || '', zaman: firebase.firestore.FieldValue.serverTimestamp() };
        let oldu = false;
        // Aynı kişinin ikinci cihazı aynı numarayı kullanmış olabilir; dolu numara reddedilir, sıradaki denenir.
        for (let i = 0; i < 10 && !oldu; i++) try { await C.fs().doc(`hataKaydi/${uid}_${bugun}_${i}`).set(v); oldu = true; } catch (x) { if (x.code !== 'permission-denied') throw x; }
        kuyruk.shift(); if (!oldu) { kuyruk = []; }
      }
    } catch (x) {}
    sakla(); gonderiliyor = false;
  }
  addEventListener('error', e => { if (e.message) ekle(e.message, yerBul(e.error, e.filename, e.lineno)); });
  addEventListener('unhandledrejection', e => { const r = e.reason; ekle(r && (r.message || r.code) || r, yerBul(r)); });

  function yukle(zorla) {
    if (C.S.rol !== 'ogretmen' || !C.fs() || (!zorla && Date.now() - yuklendi < 5 * 60000)) return;
    yuklendi = Date.now();
    C.fs().collection('hataKaydi').get().then(q => {
      const sinir = gunu(Date.now() - ESKI * 864e5); L = [];
      q.docs.forEach(d => { const v = d.data(); if (v.gun < sinir) d.ref.delete().catch(() => {}); else L.push({ ...v, id: d.id }); });
      if (location.hash === '#bugun') C.ciz();
    }).catch(() => { L = null; });
  }
  function grupla() {
    const m = new Map();
    for (const x of L || []) {
      const k = x.mesaj + '|' + x.yer, g = m.get(k) || { ...x, id: [], kisi: new Set(), cihazlar: new Set(), son: 0 };
      g.id.push(x.id); g.kisi.add(x.uid); g.cihazlar.add(x.cihaz); g.son = Math.max(g.son, C.msOf(x.zaman) || 0); m.set(k, g);
    }
    return [...m.values()].sort((a, b) => b.son - a.son);
  }
  const kisiAd = uid => { const k = (C.S.dKul || []).find(x => x.id === uid); return k ? k.ad || k.kad : C.S.kullanici && uid === C.S.kullanici.uid ? 'Sen' : 'Bilinmeyen hesap'; };
  function kart() {
    yukle(); if (!L) return '';
    const G = grupla(), e = C.esc;
    if (!G.length) return '<section class="card hk"><h2 style="margin-top:0">Hata kaydı</h2><p class="small" style="margin:0">Son 30 günde kaydedilmiş hata yok.</p></section>';
    return `<section class="card hk"><h2 style="margin-top:0">Hata kaydı <span class="small">(${G.length})</span></h2><p class="small">Öğrenci, veli ya da senin ekranında oluşan teknik hatalar. Metni kopyalayıp destek ekibine gönderebilirsin.</p><ul class="hk-liste">${G.slice(0, 20).map((g, i) => `<li><div><b>${e([...g.kisi].map(kisiAd).join(', '))}</b><span class="small">${g.son ? e(new Date(g.son).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' })) + ' · ' : ''}${e([...g.cihazlar].join(', '))} · sayfa: ${e(g.sayfa)}</span><code>${e(g.mesaj)} (${e(g.yer)}, sürüm ${e(g.surum)})</code></div><span class="hk-dug"><button type="button" class="link" data-hk-kopya="${i}">Kopyala</button><button type="button" class="link" data-hk-sil="${i}">Çözüldü, sil</button></span></li>`).join('')}</ul></section>`;
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-hk-sil],[data-hk-kopya]'); if (!b || !C || C.S.rol !== 'ogretmen') return;
    const g = grupla()[+(b.dataset.hkSil || b.dataset.hkKopya)]; if (!g) return;
    if (b.dataset.hkKopya) { try { await navigator.clipboard.writeText(`${g.mesaj} | ${g.yer} | sürüm ${g.surum} | ${g.sayfa} | ${[...g.cihazlar].join(', ')}`); b.textContent = 'Kopyalandı'; } catch (x) { b.textContent = 'Kopyalanamadı'; } return; }
    b.disabled = true;
    try { for (const id of g.id) await C.fs().doc('hataKaydi/' + id).delete(); L = L.filter(x => !g.id.includes(x.id)); C.ciz(); } catch (x) { b.disabled = false; b.textContent = 'Silinemedi'; }
  });
  try { kuyruk = JSON.parse(localStorage.getItem(BEKLE) || '[]'); if (!Array.isArray(kuyruk)) kuyruk = []; } catch (x) {}
  window.KT_Hata = { init(c) { C = c; setInterval(gonder, 5000); }, ekle, kart, sifirla() { L = null; yuklendi = 0; } };
})();
