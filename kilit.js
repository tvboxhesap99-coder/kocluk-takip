// Koçluk Takip · kilitli içerik. Öğrenci panelindeki test, etkinlik, PDF ve sunular depoda şifreli (.enc) durur.
// Anahtar yalnızca onaylı hesapların okuyabildiği kutuphaneSoru/icerik kaydındadır; girişte alınır, çıkışta silinir.
// Dosyaları açmak ya da düzenlemek için: araclar/kilit.py
(function () {
  const AD = 'kt_icerik';
  const oku = () => { try { return localStorage.getItem(AD) || ''; } catch (e) { return ''; } };
  const yaz = v => { try { v ? localStorage.setItem(AD, v) : localStorage.removeItem(AD); } catch (e) {} };
  let bekleyen = null, sira = 0;

  // Girişten sonra anahtarı veritabanından alır. Yeni açılan hesapta kayıt birkaç saniye gecikebilir; üç kez denenir.
  function al(fs) {
    const ben = ++sira;
    const dene = n => fs.doc('kutuphaneSoru/icerik').get().then(d => {
      if (ben !== sira) return '';
      const k = d.exists ? String((d.data() || {}).anahtar || '') : '';
      if (k) yaz(k);
      return k;
    }).catch(err => {
      if (ben !== sira) return '';
      if (n < 3) return new Promise(r => setTimeout(r, 2000 * n)).then(() => ben === sira ? dene(n + 1) : '');
      if (err && err.code === 'permission-denied') yaz('');
      return '';
    });
    bekleyen = dene(1);
    return bekleyen;
  }
  function sil() { sira++; bekleyen = null; yaz(''); }

  async function coz(yol) {
    let k = oku();
    if (!k && bekleyen) k = await bekleyen;
    if (!k) throw Object.assign(new Error('giris'), { kod: 'giris' });
    const y = await fetch(yol + '.enc', { cache: 'no-cache' });
    if (!y.ok) throw Object.assign(new Error('dosya'), { kod: 'dosya' });
    const v = new Uint8Array(await y.arrayBuffer());
    const ham = Uint8Array.from(atob(k), c => c.charCodeAt(0));
    const anahtar = await crypto.subtle.importKey('raw', ham, 'AES-GCM', false, ['decrypt']);
    try { return await crypto.subtle.decrypt({ name: 'AES-GCM', iv: v.subarray(0, 12) }, anahtar, v.subarray(12)); }
    catch (e) { yaz(''); throw Object.assign(new Error('giris'), { kod: 'giris' }); }
  }

  async function pdf(yol, ad) {
    const u = URL.createObjectURL(new Blob([await coz(yol)], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = u; a.download = ad || yol.split('/').pop();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }

  function uyari(kod) {
    const g = kod === 'giris';
    document.body.innerHTML = '<main style="min-height:100vh;display:grid;place-items:center;padding:20px;box-sizing:border-box;font-family:Segoe UI,system-ui,Arial,sans-serif;background:#f4f7fb;color:#0f172a">' +
      '<div style="max-width:440px;background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:26px;text-align:center">' +
      '<h1 style="font-size:1.25rem;margin:0 0 8px">' + (g ? 'Bu içerik öğrenci panelinde' : 'İçerik açılamadı') + '</h1>' +
      '<p style="margin:0 0 18px;line-height:1.55">' + (g ? 'Açmak için hesabınızla giriş yapın, sonra bu sayfayı yenileyin.' : 'Bağlantınızı kontrol edip sayfayı yenileyin.') + '</p>' +
      (g ? '<a href="/index.html#giris" target="_top" style="display:inline-block;background:#0f766e;color:#fff;text-decoration:none;font-weight:700;border-radius:10px;padding:12px 20px">Giriş Yap</a>'
         : '<button type="button" onclick="location.reload()" style="background:#0f766e;color:#fff;border:0;font:inherit;font-weight:700;border-radius:10px;padding:12px 20px;cursor:pointer">Yenile</button>') +
      '</div></main>';
  }

  async function sayfa() {
    try {
      const h = new TextDecoder().decode(await coz(location.pathname));
      // Açılan sayfadaki PDF bağlantıları da şifreli dosyaya gider; onları bu betik karşılar.
      const ek = '<script src="/kilit.js?v=1" data-pdf><\/script>', i = h.lastIndexOf('</body>');
      document.open(); document.write(i < 0 ? h + ek : h.slice(0, i) + ek + h.slice(i)); document.close();
    } catch (e) { uyari(e.kod || 'dosya'); }
  }

  window.KT_Kilit = { al, sil, pdf, acik: () => !!oku() };
  const s = document.currentScript;
  if (s && s.hasAttribute('data-pdf')) document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href$=".pdf"]');
    if (!a || a.origin !== location.origin) return;
    e.preventDefault();
    pdf(a.pathname).catch(x => alert(x.kod === 'giris' ? 'Dosya için yeniden giriş yapın.' : 'Dosya indirilemedi. Bağlantınızı kontrol edip yeniden deneyin.'));
  });
  if (s && s.hasAttribute('data-kilit')) document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', sayfa) : sayfa();
})();
