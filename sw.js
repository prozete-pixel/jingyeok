// 진격의 전투기 오프라인 캐시.
// 게임 파일을 고친 뒤 다시 올릴 때는 아래 버전 숫자를 올려 주세요 (예: v3 → v4).
const CACHE = 'jingyeok-v3';
const CORE = ['./', './index.html', './manifest.webmanifest', './sw.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('jingyeok-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  // 저장된 파일을 먼저 쓰고, 인터넷이 되면 뒤에서 새 버전을 받아 둔다.
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, {ignoreSearch: true}) ||
      (r.mode === 'navigate' ? await c.match('./index.html') : undefined);
    const net = fetch(r).then(res => {
      if (res && res.ok && new URL(r.url).origin === location.origin) c.put(r, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
