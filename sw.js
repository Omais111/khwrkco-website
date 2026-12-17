/* Khurak Co service worker.
   Its only jobs are: make the site installable, and keep it usable when the
   phone drops off the network for a moment — which in Nowshera it does.

   The cache name carries a version. Change CACHE when you change any file in
   SHELL, or an installed phone will go on serving the old copy. Everything
   else is network-first, so a normal edit to index.html still shows up on the
   next visit without touching this file.                                   */
var CACHE = 'khurak-v6';   /* v6: the Android app page */

/* Only things that rarely change and are needed to draw a first screen. */
var SHELL = [
  '/',
  '/styles.css',
  '/nav.js',
  '/menu.js',
  '/logo-mark.svg',
  '/app-icons/icon-192.png',
  '/manifest.webmanifest',
  '/cafe',
  '/app',
  '/offline'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      /* addAll fails the whole install if one file 404s; this does not. */
      return Promise.all(SHELL.map(function (u) {
        return c.add(u).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   /* fonts, nothing else */
  if (url.pathname.indexOf('/mcp') === 0) return;    /* never cache the API  */
  /* the APK is 65 KB and must always be the newest one; and a cached copy
     of an app installer is the one thing nobody wants served stale */
  if (/\.apk$/.test(url.pathname)) return;

  /* Network first, so a price change is live on the next visit. The cache is
     the fallback, and the offline page the fallback of last resort. */
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('/offline');
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
