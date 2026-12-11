// PostTracker V3.6: online-only, do not retain old app or SDK responses.
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil((async()=>{
  for (const key of await caches.keys()) if(key.startsWith('posttracker-')) await caches.delete(key);
  await self.clients.claim();
})()));
