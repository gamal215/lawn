/* كاش بيشتغل أوفلاين — من غير نت الصفحات والأقسام بتفتح من الجهاز.
   القاعدة: أي حاجة ثابتة تتخزن محليًا، واللي بيتغير (أسعار/طلبات) بيتجاب من الشبكة
   ولو النت قطع بيرجع لآخر نسخة محفوظة مع تاريخها.
   التخزين محدود: صور المنتجات بيتحفظ منها آخر ٤٠ صورة بس (حوالي ١–٢ ميجا)،
   وأي كاش قديم بيتمسح عند التحديث. */
var CACHE = 'lawn-v11';
var IMG_CACHE = 'lawn-img-v2';
var IMG_LIMIT = 40;
var SHELL = [
  './', './stores/', './style.css',
  './stores/config.js', './stores/app.js', './stores/content.js', './stores/trade.js',
  './stores/import.js', './stores/data-b2b.js', './stores/support.js', './stores/market.js',
  './stores/deals.js', './stores/shops.js', './stores/customers.js', './stores/reputation.js',
  './stores/import-calc.js', './stores/market.json', './stores/health.json',
  './stores/shop/', './stores/shop/shop.js',
  './stores/track/', './stores/merchant/', './stores/merchant.js',
  './stores.js', './stores-global.js', './manifest.webmanifest', './img/icon-192.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== IMG_CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* بيسيب آخر ٤٠ صورة بس عشان مساحة الموبايل */
function trimImages() {
  return caches.open(IMG_CACHE).then(function (c) {
    return c.keys().then(function (keys) {
      if (keys.length <= IMG_LIMIT) return;
      return Promise.all(keys.slice(0, keys.length - IMG_LIMIT).map(function (k) { return c.delete(k); }));
    });
  }).catch(function () {});
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);

  /* صور المنتجات (KV): الكاش الأول — الصورة مش بتتغير لنفس المنتج */
  if (u.pathname.indexOf('/api/img/') === 0) {
    e.respondWith(caches.open(IMG_CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (r) {
          /* صور cross-origin بترجع opaque (status 0)، فبنقبلها بالشرط ده */
          if (r && (r.ok || r.type === 'opaque')) { var cp = r.clone(); c.put(req, cp).then(trimImages); }
          return r;
        });
      });
    }).catch(function () { return fetch(req); }));
    return;
  }

  /* كتالوج المحل وحالة الطلب: الشبكة الأول، ولو النت قطع نرجع لآخر نسخة */
  if (u.pathname.indexOf('/api/') === 0) {
    e.respondWith(fetch(req).then(function (r) {
      if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); }
      return r;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        return new Response(JSON.stringify({ error: 'مفيش نت دلوقتي، ومعندناش نسخة محفوظة من البيانات دي.' }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8' } });
      });
    }));
    return;
  }

  if (u.origin !== location.origin) return;

  /* صفحات HTML: الشبكة الأول (عشان أي تعديل يوصل فورًا)، والكاش وقت انقطاع النت بس */
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) {
      if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); }
      return r;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('./stores/'); });
    }));
    return;
  }

  /* ملفات الأسعار والصحة: الشبكة الأول مع رجوع للكاش */
  if (/(market|health)\.json$/.test(u.pathname)) {
    e.respondWith(fetch(req).catch(function () { return caches.match(req); }));
    return;
  }

  /* الباقي (سكربتات/ستايل): الكاش الأول عشان يفتح بسرعة أوفلاين */
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (r) {
      if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return r;
    });
  }));
});
