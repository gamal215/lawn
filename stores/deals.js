/* ------------------------------------------------------------------
   سجل الصفقات — بيتسجل على جهاز اللي بيفتح الصفحة (localStorage).
   مفيش سيرفر ومفيش حساب: السجل اللي بتعمله هنا محفوظ عندك، وبتنبعت
   نسخة نصية للطرف التاني على الواتساب فتبقى مع الاتنين نفس الصفقة.
   بيانات التحصيل (InstaPay) مش موجودة في الموقع خالص.
------------------------------------------------------------------ */
var DEALS = (function () {
  var KEY = 'lawn.deals.v1';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(x) { return String(x).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function n2(x) {
    var v = Number(x || 0).toFixed(2).split('.');
    v[0] = v[0].replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    return ar(v.join('.'));
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nowISO() { return new Date().toISOString(); }

  function all() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function save(list) { localStorage.setItem(KEY, JSON.stringify(list)); }
  function get(id) { return all().filter(function (d) { return d.id === id; })[0] || null; }
  function patch(id, p) {
    var l = all();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) { for (var k in p) l[i][k] = p[k]; break; }
    save(l);
  }
  function nextId() {
    var l = all(), y = new Date().getFullYear(), max = 0;
    l.forEach(function (d) {
      var m = /^L-(\d{4})-(\d+)$/.exec(d.id || '');
      if (m && +m[1] === y) max = Math.max(max, +m[2]);
    });
    return 'L-' + y + '-' + String(max + 1).padStart(4, '0');
  }

  /* نسبة الموقع على الصفقة: بتتحسب من نوع المتجر أو من نوع الصفقة الحر */
  function commissionFor(deal) {
    var kind = deal.kind || 'retail';
    var base = (LAWN.rates[kind] || LAWN.rates.retail).pct;
    var rep = typeof repOf === 'function' && deal.storeId ? repOf(deal.storeId) : { confirmed: 0 };
    var pct = base - (rep.confirmed || 0) * LAWN.complaints.ratePenaltyPct;
    if (pct < LAWN.complaints.minRatePct) pct = LAWN.complaints.minRatePct;
    pct = Math.round(pct * 100) / 100;
    var total = Number(deal.total) || 0;
    return { base: base, pct: pct, amount: Math.round(total * pct) / 100 };
  }

  function haversine(a, b) {
    if (!a || !b) return null;
    var R = 6371000, rad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * rad, dLon = (b.lng - a.lng) * rad;
    var la1 = a.lat * rad, la2 = b.lat * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }

  function mapsLink(p) { return 'https://www.google.com/maps/?q=' + p.lat.toFixed(6) + ',' + p.lng.toFixed(6); }

  function dealText(d) {
    var c = commissionFor(d);
    var L = [];
    L.push('صفقة لون — ' + d.id);
    L.push('التاريخ: ' + new Date(d.createdAt).toLocaleDateString('ar-EG'));
    L.push('المتجر: ' + (d.storeName || '—') + (d.storeId ? ' (' + d.storeId + ')' : ''));
    L.push('القطعة: ' + (d.item || '—') + ' × ' + (d.qty || 1));
    L.push('قيمة الصفقة: ' + n2(d.total) + ' جنيه');
    L.push('نسبة الموقع: ' + ar(c.pct) + '٪ = ' + n2(c.amount) + ' جنيه');
    L.push('الطرف الأول: ' + (d.partyA || '—'));
    L.push('الطرف التاني: ' + (d.partyB || '—'));
    L.push('الشروط: ' + (d.terms || '—'));
    L.push('الحالة: ' + (LAWN.dealStatus[d.status] ? LAWN.dealStatus[d.status].ar : d.status));
    L.push('تأكيد الطرف الأول: ' + (d.confirmA ? 'تم' : 'لسه'));
    L.push('تأكيد الطرف التاني: ' + (d.confirmB ? 'تم' : 'لسه'));
    if (d.meeting) L.push('نقطة اللقاء: ' + mapsLink(d.meeting));
    L.push('— السجل ده محفوظ عند الطرفين بالنص ده، ومفيش نسخة على سيرفر.');
    return L.join('\n');
  }

  function waLink(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }
  /* مفيش رقم في أي لينك: بننسخ النص والزائر بيبعته بنفسه */
  function ownerWa(text) { return '#'; }

  /* ---------------- الرسم ---------------- */
  var root, openId = null;

  function statusChip(st) {
    var s = LAWN.dealStatus[st] || LAWN.dealStatus.draft;
    return '<span class="badge ' + s.cls + '">' + s.ar + '</span>';
  }

  function card(d) {
    var c = commissionFor(d);
    var rep = typeof repOf === 'function' && d.storeId ? repOf(d.storeId) : null;
    var open = openId === d.id;
    var h = '<article class="store deal" data-id="' + esc(d.id) + '">' +
      '<div class="store-top"><div class="store-name">' + esc(d.id) + ' — ' + esc(d.item || 'صفقة') + '</div>' +
        '<div class="badges">' + statusChip(d.status) + '</div></div>' +
      '<p class="price"><b>' + n2(d.total) + ' جنيه</b> <span class="usd">— نسبة الموقع ' + ar(c.pct) + '٪ = ' + n2(c.amount) + ' جنيه</span></p>' +
      '<p class="cats">' + esc(d.storeName || 'من غير متجر') + ' · ' + ar(d.qty || 1) + ' قطعة · ' + new Date(d.createdAt).toLocaleDateString('ar-EG') + '</p>' +
      '<div class="store-foot"><span class="dom">' + (d.confirmA ? '✓' : '○') + ' ' + (d.confirmB ? '✓' : '○') + ' تأكيد الطرفين</span>' +
        '<button class="go" data-act="toggle">' + (open ? 'اقفل' : 'افتح الصفقة') + '</button></div>';

    if (open) {
      var dist = d.meeting && d.meetingB ? haversine(d.meeting, d.meetingB) : null;
      h += '<div class="deal-body">' +
        '<p class="ship"><b>الطرف الأول:</b> ' + esc(d.partyA || '—') + ' — <b>الطرف التاني:</b> ' + esc(d.partyB || '—') + '</p>' +
        '<p class="ship"><b>الشروط:</b> ' + esc(d.terms || '—') + '</p>' +
        (rep ? '<p class="ship"><b>سمعة المتجر:</b> تقييم ' + ar(rep.rating.toFixed(2)) + ' من ٥ — شكاوى مؤكدة: ' + ar(rep.confirmed) + (rep.rated ? ' — على ' + ar(rep.ratings) + ' تقييم' : ' — لسه مفيش تقييمات') + '</p>' : '') +
        '<div class="deal-acts">' +
          '<button class="chip" data-act="confirmA">' + (d.confirmA ? 'الطرف الأول أكد ✓' : 'تأكيد الطرف الأول') + '</button>' +
          '<button class="chip" data-act="confirmB">' + (d.confirmB ? 'الطرف التاني أكد ✓' : 'تأكيد الطرف التاني') + '</button>' +
          '<button class="chip" data-act="copy">نسخ نص الصفقة</button>' +
          '<a class="chip" href="' + esc(waLink(dealText(d))) + '" target="_blank" rel="noopener">ابعتها واتساب</a>' +
        '</div>' +
        '<div class="deal-acts">' +
          ['agreed', 'delivered', 'done', 'failed', 'cancelled'].map(function (st) {
            return '<button class="chip" data-act="status" data-st="' + st + '" aria-pressed="' + (d.status === st) + '">' + LAWN.dealStatus[st].ar + '</button>';
          }).join('') +
        '</div>' +
        gpsBlock(d, dist) +
        (d.status === 'done'
          ? '<div class="note-ok"><b>الصفقة مكتملة.</b> بيانات التحصيل بتتبعت للطرف اللي عليه الدفع بعد تأكيد الطرفين — مش منشورة على الموقع.' +
            '<div class="deal-acts"><button class="chip" data-act="copyreq">انسخ طلب بيانات التحصيل</button>' +
            '<button class="chip" data-act="copyrate">انسخ طلب التقييم</button></div>' +
            '<p class="mk-src">انسخ النص وابعته للإدارة من قناتك. مفيش رقم شخصي منشور على الموقع.</p></div>'
          : '') +
        '<div class="deal-acts"><button class="chip danger" data-act="del">مسح الصفقة من جهازي</button></div>' +
      '</div>';
    }
    return h + '</article>';
  }

  function gpsBlock(d, dist) {
    var m = d.meeting;
    return '<div class="gps">' +
      '<p class="gps-t"><b>نقطة اللقاء (اختياري — بموافقتك بس)</b></p>' +
      (m
        ? '<p class="ship">اتسجلت: <a href="' + esc(mapsLink(m)) + '" target="_blank" rel="noopener">افتح على الخريطة</a> — دقة ± ' + ar(Math.round(m.acc || 0)) + ' متر' +
          (dist != null ? ' — المسافة بين نقطتي الطرفين: ' + ar(dist >= 1000 ? (dist / 1000).toFixed(1) + ' كم' : dist + ' متر') : '') + '</p>'
        : '<p class="ship">مفيش نقطة مسجلة. الموقع مش بياخد موقعك غير لما تدوس وتوافق.</p>') +
      '<div class="deal-acts">' +
        '<button class="chip" data-act="gpsA">' + (d.confirmArriveA ? 'وصلت (الطرف الأول) ✓' : 'أنا هنا — تأكيد وصول الطرف الأول') + '</button>' +
        '<button class="chip" data-act="gpsB">' + (d.confirmArriveB ? 'وصلت (الطرف التاني) ✓' : 'أنا هنا — تأكيد وصول الطرف التاني') + '</button>' +
      '</div>' +
    '</div>';
  }

  function render() {
    if (!root) return;
    var l = all().slice().sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); });
    var head = '<div class="toolbar"><span class="count">' + (l.length ? ar(l.length) + ' صفقة في السجل' : 'السجل فاضي') + '</span>' +
      '<button class="chip" id="newDeal">صفقة جديدة</button></div>';
    var doneCount = l.filter(function (d) { return d.status === 'done'; }).length;
    var sum = l.filter(function (d) { return d.status === 'done'; }).reduce(function (a, d) { return a + commissionFor(d).amount; }, 0);
    var stat = l.length
      ? '<p class="mk-src">مكتمل: ' + ar(doneCount) + ' — إجمالي نسبة الموقع على المكتمل: ' + n2(sum) + ' جنيه.</p>'
      : '<p class="mk-src">مفيش صفقات مسجلة على الجهاز ده. أول صفقة بتتعمل من زرار «صفقة جديدة».</p>';
    root.innerHTML = head + stat + (l.length ? l.map(card).join('') : '');
  }

  function formHtml() {
    var kinds = Object.keys(LAWN.rates).map(function (k) {
      return '<option value="' + k + '">' + LAWN.rates[k].ar + ' — ' + ar(LAWN.rates[k].pct) + '٪</option>';
    }).join('');
    return '<div class="sheet" id="dealSheet"><div class="sheet-bg" data-act="close"></div>' +
      '<div class="sheet-card"><button class="sheet-x" data-act="close">×</button>' +
      '<h3>صفقة جديدة</h3>' +
      '<p class="row">الشروط والاسمين والرقم بيتكتبوا هنا، والسجل بيتحفظ على جهازك وبيتبعت نصه للطرف التاني.</p>' +
      '<label class="fld">القطعة<input id="dItem" type="text" placeholder="مثال: ٢٠ تيشيرت قطن أبيض"></label>' +
      '<label class="fld">الكمية<input id="dQty" type="number" min="1" value="1"></label>' +
      '<label class="fld">قيمة الصفقة بالجنيه<input id="dTotal" type="number" min="0" step="0.01" placeholder="5000"></label>' +
      '<label class="fld">نوع الصفقة<select id="dKind">' + kinds + '</select></label>' +
      '<label class="fld">اسم المتجر (اختياري)<input id="dStore" type="text" placeholder="اسم المتجر اللي في الصفحة"></label>' +
      '<label class="fld">الطرف الأول<input id="dA" type="text" placeholder="اسم + رقم"></label>' +
      '<label class="fld">الطرف التاني<input id="dB" type="text" placeholder="اسم + رقم"></label>' +
      '<label class="fld">عميل من دفتر العملاء (اختياري)<select id="dCust"><option value="">—</option></select></label>' +
      '<label class="fld">الشروط<textarea id="dTerms" rows="3" placeholder="مثال: دفعة مقدمة ٥٠٪، الشحن على البايع، الاستبدال خلال ١٤ يوم، التسليم ٥ أيام"></textarea></label>' +
      '<div class="deal-acts"><button class="chip" data-act="save">احفظ الصفقة</button><button class="chip" data-act="close">إلغاء</button></div>' +
      '<p class="mk-src">مفيش رقم تحصيل بيتحفظ هنا. بيانات InstaPay بتتبعت بعد تأكيد الطرفين.</p>' +
      '</div></div>';
  }

  function openForm() {
    var host = document.createElement('div');
    host.innerHTML = formHtml();
    document.body.appendChild(host.firstChild);
    var sel = document.getElementById('dCust');
    if (sel && typeof CUSTOMERS !== 'undefined' && CUSTOMERS.ready()) {
      CUSTOMERS.names().forEach(function (c) {
        var o = document.createElement('option');
        o.value = c.id; o.textContent = c.label;
        sel.appendChild(o);
      });
    }
  }
  function closeSheet() {
    var s = document.getElementById('dealSheet');
    if (s) s.remove();
  }

  function saveForm() {
    var v = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
    var total = Number(v('dTotal'));
    if (!v('dItem') || !isFinite(total) || total <= 0) {
      alert('اكتب اسم القطعة وقيمة الصفقة.');
      return;
    }
    var kind = v('dKind') || 'retail';
    var d = {
      id: nextId(), createdAt: nowISO(),
      item: v('dItem'), qty: Number(v('dQty')) || 1, total: total,
      kind: kind, storeName: v('dStore'), storeId: null,
      partyA: v('dA'), partyB: v('dB'), terms: v('dTerms'),
      status: 'draft', confirmA: null, confirmB: null,
      meeting: null, meetingB: null, confirmArriveA: false, confirmArriveB: false
    };
    var custEl = document.getElementById('dCust');
    var custId = custEl ? custEl.value : '';
    if (custId && typeof CUSTOMERS !== 'undefined') { d.customerId = custId; CUSTOMERS.bump(custId); }
    var l = all(); l.push(d); save(l);
    closeSheet(); openId = d.id; render();
  }

  function askGeo(id, side) {
    var ok = confirm('الموقع هياخد مكانك الحالي عشان يسجل نقطة اللقاء على الصفقة ' + id + '.\nده بيحصل بموافقتك، وبيتحفظ على جهازك بس. تكمل؟');
    if (!ok) return;
    if (!navigator.geolocation) { alert('جهازك أو المتصفح مش بيدعم تحديد الموقع.'); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      var p = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy, at: nowISO() };
      var d = get(id); if (!d) return;
      if (side === 'A') patch(id, { meeting: p, confirmArriveA: true });
      else patch(id, { meetingB: p, confirmArriveB: true });
      render();
    }, function () {
      alert('مقدرناش ناخد الموقع. اتأكد إن صلاحية الموقع مسموحة للمتصفح وجرب تاني.');
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }

  function bind() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'close') { closeSheet(); return; }
      if (act === 'save') { saveForm(); return; }
      var host = e.target.closest('.deal');
      var id = host ? host.getAttribute('data-id') : null;
      if (act === 'toggle' && id) { openId = openId === id ? null : id; render(); return; }
      if (!id) return;
      var d = get(id); if (!d) return;
      if (act === 'confirmA') { patch(id, { confirmA: d.confirmA ? null : nowISO() }); render(); }
      else if (act === 'confirmB') { patch(id, { confirmB: d.confirmB ? null : nowISO() }); render(); }
      else if (act === 'status') { patch(id, { status: b.getAttribute('data-st') }); render(); }
      else if (act === 'copy') {
        var t = dealText(d);
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { b.textContent = 'اتنسخ ✓'; }, function () { alert(t); });
        else alert(t);
      }
      else if (act === 'copyreq') {
        var t1 = 'طلب بيانات تحصيل للصفقة ' + d.id + ' — ' + (d.storeName || '');
        if (navigator.clipboard) navigator.clipboard.writeText(t1).then(function () { b.textContent = 'اتنسخ ✓'; }, function () { alert(t1); }); else alert(t1);
      }
      else if (act === 'copyrate') {
        var t2 = 'تقييم صفقة ' + d.id + ' — ' + (d.storeName || '') + ' — عدد النجوم من ٥: ';
        if (navigator.clipboard) navigator.clipboard.writeText(t2).then(function () { b.textContent = 'اتنسخ ✓'; }, function () { alert(t2); }); else alert(t2);
      }
      else if (act === 'gpsA') { askGeo(id, 'A'); }
      else if (act === 'gpsB') { askGeo(id, 'B'); }
      else if (act === 'del') {
        if (!confirm('تمسح الصفقة ' + id + ' من الجهاز ده؟')) return;
        save(all().filter(function (x) { return x.id !== id; })); render();
      }
    });
    document.addEventListener('click', function (e) {
      if (e.target && e.target.id === 'newDeal') openForm();
    });
  }

  return {
    start: function (el) { root = el; bind(); render(); },
    list: all, commissionFor: commissionFor, text: dealText, refresh: render
  };
})();
