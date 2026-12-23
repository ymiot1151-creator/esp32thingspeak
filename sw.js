const CACHE_NAME = 'esp32-thingspeak-pwa-v4'; // 升級版本號，強制瀏覽器清除舊快取並載入新版 index.html
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png'
];

// 安裝 Service Worker：快取新版核心靜態檔案並立即接管
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(CORE_ASSETS);
    })
  );
  self.skipWaiting();
});

// 啟用 Service Worker：自動刪除舊版快取 (v1 / v2 / v3)
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// 攔截請求：ThingSpeak API 強制走網路，其餘核心檔案支援離線快取優先
self.addEventListener('fetch', event => {
  const url = event.request.url;
  if (url.includes('api.thingspeak.com')) {
    event.respondWith(fetch(event.request));
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request);
    })
  );
});