/* ------------------------------------------------------------------
   حاسبة تكلفة الاستيراد — بتجمع تكلفة القطعة الواصلة مصر قبل ما تشتري.
   كل نسبة جمركية ليها مصدرها، وبتتعدل بإيد المستخدم. مفيش رقم مخترع:
   المصاريف اللي مش معلومة (تخليص/ميناء) المستخدم بيكتبها بنفسه.
------------------------------------------------------------------ */
var CALC = (function () {
  function iso(s) { return '<span dir="ltr" style="unicode-bidi:isolate">' + s + '</span>'; }
  /* كل أرقام الحاسبة لاتينية: فاصلة للآلاف ونقطة للعشري، والسالب قبل الرقم */
  function money(n) {
    if (!isFinite(n)) return '—';
    var v = Math.abs(n).toFixed(2).split('.');
    v[0] = v[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return iso((n < 0 ? '-' : '') + v.join('.'));
  }
  function pct(n) { return iso(String(n) + '%'); }
  function num(id, dflt) {
    var el = document.getElementById(id);
    var v = el ? Number(el.value) : NaN;
    return isFinite(v) && v >= 0 ? v : dflt;
  }

  var DUTIES = [
    { id: 'garments', label: 'ملابس جاهزة مستوردة (بنود 61 و62) — 40%', pct: 40 },
    { id: 'silk', label: 'أقمشة حرير ≥85% (بند 5007.20) — 10%', pct: 10 },
    { id: 'none', label: 'منطقة حرة / معفى — 0%', pct: 0 },
    { id: 'custom', label: 'نسبة من التعريفة (أكتبها بنفسك)', pct: null }
  ];

  function usdRate() {
    var s = (typeof MARKET !== 'undefined' && MARKET.state) ? MARKET.state : null;
    return s && s.fx === 'ok' && s.usd ? s.usd : null;
  }

  function html() {
    var r = usdRate();
    var dutyOpts = DUTIES.map(function (d) {
      return '<option value="' + d.id + '">' + d.label + '</option>';
    }).join('');
    return '' +
      '<article class="store"><div class="store-top"><div class="store-name">بيانات الشحنة</div>' +
      '<div class="badges"><span class="badge ' + (r ? 'ok' : 'no') + '" id="cRateBadge">' + (r ? 'سعر الدولار من المصدر: ' + money(r) : 'سعر الدولار مش متاح — اكتبه بنفسك') + '</span></div>' +
      '</div>' +
      '<label class="fld">قيمة البضاعة<input id="cValue" type="number" min="0" step="1" value="1000" placeholder="مثال: 1000"></label>' +
      '<label class="fld">العملة<select id="cCur"><option value="USD">دولار أمريكي</option><option value="EGP">جنيه مصري</option></select></label>' +
      '<label class="fld">سعر الدولار (جنيه)<input id="cRate" type="number" min="0" step="0.01" value="' + (r ? r.toFixed(2) : '') + '" placeholder="54.26"></label>' +
      '<label class="fld">الشحن الدولي (بنفس عملة البضاعة)<input id="cShip" type="number" min="0" step="1" value="150" placeholder="مثال: 150"></label>' +
      '<label class="fld">التأمين % من قيمة البضاعة<input id="cIns" type="number" min="0" step="0.1" value="1"></label>' +
      '<label class="fld">نسبة الوارد الجمركي<select id="cDuty">' + dutyOpts + '</select></label>' +
      '<label class="fld" id="cDutyWrap" style="display:none">نسبة الوارد اللي عندك ٪<input id="cDutyCustom" type="number" min="0" max="300" step="0.5" placeholder="40"></label>' +
      '<label class="fld">ضريبة القيمة المضافة 14%<select id="cVat"><option value="14">نعم — 14%</option><option value="0">لأ</option></select></label>' +
      '<label class="fld">تخليص وميناء ومناولة (جنيه — من عرض المخلّص)<input id="cPort" type="number" min="0" step="10" value="5000" placeholder="مثال: 5000"></label>' +
      '<label class="fld">عدد القطع في الشحنة<input id="cQty" type="number" min="1" step="1" value="100"></label>' +
      '<label class="fld">سعر بيع القطعة المتوقع (جنيه)<input id="cSell" type="number" min="0" step="1" value="1400" placeholder="مثال: 1400"></label>' +
      '</article>' +
      '<div class="toolbar"><span class="count">النتيجة</span><span class="deal-acts" style="margin:0">' +
      '<button class="chip" id="cCopy">انسخ الحساب</button></span></div>' +
      '<div id="cOut"></div>' +
      '<p class="mk-src">الحساب: القيمة + الشحن + التأمين = CIF، وبعدها الوارد على CIF، والضريبة على (CIF + الوارد)، وبعدها مصاريف التخليص. النسب الجمركية المعلبة من التعريفة/مصادر القسم فوق وبتتأكد على بندك قبل الشحنة؛ والتخليص والميناء بتكتبهم من عرض المخلّص لأنها بتختلف بالميناء والوكيل.</p>';
  }

  function compute() {
    var cur = (document.getElementById('cCur') || {}).value || 'USD';
    var rate = num('cRate', 0);
    var value = num('cValue', 0);
    var ship = num('cShip', 0);
    var insPct = num('cIns', 0);
    var port = num('cPort', 0);
    var qty = Math.max(1, num('cQty', 1));
    var sell = num('cSell', 0);
    var vatPct = num('cVat', 14);

    var dSel = (document.getElementById('cDuty') || {}).value || 'garments';
    var dutyPct = 0;
    if (dSel === 'custom') dutyPct = num('cDutyCustom', 0);
    else DUTIES.forEach(function (d) { if (d.id === dSel) dutyPct = d.pct; });

    var fx = cur === 'USD' ? rate : 1;
    if (cur === 'USD' && !(rate > 0)) return { error: 'اكتب سعر الدولار أو خلّي العملة جنيه.' };

    var valueEgp = value * fx;
    var shipEgp = ship * fx;
    var insEgp = valueEgp * (insPct / 100);
    var cif = valueEgp + shipEgp + insEgp;
    var duty = cif * (dutyPct / 100);
    var vat = (cif + duty) * (vatPct / 100);
    var total = cif + duty + vat + port;
    var perPiece = total / qty;
    var profit = sell > 0 ? (sell * qty) - total : null;
    var margin = (sell > 0 && sell * qty > 0) ? (profit / (sell * qty)) * 100 : null;

    return {
      valueEgp: valueEgp, shipEgp: shipEgp, insEgp: insEgp, cif: cif,
      dutyPct: dutyPct, duty: duty, vatPct: vatPct, vat: vat, port: port,
      total: total, qty: qty, perPiece: perPiece, profit: profit, margin: margin
    };
  }

  function render() {
    var host = document.getElementById('cOut');
    if (!host) return;
    var r = compute();
    if (r.error) { host.innerHTML = '<p class="mk-bad">' + r.error + '</p>'; return; }
    var rows = [
      ['قيمة البضاعة', money(r.valueEgp) + ' جنيه'],
      ['الشحن', money(r.shipEgp) + ' جنيه'],
      ['التأمين', money(r.insEgp) + ' جنيه'],
      ['قيمة CIF (الأساس الجمركي)', money(r.cif) + ' جنيه'],
      ['الوارد الجمركي (' + pct(r.dutyPct) + ')', money(r.duty) + ' جنيه'],
      ['ضريبة القيمة المضافة (' + pct(r.vatPct) + ')', money(r.vat) + ' جنيه'],
      ['تخليص وميناء', money(r.port) + ' جنيه'],
      ['إجمالي التكلفة الواصلة', money(r.total) + ' جنيه'],
      ['تكلفة القطعة', money(r.perPiece) + ' جنيه']
    ];
    if (r.profit != null) {
      rows.push(['إجمالي البيع المتوقع', money(r.total + r.profit) + ' جنيه']);
      rows.push(['الربح قبل أي مصاريف تانية', money(r.profit) + ' جنيه']);
      rows.push(['هامش الربح', iso(r.margin.toFixed(1) + '%')]);
    }
    host.innerHTML = '<table class="tbl"><tbody>' + rows.map(function (x) {
      return '<tr><td>' + x[0] + '</td><td><b>' + x[1] + '</b></td></tr>';
    }).join('') + '</tbody></table>' +
      (r.margin != null && r.margin < 0 ? '<p class="mk-bad">بهامش سالب: بسعر البيع ده الشحنة خسرانة — يا تكبر سعر البيع، يا تصغّر الشحن/الكمية.</p>' : '');
  }

  function text() {
    var r = compute();
    if (r.error) return r.error;
    var L = ['حساب استيراد — كنز الملابس'];
    L.push('قيمة البضاعة: ' + money(r.valueEgp) + ' جنيه');
    L.push('CIF: ' + money(r.cif) + ' جنيه');
    L.push('الوارد ' + r.dutyPct + '%: ' + r.duty.toFixed(2) + ' جنيه');
    L.push('ضريبة ' + r.vatPct + '%: ' + r.vat.toFixed(2) + ' جنيه');
    L.push('تخليص وميناء: ' + money(r.port) + ' جنيه');
    L.push('الإجمالي: ' + money(r.total) + ' جنيه');
    L.push('تكلفة القطعة: ' + money(r.perPiece) + ' جنيه (' + r.qty + ' قطعة)');
    if (r.profit != null) L.push('الربح المتوقع: ' + r.profit.toFixed(2) + ' جنيه — هامش ' + r.margin.toFixed(1) + '%');
    return L.join('\n');
  }

  function bind() {
    document.addEventListener('input', function (e) {
      if (e.target && /^c(Value|Cur|Rate|Ship|Ins|Duty|DutyCustom|Vat|Port|Qty|Sell)$/.test(e.target.id)) {
        var w = document.getElementById('cDutyWrap');
        var d = document.getElementById('cDuty');
        if (w && d) w.style.display = d.value === 'custom' ? 'block' : 'none';
        render();
      }
    });
    document.addEventListener('change', function (e) {
      if (e.target && /^c(Duty|Cur|Vat)$/.test(e.target.id)) {
        var w = document.getElementById('cDutyWrap');
        var d = document.getElementById('cDuty');
        if (w && d) w.style.display = d.value === 'custom' ? 'block' : 'none';
        render();
      }
    });
    document.addEventListener('click', function (e) {
      if (e.target && e.target.id === 'cCopy') {
        var t = text();
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { e.target.textContent = 'اتنسخ ✓'; }, function () { alert(t); });
        else alert(t);
      }
    });
  }

  /* سعر الدولار بيوصل بعد رسم الحاسبة — بنملا الخانة لو فاضية */
  function fillRate(rate) {
    var el = document.getElementById('cRate');
    if (!el || el.value) return;
    if (!(rate > 0)) return;
    el.value = Number(rate).toFixed(2);
    var b = document.getElementById('cRateBadge');
    if (b) { b.className = 'badge ok'; b.innerHTML = 'سعر الدولار من المصدر: ' + money(rate); }
    render();
  }

  var started = false;
  return {
    fillRate: fillRate,
    start: function (host) {
      if (!host) return;
      host.innerHTML = html();
      if (!started) { bind(); started = true; }
      render();
    },
    render: render
  };
})();
