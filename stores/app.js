/* ------------------------------------------------------------------
   كنز الملابس — رسم كل الأقسام من ملفات البيانات.
   مفيش رقم مكتوب هنا: النسب من config.js، الشكاوى من reputation.js،
   السوق من market.js، والسجل من deals.js.
------------------------------------------------------------------ */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(x) { return String(x).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function n(x, dec) {
    var v = Number(x || 0).toFixed(dec == null ? 0 : dec).split('.');
    v[0] = v[0].replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    return ar(v.join('.'));
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function iso(s) { return '<span dir="ltr" style="unicode-bidi:isolate">' + s + '</span>'; }
  function txt(o) { return o && (o.ar || o.en) ? (o.ar || o.en) : ''; }

  /* تاريخ آخر مراجعة سعر لمتجر بعينه، وهل آخر محاولة وصول فشلت */
  function priceDate(id) {
    if (typeof PRICE_CHECK === 'undefined') return '';
    return (PRICE_CHECK.stores && PRICE_CHECK.stores[id]) || PRICE_CHECK.full;
  }
  function priceStale(id) {
    if (typeof PRICE_CHECK === 'undefined') return '';
    return (PRICE_CHECK.unreachable && PRICE_CHECK.unreachable[id]) || '';
  }
  /* الصفحة فتحت بس مفيش سعر بالجنيه اتقرأ منها في آخر مراجعة */
  function priceEst(id) {
    if (typeof PRICE_CHECK === 'undefined') return '';
    return (PRICE_CHECK.est && PRICE_CHECK.est[id]) || '';
  }

  var HEALTH = null;

  /* ---------- المتاجر: التجزئة ---------- */
  var RETAIL_EXTRA = [
    { id: 'hm_eg', name: 'H&M Egypt', group: 'egypt', note: 'موقع مصري بشحن محلي: أساسيات ومواسم سريعة، وأسعارها في المتوسط.' },
    { id: 'massimodutti_eg', name: 'Massimo Dutti Egypt', group: 'egypt', note: 'موقع مصري: قطع رسمية بقصّة نضيفة وأسعار أعلى من H&M.' },
    { id: 'namshi_eg', name: 'Namshi Egypt', group: 'egypt', note: 'موقع لمصر: ماركات رياضية ويومية مع عروض متكررة.' },
    { id: 'decathlon_eg', name: 'Decathlon Egypt', group: 'egypt', note: 'موقع مصري: لبس رياضي وعملي بأسعار ثابتة، والجودة معروفة.' },
    { id: 'shein_eg', name: 'SHEIN', group: 'intl', note: 'أسعار منخفضة جدًا وتشكيلة ضخمة؛ الجودة بتتفاوت، فاقرا التقييمات والقياسات.' },
    { id: 'lcwaikiki_eg', name: 'LC Waikiki', group: 'intl', note: 'أسعار متوسطة ومقاسات واسعة، ومحتاج تتأكد من الشحن لمصر قبل الطلب.' }
  ];

  function retailList() {
    var out = [];
    (typeof STORES !== 'undefined' ? STORES : []).forEach(function (s) {
      var m = (typeof STORE_META !== 'undefined' && STORE_META[s.id]) || null;
      out.push({
        id: s.id, name: s.name, kind: 'retail', group: s.group,
        domain: m ? m.domain : '', url: m ? m.url : (typeof storeUrl === 'function' ? storeUrl(s.id) : '#'),
        cats: m ? m.cats : [], styles: m ? m.styles : [], egp: m ? m.egp : null, usd: m ? m.usd : null,
        ships: m ? m.ships : 'check',
        strong: txt(s.strong), cheapest: txt(s.cheapest), waste: txt(s.waste), egyptNote: txt(s.egypt && s.egypt.note),
        verified: priceDate(s.id), stale: priceStale(s.id), est: priceEst(s.id)
      });
    });
    RETAIL_EXTRA.forEach(function (s) {
      var m = STORE_META[s.id] || {};
      out.push({
        id: s.id, name: s.name, kind: 'retail', group: s.group,
        domain: m.domain || '', url: m.url || '#', cats: m.cats || [], styles: m.styles || [],
        egp: m.egp || null, usd: m.usd || null, ships: m.ships || 'check',
        strong: s.note, cheapest: '', waste: '', egyptNote: '',
        verified: priceDate(s.id), stale: priceStale(s.id), est: priceEst(s.id)
      });
    });
    return out;
  }

  var RETAIL = retailList();
  var B2B_LIST = (typeof B2B !== 'undefined' ? B2B : []).map(function (b) {
    return { id: b.id, name: b.name, kind: b.kind, domain: b.domain, url: b.url, what: b.what, contact: b.contact, egypt: b.egypt, note: b.note };
  });

  /* ---------- مشترك ---------- */
  function healthOf(id) {
    if (!HEALTH || !HEALTH.links || !HEALTH.links[id]) return null;
    return HEALTH.links[id];
  }
  function healthLine(id) {
    var h = healthOf(id);
    if (!h) return '<span class="hb">لسه ماتفحصش آليًا</span>';
    var when = new Date(h.checkedAt);
    var d = ar(when.getDate()) + '/' + ar(when.getMonth() + 1) + '/' + ar(when.getFullYear());
    if (h.inconclusive) return '<span class="hb">الفحص الآلي مأكدش (' + d + ') — جرّب تفتحه بنفسك</span>';
    return '<span class="hb ' + (h.ok ? 'ok' : 'no') + '">' + (h.ok ? 'شغال' : 'مش راد') + ' — فحص آلي ' + d + '</span>';
  }
  function rateLine(store) {
    var r = rateOf(store);
    var ex = Math.round(5000 * r.pct) / 100;
    return '<p class="rate"><b>نسبة الموقع: ' + iso(ar(r.pct) + '٪') + '</b> <span class="usd">— على صفقة ' + iso('٥٬٠٠٠') + ' ج = ' + iso(n(ex)) + ' ج</span>' +
      (r.rep.confirmed ? ' <span class="badge no">−' + ar(r.rep.confirmed * LAWN.complaints.ratePenaltyPct) + '٪ شكاوى</span>' : '') + '</p>';
  }
  function ratingLine(store) {
    var rep = repOf(store.id);
    if (!rep.rated) {
      return '<p class="ship">التقييم: لسه مفيش تقييمات حقيقية على المتجر ده — التقييم بيتفتح بعد صفقة مكتملة بس. ' +
        'التقييم بيتسجل من قسم «العمولة والإعلان» بعد صفقة مكتملة.</p>';
    }
    return '<p class="ship">التقييم: ' + ar(rep.rating.toFixed(2)) + ' من ٥ على ' + ar(rep.ratings) + ' تقييم' +
      (rep.open ? ' — فيه ' + ar(rep.open) + ' شكوى لسه بتتراجع' : '') + '</p>';
  }
  function shipBadge(ships) {
    var cls = ships === 'yes' ? 'ok' : (ships === 'no' ? 'no' : 'maybe');
    var t = ships === 'yes' ? 'بيشحن لمصر' : (ships === 'no' ? 'مش بيشحن مصر' : 'شحن — أكد');
    return '<span class="badge ' + cls + '">' + t + '</span>';
  }
  function editorLine(s) {
    var ed = (typeof EDITOR !== 'undefined' && EDITOR[s.id]) || null;
    if (!ed) return '';
    return '<p class="ship"><b>تقييمنا (' + ar(ed.stars) + ' من ٥):</b> ' + esc(ed.note) + '</p>';
  }

  function kindBadge(k) { return '<span class="badge intl">' + (LAWN.rates[k] ? LAWN.rates[k].ar : k) + '</span>'; }

  function retailCard(s) {
    var cats = (s.cats || []).map(function (c) { return (typeof CAT_LABEL !== 'undefined' && CAT_LABEL[c]) || c; }).join(' · ');
    var styles = (s.styles || []).map(function (c) { return (typeof STYLE_LABEL !== 'undefined' && STYLE_LABEL[c]) || c; }).join(' · ');
    var used = s.group === 'second' ? '<span class="badge second">مستعمل</span>' : '';
    var h = '<article class="store">' +
      '<div class="store-top"><div class="store-name">' + esc(s.name) + '</div><div class="badges">' + used + shipBadge(s.ships) +
      ' <button class="cmp" data-cmp="' + esc(s.id) + '" aria-pressed="' + (CMP.indexOf(s.id) !== -1) + '">' + (CMP.indexOf(s.id) !== -1 ? '✓ مقارنة' : 'قارن') + '</button></div></div>';
    if (s.egp) h += '<p class="price"><b>من ' + iso(n(s.egp[0])) + ' لـ ' + iso(n(s.egp[1])) + ' جنيه</b> <span class="usd">(حوالي ' + iso(n(s.usd[0])) + ' لـ ' + iso(n(s.usd[1])) + ' دولار)</span></p>';
    if (s.stale) h += '<p class="mk-src">آخر رقم متحقق منه: ' + esc(s.verified) + ' — مش قادرين نوصل للمتجر دلوقتي، فالسعر ده ممكن يكون اتغير.</p>';
    if (s.est && !s.stale) h += '<p class="mk-src">المدى السعري ده تقدير من ' + esc(s.verified) + ' — صفحة المتجر فتحت النهاردة بس مفيش سعر بالجنيه اتقرأ منها.</p>';
    if (cats || styles) h += '<p class="cats">' + esc(cats) + (styles ? ' — ' + esc(styles) : '') + '</p>';
    h += rateLine(s);
    h += editorLine(s);
    h += ratingLine(s);
    h += '<details><summary>تفاصيل المتجر</summary>';
    if (s.strong) h += '<p><b>أحسن حاجة فيه:</b> ' + esc(s.strong) + '</p>';
    if (s.cheapest) h += '<p><b>إمتى أرخص:</b> ' + esc(s.cheapest) + '</p>';
    if (s.waste) h += '<p><b>مش مستاهل:</b> ' + esc(s.waste) + '</p>';
    if (s.egyptNote) h += '<p><b>مصر:</b> ' + esc(s.egyptNote) + '</p>';
    h += '<p class="ship">' + healthLine(s.id) + '</p>';
    h += '</details>' +
      '<div class="store-foot"><span class="dom">' + esc(s.domain) + '</span>' +
      '<a class="go" href="' + esc(s.url) + '" target="_blank" rel="noopener">افتح المتجر</a></div></article>';
    return h;
  }

  function b2bCard(b) {
    return '<article class="store">' +
      '<div class="store-top"><div class="store-name">' + esc(b.name) + '</div><div class="badges">' + kindBadge(b.kind) + '</div></div>' +
      '<p class="ship">' + esc(b.what) + '</p>' +
      rateLine(b) +
      '<details><summary>إزاي تتواصل + مصر</summary>' +
        '<p><b>التواصل:</b> ' + esc(b.contact) + '</p>' +
        '<p><b>مصر:</b> ' + esc(b.egypt) + '</p>' +
        (b.note ? '<p><b>نصيحة:</b> ' + esc(b.note) + '</p>' : '') +
        '<p class="ship">' + healthLine(b.id) + '</p>' +
      '</details>' +
      '<div class="store-foot"><span class="dom">' + esc(b.domain) + '</span>' +
      '<a class="go" href="' + esc(b.url) + '" target="_blank" rel="noopener">افتح الموقع</a></div></article>';
  }

  /* ---------- الفلاتر ---------- */
  var f = { cat: 'all', style: 'all', budget: 'all', ships: 'all', q: '' };
  var BUDGET = { low: [0, 1000], mid: [1000, 3000], high: [3000, Infinity] };

  function matchesRetail(s) {
    if (f.q) {
      var hay = (s.name + ' ' + (s.strong || '') + ' ' + (s.domain || '')).toLowerCase();
      if (hay.indexOf(f.q.toLowerCase()) === -1) return false;
    }
    if (f.cat !== 'all' && (s.cats || []).indexOf(f.cat) === -1) return false;
    if (f.style !== 'all' && (s.styles || []).indexOf(f.style) === -1) return false;
    if (f.budget !== 'all' && s.egp) {
      var b = BUDGET[f.budget];
      if (!(s.egp[0] <= b[1] && s.egp[1] >= b[0])) return false;
    }
    if (f.ships === 'yes' && s.ships !== 'yes') return false;
    return true;
  }

  var CMP = [];
  function cmpBar() {
    var bar = document.getElementById('cmpBar');
    if (!bar) return;
    if (!CMP.length) { bar.hidden = true; bar.innerHTML = ''; document.body.style.paddingBottom = ''; return; }
    bar.hidden = false;
    document.body.style.paddingBottom = '56px';
    var dis = CMP.length < 2;
    bar.innerHTML = '<span class="cmp-n">مقارنة: ' + iso(n(CMP.length)) + ' من ٣</span>' +
      '<button class="chip" id="cmpShow"' + (dis ? ' disabled style="opacity:.45"' : '') + '>اعرض المقارنة</button>' +
      '<button class="chip" id="cmpClear">مسح</button>';
  }
  function cmpToggle(id) {
    var i = CMP.indexOf(id);
    if (i !== -1) CMP.splice(i, 1);
    else {
      if (CMP.length >= 3) { alert('أقصى حاجة ٣ متاجر في المقارنة.'); return; }
      CMP.push(id);
    }
    renderRetail();
  }
  function cmpSheet() {
    var items = CMP.map(function (id) { return RETAIL.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    if (items.length < 2) { alert('اختار متجرين على الأقل.'); return; }
    var rows = [
      ['المدى السعري', function (s) { return s.egp ? 'من ' + n(s.egp[0]) + ' لـ ' + n(s.egp[1]) + ' ج' : '—'; }],
      ['الشحن لمصر', function (s) { return s.ships === 'yes' ? 'بيشحن' : (s.ships === 'no' ? 'مش بيشحن' : 'أكد'); }],
      ['نسبة الموقع', function (s) { return ar(rateOf(s).pct) + '٪'; }],
      ['تقييمنا', function (s) { var e = (typeof EDITOR !== 'undefined' && EDITOR[s.id]) || null; return e ? ar(e.stars) + ' من ٥' : '—'; }],
      ['تقييم العملاء', function (s) { var r = repOf(s.id); return r.rated ? ar(r.rating.toFixed(2)) + ' (' + ar(r.ratings) + ')' : 'لسه مفيش'; }],
      ['أحسن حاجة', function (s) { return s.strong || '—'; }]
    ];
    var h = '<div class="sheet" id="cmpSheet"><div class="sheet-bg" data-cmp-close="1"></div>' +
      '<div class="sheet-card"><button class="sheet-x" data-cmp-close="1">×</button><h3>مقارنة متاجر</h3>' +
      '<table class="tbl"><thead><tr><th></th>' + items.map(function (s) { return '<th>' + esc(s.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td class="cmp-k">' + r[0] + '</td>' + items.map(function (s) { return '<td>' + esc(r[1](s)) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>' +
      '<p class="mk-src">المدى السعري والتصنيف من بيانات الصفحة، وآخر مراجعة للأسعار: ' + ((typeof PRICES_CHECKED !== 'undefined') ? PRICES_CHECKED.ar : '—') + '. وحالة كل متجر مكتوبة على بطاقته: اتأكد النهاردة، ولا مش قادرين نوصل، ولا الصفحة فتحت من غير سعر.</p>' +
      '</div></div>';
    var host = document.createElement('div');
    host.innerHTML = h;
    document.body.appendChild(host.firstChild);
  }

  function chipsHtml() {
    var G = {
      cat: { l: 'الفئة', o: [['men', 'رجالي'], ['women', 'حريمي'], ['kids', 'أطفال']] },
      style: { l: 'النوع', o: [['casual', 'كاجوال'], ['formal', 'رسمي'], ['sport', 'رياضي']] },
      budget: { l: 'الميزانية', o: [['low', 'حتى ١٬٠٠٠'], ['mid', 'من ١٬٠٠٠ لـ ٣٬٠٠٠'], ['high', 'فوق ٣٬٠٠٠']] },
      ships: { l: 'الشحن', o: [['yes', 'بيشحن لمصر']] }
    };
    var h = '';
    Object.keys(G).forEach(function (k) {
      h += '<div class="fgroup"><span class="flabel">' + G[k].l + '</span>' +
        '<button class="chip" data-k="' + k + '" data-v="all" aria-pressed="' + (f[k] === 'all') + '">الكل</button>' +
        G[k].o.map(function (o) {
          return '<button class="chip" data-k="' + k + '" data-v="' + o[0] + '" aria-pressed="' + (f[k] === o[0]) + '">' + o[1] + '</button>';
        }).join('') + '</div>';
    });
    return h;
  }

  function renderRetail() {
    var list = RETAIL.filter(matchesRetail).sort(function (a, b) {
      var R = { yes: 0, check: 1, no: 2 };
      var d = R[a.ships] - R[b.ships];
      return d !== 0 ? d : ((a.egp ? a.egp[0] : 9e9) - (b.egp ? b.egp[0] : 9e9));
    });
    document.getElementById('retailFilters').innerHTML = chipsHtml();
    document.getElementById('retailCount').textContent = list.length ? n(list.length) + ' متجر' : 'مفيش متجر بالفلتر ده';
    var empty = '<p class="none">جرّب تشيل فلتر.</p>';
    if (!list.length && f.q) {
      var others = B2B_LIST.filter(function (b) { return (b.name + ' ' + b.what).toLowerCase().indexOf(f.q.toLowerCase()) !== -1; });
      empty = '<p class="none">مفيش متجر تجزئة بالبحث ده.' +
        (others.length ? ' بس فيه <b>' + n(others.length) + '</b> جهة في «الجملة والمصانع» و«الشركات والشحن» بنفس الكلمة.' : '') + '</p>' +
        (others.length ? '<div class="deal-acts"><button class="chip" id="jumpB2B">افتح قسم الجملة والمصانع</button></div>' : '');
    }
    document.getElementById('retailList').innerHTML = list.map(retailCard).join('') || empty;
    cmpBar();
  }

  function renderB2B(kinds, hostId, countId) {
    var list = B2B_LIST.filter(function (b) { return kinds.indexOf(b.kind) !== -1; });
    if (f.q) list = list.filter(function (b) { return (b.name + ' ' + b.what).toLowerCase().indexOf(f.q.toLowerCase()) !== -1; });
    document.getElementById(countId).textContent = n(list.length) + ' جهة';
    document.getElementById(hostId).innerHTML = list.map(b2bCard).join('') || '<p class="none">مفيش نتيجة.</p>';
  }

  /* ---------- السوق ---------- */
  function priceGaps() {
    var rows = [];
    [['men', 'رجالي'], ['women', 'حريمي'], ['kids', 'أطفال']].forEach(function (c) {
      var withCat = RETAIL.filter(function (s) { return (s.cats || []).indexOf(c[0]) !== -1 && s.egp; });
      if (!withCat.length) return;
      var lo = withCat.slice().sort(function (a, b) { return a.egp[0] - b.egp[0]; })[0];
      var hi = withCat.slice().sort(function (a, b) { return b.egp[1] - a.egp[1]; })[0];
      rows.push({ cat: c[1], lo: lo, hi: hi, n: withCat.length });
    });
    var h = '<table class="tbl"><thead><tr><th>الفئة</th><th>أرخص بداية</th><th>أعلى نهاية</th><th>عدد المتاجر</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr><td>' + r.cat + '</td><td>' + esc(r.lo.name) + '<br><b>' + iso(n(r.lo.egp[0])) + ' ج</b></td><td>' + esc(r.hi.name) + '<br><b>' + iso(n(r.hi.egp[1])) + ' ج</b></td><td>' + iso(n(r.n)) + '</td></tr>';
    });
    h += '</tbody></table><p class="mk-src">الأرقام دي مدى السعر المعتاد لكل متجر (مش سعر قطعة واحدة)، وآخر مراجعة: ' +
      ((typeof PRICES_CHECKED !== 'undefined') ? PRICES_CHECKED.ar : '—') + '. للمقارنة الحقيقية افتح المتجرين وشوف نفس القطعة.</p>';
    return h;
  }

  function renderCheapMarkets() {
    var host = document.getElementById('cheapMarkets');
    if (!host || typeof CHEAP_MARKETS === 'undefined') return;
    host.innerHTML = CHEAP_MARKETS.items.map(function (m) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(m.n) + '</div>' +
        '<div class="badges"><span class="badge">' + esc(m.kind) + '</span></div></div>' +
        '<p class="cats">' + esc(m.area) + '</p>' +
        '<p class="ship">' + esc(m.what) + '</p></article>';
    }).join('');
    var src = document.getElementById('cheapMarketsSrc');
    if (src) src.innerHTML = 'الدليل منشور بتاريخ ' + esc(CHEAP_MARKETS.updated) + ' — المصدر: ' +
      '<a class="go" href="' + esc(CHEAP_MARKETS.src) + '" target="_blank" rel="noopener">' + esc(CHEAP_MARKETS.srcName) + '</a>. ' +
      'الأسعار بتتغير يوميًا، فاتأكد قبل ما تنزل.';
  }

  function renderMarket() {
    MARKET.repaint();
    MARKET.recalc();
    renderCheapMarkets();
    document.getElementById('priceGaps').innerHTML = priceGaps();
    document.getElementById('bannedList').innerHTML = BANNED.map(function (b) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(b.t) + '</div></div>' +
        '<p class="ship">' + esc(b.b) + '</p>' +
        '<div class="store-foot"><a class="go" href="' + esc(b.src) + '" target="_blank" rel="noopener">المصدر</a></div></article>';
    }).join('');
    document.getElementById('rareList').innerHTML = RARE.map(function (r) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(r.t) + '</div></div><p class="ship">' + esc(r.b) + '</p></article>';
    }).join('');
    document.getElementById('whyList').innerHTML = '<ul class="ul">' + WHY_PRICES_DIFFER.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>';
    document.getElementById('srcList').innerHTML = SOURCES.map(function (s) {
      return '<li><a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + '</a> — ' + esc(s.d) + '</li>';
    }).join('');
    document.getElementById('changelog').innerHTML = CHANGELOG.map(function (c) {
      return '<li><b>' + esc(c.d) + '</b> — ' + esc(c.t) + '</li>';
    }).join('');
  }

  /* ---------- العمولة والإعلان ---------- */
  function renderTerms() {
    var h = '<table class="tbl"><thead><tr><th>نوع الصفقة</th><th>نسبة الموقع</th><th>على صفقة ٥٬٠٠٠ ج</th></tr></thead><tbody>';
    Object.keys(LAWN.rates).forEach(function (k) {
      var r = LAWN.rates[k];
      h += '<tr><td>' + r.ar + '</td><td><b>' + iso(ar(r.pct) + '٪') + '</b></td><td>' + iso(n(Math.round(5000 * r.pct) / 100)) + ' ج</td></tr>';
    });
    h += '</tbody></table>';
    document.getElementById('rateCard').innerHTML = h;

    document.getElementById('payBox').innerHTML =
      '<p class="ship"><b>' + esc(LAWN.wallet.label) + ':</b> ' + esc(LAWN.wallet.note) + '</p>' +
      '<p class="ship"><b>' + esc(LAWN.instapay.label) + ':</b> ' + esc(LAWN.instapay.note) + '</p>' +
      '<p class="mk-src">مفيش أي رقم حساب منشور على الصفحة دي، ولا في أي ملف بيقراه الزائر.</p>';

    document.getElementById('adsList').innerHTML = LAWN.ads.map(function (a) {
      return '<article class="store"><div class="store-top"><div class="store-name">باقة ' + esc(a.name) + '</div>' +
        '<div class="badges"><span class="badge intl">' + ar(a.days) + ' يوم</span></div></div>' +
        '<p class="price"><b>' + n(a.price) + ' جنيه</b></p>' +
        '<ul class="ul">' + a.what.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' +
        '<div class="store-foot"><button class="go" data-copy="' + esc('طلب إعلان في كنز الملابس — باقة ' + a.name + ' (' + a.days + ' يوم / ' + a.price + ' جنيه)') + '">انسخ طلب الباقة</button></div></article>';
    }).join('');

    document.getElementById('adTerms').innerHTML = '<ol class="ul">' + LAWN.adTerms.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>';
    document.getElementById('commissionTerms').innerHTML = '<ol class="ul">' + LAWN.commissionTerms.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>';
    document.getElementById('complaintPolicy').innerHTML =
      '<ul class="ul">' +
      '<li>كل شكوى مؤكدة بتنزل نسبة الموقع <b>' + ar(LAWN.complaints.ratePenaltyPct) + ' نقطة مئوية</b>، والحد الأدنى ' + ar(LAWN.complaints.minRatePct) + '٪.</li>' +
      '<li>كل شكوى مؤكدة بتنزل التقييم <b>' + ar(LAWN.complaints.confirmedPenalty) + ' نجمة</b>، والشكوى اللي لسه بتتراجع ' + ar(LAWN.complaints.openPenalty) + ' نجمة مؤقتًا.</li>' +
      '<li>' + ar(LAWN.complaints.suspendAfter) + ' شكاوى مؤكدة = وقف إعلان المتجر لحد المراجعة.</li>' +
      '<li>الشكوى بترتبط برقم صفقة مكتملة، ومفيش شكوى بدون رقم صفقة.</li>' +
      '<li>سجل الشكاوى والتقييمات مفتوح للعرض في قسم «التقييم»: كل صف بتاريخه ورقم صفقته.</li>' +
      '<li>' + esc(LAWN.ratingNote) + '</li>' +
      '</ul>' +
      '<p class="mk-src">سجل الشكاوى الحالي: ' + n(REPUTATION.complaints.length) + ' شكوى، والتقييمات: ' + n(REPUTATION.ratings.length) + '. مفيش أي صف مكتوب من الموقع.</p>';
  }

  function calcCommission() {
    var amt = Number((document.getElementById('calcAmt') || {}).value);
    var kind = (document.getElementById('calcKind') || {}).value || 'retail';
    var out = document.getElementById('calcOut');
    if (!out) return;
    if (!isFinite(amt) || amt <= 0) { out.textContent = ''; return; }
    var pct = LAWN.rates[kind].pct;
    out.innerHTML = 'نسبة الموقع: <b>' + iso(ar(pct) + '٪') + '</b> = <b>' + iso(n(Math.round(amt * pct) / 100, 2)) + ' جنيه</b>' +
      '<br><span class="mk-src">التحصيل بيتفق عليه بعد تأكيد الصفقة من الطرفين. الباقي للبايع: ' +
      n(Math.round(amt * (100 - pct)) / 100, 2) + ' جنيه.</span>';
  }

  /* ---------- التقييم ---------- */
  function renderTrade() {
    var host = document.getElementById('checkoutBox');
    if (!host || typeof CHECKOUT === 'undefined') return;
    host.innerHTML = '<div class="mk-bad" style="font-size:13px"><b>الدفع على الموقع مش مفعّل.</b> ' + esc(CHECKOUT.reason) + '</div>' +
      '<p class="mk-src">مفيش أي بيانات كارت بتتطلب على الصفحة دي، ومفيش تحصيل بيتم من هنا.</p>' +
      '<table class="tbl"><thead><tr><th>طريقة الدفع</th><th>الحالة</th></tr></thead><tbody>' +
      (LAWN.payMethods || []).map(function (m) {
        return '<tr><td>' + esc(m.n) + '</td><td>' + (m.on ? '<b>مفعّلة</b>' : esc(m.st)) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<p class="ship"><b>' + esc(LAWN.instapay.label) + ':</b> ' + esc(LAWN.instapay.note) + '</p>' +
      '<ol class="ul">' + (LAWN.instapay.steps || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';

    document.getElementById('providersList').innerHTML = PROVIDERS.map(function (p) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(p.n) + '</div>' +
        '<div class="badges"><span class="badge intl">بوابة دفع</span></div></div>' +
        '<p class="ship"><b>الرسوم:</b> ' + esc(p.fees) + '</p>' +
        '<p class="ship"><b>الورق المطلوب:</b> ' + esc(p.docs) + '</p>' +
        '<p class="ship"><b>طرق الدفع:</b> ' + esc(p.methods) + '</p>' +
        '<p class="ship"><b>الحكم:</b> ' + esc(p.verdict) + '</p>' +
        '<div class="store-foot"><a class="go" href="' + esc(p.u) + '" target="_blank" rel="noopener">الموقع</a>' +
        '<a class="go" href="' + esc(p.src) + '" target="_blank" rel="noopener">المصدر</a></div></article>';
    }).join('');

    document.getElementById('paySteps').innerHTML = '<ol class="ul">' + PAYMENT_STEPS.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';

    document.getElementById('countriesList').innerHTML = COUNTRIES.map(function (c) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(c.n) + '</div></div>' +
        '<p class="ship"><b>الجهة:</b> ' + esc(c.a) + '</p><p class="ship">' + esc(c.x) + '</p>' +
        '<div class="store-foot"><a class="go" href="' + esc(c.u) + '" target="_blank" rel="noopener">الموقع الرسمي</a></div></article>';
    }).join('');

    document.getElementById('exportSteps').innerHTML = '<ol class="ul">' + EXPORT_EG.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    document.getElementById('importSteps').innerHTML = '<ol class="ul">' + IMPORT_DEST.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
  }

  function renderImport() {
    var host = document.getElementById('customsMethod');
    if (!host || typeof CUSTOMS === 'undefined') return;
    host.innerHTML = '<ul class="ul">' + CUSTOMS.method.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>';
    var news = document.getElementById('newsList');
    if (news && typeof MARKET_NEWS !== 'undefined') {
      news.innerHTML = MARKET_NEWS.map(function (x) {
        return '<article class="store"><div class="store-top"><div class="store-name">' + esc(x.t) + '</div>' +
          '<div class="badges"><span class="badge intl">' + esc(x.d) + '</span></div></div>' +
          '<p class="ship">' + esc(x.b) + '</p>' +
          '<div class="store-foot"><span class="dom">' + esc(x.s) + '</span>' +
          '<a class="go" href="' + esc(x.u) + '" target="_blank" rel="noopener">الخبر</a></div></article>';
      }).join('');
    }
    document.getElementById('customsTable').innerHTML =
      '<table class="tbl"><thead><tr><th>بند HS</th><th>البضاعة</th><th>الوارد</th><th>ضريبة القيمة المضافة</th></tr></thead><tbody>' +
      CUSTOMS.rows.map(function (r) {
        return '<tr><td class="mono" dir="ltr">' + esc(r.hs) + '</td><td>' + esc(r.item) + '<br><span class="mk-src">' + esc(r.note) + '</span></td>' +
          '<td><b>' + esc(r.duty) + '</b></td><td>' + esc(r.vat) + '</td></tr>';
      }).join('') + '</tbody></table>';
    document.getElementById('customsWarn').textContent = CUSTOMS.warn;
    document.getElementById('customsLookups').innerHTML = CUSTOMS.lookups.map(function (l) {
      return '<a class="chip" href="' + esc(l.u) + '" target="_blank" rel="noopener">' + esc(l.t) + '</a>';
    }).join('');

    document.getElementById('portsList').innerHTML = PORTS.map(function (p) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(p.n) + '</div></div><p class="ship">' + esc(p.r) + '</p></article>';
    }).join('');
    document.getElementById('portsNotes').innerHTML = '<ul class="ul">' + PORTS_NOTES.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';

    document.getElementById('fabricList').innerHTML = FABRICS.map(function (f) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(f.n) + '</div></div>' +
        '<p class="ship"><b>ينفع لإيه:</b> ' + esc(f.w) + '</p><p class="ship"><b>خد بالك:</b> ' + esc(f.c) + '</p></article>';
    }).join('');

    document.getElementById('cutsList').innerHTML = CUTS.map(function (c) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(c.n) + '</div></div><p class="ship">' + esc(c.w) + '</p></article>';
    }).join('');

    document.getElementById('brandsLocal').innerHTML = BRANDS_LOCAL.map(function (b) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(b.n) + '</div></div><p class="ship">' + esc(b.r) + '</p>' +
        '<div class="store-foot"><a class="go" href="' + esc(b.u) + '" target="_blank" rel="noopener">الموقع</a></div></article>';
    }).join('');

    document.getElementById('cnList').innerHTML = CN_FACTORIES.map(function (c) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(c.n) + '</div>' +
        '<div class="badges"><span class="badge ok">اتحقق</span></div></div><p class="ship">' + esc(c.r) + '</p>' +
        '<div class="store-foot"><a class="go" href="' + esc(c.u) + '" target="_blank" rel="noopener">الموقع</a></div></article>';
    }).join('');
    document.getElementById('cnNotes').innerHTML = '<ul class="ul">' + CN_NOTES.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }

  function renderProtection() {
    var host = document.getElementById('protList');
    if (!host) return;
    host.innerHTML = (typeof PROTECTION !== 'undefined' ? PROTECTION : []).map(function (p) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(p.t) + '</div></div>' +
        '<p class="ship">' + esc(p.b) + '</p></article>';
    }).join('');
  }

  function renderLocalMarkets() {
    var host = document.getElementById('localMarkets');
    if (!host || typeof LOCAL_MARKETS === 'undefined') return;
    host.innerHTML = LOCAL_MARKETS.map(function (m) {
      return '<article class="store"><div class="store-top"><div class="store-name">' + esc(m.name) + '</div>' +
        '<div class="badges"><span class="badge">' + esc(m.city) + '</span></div></div>' +
        '<p class="ship">' + esc(m.what) + '</p></article>';
    }).join('');
  }

  function renderReputation() {
    var stores = RETAIL.map(function (s) { return { id: s.id, name: s.name }; })
      .concat(B2B_LIST.map(function (b) { return { id: b.id, name: b.name }; }));
    var rows = stores.map(function (s) {
      var rep = repOf(s.id);
      return { s: s, rep: rep, rate: rateOf({ id: s.id, kind: 'retail' }) };
    }).sort(function (a, b) { return (b.rep.confirmed + b.rep.ratings) - (a.rep.confirmed + a.rep.ratings); });

    var totalC = REPUTATION.complaints.length, totalR = REPUTATION.ratings.length;
    document.getElementById('repSummary').innerHTML =
      '<p class="ship">إجمالي الشكاوى المسجلة: <b>' + n(totalC) + '</b> — إجمالي التقييمات الحقيقية: <b>' + n(totalR) + '</b>.</p>' +
      (totalC === 0 && totalR === 0
        ? '<p class="note-ok">لسه مفيش تقييمات من عملاء ولسه مفيش شكاوى مسجلة. ده مش «تقييم ٥ نجوم» — ده ببساطة إن مفيش بيانات من عملاء. رأي الموقع اللي في كل متجر مكتوب ومُوقّع إنه رأي الموقع، ومش بيتحسب هنا. أول ما صفقة تخلص ويقيّمها صاحبها، بتتسجل هنا بتاريخها ورقم صفقتها.</p>'
        : '') +
      '<div class="deal-acts">' +
        '<button class="chip" data-copy="شكوى على متجر — اسم المتجر: / رقم الصفقة: / نوع المشكلة: / التفاصيل: ">انسخ نموذج شكوى</button>' +
        '<button class="chip" data-copy="تقييم صفقة مكتملة — اسم المتجر: / رقم الصفقة: / عدد النجوم من ٥: / ملاحظة: ">انسخ نموذج تقييم</button>' +
      '</div>';

    var ft = document.getElementById('firstTraders');
    if (ft) {
      var merchants = REPUTATION.ratings.filter(function (r) { return r.by === 'merchant'; });
      ft.innerHTML = merchants.length
        ? merchants.map(function (r) {
            var st = RETAIL.concat(B2B_LIST).filter(function (x) { return x.id === r.store; })[0];
            return '<article class="store"><div class="store-top"><div class="store-name">' + esc(st ? st.name : r.store) + '</div>' +
              '<div class="badges"><span class="badge ok">تاجر متحقق</span></div></div>' +
              '<p class="ship">' + ar(r.stars) + ' من ٥ — صفقة ' + esc(r.deal || '') + ' في ' + esc(r.date || '') + '</p>' +
              (r.comment ? '<p class="ship">' + esc(r.comment) + '</p>' : '') + '</article>';
          }).join('')
        : '<p class="note-ok">لسه مفيش تاجر سجّل هنا. المكان ده بيتفتح لأول تاجر بعد صفقة حقيقية مكتملة — مش هيتكتب فيه اسم ولا رأي من عندنا.</p>' +
          '<div class="deal-acts"><button class="chip" data-copy="تقييم تاجر بعد صفقة مكتملة — اسم المتجر: / رقم الصفقة: / عدد النجوم من ٥: / ملاحظة: ">انسخ نموذج تقييم التاجر</button></div>';
    }
    if (totalC === 0 && totalR === 0) { document.getElementById('repTable').innerHTML = ''; return; }
    document.getElementById('repTable').innerHTML =
      '<table class="tbl"><thead><tr><th>المتجر</th><th>التقييم</th><th>شكاوى مؤكدة</th><th>نسبة الموقع</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + esc(r.s.name) + '</td>' +
          '<td>' + (r.rep.rated ? ar(r.rep.rating.toFixed(2)) : 'لسه مفيش') + '</td>' +
          '<td>' + ar(r.rep.confirmed) + (r.rep.open ? ' (+' + ar(r.rep.open) + ' بتتراجع)' : '') + '</td>' +
          '<td>' + ar(r.rate.pct) + '٪</td></tr>';
      }).join('') + '</tbody></table>';
  }

  /* ---------- دعم العلامات المحلية ---------- */
  function dom(u) {
    return String(u || '').replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  }
  function renderSupport() {
    if (typeof SUPPORT === 'undefined') return;
    var lead = document.getElementById('supportLead');
    var dis = document.getElementById('supportDisclaim');
    var host = document.getElementById('supportList');
    var upd = document.getElementById('supportUpdated');
    if (!host) return;
    if (lead) lead.textContent = SUPPORT.lead || '';
    if (dis) { dis.textContent = SUPPORT.disclaim || ''; dis.hidden = !SUPPORT.disclaim; }
    if (upd) upd.textContent = 'آخر تحديث للقسم: ' + (SUPPORT.updated || '—');
    var ST = {
      live: { ar: 'نافذ', cls: 'ok' },
      bill: { ar: 'مشروع في المسار', cls: 'warn' }
    };
    host.innerHTML = (SUPPORT.items || []).map(function (it) {
      var st = ST[it.status] || { ar: it.statusAr || '', cls: '' };
      var h = '<article class="store"><div class="store-top"><div class="store-name">' + esc(it.t) + '</div>' +
        '<div class="badges"><span class="badge ' + (st.cls === 'ok' ? 'ok' : '') + '">' + esc(it.statusAr || st.ar) + '</span></div></div>' +
        '<p class="ship">' + esc(it.what) + '</p>' +
        (it.forWho ? '<p class="ship"><b>لمين:</b> ' + esc(it.forWho) + '</p>' : '') +
        '<table class="tbl"><thead><tr><th>البند</th><th>الرقم</th><th>المصدر</th></tr></thead><tbody>' +
        (it.facts || []).map(function (f) {
          return '<tr><td>' + esc(f.k) + '</td><td><b>' + esc(f.v) + '</b></td>' +
            '<td><a class="go" href="' + esc(f.src) + '" target="_blank" rel="noopener">' + esc(dom(f.src)) + '</a></td></tr>';
        }).join('') + '</tbody></table>' +
        '<p class="mk-src">المصدر: ' + esc(it.srcName || '') + ' — ' + esc(it.srcDate || '') + ' · آخر تحديث للبند: ' + esc(it.updated || '') + '</p>' +
        (it.applyNote ? '<p class="mk-src">' + esc(it.applyNote) + '</p>' : '') +
        '<div class="store-foot"><span class="dom">رسمي</span>' +
        '<a class="go" href="' + esc(it.apply.url) + '" target="_blank" rel="noopener">' + esc(it.apply.label) + '</a></div></article>';
      return h;
    }).join('');
  }

  /* ---------- التابات ---------- */
  var TABS = ['shops', 'retail', 'b2b', 'companies', 'market', 'import', 'calc', 'trade', 'deals', 'support', 'terms'];
  function show(tab) {
    TABS.forEach(function (t) {
      var el = document.getElementById('sec-' + t);
      if (el) el.hidden = (t !== tab);
    });
    document.querySelectorAll('#tabbar .chip').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.setAttribute('aria-pressed', String(on));
      if (on && b.scrollIntoView) {
        try { b.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {}
      }
    });
    if (tab === 'market') MARKET.repaint();
    if (tab === 'support') renderSupport();
    if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
  }

  function bindTabs() {
    document.getElementById('tabbar').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (b) { show(b.getAttribute('data-tab')); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    document.getElementById('retailFilters').addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (!b) return;
      f[b.getAttribute('data-k')] = b.getAttribute('data-v');
      renderRetail();
    });
    document.addEventListener('click', function (e) {
      var c = e.target.closest('[data-cmp]');
      if (c) { cmpToggle(c.getAttribute('data-cmp')); return; }
      if (e.target.id === 'jumpB2B') { show('b2b'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (e.target.id === 'cmpShow') { cmpSheet(); return; }
      if (e.target.id === 'cmpClear') { CMP = []; renderRetail(); return; }
      if (e.target.closest('[data-cmp-close]')) { var sh = document.getElementById('cmpSheet'); if (sh) sh.remove(); }
    });
    document.getElementById('search').addEventListener('input', function (e) {
      f.q = e.target.value.trim();
      renderRetail();
      renderB2B(['wholesale', 'factory'], 'b2bList', 'b2bCount');
      renderB2B(['brand', 'logistics'], 'companiesList', 'companiesCount');
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-copy]');
      if (!b) return;
      var t = b.getAttribute('data-copy');
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { b.textContent = 'اتنسخ ✓'; }, function () { alert(t); });
      else alert(t);
    });
    document.addEventListener('input', function (e) {
      if (e.target && (e.target.id === 'calcAmt' || e.target.id === 'calcKind')) calcCommission();
    });
    document.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'calcKind') calcCommission();
    });
  }

  function start() {
    renderRetail();
    renderB2B(['wholesale', 'factory'], 'b2bList', 'b2bCount');
    renderB2B(['brand', 'logistics'], 'companiesList', 'companiesCount');
    renderMarket();
    renderTerms();
    renderReputation();
    DEALS.start(document.getElementById('dealsApp'));
    CUSTOMERS.start(document.getElementById('customersApp'));
    renderImport();
    if (typeof CALC !== 'undefined') CALC.start(document.getElementById('calcApp'));
    renderTrade();
    renderProtection();
    renderLocalMarkets();
    MARKET.start();
    bindTabs();

    fetch('health.json', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) { HEALTH = j; renderRetail(); renderB2B(['wholesale', 'factory'], 'b2bList', 'b2bCount'); renderB2B(['brand', 'logistics'], 'companiesList', 'companiesCount'); })
      .catch(function () { HEALTH = null; });

    var initial = (location.hash || '').replace('#', '');
    show(TABS.indexOf(initial) !== -1 ? initial : 'retail');
  }

  /* شريط أوفلاين: لما النت يقطع بنقول للزائر إن اللي بيقراه آخر نسخة محفوظة */
  function offlineBar() {
    var host = document.getElementById('marketStrip');
    if (!host) return;
    var old = document.getElementById('offBar');
    if (navigator.onLine) { if (old) old.remove(); return; }
    if (old) return;
    var d = document.createElement('div');
    d.id = 'offBar';
    d.className = 'note-demo';
    d.style.margin = '8px 0';
    d.innerHTML = 'أوفلاين — بتقرا آخر نسخة محفوظة على جهازك. الأرقام والأخبار بتاريخ آخر تحديث ليها، والطلبات محتاجة نت.';
    host.parentNode.insertBefore(d, host);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.addEventListener('offline', offlineBar);
  window.addEventListener('online', offlineBar);
  setTimeout(offlineBar, 400);
})();
