// PostTracker service worker: offline app shell + cached Firebase SDK. Bump V on every release.
const V = 'posttracker-v3.4';
const SHELL = ['./', './index.html', './admin/index.html', './firebase-config.js', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('posttracker-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.pathname.startsWith('/__/')) return;               // Firebase auth handler must hit the network
  const sameOrigin = u.origin === location.origin, sdk = u.hostname === 'www.gstatic.com';
  if (!sameOrigin && !sdk) return;                         // Firestore/Auth API calls are never cached here
  if (r.mode === 'navigate' || sameOrigin) {               // network first, fall back to cache when offline
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })
      .catch(() => {if(r.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/firebase-config.js')) return new Response('PostTracker requires an internet connection. Reconnect and reopen the app.',{status:503,headers:{'Content-Type':'text/plain'}});return caches.match(r, {ignoreSearch:true}).then(m=>m||Response.error());}));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })));  // SDK files: cache first
});
