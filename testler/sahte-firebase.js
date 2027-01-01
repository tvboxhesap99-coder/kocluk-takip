// Yalnızca testler için: gerçek Firebase yerine bellekte duran örnek veri. Buradaki bütün kişiler hayalîdir.
(function () {
  const U = { ogretmen: ['ZCcQfvceenWT4VJDoLW6XD95ru52', 'burak'], ogrenci: ['ornekogrenci01', 'deniz'], veli: ['ornekveli01', 'velideniz'] };
  const gun = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
  const TS = ms => ({ seconds: Math.floor(ms / 1000), nanoseconds: 0, toMillis: () => ms, toDate: () => new Date(ms) });
  const pzt = (() => { const d = new Date(gun(0) + 'T12:00:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toLocaleDateString('sv-SE'); })();
  const V = {
    'ogrenciler/o1': { ad: 'Deniz ÖRNEK', sinif: 7, sube: '7/A', hedef: 'LGS 450+', hedefNet: 80, dersler: ['turkce', 'matematik'], uid: U.ogrenci[0], veliler: [U.veli[0]], erisenler: [U.ogrenci[0], U.veli[0]] },
    'ogrenciler/o2': { ad: 'Ece DENEME', sinif: 8, sube: '8/B', dersler: ['turkce'], erisenler: [] },
    ['kullanicilar/' + U.ogrenci[0]]: { kad: 'deniz', ad: 'Deniz ÖRNEK', rol: 'ogrenci', durum: 'onayli', ogrenci: 'o1' },
    ['kullanicilar/' + U.veli[0]]: { kad: 'velideniz', ad: 'Veli · Deniz ÖRNEK', rol: 'veli', durum: 'onayli', ogrenci: 'o1' },
    ['cizelgeHafta/o1_' + pzt]: { ogrenci: 'o1', hafta: pzt, hedefler: ['Her gün paragraf'], program: [0, 1, 2, 3, 4, 5, 6].map(() => ({ e: [{ a: 'TÜRKÇE Paragraf' }, { a: 'MATEMATİK Rasyonel Sayılar' }], p: 1, kt: 1 })) }
  };
  for (let i = 0; i < 4; i++) V['denemeler/d' + i] = { ogrenci: 'o1', ad: 'Örnek Deneme-' + (i + 1), tarih: gun(40 - i * 10), dersler: { turkce: { soru: 20, d: 12 + i, y: 5 - i, b: 3 }, matematik: { soru: 20, d: 10 + i, y: 6, b: 4 - i } }, konular: [{ ders: 'turkce', konu: 'Paragrafta Anlam', soru: 8, d: 4 + i, y: 4 - i, b: 0 }, { ders: 'matematik', konu: 'Rasyonel Sayılar', soru: 5, d: 2, y: 2, b: 1 }] };
  V[`hataKaydi/${U.ogrenci[0]}_${gun(1)}_0`] = { uid: U.ogrenci[0], rol: 'ogrenci', sayfa: '#cizelge', mesaj: 'TypeError: örnek hata <b>metni</b>', yer: 'index.html:12', cihaz: 'Android · Chrome 143', surum: 'test', gun: gun(1), zaman: TS(Date.now() - 864e5) };
  V['hataKaydi/x_2020-01-01_0'] = { uid: 'x', mesaj: 'eski kayıt', yer: '', gun: '2020-01-01', cihaz: '', sayfa: '', surum: '', rol: '' };
  const pztOf = t => { const d = new Date(t + 'T12:00:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toLocaleDateString('sv-SE'); };
  V['calismalar/c1'] = { ogrenci: 'o1', ders: 'turkce', konu: 'Paragrafta Anlam', tarih: gun(25), durum: 'tamamlandi' };
  V['calismalar/c2'] = { ogrenci: 'o1', ders: 'turkce', konu: 'Söz Sanatları', tarih: gun(5), durum: 'calisiyor' };
  V['soruTakip/t1'] = { ogrenci: 'o1', hafta: pztOf(gun(23)), kalemler: { 'matematik|Rasyonel Sayılar': { ders: 'matematik', konu: 'Rasyonel Sayılar', seviye: 'kritik', hedef: 40, cozulen: 70, dogru: 40 } } };
  V['kutuphaneSoru/p1'] = { sira: 1, veri: JSON.stringify(Array.from({ length: 30 }, (_, i) => ({ id: 's' + i, ders: i % 2 ? 'turkce' : 'matematik', unite: 'Ünite 1', konu: 'Örnek konu', kaynak: 'basamak', soru: 'Örnek soru ' + (i + 1), metin: 'Örnek soru ' + (i + 1), siklar: ['A', 'B', 'C', 'D'], s: ['A', 'B', 'C', 'D'] }))) };
  V['kutuphaneAnahtar/7'] = { cevap: JSON.stringify(Object.fromEntries(Array.from({ length: 30 }, (_, i) => ['s' + i, 'A']))) };
  V['kutuphaneSoru/icerik'] = { sira: 9999, veri: '[]', anahtar: btoa('0123456789abcdef0123456789abcdef') };
  if (localStorage.getItem('sahte_kutuphane_yok')) delete V['kutuphaneSoru/p1'];
  window.__OKUMA = {};
  window.__VERI = V;
  const dinleyen = new Set(), haber = () => setTimeout(() => dinleyen.forEach(f => f()), 0);
  const coz = (v, eski) => { const o = {}; for (const [k, x] of Object.entries(v)) { if (x && x.__f === 'zaman') o[k] = TS(Date.now()); else if (x && x.__f === 'sil') continue; else if (x && x.__f === 'art') o[k] = ((eski || {})[k] || 0) + x.n; else if (x && x.__f === 'ekle') o[k] = [...new Set([...((eski || {})[k] || []), ...x.l])]; else o[k] = x; } return o; };
  const yaz = (y, v, m) => { V[y] = coz(m ? { ...(V[y] || {}), ...v } : v, V[y]); haber(); };
  const anlik = y => ({ id: y.split('/').pop(), exists: y in V, data: () => V[y] && { ...V[y] }, get: a => (V[y] || {})[a], ref: belge(y) });
  const dinle = (oku, ok) => { let son; const f = () => { const s = oku(), k = JSON.stringify(s.docs ? s.docs.map(d => [d.id, d.data()]) : [s.exists, s.data && s.data()]); if (k !== son) { son = k; ok(s); } }; dinleyen.add(f); setTimeout(f, 5); return () => dinleyen.delete(f); };
  function belge(y) { return { id: y.split('/').pop(), path: y, get: async () => anlik(y), set: async (v, s) => yaz(y, v, s && s.merge), update: async v => yaz(y, v, true), delete: async () => { delete V[y]; haber(); }, collection: a => kol(y + '/' + a), onSnapshot: (...a) => dinle(() => anlik(y), a.find(x => typeof x === 'function')) }; }
  function kol(ad, S = []) {
    const oku = () => { const docs = Object.keys(V).filter(k => k.startsWith(ad + '/') && k.split('/').length === ad.split('/').length + 1).map(anlik).filter(d => S.every(([a, i, b]) => { const x = a === '__id' ? d.id : (d.data() || {})[a]; return i === '==' ? x === b : i === 'array-contains' ? (x || []).includes(b) : i === '>=' ? x >= b : i === 'in' ? b.includes(x) : true; })); return { docs, size: docs.length, empty: !docs.length, forEach: f => docs.forEach(f), docChanges: () => [] }; };
    return { doc: id => belge(ad + '/' + (id || 'y' + Math.random().toString(36).slice(2))), add: async v => { const b = belge(ad + '/y' + Math.random().toString(36).slice(2)); await b.set(v); return b; }, where: (...w) => kol(ad, [...S, w]), orderBy: () => kol(ad, S), limit: () => kol(ad, S), get: async () => { __OKUMA[ad] = (__OKUMA[ad] || 0) + 1; return oku(); }, onSnapshot: (...a) => dinle(oku, a.find(x => typeof x === 'function')) };
  }
  const FS = { settings() {}, doc: belge, collection: a => kol(a), batch() { const L = []; const b = { set: (r, v, s) => (L.push(() => r.set(v, s)), b), update: (r, v) => (L.push(() => r.update(v)), b), delete: r => (L.push(() => r.delete()), b), commit: async () => { for (const f of L) await f(); } }; return b; }, runTransaction: async f => f({ get: r => r.get(), set: (r, v, s) => r.set(v, s), update: (r, v) => r.update(v), delete: r => r.delete() }) };
  let kim = null; const izle = [];
  const kisi = r => ({ uid: U[r][0], email: U[r][1] + '@hesap.kocluktakip.com.tr', getIdToken: async () => 'test', multiFactor: { enrolledFactors: [] }, metadata: {}, providerData: [] });
  const AUTH = {
    get currentUser() { return kim; },
    onAuthStateChanged(f) { izle.push(f); const r = localStorage.getItem('sahte_rol'); setTimeout(() => { kim = r ? kisi(r) : null; f(kim); }, 20); return () => {}; },
    async signInWithEmailAndPassword(e, s) { const r = Object.keys(U).find(x => U[x][1] === e.split('@')[0]); if (!r || s !== 'ornek-sifre') throw Object.assign(new Error('x'), { code: 'auth/invalid-credential' }); localStorage.setItem('sahte_rol', r); kim = kisi(r); setTimeout(() => izle.forEach(f => f(kim)), 0); return { user: kim }; },
    async signOut() { localStorage.removeItem('sahte_rol'); kim = null; setTimeout(() => izle.forEach(f => f(null)), 0); }, setPersistence: async () => {}, languageCode: 'tr'
  };
  const app = { name: '[DEFAULT]', auth: () => AUTH, firestore: () => FS, container: { getProvider: () => ({ isInitialized: () => true }) } };
  window.firebase = { apps: [], initializeApp() { this.apps.push(app); return app; }, app: () => app, auth: Object.assign(() => AUTH, { Auth: { Persistence: {} } }), firestore: Object.assign(() => FS, { FieldValue: { serverTimestamp: () => ({ __f: 'zaman' }), delete: () => ({ __f: 'sil' }), increment: n => ({ __f: 'art', n }), arrayUnion: (...l) => ({ __f: 'ekle', l }), arrayRemove: () => ({ __f: 'ekle', l: [] }) }, FieldPath: { documentId: () => '__id' }, Timestamp: { fromMillis: TS, now: () => TS(Date.now()) } }) };
})();
