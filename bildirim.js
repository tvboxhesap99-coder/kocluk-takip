// Koçluk Takip · Telefon bildirimleri: açma/kapama, cihaza göre kılavuz ve ilk giriş duyurusu
(function () {
  let C = null;
  const Y = { durum: null, sekme: null, is: false, mesaj: '' };
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua), uygulamaIci = /FBAN|FBAV|Instagram|Line\/|; wv\)|WhatsApp/i.test(ua), samsung = /SamsungBrowser/i.test(ua);
  const anaEkran = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const destek = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const cihaz = ios ? 'iphone' : android ? 'android' : 'bilgisayar';
  const kayit = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const sakla = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const uid = () => C.S.kullanici && C.S.kullanici.uid;
  const ogr = () => C.S.rol === 'ogrenci';

  async function kimlik(adres) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(adres)))].slice(0, 20).map(b => b.toString(16).padStart(2, '0')).join(''); }
  const anahtar = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function abonelik() { const k = await navigator.serviceWorker.getRegistration('/'); return k ? k.pushManager.getSubscription() : null; }
  async function kaydet(ab) {
    const j = ab.toJSON();
    await C.fs().doc('bildirimAbone/' + await kimlik(j.endpoint)).set({ uid: uid(), endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, cihaz, guncelleme: firebase.firestore.FieldValue.serverTimestamp() });
    sakla('kt_bildirim_uid', uid());
  }
  // acik · kapali · engelli · anaekran (iPhone'da önce ana ekrana eklenmeli) · yok
  async function bak() {
    let d;
    if (uygulamaIci) d = 'uygulamaici';
    else if (ios && !anaEkran()) d = 'anaekran';
    else if (!destek() || !C.vapid) d = 'yok';
    else if (Notification.permission === 'denied') d = 'engelli';
    else { const ab = await abonelik().catch(() => null); d = ab && Notification.permission === 'granted' && kayit('kt_bildirim_uid') === uid() ? 'acik' : 'kapali'; }
    Y.durum = d; return d;
  }
  async function ac() {
    if (Y.is) return; Y.is = true; Y.mesaj = 'Açılıyor…'; yenile();
    try {
      const izin = await Notification.requestPermission();
      if (izin !== 'granted') { Y.mesaj = izin === 'denied' ? '' : 'İzin penceresinde "İzin ver" seçilmedi.'; return; }
      await navigator.serviceWorker.register('/sw.js'); const k = await navigator.serviceWorker.ready;
      let ab = await k.pushManager.getSubscription();
      if (!ab) ab = await k.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: anahtar(C.vapid) });
      await kaydet(ab); Y.mesaj = 'Bildirimler açıldı.';
      C.api('/bildirim', {}).catch(() => {});
    } catch (e) { Y.mesaj = 'Açılamadı: ' + C.hataMetni(e); }
    finally { Y.is = false; await bak(); yenile(); }
  }
  async function kapat(sessiz) {
    try { const ab = await abonelik(); if (ab) { await C.fs().doc('bildirimAbone/' + await kimlik(ab.endpoint)).delete().catch(() => {}); if (!sessiz) await ab.unsubscribe(); } } catch (e) {}
    if (!sessiz) {
      try { localStorage.removeItem('kt_bildirim_uid'); } catch (e) {}
      Y.mesaj = 'Bildirimler bu cihazda kapatıldı.'; await bak(); yenile(); }
  }
  async function dene() {
    Y.mesaj = 'Gönderiliyor…'; yenile();
    try { const r = await C.api('/bildirim', {}); Y.mesaj = r.gitti ? 'Deneme bildirimi gönderildi. Birkaç saniye içinde görünmeli.' : 'Bildirim gönderilemedi. Kapatıp yeniden açmayı dene.'; } catch (e) { Y.mesaj = 'Gönderilemedi: ' + e.message; }
    yenile();
  }
  const yenile = () => { if (location.hash === '#bildirim') C.ciz(); duyuruCiz(); };

  // ---------- Kılavuz ----------
  const ik = {
    menu: '<svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h9"/></svg>', paylas: '<svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M7 11H5v10h14V11h-2"/></svg>',
    nokta: '<svg viewBox="0 0 24 24"><path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3.4"/></svg>', indir: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/></svg>',
    ekle: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>', dugme: '<svg viewBox="0 0 24 24"><rect x="2.5" y="7" width="19" height="10" rx="5"/><circle cx="16.5" cy="12" r="3"/></svg>',
    zil: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/></svg>', onay: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', dag: '<svg viewBox="0 0 24 24"><path d="M3 19l6-10 3 4 2-3 7 9z"/></svg>', giris: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.2-6 8-6s7 2 8 6"/></svg>'
  };
  // Siteyi uygulama gibi yükleme: [simge, öğrenci metni, veli metni]
  const YUKLE = {
    iphone: [
      ['dag', 'Siteyi <b>Safari</b>\'de aç: kocluktakip.com.tr', 'Siteyi <b>Safari</b>\'de açın: kocluktakip.com.tr'],
      ['menu', 'Adresin yanındaki <b>menü düğmesine</b> (üç çizgi ya da üç nokta) dokun. Ekranın altında Paylaş simgesini görüyorsan bu adımı geç.', 'Adresin yanındaki <b>menü düğmesine</b> (üç çizgi ya da üç nokta) dokunun. Ekranın altında Paylaş simgesini görüyorsanız bu adımı geçin.'],
      ['paylas', '<b>Paylaş</b>\'a dokun.', '<b>Paylaş</b>\'a dokunun.'],
      ['ekle', 'Listeyi aşağı kaydır, <b>Ana Ekrana Ekle</b>\'ye dokun. Görünmüyorsa önce "Daha Fazla" seçeneğine bak.', 'Listeyi aşağı kaydırın, <b>Ana Ekrana Ekle</b>\'ye dokunun. Görünmüyorsa önce "Daha Fazla" seçeneğine bakın.'],
      ['dugme', '<b>Web uygulaması olarak aç</b> seçeneği varsa açık kalsın, sonra <b>Ekle</b>\'ye dokun.', '<b>Web uygulaması olarak aç</b> seçeneği varsa açık kalsın, sonra <b>Ekle</b>\'ye dokunun.']],
    android: [
      ['dag', 'Siteyi <b>Chrome</b>\'da aç: kocluktakip.com.tr', 'Siteyi <b>Chrome</b>\'da açın: kocluktakip.com.tr'],
      ['nokta', 'Sağ üstteki <b>üç noktaya</b> dokun.', 'Sağ üstteki <b>üç noktaya</b> dokunun.'],
      ['ekle', '<b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b> yazan satıra dokun.', '<b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b> yazan satıra dokunun.'],
      ['indir', 'İki seçenek çıkarsa kısayolu değil, <b>Yükle</b>\'yi seç.', 'İki seçenek çıkarsa kısayolu değil, <b>Yükle</b>\'yi seçin.'],
      ['giris', 'Ana ekrandaki ya da uygulama listesindeki <b>Koçluk Takip</b> simgesinden gir.', 'Ana ekrandaki ya da uygulama listesindeki <b>Koçluk Takip</b> simgesinden girin.']]
  };
  // Bildirim açma: [simge, öğrenci metni, veli metni]
  const ADIM = {
    iphone: [
      ['giris', 'Ana ekrandaki <b>Koçluk Takip</b> simgesinden gir ve bir kez daha giriş yap.', 'Ana ekrandaki <b>Koçluk Takip</b> simgesinden girin ve bir kez daha giriş yapın.'],
      ['zil', '<b>Bildirimleri aç</b>\'a bas, çıkan pencerede <b>İzin Ver</b>\'i seç.', '<b>Bildirimleri aç</b>\'a basın, çıkan pencerede <b>İzin Ver</b>\'i seçin.']],
    android: [
      ['dag', '<b>Koçluk Takip</b> simgesinden gir ya da siteyi <b>Chrome</b> veya <b>Samsung İnternet</b> ile aç, sonra giriş yap.', '<b>Koçluk Takip</b> simgesinden girin ya da siteyi <b>Chrome</b> veya <b>Samsung İnternet</b> ile açın, sonra giriş yapın.'],
      ['zil', 'Bu sayfadaki <b>Bildirimleri aç</b> düğmesine bas.', 'Bu sayfadaki <b>Bildirimleri aç</b> düğmesine basın.'],
      ['onay', 'Çıkan pencerede <b>İzin ver</b>\'i seç.', 'Çıkan pencerede <b>İzin ver</b>\'i seçin.']],
    bilgisayar: [
      ['dag', 'Siteyi <b>Chrome</b>, <b>Edge</b>, <b>Firefox</b> ya da Mac\'te <b>Safari</b> ile aç ve giriş yap.', 'Siteyi <b>Chrome</b>, <b>Edge</b>, <b>Firefox</b> ya da Mac\'te <b>Safari</b> ile açın ve giriş yapın.'],
      ['zil', 'Bu sayfadaki <b>Bildirimleri aç</b> düğmesine bas.', 'Bu sayfadaki <b>Bildirimleri aç</b> düğmesine basın.'],
      ['onay', 'Adres çubuğunun yanında çıkan soruda <b>İzin ver</b>\'i seç.', 'Adres çubuğunun yanında çıkan soruda <b>İzin ver</b>\'i seçin.']]
  };
  const SORUN = {
    iphone: [['Bildirimleri aç düğmesi çıkmıyor', 'Siteye Safari\'den değil, ana ekrandaki simgeden girilmeli. iPhone\'un sürümü en az iOS 16.4 olmalı (Ayarlar › Genel › Hakkında).'], ['Yanlışlıkla "İzin Verme" seçildi', 'iPhone\'da Ayarlar › Bildirimler › Koçluk Takip bölümünden bildirimlere izin verilir.']],
    android: [['Yanlışlıkla "Engelle" seçildi', 'Adres çubuğunun solundaki simgeye dokunulur, İzinler ya da Site ayarları açılır, Bildirimler için "İzin ver" seçilir. Sonra sayfa yenilenir.'], ['Bildirimler geç geliyor ya da gelmiyor', 'Telefonun pil tasarrufu tarayıcıyı durduruyor olabilir. Ayarlar › Uygulamalar › Chrome › Pil bölümünde "Kısıtlanmamış" seçilir. Bu ayarın adı telefon markasına göre değişebilir.']],
    bilgisayar: [['Yanlışlıkla "Engelle" seçildi', 'Adres çubuğunun solundaki simgeye tıklanır, Bildirimler için "İzin ver" seçilir. Sonra sayfa yenilenir.'], ['Bildirim görünmüyor', 'Bilgisayarın odaklanma ya da rahatsız etme modu açık olabilir. Tarayıcı tamamen kapalıysa bildirim, açılınca gelir.']]
  };
  const NE = {
    ogrenci: ['Akşam 20.30\'da, o günün çizelgesi boşsa ya da tekrar soruların varsa', 'Saat 16.00\'da, dünün çizelgesi hâlâ boşsa', 'Yeni deneme karnen, testin, programın ya da koç notun olduğunda'],
    veli: ['Yeni deneme karnesi, haftalık program ya da koç notu geldiğinde', 'Cumartesi akşamı, onayınızı bekleyen gün varsa', 'Pazar 19.00\'da haftanın özeti'],
    ogretmen: ['Siteden yeni soru ya da kayıt isteği geldiğinde', 'Öğrenci bir testi bitirdiğinde', 'Sitenin tahmini aylık trafiği 70 GB\'yi geçtiğinde']
  };
  const liste = (L, i) => `<ol class="bld-adim">${L.map((a, n) => `<li><span class="bld-ik" aria-hidden="true">${ik[a[0]]}</span><div><small>${n + 1}. adım</small><p>${a[i]}</p></div></li>`).join('')}</ol>`;
  function kilavuz() {
    const s = Y.sekme || cihaz, ad = { iphone: 'iPhone / iPad', android: 'Android', bilgisayar: 'Bilgisayar' }, i = ogr() || C.S.rol === 'ogretmen' ? 1 : 2;
    return `<section class="card" id="bldKilavuz" style="margin-top:16px"><h2>Adım adım kılavuz</h2><div class="alt-sekme" role="tablist" aria-label="Cihaz türü">${Object.entries(ad).map(([k, a]) => `<button type="button" role="tab" data-bld-sekme="${k}" aria-selected="${k === s}">${a}</button>`).join('')}</div>
      ${s === cihaz ? '' : `<p class="small" style="margin:0 0 6px">Şu an ${{ iphone: 'bir iPhone ya da iPad', android: 'bir Android cihaz', bilgisayar: 'bir bilgisayar' }[cihaz]} ${ogr() || i === 1 ? 'kullanıyorsun' : 'kullanıyorsunuz'}.</p>`}
      ${YUKLE[s] ? `<h3 style="margin:14px 0 4px">Siteyi uygulama gibi yükleme</h3><p class="small" style="margin:0 0 4px">${s === cihaz && anaEkran() ? (i === 1 ? 'Şu an uygulamadan girdin, bu bölümü geçebilirsin.' : 'Şu an uygulamadan girdiniz, bu bölümü geçebilirsiniz.') : 'Site tam ekran açılır, simgesi ana ekranda durur. ' + (s === 'iphone' ? 'iPhone ve iPad\'de bildirim için bu bölüm şarttır.' : 'Bildirim için şart değildir.')}</p>${liste(YUKLE[s], i)}<h3 style="margin:18px 0 4px">Bildirimleri açma</h3>` : ''}
      ${liste(ADIM[s], i)}
      <h3 style="margin:16px 0 6px">Olmadıysa</h3>${SORUN[s].map(([a, b]) => `<details class="bld-sorun"><summary>${a}</summary><p>${b}</p></details>`).join('')}</section>`;
  }
  function sayfa() {
    if (Y.durum == null) { bak().then(() => { if (location.hash === '#bildirim') C.ciz(); }); }
    const d = Y.durum, sen = ogr() || C.S.rol === 'ogretmen', D = {
      acik: ['t-ok', 'Açık', sen ? 'Bu cihaz bildirim alıyor. Başka bir cihazda da istersen orada da açman gerekir.' : 'Bu cihaz bildirim alıyor. Başka bir cihazda da isterseniz orada da açmanız gerekir.'],
      kapali: ['t-gray', 'Kapalı', sen ? 'Aşağıdaki düğmeye bas, çıkan pencerede izin ver.' : 'Aşağıdaki düğmeye basın, çıkan pencerede izin verin.'],
      engelli: ['t-bad', 'Engellenmiş', sen ? 'Bu cihazda daha önce izin verilmemiş. Aşağıdaki "Olmadıysa" bölümünde nasıl düzelteceğin yazıyor.' : 'Bu cihazda daha önce izin verilmemiş. Aşağıdaki "Olmadıysa" bölümünde nasıl düzelteceğiniz yazıyor.'],
      anaekran: ['t-mid', 'Bir adım kaldı', sen ? 'iPhone\'da bildirim için önce siteyi ana ekrana eklemen gerekiyor. Adımlar aşağıda.' : 'iPhone\'da bildirim için önce siteyi ana ekrana eklemeniz gerekiyor. Adımlar aşağıda.'],
      uygulamaici: ['t-mid', 'Tarayıcıda açılmalı', sen ? 'Site şu an başka bir uygulamanın içinde açık. Safari\'de ya da Chrome\'da açıp yeniden dene.' : 'Site şu an başka bir uygulamanın içinde açık. Safari\'de ya da Chrome\'da açıp yeniden deneyin.'],
      yok: ['t-gray', 'Desteklenmiyor', 'Bu tarayıcı bildirimleri desteklemiyor. Güncel bir Chrome, Edge, Firefox ya da Safari ile açılmalı.']
    }[d] || ['t-gray', '…', 'Kontrol ediliyor…'];
    return `<section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0;border-bottom:0">Telefon bildirimleri</h2><span class="tag ${D[0]}">${D[1]}</span></div><p style="margin:8px 0 0">${D[2]}</p>
      <div class="row" style="gap:10px;margin-top:12px">${d === 'kapali' ? `<button type="button" class="btn-teal" data-bld-ac${Y.is ? ' disabled' : ''}>Bildirimleri aç</button>` : d === 'acik' ? '<button type="button" class="btn-teal" data-bld-dene>Deneme bildirimi gönder</button><button type="button" data-bld-kapat>Bu cihazda kapat</button>' : ''}<span class="small" role="status">${C.esc(Y.mesaj)}</span></div>
      <h3 style="margin:18px 0 6px">Ne zaman bildirim gelir?</h3><ul class="bld-ne">${NE[C.S.rol].map(x => `<li>${x}</li>`).join('')}</ul><p class="small" style="margin:8px 0 0">Gece bildirim gönderilmez. Bildirimlerde net ya da puan yazmaz.</p></section>${kilavuz()}`;
  }

  // ---------- Giriş duyurusu ----------
  const duyuruK = () => 'kt_bld_duyuru_' + uid();
  async function duyuru() {
    if (!uid() || !C.S.yuklendi || Y.duyuruBakildi === uid()) return; Y.duyuruBakildi = uid();
    const d = await bak(), k = kayit(duyuruK()) || { n: 0, t: 0 };
    if (d === 'acik') { const ab = await abonelik().catch(() => null); if (ab) kaydet(ab).catch(() => {}); return; }
    if (d === 'yok' || k.hayir || k.n >= 3 || Date.now() - k.t < 3 * 864e5 || location.hash === '#bildirim') return;
    let dene = 0; (function bekle() { if (!uid()) return; if (document.querySelector('.rz-kutlama,.n80-kutlama,#cozucu,.modal-acik,.av-secim') || (C.S.rol === 'ogrenci' && !window.KT_Avatar)) { if (dene++ < 60) setTimeout(bekle, 2000); return; } sakla(duyuruK(), { n: k.n + 1, t: Date.now() }); goster(); })();
  }
  function goster() {
    let p = document.getElementById('bldDuyuru'); if (p) return;
    p = document.createElement('div'); p.id = 'bldDuyuru'; p.className = 'bld-duyuru'; document.body.appendChild(p); duyuruCiz(true); const b = p.querySelector('button'); if (b) b.focus();
  }
  function duyuruCiz(ilk) {
    const p = document.getElementById('bldDuyuru'); if (!p) return; const sen = ogr() || C.S.rol === 'ogretmen', d = Y.durum, ok = d === 'acik';
    p.innerHTML = `<div class="bld-kutu" role="dialog" aria-modal="true" aria-labelledby="bldBas"><span class="bld-zil" aria-hidden="true">${ok ? ik.onay : ik.zil}</span><h2 id="bldBas">${ok ? 'Bildirimler açık' : 'Telefon bildirimleri geldi'}</h2>
      <p>${ok ? (sen ? 'Önemli bir gelişme olunca bu cihaza haber vereceğiz.' : 'Önemli bir gelişme olduğunda bu cihaza haber vereceğiz.') : d === 'anaekran' ? (sen ? 'Siteyi ana ekranına ekleyerek bildirim alabilirsin. Bir dakika sürüyor, adımları gösterelim.' : 'Siteyi ana ekranınıza ekleyerek bildirim alabilirsiniz. Bir dakika sürüyor, adımları gösterelim.') : ogr() ? 'Yeni karnen geldiğinde ya da çizelgeni doldurmayı unuttuğunda telefonuna haber verebiliriz.' : C.S.rol === 'veli' ? 'Yeni karne geldiğinde, onayınız beklendiğinde ve hafta sonunda telefonunuza haber verebiliriz.' : 'Yeni soru, kayıt isteği ve biten testler telefonuna gelsin.'}</p>
      ${Y.mesaj && !ok ? `<p class="small" role="status">${C.esc(Y.mesaj)}</p>` : ''}
      <div class="bld-dug">${ok ? '<button type="button" class="btn-teal" data-bld-git="kapat">Tamam</button>' : `${d === 'kapali' ? `<button type="button" class="btn-teal" data-bld-ac${Y.is ? ' disabled' : ''}>Bildirimleri aç</button><button type="button" data-bld-git="rehber">Nasıl açılır?</button>` : `<button type="button" class="btn-teal" data-bld-git="rehber">Adımları göster</button>`}<button type="button" class="baglanti" data-bld-git="kapat">Daha sonra</button><button type="button" class="baglanti" data-bld-git="hayir">Bir daha gösterme</button>`}</div></div>`;
  }
  const duyuruKapat = () => { const p = document.getElementById('bldDuyuru'); if (p) p.remove(); };

  function olaylar() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-bld-ac],[data-bld-kapat],[data-bld-dene],[data-bld-sekme],[data-bld-git]');
      if (!b) { if (e.target.id === 'bldDuyuru') duyuruKapat(); return; }
      const D = b.dataset;
      if ('bldAc' in D) ac(); else if ('bldKapat' in D) kapat(); else if ('bldDene' in D) dene();
      else if (D.bldSekme) { Y.sekme = D.bldSekme; C.ciz(); }
      else { if (D.bldGit === 'hayir') sakla(duyuruK(), { hayir: true, n: 9, t: Date.now() }); duyuruKapat(); if (D.bldGit === 'rehber') { location.hash = '#bildirim'; setTimeout(() => { const k = document.getElementById('bldKilavuz'); if (k) k.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 500); } }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') duyuruKapat(); });
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { const g = e.data && e.data.git; if (/^#[a-z]+$/.test(g || '')) location.hash = g; });
  }
  window.KT_Bildirim = { init(ctx) { C = ctx; olaylar(); }, sayfa, duyuru, cikis: () => kapat(true), sifirla() { duyuruKapat(); Y.durum = null; Y.duyuruBakildi = null; Y.mesaj = ''; } };
})();
