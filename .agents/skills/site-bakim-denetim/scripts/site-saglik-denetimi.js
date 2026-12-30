// Koçluk Takip — Salt-Okunur Site Sağlık, Bütünlük ve Regresyon Kalkanı Denetim Motoru
// Proje klasöründe hiçbir dosya oluşturmaz, değiştirmez veya silmez.
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = 'c:\\Users\\DELL\\Downloads\\kitap\\kocluk-takip';
const OZ_TEST = process.argv.includes('--oz-test');

if (!fs.existsSync(ROOT)) {
  console.error('Proje klasörü bulunamadı: ' + ROOT);
  process.exit(1);
}

const kritik = [];
const orta = [];
const bilgi = [];

const HARIC_KLASOR = new Set(['.git', '.agents', 'node_modules']);
const tumDosyalar = [];

function tara(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) {
      if (HARIC_KLASOR.has(ent.name)) continue;
      tara(path.join(dir, ent.name));
    } else if (ent.isFile()) {
      const tam = path.join(dir, ent.name);
      const st = fs.statSync(tam);
      const rel = path.relative(ROOT, tam).replace(/\\/g, '/');
      tumDosyalar.push({ tam, rel, ad: ent.name, ext: path.extname(ent.name).toLowerCase(), boyut: st.size });
    }
  }
}
tara(ROOT);

// 1. BOYUT VE BÜYÜK GÖRSEL ANALİZİ
const toplamByte = tumDosyalar.reduce((s, f) => s + f.boyut, 0);
const toplamMB = (toplamByte / (1024 * 1024)).toFixed(2);
const istisnaGorsel = /^(paylasim\.jpg|uygulama-.*\.png|bildirim-96\.png|favicon.*\.png)$/i;

for (const f of tumDosyalar) {
  if ((f.ext === '.jpg' || f.ext === '.jpeg' || f.ext === '.png') && f.boyut > 250 * 1024 && !istisnaGorsel.test(f.ad)) {
    orta.push(`Büyük sıkıştırılmamış görsel (${(f.boyut / 1024).toFixed(1)} KB): ${f.rel}`);
  }
}

// 2. JAVASCRIPT SÖZDİZİMİ (vm.Script + ES Modülleri için node --check)
const jsDosyalar = tumDosyalar.filter(f => f.ext === '.js');
for (const js of jsDosyalar) {
  try {
    const kod = fs.readFileSync(js.tam, 'utf8');
    if (/(?:^|\n)\s*(?:export|import)\s+/.test(kod)) {
      execFileSync(process.execPath, ['--check', js.tam], { stdio: 'pipe' });
    } else {
      new vm.Script(kod, { filename: js.rel });
    }
  } catch (err) {
    const msg = (err.stderr ? err.stderr.toString('utf8').trim() : err.message) || String(err);
    kritik.push(`JS sözdizimi hatası (${js.rel}): ${msg.split(/\r?\n/)[0]}`);
  }
}

// 3. HTML TARAMASI + 5. KALICI REGRESYON KURALLARI (Tek geçiş)
const htmlDosyalar = tumDosyalar.filter(f => f.ext === '.html');
const MOJIBAKE_RE = /\u00C3\u00A7|\u00C3\u00B6|\u00C3\u00BC|\u00C4\u00B1|\u00C4\u009F|\u00C5\u009F|\u00C3\u0087|\u00C3\u0096|\u00C3\u009C|\u00C4\u00B0|\u00C4\u009E|\u00C5\u009E|\u00E2\u20AC\u2122|\u00E2\u20AC\u0153|\u00C3\u201A/;
const KURAL01_RE = /new\s+Date\(\s*\)\.toISOString\(\)\.(?:slice\(\s*0\s*,\s*10\s*\)|split\(\s*['"]T['"]\s*\))/;
const KURAL02_RE = /zirveLogo\s*\([^)]*\bsabit\s*:/;
const KURAL03_RE = /(?:localStorage|sessionStorage)\.(?:getItem|setItem|removeItem)\s*\(/;
const KURAL05_RE = /(?<!window\.)\b(KT_(?:Yanlis|Kutuphane|Koc|Sunular|Etki|Hata|Bildirim))\.[a-zA-Z_]/;
const KURAL06A_RE = /<text\b[^>]*\bfill\s*=\s*["']#(?:1e3a8a|0f172a|111827|1b2430|000000|000)["']/i;
const KURAL06B_RE = /\.(?:sd-sayac|zy-sayi>div)\s*\{[^}]*background\s*:\s*#f[0-9a-f]{5}\b/i;
const KURAL07_RE = /\bOGRETMEN_ONAY_KODU\s*=\s*["']\d+["']/;

let htmlScriptSayisi = 0;
let jsonLdSayisi = 0;
let eksikClsSayisi = 0;
let kirikLinkSayisi = 0;
let mojibakeSayisi = 0;
let regresyonIhlal = 0;
const surumHaritasi = new Map();

function regresyonKontrol(rel, icerik) {
  // KURAL-01: UTC bugünün tarihi yasağı
  if (icerik.includes('toISOString') && KURAL01_RE.test(icerik)) {
    regresyonIhlal++;
    orta.push(`[KURAL-01 UTC Tarih] Europe/Istanbul yerine UTC bugun tarihi kullanimi: ${rel}`);
  }
  // KURAL-02: Geçersiz zirveLogo({ sabit: true })
  if (icerik.includes('zirveLogo') && KURAL02_RE.test(icerik)) {
    regresyonIhlal++;
    orta.push(`[KURAL-02 zirveLogo] Gecersiz 'sabit' parametresi (hareket: false kullanin): ${rel}`);
  }
  // KURAL-03: try/catch dışında localStorage/sessionStorage erişimi (test mock dosyaları hariç)
  if (!rel.startsWith('testler/') && (icerik.includes('localStorage') || icerik.includes('sessionStorage'))) {
    const satirlar = icerik.split(/\r?\n/);
    for (let i = 0; i < satirlar.length; i++) {
      const m = KURAL03_RE.exec(satirlar[i]);
      if (m) {
        const onceki = satirlar.slice(Math.max(0, i - 14), i).join('\n') + '\n' + satirlar[i].slice(0, m.index);
        const sonTry = onceki.lastIndexOf('try');
        const sonCatch = onceki.lastIndexOf('catch');
        const acikTryIcinde = sonTry !== -1 && (sonCatch === -1 || sonTry > sonCatch);
        if (!acikTryIcinde) {
          regresyonIhlal++;
          orta.push(`[KURAL-03 Depolama] try/catch disinda localStorage/sessionStorage erisimi (${rel}:${i + 1})`);
        }
      }
    }
  }
  // KURAL-05: Korumasız global KT_* modül çağrısı
  if (icerik.includes('KT_')) {
    const satirlar = icerik.split(/\r?\n/);
    for (let i = 0; i < satirlar.length; i++) {
      const m = KURAL05_RE.exec(satirlar[i]);
      if (m) {
        const modAd = m[1];
        if (!satirlar[i].includes('window.' + modAd) && !new RegExp('typeof\\s+' + modAd).test(satirlar[i]) && !/^\s*\/\//.test(satirlar[i])) {
          regresyonIhlal++;
          orta.push(`[KURAL-05 Modul Koruma] window.${modAd} kontrolu olmadan cagri (${rel}:${i + 1})`);
        }
      }
    }
  }
  // KURAL-06a: Koyu temada kaybolan sabit koyu SVG <text> rengi
  if (icerik.includes('<text') && KURAL06A_RE.test(icerik)) {
    regresyonIhlal++;
    orta.push(`[KURAL-06 Kontrast] SVG <text> icinde koyu temada okunmayan sabit koyu renk: ${rel}`);
  }
  // KURAL-07: İstemci kaynağında düz metin öğretmen onay kodu yasağı
  if (icerik.includes('OGRETMEN_ONAY_KODU') && KURAL07_RE.test(icerik)) {
    regresyonIhlal++;
    orta.push(`[KURAL-07 Guvenlik] Kaynak kodda duz metin OGRETMEN_ONAY_KODU tanimi: ${rel}`);
  }
}

for (const js of jsDosyalar) {
  regresyonKontrol(js.rel, fs.readFileSync(js.tam, 'utf8'));
}

const SCRIPT_RE = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
const LINK_RE = /(?:href|src)\s*=\s*["']([^"']+)["']/gi;
const IMG_RE = /<img\b[^>]*>/gi;
const VARLIK_RE = /(?:src|href)\s*=\s*["']((?:ayar\.js|zirve-logo\.js|stil\.css|kutuphane\.js|yanlis\.js|koc\.js|sunular\.js|etki\.js|hata\.js|bildirim\.js)(?:\?v=([^"']+))?)["']/gi;

for (const html of htmlDosyalar) {
  const icerik = fs.readFileSync(html.tam, 'utf8');
  const klasor = path.dirname(html.tam);

  // 3a. UTF-8 Mojibake
  if (MOJIBAKE_RE.test(icerik)) {
    mojibakeSayisi++;
    kritik.push(`UTF-8 kodlama bozulması (mojibake) tespit edildi: ${html.rel}`);
  }

  // 3b. Satır içi <script> ve JSON-LD
  SCRIPT_RE.lastIndex = 0;
  let m;
  let blokNo = 0;
  while ((m = SCRIPT_RE.exec(icerik)) !== null) {
    const attrs = m[1] || '';
    const body = (m[2] || '').trim();
    if (!body) continue;

    if (/application\/ld\+json/i.test(attrs)) {
      jsonLdSayisi++;
      try {
        JSON.parse(body);
      } catch (err) {
        kritik.push(`Geçersiz JSON-LD bloğu (${html.rel}): ${err.message}`);
      }
      continue;
    }
    if (/type\s*=\s*["']?(?:importmap|application\/json)["']?/i.test(attrs)) {
      try {
        JSON.parse(body);
      } catch (err) {
        kritik.push(`Geçersiz JSON/importmap bloğu (${html.rel}): ${err.message}`);
      }
      continue;
    }
    if (/\bsrc\s*=/i.test(attrs)) continue;
    if (/type\s*=\s*["']text\/(?!javascript)/i.test(attrs)) continue;

    blokNo++;
    htmlScriptSayisi++;
    try {
      new vm.Script(body, { filename: `${html.rel}#script-${blokNo}` });
    } catch (err) {
      kritik.push(`Satır içi JS hatası (${html.rel}, blok #${blokNo}): ${err.message}`);
    }
  }

  // 3c & 3d. Kırık yerel bağlantılar ve <img> CLS kontrolü (<script> blokları çıkarılarak)
  const temizHtml = icerik.replace(/<script[\s\S]*?<\/script>/gi, '');
  LINK_RE.lastIndex = 0;
  while ((m = LINK_RE.exec(temizHtml)) !== null) {
    const url = m[1].trim();
    if (/^(https?:|mailto:|tel:|data:|javascript:|#|\$\{|\{\{)/i.test(url)) continue;
    const temizUrl = url.split(/[?#]/)[0];
    if (!temizUrl) continue;
    const hedef = temizUrl.startsWith('/')
      ? path.join(ROOT, temizUrl.slice(1))
      : path.join(klasor, temizUrl);
    if (!fs.existsSync(hedef)) {
      kirikLinkSayisi++;
      kritik.push(`Kırık yerel bağlantı (${html.rel}): ${url}`);
    }
  }

  IMG_RE.lastIndex = 0;
  while ((m = IMG_RE.exec(temizHtml)) !== null) {
    const tag = m[0];
    if (!(/\bwidth\s*=/i.test(tag) && /\bheight\s*=/i.test(tag))) {
      eksikClsSayisi++;
      const sm = /src\s*=\s*["']([^"']+)["']/i.exec(tag);
      orta.push(`CLS riski - width/height eksik (${html.rel}): ${sm ? sm[1] : '(src yok)'}`);
    }
  }

  // KURAL-04 veri toplama: Yerel script/css ?v= sürüm parametreleri (gerçek hedef dosya yoluna göre)
  VARLIK_RE.lastIndex = 0;
  while ((m = VARLIK_RE.exec(temizHtml)) !== null) {
    const goreliYol = m[1].split('?')[0];
    const hedefTam = goreliYol.startsWith('/') ? path.join(ROOT, goreliYol.slice(1)) : path.join(klasor, goreliYol);
    const dosyaAd = path.relative(ROOT, hedefTam).replace(/\\/g, '/').toLowerCase();
    const ver = m[2] || '(surumsuz)';
    if (!surumHaritasi.has(dosyaAd)) surumHaritasi.set(dosyaAd, new Map());
    const vmMap = surumHaritasi.get(dosyaAd);
    if (!vmMap.has(ver)) vmMap.set(ver, new Set());
    vmMap.get(ver).add(html.rel);
  }

  // Regresyon kuralları
  regresyonKontrol(html.rel, icerik);
}

// KURAL-04 değerlendirme
for (const [dosyaAd, vmMap] of surumHaritasi.entries()) {
  if (vmMap.size > 1) {
    regresyonIhlal++;
    const detay = [...vmMap.entries()].map(([v, set]) => `${v} (${[...set].join(', ')})`).join(' vs ');
    orta.push(`[KURAL-04 Surum] ${dosyaAd} farkli ?v= surumleriyle yukleniyor: ${detay}`);
  }
}

// KURAL-06b: stil.css sabit açık arka plan
const stilYol = path.join(ROOT, 'stil.css');
if (fs.existsSync(stilYol)) {
  const stilIcerik = fs.readFileSync(stilYol, 'utf8');
  if (KURAL06B_RE.test(stilIcerik)) {
    regresyonIhlal++;
    orta.push('[KURAL-06 Kontrast] stil.css icinde .sd-sayac/.zy-sayi>div sabit acik arka plan (light-dark kullanin)');
  }
}

// 4. SITEMAP.XML VE REHBERLİK TUTARLILIĞI
const sitemapYol = path.join(ROOT, 'sitemap.xml');
let sitemapUrlSayisi = 0;
if (fs.existsSync(sitemapYol)) {
  const sm = fs.readFileSync(sitemapYol, 'utf8');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x => x[1].trim());
  sitemapUrlSayisi = locs.length;
  for (const rh of htmlDosyalar.filter(f => /^rehber-.*\.html$/i.test(f.ad))) {
    const beklenen = 'https://kocluktakip.com.tr/' + rh.ad;
    if (!locs.includes(beklenen)) orta.push(`sitemap.xml içinde eksik rehber URL'si: ${rh.ad}`);
  }
} else {
  orta.push('sitemap.xml dosyası bulunamadı.');
}

const rehberlikYol = path.join(ROOT, 'rehberlik.html');
if (fs.existsSync(rehberlikYol)) {
  const rhIcerik = fs.readFileSync(rehberlikYol, 'utf8');
  const yeniKartSayisi = (rhIcerik.match(/class\s*=\s*["'][^"']*\bkart\b[^"']*\byeni\b[^"']*["']/g) || []).length;
  if (yeniKartSayisi !== 1) {
    orta.push(`rehberlik.html içinde .kart.yeni sayısı 1 olmalı (bulunan: ${yeniKartSayisi})`);
  }
}

// 6. GIT DURUMU (SALT-OKUNUR)
let gitDurum = 'Git bulunamadı';
try {
  const cikti = execFileSync('git', ['-C', ROOT, 'status', '--short'], { encoding: 'utf8' }).trim();
  if (!cikti) {
    gitDurum = 'Temiz (gönderilmemiş değişiklik yok)';
  } else {
    const adet = cikti.split(/\r?\n/).filter(Boolean).length;
    gitDurum = `${adet} işlenmemiş/izlenmeyen öğe var`;
    bilgi.push(`Git çalışma alanında ${adet} yerel değişiklik/izlenmeyen dosya var.`);
  }
} catch (_) {}

// 7. YAPILANDIRILMIŞ ÇIKTI
const simdi = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Istanbul' });
console.log('=== KOÇLUK TAKİP SİTE SAĞLIK DENETİMİ ===');
console.log(`Tarih              : ${simdi}`);
console.log(`Toplam Dosya       : ${tumDosyalar.length}`);
console.log(`Toplam Boyut       : ${toplamMB} MB`);
console.log(`Taranan HTML       : ${htmlDosyalar.length}`);
console.log(`Taranan JS Dosya   : ${jsDosyalar.length}`);
console.log(`Satır İçi JS Blok  : ${htmlScriptSayisi}`);
console.log(`JSON-LD Blok       : ${jsonLdSayisi}`);
console.log(`Sitemap URL        : ${sitemapUrlSayisi}`);
console.log(`Kırık Yerel Link   : ${kirikLinkSayisi}`);
console.log(`CLS Eksik <img>    : ${eksikClsSayisi}`);
console.log(`UTF-8 Mojibake     : ${mojibakeSayisi}`);
console.log(`Regresyon Kalkanı  : ${regresyonIhlal} ihlal (7 kalıcı kural)`);
console.log(`Git Durumu         : ${gitDurum}`);
console.log('');
console.log('--- EN BÜYÜK 10 DOSYA ---');
for (const f of [...tumDosyalar].sort((a, b) => b.boyut - a.boyut).slice(0, 10)) {
  console.log(`  ${(f.boyut / 1024).toFixed(1).padStart(8)} KB  ${f.rel}`);
}
console.log('');
console.log(`--- BULGU ÖZETİ: Kritik=${kritik.length} | Orta=${orta.length} | Bilgi=${bilgi.length} ---`);
if (kritik.length) { console.log('[KRİTİK]'); kritik.forEach(k => console.log('  - ' + k)); }
if (orta.length)   { console.log('[ORTA]');   orta.forEach(o => console.log('  - ' + o)); }
if (bilgi.length)  { console.log('[BİLGİ]');  bilgi.forEach(b => console.log('  - ' + b)); }
if (!kritik.length && !orta.length) console.log('Tüm otomatik teknik kontroller hatasız geçti.');

if (OZ_TEST) {
  console.log('');
  console.log('=== 6 KALICI KURAL NEGATİF (HATA YAKALAMA) ÖZ-TESTİ ===');
  const testler = [
    { ad: 'KURAL-01 UTC Tarih',    metin: 'const bugun = new Date().toISOString().slice(0,10);', re: KURAL01_RE },
    { ad: 'KURAL-02 zirveLogo',    metin: 'zirveLogo(el, { oran: 1, sabit: true });',            re: KURAL02_RE },
    { ad: 'KURAL-03 Depolama',     metin: 'const x = localStorage.getItem("test");',             re: KURAL03_RE },
    { ad: 'KURAL-05 Modül Koruma', metin: 'KT_Yanlis.nedensiz(o, id);',                          re: KURAL05_RE },
    { ad: 'KURAL-06a SVG Kontrast',metin: '<text x="10" y="10" fill="#1e3a8a">15</text>',        re: KURAL06A_RE },
    { ad: 'KURAL-06b CSS Kontrast',metin: '.sd-sayac{background:#f4f8fb;border:1px solid #ccc}', re: KURAL06B_RE },
    { ad: 'KURAL-07 Düz Metin PIN',metin: 'const OGRETMEN_ONAY_KODU = "8826";',                  re: KURAL07_RE }
  ];
  let gecen = 0;
  for (const t of testler) {
    if (t.re.test(t.metin)) { gecen++; console.log('  [YAKALADI] ' + t.ad); }
    else { console.log('  [KAÇIRDI]  ' + t.ad); }
  }
  console.log(`Öz-Test Sonucu: ${gecen} / ${testler.length} kural sentetik hatayı yakaladı.`);
}
