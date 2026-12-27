self.addEventListener('push', e => {
  const p = e.data ? e.data.json() : {};
  const d = p.data || p.notification || {};
  e.waitUntil(self.registration.showNotification(d.title || 'تحدي ٣٠ يوم', { body: d.body || '', dir: 'rtl', lang: 'ar', tag: 'reading' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(self.registration.scope));
});
