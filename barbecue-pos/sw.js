/**
 * Service Worker - Cache First 策略
 * 确保离线可用
 */
const CACHE_NAME = 'bbq-pos-v1';
const ASSETS = [
  './',
  './index.html',
  './history.html',
  './css/style.css',
  './js/menu.js',
  './js/storage.js',
  './js/cart.js',
  './js/bluetooth.js',
  './js/export.js',
  './js/app.js',
  './manifest.json'
];

// 安装：预缓存所有资源
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch((err) => {
        console.warn('SW: 部分资源缓存失败', err);
      });
    })
  );
  self.skipWaiting();
});

// 激活：清理旧缓存
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// 请求拦截：Cache First
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      // 缓存命中：直接返回
      if (cached) return cached;

      // 缓存未命中：网络请求并缓存
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, clone);
        });
        return response;
      }).catch(() => {
        // 离线且无缓存：返回空响应
        return new Response('', { status: 408 });
      });
    })
  );
});