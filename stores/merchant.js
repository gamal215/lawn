/* ------------------------------------------------------------------
   لوحة التاجر — متصلة بالسيرفر الحقيقي (Cloudflare Worker + D1).
   المحل والمنتجات والطلبات كلها على السيرفر، وكل تاجر بيشوف
   محلّه وطلباته هو بس.
------------------------------------------------------------------ */
var MERCHANT = (function () {
  var API = 'https://lawn-api.becky-assistant.workers.dev';
  var TKEY = 'lawn.api.token';

  var ST = { new: 'جديد', confirmed: 'اتأكد', delivered: 'اتسلم', canceled: 'اتلغى' };
  var ME = { loaded: false, shop: null, name: '', kind: '', link: '', listed: false, products: [], error: '' };
  var ORDERS = { loading: false, data: null, error: '' };
  var EDIT = null;   /* معرّف المنتج اللي بيتعدّل، أو null */
  var IMG = '';      /* صورة المنتج بعد التصغير (data URL) */
  var root;

  function tok() { try { return localStorage.getItem(TKEY) || ''; } catch (e) { return ''; } }
  function setTok(t) { try { t ? localStorage.setItem(TKEY, t) : localStorage.removeItem(TKEY); } catch (e) {} }

  function money(n) {
    var v = Number(n || 0).toFixed(2).split('.');
    v[0] = v[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return v.join('.');
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function api(path, opts) {
    opts = opts || {};
    var h = { 'content-type': 'application/json' };
    if (tok()) h.authorization = 'Bearer ' + tok();
    opts.headers = h;
    return fetch(API + path, opts).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j }; });
    });
  }

  /* ---------- تحميل حالة الحساب ---------- */
  function loadMe() {
    if (!tok()) { ME = { loaded: true, shop: null, name: '', kind: '', link: '', products: [], error: '' }; render(); return; }
    api('/api/shops/mine').then(function (r) {
      ME.loaded = true;
      if (!r.ok) { ME.error = r.j.error || 'مش قادر أجيب بيانات المحل'; render(); return; }
      ME.shop = r.j.shop || null;
      ME.name = r.j.name || '';
      ME.listed = !!r.j.listed;
      ME.kind = r.j.kind || '';
      ME.link = r.j.link || '';
      ME.products = r.j.products || [];
      ME.error = '';
      render(); loadOrders();
    }).catch(function () { ME.loaded = true; ME.error = 'مش قادر أوصل للسيرفر'; render(); });
  }

  function loadOrders(page, append) {
    if (!tok() || !ME.shop) return;
    ORDERS.loading = true; renderOrders();
    api('/api/shop-orders?page=' + (page || 1)).then(function (r) {
      ORDERS.loading = false;
      if (!r.ok) { ORDERS.error = r.j.error || 'مش قادر أجيب الطلبات'; renderOrders(); return; }
      if (append && ORDERS.data && ORDERS.data.orders) {
        r.j.orders = ORDERS.data.orders.concat(r.j.orders || []);
      }
      ORDERS.data = r.j; ORDERS.error = ''; renderOrders();
    }).catch(function () { ORDERS.loading = false; ORDERS.error = 'مش قادر أوصل للسيرفر'; renderOrders(); });
  }

  /* ---------- بلوكات ---------- */
  function authBlock() {
    if (tok()) {
      return '<div class="toolbar"><span class="count">متصل بالسيرفر</span>' +
        '<span class="deal-acts" style="margin:0"><button class="chip" id="apiOut">خروج</button></span></div>';
    }
    return '<article class="store"><div class="store-top"><div class="store-name">دخول التاجر</div><span class="badge">إيميل وكلمة سر</span></div>' +
      '<p class="mk-src">المحل والمنتجات والطلبات كلها على السيرفر. سجّل دخول أو اعمل حساب جديد.</p>' +
      '<label class="fld">الإيميل<input id="aEmail" type="email" dir="ltr" autocomplete="username"></label>' +
      '<label class="fld">كلمة السر (٨ حروف على الأقل)<input id="aPass" type="password" autocomplete="current-password"></label>' +
      '<label class="fld">تأكيد إنك مش روبوت: <b id="qTxt">…</b><input id="aAns" type="number" inputmode="numeric" placeholder="المجموع"></label>' +
      '<div class="deal-acts"><button class="chip" id="aLogin">دخول</button><button class="chip" id="aReg">حساب جديد</button></div>' +
      '<p class="mk-src" id="aMsg"></p></article>';
  }

  function shopBlock() {
    if (!tok()) return '';
    if (!ME.shop) {
      return '<article class="store"><div class="store-top"><div class="store-name">اعمل محلك</div><span class="badge">خطوة واحدة</span></div>' +
        '<p class="mk-src">اسم المحل هو اللي بيظهر للزبون، واللينك هو اللي تبعته له.</p>' +
        '<label class="fld">اسم المحل<input id="shName" type="text" placeholder="محل النور للملابس"></label>' +
        '<label class="fld">لينك المحل (حروف إنجليزي وأرقام، ٣ حروف على الأقل)<input id="shId" type="text" dir="ltr" placeholder="elnour"></label>' +
        '<label class="fld">النوع<select id="shKind">' +
          '<option value="retail">متجر تجزئة</option><option value="wholesale">جملة</option>' +
          '<option value="factory">مصنع</option><option value="brand">تصنيع بعلامتك</option>' +
        '</select></label>' +
        '<label class="fld">المدينة (اختياري)<input id="shCity" type="text" placeholder="الجيزة"></label>' +
        '<div class="deal-acts"><button class="chip" id="shCreate">اعمل المحل</button></div>' +
        '<p class="mk-src" id="shMsg"></p></article>';
    }
    var full = 'https://gamal215.github.io/lawn/stores/shop/?s=' + ME.shop;
    return '<article class="store"><div class="store-top"><div class="store-name">' + esc(ME.name) + '</div><span class="badge">' + esc(ME.shop) + '</span></div>' +
      '<p class="ship">لينك المحل: <span class="mono" dir="ltr" style="unicode-bidi:isolate">' + esc(full) + '</span></p>' +
      '<div class="deal-acts"><button class="chip" id="shCopy" data-copy="' + esc(full) + '">انسخ اللينك</button>' +
      '<a class="chip" href="' + esc(full) + '" target="_blank" rel="noopener">افتح المحل</a></div>' +
      '<p class="mk-src">ابعت اللينك ده لزبائنك. أي طلب يجي منه بيتسجل باسم محلك ويظهر تحت — ومحدش تاني بيشوفه.</p>' +
      '<div class="deal-acts"><button class="chip" id="shListed">' + (ME.listed ? 'شيل محلي من دليل المحلات' : 'اعرض محلي في دليل المحلات') + '</button></div>' +
      '<p class="mk-src">' + (ME.listed
        ? 'محلك ظاهر دلوقتي في قسم «محلات المنصة» على الصفحة: اسم المحل والمدينة وعدد المنتجات وأقل سعر. مفيش أي بيانات عنك. تقدر تشيله في أي وقت.'
        : 'لو فعّلت الظهور، محلك هيظهر في قسم «محلات المنصة»: الاسم والمدينة وعدد المنتجات وأقل سعر بس — مفيش إيميل ولا رقم ولا أي بيانات عنك.') + '</p></article>';
  }

  function productBlock() {
    if (!ME.shop) return '';
    var ps = ME.products || [];
    var ed = EDIT ? (ps.filter(function (x) { return x.id === EDIT; })[0] || null) : null;
    return '<article class="store"><div class="store-top"><div class="store-name">' + (ed ? 'عدّل المنتج' : 'أضف منتج') + '</div><span class="badge">' + (ed ? 'تعديل' : 'بيظهر في المحل') + '</span></div>' +
      '<label class="fld">اسم المنتج<input id="pName" type="text" placeholder="تيشيرت قطن" value="' + (ed ? esc(ed.name) : '') + '"></label>' +
      '<label class="fld">السعر (جنيه)<input id="pPrice" type="number" inputmode="decimal" min="1" step="0.01" placeholder="450" value="' + (ed ? ed.price : '') + '"></label>' +
      '<label class="fld">المقاسات (بفاصلة، اختياري)<input id="pSizes" type="text" dir="ltr" placeholder="S,M,L,XL" value="' + (ed ? esc(ed.sizes || '') : '') + '"></label>' +
      '<label class="fld">ملاحظة قصيرة<input id="pNote" type="text" placeholder="قطن 100% — متوفر 20 قطعة" value="' + (ed ? esc(ed.note || '') : '') + '"></label>' +
      '<label class="fld">صورة المنتج (اختياري — بتتصغر تلقائي)<input id="pImg" type="file" accept="image/*"></label>' +
      '<div id="pPrev"></div>' +
      '<div class="deal-acts"><button class="chip" id="pSave">' + (ed ? 'احفظ التعديل' : 'أضف المنتج') + '</button>' +
      (ed ? '<button class="chip" id="pCancel">إلغاء</button>' : '') + '</div>' +
      '<p class="mk-src" id="pMsg"></p></article>' +
      '<div class="toolbar"><span class="count">' + (ps.length ? ps.length + ' منتج في المحل' : 'مفيش منتجات لسه') + '</span></div>' +
      ps.map(function (p) {
        var img = p.img ? '<img class="pimg" src="' + API + '/api/img/' + encodeURIComponent(ME.shop) + '/' + encodeURIComponent(p.id) + '" alt="">' : '';
        return '<div class="oitem">' + img + '<div class="oinfo"><b>' + esc(p.name) + '</b>' +
          '<span><span dir="ltr" style="unicode-bidi:isolate">' + money(p.price) + '</span> جنيه' + (p.sizes ? ' · مقاسات ' + esc(p.sizes) : '') + '</span>' +
          (p.note ? '<span>' + esc(p.note) + '</span>' : '') + '</div>' +
          '<div class="deal-acts" style="margin:0"><button class="chip" data-pedit="' + esc(p.id) + '">عدّل</button>' +
          '<button class="chip" data-pdel="' + esc(p.id) + '">امسح</button></div></div>';
      }).join('');
  }

  function waMsg(o, stTxt) {
    var track = 'https://gamal215.github.io/lawn/stores/track/?code=' + encodeURIComponent(o.ref_code);
    return 'طلبك ' + o.ref_code + ' من ' + ME.name + '\n' +
      'الحالة: ' + stTxt + '\n' +
      'تابع الطلب من هنا: ' + track;
  }

  function renderOrders() {
    var box = document.getElementById('apiOrders');
    if (!box) return;
    if (!tok()) { box.innerHTML = '<p class="note-ok">سجّل دخول عشان تشوف طلبات محلك.</p>'; return; }
    if (!ME.shop) { box.innerHTML = '<p class="note-ok">اعمل محلك الأول عشان الطلبات تتربط بيه.</p>'; return; }
    if (ORDERS.loading) { box.innerHTML = '<p class="mk-src">بجيب الطلبات…</p>'; return; }
    if (ORDERS.error) { box.innerHTML = '<p class="mk-bad">' + esc(ORDERS.error) + '</p>'; return; }
    var d = ORDERS.data;
    if (!d) { box.innerHTML = ''; return; }
    var head = '<p class="ship">عدد الطلبات: <b>' + d.totals.count + '</b> — الإجمالي: <b>' + money(d.totals.sum) + ' جنيه</b> — المسلَّم: <b>' + money(d.totals.delivered) + ' جنيه</b></p>' +
      '<div class="note-ok">نسبة الموقع (' + d.pct + '%): <b>' + money(d.totals.commission) + ' جنيه</b> على المسلَّم — مستحقة تتسدد بعد التسليم، ومفيش تحصيل تلقائي على الموقع.</div>';
    if (!d.orders.length) { box.innerHTML = head + '<p class="note-ok">مفيش طلبات لسه. أول طلب من لينك محلك بيظهر هنا على طول.</p>'; return; }
    box.innerHTML = head + d.orders.map(function (o) {
      var items = (o.items || []).map(function (i) { return i.name + (i.size ? ' (' + i.size + ')' : '') + ' ×' + i.qty; }).join(' · ');
      var acts = '';
      if (o.status === 'new') acts = '<button class="chip" data-ost="confirmed" data-code="' + esc(o.ref_code) + '">اتأكد</button>';
      else if (o.status === 'confirmed') acts = '<button class="chip" data-ost="delivered" data-code="' + esc(o.ref_code) + '">اتسلم</button>';
      if (o.status === 'new' || o.status === 'confirmed') acts += '<button class="chip" data-ost="canceled" data-code="' + esc(o.ref_code) + '">اتلغى</button>';
      acts += '<button class="chip" data-wa="' + esc(o.ref_code) + '">واتساب للزبون</button>' +
        '<button class="chip" data-copy="' + esc(o.ref_code) + '">انسخ الرسالة</button>';
      return '<div class="oitem ord"><div class="oinfo">' +
        '<b dir="ltr" style="unicode-bidi:isolate;font-size:12.5px">' + esc(o.ref_code) + '</b>' +
        '<span><span dir="ltr" style="unicode-bidi:isolate">' + money(o.total) + '</span> جنيه · ' + (ST[o.status] || o.status) + '</span>' +
        '<span>' + esc(items) + '</span></div><div class="deal-acts" style="margin:0">' + acts + '</div></div>';
    }).join('') +
    (d.has_more ? '<div class="deal-acts"><button class="chip" id="ordMore">هات ٢٠ طلب كمان</button></div>' : '');
  }

  function render() {
    if (!root) return;
    root.innerHTML =
      '<div class="mk-bad" style="font-size:12.5px">اللوحة دي متصلة بالسيرفر: المحل والمنتجات والطلبات محفوظين في قاعدة بيانات، وكل تاجر معزول عن التاني. الدفع لسه مقفول على الموقع.</div>' +
      authBlock() +
      (ME.error ? '<p class="mk-bad">' + esc(ME.error) + '</p>' : '') +
      shopBlock() +
      productBlock() +
      '<h2 style="font-size:17px;margin:16px 0 6px">طلبات محلي</h2>' +
      '<div id="apiOrders"></div>';
    renderOrders();
    makeQuestion();
  }

  /* سؤال حساب بسيط بدل الكابتشا (مجاني وبيوقف السبام الساذج) */
  var QN = [0, 0];
  function makeQuestion() {
    var el = document.getElementById('qTxt');
    if (!el) return;
    QN = [2 + Math.floor(Math.random() * 8), 1 + Math.floor(Math.random() * 8)];
    el.textContent = QN[0] + ' + ' + QN[1] + ' = ؟';
  }

  /* تصغير وضغط الصورة في المتصفح قبل الرفع.
     الهدف: تحت ١٥٠ كيلو. بنبدأ بجودة ٠٫٨٥ وعرض ١٢٠٠، ولو لسه كبيرة بننزّل الجودة
     وبعدها العرض لحد ما تدخل تحت الحد — عشان التاجر ميحملش صورة تقيلة على نت ضعيف. */
  function shrink(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var LIMIT = 150 * 1024;
        var widths = [1200, 1000, 800, 640, 480];
        var quals = [0.85, 0.8, 0.72, 0.65];
        var best = '';
        for (var i = 0; i < widths.length; i++) {
          var max = widths[i], w = im.width, h = im.height;
          if (w > max || h > max) { var s = max / Math.max(w, h); w = Math.round(w * s); h = Math.round(h * s); }
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(im, 0, 0, w, h);
          for (var k = 0; k < quals.length; k++) {
            var out = c.toDataURL('image/jpeg', quals[k]);
            best = out;
            if (out.length * 0.75 <= LIMIT) { cb(out); return; }
          }
        }
        cb(best);
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  function bind() {
    document.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'pImg' && e.target.files && e.target.files[0]) {
        shrink(e.target.files[0], function (data) {
          IMG = data;
          var box = document.getElementById('pPrev');
          var kb = Math.round(data.length * 0.75 / 1024);
          if (box) box.innerHTML = '<img class="pimg" src="' + data + '" alt=""> <span class="mk-src">' + kb + ' كيلو بعد الضغط</span>';
        });
      }
    });
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t.id === 'aLogin' || t.id === 'aReg') {
        var em = ((document.getElementById('aEmail') || {}).value || '').trim();
        var pw = ((document.getElementById('aPass') || {}).value || '');
        var msg = document.getElementById('aMsg');
        if (!em || pw.length < 8) { msg.textContent = 'اكتب الإيميل وكلمة سر ٨ حروف على الأقل.'; return; }
        var body = { email: em, password: pw };
        if (t.id === 'aReg') { body.q = QN.join(','); body.answer = Number((document.getElementById('aAns') || {}).value); }
        api(t.id === 'aReg' ? '/api/register' : '/api/login', { method: 'POST', body: JSON.stringify(body) })
          .then(function (r) {
            if (!r.ok || !r.j.token) { msg.textContent = r.j.error || 'مش قادر أسجل الدخول'; return; }
            setTok(r.j.token); ME.loaded = false; render(); loadMe();
          }).catch(function () { msg.textContent = 'مش قادر أوصل للسيرفر.'; });
      }
      if (t.id === 'apiOut') { setTok(''); ME = { loaded: false, shop: null, products: [] }; render(); }
      if (t.id === 'shCreate') {
        var nm = ((document.getElementById('shName') || {}).value || '').trim();
        var sid = ((document.getElementById('shId') || {}).value || '').trim().toLowerCase();
        var msg2 = document.getElementById('shMsg');
        if (nm.length < 2 || sid.length < 3) { msg2.textContent = 'اكتب اسم المحل ولينك ٣ حروف على الأقل.'; return; }
        api('/api/shops', { method: 'POST', body: JSON.stringify({ name: nm, shop_id: sid, kind: (document.getElementById('shKind') || {}).value || 'retail', city: (document.getElementById('shCity') || {}).value || '' }) })
          .then(function (r) {
            if (!r.ok) { msg2.textContent = r.j.error || 'مش قادر أعمل المحل'; return; }
            loadMe();
          });
      }
      if (t.id === 'pCancel') { EDIT = null; IMG = ''; render(); }
      if (t.id === 'pSave') {
        var pn = ((document.getElementById('pName') || {}).value || '').trim();
        var pp = Number((document.getElementById('pPrice') || {}).value);
        var pm = document.getElementById('pMsg');
        if (pn.length < 2 || !isFinite(pp) || pp <= 0) { pm.textContent = 'اكتب اسم المنتج وسعره.'; return; }
        var body = { name: pn, price: pp, sizes: (document.getElementById('pSizes') || {}).value || '', note: (document.getElementById('pNote') || {}).value || '' };
        if (IMG) body.image = IMG;
        var url = EDIT ? '/api/products/' + encodeURIComponent(EDIT) : '/api/products';
        api(url, { method: 'POST', body: JSON.stringify(body) })
          .then(function (r) {
            if (!r.ok) { pm.textContent = r.j.error || 'مش قادر أحفظ المنتج'; return; }
            EDIT = null; IMG = ''; loadMe();
          });
      }
      var pe = t.getAttribute && t.getAttribute('data-pedit');
      if (pe) { EDIT = pe; IMG = ''; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      var pd = t.getAttribute && t.getAttribute('data-pdel');
      if (pd) {
        if (!confirm('تمسح المنتج من المحل؟')) return;
        api('/api/products/' + encodeURIComponent(pd), { method: 'DELETE' }).then(function () { loadMe(); });
      }
      if (t.id === 'ordMore') {
        var shown = ((ORDERS.data && ORDERS.data.orders) || []).length;
        loadOrders(Math.floor(shown / 20) + 1, true);
        return;
      }
      if (t.id === 'shListed') {
        api('/api/shops/listed', { method: 'POST', body: JSON.stringify({ listed: ME.listed ? 0 : 1 }) })
          .then(function (r) { if (r.ok) { ME.listed = !!r.j.listed; render(); } });
      }
      var ost = t.getAttribute && t.getAttribute('data-ost');
      if (ost) {
        var code = t.getAttribute('data-code');
        api('/api/shop-orders/' + encodeURIComponent(code) + '/status', { method: 'POST', body: JSON.stringify({ status: ost }) })
          .then(function () { loadOrders(); });
      }
      var wa = t.getAttribute && t.getAttribute('data-wa');
      if (wa) {
        var ord = ((ORDERS.data && ORDERS.data.orders) || []).filter(function (x) { return x.ref_code === wa; })[0];
        if (ord) window.open('https://wa.me/?text=' + encodeURIComponent(waMsg(ord, ST[ord.status] || ord.status)), '_blank');
      }
      var cp = t.getAttribute && t.getAttribute('data-copy');
      if (cp && navigator.clipboard) {
        var o2 = ((ORDERS.data && ORDERS.data.orders) || []).filter(function (x) { return x.ref_code === cp; })[0];
        var txt = o2 ? waMsg(o2, ST[o2.status] || o2.status) : cp;
        navigator.clipboard.writeText(txt).then(function () { t.textContent = 'اتنسخ ✓'; }, function () {});
      }
    });
  }

  return { start: function (el) { root = el; bind(); render(); loadMe(); } };
})();
