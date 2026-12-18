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

  /* ---------- الاتصال بالسيرفر الحقيقي ---------- */
  var API = 'https://lawn-api.becky-assistant.workers.dev';
  var TKEY = 'lawn.api.token';
  function tok() { try { return localStorage.getItem(TKEY) || ''; } catch (e) { return ''; } }
  function setTok(t) { try { t ? localStorage.setItem(TKEY, t) : localStorage.removeItem(TKEY); } catch (e) {} }
  function api(path, opts) {
    opts = opts || {};
    var h = { 'content-type': 'application/json' };
    if (tok()) h.authorization = 'Bearer ' + tok();
    opts.headers = h;
    return fetch(API + path, opts).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j }; });
    });
  }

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

  function authBlock() {
    if (tok()) {
      return '<div class="toolbar"><span class="count">متصل بالسيرفر — الطلبات بتتقرا وتتحدث عليه</span>' +
        '<span class="deal-acts" style="margin:0"><button class="chip" id="apiOut">خروج</button></span></div>';
    }
    return '<article class="store"><div class="store-top"><div class="store-name">دخول التاجر</div><span class="badge">لازم للطلبات</span></div>' +
      '<p class="mk-src">الطلبات محفوظة على السيرفر. سجّل دخول بنفس إيميل المحل عشان تشوف طلباتك وتغيّر حالتها.</p>' +
      '<label class="fld">الإيميل<input id="aEmail" type="email" dir="ltr" autocomplete="username"></label>' +
      '<label class="fld">كلمة السر (٨ حروف على الأقل)<input id="aPass" type="password" autocomplete="current-password"></label>' +
      '<div class="deal-acts"><button class="chip" id="aLogin">دخول</button><button class="chip" id="aReg">حساب جديد</button></div>' +
      '<p class="mk-src" id="aMsg"></p></article>';
  }

  var STATUS = { new: 'جديد', confirmed: 'اتأكد', delivered: 'اتسلم', canceled: 'اتلغى' };

  function loadOrders() {
    var box = document.getElementById('apiOrders');
    if (!box) return;
    if (!tok()) { box.innerHTML = '<p class="note-ok">سجّل دخول عشان تشوف طلبات المحل من السيرفر.</p>'; return; }
    box.innerHTML = '<p class="mk-src">بجيب الطلبات…</p>';
    api('/api/shop-orders').then(function (r) {
      if (!r.ok) { box.innerHTML = '<p class="mk-bad">' + esc(r.j.error || 'مش قادر أجيب الطلبات') + '</p>'; return; }
      var d = r.j, rows = d.orders || [];
      var head = '<p class="ship">عدد الطلبات: <b>' + d.totals.count + '</b> — الإجمالي: <b>' + money(d.totals.sum) + ' جنيه</b> — المسلَّم: <b>' + money(d.totals.delivered) + ' جنيه</b></p>' +
        '<div class="note-ok">نسبة الموقع (' + d.pct + '%): <b>' + money(d.totals.commission) + ' جنيه</b> على المسلَّم — مستحقة تتسدد بعد التسليم، ومفيش تحصيل تلقائي على الموقع.</div>';
      if (!rows.length) { box.innerHTML = head + '<p class="note-ok">مفيش طلبات لسه. أول طلب من صفحة المحل بيظهر هنا على طول.</p>'; return; }
      box.innerHTML = head + rows.map(function (o) {
        var items = (o.items || []).map(function (i) { return i.name + (i.size ? ' (' + i.size + ')' : '') + ' ×' + i.qty; }).join(' · ');
        var acts = '';
        if (o.status === 'new') acts = '<button class="chip" data-ost="confirmed" data-code="' + esc(o.ref_code) + '">اتأكد</button>';
        else if (o.status === 'confirmed') acts = '<button class="chip" data-ost="delivered" data-code="' + esc(o.ref_code) + '">اتسلم</button>';
        if (o.status === 'new' || o.status === 'confirmed') acts += '<button class="chip" data-ost="canceled" data-code="' + esc(o.ref_code) + '">اتلغى</button>';
        return '<div class="oitem"><div class="oinfo">' +
          '<b dir="ltr" style="unicode-bidi:isolate;font-size:12.5px">' + esc(o.ref_code) + '</b>' +
          '<span><span dir="ltr" style="unicode-bidi:isolate">' + money(o.total) + '</span> جنيه · ' + (STATUS[o.status] || o.status) + '</span>' +
          '<span>' + esc(items) + '</span>' +
          (o.buyer_name ? '<span>' + esc(o.buyer_name) + (o.buyer_phone ? ' · ' + esc(o.buyer_phone) : '') + '</span>' : '') +
        '</div><div class="deal-acts" style="margin:0">' + acts + '</div></div>';
      }).join('');
    }).catch(function () {
      box.innerHTML = '<p class="mk-bad">مش قادر أوصل للسيرفر دلوقتي. جرّب تحديث الصفحة.</p>';
    });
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
      '<h2 style="font-size:17px;margin:16px 0 6px">طلبات المحل (من السيرفر)</h2>' +
      authBlock() +
      '<div id="apiOrders"></div>' +
      '<h2 style="font-size:17px;margin:16px 0 6px">صفقات من سجل الصفقات</h2>' +
      ordersBlock(s);
    loadOrders();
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
      if (t.id === 'aLogin' || t.id === 'aReg') {
        var em = ((document.getElementById('aEmail') || {}).value || '').trim();
        var pw = ((document.getElementById('aPass') || {}).value || '');
        var msg = document.getElementById('aMsg');
        if (!em || pw.length < 8) { msg.textContent = 'اكتب الإيميل وكلمة سر ٨ حروف على الأقل.'; return; }
        api(t.id === 'aReg' ? '/api/register' : '/api/login', { method: 'POST', body: JSON.stringify({ email: em, password: pw }) })
          .then(function (r) {
            if (!r.ok || !r.j.token) { msg.textContent = r.j.error || 'مش قادر أسجل الدخول'; return; }
            setTok(r.j.token); render();
          }).catch(function () { msg.textContent = 'مش قادر أوصل للسيرفر.'; });
      }
      if (t.id === 'apiOut') { setTok(''); render(); }
      var ost = t.getAttribute && t.getAttribute('data-ost');
      if (ost) {
        var code = t.getAttribute('data-code');
        api('/api/shop-orders/' + encodeURIComponent(code) + '/status', { method: 'POST', body: JSON.stringify({ status: ost }) })
          .then(function () { loadOrders(); });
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
