// 우리 냥이마을 service worker — 저장본으로 바로 켜고, 뒤에서 새 파일을 받아 둡니다. (새 버전은 앱이 version.json을 보고 다시 불러옵니다)
const V = 'nyang-v2';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './vendor/firebase-app-compat.js', './vendor/firebase-database-compat.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/download/') || u.pathname.endsWith('version.json')) return;
  const nav = req.mode === 'navigate';
  const key = nav ? './index.html' : req;
  const net = fetch(req).then(r => { if (r && r.ok) { const copy = r.clone(); caches.open(V).then(c => c.put(key, copy)); } return r; });
  e.respondWith(caches.match(key, { ignoreSearch: nav }).then(hit => {
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(() => caches.match('./index.html'));
  }));
});
