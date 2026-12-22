const CACHE_NAME = 'my-game-offline-v1';
const FILES_TO_CACHE = [
  './',
  './index.html',
  './game.js',
  './bgm.mp3'
];

// पहली बार खोलने पर सारी फ़ाइलें फोन में सेव करें
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// नेट बंद होने पर सेव की हुई फ़ाइलें दिखाएँ
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
