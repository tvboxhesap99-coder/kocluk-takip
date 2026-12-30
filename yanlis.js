// Koçluk Takip · Yanlış Defteri
// Kütüphane testlerinde ve kazanım çalışmalarında yanlış ya da boş kalan sorular buraya kendiliğinden düşer.
// Öğrenci nedenini seçer; soru 3 gün, 1 hafta ve 1 ay sonra yeniden sorulur. Üç tekrarın üçü de doğruysa "öğrenildi" olur.
// Kayıt: yanlisDefteri/{öğrenci} → kayit[anahtar] = { n: neden, a: aşama (0-3), s: sıradaki gün, h: [{g: gün, d: doğru mu}] }
(function () {
  let C = null;
  const ARALIK = [3, 7, 30];
  const NEDEN = {
    bilmiyordum: { ad: 'Bilmiyordum', cls: 't-bad', oneri: 'konu anlatımı ver', yorum: 'bilgi eksiği; önce konu anlatımı gerekiyor' },
    dikkat: { ad: 'Dikkatsizlik', cls: 't-mid', oneri: 'soruyu bitirince kontrol etme alışkanlığı üzerinde dur', yorum: 'dikkatsizlik; soru kökünü okuma ve kontrol alışkanlığı üzerinde durmak gerekiyor' },
    iki: { ad: 'İki şıkta kaldım', cls: 't-teal', oneri: 'ayırt etme çalışması ver', yorum: 'iki şık arasında kalmak; karıştırılan noktaları ayırt etme çalışması gerekiyor' },
    sure: { ad: 'Süre yetmedi', cls: 't-gray', oneri: 'süreli test ver', yorum: 'sürenin yetmemesi; süreli test çalışması gerekiyor' }
  };
  const Y = { coz: null };
  const gunOf = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date(ms));
  const belge = o => (C.S.dYan || []).find(x => x.id === o.id || x.ogrenci === o.id);

  // Defterdeki bütün sorular (kaynağı testlerin kendisi; kayıtta yalnızca neden ve tekrar durumu durur)
  function liste(o) {
    const m = new Map(), kayit = (belge(o) || {}).kayit || {};
    const ekle = (k, x) => {
      const e = m.get(k);
      if (!e) m.set(k, { k, ...x, ilk: x.t });
      else m.set(k, { ...(x.t > e.t ? { ...e, ...x } : e), ilk: Math.min(e.ilk, x.t) });
    };
    for (const t of C.S.dKut || []) {
      if (t.ogrenci !== o.id || !t.bitti || !t.anahtar) continue;
      (t.soruIds || []).forEach((id, i) => {
        const dg = t.anahtar[i], v = (t.cevap || {})[i] || '';
        if (!dg || v === dg) return;
        const q = window.KT_Kutuphane ? window.KT_Kutuphane.soru(id) : null;
        ekle('k_' + id, { tur: 'kut', test: t.id, soru: id, ders: q ? q.d : t.ders, konu: q ? q.k : t.baslik, dg, cev: v, t: +t.bitti });
      });
    }
    for (const et of C.etutleri(o)) for (const sev of ['kolay', 'orta', 'zor']) {
      const il = C.etIl(et, sev), an = il.bitti && C.etAnahtar(et, sev);
      if (!an) continue;
      C.etSorular(et, sev).forEach((q, i) => {
        const dg = an[i] && an[i].dogru, v = (il.cevap || {})[i] || '';
        if (!dg || v === dg) return;
        ekle(`e_${et.id}_${sev}_${i}`, { tur: 'etut', test: et.id, q, ders: et.ders, konu: et.konu, dg, cev: v, cozum: an[i].cozum || '', t: +il.bitti });
      });
    }
    return [...m.values()].map(x => {
      const r = kayit[x.k] || {}, a = Math.min(3, +r.a || 0);
      return { ...x, neden: NEDEN[r.n] ? r.n : null, asama: a, bitti: a >= 3, sonraki: r.s || C.gunEkle(gunOf(x.ilk), ARALIK[0]), gecmis: r.h || [] };
    }).sort((a, b) => a.sonraki < b.sonraki ? -1 : a.sonraki > b.sonraki ? 1 : a.t - b.t);
  }
  function sayilar(o) {
    const L = liste(o), bugun = C.czBugun(), acik = L.filter(x => !x.bitti), hb = C.haftaBas(bugun);
    const cozdu = L.filter(x => x.gecmis.some(h => h.g >= hb && h.g <= bugun)).length, bekleyen = acik.filter(x => x.sonraki <= bugun);
    return { L, acik, bekleyen, ogrenildi: L.length - acik.length, nedensiz: acik.filter(x => !x.neden), cozdu };
  }
  async function yaz(o, x, deg) {
    const eski = ((belge(o) || {}).kayit || {})[x.k] || {}, yeni = { ...eski, ...deg };
    let d = belge(o);
    if (!d) { d = { id: o.id, ogrenci: o.id, kayit: {} }; C.S.dYan = [...(C.S.dYan || []), d]; }
    d.kayit = { ...(d.kayit || {}), [x.k]: yeni };
    try {
      await C.fs().doc('yanlisDefteri/' + o.id).set({ ogrenci: o.id, kayit: { [x.k]: yeni }, guncelleme: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
      return true;
    } catch (err) {
      d.kayit = { ...d.kayit, [x.k]: eski };
      alert('Kaydedilemedi: ' + C.hataMetni(err));
      return false;
    }
  }

  // ---------- Sayfalar ----------
  const nedenEt = x => x.neden ? `<span class="tag ${NEDEN[x.neden].cls}">${NEDEN[x.neden].ad}</span>` : '<span class="tag t-gray">Neden seçilmedi</span>';
  const kaynakAd = x => x.tur === 'kut' ? 'Kütüphane testi' : 'Kazanım çalışması';
  const satir = (x, ac) => `<li class="yd-li"><div class="yd-r"><b>${C.esc(x.konu)}</b>${nedenEt(x)}</div><div class="small">${C.esc(C.dersAdi(x.ders))} · ${kaynakAd(x)}${x.cev ? '' : ' · boş bırakıldı'}</div>
    <div class="yd-r"><span class="yd-adim" aria-label="3 tekrardan ${x.asama} tanesi tamam">${[0, 1, 2].map(i => `<i class="${i < x.asama ? 'd' : ''}"></i>`).join('')} ${x.asama}/3 tekrar</span><span class="small">${x.bitti ? 'Öğrenildi' : x.sonraki <= C.czBugun() ? '<b>Bugün</b>' : C.trTarih(x.sonraki).slice(0, 5)}</span></div>
    ${ac ? `<button type="button" class="baglanti" data-yd-bak="${C.esc(x.k)}" style="justify-self:start">Soruyu gör</button>` : ''}</li>`;

  function ogrSayfa(o) {
    const s = sayilar(o), n = s.bekleyen.length;
    if (!s.L.length) return '<section class="card"><h2 style="margin-top:0">Yanlış Defterim</h2><p>Defterin şimdilik boş. Kütüphane testlerinde ve kazanım çalışmalarında yanlış yaptığın ya da boş bıraktığın sorular buraya kendiliğinden gelir.</p><a class="btn-teal bk-dug" href="#kutuphane">Kütüphaneye git</a></section>';
    return `<section class="card"><h2 style="margin-top:0">Yanlış Defterim</h2><div class="yd-uc"><div><b class="${n ? 'kt' : ''}">${n}</b><span>bugün tekrar</span></div><div><b>${s.acik.length}</b><span>defterde</span></div><div><b class="iy">${s.ogrenildi}</b><span>öğrenildi</span></div></div>
      ${n ? `<button type="button" class="btn-teal yd-tam" data-yd-tekrar>${n > 1 ? `Bugünün ${n} sorusunu çöz` : 'Bugünün sorusunu çöz'}</button>` : `<p class="small" style="margin:12px 0 0">Bugün tekrar edeceğin soru yok.${s.acik.length ? ` Sıradaki tekrar: <b>${C.trTarih(s.acik[0].sonraki).slice(0, 5)}</b>.` : ''}</p>`}
      ${s.nedensiz.length ? `<button type="button" class="yd-tam" data-yd-neden>${s.nedensiz.length} sorunun nedenini seç</button>` : ''}</section>
      ${s.acik.length ? `<section class="card" style="margin-top:16px"><h2>Sıradaki sorular</h2><ul class="plain yd-liste">${s.acik.slice(0, 30).map(x => satir(x)).join('')}</ul>${s.acik.length > 30 ? `<p class="small">İlk 30 soru gösteriliyor.</p>` : ''}</section>` : ''}
      <p class="small" style="margin:12px 4px 0">Soru 3 gün, 1 hafta ve 1 ay sonra yeniden gelir. Üçünü de doğru yaparsan "öğrenildi" olur; yanlış yaparsan baştan başlar.</p>`;
  }
  function ozetSayfa(o, veli) {
    const s = sayilar(o), bas = veli ? 'Yanlış Özeti' : 'Yanlış Defteri';
    if (!s.L.length) return `<section class="card"><h2 style="margin-top:0">${bas}</h2><p>Henüz kayıt yok. Kütüphane testlerinde ve kazanım çalışmalarında yanlış ya da boş kalan sorular buraya kendiliğinden gelir.</p></section>`;
    const say = {}; for (const x of s.acik) if (x.neden) say[x.neden] = (say[x.neden] || 0) + 1;
    const enCok = Math.max(1, ...Object.values(say)), sirali = Object.keys(NEDEN).sort((a, b) => (say[b] || 0) - (say[a] || 0)), top = Object.values(say).reduce((t, x) => t + x, 0);
    const birinci = top >= 5 && (say[sirali[0]] || 0) > (say[sirali[1]] || 0) ? NEDEN[sirali[0]].yorum : '';
    const K = new Map(); for (const x of s.acik) { const k = x.ders + '|' + x.konu, e = K.get(k) || { ders: x.ders, konu: x.konu, n: 0, ned: {} }; e.n++; if (x.neden) e.ned[x.neden] = (e.ned[x.neden] || 0) + 1; K.set(k, e); }
    const konular = [...K.values()].sort((a, b) => b.n - a.n).slice(0, 5);
    return `<div class="grid2"><section class="card"><h2>Neden yanlış yapıyor?</h2>${top ? sirali.map(k => `<div class="yd-br"><span>${NEDEN[k].ad}</span><span class="y"><i style="width:${Math.round((say[k] || 0) / enCok * 100)}%"></i></span><b>${say[k] || 0}</b></div>`).join('') : '<p class="small">Öğrenci henüz neden seçmedi.</p>'}
        <p class="small" style="margin:10px 0 0">Defterde ${s.acik.length} soru var${s.ogrenildi ? `, ${s.ogrenildi} soru öğrenildi` : ''}.${s.nedensiz.length && top ? ` ${s.nedensiz.length} sorunun nedeni henüz seçilmedi.` : ''}${birinci ? ` En sık neden ${birinci}.` : ''}</p></section>
      <section class="card"><h2>Tekrarlarını yapıyor mu?</h2><div class="yd-uc"><div><b class="iy">${s.cozdu}</b><span>bu hafta çözdü</span></div><div><b class="${s.bekleyen.length ? 'kt' : ''}">${s.bekleyen.length}</b><span>bekliyor</span></div><div><b>${s.ogrenildi}</b><span>öğrenildi</span></div></div><p class="small" style="margin:10px 0 0">Her soru 3 gün, 1 hafta ve 1 ay sonra yeniden sorulur. Üçü de doğruysa öğrenildi sayılır.</p></section></div>
      ${konular.length ? `<section class="card" style="margin-top:16px"><h2>En çok yanlış yapılan konular</h2><ul class="plain yd-liste">${konular.map(k => { const [n, a] = Object.entries(k.ned).sort((x, y) => y[1] - x[1])[0] || []; return `<li class="yd-li"><div class="yd-r"><b>${C.esc(k.konu)}</b><span class="tag ${k.n > 3 ? 't-bad' : 't-mid'}">${k.n} soru</span></div><div class="small">${C.esc(C.dersAdi(k.ders))}${n ? ` · ${NEDEN[n].ad}: ${a} soru${veli ? '' : ' · ' + NEDEN[n].oneri}` : ''}</div></li>`; }).join('')}</ul></section>` : ''}
      ${veli ? '' : `<details class="card katla-kart" style="margin-top:16px"><summary>Defterdeki sorular <span class="small">(${s.acik.length})</span></summary><ul class="plain yd-liste">${s.acik.slice(0, 60).map(x => satir(x, true)).join('')}</ul></details>`}`;
  }
  function sayfa(o) {
    if (window.KT_Kutuphane) window.KT_Kutuphane.yukle();
    return C.S.rol === 'ogrenci' ? ogrSayfa(o) : ozetSayfa(o, C.S.rol === 'veli');
  }
  // Öğrencinin "Bugün" ekranındaki hatırlatma
  function bugunKart(o) {
    const n = sayilar(o).bekleyen.length;
    return n ? `<section class="card bk-kart"><div class="bk-ust"><div><span class="bk-etiket">Yanlış defteri</span><h2>Bugün ${n} soru tekrar edilecek</h2></div></div><div class="row" style="margin-top:8px"><button type="button" class="btn-teal bk-dug" data-yd-tekrar>Şimdi çöz</button><a class="baglanti" href="#yanlis">Defteri aç</a></div></section>` : '';
  }

  // ---------- Soru penceresi ----------
  function ac(mod, L) {
    if (!L.length) return;
    Y.coz = { mod, L, i: 0, sec: null, acik: mod !== 'tekrar', dogru: 0, bitti: false };
    let d = document.getElementById('cozucu');
    if (!d) { d = document.createElement('div'); d.id = 'cozucu'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Yanlış defteri'); document.body.appendChild(d); }
    d.dataset.yd = '1'; document.body.classList.add('coz-acik'); ciz();
  }
  function kapat(sessiz) {
    if (!Y.coz) return;
    Y.coz = null; const d = document.getElementById('cozucu'); if (d && d.dataset.yd) d.remove();
    document.body.classList.remove('coz-acik'); if (!sessiz) C.ciz();
  }
  function ciz() {
    const c = Y.coz, d = document.getElementById('cozucu'); if (!c || !d) return;
    const bas = c.mod === 'neden' ? 'Yanlışların' : c.mod === 'tekrar' ? 'Tekrar' : 'Soru';
    if (c.bitti) {
      const n = c.L.length;
      d.innerHTML = `<div class="cz-ust"><div><span class="small">Yanlış Defteri</span><b>${bas} bitti</b></div><button type="button" class="cz-kapat" data-yd-kapat aria-label="Kapat">✕</button></div>
        <div class="cz-sonuc">${c.mod === 'tekrar' ? `<div class="cz-skor"><div><b>${c.dogru}</b><span>Doğru</span></div><div><b>${n - c.dogru}</b><span>Tekrar edilecek</span></div></div><p>${c.dogru === n ? 'Hepsi doğru. Bu sorular bir sonraki tekrara geçti.' : 'Yanlış yaptığın sorular 3 gün sonra yeniden gelecek.'}</p>` : '<p>Tamam, nedenler kaydedildi. Bu sorular tekrar günü gelince defterinde görünecek.</p>'}
        <button type="button" class="btn-teal" data-yd-kapat>Deftere dön</button></div>`;
      return;
    }
    const x = c.L[c.i], KT = window.KT_Kutuphane, q = x.tur === 'kut' ? (KT ? KT.soru(x.soru) : null) : x.q;
    if (!q) {
      const hazir = !KT || KT.hazir();
      d.innerHTML = `<div class="cz-ust"><div><b>${bas}</b></div><button type="button" class="cz-kapat" data-yd-kapat aria-label="Kapat">✕</button></div><div class="cz-sonuc"><p>${hazir ? 'Bu soru kütüphaneden kaldırılmış.' : 'Soru yükleniyor…'}</p>${hazir ? '<button type="button" class="btn-teal" data-yd-sonraki>Devam et</button>' : ''}</div>`;
      if (KT && !KT.hazir()) { KT.yukle(); clearTimeout(Y.zam); Y.zam = setTimeout(ciz, 500); }
      return;
    }
    const govde = x.tur === 'kut' ? KT.govde(q) : `${q.gorsel ? `<img src="${C.esc(q.gorsel)}" alt="Soru görseli" draggable="false">` : ''}<div class="cz-metin">${C.etMetin(q.metin || '')}</div>`;
    const sec = c.mod === 'tekrar' ? c.sec : x.cev, son = c.i === c.L.length - 1;
    const siklar = x.tur === 'kut' ? KT.siklar(q, sec, c.acik, x.dg) : `<div class="cz-siklar">${['A', 'B', 'C', 'D'].map((h, j) => `<button type="button" class="cz-sik ${sec === h ? 'secili' : ''} ${c.acik ? (h === x.dg ? 'dogru' : sec === h ? 'yanlis' : '') : ''}" data-kt-sik="${h}"${c.acik ? ' disabled' : ''}><b>${h}</b><span>${C.etMetin((q.siklar || [])[j] || '')}</span></button>`).join('')}</div>`;
    d.innerHTML = `<div class="cz-ust"><div><span class="small">${C.esc(C.dersAdi(x.ders))} · ${C.esc(x.konu)}</span><b>${bas}${c.L.length > 1 ? ` · ${c.i + 1} / ${c.L.length}` : ''}</b></div><button type="button" class="cz-kapat" data-yd-kapat aria-label="Kapat">✕</button></div>
      <div class="cz-govde"><div class="cz-soru" style="min-height:0">${govde}</div>${siklar}
      ${c.acik ? `<div class="cz-cozum ${c.mod === 'tekrar' && sec === x.dg ? 'iyi' : 'kotu'}"><b>${!sec ? 'Boş bırakıldı.' : sec === x.dg ? 'Doğru!' : 'Yanlış.'}</b> Doğru cevap: <b>${x.dg}</b>${x.cozum ? `<p>${C.etMetin(x.cozum)}</p>` : ''}</div>` : ''}
      ${c.mod === 'neden' ? `<section class="card"><h2 style="margin-top:0">Bu soruda ne oldu?</h2><div class="yd-neden" role="group" aria-label="Yanlışın nedeni">${Object.entries(NEDEN).map(([k, n]) => `<button type="button" data-yd-sec="${k}" aria-pressed="${x.neden === k}">${n.ad}</button>`).join('')}</div></section>` : ''}</div>
      <div class="cz-alt"><span class="small">${c.mod === 'tekrar' && c.acik ? c.mesaj || '' : ''}</span>${c.mod === 'bak' ? '<button type="button" data-yd-kapat>Kapat</button>' : !c.acik ? `<button type="button" class="btn-teal" data-yd-kontrol${c.sec ? '' : ' disabled'}>Kontrol et</button>` : `<button type="button" class="btn-teal" data-yd-sonraki>${son ? 'Bitir' : c.mod === 'neden' ? 'Sonraki yanlış →' : 'Sonraki soru →'}</button>`}</div>`;
  }
  async function kontrol() {
    const c = Y.coz, x = c.L[c.i], o = C.ogrenci(); if (c.acik || c.is || !c.sec) return;
    c.is = true;
    const ok = c.sec === x.dg, bugun = C.czBugun(), a = ok ? x.asama + 1 : 0;
    const kayitli = await yaz(o, x, { a, s: C.gunEkle(bugun, ARALIK[Math.min(a, 2)]), h: [...x.gecmis, { g: bugun, d: ok }].slice(-12) });
    c.is = false; if (!kayitli || Y.coz !== c) return;
    if (ok) c.dogru++; c.acik = true;
    c.mesaj = a >= 3 ? 'Bu soruyu öğrendin.' : ok ? `Yeniden ${ARALIK[a]} gün sonra.` : 'Yeniden 3 gün sonra.'; ciz();
  }
  function olaylar() {
    document.addEventListener('click', async e => {
      const b = e.target.closest('[data-yd-tekrar],[data-yd-neden],[data-yd-bak],[data-yd-kapat],[data-yd-sonraki],[data-yd-kontrol],[data-yd-sec],[data-kt-sik]'); if (!b) return;
      const o = C.ogrenci(), c = Y.coz, D = b.dataset; if (!o) return;
      if ('ydTekrar' in D && C.S.rol === 'ogrenci') { ac('tekrar', sayilar(o).bekleyen.slice(0, 20)); return; }
      if ('ydNeden' in D && C.S.rol === 'ogrenci') { const t = D.ydNeden; C.testKapat(); ac('neden', sayilar(o).nedensiz.filter(x => !t || x.test === t)); return; }
      if (D.ydBak && C.S.rol === 'ogretmen') { ac('bak', liste(o).filter(x => x.k === D.ydBak)); return; }
      if (!c) return;
      if ('ydKapat' in D) { kapat(); return; }
      if ('ydSonraki' in D) { if (c.i < c.L.length - 1) { c.i++; c.sec = null; c.acik = c.mod !== 'tekrar'; } else c.bitti = true; ciz(); const d = document.getElementById('cozucu'); if (d) d.scrollTop = 0; return; }
      if ('ydKontrol' in D) { kontrol(); return; }
      if (D.ydSec && !c.is) { const x = c.L[c.i], eski = x.neden; x.neden = D.ydSec; ciz(); c.is = true; if (!await yaz(o, x, { n: D.ydSec, a: x.asama, s: x.sonraki })) { x.neden = eski; ciz(); } c.is = false; return; }
      if (D.ktSik && !c.acik && !c.is) { c.sec = c.sec === D.ktSik ? null : D.ktSik; ciz(); }
    });
    document.addEventListener('keydown', e => { if (Y.coz && e.key === 'Escape') { e.preventDefault(); kapat(); } });
  }
  window.KT_Yanlis = { init(ctx) { C = ctx; olaylar(); }, sayfa, bugunKart, sifirla() { kapat(true); }, ogrenilen: o => C && C.S.yuklendi ? liste(o).filter(x => x.bitti).map(x => (x.gecmis[x.gecmis.length - 1] || {}).g || x.sonraki).sort() : [], bekleyen: o => sayilar(o).bekleyen.length, nedensiz: (o, t) => sayilar(o).nedensiz.filter(x => !t || x.test === t).length };
})();
