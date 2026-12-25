/* ------------------------------------------------------------------
   محلات على المنصة — بيانات المحلات والمنتجات.
   الطلب بيتبعت على واتساب المحل، والدفع عند الاستلام.
   مفيش دفع أونلاين هنا خالص، ومفيش رقم شخصي في الملف ده.

   wa:  رقم واتساب المحل بالصيغة الدولية من غير + (مثال 2010…).
        null معناها إن المحل لسه مش موفّر رقم، فالرسالة بتتفتح
        جاهزة في واتساب والزبون بيختار المحل من عنده.
   ------------------------------------------------------------------ */
var SHOPS = [
  {
    id: 'demo',
    name: 'محل لون',
    demo: true,
    city: 'الجيزة',
    wa: null,
    lead: 'محل تجريبي عشان تشوف الشكل النهائي للمتجر: منتجات بصورة ومقاس وسعر، سلة، وطلب بيتبعت على واتساب. الأسعار والمقاسات هنا للعرض — صاحب المحل هو اللي بيحددها.',
    pay: 'cod',
    products: [
      {
        id: 'tee-white', name: 'تيشيرت قطن تقيل', price: 450,
        img: 'tee-white', sizes: ['S', 'M', 'L', 'XL'], color: 'أبيض',
        note: 'قطن تقيل، مش شفاف.'
      },
      {
        id: 'shirt-linen', name: 'قميص كتان', price: 720,
        img: 'shirt-linen', sizes: ['S', 'M', 'L', 'XL'], color: 'أوف وايت',
        note: 'كتان، مش مكوي زيادة.'
      },
      {
        id: 'denim-jacket', name: 'جاكيت جينز', price: 1450,
        img: 'denim-jacket', sizes: ['M', 'L', 'XL'], color: 'أزرق غامق',
        note: 'غامق، مش مغسول بزيادة.'
      }
    ]
  }
];

function shopById(id) {
  for (var i = 0; i < SHOPS.length; i++) if (SHOPS[i].id === id) return SHOPS[i];
  return null;
}

/* فلوس بالنظام اللاتيني: 1,450.00 */
function shopMoney(n) {
  var s = (Math.round(n * 100) / 100).toFixed(2);
  var p = s.split('.');
  p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return p[0] + '.' + p[1];
}

function shopEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* لينك واتساب: بالمحل لو عنده رقم، وإلا رسالة جاهزة والزبون بيختار. */
function shopWaLink(shop, text) {
  var num = shop && shop.wa ? String(shop.wa).replace(/[^\d]/g, '') : '';
  return 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
}

/* كارت المحل في قسم «محلات المنصة» */
function shopsCardsHtml() {
  return SHOPS.map(function (s) {
    var min = Math.min.apply(null, s.products.map(function (p) { return p.price; }));
    return '<article class="store">' +
      '<div class="store-top"><b>' + shopEsc(s.name) + '</b>' +
      (s.demo ? '<span class="badge" style="white-space:nowrap">تجريبي</span>' : '') +
      '<span class="badge" style="white-space:nowrap">الدفع عند الاستلام</span></div>' +
      '<p>' + shopEsc(s.city) + ' · ' + s.products.length + ' منتج · يبدأ من ' +
      '<span dir="ltr" style="unicode-bidi:isolate">' + shopMoney(min) + '</span> جنيه</p>' +
      '<a class="go" href="shop/?s=' + encodeURIComponent(s.id) + '">افتح المحل</a>' +
      '</article>';
  }).join('');
}

/* محلات المنصة الحقيقية: بتتجاب من السيرفر، وبس اللي صاحبها فعّل الظهور العلني.
   اللي بيتعرض: اسم المحل، المدينة، عدد المنتجات، أقل سعر. مفيش أي بيانات عن صاحب المحل. */
var LAWN_API = 'https://lawn-api.becky-assistant.workers.dev';

function realShopCardsHtml(list, count) {
  if (!list.length) return '';
  var head = count ? '<p class="sec-lead" style="margin:10px 0 6px">محلات حقيقية على المنصة (' + count + ')</p>' : '';
  return head +
    list.map(function (s) {
      var n = Number(s.n || 0), min = Number(s.min_price || 0);
      return '<article class="store">' +
        '<div class="store-top"><b>' + shopEsc(s.name) + '</b>' +
        '<span class="badge" style="white-space:nowrap">الدفع عند الاستلام</span></div>' +
        '<p>' + (s.city ? shopEsc(s.city) + ' · ' : '') + n + ' منتج' +
        (n ? ' · يبدأ من <span dir="ltr" style="unicode-bidi:isolate">' + shopMoney(min) + '</span> جنيه' : '') + '</p>' +
        '<a class="go" href="shop/?s=' + encodeURIComponent(s.id) + '">افتح المحل</a>' +
        '</article>';
    }).join('');
}

(function () {
  function boot() {
    var el = document.getElementById('shopsList');
    if (!el) return;
    el.innerHTML = shopsCardsHtml();
    function loadPage(page, append) {
      fetch(LAWN_API + '/api/shops?page=' + page, { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var list = (j && j.shops) || [];
          var html = realShopCardsHtml(list, append ? 0 : list.length);
          var old = document.getElementById('dirMore');
          if (old) old.remove();
          if (html) el.insertAdjacentHTML(append ? 'beforeend' : 'afterbegin', html);
          if (j && j.has_more) {
            var b = document.createElement('div');
            b.id = 'dirMore';
            b.className = 'deal-acts';
            b.innerHTML = '<button class="chip" id="dirMoreBtn">محلات أكتر</button>';
            el.appendChild(b);
            b.querySelector('button').addEventListener('click', function () { loadPage(page + 1, true); });
          }
        })
        .catch(function () {});
    }
    loadPage(1, false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
