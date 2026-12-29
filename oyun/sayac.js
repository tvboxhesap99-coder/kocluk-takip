// Oyun açılış sayacı: hangi oyunun kaç kez açıldığını sayar. Ad, hesap ya da oyundaki cevaplar gönderilmez.
// Bir tarayıcı bir oyunu günde bir kez sayar; öğretmenin kendi açışları (kt_ben) sayılmaz.
(() => {
  const ad = document.currentScript.dataset.oyun;
  try {
    const gun = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' }), k = 'kt_o_' + ad;
    if (navigator.webdriver || localStorage.getItem('kt_ben') === '1' || localStorage.getItem(k) === gun) return;
    setTimeout(() => {
      const vt = 'projects/kocluk-takip-2766f/databases/(default)/documents';
      fetch(`https://firestore.googleapis.com/v1/${vt}:commit`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ writes: [{
        update: { name: `${vt}/oyunSayac/${gun}`, fields: {} }, updateMask: { fieldPaths: [] },
        updateTransforms: [{ fieldPath: ad, increment: { integerValue: '1' } }] }] }) })
        .then(r => { if (r.ok) localStorage.setItem(k, gun); }).catch(() => {});
    }, 2500);
  } catch (e) {}
})();
