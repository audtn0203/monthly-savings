// 저장해 둔 화면을 먼저 보여주고, 인터넷이 되면 뒤에서 새 버전을 받아 다음 실행 때 적용한다.
// 입력한 금액은 여기서 다루지 않는다. 기기의 localStorage에만 있다.
const CACHE = 'gagyebu-app-v1';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('gagyebu-app-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const key = request.mode === 'navigate' ? './' : request;
  const fresh = caches.open(CACHE).then(async cache => {
    const res = await fetch(request, { cache: 'no-cache' });
    if (res.ok) await cache.put(key, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
