// کار آفلاین: همه فایل‌های برنامه ذخیره می‌شوند (درخواست‌های آنلاین به سرویس‌های دیگر دست نمی‌خورند)
const CACHE = 'rusyar-v2';
const FILES = [
  './',
  'css/app.css',
  'fonts/Vazirmatn.woff2',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon.ico',
  'icons/icon.svg',
  'icons/maskable-512.png',
  'icons/maskable.svg',
  'index.html',
  'js/app.js',
  'js/data.js',
  'js/games.js',
  'js/data/alphabet.js',
  'js/data/lessons1.js',
  'js/data/lessons2.js',
  'js/data/lessons3.js',
  'js/i18n.js',
  'js/quiz.js',
  'js/speech.js',
  'js/store.js',
  'js/sync.js',
  'js/tutor.js',
  'js/ui.js',
  'js/lib/anthropic.mjs',
  'manifest.webmanifest',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('rusyar-v') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('./'))));
});
