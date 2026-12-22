// Koçluk Takip · küçük sunucu (Cloudflare Worker)
// Görevleri: öğretmen için şifre değiştirme / hesap silme, herkes için yapay zekâ sohbeti.
// Gizli değerler Cloudflare'de "Secret" olarak durur, bu dosyada yoktur:
//   SA_JSON     : Firebase hizmet hesabı anahtarı (JSON dosyasının tamamı)
//   GEMINI_KEY  : Google AI Studio API anahtarı
// Açık değerler aşağıdaki VARSAYILAN içinde (Firebase web ayarı zaten herkese açıktır).

const yanit = (veri, durum = 200, koken = '*') => new Response(durum === 204 ? null : JSON.stringify(veri), {
  status: durum,
  headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': koken, 'access-control-allow-headers': 'content-type, authorization', 'access-control-allow-methods': 'POST, OPTIONS', 'vary': 'origin' }
});

const VARSAYILAN = { FIREBASE_API_KEY: 'AIzaSyD3f6awezfWIZKcRLPlnAk5m0JxVfPwXnc', PROJE: 'kocluk-takip-2766f', OGRETMEN_UID: 'ZCcQfvceenWT4VJDoLW6XD95ru52', ESKI_ALAN: 'kocluk-takip.app', YENI_ALAN: 'hesap.kocluktakip.com.tr', IZINLI_KOKENLER: 'https://kocluktakip.com.tr,https://www.kocluktakip.com.tr' };

export default {
  // Her gece 03.30'da (Türkiye) otomatik yedek
  async scheduled(olay, ortam) { await yedekAl({ ...VARSAYILAN, ...ortam }); },
  async fetch(istek, ortam) {
    const env = { ...VARSAYILAN, ...ortam };
    const izinli = (env.IZINLI_KOKENLER || 'https://kocluktakip.com.tr').split(',').map(s => s.trim());
    const gelen = istek.headers.get('origin') || '';
    const koken = izinli.includes(gelen) ? gelen : izinli[0];
    if (istek.method === 'OPTIONS') return yanit({}, 204, koken);
    if (istek.method !== 'POST') return yanit({ hata: 'Yalnızca POST.' }, 405, koken);
    const yol = new URL(istek.url).pathname;
    let govde = {};
    try { govde = await istek.json(); } catch { return yanit({ hata: 'Geçersiz istek.' }, 400, koken); }
    try {
      if (yol === '/sohbet') return yanit(await sohbet(istek, env, govde), 200, koken);
      if (yol === '/kutuphane-bitir') {
        const kim = await kimlik(istek, env);
        if (!kim) return yanit({ hata: 'Önce giriş yapmalısın.' }, 403, koken);
        const s = await kutuphaneBitir(env, govde, kim.uid);
        return yanit(s, s.hata ? 403 : 200, koken);
      }
      if (yol === '/test-uret') {
        const kim = await kimlik(istek, env);
        if (!kim || kim.uid !== env.OGRETMEN_UID) return yanit({ hata: 'Bu işlem yalnızca öğretmene açık.' }, 403, koken);
        return yanit(await testUret(env, govde), 200, koken);
      }
      if (yol === '/yedek') {
        const kim = await kimlik(istek, env);
        if (!kim || kim.uid !== env.OGRETMEN_UID) return yanit({ hata: 'Bu işlem yalnızca öğretmene açık.' }, 403, koken);
        if (govde.islem === 'simdi') return yanit(await yedekAl(env), 200, koken);
        if (govde.islem === 'oku') {
          const k = String(govde.anahtar || '');
          const v = /^parca\/\d{4}-\d{2}-\d{2}\/[A-Za-z0-9_-]+\/\d+$/.test(k) ? await env.YEDEK.get(k, 'stream') : null;
          if (!v) return yanit({ hata: 'Yedek parçası bulunamadı.' }, 404, koken);
          return new Response(v, { headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': koken, 'vary': 'origin' } });
        }
        const l = await env.YEDEK.list({ prefix: 'ozet/' });
        const tum = await Promise.all(l.keys.map(k => k.name).sort().reverse().slice(0, 45).map(n => env.YEDEK.get(n, 'json')));
        return yanit({ yedekler: tum.filter(Boolean) }, 200, koken);
      }
      if (yol === '/yonetim') {
        const kim = await kimlik(istek, env);
        if (!kim || kim.uid !== env.OGRETMEN_UID) return yanit({ hata: 'Bu işlem yalnızca öğretmene açık.' }, 403, koken);
        return yanit(await yonetim(env, govde), 200, koken);
      }
      if (yol === '/tasi') {
        const kim = await kimlik(istek, env);
        if (!kim || kim.uid !== env.OGRETMEN_UID) return yanit({ hata: 'Bu işlem yalnızca öğretmene açık.' }, 403, koken);
        return yanit(await tasi(env, govde), 200, koken);
      }
      if (yol === '/mfa-ac') {
        const kim = await kimlik(istek, env);
        if (!kim || kim.uid !== env.OGRETMEN_UID) return yanit({ hata: 'Bu işlem yalnızca öğretmene açık.' }, 403, koken);
        return yanit(await mfaAc(env), 200, koken);
      }
      if (yol === '/mfa-kapat') {
        const kim = await kimlik(istek, env);
        if (!kim || kim.uid !== env.OGRETMEN_UID) return yanit({ hata: 'Bu işlem yalnızca öğretmene açık.' }, 403, koken);
        const ak = await erisimAnahtari(env);
        const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${env.PROJE}/accounts:update`, { method: 'POST', headers: { authorization: `Bearer ${ak}`, 'content-type': 'application/json' }, body: JSON.stringify({ localId: env.OGRETMEN_UID, mfa: { enrollments: [] } }) });
        if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error((j.error && j.error.message) || ('Google hatası ' + r.status)); }
        return yanit({ tamam: true }, 200, koken);
      }
      if (yol === '/mfa-giris') {
        // Authenticator kodu doğrulandıktan sonra gelen oturum belirteci karşılığında tek kullanımlık giriş belirteci (yalnızca öğretmen)
        const t = (istek.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
        const r = t ? await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.FIREBASE_API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: t }) }) : null;
        const u = r && r.ok ? ((await r.json()).users || [])[0] : null;
        if (!u || u.localId !== env.OGRETMEN_UID || !(u.mfaInfo && u.mfaInfo.length)) return yanit({ hata: 'Bu işlem yapılamaz.' }, 403, koken);
        return yanit({ belirtec: await ozelBelirtec(env, u.localId) }, 200, koken);
      }
      return yanit({ hata: 'Bulunamadı.' }, 404, koken);
    } catch (e) {
      console.log('hata', yol, String(e && e.message || e));
      return yanit({ hata: yol === '/sohbet' ? 'Bir sorun oluştu.' : String(e && e.message || e) }, 500, koken);
    }
  }
};

// ---- Firebase kimliği: istekteki oturum belirtecini Google'a sorarak doğrular ----
async function kimlik(istek, env) {
  const t = (istek.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!t) return null;
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.FIREBASE_API_KEY}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: t })
  });
  if (!r.ok) return null;
  const j = await r.json();
  const u = j.users && j.users[0];
  return u ? { uid: u.localId, email: u.email } : null;
}

// ---- Hizmet hesabıyla Google erişim anahtarı (RS256 imzalı JWT) ----
let onbellek = { anahtar: null, bitis: 0 };
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const b64uMetin = s => b64u(new TextEncoder().encode(s));
async function erisimAnahtari(env) {
  if (onbellek.anahtar && Date.now() < onbellek.bitis - 60000) return onbellek.anahtar;
  const sa = JSON.parse(env.SA_JSON);
  const simdi = Math.floor(Date.now() / 1000);
  const bas = b64uMetin(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const yuk = b64uMetin(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/cloud-platform', aud: 'https://oauth2.googleapis.com/token', iat: simdi, exp: simdi + 3600 }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const k = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const imza = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, new TextEncoder().encode(`${bas}.${yuk}`));
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${bas}.${yuk}.${b64u(imza)}`
  });
  const j = await r.json();
  if (!j.access_token) throw new Error('Google erişimi alınamadı: ' + (j.error_description || j.error || r.status));
  onbellek = { anahtar: j.access_token, bitis: Date.now() + (j.expires_in || 3600) * 1000 };
  return onbellek.anahtar;
}

// Firebase'e giriş için özel belirteç (custom token), hizmet hesabının anahtarıyla imzalanır
async function ozelBelirtec(env, uid) {
  const sa = JSON.parse(env.SA_JSON);
  const simdi = Math.floor(Date.now() / 1000);
  const bas = b64uMetin(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const yuk = b64uMetin(JSON.stringify({ iss: sa.client_email, sub: sa.client_email, aud: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit', iat: simdi, exp: simdi + 300, uid }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const k = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const imza = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, new TextEncoder().encode(`${bas}.${yuk}`));
  return `${bas}.${yuk}.${b64u(imza)}`;
}
// Projede Authenticator (TOTP) ile iki adımlı doğrulamayı açar
async function mfaAc(env) {
  const ak = await erisimAnahtari(env);
  const r = await fetch(`https://identitytoolkit.googleapis.com/admin/v2/projects/${env.PROJE}/config?updateMask=mfa.providerConfigs`, {
    method: 'PATCH', headers: { authorization: `Bearer ${ak}`, 'content-type': 'application/json' },
    body: JSON.stringify({ mfa: { providerConfigs: [{ state: 'ENABLED', totpProviderConfig: { adjacentIntervals: 3 } }] } })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && j.error.message) || ('Google hatası ' + r.status));
  // İki adımlı doğrulama için e-posta "doğrulanmış" olmalı; öğretmen adresi bizim alan adımızda, posta almadığı için elle işaretlenir
  const r2 = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${env.PROJE}/accounts:update`, {
    method: 'POST', headers: { authorization: `Bearer ${ak}`, 'content-type': 'application/json' },
    body: JSON.stringify({ localId: env.OGRETMEN_UID, emailVerified: true })
  });
  if (!r2.ok) { const j2 = await r2.json().catch(() => ({})); throw new Error((j2.error && j2.error.message) || ('Google hatası ' + r2.status)); }
  return { tamam: true, mfa: j.mfa };
}

async function yonetim(env, g) {
  const uid = String(g.uid || '');
  if (!/^[A-Za-z0-9]{10,128}$/.test(uid)) throw new Error('Geçersiz hesap.');
  const ak = await erisimAnahtari(env);
  const temel = `https://identitytoolkit.googleapis.com/v1/projects/${env.PROJE}/accounts`;
  const cagir = async (yol, veri) => {
    const r = await fetch(`${temel}:${yol}`, { method: 'POST', headers: { authorization: `Bearer ${ak}`, 'content-type': 'application/json' }, body: JSON.stringify(veri) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || ('Google hatası ' + r.status));
    return j;
  };
  if (g.islem === 'sifre') {
    const s = String(g.sifre || '');
    if (s.length < 6) throw new Error('Şifre en az 6 karakter olmalı.');
    await cagir('update', { localId: uid, password: s });
    return { tamam: true };
  }
  if (g.islem === 'sil') { await cagir('delete', { localId: uid }); return { tamam: true }; }
  if (g.islem === 'askiya') { await cagir('update', { localId: uid, disableUser: !!g.kapali }); return { tamam: true }; }
  throw new Error('Bilinmeyen işlem.');
}

// ---- Hesap e-postalarını eski uzantıdan (sahibi olmadığımız alan adı) kendi alan adımıza taşır ----
async function tasi(env, g) {
  const ak = await erisimAnahtari(env);
  const temel = `https://identitytoolkit.googleapis.com/v1/projects/${env.PROJE}/accounts`;
  const eski = '@' + env.ESKI_ALAN, yeni = '@' + env.YENI_ALAN;
  let sayfa = '', hepsi = [];
  do {
    const r = await fetch(`${temel}:batchGet?maxResults=500${sayfa ? '&nextPageToken=' + encodeURIComponent(sayfa) : ''}`, { headers: { authorization: `Bearer ${ak}` } });
    const j = await r.json();
    if (!r.ok) throw new Error((j.error && j.error.message) || ('Google hatası ' + r.status));
    hepsi = hepsi.concat(j.users || []); sayfa = j.nextPageToken || '';
  } while (sayfa);
  const tasinacak = hepsi.filter(u => (u.email || '').toLowerCase().endsWith(eski));
  const sonuc = { toplam: hepsi.length, tasinacak: tasinacak.length, yeniUzanti: hepsi.filter(u => (u.email || '').toLowerCase().endsWith(yeni)).length, tasindi: 0, hatalar: [] };
  if (!g.uygula) return sonuc;
  for (const u of tasinacak) {
    const yeniE = u.email.toLowerCase().slice(0, -eski.length) + yeni;
    const r = await fetch(`${temel}:update`, { method: 'POST', headers: { authorization: `Bearer ${ak}`, 'content-type': 'application/json' }, body: JSON.stringify({ localId: u.localId, email: yeniE }) });
    if (r.ok) sonuc.tasindi++;
    else { const j = await r.json().catch(() => ({})); sonuc.hatalar.push(u.email.split('@')[0] + ': ' + ((j.error && j.error.message) || r.status)); }
  }
  return sonuc;
}

// ---- Duru için kişi başı günlük sınır: sayaç Firestore'da (sohbetSayac), istemciler bu koleksiyona erişemez ----
const GUNLUK_SINIR = { misafir: 40, uye: 60 };
async function gunlukSay(env, anahtar) {
  const gun = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const ak = await erisimAnahtari(env);
  const yol = `projects/${env.PROJE}/databases/(default)/documents`;
  const r = await fetch(`https://firestore.googleapis.com/v1/${yol}:commit`, {
    method: 'POST', headers: { authorization: `Bearer ${ak}`, 'content-type': 'application/json' },
    body: JSON.stringify({ writes: [{ transform: { document: `${yol}/sohbetSayac/${gun}_${anahtar}`, fieldTransforms: [{ fieldPath: 'n', increment: { integerValue: '1' } }] } }] })
  });
  const j = await r.json();
  const v = j.writeResults && j.writeResults[0] && j.writeResults[0].transformResults && j.writeResults[0].transformResults[0];
  return v ? +v.integerValue : 0;
}
async function ozet(metin) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(metin));
  return [...new Uint8Array(h)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ---- Otomatik yedek: bütün Firestore koleksiyonları olduğu gibi Cloudflare KV'ye kopyalanır ----
// Günlük yedek 35 gün, ayın ilk günü alınan yedek 180 gün saklanır; süresi dolan kendiliğinden silinir.
const YEDEK_DISI = ['sohbetSayac'];
async function yedekAl(env) {
  const simdi = Date.now(), gun = new Date(simdi + 3 * 3600e3).toISOString().slice(0, 10);
  const omur = (gun.endsWith('-01') ? 180 : 35) * 86400;
  const ak = await erisimAnahtari(env), kok = `https://firestore.googleapis.com/v1/projects/${env.PROJE}/databases/(default)/documents`;
  const bas = { authorization: `Bearer ${ak}` }, parcalar = [], hatalar = [];
  let boyut = 0;
  const kr = await fetch(kok + ':listCollectionIds', { method: 'POST', headers: { ...bas, 'content-type': 'application/json' }, body: '{"pageSize":100}' });
  if (!kr.ok) throw new Error('Koleksiyonlar okunamadı: ' + kr.status);
  const kollar = ((await kr.json()).collectionIds || []).filter(k => !YEDEK_DISI.includes(k));
  for (const kol of kollar) {
    let sayfa = '', no = 0;
    do {
      const r = await fetch(`${kok}/${kol}?pageSize=300${sayfa ? '&pageToken=' + encodeURIComponent(sayfa) : ''}`, { headers: bas });
      if (!r.ok) { hatalar.push(`${kol}: ${r.status}`); break; }
      const veri = await r.arrayBuffer();
      const son = new TextDecoder().decode(veri.slice(Math.max(0, veri.byteLength - 3000)));
      sayfa = (son.match(/"nextPageToken":\s*"([^"]+)"\s*}\s*$/) || [])[1] || '';
      const anahtar = `parca/${gun}/${kol}/${no++}`;
      await env.YEDEK.put(anahtar, veri, { expirationTtl: omur });
      parcalar.push(anahtar); boyut += veri.byteLength;
    } while (sayfa && no < 40);
    if (sayfa) hatalar.push(kol + ': tamamı alınamadı');
  }
  const ozet = { gun, zaman: simdi, parcalar, boyut, hatalar };
  await env.YEDEK.put('ozet/' + gun, JSON.stringify(ozet), { expirationTtl: omur });
  if (hatalar.length) console.log('yedek hata', hatalar.join(', '));
  return ozet;
}

// ---- Kütüphane testi: test bittiyse cevap anahtarını ve sonucu test kaydına yazar, isteyene döndürür ----
const fsCoz = v => !v ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(fsCoz) : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, fsCoz(x)])) : null;
let anahtarBellek = null, anahtarZaman = 0;
async function kutuphaneBitir(env, g, uid) {
  const id = String(g.test || '');
  if (!/^[A-Za-z0-9_-]{4,80}$/.test(id)) return { hata: 'Geçersiz test.' };
  const ak = await erisimAnahtari(env);
  const kok = `https://firestore.googleapis.com/v1/projects/${env.PROJE}/databases/(default)/documents/`;
  const oku = async y => { const r = await fetch(kok + y, { headers: { authorization: `Bearer ${ak}` } }); if (r.status === 404) return null; if (!r.ok) throw new Error('Kayıt okunamadı: ' + r.status); return fsCoz({ mapValue: await r.json() }); };
  const t = await oku('kutuphaneTest/' + id);
  if (!t) return { hata: 'Test bulunamadı.' };
  if (uid !== env.OGRETMEN_UID) {
    const o = await oku('ogrenciler/' + encodeURIComponent(t.ogrenci));
    if (!o || !(o.erisenler || []).includes(uid)) return { hata: 'Bu teste erişimin yok.' };
  }
  if (!t.bitti) return { hata: 'Test henüz bitmedi.' };
  if (t.anahtar && t.anahtar.length) return { anahtar: t.anahtar, sonuc: t.sonuc };
  if (!anahtarBellek || Date.now() - anahtarZaman > 600000) {
    const a = await oku('kutuphaneAnahtar/7');
    if (!a) throw new Error('Cevap anahtarı bulunamadı.');
    anahtarBellek = JSON.parse(a.cevap); anahtarZaman = Date.now();
  }
  const ids = t.soruIds || [], cv = t.cevap || {}, anahtar = ids.map(x => anahtarBellek[x] || '');
  let d = 0, y = 0, b = 0;
  anahtar.forEach((a, i) => { const v = cv[i]; if (!v) b++; else if (v === a) d++; else y++; });
  const net = Math.round((d - y / 3) * 100) / 100, sonuc = { d, y, b, soru: ids.length, net };
  const tam = n => ({ integerValue: String(n) });
  const r = await fetch(`${kok}kutuphaneTest/${id}?updateMask.fieldPaths=anahtar&updateMask.fieldPaths=sonuc&currentDocument.exists=true`, {
    method: 'PATCH', headers: { authorization: `Bearer ${ak}`, 'content-type': 'application/json' },
    body: JSON.stringify({ fields: { anahtar: { arrayValue: { values: anahtar.map(a => ({ stringValue: a })) } }, sonuc: { mapValue: { fields: { d: tam(d), y: tam(y), b: tam(b), soru: tam(ids.length), net: { doubleValue: net } } } } } })
  });
  if (!r.ok) throw new Error('Sonuç yazılamadı: ' + r.status);
  return { anahtar, sonuc };
}

// ---- Yapay zekâ sohbeti (Google Gemini) ----
const sinir = new Map(); // ip -> [zamanlar]; çok sık istekleri yavaşlatır
let modeller = null;
const dusunmeHata = new Set(); // düşünme ayarını kabul etmeyen modeller
async function modelListesi(env) {
  if (modeller) return modeller;
  let ad = [];
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${env.GEMINI_KEY}`);
    const j = await r.json();
    ad = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''));
  } catch {}
  const temiz = n => !/(image|tts|live|audio|embedding|exp|thinking|native|computer|omni|pro|ultra|argon)/.test(n);
  const surumlu = ad.filter(n => /^gemini-[\d.]+-flash$/.test(n)).sort((x, y) => parseFloat(y.split('-')[1]) - parseFloat(x.split('-')[1]));
  const sira = [
    ...surumlu.slice(0, 1),
    ...ad.filter(n => n === 'gemini-flash-lite-latest'),
    ...ad.filter(n => /^gemini-[\d.]+-flash-lite$/.test(n)).sort().reverse().slice(0, 1),
    ...ad.filter(n => n === 'gemini-flash-latest'),
    ...surumlu.slice(1, 2),
    ...ad.filter(n => /flash/.test(n) && temiz(n))
  ];
  modeller = [...new Set(sira.length ? sira : ['gemini-flash-latest', 'gemini-flash-lite-latest'])].slice(0, 5);
  return modeller;
}

async function sohbet(istek, env, g) {
  const ip = istek.headers.get('cf-connecting-ip') || 'x';
  const simdi = Date.now(), liste = (sinir.get(ip) || []).filter(t => simdi - t < 600000);
  if (liste.length >= 25) return { cevap: 'Biraz hızlı gittik. Birkaç dakika sonra tekrar yazar mısın?' };
  liste.push(simdi); sinir.set(ip, liste);

  const kim = await kimlik(istek, env).catch(() => null);
  const rol = kim ? (g.rol === 'veli' ? 'veli' : 'ogrenci') : 'misafir';
  if (!(kim && kim.uid === env.OGRETMEN_UID)) {
    try {
      const anahtar = kim ? 'u_' + kim.uid : 'ip_' + await ozet(ip + '|kocluk');
      const n = await gunlukSay(env, anahtar);
      if (n > (kim ? GUNLUK_SINIR.uye : GUNLUK_SINIR.misafir)) return { cevap: kim ? 'Bugünlük soru hakkın doldu. Yarın yeniden yazabilirsin; acil bir sorun varsa öğretmenine ulaşabilirsin.' : 'Bugünlük soru hakkınız doldu. Yarın yeniden yazabilir ya da sayfadaki iletişim formundan bize ulaşabilirsiniz.' };
    } catch (e) { console.log('sayac', String(e && e.message || e)); }
  }
  const baglam = kim ? String(g.baglam || '').slice(0, 6000) : '';
  const mesajlar = (Array.isArray(g.mesajlar) ? g.mesajlar : []).slice(-12)
    .map(m => ({ role: m.kim === 'bot' ? 'model' : 'user', parts: [{ text: String(m.metin || '').slice(0, 1500) }] }))
    .filter(m => m.parts[0].text);
  if (!mesajlar.length || mesajlar[mesajlar.length - 1].role !== 'user') return { cevap: 'Bir şey yazmadın gibi görünüyor.' };

  const ortak = `Sen "Koçluk Takip" sitesinin yardımcı asistanısın. Site, deneyimli bir öğretmen ve eğitim koçunun 5, 6 ve 7. sınıf öğrencileri ile LGS'ye hazırlanan 8. sınıf öğrencileri için kurduğu bir öğrenci koçluğu platformudur. Amacı öğrenciye hedef belirlemek, haftalık çalışma planı ve soru hedefleriyle düzenli çalışma alışkanlığı kazandırmak, eksik konuları belirleyip kapatmak ve gelişimi öğrenci, veli ve koçla birlikte takip etmektir. Deneme karneleri, konu analizleri, ilerleme grafikleri ve veli raporları bu koçluk sürecinin araçlarıdır.
- Siteyi tanıtırken her zaman "öğrenci koçluğu platformu" de; "deneme takip paneli" ya da "deneme takip sitesi" deme. Tanıtımda önce koçluğu (hedef, plan, düzenli takip, kişiye özel yönlendirme) anlat, raporları bunun parçası olarak say.
Kurallar:
- Her zaman Türkçe, sade ve sıcak yaz; kısa tut (en fazla 6-8 cümle ya da kısa bir liste).
- Konuştuğun kişi 10-14 yaşında bir öğrenci olabilir: uygun, nazik, cesaretlendirici ol; asla küçümseme.
- Öğrencinin sınıfını verilerden anla ve önerilerini o sınıfın seviyesine göre yap. Sınıf belli değilse varsayımda bulunma. 8. sınıfta Sosyal Bilgiler yerine T.C. İnkılap Tarihi ve Atatürkçülük dersi vardır; LGS 8. sınıfın sonunda yapılır.
- Yalnızca ders çalışma, LGS hazırlığı, deneme sonuçlarını anlama, çalışma planı ve sitenin kullanımı konularında yardım et. Başka konulara nazikçe "Bu konuda yardımcı olamıyorum, derslerinle ilgili sorabilirsin" diye dön.
- Elindeki verilerde olmayan bir sonucu ya da sayıyı uydurma. Bilmiyorsan söyle.
- Net = doğru − yanlış ÷ 3.
- Kişisel bilgi (adres, telefon, şifre) isteme. Şifre sorunlarında öğretmene başvurmalarını söyle.
- Ciddi bir sıkıntı, üzüntü ya da güvenlik meselesi anlatılırsa: nazikçe dinle ve öğretmenine ya da ailesine haber vermesini öner.
- Sınav sorusunun cevabını doğrudan vermek yerine çözüm yolunu adım adım anlat.`;
  const rolMetni = rol === 'misafir'
    ? 'Şu an giriş yapmamış biriyle konuşuyorsun; bu kişi büyük olasılıkla bir veli. Saygılı "siz" diliyle konuş, "sen" deme. Öğrenci verilerine erişimin yok. Siteyi, nasıl giriş yapılacağını ve kayıt olunacağını anlat: Öğrenci ya da Veli sekmesinden "Kayıt ol" ile başvurulur, öğretmen onaylayınca hesap açılır.\n\nSite hakkında bilmen gerekenler:\n- Programlar: "Temel Takip ve Çalışma Alışkanlığı" (5, 6 ve 7. sınıflar) ve "LGS Birebir Koçluk Programı" (8. sınıf). Program kapsamı ön görüşmede öğrencinin sınıfına ve ihtiyacına göre netleşir.\n- Süreç: Her deneme sonrası sınav karnesi ve ders/konu analizi çıkar; eksik konular ve hatanın bilgi mi dikkat mi kaynaklı olduğu belirlenir; buna göre öğrenciye özel haftalık plan ve soru hedefi hazırlanır; tekrar günleri (3 gün, 1 hafta, 1 ay) ve koç notlarıyla takip edilir. Hedef okul ve hedef net girilir, hedefe kalan fark izlenir.\n- Veli kendi hesabından çocuğunun Genel bakış, Sınav karnesi, Gelişim Dosyası, Koçluk planı ve İlerleme raporu sayfalarını görür; yalnızca kendi çocuğunun bilgilerini görür.\n- Güvenlik: Hesaplar öğretmen onayıyla açılır, her öğrenci ve veli yalnızca kendi verisini görür, veriler herkese açık değildir. Ayrıntı için sayfanın altındaki KVKK ve Gizlilik metinleri okunabilir.\n- Ön görüşme: Ana sayfadaki "Bize soru sor" formu doldurulur, en kısa sürede dönüş yapılır.\n- 80\'ler Kulübü: Bir denemede 80 ve üzeri net yapan öğrencilerin kulübüdür. İlk seferde yıldız, ikincide madalya, üçüncüde kupa, sonraki her seferde kral tacı kazanılır ve bunlar öğrencinin adının yanında kalıcı görünür. Ayrıca deneme başarısı, düzenli çalışma ve konu ustalığı için Bronz, Gümüş ve Altın rozetler vardır.\n- Ücret ya da fiyat bilgisi verme; bu tür sorularda ön görüşme için "Bize soru sor" formunu öner. Koçun adını verme.'
    : rol === 'veli'
      ? `Bir veliyle konuşuyorsun. Çocuğunun verileri aşağıda. Saygılı ve "siz" diliyle konuş; çocuğun güçlü yönlerini ve eksiklerini anlaşılır anlat, evde nasıl destek olunacağına dair somut öneriler ver.\n\nVERİLER:\n${baglam}`
      : `Bir öğrenciyle konuşuyorsun ("sen" dili). Kendi verileri aşağıda. Neye çalışması gerektiğini, eksik konularını, ilerlemesini bu verilere dayanarak anlat; küçük, uygulanabilir hedefler öner.\n\nVERİLER:\n${baglam}`;

  const govde = (dusunmesiz) => JSON.stringify({ systemInstruction: { parts: [{ text: ortak + '\n\n' + rolMetni }] }, contents: mesajlar,
    generationConfig: Object.assign({ temperature: 0.6, maxOutputTokens: 1200 }, dusunmesiz ? { thinkingConfig: { thinkingBudget: 0 } } : {}) });
  // Hızlı yanıt: ilk model birkaç saniyede dönmezse sıradaki model de paralel başlatılır; ilk gelen cevap kullanılır.
  const sira3 = (await modelListesi(env)).slice(0, 3), bas = Date.now(), denenen = [], kontrol = [];
  let sonHata = '';
  const dene = async (m) => {
    const ac = new AbortController(); kontrol.push(ac);
    const zam = setTimeout(() => ac.abort(), 22000);
    const t0 = Date.now();
    const gonder = (dus) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${env.GEMINI_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: govde(dus), signal: ac.signal });
    try {
      const dus = !dusunmeHata.has(m);
      let r = await gonder(dus), g2 = await r.json().catch(() => ({}));
      if (r.status === 400 && dus) { dusunmeHata.add(m); r = await gonder(false); g2 = await r.json().catch(() => ({})); }
      denenen.push(`${m}:${r.status}:${Date.now() - t0}ms`);
      if (r.status === 404) modeller = null;
      if (!r.ok) { sonHata = (g2.error && g2.error.message) || ('durum ' + r.status); throw new Error(sonHata); }
      const metin = ((g2.candidates && g2.candidates[0] && g2.candidates[0].content && g2.candidates[0].content.parts) || []).map(p => p.text || '').join('').trim();
      if (!metin) throw new Error('boş cevap');
      return { metin, m };
    } catch (e) { if (!denenen.some(x => x.startsWith(m + ':'))) denenen.push(`${m}:hata:${Date.now() - t0}ms`); throw e; }
    finally { clearTimeout(zam); }
  };
  // Sıradaki model: öncekisi hata verince hemen, cevapsız kalırsa 3 saniye sonra başlar.
  let sonuc = null;
  await new Promise((bitti) => {
    let i = 0, acik = 0, saat = null;
    const sonraki = () => {
      clearTimeout(saat);
      if (sonuc || i >= sira3.length) { if (!acik) bitti(); return; }
      const m = sira3[i++]; acik++;
      dene(m).then(s => { if (!sonuc) { sonuc = s; bitti(); } }, () => {}).finally(() => { acik--; if (!sonuc) sonraki(); });
      saat = setTimeout(sonraki, 3000);
    };
    sonraki();
  });
  kontrol.forEach(c => { try { c.abort(); } catch {} });
  console.log('gemini', Date.now() - bas, 'ms', denenen.join(' | '));
  if (!sonuc) return { cevap: 'Yapay zekâ şu an çok yoğun. Birkaç dakika sonra tekrar dener misin?', hata: sonHata, denenen };
  return { cevap: sonuc.metin, model: sonuc.m, sure: Date.now() - bas };
}

// ---- Kazanım çalışması: yapay zekâ ile 10 soruluk test üretimi + bağımsız kontrol ----
const DERS_AD = { turkce: 'Türkçe', matematik: 'Matematik', fen: 'Fen Bilimleri', sosyal: 'Sosyal Bilgiler', inkilap: 'T.C. İnkılap Tarihi ve Atatürkçülük', din: 'Din Kültürü ve Ahlak Bilgisi', ingilizce: 'İngilizce' };
const SEVIYE = {
  kolay: 'kolay düzeyde: temel kavram ve bilgiyi ölçen, kısa ve açık sorular',
  orta: 'orta düzeyde: bilgiyi uygulamayı ve yorumlamayı gerektiren, LGS tarzı sorular',
  zor: 'zor düzeyde: üst düzey düşünme gerektiren LGS yeni nesil sorular (kısa bir metin, tablo ya da günlük hayattan bir durum üzerinden yorum ve çıkarım); çeldiriciler güçlü olsun'
};
async function geminiJson(env, sistem, metin, sema, { dusun = true, sure = 55000, sicaklik = 0.7 } = {}) {
  const liste = await modelListesi(env);
  let son = '';
  for (const m of liste.slice(0, 4)) {
    const ac = new AbortController(), zam = setTimeout(() => ac.abort(), sure);
    try {
      const gc = { temperature: sicaklik, maxOutputTokens: 12000, responseMimeType: 'application/json', responseSchema: sema };
      if (!dusun && !dusunmeHata.has(m)) gc.thinkingConfig = { thinkingBudget: 0 };
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${env.GEMINI_KEY}`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, signal: ac.signal,
        body: JSON.stringify({ systemInstruction: { parts: [{ text: sistem }] }, contents: [{ role: 'user', parts: [{ text: metin }] }], generationConfig: gc })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { son = `${m}: ${(j.error && j.error.message) || r.status}`; if (r.status === 400 && gc.thinkingConfig) dusunmeHata.add(m); continue; }
      const t = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map(p => p.text || '').join('');
      return { veri: JSON.parse(t), model: m };
    } catch (e) { son = `${m}: ${e.message || e}`; }
    finally { clearTimeout(zam); }
  }
  throw new Error('Yapay zekâ şu an cevap vermedi. ' + son);
}
async function testUret(env, g) {
  const ders = DERS_AD[g.ders] || 'Türkçe', sinif = Math.min(8, Math.max(5, +g.sinif || 7));
  const seviye = SEVIYE[g.seviye] ? g.seviye : 'orta', adet = Math.min(12, Math.max(1, +g.adet || 10));
  const konu = String(g.konu || '').slice(0, 160).trim();
  if (!konu) throw new Error('Konu boş.');
  const sistem = `Sen MEB öğretim programına hâkim, LGS tarzı soru yazan deneyimli bir ${ders} öğretmenisin. Soruların dili TDK yazım ve noktalama kurallarına uygun, sade ve ortaokul öğrencisinin anlayacağı açıklıktadır.`;
  const metin = `${sinif}. sınıf öğrencisi için "${konu}" konusunda ${adet} adet ${SEVIYE[seviye]} çoktan seçmeli soru yaz.
Kurallar:
- Her sorunun 4 şıkkı (A, B, C, D) ve yalnızca bir doğru cevabı olsun. Şıkların başına harf yazma.
- Doğru cevaplar A, B, C ve D arasında dengeli dağılsın.
- Sorular ${sinif}. sınıf öğretim programının bu konusundaki kazanımların dışına taşmasın; birbirini tekrar etmesin.
- Resim, şekil ya da görsel gerektiren soru yazma. Tablo gerekiyorsa satırları ayrı satırlara, sütunları " | " ile ayırarak düz metin olarak yaz.
- Matematik ifadelerini düz metinle yaz (3/4, x², √2, 2·5 gibi).
- "cozum" alanında doğru cevabın neden doğru olduğunu 1-3 cümleyle, öğrencinin anlayacağı dille açıkla.
${g.ek ? '- Öğretmenin notu: ' + String(g.ek).slice(0, 400) : ''}`;
  const sema = { type: 'OBJECT', properties: { sorular: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
    metin: { type: 'STRING' }, siklar: { type: 'ARRAY', items: { type: 'STRING' } }, dogru: { type: 'STRING', enum: ['A', 'B', 'C', 'D'] }, cozum: { type: 'STRING' } }, required: ['metin', 'siklar', 'dogru', 'cozum'] } } }, required: ['sorular'] };
  const { veri, model } = await geminiJson(env, sistem, metin, sema, { dusun: true });
  const sorular = (veri.sorular || []).filter(q => q && q.metin && Array.isArray(q.siklar) && q.siklar.length >= 4)
    .slice(0, adet).map(q => ({ metin: String(q.metin).trim(), siklar: q.siklar.slice(0, 4).map(s => String(s).replace(/^\s*[A-D][).]\s*/, '').trim()), dogru: q.dogru, cozum: String(q.cozum || '').trim() }));
  if (!sorular.length) throw new Error('Soru üretilemedi.');
  // Bağımsız kontrol: başka bir çağrı soruları cevap anahtarını görmeden çözer; uyuşmayanlar işaretlenir.
  try {
    const k = await geminiJson(env, `Sen dikkatli bir ${ders} öğretmenisin. Soruları çöz ve her biri için doğru şıkkın harfini ver.`,
      sorular.map((q, i) => `${i + 1}) ${q.metin}\n${q.siklar.map((s, j) => 'ABCD'[j] + ') ' + s).join('\n')}`).join('\n\n'),
      { type: 'OBJECT', properties: { cevaplar: { type: 'ARRAY', items: { type: 'STRING', enum: ['A', 'B', 'C', 'D'] } } }, required: ['cevaplar'] }, { dusun: true, sicaklik: 0 });
    (k.veri.cevaplar || []).forEach((c, i) => { if (sorular[i] && c !== sorular[i].dogru) { sorular[i].uyari = true; sorular[i].kontrolCevap = c; } });
  } catch {}
  return { sorular, model };
}
