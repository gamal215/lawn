/* رسومات الهدوم لكل ستايل — SVG جوّه الصفحة، مفيش صور ولا ملفات.
   الرسم مبني على ضوء جاي من فوق شمال: تدرّج على القماش نفسه، ظل بيتقوّى عند
   الحافة اليمين وتحت، ثنيات ناعمة عند الإبط والوسط، وخطوط خياطة رفيعة للتفاصيل. */
var GARMENTS = (function () {

  var UID = 0;
  function uid() { UID++; return 'g' + UID; }

  function rgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  function toHex(r, g, b) {
    function q(n) { n = Math.max(0, Math.min(255, Math.round(n))); return (n < 16 ? '0' : '') + n.toString(16); }
    return '#' + q(r) + q(g) + q(b);
  }
  function shade(hex, amt) {
    var c = rgb(hex), k;
    if (amt < 0) { k = 1 + amt / 100; return toHex(c.r * k, c.g * k, c.b * k); }
    k = amt / 100;
    return toHex(c.r + (255 - c.r) * k, c.g + (255 - c.g) * k, c.b + (255 - c.b) * k);
  }
  function lum(hex) { var c = rgb(hex); return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255; }

  /* ألوان القماش: فاتح من فوق، غامق في الظل، ولون منفصل للخياطة والحواف */
  function T(c) {
    var d = lum(c) < 0.36;
    return {
      c: c,
      hi: shade(c, d ? 40 : 16), lit: shade(c, d ? 20 : 7), mid: c,
      sh: shade(c, d ? -18 : -9), deep: shade(c, d ? -30 : -17),
      seam: shade(c, d ? 54 : -30), st: shade(c, d ? 68 : -40), ln: shade(c, d ? 40 : -50)
    };
  }
  function n1(v) { return Math.round(v * 10) / 10; }

  /* منحنى ناعم يمر على النقط (Catmull-Rom)، والنقطة اللي عليها 1 بتفضل حادة */
  function cr(pts, close) {
    var n = pts.length, out = 'M' + n1(pts[0][0]) + ' ' + n1(pts[0][1]), i, p0, p1, p2, p3, c1x, c1y, c2x, c2y;
    function P(k) { return pts[((k % n) + n) % n]; }
    var count = close ? n : n - 1;
    for (i = 0; i < count; i++) {
      p0 = (i === 0 && !close) ? pts[0] : P(i - 1);
      p1 = P(i); p2 = P(i + 1);
      p3 = (i + 2 >= n && !close) ? pts[n - 1] : P(i + 2);
      if (p1[2]) { c1x = p1[0]; c1y = p1[1]; } else { c1x = p1[0] + (p2[0] - p0[0]) / 6; c1y = p1[1] + (p2[1] - p0[1]) / 6; }
      if (p2[2]) { c2x = p2[0]; c2y = p2[1]; } else { c2x = p2[0] - (p3[0] - p1[0]) / 6; c2y = p2[1] - (p3[1] - p1[1]) / 6; }
      out += 'C' + n1(c1x) + ' ' + n1(c1y) + ' ' + n1(c2x) + ' ' + n1(c2y) + ' ' + n1(p2[0]) + ' ' + n1(p2[1]);
    }
    return out + (close ? 'Z' : '');
  }
  function sym(half) {
    var m = half.slice(1, -1).map(function (q) { return [120 - q[0], q[1], q[2]]; }).reverse();
    return half.concat(m);
  }
  function body(half) { return cr(sym(half), true); }

  function p(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function s(d, col, w, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra ? ' ' + extra : '') + '/>';
  }
  function dot(x, y, r, fill, stroke, sw) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (sw || 0.7) + '"' : '') + '/>';
  }
  function dash(d, col, w, extra) { return s(d, col, w, 'stroke-dasharray="2.4 2"' + (extra ? ' ' + extra : '')); }
  /* ثنية: خط عريض شفاف + خط رفيع أغمق = كرمة ناعمة */
  function fold(d, t, k) {
    k = k || 1;
    var dark = lum(t.c) < 0.36, col = dark ? t.lit : t.deep, m = dark ? 1.7 : 1;
    return s(d, col, 5, 'opacity="' + 0.09 * k * m + '"') + s(d, col, 1.8, 'opacity="' + 0.1 * k * m + '"');
  }
  function bl(k, cx, cy, rx, ry, rot, op) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + k + ')" transform="rotate(' + (rot || 0) + ' ' + cx + ' ' + cy + ')"' + (op ? ' opacity="' + op + '"' : '') + '/>';
  }

  /* الغلاف: تدرّج القماش، نور من فوق شمال، ظل على الحافة اليمين وتحت،
     وظل/نور ناعم للثنيات */
  function wrap(box, c, build) {
    var t = T(c), k = { body: uid(), sd: uid(), lt: uid(), sh: uid() };
    var defs = '<defs>' +
      '<linearGradient id="' + k.body + '" x1=".2" y1="0" x2=".8" y2="1">' +
        '<stop offset="0" stop-color="' + t.hi + '"/>' +
        '<stop offset=".35" stop-color="' + t.lit + '"/>' +
        '<stop offset=".7" stop-color="' + t.mid + '"/>' +
        '<stop offset="1" stop-color="' + t.sh + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + k.sd + '" x1="0" y1="0" x2="1" y2=".55">' +
        '<stop offset="0" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset=".52" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset=".82" stop-color="#000" stop-opacity=".09"/>' +
        '<stop offset="1" stop-color="#000" stop-opacity=".2"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + k.lt + '" x1="0" y1="0" x2=".85" y2="1">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".22"/>' +
        '<stop offset=".45" stop-color="#fff" stop-opacity=".05"/>' +
        '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
      '</linearGradient>' +
      '<radialGradient id="' + k.sh + '">' +
        '<stop offset="0" stop-color="#0b0b0b" stop-opacity=".3"/>' +
        '<stop offset=".5" stop-color="#0b0b0b" stop-opacity=".12"/>' +
        '<stop offset="1" stop-color="#0b0b0b" stop-opacity="0"/>' +
      '</radialGradient>' +
      '</defs>';
    return '<svg viewBox="' + box + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">' +
      defs + build(t, k) + '</svg>';
  }
  /* القماش نفسه: تعبئة + نور + ظل الحافة + الحد */
  function cloth(d, t, k) {
    return p(d, 'url(#' + k.body + ')') +
      p(d, 'url(#' + k.lt + ')') +
      p(d, 'url(#' + k.sd + ')') +
      s(d, t.ln, 1.05, 'opacity=".6"');
  }

  function mir(inner) { return '<g transform="translate(120,0) scale(-1,1)">' + inner + '</g>'; }
  function pair(inner) { return inner + mir(inner); }

  /* ---------- قطع علوية ---------- */
  var K = {};

  /* تيشيرت قطن تقيل: رقبة مضلّعة، كتف نازل، كم قصير، وذيل متقوّس */
  K.tee = function (c) {
    return wrap('4 18 112 110', c, function (t, k) {
      var tr = body([[60, 38], [73, 28], [88, 34], [87, 60], [87, 88], [86, 116], [60, 120]]);
      var sl = cr([[88, 34, 1], [100, 39], [109, 46], [105, 57], [101, 66, 1], [92, 65], [86, 62], [86, 48]], true);
      var sleeve = cloth(sl, t, k) +
        fold('M94 42 C100 45 105 50 106 55', t, .7) +
        dash('M108 49 L102 63', t.st, .6, 'opacity=".45"') +
        s('M86 48 C87 42 87 38 88 35', t.seam, .7, 'opacity=".35"');
      return bl(k.sh, 60, 119, 30, 4.5, 0, '.38') +
        cloth(tr, t, k) +
        fold('M45 92 C48 100 53 105 58 107', t) +
        fold('M75 94 C71 102 66 106 61 107', t) +
        p('M47 29 C51 39 69 39 73 29 C69 34 51 34 47 29 Z', t.deep, 'opacity=".7"') +
        s('M46 28 C50 39 70 39 74 28', t.seam, 2.2) +
        s('M46 28 C50 39 70 39 74 28', t.ln, .8, 'opacity=".35"') +
        dash('M48.2 30.6 C51.6 37.4 68.4 37.4 71.8 30.6', t.st, .55, 'opacity=".4"') +
        s('M74 28 C79 28 84 30 88 34', t.seam, .8, 'opacity=".4"') +
        s('M46 28 C41 28 36 30 32 34', t.seam, .8, 'opacity=".4"') +
        s('M87 60 C87 80 87 98 86 114', t.seam, .65, 'opacity=".28"') +
        s('M33 60 C33 80 33 98 34 114', t.seam, .65, 'opacity=".28"') +
        dash('M37 114 C48 118 72 118 83 114', t.st, .65, 'opacity=".45"') +
        pair(sleeve);
    });
  };

  /* قميص بوبلين: ياقة مفتوحة بطرفين، بلوكيت بأزرار، جيب صدر، وأساور */
  K.shirt = function (c) {
    return wrap('2 18 116 116', c, function (t, k) {
      var tr = body([[60, 40], [70, 30], [84, 32], [83, 60], [83, 94], [82, 126], [60, 130]]);
      var sl = cr([[84, 32, 1], [95, 44], [100, 68], [103, 94], [104, 112], [105, 122, 1], [91, 126, 1], [87, 110], [82, 84], [83, 62]], true);
      var sleeve = cloth(sl, t, k) +
        fold('M92 52 C96 68 98 88 98 106', t, .9) +
        s('M89 110 C94 113 100 116 105 118', t.seam, 2.4) +
        s('M89 110 C94 113 100 116 105 118', t.ln, .7, 'opacity=".3"') +
        dot(98, 117, 1.3, t.lit, t.ln) +
        dash('M90 106 C95 109 100 112 103 114', t.st, .55, 'opacity=".4"');
      return bl(k.sh, 60, 129, 30, 4.5, 0, '.32') +
        cloth(tr, t, k) +
        fold('M45 100 C48 108 53 112 58 114', t) +
        fold('M75 102 C71 110 66 114 61 115', t) +
        p('M47 30 C51 38 69 38 73 30 C69 34 51 34 47 30 Z', t.deep, 'opacity=".45"') +
        s('M46 29 C50 38 70 38 74 29', t.lit, 3.4) +
        s('M46 29 C50 38 70 38 74 29', t.ln, .7, 'opacity=".3"') +
        p('M73 30 L81 41 L70 45 L67 33 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".5" stroke-linejoin="round"') +
        p('M47 30 L39 41 L50 45 L53 33 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".5" stroke-linejoin="round"') +
        s('M70 44 L67 34', t.seam, .6, 'opacity=".4"') +
        s('M50 44 L53 34', t.seam, .6, 'opacity=".4"') +
        p('M56.6 41 L63.4 41 L63.4 130 L56.6 130 Z', t.lit, 'opacity=".35"') +
        s('M56.6 41 L56.6 130', t.seam, .9, 'opacity=".75"') +
        s('M63.4 41 L63.4 130', t.seam, .9, 'opacity=".75"') +
        dash('M58.3 46 L58.3 128', t.st, .5, 'opacity=".4"') +
        dash('M61.7 46 L61.7 128', t.st, .5, 'opacity=".4"') +
        dot(60, 52, 1.9, t.lit, t.ln) + dot(60, 72, 1.9, t.lit, t.ln) +
        dot(60, 92, 1.9, t.lit, t.ln) + dot(60, 112, 1.9, t.lit, t.ln) +
        s('M57.6 50 L57.6 54', t.ln, .6, 'opacity=".6"') + s('M57.6 70 L57.6 74', t.ln, .6, 'opacity=".6"') +
        s('M57.6 90 L57.6 94', t.ln, .6, 'opacity=".6"') + s('M57.6 110 L57.6 114', t.ln, .6, 'opacity=".6"') +
        s('M68 62 L81 62 L81 73 L74.5 77 L68 73 Z', t.seam, .75, 'opacity=".65"') +
        dash('M69.2 63.4 L79.8 63.4', t.st, .5, 'opacity=".4"') +
        s('M83 62 C85 80 85 104 84 124', t.seam, .65, 'opacity=".28"') +
        s('M37 62 C35 80 35 104 36 124', t.seam, .65, 'opacity=".28"') +
        dash('M38 128 C48 131 72 131 82 128', t.st, .65, 'opacity=".45"') +
        pair(sleeve);
    });
  };

  /* بولو محبوك: ياقة مضلّعة، بلوكيت بزرين، وأساور مضلّعة */
  K.polo = function (c) {
    return wrap('4 18 112 110', c, function (t, k) {
      var tr = body([[60, 36], [73, 27], [88, 33], [87, 60], [87, 88], [86, 116], [60, 120]]);
      var sl = cr([[88, 33, 1], [99, 38], [107, 44], [103, 55], [99, 63, 1], [91, 62], [86, 59], [86, 46]], true);
      var sleeve = cloth(sl, t, k) +
        fold('M93 41 C99 44 103 49 104 54', t, .6) +
        s('M106 47 L100 60', t.seam, 1.8) +
        s('M102 49 L101 53', t.st, .5, 'opacity=".45"') + s('M99 52 L98 56', t.st, .5, 'opacity=".45"');
      return bl(k.sh, 60, 119, 30, 4.5, 0, '.38') +
        cloth(tr, t, k) +
        fold('M45 92 C48 100 53 105 58 107', t, .8) +
        fold('M75 94 C71 102 66 106 61 107', t, .8) +
        p('M47 28 C51 38 69 38 73 28 C69 33 51 33 47 28 Z', t.deep, 'opacity=".5"') +
        p('M44 29 C48 41 72 41 76 29 L73 23 C69 33 51 33 47 23 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".45" stroke-linejoin="round"') +
        p('M74 29 L81 40 L64 45 L63 33 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".5" stroke-linejoin="round"') +
        p('M46 29 L39 40 L56 45 L57 33 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".5" stroke-linejoin="round"') +
        s('M63 33 L64 45', t.seam, .7, 'opacity=".45"') +
        s('M57 33 L56 45', t.seam, .7, 'opacity=".45"') +
        s('M45 32 C49 38 71 38 75 32', t.sh, 1.8, 'opacity=".22"') +
        p('M56.6 35 L63.4 35 L63.4 62 L56.6 62 Z', t.lit, 'opacity=".3"') +
        s('M56.6 35 L56.6 62', t.seam, .9, 'opacity=".8"') +
        s('M63.4 35 L63.4 62', t.seam, .9, 'opacity=".8"') +
        dot(60, 41, 1.7, t.lit, t.ln) + dot(60, 53, 1.7, t.lit, t.ln) +
        s('M56.4 62 C57 64 58 64.6 60 64.6 C62 64.6 63 64 63.6 62', t.seam, .65, 'opacity=".5"') +
        s('M87 60 C87 80 87 98 86 114', t.seam, .65, 'opacity=".28"') +
        s('M33 60 C33 80 33 98 34 114', t.seam, .65, 'opacity=".28"') +
        s('M86 108 L86 117', t.seam, .75, 'opacity=".4"') + s('M34 108 L34 117', t.seam, .75, 'opacity=".4"') +
        dash('M37 114 C48 118 72 118 83 114', t.st, .65, 'opacity=".4"') +
        pair(sleeve);
    });
  };

  /* سويت شيرت: كتف واسع، رقبة وأساور وذيل مضلّع، وثنيات ناعمة */
  K.knit = function (c) {
    return wrap('2 16 116 116', c, function (t, k) {
      var tr = body([[60, 36], [72, 27], [86, 31], [86, 58], [86, 86], [85, 112], [60, 116]]);
      var sl = cr([[86, 31, 1], [99, 40], [104, 66], [106, 92], [106, 102, 1], [93, 106, 1], [89, 90], [85, 66], [86, 52]], true);
      var sleeve = cloth(sl, t, k) +
        fold('M94 48 C99 66 101 86 100 100', t, .8) +
        s('M106 100 L93 104', t.seam, 1) +
        s('M97 101 L96 105', t.st, .55, 'opacity=".45"') + s('M101 100 L100 104', t.st, .55, 'opacity=".45"') +
        s('M86 52 C87 44 87 36 86 32', t.seam, .7, 'opacity=".3"');
      return bl(k.sh, 60, 115, 30, 4.5, 0, '.32') +
        cloth(tr, t, k) +
        fold('M46 90 C49 98 54 103 59 105', t, .9) +
        fold('M74 92 C70 100 65 104 60 105', t, .9) +
        fold('M40 72 C46 78 52 80 57 80', t, .6) +
        p('M47 28 C51 38 69 38 73 28 C69 33 51 33 47 28 Z', t.deep, 'opacity=".6"') +
        s('M46 27 C50 38 70 38 74 27', t.lit, 3.8) +
        s('M46 27 C50 38 70 38 74 27', t.ln, .8, 'opacity=".35"') +
        s('M48.4 30 C52 35.6 68 35.6 71.6 30', t.st, .55, 'opacity=".35"') +
        p('M86 108 L86 112 L34 112 L34 108 Z', t.sh, 'opacity=".35"') +
        s('M34 112 C48 116 72 116 86 112', t.seam, .9, 'opacity=".5"') +
        s('M40 108 L40 114', t.st, .55, 'opacity=".4"') + s('M46 108 L46 115', t.st, .55, 'opacity=".4"') +
        s('M52 108 L52 115', t.st, .55, 'opacity=".4"') + s('M58 108 L58 115', t.st, .55, 'opacity=".4"') +
        s('M64 108 L64 115', t.st, .55, 'opacity=".4"') + s('M70 108 L70 115', t.st, .55, 'opacity=".4"') +
        s('M76 108 L76 114', t.st, .55, 'opacity=".4"') + s('M81 108 L81 113', t.st, .55, 'opacity=".4"') +
        s('M86 58 C86 78 86 98 85 110', t.seam, .65, 'opacity=".26"') +
        s('M34 58 C34 78 34 98 35 110', t.seam, .65, 'opacity=".26"') +
        pair(sleeve);
    });
  };

  /* بليزر: كتف ناعم، ياقة بنوتش، جيوب بفلاب، وزرّين */
  K.blazer = function (c, under) {
    return wrap('2 16 116 120', c, function (t, k) {
      var u = T(under || shade(c, 60));
      var tr = body([[60, 38], [72, 28], [84, 30], [83, 58], [83, 92], [82, 126], [60, 130]]);
      var sl = cr([[84, 30, 1], [97, 42], [103, 68], [106, 94], [107, 112], [108, 124, 1], [94, 128, 1], [91, 112], [87, 84], [83, 60], [83, 46]], true);
      var sleeve = cloth(sl, t, k) +
        fold('M93 50 C98 70 100 96 100 116', t, .9) +
        fold('M88 62 C91 84 93 106 93 120', t, .5) +
        s('M94 108 L105 116', t.st, .6, 'opacity=".45"') + s('M94 112 L105 120', t.st, .6, 'opacity=".45"') +
        dot(101, 118, 1.2, t.lit, t.ln);
      return bl(k.sh, 60, 129, 30, 4.5, 0, '.3') +
        p('M74 30 C79 46 81 64 79 80 L60 98 L41 80 C39 64 41 46 46 30 Z', u.c, 'opacity=".9"') +
        cloth(tr, t, k) +
        fold('M44 96 C48 104 53 108 58 110', t, .7) +
        p('M74 30 C78 36 81 44 82 53 L76 56 L81 61 C78 73 70 85 62 95 L60 92 C66 80 68 60 69 44 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".5" stroke-linejoin="round"') +
        p('M46 30 C42 36 39 44 38 53 L44 56 L39 61 C42 73 50 85 58 95 L60 92 C54 80 52 60 51 44 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".5" stroke-linejoin="round"') +
        s('M69 44 C68 60 66 78 61 91', t.sh, 1.2, 'opacity=".28"') +
        s('M51 44 C52 60 54 78 59 91', t.sh, 1.2, 'opacity=".28"') +
        s('M60 94 L60 100', t.seam, .9, 'opacity=".45"') +
        dot(58, 102, 1.9, t.lit, t.ln) + dot(58, 118, 1.9, t.lit, t.ln) +
        p('M35 106 L56 106 L56 110 L35 110 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".45"') +
        p('M64 106 L85 106 L85 110 L64 110 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".45"') +
        s('M36 104.6 L55 104.6', t.seam, .7, 'opacity=".45"') +
        s('M65 104.6 L84 104.6', t.seam, .7, 'opacity=".45"') +
        s('M66 76 L79 76 L79 79 L66 79 Z', t.seam, .7, 'opacity=".55"') +
        s('M83 60 C86 78 86 100 85 124', t.seam, .65, 'opacity=".26"') +
        s('M37 60 C34 78 34 100 35 124', t.seam, .65, 'opacity=".26"') +
        dash('M38 128 C48 131 72 131 82 128', t.st, .6, 'opacity=".35"') +
        pair(sleeve);
    });
  };

  /* بومبر: ياقة واقفة، سحّاب، وذيل وأساور مضلّعة */
  K.bomber = function (c) {
    return wrap('2 16 116 110', c, function (t, k) {
      var tr = body([[60, 34], [72, 26], [84, 28], [83, 56], [83, 86], [83, 102], [60, 106]]);
      var sl = cr([[84, 28, 1], [96, 40], [102, 66], [104, 92], [104, 100, 1], [92, 104, 1], [89, 90], [85, 66], [83, 54], [83, 42]], true);
      var sleeve = cloth(sl, t, k) +
        fold('M93 50 C98 68 100 86 99 98', t, .8) +
        s('M104 98 L92 102', t.seam, 1) +
        s('M96 99 L95 103', t.st, .5, 'opacity=".4"') + s('M100 98 L99 102', t.st, .5, 'opacity=".4"');
      return bl(k.sh, 60, 105, 30, 4.5, 0, '.3') +
        cloth(tr, t, k) +
        fold('M45 84 C49 92 54 97 59 99', t, .8) +
        p('M46 26 C50 34 70 34 74 26 L74 20 L46 20 Z', t.sh, 'opacity=".55"') +
        s('M45 25 C49 33 71 33 75 25', t.seam, 1.2, 'opacity=".6"') +
        s('M45 20 C49 27 71 27 75 20', t.seam, 1, 'opacity=".45"') +
        s('M60 34 L60 102', t.seam, 1.1, 'opacity=".8"') +
        dash('M61.6 36 L61.6 100', t.st, .5, 'opacity=".35"') +
        s('M60 46 L60 52', t.lit, 2.2, 'opacity=".9"') +
        dot(60, 55, 1.6, t.lit, t.ln) +
        s('M84 102 C74 106 46 106 36 102', t.seam, .9, 'opacity=".45"') +
        s('M40 100 L40 104', t.st, .5, 'opacity=".4"') + s('M46 100 L46 105', t.st, .5, 'opacity=".4"') +
        s('M52 100 L52 105', t.st, .5, 'opacity=".4"') + s('M58 100 L58 105', t.st, .5, 'opacity=".4"') +
        s('M64 100 L64 105', t.st, .5, 'opacity=".4"') + s('M70 100 L70 105', t.st, .5, 'opacity=".4"') +
        s('M76 100 L76 105', t.st, .5, 'opacity=".4"') +
        s('M42 88 L58 92', t.seam, .8, 'opacity=".5"') + s('M78 88 L62 92', t.seam, .8, 'opacity=".5"') +
        s('M83 56 C83 76 83 92 83 100', t.seam, .65, 'opacity=".26"') +
        s('M37 56 C37 76 37 92 37 100', t.seam, .65, 'opacity=".26"') +
        pair(sleeve);
    });
  };

  /* جاكيت جينز: ياقة بطرفين، بلوكيت بأزرار معدنية، جيوب بفلاب، وخياطة باينة */
  K.denim = function (c) {
    return wrap('2 16 116 112', c, function (t, k) {
      var tr = body([[60, 38], [70, 28], [84, 30], [83, 58], [83, 92], [82, 118], [60, 122]]);
      var sl = cr([[84, 30, 1], [95, 42], [99, 66], [102, 92], [103, 108], [104, 118, 1], [90, 122, 1], [87, 106], [83, 80], [83, 60], [83, 46]], true);
      var sleeve = cloth(sl, t, k) +
        fold('M92 50 C96 68 98 88 98 108', t, .8) +
        dash('M88 108 L103 114', t.st, .7, 'opacity=".6"') +
        s('M90 106 C95 109 100 112 104 114', t.seam, .9, 'opacity=".5"') +
        dot(97, 112, 1.2, t.lit, t.ln) +
        dash('M85 44 C92 46 98 50 100 58', t.st, .6, 'opacity=".45"');
      return bl(k.sh, 60, 121, 30, 4.5, 0, '.3') +
        cloth(tr, t, k) +
        fold('M45 92 C49 100 54 105 59 107', t, .8) +
        p('M47 28 C51 36 69 36 73 28 C69 32 51 32 47 28 Z', t.deep, 'opacity=".45"') +
        p('M73 28 L80 38 L70 41 L67 31 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".75" stroke-opacity=".45" stroke-linejoin="round"') +
        p('M47 28 L40 38 L50 41 L53 31 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".75" stroke-opacity=".45" stroke-linejoin="round"') +
        s('M60 38 L60 120', t.seam, .9, 'opacity=".65"') +
        dash('M62.4 40 L62.4 118', t.st, .6, 'opacity=".5"') +
        dot(60, 46, 1.5, t.lit, t.ln) + dot(60, 62, 1.5, t.lit, t.ln) + dot(60, 78, 1.5, t.lit, t.ln) + dot(60, 94, 1.5, t.lit, t.ln) +
        s('M67 50 L81 50 L81 60 L67 60 Z', t.lit, 'opacity=".35"') +
        s('M67 50 L81 50 L81 60 L67 60 Z', t.seam, .8, 'opacity=".7"') +
        dash('M66 56.4 L82 56.4', t.st, .65, 'opacity=".6"') +
        dot(74, 56.4, 1.2, t.lit, t.ln) +
        s('M39 50 L53 50 L53 60 L39 60 Z', t.lit, 'opacity=".35"') +
        s('M39 50 L53 50 L53 60 L39 60 Z', t.seam, .8, 'opacity=".7"') +
        dash('M38 56.4 L54 56.4', t.st, .65, 'opacity=".6"') +
        dot(46, 56.4, 1.2, t.lit, t.ln) +
        dash('M36 68 C46 71 74 71 84 68', t.st, .6, 'opacity=".45"') +
        s('M83 58 C83 80 83 100 82 116', t.seam, .65, 'opacity=".25"') +
        s('M37 58 C37 80 37 100 38 116', t.seam, .65, 'opacity=".25"') +
        s('M34 112 C48 116 72 116 86 112', t.seam, .9, 'opacity=".45"') +
        dash('M34 116 C48 120 72 120 86 116', t.st, .6, 'opacity=".5"') +
        pair(sleeve);
    });
  };

  /* بالطو صوف: ياقة عريضة، أزرار، جيوب بفلاب، وطول لتحت الركبة */
  K.coat = function (c) {
    return wrap('2 16 116 126', c, function (t, k) {
      var tr = body([[60, 38], [72, 28], [86, 30], [85, 60], [85, 100], [84, 134], [60, 138]]);
      var sl = cr([[86, 30, 1], [98, 42], [103, 70], [106, 100], [107, 120], [108, 134, 1], [94, 138, 1], [91, 120], [87, 88], [85, 62], [85, 46]], true);
      var sleeve = cloth(sl, t, k) +
        fold('M94 52 C99 74 101 100 101 122', t, .9) +
        fold('M89 64 C92 86 94 110 94 126', t, .5) +
        s('M91 118 L106 124', t.seam, .9, 'opacity=".45"') +
        dot(100, 124, 1.3, t.lit, t.ln);
      return bl(k.sh, 60, 137, 30, 4.5, 0, '.28') +
        p('M72 28 C78 46 80 66 78 84 L60 104 L42 84 C40 66 42 46 48 28 Z', T(shade(c, 55)).c, 'opacity=".85"') +
        cloth(tr, t, k) +
        fold('M44 104 C48 114 53 120 58 122', t, .7) +
        fold('M76 106 C72 116 67 121 62 123', t, .7) +
        p('M72 28 C77 36 81 48 83 60 L76 63 L82 68 C79 84 70 98 62 106 L60 103 C67 88 69 62 70 42 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".45" stroke-linejoin="round"') +
        p('M48 28 C43 36 39 48 37 60 L44 63 L38 68 C41 84 50 98 58 106 L60 103 C53 88 51 62 50 42 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".45" stroke-linejoin="round"') +
        s('M60 103 L60 134', t.seam, .8, 'opacity=".4"') +
        dot(58, 110, 1.8, t.lit, t.ln) + dot(58, 124, 1.8, t.lit, t.ln) +
        p('M34 116 L54 116 L54 120 L34 120 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".4"') +
        p('M66 116 L86 116 L86 120 L66 120 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".4"') +
        s('M35 114.8 L53 114.8', t.seam, .7, 'opacity=".4"') +
        s('M67 114.8 L85 114.8', t.seam, .7, 'opacity=".4"') +
        s('M85 60 C85 86 85 112 84 132', t.seam, .65, 'opacity=".24"') +
        s('M35 60 C35 86 35 112 36 132', t.seam, .65, 'opacity=".24"') +
        pair(sleeve);
    });
  };

  /* جاكيت رياضي: ياقة واقفة، سحّاب، وخطين لون على الكم */
  K.track = function (c, accent) {
    return wrap('2 16 116 108', c, function (t, k) {
      var a = T(accent || shade(c, 52));
      var tr = body([[60, 32], [70, 26], [84, 28], [83, 54], [83, 86], [83, 100], [60, 104]]);
      var sl = cr([[84, 28, 1], [94, 40], [99, 64], [101, 88], [101, 96, 1], [90, 100, 1], [87, 86], [84, 64], [83, 52], [83, 40]], true);
      var sleeve = cloth(sl, t, k) +
        fold('M91 48 C95 66 97 84 96 96', t, .6) +
        s('M84.6 40 C92 44 96 56 98 72 C99 82 99 90 99 96', a.c, 2.6, 'opacity=".95"') +
        s('M87.4 40 C94 44 98 56 100 72 C101 82 101 90 101 96', a.c, 2.6, 'opacity=".95"') +
        s('M101 96 L90 100', t.seam, .9, 'opacity=".4"');
      return bl(k.sh, 60, 103, 30, 4.5, 0, '.28') +
        cloth(tr, t, k) +
        fold('M45 82 C49 90 54 95 59 97', t, .7) +
        p('M46 26 C50 34 70 34 74 26 L74 20 L46 20 Z', t.sh, 'opacity=".5"') +
        s('M45 25 C49 33 71 33 75 25', t.seam, 1.1, 'opacity=".55"') +
        s('M45 20 C49 27 71 27 75 20', t.seam, .9, 'opacity=".4"') +
        s('M60 32 L60 100', t.seam, 1, 'opacity=".75"') +
        dash('M61.6 34 L61.6 98', t.st, .5, 'opacity=".3"') +
        s('M60 44 L60 50', t.lit, 2, 'opacity=".85"') +
        dot(60, 53, 1.5, t.lit, t.ln) +
        s('M84 100 C74 104 46 104 36 100', t.seam, .9, 'opacity=".4"') +
        s('M41 84 L56 88', t.seam, .8, 'opacity=".45"') + s('M79 84 L64 88', t.seam, .8, 'opacity=".45"') +
        s('M83 54 C83 74 83 90 83 98', t.seam, .6, 'opacity=".22"') +
        s('M37 54 C37 74 37 90 37 98', t.seam, .6, 'opacity=".22"') +
        pair(sleeve);
    });
  };

  /* ---------- بناطيل ---------- */

  function pantsPath(v) {
    var hip = 87, knee = 84, hemO = 82, hemI = 62, crotch = 74;
    if (v === 'slim') { hip = 86; knee = 81; hemO = 78; hemI = 63; crotch = 72; }
    if (v === 'wide') { hip = 88; knee = 88; hemO = 88; hemI = 59; crotch = 76; }
    if (v === 'sweat') { hip = 87; knee = 85; hemO = 84; hemI = 61; crotch = 72; }
    return cr([[36, 34], [84, 34], [hip, 58], [knee, 100], [hemO, 132, 1], [hemI, 132, 1],
      [60, crotch, 1], [120 - hemI, 132, 1], [120 - hemO, 132, 1], [120 - knee, 100], [120 - hip, 58]], true);
  }
  function pantsDetail(t, k, v) {
    var hip = 87, knee = 84, hemO = 82, hemI = 62;
    if (v === 'slim') { hip = 86; knee = 81; hemO = 78; hemI = 63; }
    if (v === 'wide') { hip = 88; knee = 88; hemO = 88; hemI = 59; }
    if (v === 'sweat') { hip = 87; knee = 85; hemO = 84; hemI = 61; }
    var out = '';
    out += p('M36 34 L84 34 L84 45 L36 45 Z', t.sh, 'opacity=".3"');
    out += s('M36 45 C48 46 72 46 84 45', t.seam, .9, 'opacity=".5"');
    out += s('M36 34 C48 35 72 35 84 34', t.seam, .8, 'opacity=".35"');
    [40, 49, 60, 71, 80].forEach(function (x) {
      out += s('M' + x + ' 34 L' + x + ' 45', t.seam, 1.4, 'opacity=".4"');
    });
    out += dot(60, 39.4, 1.5, t.lit, t.ln);
    out += s('M60 45 C62 50 63 54 63 58 C63 62 61 65 58 66', t.seam, .8, 'opacity=".45"');
    out += dash('M61.6 46 C63.4 52 64 58 62 65', t.st, .5, 'opacity=".3"');
    out += s('M37 46 C41 54 45 58 48 61', t.seam, .8, 'opacity=".4"');
    out += s('M83 46 C79 54 75 58 72 61', t.seam, .8, 'opacity=".4"');
    out += fold('M46 58 C44 84 43 108 42 126', t, .6);
    out += fold('M74 58 C76 84 77 108 78 126', t, .6);
    out += s('M34 56 C36 82 37 108 38 130', t.seam, .6, 'opacity=".2"');
    out += s('M86 56 C84 82 83 108 82 130', t.seam, .6, 'opacity=".2"');
    out += fold('M40 98 C45 102 51 103 56 102', t, .45);
    out += fold('M80 98 C75 102 69 103 64 102', t, .45);
    out += s('M' + (120 - hemI) + ' 127 L' + (120 - hemO) + ' 127', t.seam, .7, 'opacity=".35"');
    out += s('M' + hemI + ' 127 L' + hemO + ' 127', t.seam, .7, 'opacity=".35"');
    return out;
  }

  K.trousers = function (c, v) {
    return wrap('14 26 92 110', c, function (t, k) {
      var vv = v || 'straight';
      var d = pantsPath(vv);
      var out = cloth(d, t, k) + pantsDetail(t, k, vv);
      if (vv === 'sweat') {
        out = cloth(d, t, k) +
          p('M36 34 L84 34 L84 46 L36 46 Z', t.sh, 'opacity=".4"') +
          s('M36 46 C48 47 72 47 84 46', t.seam, .8, 'opacity=".4"') +
          s('M52 40 C56 46 64 46 68 40', t.lit, 2.2) +
          dot(57, 43, 1.4, t.lit, t.ln) + dot(63, 43, 1.4, t.lit, t.ln) +
          fold('M46 58 C44 84 43 108 42 126', t, .6) + fold('M74 58 C76 84 77 108 78 126', t, .6) +
          s('M37 48 C41 56 45 60 48 63', t.seam, .8, 'opacity=".35"') +
          s('M83 48 C79 56 75 60 72 63', t.seam, .8, 'opacity=".35"') +
          p('M38 122 L58 122 L58 132 L38 132 Z', t.sh, 'opacity=".35"') +
          p('M62 122 L82 122 L82 132 L62 132 Z', t.sh, 'opacity=".35"') +
          s('M38 122 L58 122', t.seam, .8, 'opacity=".4"') + s('M62 122 L82 122', t.seam, .8, 'opacity=".4"');
      }
      return out;
    });
  };

  /* جينز: حزام بحلقات، جيوب بمسامير، درزات مقلوبة، وكرمة غامقة */
  K.jeans = function (c) {
    return wrap('14 26 92 110', c, function (t, k) {
      var d = pantsPath('straight');
      var l = 36, r = 84;
      return cloth(d, t, k) +
        bl(k.sh, 46, 104, 13, 28, 3, '.45') + bl(k.sh, 74, 104, 13, 28, -3, '.45') +
        p('M36 34 L84 34 L84 45 L36 45 Z', t.sh, 'opacity=".28"') +
        s('M36 45 C48 46 72 46 84 45', t.seam, .9, 'opacity=".5"') +
        s('M40 34 L40 45', t.seam, 1.4, 'opacity=".4"') + s('M49 34 L49 45', t.seam, 1.4, 'opacity=".4"') +
        s('M60 34 L60 45', t.seam, 1.4, 'opacity=".4"') + s('M71 34 L71 45', t.seam, 1.4, 'opacity=".4"') +
        s('M80 34 L80 45', t.seam, 1.4, 'opacity=".4"') +
        dot(60, 39, 1.5, t.lit, t.ln) +
        s('M60 45 C62 50 63 54 63 58 C63 62 61 64 58 65', t.seam, .8, 'opacity=".5"') +
        dash('M61.4 46 C63.2 52 63.8 58 61.8 64', t.st, .5, 'opacity=".4"') +
        s('M37 46 C41 54 44 58 47 61', t.seam, .8, 'opacity=".45"') +
        s('M83 46 C79 54 76 58 73 61', t.seam, .8, 'opacity=".45"') +
        dash('M38 47 C42 55 45 59 48 62', t.st, .5, 'opacity=".45"') +
        dash('M82 47 C78 55 75 59 72 62', t.st, .5, 'opacity=".45"') +
        dot(47.6, 61.6, 1.2, t.lit, t.ln) + dot(72.4, 61.6, 1.2, t.lit, t.ln) +
        s('M39 48 L48 56 L48 62 L39 62 Z', t.seam, .6, 'opacity=".35"') +
        fold('M47 66 C45 88 44 110 43 126', t, .7) +
        fold('M73 66 C75 88 76 110 77 126', t, .7) +
        dash('M34 56 C36 82 37 108 38 130', t.st, .55, 'opacity=".35"') +
        dash('M86 56 C84 82 83 108 82 130', t.st, .55, 'opacity=".35"') +
        dash('M59 76 C58 94 58 114 58 129', t.st, .55, 'opacity=".3"') +
        dash('M61 76 C62 94 62 114 62 129', t.st, .55, 'opacity=".3"') +
        fold('M41 98 C46 102 52 103 57 102', t, .45) +
        fold('M79 98 C74 102 68 103 63 102', t, .45) +
        dash('M38 127 L58 127', t.st, .6, 'opacity=".45"') +
        dash('M62 127 L82 127', t.st, .6, 'opacity=".45"');
    });
  };

  /* ---------- جزم (منظر جانبي) ---------- */

  var SHOE_BOX = '4 8 112 48';

  function laces(x, y, n, t) {
    var out = '', i, dx = 4.2, dy = -2.2;
    for (i = 0; i < n; i++) {
      out += s('M' + (x + i * dx) + ' ' + (y + i * dy) + ' L' + (x + i * dx + 4.4) + ' ' + (y + i * dy + 3), t.seam, 1.4, 'opacity=".8"');
      out += s('M' + (x + i * dx + 4.4) + ' ' + (y + i * dy) + ' L' + (x + i * dx) + ' ' + (y + i * dy + 3), t.seam, 1.4, 'opacity=".8"');
    }
    return out;
  }
  function opening(t, cx, cy, rx, ry, rot) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + t.deep + '" opacity=".85" transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"/>';
  }
  function welt(t, y) {
    return dash('M14 ' + y + ' L104 ' + y, t.st, .5, 'opacity=".45"');
  }

  /* سنيكرز: نعل أبيض رفيع، خام جلد، رباط، وفتحة رقبة */
  K.sneaker = function (c) {
    return wrap(SHOE_BOX, c, function (t, k) {
      var up = 'M12 44 C11 39 15 34 23 31 C33 27 43 25 51 21 C55 19 58 15 60 12 C62 9 66 9 69 10 C73 11 76 10 79 11 C83 12 85 16 86 21 C87 26 88 31 91 35 C94 38 98 40 101 42 C104 43 106 43 106 44 Z';
      return bl(k.sh, 60, 52, 46, 3.4, 0, '.3') +
        cloth(up, t, k) +
        s('M59 13 C63 9.5 70 9 75 10.5 C78 11.4 80 12.6 82 15', t.lit, 2.4, 'opacity=".9"') +
        p('M61 15.4 C65 12.6 71 12.4 76 14.4 C71 16.6 65 17 61 15.4 Z', t.deep, 'opacity=".55"') +
        p('M56 15 C57.6 12 61 12 62 15 L61 22 L57 21 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".55" stroke-opacity=".3"') +
        p('M42 24 C48 21 53 18 57 15 L60 18 C56 21 51 24 45 27 Z', t.sh, 'opacity=".4"') +
        fold('M28 33 C34 37 42 38 50 37', t, .4) +
        p('M8.5 44 L109 44 L109 46.5 C109 49.5 106.5 51.5 102 51.5 L14 51.5 C10.5 51.5 8.5 50 8.5 47.5 Z', '#f0eee9', 'stroke="#a8a29a" stroke-width="1.1"') +
        s('M9 47.6 L108 47.6', '#c9c3bb', .8) +
        dash('M15 50.4 L101 50.4', '#b3ada5', .55) +
        s('M12 44 C13 39 17 34 23 31', t.seam, .8, 'opacity=".45"') +
        s('M88 30 C87 26 86 21 84 17', t.seam, .8, 'opacity=".4"') +
        s('M11.5 43.6 L106 43.6', t.seam, .8, 'opacity=".35"') +
        laces(43, 23, 3, t);
    });
  };

  /* جزمة ركض: نعل تقيل، خام شبكي، وخط لون على الجنب */
  K.runner = function (c, accent) {
    return wrap(SHOE_BOX, c, function (t, k) {
      var a = T(accent || shade(c, 52));
      var up = 'M12 43 C11 38 15 33 23 30 C33 26 43 24 51 20 C55 18 58 14 60 11 C62 8 66 8 69 9 C73 10 76 9 79 10 C83 11 85 15 86 20 C87 25 88 30 91 34 C94 37 98 39 101 41 C104 42 106 42 106 43 Z';
      return bl(k.sh, 60, 52, 46, 3.4, 0, '.3') +
        cloth(up, t, k) +
        s('M59 12 C63 8.5 70 8 75 9.5 C78 10.4 80 11.6 82 14', t.lit, 2.4, 'opacity=".9"') +
        p('M61 14.4 C65 11.6 71 11.4 76 13.4 C71 15.6 65 16 61 14.4 Z', t.deep, 'opacity=".55"') +
        p('M56 14 C57.6 11 61 11 62 14 L61 21 L57 20 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".55" stroke-opacity=".3"') +
        p('M42 23 C48 20 53 17 57 14 L60 17 C56 20 51 23 45 26 Z', t.sh, 'opacity=".4"') +
        s('M88 32 C83 28 77 26 71 24', a.c, 2.2, 'opacity=".85"') +
        s('M88 29 C87 25 86 20 84 16', t.seam, .8, 'opacity=".35"') +
        p('M4 42 C4 39 7 37 11 37 L102 37 C107 37 110 39 110 43 L110 47 C110 50 107 52 103 52 L12 52 C8 52 4 49 4 45 Z', '#f2f0ec', 'stroke="#bfb9b1" stroke-width="1"') +
        s('M5 44 C40 41 80 41 109 45', '#c9c3bb', .8) +
        s('M5 47.6 C40 44.6 80 44.6 109 48.6', '#c9c3bb', .7) +
        s('M12 43 C13 38 17 33 23 30', t.seam, .7, 'opacity=".35"') +
        laces(43, 22, 3, t);
    });
  };

  /* لوفر: من غير رباط، درزة أمامية، شريط على الوش، وكعب */
  K.loafer = function (c) {
    return wrap(SHOE_BOX, c, function (t, k) {
      var up = 'M12 44 C11 39 14 35 21 32 C30 28 40 26 49 24 C56 22 62 21 67 23 C73 26 79 31 84 35 C88 38 90 41 91 44 Z';
      return bl(k.sh, 60, 52, 44, 3.2, 0, '.28') +
        cloth(up, t, k) +
        s('M19 40 C25 45 33 45 39 42 C45 39 49 34 51 28', t.seam, .9, 'opacity=".45"') +
        s('M17 37 C24 42 32 42 38 39', t.lit, 1.5, 'opacity=".35"') +
        p('M45 23 C52 21 60 21 64 24 L62 28 C58 25 52 25 47 27 Z', t.sh, 'opacity=".5"') +
        s('M47 25.4 L62 26', t.seam, .65, 'opacity=".45"') +
        s('M67 23 C73 27 79 31 84 35', t.seam, .7, 'opacity=".25"') +
        s('M13 43 C14 37 18 32 24 29', t.seam, .7, 'opacity=".28"') +
        p('M67 23 C72 25.6 78 29.6 83 34.4 C78.6 34.6 72 30.4 68.2 26.6 Z', t.deep, 'opacity=".55"') +
        s('M67 23 C72 25.6 78 29.6 83 34.4', t.lit, 1.7, 'opacity=".65"') +
        s('M88 29 C88 34 89 39 90 43', t.seam, .7, 'opacity=".3"') +
        p('M10 44 C8.6 44 8.2 45 8.2 46 L8.2 47.6 C8.2 49 9 49.6 10.4 49.6 L72 49.6 C73.6 49.6 74.6 50.6 74.6 52 L74.6 55 C74.6 56 75.4 56.6 76.6 56.6 L91 56.6 C92.8 56.6 94 55.6 94 54 L94 45.6 C94 44.6 93.2 44 92 44 Z', t.deep, 'stroke="' + t.ln + '" stroke-width=".9" stroke-opacity=".45"') +
        welt(t, 44.4) +
        s('M74.6 50 L74.6 56.4', t.seam, .7, 'opacity=".35"');
    });
  };

  /* دربي: رباط، كاب تو، ونعل مخيط */
  K.derby = function (c) {
    return wrap(SHOE_BOX, c, function (t, k) {
      var up = 'M12 44 C11 38 15 32 23 29 C33 25 42 23 50 20 C54 18 57 14 59 11 C61 8 65 8 68 9 C72 10 75 9 78 10 C82 11 84 15 85 20 C86 25 87 29 89 33 C91 37 91 41 91 44 Z';
      return bl(k.sh, 60, 52, 44, 3.2, 0, '.28') +
        cloth(up, t, k) +
        p('M12 44 C13 38 17 32 23 29 L30 27 C24 32 20 38 19 44 Z', t.sh, 'opacity=".28"') +
        s('M19 44 C20 38 24 32 30 27', t.seam, .8, 'opacity=".4"') +
        p('M41 22 C47 19 52 16 56 13 L59 16 C55 19 50 22 44 25 Z', t.sh, 'opacity=".4"') +
        laces(42, 21, 3, t) +
        dot(46, 24.6, 1.1, t.lit, t.ln) + dot(50.4, 23, 1.1, t.lit, t.ln) + dot(54.8, 21.4, 1.1, t.lit, t.ln) +
        s('M58 12 C62 8.5 69 8 74 9.5 C77 10.4 79 11.6 81 14', t.lit, 2.2, 'opacity=".9"') +
        p('M60 14.4 C64 11.6 70 11.4 75 13.4 C70 15.6 64 16 60 14.4 Z', t.deep, 'opacity=".5"') +
        s('M88 29 C87 25 86 20 84 16', t.seam, .7, 'opacity=".3"') +
        p('M10 44 C8.6 44 8.2 45 8.2 46 L8.2 47.6 C8.2 49 9 49.6 10.4 49.6 L72 49.6 C73.6 49.6 74.6 50.6 74.6 52 L74.6 55 C74.6 56 75.4 56.6 76.6 56.6 L91 56.6 C92.8 56.6 94 55.6 94 54 L94 45.6 C94 44.6 93.2 44 92 44 Z', t.deep, 'stroke="' + t.ln + '" stroke-width=".9" stroke-opacity=".45"') +
        welt(t, 44.4) +
        s('M74.6 50 L74.6 56.4', t.seam, .7, 'opacity=".35"');
    });
  };

  /* بوت شيلسي: رقبة عالية، جلد مطّاط، ونعل متين */
  K.boot = function (c) {
    return wrap('4 1 112 56', c, function (t, k) {
      var up = 'M12 44 C11 38 15 32 23 29 C33 25 42 23 50 20 C54 18 56 14 57 9 L57 5 C57 2.6 61 2.6 62 5 L63 11 C64 16 66 20 70 22 C75 25 80 29 85 33 C88 36 90 40 91 44 Z';
      return bl(k.sh, 60, 52, 44, 3.2, 0, '.28') +
        cloth(up, t, k) +
        p('M60 6 C65 4 67 8 68 14 L69 23 C66 20 63 15 61 10 Z', t.deep, 'opacity=".65"') +
        s('M60 6 C65 4 67 8 68 14', t.seam, .7, 'opacity=".45"') +
        s('M61 10 C63 15 65 20 69 23', t.seam, .7, 'opacity=".3"') +
        p('M50 8 L56 5.6 L57 8.6 L51 11 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".6" stroke-opacity=".4"') +
        s('M22 29 C28 33 34 34 40 33', t.seam, .7, 'opacity=".35"') +
        s('M13 43 C14 37 18 32 24 29', t.seam, .7, 'opacity=".3"') +
        s('M44 21 C50 19 54 16 56 12', t.lit, 1.4, 'opacity=".35"') +
        p('M10 44 C8.6 44 8.2 45 8.2 46 L8.2 47.6 C8.2 49 9 49.6 10.4 49.6 L72 49.6 C73.6 49.6 74.6 50.6 74.6 52 L74.6 55 C74.6 56 75.4 56.6 76.6 56.6 L91 56.6 C92.8 56.6 94 55.6 94 54 L94 45.6 C94 44.6 93.2 44 92 44 Z', t.deep, 'stroke="' + t.ln + '" stroke-width=".9" stroke-opacity=".45"') +
        welt(t, 44.4) +
        s('M74.6 50 L74.6 56.4', t.seam, .7, 'opacity=".35"');
    });
  };

  return { draw: draw, shade: shade, K: K };
  function draw(p){ var f=K[p.k]; if(!f) return ""; return f(p.c,p.a); }
})();


/* القطع اللي بتتعرض لكل ستايل: نفس ألوان البالِت، بأسماء الهدوم الحقيقية. */
var STYLE_LOOKS = {
  masri: [
    { k: 'tee', c: '#FFFFFF', ar: 'تيشيرت قطن تقيل', en: 'Heavy cotton tee' },
    { k: 'shirt', c: '#D9C3A5', ar: 'قميص بوبلين مفتوح', en: 'Open poplin shirt' },
    { k: 'trousers', v: 'straight', c: '#1F2A44', ar: 'بنطلون شينو كحلي', en: 'Navy chinos' },
    { k: 'sneaker', c: '#FFFFFF', ar: 'سنيكرز بيضاء نضيفة', en: 'Clean white sneakers' }
  ],
  khaleeji: [
    { k: 'shirt', c: '#FFFFFF', ar: 'قميص أبيض مكوي', en: 'Pressed white shirt' },
    { k: 'trousers', v: 'straight', c: '#EFE3CE', ar: 'بنطلون كريمي فاتح', en: 'Light cream trousers' },
    { k: 'derby', c: '#1F2A44', ar: 'جزمة جلد بسيطة', en: 'Plain leather shoes' }
  ],
  shami: [
    { k: 'bomber', c: '#1A1A1A', ar: 'جاكيت بومبر', en: 'Bomber jacket' },
    { k: 'polo', c: '#7B1E28', ar: 'بولو محبوك نبيتي', en: 'Burgundy knit polo' },
    { k: 'trousers', v: 'slim', c: '#1A1A1A', ar: 'بنطلون سليم', en: 'Slim trousers' },
    { k: 'loafer', c: '#5A3A28', ar: 'لوفر جلد بني', en: 'Brown leather loafers' }
  ],
  italian: [
    { k: 'blazer', c: '#D9C3A5', a: '#EFE3CE', ar: 'بليزر كتان من غير حشو', en: 'Unpadded linen blazer' },
    { k: 'polo', c: '#1F2A44', ar: 'بولو محبوك كحلي', en: 'Navy knit polo' },
    { k: 'trousers', v: 'wide', c: '#EFE3CE', ar: 'بنطلون بوسط عالي', en: 'High-waist trousers' },
    { k: 'loafer', c: '#9C4A2A', ar: 'لوفر جلد صدئ', en: 'Rust leather loafers' }
  ],
  scandi: [
    { k: 'coat', c: '#8E8E8E', ar: 'جاكيت صوف رمادي', en: 'Gray wool coat' },
    { k: 'knit', c: '#EFE3CE', ar: 'سويت شيرت كريمي', en: 'Cream sweatshirt' },
    { k: 'trousers', v: 'wide', c: '#1F2A44', ar: 'بنطلون واسع كحلي', en: 'Wide navy trousers' },
    { k: 'sneaker', c: '#E9E7E2', ar: 'سنيكرز بيضاء بسيطة', en: 'Plain white sneakers' }
  ],
  british: [
    { k: 'blazer', c: '#24483C', a: '#B9A98E', ar: 'جاكيت صوف زيتي', en: 'Olive wool jacket' },
    { k: 'knit', c: '#B9A98E', ar: 'سويت شيرت كريمي', en: 'Oatmeal sweatshirt' },
    { k: 'trousers', v: 'straight', c: '#4F4F4F', ar: 'بنطلون صوف غامق', en: 'Charcoal wool trousers' },
    { k: 'boot', c: '#5A3A28', ar: 'بوت شيلسي جلد', en: 'Leather Chelsea boots' }
  ],
  formal: [
    { k: 'blazer', c: '#1F2A44', a: '#FFFFFF', ar: 'جاكيت بدلة كحلي', en: 'Navy suit jacket' },
    { k: 'shirt', c: '#FFFFFF', ar: 'قميص أبيض', en: 'White shirt' },
    { k: 'trousers', v: 'straight', c: '#1F2A44', ar: 'بنطلون البدلة', en: 'Suit trousers' },
    { k: 'derby', c: '#1A1A1A', ar: 'جزمة جلد سودا', en: 'Black leather derbies' }
  ],
  casual: [
    { k: 'denim', c: '#1F2A44', ar: 'جاكيت جينز', en: 'Denim jacket' },
    { k: 'tee', c: '#FFFFFF', ar: 'تيشيرت أبيض', en: 'White tee' },
    { k: 'jeans', c: '#34506B', ar: 'جينز مستقيم', en: 'Straight jeans' },
    { k: 'sneaker', c: '#FFFFFF', ar: 'سنيكرز بيضاء', en: 'White sneakers' }
  ],
  sporty: [
    { k: 'track', c: '#1A1A1A', a: '#2A4C8F', ar: 'جاكيت رياضي', en: 'Track jacket' },
    { k: 'tee', c: '#8E8E8E', ar: 'تيشيرت رياضي', en: 'Sports tee' },
    { k: 'trousers', v: 'sweat', c: '#1A1A1A', ar: 'سويت بانت', en: 'Sweatpants' },
    { k: 'runner', c: '#2A4C8F', a: '#8E8E8E', ar: 'جزمة ركض', en: 'Running shoes' }
  ]
};
