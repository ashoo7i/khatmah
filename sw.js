const CACHE_NAME = 'khatmah-offline-v1';
const ASSETS = [
  './',
  './index.html',
  './config.js',
  './icon.png'
];

// حفظ ملفات التطبيق الأساسية عند التثبيت
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// تنظيف الكاش القديم عند التحديث
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// محاولة الجلب من النت أولاً، وإذا انقطع يعرض النسخة المحفوظة
self.addEventListener('fetch', e => {
  // تجاهل طلبات Supabase حتى لا تتأثر المزامنة أو الدردشة
  if (e.request.method !== 'GET' || e.request.url.includes('supabase.co')) return;

  e.respondWith(
    fetch(e.request)
      .then(res => {
        const resClone = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(e.request, resClone));
        return res;
      })
      .catch(() => caches.match(e.request).then(res => res || caches.match('./index.html')))
  );
});

// الإشعارات كما هي تماماً
self.addEventListener('push', e =>
  e.waitUntil(
    self.registration.showNotification('ختمة', {
      body: e.data ? e.data.text() : 'وردك ينتظرك',
      dir: 'rtl',
      lang: 'ar',
      silent: false,
      vibrate: [200, 100, 200]
    })
  )
);

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window' }).then(c => (c[0] ? c[0].focus() : clients.openWindow('./')))
  );
});
