// Pages: network first, so they're always current, falling back to the last copy when offline.
// Icons, fonts and header photos (named by their content): from the cache once fetched.
// Icons keep their names, so a new icon needs a new CACHE name; older caches are dropped on activation.
const CACHE = 'community-calendars-v2'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  const fixed = url.pathname.includes('/icons/') || url.pathname.includes('/headers/') || url.host.endsWith('fonts.googleapis.com') || url.host.endsWith('fonts.gstatic.com')
  if (url.origin !== location.origin && !fixed) return
  e.respondWith((async () => {
    const cache = await caches.open(CACHE)
    if (fixed) {
      const hit = await cache.match(req)
      if (hit) return hit
    }
    try {
      const res = await fetch(req)
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone())
      return res
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true })
      if (hit) return hit
      throw err
    }
  })())
})
