/* ------------------------------------------------------------------
   بيانات السوق: الدولار والمؤشر المصري.
   مفيش رقم مكتوب بإيدنا. الرقم بييجي من المصدر وقت الفتح،
   ومعه وقت القراءة. لو المصدر مش راد: الصفحة بتقول «مش متاحة»
   ومش بتعرض أي رقم قديم.
------------------------------------------------------------------ */
var MARKET = (function () {
  var FX_URL = 'https://open.er-api.com/v6/latest/USD';
  var FX_SOURCE = 'open.er-api.com';
  var INDEX_FILE = 'market.json';           /* بيكتبه GitHub Action كل ساعة من TradingView */
  var INDEX_SOURCE = 'TradingView — EGX:EGX30';
  var FX_MAX_AGE_H = 48;
  var INDEX_MAX_AGE_H = 6;

  var s = {
    fx: 'loading',      /* loading | ok | stale | fail */
    index: 'loading',
    usd: null, eur: null, fxAt: null,
    egx: null, egxChg: null, indexAt: null,
    checkedAt: null
  };

  function hoursAgo(d) { return (Date.now() - d.getTime()) / 3600000; }

  function loadFx() {
    fetch(FX_URL, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || j.result !== 'success' || !j.rates || !j.rates.EGP) throw new Error('bad payload');
        s.usd = j.rates.EGP;
        s.eur = j.rates.EUR ? j.rates.EGP / j.rates.EUR : null;
        s.fxAt = j.time_last_update_unix ? new Date(j.time_last_update_unix * 1000) : new Date();
        s.fx = hoursAgo(s.fxAt) > FX_MAX_AGE_H ? 'stale' : 'ok';
        s.checkedAt = new Date();
        paint();
      })
      .catch(function () { s.fx = 'fail'; paint(); });
  }

  function loadIndex() {
    fetch(INDEX_FILE, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.egx30 || j.egx30.close == null) throw new Error('no index');
        var at = new Date(j.fetchedAt);
        s.egx = j.egx30.close;
        s.egxChg = j.egx30.changePct;
        s.indexAt = at;
        s.index = hoursAgo(at) > INDEX_MAX_AGE_H ? 'stale' : 'ok';
        paint();
      })
      .catch(function () { s.index = 'fail'; paint(); });
  }

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function iso(s) { return '<span dir="ltr" style="unicode-bidi:isolate">' + s + '</span>'; }
  function ar(x) { return String(x).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function money(n, dec) {
    if (n == null || isNaN(n)) return '—';
    var v = Number(n).toFixed(dec == null ? 2 : dec);
    var p = v.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    return iso(ar(p.join('٫')));
  }
  function clock(d) {
    if (!d || isNaN(d.getTime())) return '—';
    var h = d.getHours(), m = d.getMinutes();
    var ap = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return ar(h12) + ':' + ar(m < 10 ? '0' + m : m) + ' ' + ap;
  }
  function day(d) {
    if (!d || isNaN(d.getTime())) return '—';
    return ar(d.getDate()) + '/' + ar(d.getMonth() + 1) + '/' + ar(d.getFullYear());
  }

  function fxLine() {
    if (s.fx === 'ok') {
      return '<div class="mk-row"><span class="mk-k">١ دولار أمريكي</span><span class="mk-v">= ' + money(s.usd) + ' جنيه</span></div>' +
        (s.eur != null ? '<div class="mk-row"><span class="mk-k">١ يورو</span><span class="mk-v">= ' + money(s.eur) + ' جنيه</span></div>' : '') +
        '<p class="mk-src">المصدر: ' + FX_SOURCE + ' — آخر تحديث عند المصدر: ' + day(s.fxAt) + ' ' + clock(s.fxAt) + '</p>';
    }
    if (s.fx === 'stale') {
      return '<p class="mk-bad">سعر الدولار مش متاح دلوقتي: آخر تحديث من المصدر أقدم من ' + ar(FX_MAX_AGE_H) + ' ساعة. مفيش رقم معروض عشان ما نعرضش سعر قديم على إنه حالي.</p>';
    }
    if (s.fx === 'fail') {
      return '<p class="mk-bad">سعر الدولار مش متاح دلوقتي — المصدر (' + FX_SOURCE + ') مش راد. جرّب تحديث الصفحة بعد شوية.</p>';
    }
    return '<p class="mk-src">بنجيب سعر الدولار من المصدر…</p>';
  }

  function indexLine() {
    if (s.index === 'ok') {
      var chg = s.egxChg;
      var cls = chg > 0 ? 'up' : (chg < 0 ? 'down' : '');
      return '<div class="mk-row"><span class="mk-k">المؤشر المصري EGX30</span><span class="mk-v">' + money(s.egx, 1) + '</span></div>' +
        '<p class="mk-src">التغير: <span class="' + cls + '">' + (chg > 0 ? '+' : '') + money(chg) + '٪</span> — قراءة: ' + day(s.indexAt) + ' ' + clock(s.indexAt) + ' — المصدر: ' + INDEX_SOURCE + '</p>';
    }
    if (s.index === 'stale') {
      return '<p class="mk-bad">المؤشر المصري مش محدث: آخر قراءة ' + ar(Math.round(hoursAgo(s.indexAt))) + ' ساعة فاتت (الحد ' + ar(INDEX_MAX_AGE_H) + ' ساعات). الرقم مش معروض على إنه حالي — بيتحدث آليًا من المصدر.</p>';
    }
    if (s.index === 'fail') {
      return '<p class="mk-bad">المؤشر المصري مش متاح دلوقتي — آخر قراءة آلية مش موجودة. مفيش رقم معروض.</p>';
    }
    return '<p class="mk-src">بنجيب المؤشر…</p>';
  }

  function paint() {
    var el = document.getElementById('marketStrip');
    if (!el) return;
    var usd = s.fx === 'ok' ? money(s.usd) : (s.fx === 'stale' ? 'قديم' : '—');
    var egx = s.index === 'ok' ? money(s.egx, 0) : (s.index === 'stale' ? 'قديم' : '—');
    var items = [];
    items.push('دولار ' + (s.fx === 'ok' ? money(s.usd) : (s.fx === 'stale' ? 'قديم' : '—')));
    if (s.eur != null && s.fx === 'ok') items.push('يورو ' + money(s.eur));
    items.push('EGX30 ' + (s.index === 'ok' ? money(s.egx, 0) : (s.index === 'stale' ? 'قديم' : '—')));
    el.innerHTML = '<div class="mk-line">' +
      items.map(function (t, i) {
        return (i ? '<span class="mk-sep" aria-hidden="true">·</span>' : '') +
          '<span class="mk-item" dir="rtl" style="unicode-bidi:isolate">' + t + '</span>';
      }).join('') +
      '</div><p class="mk-src" style="margin:2px 0 10px">التفاصيل ووقت القراءة والمصدر في قسم «السوق والدولار».</p>';

    if (typeof CALC !== 'undefined' && CALC.fillRate) CALC.fillRate(s.fx === 'ok' ? s.usd : null);

    var full = document.getElementById('marketFull');
    if (full) full.innerHTML = fxLine() + indexLine() + impact();
  }

  function impact() {
    if (s.fx !== 'ok') return '<p class="mk-bad">حاسبة تأثير الدولار محتاجة سعر دولار حالي، وهو مش متاح دلوقتي.</p>';
    return '<div class="calc">' +
      '<label class="calc-l">قطعة سعرها بالدولار (من غير شحن)<input id="mkUsd" type="number" inputmode="decimal" min="0" step="1" value="100"></label>' +
      '<div class="calc-out" id="mkOut"></div>' +
      '<p class="mk-src">الحساب: السعر بالدولار × سعر الدولار الحالي من المصدر فوق. من غير شحن ولا جمارك.</p>' +
      '</div>';
  }

  function recalcImpact() {
    var inp = document.getElementById('mkUsd');
    var out = document.getElementById('mkOut');
    if (!inp || !out) return;
    var usd = Number(inp.value);
    if (!isFinite(usd) || usd < 0) { out.textContent = ''; return; }
    out.innerHTML = '= <b>' + money(usd * s.usd) + ' جنيه</b> بسعر الدولار الحالي' +
      '<br><span class="mk-src">لو الدولار زاد جنيه واحد، نفس القطعة تزيد ' + money(usd) + ' جنيه.</span>';
  }

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'mkUsd') recalcImpact();
  });

  return {
    start: function () { loadFx(); loadIndex(); },
    state: s,
    money: money, clock: clock, day: day, ar: ar,
    repaint: paint,
    recalc: recalcImpact
  };
})();
