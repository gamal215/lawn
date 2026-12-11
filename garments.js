/* رسومات الهدوم لكل ستايل — SVG جوّه الصفحة، مفيش صور ولا ملفات.
   الرسم متبني على ملاحظة صور المنتجات الحقيقية (فلات-لاي على أبيض): القطعة
   بتتقرا من القصّة والنسب، والقفلة والتدرّج بيوصّفوا شكل القماش، والثنيات
   بتتلمّ عند الإبط والوسط والركبة. النور من فوق شمال، فالحافة اليمين وتحت
   بتغمق، وكل ثنية ليها ظل على جنبها اليمين ولمعة رفيعة على شمالها. */
var GARMENTS = (function () {

  var UID = 0;
  function uid() { UID++; return 'q' + UID; }
  function n1(v) { return Math.round(v * 10) / 10; }

  /* ---------- لون ---------- */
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
  function hsl(hex) {
    var c = rgb(hex), r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0, s = 0, l = (mx + mn) / 2;
    if (d) {
      s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? ((b - r) / d + 2) : ((r - g) / d + 4);
      h *= 60;
    }
    return { h: h, s: s, l: l };
  }
  function hslHex(h, s, l) {
    h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r, g, b;
    if (h < 60) { r = c; g = x; b = 0; } else if (h < 120) { r = x; g = c; b = 0; } else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; } else if (h < 300) { r = x; g = 0; b = c; } else { r = c; g = 0; b = x; }
    return toHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  }
  function mixHue(a, b, t) { var d = ((b - a + 540) % 360) - 180; return (a + d * t + 360) % 360; }

  /* نور دافي من فوق، ظل مايل للبرود شوية — زي ما الصور بتوري */
  function tone(c, dl, ds, dh) {
    var q = hsl(c);
    if (q.s < .06) q = { h: 222, s: .10, l: q.l };
    return hslHex(mixHue(q.h, 250, dh), q.s * (1 + ds), q.l + dl);
  }
  /* طقم الألوان: كل قطعة بتستخدمه — مش ألوان جديدة، بس درجات من نفس اللون */
  function T(c) {
    var l = hsl(c).l, dark = l < .34, light = l > .80, u = dark ? 1.8 : (light ? .55 : 1);
    return {
      c: c,
      hi: tone(c, .17 * u, -.18, -.04),
      lit: tone(c, .075 * u, -.08, -.02),
      mid: c,
      sh: tone(c, -.085 * u, .07, .10),
      deep: tone(c, -.17 * u, .12, .17),
      amb: tone(c, -.235 * u, .10, .21),
      seam: dark ? tone(c, .30, -.50, -.04) : tone(c, -.20, .02, .12),
      ln: tone(c, dark ? -.14 : -.26, .12, .16)
    };
  }

  /* ---------- أساسيات الرسم ---------- */
  function p(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function s(d, col, w, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra ? ' ' + extra : '') + '/>';
  }
  function dot(x, y, r, fill, stroke, sw) {
    return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (sw || .7) + '"' : '') + '/>';
  }
  function mir(inner) { return '<g transform="translate(200,0) scale(-1,1)">' + inner + '</g>'; }
  function pair(inner) { return inner + mir(inner); }

  /* خياطة: خط متقطّع رفيع — التفاصيل اللي بتخلي القطعة تبان مخيّطة */
  function stitch(d, t, k, w) {
    k = k || 1;
    return s(d, t.seam, w || .65, 'stroke-dasharray="2.6 2.2" opacity="' + n1(.55 * k) + '"');
  }
  /* ثنية: شريط غامق ناعم + خط أغمق في النص + لمعة رفيعة على شمالها */
  function fold(d, t, k) {
    k = k === undefined ? 1 : k;
    return s(d, t.amb, 8, 'opacity="' + n1(.055 * k) + '"') +
      s(d, t.sh, 2.6, 'opacity="' + n1(.13 * k) + '"') +
      '<g transform="translate(-1.4,-1.4)">' + s(d, t.hi, 1.5, 'opacity="' + n1(.14 * k) + '"') + '</g>';
  }
  /* كرمة كي: خط حاد + ظل جنبه */
  function crease(d, t, k) {
    k = k === undefined ? 1 : k;
    return s(d, t.hi, 1.5, 'opacity="' + n1(.30 * k) + '"') +
      '<g transform="translate(1.6,0)">' + s(d, t.sh, 1.8, 'opacity="' + n1(.13 * k) + '"') + '</g>';
  }
  function ell(k, cx, cy, rx, ry, rot, op) {
    return '<ellipse cx="' + n1(cx) + '" cy="' + n1(cy) + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + k + ')"' +
      (rot ? ' transform="rotate(' + rot + ' ' + n1(cx) + ' ' + n1(cy) + ')"' : '') + (op ? ' opacity="' + op + '"' : '') + '/>';
  }

  /* ---------- أنسجة ---------- */
  function texDefs(id, kind, t) {
    var a = t.deep, b = t.hi, body = '';
    if (kind === 'jersey' || kind === 'fleece') {
      var gap = kind === 'fleece' ? 5 : 4, w = kind === 'fleece' ? .9 : .7;
      body = s('M1.2 0V' + gap, a, w, 'opacity=".10"') + s('M3 0V' + gap, b, .5, 'opacity=".16"');
      if (kind === 'fleece') body += s('M0 2.5H5', a, .5, 'opacity=".05"');
      return '<pattern id="' + id + '" width="' + gap + '" height="' + gap + '" patternUnits="userSpaceOnUse">' + body + '</pattern>';
    }
    if (kind === 'oxford') {
      body = s('M0 .9H4', a, .55, 'opacity=".13"') + s('M1 0V4', a, .55, 'opacity=".11"') +
        s('M0 3.1H4', b, .45, 'opacity=".16"');
      return '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse">' + body + '</pattern>';
    }
    if (kind === 'poplin') {
      body = s('M0 1H3.4', a, .4, 'opacity=".08"') + s('M1.7 0V3.4', b, .4, 'opacity=".12"');
      return '<pattern id="' + id + '" width="3.4" height="3.4" patternUnits="userSpaceOnUse">' + body + '</pattern>';
    }
    if (kind === 'knit') {
      body = s('M.6 4.2L2.6 .9L4.6 4.2', a, .7, 'opacity=".14"') +
        s('M.6 1.6L2.6 -1.7', b, .5, 'opacity=".10"');
      return '<pattern id="' + id + '" width="5.2" height="4.6" patternUnits="userSpaceOnUse">' + body + '</pattern>';
    }
    if (kind === 'rib') {
      body = s('M.9 0V6', a, 1.5, 'opacity=".16"') + s('M3 0V6', b, .8, 'opacity=".20"') + s('M4.6 0V6', a, .9, 'opacity=".10"');
      return '<pattern id="' + id + '" width="5.6" height="6" patternUnits="userSpaceOnUse">' + body + '</pattern>';
    }
    if (kind === 'twill' || kind === 'denim') {
      var strong = kind === 'denim';
      body = s('M0 0V4.6', a, strong ? 1.25 : .9, 'opacity="' + (strong ? '.16' : '.11') + '"') +
        s('M2.3 0V4.6', b, .6, 'opacity=".13"');
      if (strong) body += s('M0 2.1H4.6', a, .4, 'opacity=".06"');
      return '<pattern id="' + id + '" width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(48)">' + body + '</pattern>';
    }
    if (kind === 'wool') {
      body = dot(1.1, 1.2, .55, a) + dot(3.2, 2.6, .5, b) + s('M0 3.6L3 1.4', a, .45, 'opacity=".07"');
      return '<pattern id="' + id + '" width="4.2" height="4.2" patternUnits="userSpaceOnUse" opacity=".28">' + body + '</pattern>';
    }
    if (kind === 'leather') {
      body = dot(1, 1, .42, a) + dot(2.4, 2.2, .36, b) + dot(3.4, .8, .3, a);
      return '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse" opacity=".30">' + body + '</pattern>';
    }
    return '';
  }

  /* ---------- الغلاف: تدرّجات + ظل تحت القطعة ---------- */
  function wrap(box, c, kind, build) {
    var t = T(c), k = { body: uid(), sd: uid(), lt: uid(), sh: uid(), tex: uid() };
    var defs = '<defs>' +
      '<linearGradient id="' + k.body + '" x1=".22" y1="0" x2=".78" y2="1">' +
        '<stop offset="0" stop-color="' + t.hi + '"/>' +
        '<stop offset=".28" stop-color="' + t.lit + '"/>' +
        '<stop offset=".62" stop-color="' + t.mid + '"/>' +
        '<stop offset=".88" stop-color="' + t.sh + '"/>' +
        '<stop offset="1" stop-color="' + t.deep + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + k.sd + '" x1=".15" y1="0" x2=".9" y2="1">' +
        '<stop offset="0" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset=".55" stop-color="#000" stop-opacity=".02"/>' +
        '<stop offset=".85" stop-color="#000" stop-opacity=".10"/>' +
        '<stop offset="1" stop-color="#000" stop-opacity=".20"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + k.lt + '" x1=".1" y1=".05" x2=".75" y2=".9">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".20"/>' +
        '<stop offset=".4" stop-color="#fff" stop-opacity=".05"/>' +
        '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
      '</linearGradient>' +
      '<radialGradient id="' + k.sh + '">' +
        '<stop offset="0" stop-color="#141018" stop-opacity=".34"/>' +
        '<stop offset=".45" stop-color="#141018" stop-opacity=".16"/>' +
        '<stop offset="1" stop-color="#141018" stop-opacity="0"/>' +
      '</radialGradient>' +
      (kind ? texDefs(k.tex, kind, t) : '') +
      '</defs>';
    return '<svg viewBox="' + box + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">' +
      defs + build(t, k) + '</svg>';
  }

  /* القماش: تعبئة + نور + ظل الحواف + نسيج + خط الحدود، وكله مقصوص جوّه الشكل
     عشان الظل يفضل جوه القطعة وميطلعش بره */
  function cloth(d, t, k, o) {
    o = o || {};
    var clip = uid(), tex = o.tex === false ? '' : p(d, 'url(#' + k.tex + ')', 'opacity="' + (o.texOp || .55) + '"');
    return '<clipPath id="' + clip + '"><path d="' + d + '"/></clipPath>' +
      p(d, 'url(#' + k.body + ')') +
      p(d, 'url(#' + k.lt + ')') +
      p(d, 'url(#' + k.sd + ')') + tex +
      '<g clip-path="url(#' + clip + ')">' +
        s(d, t.amb, 10, 'opacity="' + (o.rim || .16) + '"') +
        '<g transform="translate(-3.2,-3.2)">' + s(d, t.hi, 7, 'opacity="' + (o.rim2 || .13) + '"') + '</g>' +
      '</g>' +
      s(d, t.ln, .95, 'opacity="' + (o.edge || .55) + '"');
  }
  /* نفس الحاجة لشكل مفتوح (جيب، ياقة، حزام) */
  function patch(d, t, k, o) {
    o = o || {};
    return p(d, o.fill || t.lit, 'opacity="' + (o.op || 1) + '"') +
      s(d, t.ln, .7, 'opacity="' + (o.edge || .35) + '"') +
      (o.sh ? s(d, t.sh, 1.6, 'opacity=".16"') : '');
  }

  /* ================= قطع علوية ================= */
  var K = {};

  /* تيشيرت قطن: كتف نازل شوية، كم قصير مايل، رقبة مضلّعة، وذيل متقوّس */
  K.tee = function (c) {
    return wrap('0 20 200 200', c, 'jersey', function (t, k) {
      var body = 'M66 48 C76 44.4 88 43 100 43 C112 43 124 44.4 134 48 L143 104 C144 140 143.4 176 142.6 204 C142.5 208 140 210 136 210 L64 210 C60 210 57.5 208 57.4 204 C56.6 176 56 140 57 104 Z';
      var sleeve = 'M66 47.5 C52 49.6 40 57.6 34 70 C30 79 27.4 92 26.4 100 C26 104 27.4 107 31.4 108 L47 111 C52 111.8 56 108.8 56.8 104 L59 88 C61 74 63.4 60 66 47.5 Z';
      var sl = cloth(sleeve, t, k) +
        fold('M44 62 C40 74 37 88 36 98', t, .7) +
        fold('M52 74 C49 86 47 96 46 104', t, .45) +
        stitch('M31.5 102 C37 104.6 43 106 48 106.6', t, .8) +
        s('M33.4 99.4 C38 101.6 44 103 48.6 103.6', t.sh, 1.6, 'opacity=".14"');
      return ell(k.sh, 100, 211, 44, 5.4, 0, .55) +
        pair(sl) +
        cloth(body, t, k) +
        p('M83 45.4 C86 57 114 57 117 45.4 C113.4 52.4 86.6 52.4 83 45.4 Z', t.amb, 'opacity=".55"') +
        s('M82.6 45.6 C86 59.6 114 59.6 117.4 45.6', t.mid, 6.6) +
        s('M82.6 45.6 C86 59.6 114 59.6 117.4 45.6', t.ln, .8, 'opacity=".30"') +
        s('M85.6 47.6 C88.6 56 111.4 56 114.4 47.6', t.seam, .6, 'opacity=".42"') +
        s('M79.4 45.6 C84 62 116 62 120.6 45.6', t.amb, 2.2, 'opacity=".10"') +
        s('M66 48 C74 45 88 43.4 100 43.4', t.seam, .7, 'opacity=".30"') +
        s('M134 48 C126 45 112 43.4 100 43.4', t.seam, .7, 'opacity=".30"') +
        fold('M64 104 C62 132 61 168 62 196', t, .8) +
        fold('M136 104 C138 132 139 168 138 196', t, .8) +
        fold('M72 112 C68 140 66 172 67 198', t, .55) +
        fold('M128 114 C132 142 134 174 133 198', t, .55) +
        fold('M92 150 C96 168 96 188 94 204', t, .35) +
        fold('M110 156 C107 174 107 192 108 204', t, .30) +
        s('M58 202 C76 206 124 206 142 202', t.sh, 2.4, 'opacity=".12"') +
        stitch('M60 203.6 C77 207.4 123 207.4 140 203.6', t, .8) +
        s('M57.6 206 C76 210 124 210 142.4 206', t.amb, 1.6, 'opacity=".10"');
    });
  };
  return { draw: draw, shade: shade, K: K };
  function draw(p) { var f = K[p.k]; if (!f) return ''; return f(p.c, p.a); }
})();
