// PWA Service Worker：只缓存带 hash 的静态资源，让桌面图标冷启动更快。
// 刻意不碰 HTML 与 /api/* —— 数据必须每次都从 D1 实时读取，缓存会导致喂奶记录显示旧值。
const CACHE = 'baby-tracker-static-v1'

self.addEventListener('install', e => e.waitUntil(self.skipWaiting()))

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', e => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return
  if (!url.pathname.startsWith('/assets/')) return

  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit
      return fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then(c => c.put(req, copy))
        }
        return res
      })
    })
  )
})
