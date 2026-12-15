/* ------------------------------------------------------------------
   صفحة المحل: منتجات، مقاس، سلة، وطلب على واتساب.
   مفيش دفع أونلاين. كل حاجة على جهاز الزائر.
   ------------------------------------------------------------------ */
(function () {
  var shop = shopById(new URLSearchParams(location.search).get('s') || 'demo') || SHOPS[0];
  var KEY = 'lawn.shop.' + shop.id;
  var live = !!shop.wa; /* محل حقيقي برقم = بياخد بيانات. تجريبي = مفيش جمع بيانات */
  var st = { items: [], form: { name: '', phone: '', addr: '', note: '' }, sel: {} };

  try {
    var raw = localStorage.getItem(KEY);
    if (raw) {
      var o = JSON.parse(raw);
      if (o && o.items) st.items = o.items.filter(function (i) { return prod(i.pid); });
      if (o && o.form) st.form = { name: o.form.name || '', phone: o.form.phone || '', addr: o.form.addr || '', note: o.form.note || '' };
      if (o && o.sel) st.sel = o.sel;
    }
  } catch (e) {}

  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function prod(pid) { for (var i = 0; i < shop.products.length; i++) if (shop.products[i].id === pid) return shop.products[i]; return null; }
  function money(n) { return shopMoney(n); }
  function qty() { return st.items.reduce(function (a, i) { return a + i.qty; }, 0); }
  function total() { return st.items.reduce(function (a, i) { var p = prod(i.pid); return a + (p ? p.price * i.qty : 0); }, 0); }
  function line(i) { var p = prod(i.pid); return p.price * i.qty; }

  /* ---------- رأس الصفحة ---------- */
  document.title = shop.name + ' | كنز الملابس';
  document.getElementById('head').innerHTML =
    '<h1>' + shopEsc(shop.name) + '</h1>' +
    '<div class="badges">' +
      '<span class="bdg cod">الدفع عند الاستلام</span>' +
      (shop.demo ? '<span class="bdg">محل تجريبي</span>' : '') +
      '<span class="bdg">' + shopEsc(shop.city) + '</span>' +
      '<span class="bdg">' + shop.products.length + ' منتج</span>' +
    '</div>' +
    '<p>' + shopEsc(shop.lead) + '</p>';

  document.getElementById('payNote').innerHTML = shop.wa
    ? 'اطلب من غير ما تدفع حاجة دلوقتي: بتختار، وتبعته على واتساب المحل، وبتدفع كاش للمندوب عند الاستلام. المحل بيأكد التوفر والسعر قبل الشحن.'
    : 'اطلب من غير ما تدفع حاجة دلوقتي: بتختار، وتبعته على واتساب، وبتدفع كاش للمندوب عند الاستلام. المحل ده لسه مش موفّر رقم واتساب، فالرسالة بتتفتح جاهزة وبتختار المحل انت من واتساب بتاعك.';

  /* ---------- المنتجات ---------- */
  function renderProducts() {
    document.getElementById('products').innerHTML = shop.products.map(function (p) {
      var sel = st.sel[p.id] || '';
      return '<article class="prod" data-p="' + p.id + '">' +
        '<div class="ph"><img src="../../img/' + p.img + '.webp?v=58" alt="' + shopEsc(p.name) + '" width="104" height="130" loading="lazy" decoding="async"></div>' +
        '<div class="in">' +
          '<h3>' + shopEsc(p.name) + '</h3>' +
          '<div class="pr" dir="ltr" style="unicode-bidi:isolate">' + money(p.price) + ' <small>جنيه</small></div>' +
          '<div><span class="codline">الدفع عند الاستلام</span></div>' +
          '<div class="note">' + shopEsc(p.note) + ' · ' + shopEsc(p.color) + '</div>' +
          '<div class="sizes">' + p.sizes.map(function (s) {
            return '<button class="sz" data-sz="' + shopEsc(s) + '" aria-pressed="' + (sel === s) + '">' + shopEsc(s) + '</button>';
          }).join('') + '</div>' +
          '<div class="acts">' +
            '<button class="btn solid" data-add="' + p.id + '">أضف للسلة</button>' +
            '<button class="btn wa" data-wa1="' + p.id + '">اطلب على واتساب' + (live ? '' : ' (تجريبي)') + '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function hint(t, ok) {
    var h = document.getElementById('hint');
    h.textContent = t || '';
    h.className = ok ? 'ok' : '';
  }
  function needSize(p) { return p.sizes.length && !st.sel[p.id]; }

  /* ---------- السلة ---------- */
  function bar() {
    var q = qty(), el = document.getElementById('cartBar');
    if (!q) { el.classList.remove('on'); return; }
    document.getElementById('cartSum').innerHTML = '<span dir="ltr" style="unicode-bidi:isolate">' + q + '</span> قطعة · <span dir="ltr" style="unicode-bidi:isolate">' + money(total()) + '</span> جنيه';
    el.classList.add('on');
  }

  function renderCart() {
    var box = document.getElementById('cartItems');
    if (!st.items.length) {
      box.innerHTML = '<p class="fine2">السلة فاضية. اختار منتج ومقاس من فوق.</p>';
      document.getElementById('cartTotal').textContent = money(0) + ' جنيه';
      bar(); return;
    }
    box.innerHTML = st.items.map(function (i, k) {
      var p = prod(i.pid);
      return '<div class="citem">' +
        '<img src="../../img/' + p.img + '.webp?v=58" alt="' + shopEsc(p.name) + '" width="46" height="58" loading="lazy" decoding="async">' +
        '<div class="nm">' + shopEsc(p.name) + '<span>مقاس ' + shopEsc(i.size) + ' · <span dir="ltr" style="unicode-bidi:isolate">' + money(line(i)) + '</span> جنيه</span></div>' +
        '<div class="qty"><button data-dec="' + k + '" aria-label="أقل">−</button><b dir="ltr">' + i.qty + '</b><button data-inc="' + k + '" aria-label="أكتر">+</button></div>' +
        '<button class="rm" data-rm="' + k + '">شيل</button>' +
      '</div>';
    }).join('');
    document.getElementById('cartTotal').textContent = money(total()) + ' جنيه';
    bar();
  }

  function add(pid, size) {
    var p = prod(pid);
    if (!p) return;
    var s = size || st.sel[pid] || '';
    var found = null;
    for (var i = 0; i < st.items.length; i++) if (st.items[i].pid === pid && st.items[i].size === s) found = st.items[i];
    if (found) found.qty++;
    else st.items.push({ pid: pid, size: s, qty: 1 });
    save(); bar(); renderCart(); hint('');
  }

  /* ---------- نص الطلب ---------- */
  function orderText(only) {
    var L = ['طلب جديد — ' + shop.name];
    var n = 0, sum = 0;
    st.items.forEach(function (i) {
      var p = prod(i.pid);
      n++;
      sum += p.price * i.qty;
      L.push(n + ') ' + p.name + ' — مقاس ' + i.size + ' — ' + i.qty + ' × ' + money(p.price) + ' = ' + money(p.price * i.qty) + ' جنيه');
    });
    if (only) {
      var p1 = prod(only.pid);
      L = ['طلب على منتج واحد — ' + shop.name];
      L.push('1) ' + p1.name + ' — مقاس ' + only.size + ' — 1 × ' + money(p1.price) + ' = ' + money(p1.price) + ' جنيه');
      sum = p1.price;
    }
    L.push('');
    L.push('الإجمالي: ' + money(sum) + ' جنيه');
    L.push('الدفع: عند الاستلام');
    if (live) {
      if (st.form.name) L.push('الاسم: ' + st.form.name);
      if (st.form.phone) L.push('الموبايل: ' + st.form.phone);
      if (st.form.addr) L.push('العنوان: ' + st.form.addr);
      if (st.form.note) L.push('ملاحظات: ' + st.form.note);
    } else {
      L.push('');
      L.push('نسخة تجريبية: مفيش محل حقيقي بيستقبل الطلب ده، ومفيش بيانات اتاخدت من الزبون.');
      L.push('الزبون بيختار المحل اللي بيبعت له الرسالة من واتساب بتاعه.');
    }
    return L.join('\n');
  }

  function open(link) {
    var w = window.open(link, '_blank', 'noopener');
    document.getElementById('sendNote').textContent = w
      ? (live
        ? 'واتساب اتفتح والرسالة جاهزة — دوس إرسال. الطلب مش متم ولا محجوز لحد ما المحل يرد عليك ويأكد.'
        : 'واتساب اتفتح والرسالة جاهزة — اختار المحل اللي هتبعت له من عندك. ده محل تجريبي، مفيش حد مستلم الطلب.')
      : 'المتصفح منع فتح واتساب. اضغط «انسخ الطلب» وابعته من واتساب بتاعك.';
  }

  /* ---------- الأحداث ---------- */
  document.getElementById('products').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var card = b.closest('.prod'), pid = card.getAttribute('data-p'), p = prod(pid);
    if (b.hasAttribute('data-sz')) {
      st.sel[pid] = b.getAttribute('data-sz'); save();
      card.querySelectorAll('[data-sz]').forEach(function (x) {
        x.setAttribute('aria-pressed', String(x === b));
      });
      hint('');
      return;
    }
    if (b.hasAttribute('data-add')) {
      if (needSize(p)) { hint('اختار المقاس الأول.'); return; }
      add(pid); hint('اتضاف للسلة.', true);
      return;
    }
    if (b.hasAttribute('data-wa1')) {
      if (needSize(p)) { hint('اختار المقاس الأول.'); return; }
      open(shopWaLink(shop, orderText({ pid: pid, size: st.sel[pid] || p.sizes[0] || '—' })));
    }
  });

  document.getElementById('openCart').addEventListener('click', function () {
    document.getElementById('cartView').hidden = false;
    renderCart();
    document.getElementById('cartView').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.getElementById('backShop').addEventListener('click', function () {
    document.getElementById('cartView').hidden = true;
  });

  document.getElementById('cartItems').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var k;
    if (b.hasAttribute('data-inc')) { k = +b.getAttribute('data-inc'); st.items[k].qty++; }
    else if (b.hasAttribute('data-dec')) { k = +b.getAttribute('data-dec'); st.items[k].qty--; if (st.items[k].qty < 1) st.items.splice(k, 1); }
    else if (b.hasAttribute('data-rm')) { k = +b.getAttribute('data-rm'); st.items.splice(k, 1); }
    save(); renderCart();
  });

  if (!live) {
    /* محل تجريبي: مفيش حقول بيانات في الصفحة أصلاً */
    var fw = document.getElementById('fields');
    if (fw) fw.remove();
    document.getElementById('demoNote').hidden = false;
  }

  if (live) ['name', 'phone', 'addr', 'note'].forEach(function (f) {
    var el = document.getElementById('f' + f[0].toUpperCase() + f.slice(1));
    el.value = st.form[f] || '';
    el.addEventListener('input', function () { st.form[f] = el.value; save(); el.parentNode.classList.remove('bad'); });
  });

  document.getElementById('waOrder').addEventListener('click', function () {
    if (!st.items.length) { document.getElementById('sendNote').textContent = 'السلة فاضية.'; return; }
    if (!live) { open(shopWaLink(shop, orderText(null))); return; }
    var bad = [];
    ['name', 'phone', 'addr'].forEach(function (f) {
      var el = document.getElementById('f' + f[0].toUpperCase() + f.slice(1));
      var ok = el.value.trim().length >= (f === 'name' ? 2 : f === 'phone' ? 8 : 6);
      el.parentNode.classList.toggle('bad', !ok);
      if (!ok) bad.push(f);
    });
    if (bad.length) {
      document.getElementById('sendNote').textContent = 'ناقص: الاسم والموبايل والعنوان — المحل محتاجهم عشان يبعت الطلب.';
      return;
    }
    open(shopWaLink(shop, orderText(null)));
  });

  document.getElementById('copyOrder').addEventListener('click', function () {
    var t = orderText(null);
    var done = function () { document.getElementById('sendNote').textContent = 'الطلب اتنسخ — ابعته للمحل من واتساب بتاعك.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done);
    else {
      var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); done();
    }
  });

  renderProducts(); renderCart();
})();
