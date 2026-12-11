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
      return '<pattern id="' + id + '" width="4.2" height="4.2" patternUnits="userSpaceOnUse" opacity=".15">' + body + '</pattern>';
    }
    if (kind === 'leather') {
      body = dot(1, 1, .42, a) + dot(2.4, 2.2, .36, b) + dot(3.4, .8, .3, a);
      return '<pattern id="' + id + '" width="4" height="4" patternUnits="userSpaceOnUse" opacity=".30">' + body + '</pattern>';
    }
    return '';
  }

  /* ---------- الغلاف: تدرّجات + ظل تحت القطعة ---------- */
  function wrap(box, c, kind, build) {
    var t = T(c), k = { body: uid(), sd: uid(), lt: uid(), sh: uid(), tex: uid(), gd: uid() };
    var bb = box.split(' ').map(Number), bx = bb[0], by = bb[1], bw = bb[2], bh = bb[3];
    var gy = by + bh - 2 - ((bh > 90 && bw > 150) ? 8 : 0);
    var ground = '<ellipse cx="' + n1(bx + bw / 2) + '" cy="' + n1(gy) + '" rx="' + n1(bw * .38) + '" ry="' + n1(bh * .05) + '" fill="url(#' + k.gd + ')"/>' +
      '<ellipse cx="' + n1(bx + bw / 2) + '" cy="' + n1(gy - 2) + '" rx="' + n1(bw * .26) + '" ry="' + n1(bh * .028) + '" fill="url(#' + k.gd + ')" opacity=".7"/>';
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
        '<stop offset="0" stop-color="#fff" stop-opacity="' + (lum(c) < .36 ? '.13' : '.20') + '"/>' +
        '<stop offset=".4" stop-color="#fff" stop-opacity="' + (lum(c) < .36 ? '.03' : '.05') + '"/>' +
        '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
      '</linearGradient>' +
      '<radialGradient id="' + k.gd + '">' +
        '<stop offset="0" stop-color="#2a2230" stop-opacity=".46"/>' +
        '<stop offset=".45" stop-color="#2a2230" stop-opacity=".26"/>' +
        '<stop offset="1" stop-color="#2a2230" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="' + k.sh + '">' +
        '<stop offset="0" stop-color="#141018" stop-opacity=".34"/>' +
        '<stop offset=".45" stop-color="#141018" stop-opacity=".16"/>' +
        '<stop offset="1" stop-color="#141018" stop-opacity="0"/>' +
      '</radialGradient>' +
      (kind ? texDefs(k.tex, kind, t) : '') +
      '</defs>';
    return '<svg viewBox="' + box + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">' +
      defs + ground + build(t, k) + '</svg>';
  }

  /* القماش: تعبئة + نور + ظل الحواف + نسيج + خط الحدود، وكله مقصوص جوّه الشكل
     عشان الظل يفضل جوه القطعة وميطلعش بره */
  function cloth(d, t, k, o) {
    o = o || {};
    var clip = uid(), texOp = o.texOp || (lum(t.c) < .36 ? .38 : .52),
      tex = o.tex === false ? '' : p(d, 'url(#' + k.tex + ')', 'opacity="' + texOp + '"');
    return '<clipPath id="' + clip + '"><path d="' + d + '"/></clipPath>' +
      p(d, 'url(#' + k.body + ')') +
      p(d, 'url(#' + k.lt + ')') +
      p(d, 'url(#' + k.sd + ')') + tex +
      '<g clip-path="url(#' + clip + ')">' +
        s(d, t.amb, 9, 'opacity="' + (o.rim || .12) + '"') +
        '<g transform="translate(-3.2,-3.2)">' + s(d, t.hi, 7, 'opacity="' + (o.rim2 || .09) + '"') + '</g>' +
      '</g>' +
      s(d, t.ln, .95, 'opacity="' + (o.edge || (lum(t.c) > .85 ? .72 : .55)) + '"');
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

  /* تيشيرت قطن: كتف مايل، كم بيوقع لتحت على طول، رقبة مضلّعة، وذيل متقوّس */
  K.tee = function (c) {
    return wrap('0 24 200 196', c, 'jersey', function (t, k) {
      var body = 'M66 50 C71 47.4 76 45.8 80 45.4 C83 57.6 117 57.6 120 45.4 C124 45.8 129 47.4 134 50 L143 104 C144 138 143.4 172 142.6 198 C142.5 202 140 204 136 204 L64 204 C60 204 57.5 202 57.4 198 C56.6 172 56 138 57 104 Z';
      var sleeve = 'M68 46 C52 54 42 72 34.6 92 C31.8 100 29.6 105 28.2 108.4 C31.6 111.4 37 114.2 44.6 116.4 C49.4 114.6 54.6 110.4 58.6 104.6 C60.6 94 62.4 78 64 62 Z';
      var sl = cloth(sleeve, t, k) +
        fold('M53 66 C45 82 39 98 36 110', t, .8) +
        fold('M61 80 C54 94 49 105 47 112', t, .35) +
        stitch('M30.4 105.6 C35.4 108.8 40.6 111.6 45.4 113.8', t, .85) +
        s('M32.6 103.4 C37.4 106.4 42.4 109 47 111', t.sh, 1.8, 'opacity=".13"') +
        s('M28.6 108.8 C33 111.8 38 114.4 44.6 116.2', t.amb, 2.6, 'opacity=".13"');
      return ell(k.sh, 100, 205, 44, 5, 0, .5) +
        pair(sl) +
        cloth(body, t, k) +
        p('M80 45.4 C83 57.6 117 57.6 120 45.4 C117.6 63.4 82.4 63.4 80 45.4 Z', t.mid) +
        p('M80 45.4 C83 57.6 117 57.6 120 45.4 C117.6 63.4 82.4 63.4 80 45.4 Z', 'url(#' + k.tex + ')', 'opacity=".6"') +
        p('M80 45.4 C83 57.6 117 57.6 120 45.4 C117 41.6 83 41.6 80 45.4 Z', t.amb, 'opacity=".45"') +
        s('M80 45.4 C83 57.6 117 57.6 120 45.4', t.ln, .85, 'opacity=".34"') +
        s('M81 60.8 C85 65.4 115 65.4 119 60.8', t.ln, .8, 'opacity=".30"') +
        s('M80.4 58 C88 63.6 112 63.6 119.6 58', t.sh, 1.8, 'opacity=".16"') +
        s('M80 64 C88 69 112 69 120 64', t.amb, 3.6, 'opacity=".10"') +
        s('M66 50 C71 47.4 76 45.8 80 45.4', t.seam, .75, 'opacity=".30"') +
        s('M134 50 C129 47.4 124 45.8 120 45.4', t.seam, .75, 'opacity=".30"') +
        fold('M66 108 C63 134 62 164 63 190', t, .8) +
        fold('M134 108 C137 134 138 164 137 190', t, .8) +
        fold('M62 108 C67 122 72 134 78 144', t, .30) +
        fold('M138 110 C133 124 128 136 122 146', t, .28) +
        fold('M74 120 C69 146 67 170 68 194', t, .38) +
        fold('M126 122 C131 148 133 172 132 194', t, .38) +
        fold('M72 192 C80 197 92 199 100 199', t, .4) +
        fold('M128 192 C120 197 108 199 100 199', t, .4) +
        s('M58 196 C76 200 124 200 142 196', t.sh, 2.6, 'opacity=".12"') +
        stitch('M60 197.4 C77 201.2 123 201.2 140 197.4', t, .85) +
        s('M57.6 200 C76 204 124 204 142.4 200', t.amb, 1.8, 'opacity=".10"');
    });
  };


  /* بولو محبوك: ياقة مطوية، بلوكيت صغير، وأساور مضلّعة */
  K.polo = function (c) {
    return wrap('0 24 200 196', c, 'knit', function (t, k) {
      var rib = uid();
      var body = 'M68 48 C77 45 88 43.6 100 43.6 C112 43.6 123 45 132 48 L140 104 C141 138 140.4 168 139.6 190 C139.5 194 137 196 133 196 L67 196 C63 196 60.5 194 60.4 190 C59.6 168 59 138 60 104 Z';
      var sleeve = 'M70 45 C55 50 44 66 37.6 88 C34.4 99 32.4 106 31.4 110 C34.6 113 40 115.6 47 117.4 C51.6 115.6 56.4 111.6 60 106 C62 94 63.6 76 65 60 Z';
      var sl = cloth(sleeve, t, k) +
        fold('M54 64 C47 80 41 96 38 110', t, .75) +
        p('M31.4 104 C34.6 108.4 40 111.6 47 113.4 C52 114.6 55.6 112.6 57 108.6 L58.6 100 C49 102.6 38 101 31.8 97.6 Z', 'url(#' + rib + ')', 'opacity=".92"') +
        s('M31.8 97.8 C38 101.4 49 103 58.6 100.4', t.seam, .7, 'opacity=".38"') +
        s('M31.6 104 C35 108.2 40.4 111.4 47 113.2', t.ln, .7, 'opacity=".28"');
      return ell(k.sh, 100, 197, 40, 4.8, 0, .5) +
        pair(sl) +
        cloth(body, t, k) +
        /* ياقة مطوية */
        p('M79 44 C81 56 119 56 121 44 C128 47 128 59 124 64 C114 71 86 71 76 64 C72 59 72 47 79 44 Z', 'url(#' + rib + ')', 'opacity=".97"') +
        s('M79 44 C81 56 119 56 121 44', t.amb, 3.2, 'opacity=".22"') +
        p('M79 44 C81 56 119 56 121 44 C117 50 83 50 79 44 Z', t.amb, 'opacity=".6"') +
        p('M79 44 C81 56 119 56 121 44 C116 50 84 50 79 44 Z', t.amb, 'opacity=".5"') +
        s('M79 44.4 C83 56.6 117 56.6 121 44.4', t.ln, .9, 'opacity=".45"') +
        s('M77.4 61 C86 66.6 114 66.6 122.6 61', t.ln, .85, 'opacity=".38"') +
        s('M77 63 C86 68.6 114 68.6 123 63', t.amb, 3.4, 'opacity=".13"') +
        /* بلوكيت وزراير */
        p('M95.6 50 L104.4 50 L104.4 194 L95.6 194 Z', t.lit, 'opacity=".26"') +
        s('M95.6 50 L95.6 194', t.seam, .8, 'opacity=".5"') +
        s('M104.4 50 L104.4 194', t.seam, .8, 'opacity=".5"') +
        stitch('M97.4 52 L97.4 192', t, .7) + stitch('M102.6 52 L102.6 192', t, .7) +
        dot(100, 60, 1.9, t.lit, t.ln) + dot(100, 76, 1.9, t.lit, t.ln) +
        /* حاشية مضلّعة */
        p('M60.6 182 C77 186.6 123 186.6 139.4 182 L139.6 190 C139.5 194 137 196 133 196 L67 196 C63 196 60.5 194 60.4 190 Z', 'url(#' + rib + ')', 'opacity=".92"') +
        s('M60.6 182.4 C77 187 123 187 139.4 182.4', t.sh, 1.8, 'opacity=".16"') +
        fold('M67 106 C64 132 63 158 64 180', t, .7) +
        fold('M133 106 C136 132 137 158 136 180', t, .7) +
        fold('M76 116 C71 140 69 162 70 184', t, .4) +
        fold('M124 118 C129 142 131 164 130 184', t, .4);
    });
  };

  /* قميص أوكسفورد: ياقة بتلات، بلوكيت بزراير، جيب صدر، وأساور */
  K.shirt = function (c) {
    return wrap('0 20 200 204', c, 'oxford', function (t, k) {
      var body = 'M64 46 C74 43 87 41.6 100 41.6 C113 41.6 126 43 136 46 L145 102 C146.4 140 145.4 176 144.6 200 C144.5 206 142 210 137 210 C124 213 76 213 63 210 C58 210 55.5 206 55.4 200 C54.6 176 53.6 140 55 102 Z';
      var sleeve = 'M64 46 C50 50 40 60 35 74 C31 87 29 110 30 130 C30.4 152 31.4 168 32.4 176 C32.9 181 34.6 183 38.6 182.6 L50 181.6 C54 181.2 56 178.6 56 174.6 L58 148 C60 122 61.6 96 62.6 78 C63.2 66 63.6 56 64 46 Z';
      var sl = cloth(sleeve, t, k) +
        fold('M45 66 C40 88 37 114 36 140', t, .7) +
        fold('M53 82 C49 106 47 132 46 158', t, .4) +
        p('M31.4 172 C36 176.6 44 179 52 178.6 C55 178.4 56.6 176.4 56.6 173.6 L57.2 164 C48 166 38 164.4 31.8 161 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".35"') +
        s('M31.8 161.4 C38 164.8 48 166.4 57.2 164.4', t.seam, .7, 'opacity=".45"') +
        stitch('M32.8 168.6 C39 171.6 48 173 56.4 171.4', t, .8) +
        dot(41, 172, 1.6, t.lit, t.ln) + dot(47, 173.6, 1.6, t.lit, t.ln);
      return ell(k.sh, 100, 212, 44, 5.2, 0, .5) +
        pair(sl) +
        cloth(body, t, k) +
        s('M64 46 C73 43 87 41.8 100 41.8', t.seam, .7, 'opacity=".26"') +
        s('M136 46 C127 43 113 41.8 100 41.8', t.seam, .7, 'opacity=".26"') +
        fold('M63 50 C58 70 56 92 56 104', t, .45) +
        fold('M137 50 C142 70 144 92 144 104', t, .45) +
        /* الياقة: حامل + ورقتين */
        p('M85 42 C87 50 113 50 115 42 C118 44 119 48 118 50 C112 55 88 55 82 50 C81 48 82 44 85 42 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".75" stroke-opacity=".45"') +
        p('M84.6 49 C90 55 110 55 115.4 49 C112 60 88 60 84.6 49 Z', t.amb, 'opacity=".4"') +
        p('M84 50 C88 56 92 60 95 62 L86 62.6 C80 60 78 54 79.6 48.6 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".5" stroke-linejoin="round"') +
        p('M116 50 C112 56 108 60 105 62 L114 62.6 C120 60 122 54 120.4 48.6 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".5" stroke-linejoin="round"') +
        s('M85 51 C89 57 93 60.4 95.4 61.6', t.seam, .6, 'opacity=".32"') +
        s('M115 51 C111 57 107 60.4 104.6 61.6', t.seam, .6, 'opacity=".32"') +
        s('M79.6 48.6 C80.4 53 82 56 85 58.6', t.sh, 1.4, 'opacity=".15"') +
        s('M120.4 48.6 C119.6 53 118 56 115 58.6', t.sh, 1.4, 'opacity=".15"') +
        /* بلوكيت */
        p('M94.6 58 L105.4 58 L105.4 208 L94.6 208 Z', t.lit, 'opacity=".26"') +
        s('M94.6 58 L94.6 208', t.seam, .85, 'opacity=".55"') +
        s('M105.4 58 L105.4 208', t.seam, .85, 'opacity=".55"') +
        s('M93 58 L93 208', t.sh, 2, 'opacity=".10"') +
        stitch('M96.4 60 L96.4 206', t, .7) + stitch('M103.6 60 L103.6 206', t, .7) +
        dot(100, 68, 2, t.lit, t.ln) + dot(100, 100, 2, t.lit, t.ln) + dot(100, 132, 2, t.lit, t.ln) + dot(100, 164, 2, t.lit, t.ln) + dot(100, 196, 2, t.lit, t.ln) +
        /* جيب صدر */
        p('M111 78 L131 78 L130.4 96 C130.2 98 129 99 127 99 L115 99 C113 99 111.8 98 111.6 96 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".32"') +
        s('M111 78 L131 78', t.sh, 2.2, 'opacity=".13"') +
        stitch('M112.6 80.6 L129.4 80.6', t, .75) +
        s('M57 104 C56 140 56 178 56.6 204', t.seam, .7, 'opacity=".24"') +
        s('M143 104 C144 140 144 178 143.4 204', t.seam, .7, 'opacity=".24"') +
        fold('M67 108 C64 140 63 172 64 198', t, .8) +
        fold('M133 108 C136 140 137 172 136 198', t, .8) +
        fold('M76 118 C72 146 70 174 71 200', t, .45) +
        fold('M124 120 C128 148 130 176 129 200', t, .45) +
        fold('M100 140 C104 160 104 180 102 202', t, .26) +
        s('M58 200 C74 205 126 205 142 200', t.sh, 2.6, 'opacity=".12"') +
        stitch('M60 201 C76 206 124 206 140 201', t, .85) +
        s('M62 206 L62 194', t.seam, .6, 'opacity=".38"') +
        s('M138 206 L138 194', t.seam, .6, 'opacity=".38"');
    });
  };

  /* كنزة محبوكة: كتف واسع، حاشية وأساور مضلّعة، وخامة تريكو */
  K.knit = function (c) {
    return wrap('0 22 200 198', c, 'knit', function (t, k) {
      var rib = uid();
      var body = 'M58 50 C70 46 86 44.4 100 44.4 C114 44.4 130 46 142 50 L150 106 C151.4 142 150.4 168 149.6 186 C149.5 190 147 192 143 192 L57 192 C53 192 50.5 190 50.4 186 C49.6 168 48.6 142 50 106 Z';
      var sleeve = 'M60 48 C47 53 37 64 33 78 C29 92 27.4 110 27.4 128 C27.4 140 27.8 148 28.2 154 C28.4 158 30.2 160 34.2 160 L47 159 C51 158.6 53 156 53.2 152 L55 130 C57 106 58.6 84 60 66 Z';
      var sl = cloth(sleeve, t, k) +
        fold('M43 70 C38 92 35 114 34 136', t, .8) +
        fold('M51 84 C47 108 45 130 44.6 150', t, .45) +
        p('M28 146 C34 151.4 43 154.4 53 153.4 C55.6 153.2 57.6 151 57.8 147.4 L58.2 141 C48 143 37 141.4 28.6 137.6 Z', 'url(#' + rib + ')', 'opacity=".92"') +
        s('M28.6 138 C37 141.8 48 143.4 58.2 141.4', t.seam, .7, 'opacity=".38"');
      return ell(k.sh, 100, 193, 46, 4.8, 0, .5) +
        pair(sl) +
        cloth(body, t, k) +
        /* ياقة مضلّعة */
        p('M80 45 C82 58 118 58 120 45 C124 47 125 51 124 54 C117 62 83 62 76 54 C75 51 76 47 80 45 Z', 'url(#' + rib + ')', 'opacity=".92"') +
        p('M80 45 C82 58 118 58 120 45 C116 51 84 51 80 45 Z', t.amb, 'opacity=".48"') +
        s('M80 45.4 C84 58.4 116 58.4 120 45.4', t.ln, .9, 'opacity=".38"') +
        s('M76.6 53.6 C84 61.6 116 61.6 123.4 53.6', t.ln, .85, 'opacity=".32"') +
        s('M78 56 C85 63 115 63 122 56', t.sh, 2.2, 'opacity=".11"') +
        p('M50.6 178 C74 182.6 126 182.6 149.4 178 L149.6 186 C149.5 190 147 192 143 192 L57 192 C53 192 50.5 190 50.4 186 Z', 'url(#' + rib + ')', 'opacity=".92"') +
        s('M50.6 178.4 C74 183 126 183 149.4 178.4', t.sh, 2, 'opacity=".15"') +
        fold('M58 108 C55 134 54 158 55 176', t, .8) +
        fold('M142 108 C145 134 146 158 145 176', t, .8) +
        fold('M71 116 C67 140 65 162 66 178', t, .45) +
        fold('M129 118 C133 142 135 164 134 178', t, .45) +
        fold('M88 146 C92 164 92 176 90 186', t, .26) +
        fold('M112 150 C109 168 109 178 110 186', t, .24);
    });
  };

  /* ================= جاكيتات ومعاطف ================= */

  /* بليزر: ياقة نوتش، جيبين بفلاب، وزراير — القماش بيفتح على V */
  K.blazer = function (c, under) {
    under = under || '#F2EFE9';
    return wrap('0 14 200 214', c, 'wool', function (t, k) {
      var u = T(under), lap = lum(c) > .58 ? t.sh : t.lit;
      var body = 'M62 44 C72 42 86 41 100 41 C114 41 128 42 138 44 L147 104 C148 140 147.4 176 146.6 202 C146.5 206 144 208 140 208 L60 208 C56 208 53.5 206 53.4 202 C52.6 176 52 140 53 104 Z';
      var sleeve = 'M62 44 C49 49 40 60 36 74 C32 88 30.4 112 31 132 C31.4 146 32.4 158 33.2 164 C33.6 168 35.4 170 39.4 169.6 L51 168.6 C55 168.2 57 165.6 57 161.6 L59 138 C60.6 114 61.6 92 62 70 Z';
      var sl = cloth(sleeve, t, k) +
        fold('M46 64 C41 86 38 112 37.6 136', t, .7) +
        fold('M54 80 C50 104 48.6 128 48.4 148', t, .4) +
        p('M32.6 158 C38 162.6 46 165 54 164.4 C56.6 164.2 58 162 58 158.6 L58.4 152 C49 154 39 152.6 33 149.6 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".35"') +
        stitch('M33.4 154.6 C39.6 157.6 47.6 159 57.6 157.6', t, .8) +
        dot(38, 158, 1.5, t.lit, t.ln) + dot(43, 159.4, 1.5, t.lit, t.ln) +
        s('M60 46 C58 80 57 120 58 160', t.sh, 2.4, 'opacity=".12"');
      return ell(k.sh, 100, 209, 46, 5.2, 0, .5) +
        pair(sl) +
        cloth(body, t, k) +
        p('M100 44 L90 58 L100 152 Z', u.c, 'opacity=".92"') +
        p('M100 44 L110 58 L100 152 Z', u.lit, 'opacity=".92"') +
        p('M100 44 L96 52 L100 152 Z', u.sh, 'opacity=".5"') +
        p('M114 56 L132 70 L138 106 L114 108 L110 74 Z', t.mid, 'stroke="' + t.ln + '" stroke-width=".9" stroke-opacity=".4" stroke-linejoin="round"') +
        s('M132 70 L138 106', t.sh, 3.4, 'opacity=".16"') +
        /* ورقة الياقة فوق، وورقة الريب تحت، وبينهم نوتش مفتوح */
        p('M100 43 L84 48 L70 58 L66 70 L78 74 L84 60 L94 50 Z', lap, 'stroke="' + t.ln + '" stroke-width=".9" stroke-opacity=".45" stroke-linejoin="round"') +
        p('M100 43 L116 48 L130 58 L134 70 L122 74 L116 60 L106 50 Z', lap, 'stroke="' + t.ln + '" stroke-width=".9" stroke-opacity=".4" stroke-linejoin="round"') +
        p('M84 60 L78 74 L74 86 L86 88 L88 66 Z', t.amb, 'opacity=".45"') +
        p('M86 66 L70 96 L64 108 L86 110 L90 78 Z', lap, 'stroke="' + t.ln + '" stroke-width=".95" stroke-opacity=".45" stroke-linejoin="round"') +
        p('M114 60 L122 74 L126 86 L114 88 L112 66 Z', t.mid, 'opacity=".9"') +
        p('M114 66 L130 96 L136 108 L114 110 L110 78 Z', lap, 'stroke="' + t.ln + '" stroke-width=".95" stroke-opacity=".4" stroke-linejoin="round"') +
        s('M70 96 L64 108', t.sh, 3.6, 'opacity=".18"') +
        s('M130 96 L136 108', t.sh, 3.4, 'opacity=".14"') +
        s('M84 60 L86 66', t.sh, 2.6, 'opacity=".16"') +
        s('M86 108 C85 142 84 176 85 206', t.seam, .85, 'opacity=".35"') +
        s('M84 108 C83 142 82 176 83 206', t.sh, 3.4, 'opacity=".13"') +
        s('M64 44 C74 41.6 86 40.6 100 40.6', t.seam, .7, 'opacity=".26"') +
        s('M136 44 C126 41.6 114 40.6 100 40.6', t.seam, .7, 'opacity=".26"') +
        p('M64 156 L86 156 L85.4 164 C85.2 166 84 167 82 167 L67.6 167 C65.6 167 64.4 166 64.2 164 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".32"') +
        p('M136 156 L114 156 L114.6 164 C114.8 166 116 167 118 167 L132.4 167 C134.4 167 135.6 166 135.8 164 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".32"') +
        stitch('M66 158 L84 158', t, .75) + stitch('M134 158 L116 158', t, .75) +
        s('M64 156 L86 156', t.sh, 2.4, 'opacity=".14"') + s('M136 156 L114 156', t.sh, 2.4, 'opacity=".14"') +
        s('M108 100 L128 100', t.seam, .8, 'opacity=".4"') + s('M108 100 L128 100', t.sh, 2, 'opacity=".1"') +
        dot(92, 150, 2.4, t.deep, t.ln, .8) + dot(92, 172, 2.4, t.deep, t.ln, .8) +
        s('M62 44 C74 41.6 86 40.6 100 40.6', t.seam, .7, 'opacity=".26"') +
        s('M138 44 C126 41.6 114 40.6 100 40.6', t.seam, .7, 'opacity=".26"') +
        fold('M60 104 C57 140 56 176 57 204', t, .7) +
        fold('M140 104 C143 140 144 176 143 204', t, .7) +
        fold('M96 156 C94 176 94 194 95 206', t, .3) +
        fold('M112 120 C116 144 118 172 117 200', t, .35) +
        s('M56 204 C74 208 126 208 144 204', t.sh, 2.6, 'opacity=".12"');
    });
  };

  /* بومبر: ياقة وحاشية وأساور مضلّعة، سحاب في النص */
  K.bomber = function (c) {
    return wrap('0 22 200 198', c, 'fleece', function (t, k) {
      var rib = uid();
      var body = 'M64 48 C74 45.4 87 44 100 44 C113 44 126 45.4 136 48 L146 106 C147.4 142 146.4 168 145.6 182 C145.5 186 143 188 139 188 L61 188 C57 188 54.5 186 54.4 182 C53.6 168 52.6 142 54 106 Z';
      var sleeve = 'M64 48 C50 53 40 64 36 78 C32.4 92 31 112 31.4 132 C31.6 144 32.4 154 33 160 C33.4 164 35.2 166 39.2 165.6 L51 164.6 C55 164.2 57 161.6 57 157.6 L58.6 134 C60 112 61.4 90 62 68 Z';
      var sl = cloth(sleeve, t, k) +
        fold('M45 66 C40 88 37.4 112 37 136', t, .75) +
        fold('M53 82 C49 106 47.6 130 47.4 150', t, .4) +
        p('M31.6 152 C37 157 45 159.6 53 159 C55.6 158.8 57 156.6 57 153.2 L57.4 146 C48 148 38 146.6 32 143.6 Z', 'url(#' + rib + ')', 'opacity=".92"') +
        s('M32 144 C38 147.4 48 148.6 57.4 146.4', t.seam, .7, 'opacity=".4"') +
        stitch('M45 60 C41 80 39 100 38.6 120', t, .7);
      return ell(k.sh, 100, 189, 44, 4.8, 0, .5) +
        pair(sl) +
        cloth(body, t, k) +
        p('M82 46 C84 56 116 56 118 46 C122 48 123 54 121 58 C114 63 86 63 79 58 C77 54 78 48 82 46 Z', 'url(#' + rib + ')', 'opacity=".92"') +
        p('M82 46 C84 56 116 56 118 46 C114 51 86 51 82 46 Z', t.amb, 'opacity=".45"') +
        s('M82 46.4 C86 57 114 57 118 46.4', t.ln, .85, 'opacity=".4"') +
        s('M79 58 C86 63.4 114 63.4 121 58', t.ln, .8, 'opacity=".32"') +
        p('M98.6 60 L101.4 60 L101.4 182 L98.6 182 Z', t.deep, 'opacity=".45"') +
        s('M100 60 L100 182', t.ln, .7, 'opacity=".4"') +
        s('M100 60 L100 182', t.hi, 1.1, 'stroke-dasharray="1 1.6" opacity=".35"') +
        dot(100, 64, 2.2, t.lit, t.ln, .7) +
        s('M62 128 L80 118', t.seam, .8, 'opacity=".45"') + s('M62 128 L80 118', t.sh, 2.6, 'opacity=".14"') +
        s('M138 128 L120 118', t.seam, .8, 'opacity=".45"') + s('M138 128 L120 118', t.sh, 2.6, 'opacity=".14"') +
        p('M54.6 176 C76 180.6 124 180.6 145.4 176 L145.6 182 C145.5 186 143 188 139 188 L61 188 C57 188 54.5 186 54.4 182 Z', 'url(#' + rib + ')', 'opacity=".92"') +
        s('M54.6 176.4 C76 181 124 181 145.4 176.4', t.sh, 1.8, 'opacity=".16"') +
        fold('M62 108 C59 132 58 158 59 176', t, .7) +
        fold('M138 108 C141 132 142 158 141 176', t, .7) +
        fold('M72 118 C68 140 66 160 67 178', t, .4) +
        fold('M128 120 C132 142 134 162 133 178', t, .4);
    });
  };

  /* جاكيت جينز: ياقة مدبّبة، بلوكيت بزراير، جيوب بفلاب، وخياطة فاتحة */
  K.denim = function (c) {
    return wrap('0 20 200 204', c, 'denim', function (t, k) {
      var body = 'M62 46 C72 43 86 42 100 42 C114 42 128 43 138 46 L147 104 C148 138 147.4 168 146.6 186 C146.5 190 144 192 140 192 L60 192 C56 192 53.5 190 53.4 186 C52.6 168 52 138 53 104 Z';
      var sleeve = 'M62 46 C48 50 38 60 34 74 C30 88 28.4 112 29 132 C29.4 146 30.4 158 31.2 164 C31.6 168 33.4 170 37.4 169.6 L49 168.6 C53 168.2 55 165.6 55 161.6 L57 138 C58.6 114 60 92 60.6 70 Z';
      var sl = cloth(sleeve, t, k) +
        fold('M44 64 C39 88 36 112 35.6 136', t, .7) +
        stitch('M33 158 C39 162 47 164.4 55 163.8', t, .9) +
        s('M31.6 156 C37 160.4 45 163 53 162.6', t.sh, 2.2, 'opacity=".14"') +
        stitch('M44 56 C40 76 37.6 100 37 122', t, .8);
      return ell(k.sh, 100, 193, 44, 5, 0, .5) +
        pair(sl) +
        cloth(body, t, k) +
        p('M84 44 C86 54 114 54 116 44 C120 46 121 52 119 56 C112 60 88 60 81 56 C79 52 80 46 84 44 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".45"') +
        p('M83 55 C88 61 92 63 96 64 L86 64.6 C80 62 78 57 79 52 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".45" stroke-linejoin="round"') +
        p('M117 55 C112 61 108 63 104 64 L114 64.6 C120 62 122 57 121 52 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".45" stroke-linejoin="round"') +
        s('M79 52 C79.6 57 81.6 60.6 85 62.6', t.sh, 1.6, 'opacity=".16"') +
        s('M121 52 C120.4 57 118.4 60.6 115 62.6', t.sh, 1.6, 'opacity=".16"') +
        p('M94.4 60 L105.6 60 L105.6 190 L94.4 190 Z', t.lit, 'opacity=".22"') +
        stitch('M95.6 62 L95.6 188', t, 1) + stitch('M104.4 62 L104.4 188', t, 1) +
        dot(100, 72, 2.2, t.deep, t.ln, .8) + dot(100, 108, 2.2, t.deep, t.ln, .8) + dot(100, 144, 2.2, t.deep, t.ln, .8) +
        p('M68 78 L88 78 L87.6 96 C87.4 98 86 99 84 99 L71.6 99 C69.6 99 68.4 98 68.2 96 Z', t.lit, 'opacity=".9"') +
        p('M132 78 L112 78 L112.4 96 C112.6 98 114 99 116 99 L128.4 99 C130.4 99 131.6 98 131.8 96 Z', t.lit, 'opacity=".9"') +
        p('M68 78 L88 78 L87.6 88 L68.4 88 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".35"') +
        p('M132 78 L112 78 L112.4 88 L131.6 88 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".35"') +
        stitch('M69 80.6 L86.6 80.6', t, .9) + stitch('M131 80.6 L113.4 80.6', t, .9) +
        dot(78, 83, 1.8, t.deep, t.ln, .7) + dot(122, 83, 1.8, t.deep, t.ln, .7) +
        s('M62 46 C74 43 86 42 100 42', t.seam, .8, 'opacity=".3"') +
        s('M138 46 C126 43 114 42 100 42', t.seam, .8, 'opacity=".3"') +
        stitch('M64 56 C80 53.6 120 53.6 136 56', t, .9) +
        fold('M58 106 C55 138 54 166 55 190', t, .7) +
        fold('M142 106 C145 138 146 166 145 190', t, .7) +
        fold('M70 116 C66 142 64 166 65 190', t, .45) +
        fold('M130 118 C134 144 136 168 135 190', t, .45) +
        fold('M100 100 C104 130 104 160 102 188', t, .2) +
        s('M54 184 C74 188 126 188 146 184', t.sh, 2.6, 'opacity=".14"') +
        stitch('M56 186.4 C75 190.4 125 190.4 144 186.4', t, 1);
    });
  };

  /* معطف صوف: طويل، ياقة كبيرة، وجيبين جوه الجنب */
  K.coat = function (c) {
    return wrap('0 8 200 224', c, 'wool', function (t, k) {
      var lap = lum(c) > .58 ? t.sh : t.lit;
      var body = 'M64 42 C74 39.6 87 38.6 100 38.6 C113 38.6 126 39.6 136 42 L147 104 C149 146 148.4 190 147.6 218 C147.5 222 145 224 141 224 L59 224 C55 224 52.5 222 52.4 218 C51.6 190 51 146 53 104 Z';
      var sleeve = 'M64 42 C50 47 40 58 35.6 72 C32 86 30.4 110 31 132 C31.4 148 32.6 164 33.4 172 C33.8 176 35.6 178 39.6 177.6 L51 176.6 C55 176.2 57 173.6 57 169.6 L59 140 C60.6 114 61.6 90 62 66 Z';
      var sl = cloth(sleeve, t, k) +
        fold('M46 62 C41 88 38 116 37.6 142', t, .75) +
        fold('M54 80 C50 108 48.6 136 48.4 160', t, .42) +
        p('M32.8 166 C38 170.6 46 173 54 172.4 C56.6 172.2 58 170 58 166.6 L58.4 160 C49 162 39 160.6 33 157.6 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".35"') +
        stitch('M33.4 162.6 C39.6 165.6 47.6 167 57.6 165.6', t, .8) +
        dot(38, 166, 1.5, t.lit, t.ln) + dot(43, 167.4, 1.5, t.lit, t.ln);
      return ell(k.sh, 100, 225, 46, 5, 0, .5) +
        pair(sl) +
        cloth(body, t, k) +
        /* ياقة الترنش العريضة: ورقتين كبار بيتلّوا على الجنبين */
        p('M100 40 C94 34 86 35 81 42 L74 58 L86 64 L92 50 Z', lap, 'stroke="' + t.ln + '" stroke-width=".95" stroke-opacity=".45" stroke-linejoin="round"') +
        p('M100 40 C106 34 114 35 119 42 L126 58 L114 64 L108 50 Z', lap, 'stroke="' + t.ln + '" stroke-width=".95" stroke-opacity=".4" stroke-linejoin="round"') +
        p('M96 44 L92 50 L86 64 L74 58 L81 42 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".85" stroke-opacity=".35" stroke-linejoin="round"') +
        s('M74 58 L86 64', t.sh, 3.4, 'opacity=".18"') +
        p('M84 40 C90 34 110 34 116 40 L112 50 C106 44 94 44 88 50 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".85" stroke-opacity=".4"') +
        /* لفة الريب */
        p('M88 56 L72 92 L64 112 L86 116 L90 74 Z', lap, 'stroke="' + t.ln + '" stroke-width=".95" stroke-opacity=".45" stroke-linejoin="round"') +
        p('M112 56 L128 92 L136 112 L114 116 L110 74 Z', lap, 'stroke="' + t.ln + '" stroke-width=".95" stroke-opacity=".4" stroke-linejoin="round"') +
        s('M72 92 L64 112', t.sh, 3.6, 'opacity=".18"') +
        s('M88 56 L90 74', t.sh, 3, 'opacity=".14"') +
        /* الحزام */
        p('M54 122 L146 122 L146 138 L54 138 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".9" stroke-opacity=".4"') +
        p('M54 122 L146 122 L146 126 L54 126 Z', t.hi, 'opacity=".25"') +
        s('M54 137 C74 140 126 140 146 137', t.sh, 3.2, 'opacity=".18"') +
        p('M93 118 L107 118 L107 142 L93 142 Z', t.mid, 'stroke="' + t.ln + '" stroke-width="1" stroke-opacity=".55"') +
        s('M96 122 L104 122 L104 138 L96 138 Z', t.amb, 'opacity=".35"') +
        /* زراير مزدوجة */
        dot(92, 100, 2.4, t.deep, t.ln, .8) + dot(108, 100, 2.4, t.deep, t.ln, .8) +
        dot(92, 152, 2.4, t.deep, t.ln, .8) + dot(108, 152, 2.4, t.deep, t.ln, .8) +
        dot(92, 178, 2.4, t.deep, t.ln, .8) + dot(108, 178, 2.4, t.deep, t.ln, .8) +
        s('M62 150 L84 146', t.seam, .8, 'opacity=".4"') + s('M62 150 L84 146', t.sh, 3, 'opacity=".13"') +
        s('M138 150 L116 146', t.seam, .8, 'opacity=".4"') + s('M138 150 L116 146', t.sh, 3, 'opacity=".13"') +
        dot(88, 132, 2.6, t.deep, t.ln, .8) + dot(88, 156, 2.6, t.deep, t.ln, .8) +
        s('M62 42 C74 39.6 86 38.8 100 38.8', t.seam, .7, 'opacity=".26"') +
        s('M138 42 C126 39.6 114 38.8 100 38.8', t.seam, .7, 'opacity=".26"') +
        fold('M60 104 C57 144 56 186 57 218', t, .8) +
        fold('M140 104 C143 144 144 186 143 218', t, .8) +
        fold('M88 140 C86 168 85 194 86 220', t, .4) +
        fold('M112 126 C116 160 117 194 116 220', t, .4) +
        fold('M100 180 C102 196 102 210 101 222', t, .3) +
        s('M56 218 C74 222 126 222 144 218', t.sh, 2.6, 'opacity=".12"');
    });
  };

  /* تراك جاكيت: ياقة واقفة، سحاب، وخطين على الكم */
  K.track = function (c, accent) {
    accent = accent || '#FFFFFF';
    return wrap('0 22 200 198', c, 'fleece', function (t, k) {
      var a = T(accent), rib = uid();
      var body = 'M64 48 C74 45.4 87 44 100 44 C113 44 126 45.4 136 48 L145 106 C146.4 140 145.6 164 144.6 178 C144.5 182 142 184 138 184 L62 184 C58 184 55.5 182 55.4 178 C54.4 164 53.6 140 55 106 Z';
      var sleeve = 'M64 48 C50 53 40 64 36 78 C32.4 92 31 112 31.4 132 C31.6 142 32.4 150 33 156 C33.4 160 35.2 162 39.2 161.6 L51 160.6 C55 160.2 57 157.6 57 153.6 L58.6 132 C60 112 61.4 90 62 68 Z';
      var sl = cloth(sleeve, t, k) +
        s('M40 62 C34 86 32 112 32.6 140', a.c, 3.4, 'opacity=".95"') +
        s('M46 58 C40 84 38 110 38.6 138', a.c, 1.6, 'opacity=".9"') +
        fold('M52 76 C48 100 46.6 126 46.4 148', t, .45) +
        p('M31.8 148 C37 153 45 155.6 53 155 C55.6 154.8 57 152.6 57 149.2 L57.4 142 C48 144 38 142.6 32 139.6 Z', 'url(#' + rib + ')', 'opacity=".9"') +
        s('M32 140 C38 143.4 48 144.6 57.4 142.4', t.seam, .7, 'opacity=".38"');
      return ell(k.sh, 100, 185, 44, 4.8, 0, .5) +
        pair(sl) +
        cloth(body, t, k) +
        p('M84 46 C86 56 114 56 116 46 C118 44 119 48 119 52 C112 58 88 58 81 52 C81 48 82 44 84 46 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".8" stroke-opacity=".4"') +
        p('M84 52 C90 58 110 58 116 52 C114 62 86 62 84 52 Z', t.amb, 'opacity=".35"') +
        p('M98.8 58 L101.2 58 L101.2 178 L98.8 178 Z', t.deep, 'opacity=".4"') +
        s('M100 58 L100 178', t.hi, 1.1, 'stroke-dasharray="1 1.6" opacity=".4"') +
        dot(100, 62, 2, t.lit, t.ln, .7) +
        s('M62 62 C58 90 57 120 57 150', a.c, 3, 'opacity=".9"') +
        s('M138 62 C142 90 143 120 143 150', a.c, 3, 'opacity=".9"') +
        s('M62 62 C58 90 57 120 57 150', t.sh, 4, 'opacity=".10"') +
        p('M55.6 170 C76 174.6 124 174.6 144.4 170 L144.6 178 C144.5 182 142 184 138 184 L62 184 C58 184 55.5 182 55.4 178 Z', 'url(#' + rib + ')', 'opacity=".9"') +
        s('M55.6 170.4 C76 175 124 175 144.4 170.4', t.sh, 1.8, 'opacity=".15"') +
        fold('M64 108 C61 132 60 156 61 172', t, .65) +
        fold('M136 108 C139 132 140 156 139 172', t, .65) +
        fold('M74 118 C70 140 68 158 69 174', t, .35) +
        fold('M126 120 C130 142 132 160 131 174', t, .35);
    });
  };

  /* ================= بنطلونات ================= */
  var PANTS = { straight: [75, 91], slim: [79, 93], wide: [71, 90], sweat: [75, 91] };
  function pantsBody(v) {
    var q = PANTS[v] || PANTS.straight, o = q[0], i = q[1], o2 = 200 - o, i2 = 200 - i;
    return 'M66 42 C63 60 62 84 62 110 C61 142 ' + (o + 1) + ' 182 ' + o + ' 224 L' + i + ' 224 C' + i + ' 182 ' + (i + 2) + ' 148 ' + (i + 3) + ' 130 C' + (i + 4) + ' 120 96 112 100 106 L100 42 Z' +
      '|M134 42 C137 60 138 84 138 110 C139 142 ' + (o2 - 1) + ' 182 ' + o2 + ' 224 L' + i2 + ' 224 C' + i2 + ' 182 ' + (i2 - 2) + ' 148 ' + (i2 - 3) + ' 130 C' + (i2 - 4) + ' 120 104 112 100 106 L100 42 Z';
  }
  function pantsDetail(t, k, v, jeans) {
    var q = PANTS[v] || PANTS.straight, o = q[0], i = q[1];
    var st = jeans ? 1 : .75;
    return /* fly + كمرة */
      p('M66 30 L134 30 L134 44 L66 44 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".75" stroke-opacity=".4"') +
      s('M66 36.8 L134 36.8', jeans ? t.seam : t.sh, .7, 'opacity=".35"') +
      (jeans ? stitch('M67 33.4 L133 33.4', t, 1) : stitch('M67 33.4 L133 33.4', t, .8)) +
      s('M100 44 C100 62 100 80 100 100', t.sh, 1.8, 'opacity=".16"') +
      (jeans ? stitch('M100.6 45 C100.6 62 100.6 80 100.6 96', t, 1) : s('M101 45 C101 62 101 80 101 96', t.seam, .7, 'opacity=".4"')) +
      dot(100, 36, 1.7, t.deep, t.ln, .7) +
      /* عُرى الحزام */
      [76, 88, 112, 124].map(function (x) { return p('M' + (x - 2) + ' 29.4 L' + (x + 2) + ' 29.4 L' + (x + 2) + ' 44 L' + (x - 2) + ' 44 Z', t.mid, 'stroke="' + t.ln + '" stroke-width=".6" stroke-opacity=".3"'); }).join('') +
      /* جيوب أمامية */
      s('M67 44 C76 44 84 52 88 66', jeans ? t.seam : t.sh, .85, 'opacity=".45"') +
      s('M133 44 C124 44 116 52 112 66', jeans ? t.seam : t.sh, .85, 'opacity=".45"') +
      (jeans ? stitch('M68 46 C76 46 83 53 86 66', t, .9) + stitch('M132 46 C124 46 117 53 114 66', t, .9) : '') +
      /* الكرومة والثنيات */
      fold('M100 112 C98 130 97 148 97 166', t, .5) +
      fold('M80 108 C77 138 75 176 74 216', t, .6) +
      fold('M120 108 C123 138 125 176 126 216', t, .6) +
      fold('M86 112 C83 144 81 180 80 218', t, .4) +
      fold('M114 114 C117 146 119 182 120 218', t, .4) +
      /* كرمة الكي */
      crease('M83 130 C81 164 80 194 80 220', t, .5) +
      crease('M117 130 C119 164 120 194 120 220', t, .5) +
      /* رجل البنطلون عند الكاحل */
      fold('M' + (o + 4) + ' 198 C' + (o + 8) + ' 206 ' + (i - 4) + ' 210 ' + (i - 2) + ' 208', t, .5) +
      fold('M' + (200 - o - 4) + ' 198 C' + (200 - o - 8) + ' 206 ' + (200 - i + 4) + ' 210 ' + (200 - i + 2) + ' 208', t, .5) +
      /* الحاشية */
      (v === 'sweat'
        ? p('M' + o + ' 214 L' + i + ' 214 L' + i + ' 224 L' + o + ' 224 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".35"') +
          p('M' + (200 - o) + ' 214 L' + (200 - i) + ' 214 L' + (200 - i) + ' 224 L' + (200 - o) + ' 224 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".35"')
        : s('M' + o + ' 218 L' + i + ' 218', t.sh, 2.4, 'opacity=".14"') + s('M' + (200 - o) + ' 218 L' + (200 - i) + ' 218', t.sh, 2.4, 'opacity=".14"') +
          stitch('M' + (o + 2) + ' 219.4 L' + (i - 1) + ' 219.4', t, st) + stitch('M' + (200 - o - 2) + ' 219.4 L' + (200 - i + 1) + ' 219.4', t, st));
  }

  K.trousers = function (c, v) {
    v = v || 'straight';
    return wrap('0 24 200 208', c, v === 'sweat' ? 'fleece' : 'twill', function (t, k) {
      var parts = pantsBody(v).split('|');
      return ell(k.sh, 100, 226, 46, 4.6, 0, .5) +
        cloth(parts[0], t, k) + cloth(parts[1], t, k) +
        fold('M100 46 C100 74 100 92 100 108', t, .6) +
        pantsDetail(t, k, v, false) +
        (v === 'sweat' ? p('M96 42 L104 42 L104 56 L96 56 Z', t.lit, 'opacity=".5"') + s('M96 56 L90 70', t.seam, .9, 'opacity=".5"') + s('M104 56 L110 70', t.seam, .9, 'opacity=".5"') : '');
    });
  };

  K.jeans = function (c) {
    return wrap('0 24 200 208', c, 'denim', function (t, k) {
      var parts = pantsBody('straight').split('|');
      return ell(k.sh, 100, 226, 46, 4.6, 0, .5) +
        cloth(parts[0], t, k) + cloth(parts[1], t, k) +
        fold('M100 46 C100 74 100 92 100 108', t, .6) +
        pantsDetail(t, k, 'straight', true) +
        /* جيب صغير + نحاس */
        p('M104 44 L118 44 L118 52 L104 52 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".6" stroke-opacity=".3"') +
        stitch('M105 45.4 L117 45.4', t, .9) +
        dot(107, 48, 1.1, '#B08D57', 'none') + dot(100, 46, 1.2, '#B08D57', 'none') +
        dot(86, 62, 1.1, '#B08D57', 'none') + dot(114, 62, 1.1, '#B08D57', 'none') +
        /* whiskers: فتحات النور عند الكرومة */
        s('M92 100 C98 96 106 96 112 100', t.hi, 3, 'opacity=".30"') +
        s('M90 106 C97 101 106 101 113 106', t.hi, 2.4, 'opacity=".22"') +
        s('M94 112 C99 108 104 108 110 112', t.hi, 2, 'opacity=".16"');
    });
  };

  /* ================= جزم ================= */
  /* بروفايل جانبي واحد لكل الجزم، مبني على مقاسات الجزمة الحقيقية:
     الطول ١٦٥، النعل تحت عند ١٠٤، أعلى نقطة في الوش عند ٦٦، وفتحة الكاحل
     محفورة في السطح بين ١١٠ و١٥٥ — الفتحة دي هي اللي بتخلي الرسمة جزمة. */
  var SHOE = '8 10 184 108';

  function soleOut(kind, t, k, mid) {
    var d, bot = 104, heel = 0;
    if (kind === 'chunky') { d = 'M12 90 C12 102 18 108 28 108 L170 108 C180 108 186 102 186 92 L186 84 C186 80 180 78 170 78 L22 78 C15 78 12 82 12 86 Z'; }
    else if (kind === 'heel') { d = 'M16 92 C16 100 21 104 29 104 L172 104 C178 104 181 101 181 96 L181 88 C181 85 176 84 168 84 L24 84 C19 84 16 87 16 89 Z'; }
    else { d = 'M16 92 C16 100 21 104 29 104 L172 104 C178 104 181 101 181 96 L181 89 C181 86 176 85 168 85 L24 85 C19 85 16 87 16 89 Z'; }
    return p(d, mid) +
      p(d, 'url(#' + k.sd + ')', 'opacity=".55"') +
      s(d, t.ln, .95, 'opacity=".42"') +
      s('M18 96 C70 93 140 93 180 96', t.hi, 1.2, 'opacity=".22"') +
      s('M20 102.4 C70 105 140 105 178 101', t.deep, 1.3, 'opacity=".28"');
  }

  /* فتحة الكاحل: شكل مقصوص في السطح العلوي، غامق من جوّه */
  function collar(t, d1, d2) {
    return p(d1, t.amb, 'opacity=".62"') +
      s(d2, t.lit, 1.7, 'opacity=".55"') +
      s(d1, t.ln, .7, 'opacity=".35"');
  }
  function laceRow(t, pts) {
    return pts.map(function (q) { return dot(q[0], q[1], 1.1, t.deep, t.ln, .45); }).join('') +
      pts.map(function (q, i) {
        if (i === pts.length - 1) return '';
        var b = pts[i + 1];
        return s('M' + q[0] + ' ' + (q[1] - 5) + ' L' + b[0] + ' ' + (b[1] - 5), t.lit, 1.5, 'opacity=".9"');
      }).join('');
  }

  /* سنيكرز كانفاس: وش منخفض، لسان طالع، نعل أبيض سميك */
  K.sneaker = function (c) {
    return wrap(SHOE, c, 'leather', function (t, k) {
      var up = 'M18 90 C18 82 24 75 34 71 C50 65 68 64 84 62 C96 60 102 56 106 50 C110 44 116 41 122 42 C132 43 140 46 150 48 C164 51 174 60 176 70 C177 78 177 86 176 90 L26 90 Z';
      return ell(k.sh, 100, 110, 84, 4, 0, .40) +
        soleOut('chunky', t, k, '#F2F1EF') +
        s('M13 92 C70 96 140 96 185 92', t.deep, 1.2, 'opacity=".30"') +
        s('M14 100 C70 104 140 104 184 99', t.deep, 1.1, 'opacity=".22"') +
        cloth(up, t, k) +
        /* لوحة الرباط */
        p('M86 62 C92 54 100 48 106 44 L114 56 C106 59 96 64 91 70 Z', t.sh, 'opacity=".42"') +
        /* بامبر التو */
        p('M18 90 C18 82 24 75 34 71 C42 68 50 66 58 65 L60 78 C48 81 40 86 36 90 Z', t.sh, 'opacity=".30"') +
        s('M58 65 C54 74 48 83 42 90', t.seam, .8, 'opacity=".35"') +
        /* كاب التو */
        p('M18 90 C18 82 24 75 34 71 C44 67 56 65 68 64 L72 78 C58 81 46 86 40 90 Z', t.lit, 'opacity=".8"') +
        s('M68 64 C64 74 56 84 46 90', t.seam, .85, 'opacity=".45"') +
        stitch('M65 67 C60 76 52 84 44 89', t, .9) +
        /* فتحة الكاحل */
        collar(t, 'M104 52 C112 46 128 43 142 46 C148 47 150 51 146 53 C132 58 116 57 104 52 Z', 'M106 51 C114 45 129 42 141 45') +
        s('M104 52 C112 46 128 43 142 46', t.ln, 1, 'opacity=".45"') +
        /* اللسان */
        p('M92 60 C96 54 102 49 108 46 L112 56 C106 58 100 62 96 66 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".3"') +
        laceRow(t, [[93, 63], [98, 57], [103, 51], [108, 46]]) +
        /* كعب مبطن */
        p('M146 48 C154 52 164 58 170 66 C174 72 176 80 176 90 L150 90 C148 76 147 60 146 48 Z', t.sh, 'opacity=".38"') +
        stitch('M20 86 C70 83 140 83 178 86', t, .9) +
        s('M40 70 C56 65 72 63 86 61', t.hi, 2.4, 'opacity=".24"');
    });
  };

  /* راننج: نعل أعرض وأعلى، بانلات، وخط جانبي */
  K.runner = function (c, accent) {
    accent = accent || '#FFFFFF';
    return wrap(SHOE, c, 'leather', function (t, k) {
      var a = T(accent);
      var up = 'M16 90 C16 80 22 72 34 68 C52 62 70 61 86 59 C98 57 104 53 108 47 C112 41 118 38 124 40 C134 42 142 45 152 47 C166 50 176 58 178 69 C180 78 180 86 178 90 L26 90 Z';
      return ell(k.sh, 100, 112, 86, 4, 0, .40) +
        soleOut('chunky', t, k, '#EFEEEC') +
        cloth(up, t, k) +
        p('M16 90 C16 80 22 72 34 68 C44 64 56 62 68 61 L72 76 C56 79 44 85 38 90 Z', t.lit, 'opacity=".75"') +
        s('M68 61 C64 72 54 82 44 89', t.seam, .85, 'opacity=".4"') +
        s('M26 66 C56 72 100 76 172 78', a.c, 4.2, 'opacity=".92"') +
        s('M26 66 C56 72 100 76 172 78', t.sh, 6.4, 'opacity=".10"') +
        collar(t, 'M106 49 C114 43 130 40 144 43 C150 44 152 48 148 50 C134 55 118 54 106 49 Z', 'M108 48 C116 42 131 39 143 42') +
        p('M94 57 C98 51 104 46 110 43 L114 53 C108 55 102 59 98 63 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".3"') +
        laceRow(t, [[94, 61], [99, 55], [104, 49]]) +
        p('M148 45 C156 49 166 56 172 64 C176 71 178 80 178 90 L152 90 C150 75 149 58 148 45 Z', t.sh, 'opacity=".36"') +
        stitch('M18 85 C70 82 140 82 180 85', t, .9) +
        s('M40 67 C56 62 72 60 86 58', t.hi, 2.4, 'opacity=".24"');
    });
  };

  /* لوفر جلد: وش قصير، فتحة ضيقة، شريط بيني، ونعل رفيع بكعب */
  K.loafer = function (c) {
    return wrap(SHOE, c, 'leather', function (t, k) {
      var up = 'M30 90 C30 84 34 79 43 76 C60 72 80 71 96 68 C104 66 108 62 112 56 C116 48 122 44 132 44 C144 44 155 49 162 57 C169 64 173 73 174 80 C175 85 175 88 174 90 L38 90 Z';
      return ell(k.sh, 100, 108, 82, 3.6, 0, .40) +
        soleOut('heel', t, k, t.deep) +
        p('M140 92 C148 92 180 92 180 92 L181 96 C181 101 178 104 172 104 L148 104 C143 104 140 101 140 98 Z', t.deep, 'opacity=".9"') +
        s('M140 96 L181 96', t.hi, 1.1, 'opacity=".18"') +
        cloth(up, t, k) +
        /* الحرف: شريط فاتح على حرف النعل */
        s('M32 90 C70 86 140 86 176 90', t.hi, 2.4, 'opacity=".40"') +
        stitch('M34 88.4 C72 84.6 140 84.6 175 88.4', t, .8) +
        /* الفتحة الضيقة */
        collar(t, 'M104 62 C114 56 128 51 140 50 C148 50 152 54 148 57 C136 62 120 64 104 62 Z', 'M106 61 C116 55 129 51 139 50') +
        s('M104 62 C114 56 128 51 140 50', t.ln, .9, 'opacity=".40"') +
        /* الشريط البيني */
        p('M108 64 C118 60 132 58 144 61 C140 66 128 68 116 67 C111 66 108 65 108 64 Z', t.lit, 'stroke="' + t.ln + '" stroke-width=".7" stroke-opacity=".3"') +
        s('M112 63 C122 60 134 60 144 63', t.seam, .8, 'opacity=".4"') +
        /* كعب */
        p('M30 90 C30 84 34 79 43 76 L52 73 L54 90 Z', t.sh, 'opacity=".32"') +
        s('M52 73 C60 78 62 85 60 90', t.seam, .8, 'opacity=".35"') +
        /* كرمة الوش */
        crease('M62 82 C78 76 96 71 112 68', t, .5) +
        s('M42 80 C64 75 88 72 108 70', t.hi, 3, 'opacity=".18"');
    });
  };

  /* ديربي: كاب تو، فتحة رباط مفتوحة، كعب منفصل */
  K.derby = function (c) {
    return wrap(SHOE, c, 'leather', function (t, k) {
      var up = 'M18 90 C18 84 22 78 32 75 C50 71 70 69 88 66 C98 64 104 60 108 54 C112 46 120 42 130 42 C142 42 154 47 162 55 C169 62 173 71 174 80 C175 85 175 88 174 90 L26 90 Z';
      return ell(k.sh, 100, 108, 82, 3.6, 0, .40) +
        soleOut('heel', t, k, t.deep) +
        p('M140 92 C148 92 180 92 180 92 L181 96 C181 101 178 104 172 104 L148 104 C143 104 140 101 140 98 Z', t.deep, 'opacity=".9"') +
        s('M140 96 L181 96', t.hi, 1.1, 'opacity=".18"') +
        cloth(up, t, k) +
        /* كاب تو */
        p('M18 90 C18 82 24 76 34 72 C44 68 56 66 68 64 L72 78 C58 81 46 86 40 90 Z', t.lit, 'opacity=".7"') +
        s('M68 64 C64 75 55 84 45 90', t.seam, .85, 'opacity=".42"') +
        stitch('M65 67 C60 76 52 84 44 89', t, .9) +
        /* فتحة الرباط المفتوحة (زي الديربي) */
        p('M92 64 C102 58 114 53 126 51 C132 50 135 54 131 57 C119 60 106 63 95 68 Z', t.sh, 'opacity=".5"') +
        laceRow(t, [[98, 63], [104, 58], [110, 54], [116, 51]]) +
        p('M134 43 C144 45 156 51 164 58 C170 64 173 74 174 90 L148 90 C144 72 138 56 134 43 Z', t.sh, 'opacity=".32"') +
        s('M34 78 C58 71 84 67 108 65', t.hi, 2.6, 'opacity=".16"') +
        stitch('M22 87 C70 84 140 84 176 87', t, .85);
    });
  };

  /* بوت شيلسي: رقبة عالية، جلد مطّاط، ونعل متين */
  K.boot = function (c) {
    return wrap('8 4 184 116', c, 'leather', function (t, k) {
      var up = 'M18 90 C18 82 24 76 34 72 C52 66 70 64 84 60 C94 57 100 52 104 44 C106 38 108 30 108 22 C108 18 116 18 116 22 C116 32 118 40 124 44 C136 50 152 56 162 64 C170 70 174 80 174 90 L26 90 Z';
      return ell(k.sh, 100, 108, 82, 4, 0, .42) +
        soleOut('heel', t, k, t.deep) +
        p('M140 92 C148 92 180 92 180 92 L181 96 C181 101 178 104 172 104 L148 104 C143 104 140 101 140 98 Z', t.deep, 'opacity=".9"') +
        s('M140 96 L181 96', t.hi, 1.1, 'opacity=".18"') +
        cloth(up, t, k) +
        /* رقبة البوت + الجلد المطّاط */
        collar(t, 'M108 22 C114 22 116 26 116 32 C118 38 122 42 128 45 C132 47 132 51 126 51 C116 49 108 42 106 32 C105 27 105 22 108 22 Z', 'M109 23 C114 24 115 29 115 34') +
        p('M104 44 C110 52 118 58 128 60 L120 70 C110 64 104 54 102 46 Z', t.amb, 'opacity=".45"') +
        s('M102 46 C104 56 110 64 120 70', t.seam, .8, 'opacity=".45"') +
        s('M116 30 C120 40 126 48 134 52', t.seam, .8, 'opacity=".38"') +
        s('M110 30 L113 35', t.hi, 1.2, 'opacity=".22"') + s('M112 40 L115 45', t.hi, 1.2, 'opacity=".22"') +
        /* كعب */
        p('M18 90 C18 82 24 76 34 72 L44 69 L46 90 Z', t.sh, 'opacity=".32"') +
        s('M44 69 C52 75 54 84 52 90', t.seam, .8, 'opacity=".35"') +
        stitch('M46 70 C54 76 56 84 54 90', t, .85) +
        s('M36 78 C58 70 80 66 100 62', t.hi, 3, 'opacity=".16"') +
        stitch('M22 87 C70 84 140 84 176 87', t, .85);
    });
  };
  return { draw: draw, shade: shade, K: K };
  function draw(p) { var f = K[p.k]; if (!f) return ''; return f(p.c, p.a); }
})();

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
