/* ------------------------------------------------------------------
   لوحة التاجر — بتشتغل على جهاز التاجر (localStorage).
   مفيش سيرفر لسه: المحل والمنتجات والطلبات محفوظين عنده، وبيقدروا
   ياخدوا نسخة JSON أو نص جاهز يبعتوه.
------------------------------------------------------------------ */
var MERCHANT = (function () {
  var SHOP_KEY = 'lawn.shop.v1';
  var PROD_KEY = 'lawn.shop.products.v1';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(x) { return String(x).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function money(n) {
    var v = Number(n || 0).toFixed(2).split('.');
    v[0] = v[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return v.join('.');
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function mask(p) { var d = String(p || '').replace(/\D/g, ''); return d.length < 7 ? '' : d.slice(0, 4) + '•••' + d.slice(-3); }

  var ORD_KEY = 'lawn.merchant.orders.v1';
  var OST = { new: 'جديد', confirmed: 'اتأكد', delivered: 'اتسلم', canceled: 'اتلغى' };

  function morders() { try { return JSON.parse(localStorage.getItem(ORD_KEY) || '[]'); } catch (e) { return []; } }
  function saveMorders(l) { localStorage.setItem(ORD_KEY, JSON.stringify(l)); }

  function shop() { try { return JSON.parse(localStorage.getItem(SHOP_KEY) || 'null'); } catch (e) { return null; } }
  function saveShop(s) { localStorage.setItem(SHOP_KEY, JSON.stringify(s)); }
  function products() { try { return JSON.parse(localStorage.getItem(PROD_KEY) || '[]'); } catch (e) { return []; } }
  function saveProducts(l) { localStorage.setItem(PROD_KEY, JSON.stringify(l)); }

  function dealsFor(s) {
    if (!s) return [];
    try {
      var all = JSON.parse(localStorage.getItem('lawn.deals.v1') || '[]');
      var n = (s.name || '').trim();
      if (!n) return [];
      return all.filter(function (d) { return (d.storeName || '').trim() === n; });
    } catch (e) { return []; }
  }

  function shopForm() {
    var s = shop() || {};
    var kinds = Object.keys(LAWN.rates).map(function (k) {
      return '<option value="' + k + '"' + (s.kind === k ? ' selected' : '') + '>' + LAWN.rates[k].ar + '</option>';
    }).join('');
    return '<article class="store"><div class="store-top"><div class="store-name">' + (s.name ? 'محلي: ' + esc(s.name) : 'سجّل محلك') + '</div>' +
      (s.name ? '<div class="badges"><span class="badge ok">' + esc(LAWN.rates[s.kind] ? LAWN.rates[s.kind].ar : '') + '</span></div>' : '') + '</div>' +
      '<label class="fld">اسم المحل<input id="shName" type="text" value="' + esc(s.name || '') + '" placeholder="مثال: محل النور للملابس"></label>' +
      '<label class="fld">نوع النشاط<select id="shKind">' + kinds + '</select></label>' +
      '<label class="fld">المدينة<input id="shCity" type="text" value="' + esc(s.city || '') + '" placeholder="القاهرة"></label>' +
      '<label class="fld">رقم التواصل (بيتحفظ على جهازك، وبيظهر مقنّع في البطاقة' + (s.phone ? ': ' + esc(mask(s.phone)) : '') + ')<input id="shPhone" type="tel" value="' + esc(s.phone || '') + '" placeholder="01xxxxxxxxx"></label>' +
      '<div class="deal-acts"><button class="chip" id="shSave">احفظ المحل</button>' +
      (s.name ? '<button class="chip" id="shShare">انسخ بطاقة المحل</button>' : '') + '</div>' +
      '<p class="mk-src">النسبة اللي هتظهر في بطاقتك: ' + (LAWN.rates[s.kind] || LAWN.rates.retail).pct + '% من قيمة الصفقة. الرقم مقنّع في العرض، ومش بيتبعت لأي مكان.</p>' +
      '</article>';
  }

  function productForm() {
    var cats = [['men', 'رجالي'], ['women', 'حريمي'], ['kids', 'أطفال'], ['unisex', 'للجنسين']].map(function (c) {
      return '<option value="' + c[0] + '">' + c[1] + '</option>';
    }).join('');
    return '<article class="store"><div class="store-top"><div class="store-name">منتج جديد</div></div>' +
      '<label class="fld">اسم المنتج<input id="pName" type="text" placeholder="تيشيرت قطن أبيض"></label>' +
      '<label class="fld">السعر بالجنيه<input id="pPrice" type="number" min="0" step="0.5" placeholder="350"></label>' +
      '<label class="fld">الفئة<select id="pCat">' + cats + '</select></label>' +
      '<label class="fld">المقاسات (بفاصلة)<input id="pSizes" type="text" placeholder="S, M, L, XL"></label>' +
      '<label class="fld">ملاحظة قصيرة<input id="pNote" type="text" placeholder="قطن ١٠٠% — متوفر ٢٠ قطعة"></label>' +
      '<div class="deal-acts"><button class="chip" id="pAdd">أضف المنتج</button></div></article>';
  }

  function productCard(p) {
    var cat = { men: 'رجالي', women: 'حريمي', kids: 'أطفال', unisex: 'للجنسين' }[p.cat] || '';
    return '<article class="store" data-pid="' + esc(p.id) + '"><div class="store-top"><div class="store-name">' + esc(p.name) + '</div>' +
      '<div class="badges"><span class="badge">' + esc(cat) + '</span></div></div>' +
      '<p class="price"><b>' + money(p.price) + ' جنيه</b></p>' +
      (p.sizes ? '<p class="cats">المقاسات: ' + esc(p.sizes) + '</p>' : '') +
      (p.note ? '<p class="ship">' + esc(p.note) + '</p>' : '') +
      '<div class="deal-acts"><button class="chip" data-pdel="' + esc(p.id) + '">امسح</button></div></article>';
  }

  function ordersBlock(s) {
    var ds = dealsFor(s);
    if (!s || !s.name) return '<p class="mk-src">سجّل اسم محلك الأول عشان الطلبات تتربط بيه.</p>';
    if (!ds.length) return '<p class="note-ok">مفيش طلبات مربوطة بالمحل ده لسه. الطلب بيتسجل في قسم «الصفقات» في صفحة المتاجر، ولما تكتب اسم المحل في خانة «اسم المتجر» بيظهر هنا.</p>';
    var total = 0, paid = 0;
    ds.forEach(function (d) { total += Number(d.total) || 0; if (d.status === 'done') paid += Number(d.total) || 0; });
    return '<p class="ship">عدد الطلبات: <b>' + ds.length + '</b> — إجمالي القيمة: <b>' + money(total) + ' جنيه</b> — المكتمل: <b>' + money(paid) + ' جنيه</b></p>' +
      '<table class="tbl"><thead><tr><th>الطلب</th><th>القطعة</th><th>القيمة</th><th>الحالة</th></tr></thead><tbody>' +
      ds.map(function (d) {
        var st = LAWN.dealStatus[d.status] || LAWN.dealStatus.draft;
        return '<tr><td class="mono" dir="ltr">' + esc(d.id) + '</td><td>' + esc(d.item || '') + '</td><td>' + money(d.total) + ' ج</td><td>' + st.ar + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  function orderForm() {
    return '<article class="store"><div class="store-top"><div class="store-name">سجّل طلب بكوده</div><span class="badge">من رسالة الواتساب</span></div>' +
      '<p class="mk-src">الزبون بيبعت لك رسالة فيها سطر «كود الطلب: LW-…». حط الكود والإجمالي هنا، والطلب يتحفظ عندك على الجهاز.</p>' +
      '<label class="fld">كود الطلب<input id="oCod" type="text" dir="ltr" placeholder="LW-1812-W6XG" style="unicode-bidi:isolate"></label>' +
      '<label class="fld">الإجمالي (جنيه)<input id="oTot" type="number" inputmode="decimal" min="0" step="0.01" placeholder="1900"></label>' +
      '<label class="fld">القطعة (اختياري)<input id="oItem" type="text" placeholder="تيشيرت L ×2 + جاكيت XL"></label>' +
      '<label class="fld">اسم الزبون (اختياري)<input id="oWho" type="text" placeholder="زي ما هو في الرسالة"></label>' +
      '<div class="deal-acts"><button class="chip" id="oAdd">سجّل الطلب</button></div></article>';
  }

  function ordersList(s) {
    var os = morders();
    var pct = (LAWN.rates[(s && s.kind) || 'retail'] || { pct: 0 }).pct;
    if (!os.length) return '<p class="note-ok">مفيش طلبات متسجلة لسه. أول كود تجيلك في رسالة، سجّله فوق.</p>';
    var sum = 0, done = 0;
    os.forEach(function (o) { sum += Number(o.total) || 0; if (o.st === 'delivered') done += Number(o.total) || 0; });
    var fee = done * pct / 100;
    return '<p class="ship">عدد الطلبات: <b>' + os.length + '</b> — الإجمالي: <b>' + money(sum) + ' جنيه</b> — المسلَّم: <b>' + money(done) + ' جنيه</b></p>' +
      '<div class="note-ok">نسبة الموقع على المسلَّم (' + pct + '%): <b>' + money(fee) + ' جنيه</b> — مستحقة تتسدد بعد تأكيد الاستلام. مفيش تحصيل تلقائي على الموقع.</div>' +
      '<table class="tbl"><thead><tr><th>الكود</th><th>القطعة</th><th>الإجمالي</th><th>الحالة</th><th></th></tr></thead><tbody>' +
      os.map(function (o) {
        var acts = '';
        if (o.st === 'new') acts = '<button class="chip" data-ost="confirmed" data-oid="' + esc(o.code) + '">اتأكد</button>';
        else if (o.st === 'confirmed') acts = '<button class="chip" data-ost="delivered" data-oid="' + esc(o.code) + '">اتسلم</button>';
        if (o.st === 'new' || o.st === 'confirmed') acts += '<button class="chip" data-ost="canceled" data-oid="' + esc(o.code) + '">اتلغى</button>';
        return '<tr><td class="mono" dir="ltr">' + esc(o.code) + '</td><td>' + esc(o.item || '—') + (o.who ? '<br><span class="mk-src">' + esc(o.who) + '</span>' : '') + '</td><td dir="ltr">' + money(o.total) + '</td><td>' + (OST[o.st] || o.st) + '</td><td class="deal-acts" style="margin:0">' + acts + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  function shareText(s) {
    var ps = products();
    var L = ['بطاقة محل — كنز الملابس'];
    L.push('المحل: ' + (s.name || ''));
    L.push('النوع: ' + (LAWN.rates[s.kind] ? LAWN.rates[s.kind].ar : ''));
    if (s.city) L.push('المدينة: ' + s.city);
    L.push('المنتجات (' + ps.length + '):');
    ps.forEach(function (p) { L.push('- ' + p.name + ' — ' + money(p.price) + ' جنيه' + (p.sizes ? ' — مقاسات: ' + p.sizes : '')); });
    L.push('— مفيش أسعار أو بيانات من عندنا: البطاقة دي كتبها صاحب المحل.');
    return L.join('\n');
  }

  var root;
  function render() {
    if (!root) return;
    var s = shop();
    var ps = products();
    root.innerHTML =
      '<div class="mk-bad" style="font-size:12.5px">اللوحة دي بتشتغل على جهازك انت: المحل والمنتجات والطلبات محفوظين في المتصفح، ومفيش سيرفر لسه. خد نسخة JSON أو ابعت بطاقة المحل، وأول ما الباك إند يتفتح نفس الشاشة هتقرأ من السيرفر.</div>' +
      shopForm() +
      '<div class="toolbar"><span class="count">' + (ps.length ? ps.length + ' منتج' : 'مفيش منتجات') + '</span>' +
      '<span class="deal-acts" style="margin:0">' +
      '<button class="chip" id="pExport">نزّل نسخة JSON</button>' +
      (ps.length ? '<button class="chip" id="pCopyAll">انسخ كل المنتجات</button>' : '') +
      '</span></div>' +
      productForm() +
      ps.map(productCard).join('') +
      '<h2 style="font-size:17px;margin:16px 0 6px">طلبات المحل (بالكود)</h2>' +
      orderForm() +
      ordersList(s) +
      '<h2 style="font-size:17px;margin:16px 0 6px">صفقات من سجل الصفقات</h2>' +
      ordersBlock(s);
  }

  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t.id === 'shSave') {
        var s = shop() || {};
        s.name = (document.getElementById('shName') || {}).value || '';
        s.kind = (document.getElementById('shKind') || {}).value || 'retail';
        s.city = (document.getElementById('shCity') || {}).value || '';
        s.phone = (document.getElementById('shPhone') || {}).value || '';
        s.savedAt = new Date().toISOString();
        saveShop(s); render();
      }
      if (t.id === 'shShare') {
        var txt = shareText(shop() || {});
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { t.textContent = 'اتنسخت ✓'; }, function () { alert(txt); }); else alert(txt);
      }
      if (t.id === 'pAdd') {
        var name = (document.getElementById('pName') || {}).value || '';
        var price = Number((document.getElementById('pPrice') || {}).value);
        if (!name || !isFinite(price) || price <= 0) { alert('اكتب اسم المنتج وسعره.'); return; }
        var l = products();
        l.push({
          id: 'P-' + Date.now().toString(36),
          name: name.slice(0, 80), price: price,
          cat: (document.getElementById('pCat') || {}).value || 'unisex',
          sizes: ((document.getElementById('pSizes') || {}).value || '').slice(0, 40),
          note: ((document.getElementById('pNote') || {}).value || '').slice(0, 120),
          at: new Date().toISOString()
        });
        saveProducts(l); render();
      }
      var del = t.getAttribute && t.getAttribute('data-pdel');
      if (del) {
        if (!confirm('تمسح المنتج؟')) return;
        saveProducts(products().filter(function (p) { return p.id !== del; })); render();
      }
      if (t.id === 'oAdd') {
        var code = ((document.getElementById('oCod') || {}).value || '').trim().toUpperCase();
        var tot = Number((document.getElementById('oTot') || {}).value);
        if (!/^LW-\d{4}-[A-Z0-9]{4}$/.test(code)) { alert('الكود بالشكل ده: LW-1812-W6XG'); return; }
        if (!isFinite(tot) || tot <= 0) { alert('اكتب إجمالي الطلب بالجنيه.'); return; }
        var l = morders();
        if (l.some(function (o) { return o.code === code; })) { alert('الكود ده متسجل قبل كده.'); return; }
        l.unshift({ code: code, total: tot, st: 'new', at: new Date().toISOString(),
          item: ((document.getElementById('oItem') || {}).value || '').slice(0, 80),
          who: ((document.getElementById('oWho') || {}).value || '').slice(0, 40) });
        saveMorders(l); render();
      }
      var ost = t.getAttribute && t.getAttribute('data-ost');
      if (ost) {
        var oid = t.getAttribute('data-oid');
        saveMorders(morders().map(function (o) { return o.code === oid ? { code: o.code, total: o.total, st: ost, at: o.at, item: o.item, who: o.who } : o; }));
        render();
      }
      if (t.id === 'pExport') {
        var blob = new Blob([JSON.stringify({ shop: shop(), products: products() }, null, 1)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'shop.json';
        a.click();
        URL.revokeObjectURL(a.href);
      }
      if (t.id === 'pCopyAll') {
        var txt2 = products().map(function (p) { return p.name + ' — ' + money(p.price) + ' جنيه' + (p.sizes ? ' — ' + p.sizes : ''); }).join('\n');
        if (navigator.clipboard) navigator.clipboard.writeText(txt2).then(function () { t.textContent = 'اتنسخت ✓'; }, function () { alert(txt2); }); else alert(txt2);
      }
    });
  }

  return { start: function (el) { root = el; bind(); render(); } };
})();
