// Service worker for the installable contractor app ("Add shortcut" / Add to Home Screen).
// It caches nothing: every request goes to the network, so data is always live.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

// Samsung Internet (and older Chromium browsers) only offer "Install app" when the service
// worker handles page loads. Pages still always come straight from the network.
self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return
  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response('<!doctype html><meta name="viewport" content="width=device-width"><p style="font-family:sans-serif;padding:24px">You are offline. Check your internet connection and try again.</p>', {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }),
    ),
  )
})

// Shows app notifications on the phone's notification shade, even when the app is closed.
self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { body: event.data ? event.data.text() : '' }
  }
  const title = data.title || 'Rajdhani Connects'
  // Every notification gets its own tag and always alerts (sound / vibration), so a new message is
  // never added silently. Whether Android also shows it as a pop-up on top of the screen (like
  // WhatsApp) is the phone's "Pop on screen" setting for this app; the Profile page explains it.
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || '',
      // The app logo (follows the logo uploaded in App Content Control).
      icon: '/brand-icon/192',
      // Small white status-bar icon; Android tints it (a full-colour picture shows as a grey square).
      badge: '/icons/badge-96.png',
      tag: data.tag || `rc-${Date.now()}`,
      renotify: true,
      silent: false,
      vibrate: [200, 100, 200],
      timestamp: Date.now(),
      data: { url: data.url || '/contractor/notifications' },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(event.notification.data?.url || '/contractor/notifications', self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      for (const client of windows) {
        if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
          return client.focus().then((focused) => (focused && 'navigate' in focused ? focused.navigate(target) : focused))
        }
      }
      return self.clients.openWindow(target)
    }),
  )
})
