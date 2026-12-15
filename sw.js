/* كاش بسيط: الملفات الثابتة بتتخدم من الكاش، وملفات السوق بتتحدث من الشبكة الأول.
   أي طلب خارج الموقع (زي سعر الدولار) بيعدي للشبكة عادي. */
var CACHE = 'lawn-v5';
var SHELL = ['./', './stores/', './style.css', './stores/config.js', './stores/app.js', './stores/content.js', './stores/trade.js', './stores/import.js', './stores/data-b2b.js', './stores/market.js', './stores/deals.js', './stores/shops.js', './stores/shop/', './stores/customers.js', './stores/reputation.js', './stores.js', './stores-global.js', './manifest.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  /* صفحات HTML: الشبكة الأول (عشان أي تعديل يوصل فورًا)، والكاش وقت انقطاع النت بس. */
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(function (r) {
      if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); }
      return r;
    }).catch(function () { return caches.match(e.request); }));
    return;
  }
  var fresh = /(market|health)\.json$/.test(u.pathname);
  if (fresh) {
    e.respondWith(fetch(e.request).then(function (r) { return r; }).catch(function () { return caches.match(e.request); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request).then(function (r) {
      if (r && r.ok && e.request.method === 'GET') { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
      return r;
    });
  }));
});
