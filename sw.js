// Koçluk Takip · bildirim alıcısı. Sayfaları önbelleğe almaz; yalnızca bildirimleri gösterir.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let v = {};
  try { v = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(v.baslik || 'Koçluk Takip', {
    body: v.metin || 'Yeni bir bildirimin var.', icon: '/img/uygulama-192.png', badge: '/img/bildirim-96.png', lang: 'tr',
    tag: v.etiket || 'kt', renotify: true, data: { git: /^#[a-z]+$/.test(v.git || '') ? v.git : '#ozet' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const git = (e.notification.data && e.notification.data.git) || '#ozet';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    const c = L.find(x => { const u = new URL(x.url); return u.pathname === '/' || u.pathname === '/index.html'; });
    if (c) { c.postMessage({ git }); return c.focus(); }
    return self.clients.openWindow('/' + git);
  }));
});
