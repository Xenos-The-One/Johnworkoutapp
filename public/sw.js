// CPPS Tracker — service worker.
// Strategy:
//   • On install, precache an offline shell (index + manifest + favicon)
//     so the app boots even with no network on first launch after install.
//   • Runtime: stale-while-revalidate for same-origin GETs.
//   • Navigation fallback: return cached index.html when offline so SPA
//     deep links (/progress, /settings, etc) still resolve.

const VERSION = 'v3-2026-05-30'
const SHELL_CACHE = `cpps-shell-${VERSION}`
const RUNTIME_CACHE = `cpps-runtime-${VERSION}`

const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(cache => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== SHELL_CACHE && k !== RUNTIME_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  const sameOrigin = url.origin === self.location.origin

  // Navigation requests: try network, fall back to cached shell.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('/index.html'))
    )
    return
  }

  // Same-origin assets: stale-while-revalidate.
  if (sameOrigin) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(cache =>
        cache.match(req).then(cached => {
          const fetchPromise = fetch(req).then(resp => {
            // Only cache OK responses (avoid caching 404s / opaque errors)
            if (resp && resp.ok) cache.put(req, resp.clone())
            return resp
          }).catch(() => cached) // offline → return cached even if stale
          return cached || fetchPromise
        })
      )
    )
    return
  }

  // Cross-origin (Google Fonts, etc): cache-first with background update.
  event.respondWith(
    caches.open(RUNTIME_CACHE).then(cache =>
      cache.match(req).then(cached => {
        const fetchPromise = fetch(req).then(resp => {
          if (resp && (resp.ok || resp.type === 'opaque')) cache.put(req, resp.clone())
          return resp
        }).catch(() => cached)
        return cached || fetchPromise
      })
    )
  )
})
