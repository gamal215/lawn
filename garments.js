/* رسومات الهدوم لكل ستايل — SVG جوّه الصفحة، مفيش صور ولا ملفات. */
var GARMENTS = (function () {

  function rgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  function toHex(r, g, b) {
    function p(n) { n = Math.max(0, Math.min(255, Math.round(n))); return (n < 16 ? '0' : '') + n.toString(16); }
    return '#' + p(r) + p(g) + p(b);
  }
  function shade(hex, amt) {
    var c = rgb(hex), k;
    if (amt < 0) { k = 1 + amt / 100; return toHex(c.r * k, c.g * k, c.b * k); }
    k = amt / 100;
    return toHex(c.r + (255 - c.r) * k, c.g + (255 - c.g) * k, c.b + (255 - c.b) * k);
  }
  function lum(hex) { var c = rgb(hex); return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255; }
  function edge(c) { return lum(c) > 0.42 ? shade(c, -55) : shade(c, -6); }
  function det(c) { return lum(c) > 0.42 ? shade(c, -34) : shade(c, 38); }
  function hi(c) { return lum(c) > 0.42 ? shade(c, 45) : shade(c, 22); }
  function sole(c) { return lum(c) < 0.3 ? shade(c, 16) : shade(c, -58); }
  function openTone(c) { return lum(c) < 0.3 ? shade(c, 34) : shade(c, -46); }

  function svg(inner, box) {
    return '<svg viewBox="' + (box || '0 0 120 140') + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }
  function shape(d, fill, stroke, w) {
    return '<path d="' + d + '" fill="' + fill + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (w || 0) + '" stroke-linejoin="round" stroke-linecap="round"/>';
  }
  function line(d, stroke, w, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
  }
  function dot(x, y, r, fill, stroke) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="1"' : '') + '/>';
  }

  /* ---------- قطع علوية ---------- */

  var K = {};

  K.tee = function (c) {
    var e = edge(c), d = det(c);
    return svg(
      shape('M44 30 C50 43 70 43 76 30 C82 30 88 32 92 35 L110 52 C112 54 112 57 110 59 L96 71 C94 73 91 72 90 70 L86 62 L86 117 C86 120 84 122 81 122 L39 122 C36 122 34 120 34 117 L34 62 L30 70 C29 72 26 73 24 71 L10 59 C8 57 8 54 10 52 L28 35 C32 32 38 30 44 30 Z', c, e, 1.8) +
      shape('M44 30 C50 43 70 43 76 30', 'none', d, 5) +
      line('M44 30 C39 37 36 49 34 60', d, 1.4) +
      line('M76 30 C81 37 84 49 86 60', d, 1.4) +
      line('M36 114 L84 114', d, 1.4)
    );
  };

  K.shirt = function (c) {
    var e = edge(c), d = det(c), b = hi(c);
    return svg(
      shape('M47 26 C51 37 69 37 73 26 L90 31 L112 74 C114 78 113 82 110 85 L100 91 C97 93 94 92 93 89 L85 74 L85 127 C85 130 83 132 80 132 L40 132 C37 132 35 130 35 127 L35 74 L27 89 C26 92 23 93 20 91 L10 85 C7 82 6 78 8 74 L30 31 Z', c, e, 1.8) +
      shape('M45 25 Q60 21 75 25 L75 29 Q60 25 45 29 Z', d, e, 1.2) +
      shape('M46 26 L43 34 L57 37 L60 30 Z', shade(c, -12), e, 1.2) +
      shape('M74 26 L77 34 L63 37 L60 30 Z', shade(c, -12), e, 1.2) +
      line('M57 37 L57 132', d, 2.6) +
      line('M63 37 L63 132', d, 2.6) +
      dot(60, 50, 1.9, b, d) + dot(60, 68, 1.9, b, d) + dot(60, 86, 1.9, b, d) + dot(60, 104, 1.9, b, d) + dot(60, 122, 1.9, b, d) +
      line('M47 26 C43 35 38 52 35 68', d, 1.4) +
      line('M73 26 C77 35 82 52 85 68', d, 1.4) +
      line('M9 79 L21 90', d, 3.6) +
      line('M111 79 L99 90', d, 3.6) +
      shape('M66 47 L80 47 L80 59 L73 63 L66 59 Z', 'none', d, 1.3)
    );
  };

  K.polo = function (c) {
    var e = edge(c), d = det(c), b = hi(c);
    return svg(
      shape('M46 29 C51 40 69 40 74 29 C81 29 87 31 91 34 L110 54 C112 56 112 59 110 61 L97 73 C95 75 92 74 91 72 L86 63 L86 119 C86 122 84 124 81 124 L39 124 C36 124 34 122 34 119 L34 63 L29 72 C28 74 25 75 23 73 L10 61 C8 59 8 56 10 54 L29 34 C33 31 39 29 46 29 Z', c, e, 1.8) +
      shape('M46 29 L42 38 L58 41 L60 32 Z', shade(c, -14), e, 1.2) +
      shape('M74 29 L78 38 L62 41 L60 32 Z', shade(c, -14), e, 1.2) +
      line('M57 41 L57 62', d, 2.4) + line('M63 41 L63 62', d, 2.4) +
      dot(60, 47, 1.8, b, d) + dot(60, 55, 1.8, b, d) +
      line('M46 29 C41 36 38 47 36 58', d, 1.3) +
      line('M74 29 C79 36 82 47 84 58', d, 1.3) +
      line('M12 60 L25 71', d, 3.4) + line('M108 60 L95 71', d, 3.4) +
      line('M36 118 L84 118', d, 1.3)
    );
  };

  K.knit = function (c) {
    var e = edge(c), d = det(c);
    return svg(
      shape('M44 28 C50 39 70 39 76 28 L92 32 L111 76 L98 89 L85 72 L85 119 L35 119 L35 72 L22 89 L9 76 L28 32 Z', c, e, 1.8) +
      shape('M44 28 C50 39 70 39 76 28 L76 35 C70 45 50 45 44 35 Z', shade(c, -10), e, 1.4) +
      shape('M35 119 L85 119 L85 131 L35 131 Z', shade(c, -12), e, 1.4) +
      line('M41 121 L41 130', d, 1.1) + line('M47 121 L47 130', d, 1.1) + line('M53 121 L53 130', d, 1.1) + line('M59 121 L59 130', d, 1.1) + line('M65 121 L65 130', d, 1.1) + line('M71 121 L71 130', d, 1.1) + line('M77 121 L77 130', d, 1.1) +
      shape('M9 76 L22 89 L25 84 L12 71 Z', shade(c, -12), e, 1.2) +
      shape('M111 76 L98 89 L95 84 L108 71 Z', shade(c, -12), e, 1.2) +
      line('M44 28 C39 40 36 56 35 70', d, 1.3) +
      line('M76 28 C81 40 84 56 85 70', d, 1.3)
    );
  };

  K.blazer = function (c, under) {
    var e = edge(c), d = det(c), b = hi(c), u = under || shade(c, 60);
    return svg(
      shape('M45 24 C50 33 70 33 75 24 L89 28 L110 78 C111 82 109 85 105 86 L96 89 C92 90 89 88 88 85 L84 68 L84 134 L36 134 L36 68 L32 85 C31 88 28 90 24 89 L15 86 C11 85 9 82 10 78 L31 28 Z', c, e, 1.8) +
      shape('M45 24 C50 33 70 33 75 24 L60 96 Z', u, edge(u), 1.2) +
      shape('M45 24 L33 32 L44 60 L60 96 L60 88 L48 56 L42 38 Z', shade(c, -16), e, 1.3) +
      shape('M75 24 L87 32 L76 60 L60 96 L60 88 L72 56 L78 38 Z', shade(c, -16), e, 1.3) +
      dot(60, 100, 2.2, b, d) +
      line('M60 96 L60 134', d, 1.4) +
      shape('M38 106 L56 106 L56 111 L38 111 Z', 'none', d, 1.3) +
      shape('M64 106 L82 106 L82 111 L64 111 Z', 'none', d, 1.3) +
      line('M45 24 C41 33 38 48 36 62', d, 1.4) +
      line('M75 24 C79 33 82 48 84 62', d, 1.4) +
      line('M10 82 L20 89', d, 3.2) + line('M110 82 L100 89', d, 3.2)
    );
  };

  K.bomber = function (c) {
    var e = edge(c), d = det(c), b = hi(c);
    return svg(
      shape('M45 30 C50 40 70 40 75 30 L91 34 L110 76 L97 88 L84 70 L84 110 L36 110 L36 70 L23 88 L10 76 L29 34 Z', c, e, 1.8) +
      shape('M45 30 C50 40 70 40 75 30 L75 38 C70 48 50 48 45 38 Z', shade(c, -14), e, 1.4) +
      shape('M36 110 L84 110 L84 123 L36 123 Z', shade(c, -14), e, 1.4) +
      line('M42 112 L42 122', d, 1.1) + line('M50 112 L50 122', d, 1.1) + line('M58 112 L58 122', d, 1.1) + line('M66 112 L66 122', d, 1.1) + line('M74 112 L74 122', d, 1.1) +
      line('M60 38 L60 123', d, 1.8) +
      dot(60, 47, 1.6, b, d) +
      shape('M10 76 L23 88 L26 83 L13 71 Z', shade(c, -14), e, 1.2) +
      shape('M110 76 L97 88 L94 83 L107 71 Z', shade(c, -14), e, 1.2) +
      line('M45 30 C40 42 37 56 36 68', d, 1.3) +
      line('M75 30 C80 42 83 56 84 68', d, 1.3) +
      line('M38 100 L58 100', d, 1.2) + line('M62 100 L82 100', d, 1.2)
    );
  };

  K.denim = function (c) {
    var e = edge(c), d = det(c), b = hi(c), s = shade(c, 34);
    return svg(
      shape('M46 28 C51 38 69 38 74 28 L89 32 L110 76 C112 80 110 84 106 86 L97 90 C93 92 89 90 88 86 L84 72 L84 126 L36 126 L36 72 L32 86 C31 90 27 92 23 90 L14 86 C10 84 8 80 10 76 L31 32 Z', c, e, 1.8) +
      shape('M46 28 L42 37 L58 40 L60 31 Z', shade(c, -12), e, 1.2) +
      shape('M74 28 L78 37 L62 40 L60 31 Z', shade(c, -12), e, 1.2) +
      line('M57 40 L57 126', s, 1.6, ' stroke-dasharray="4 3"') +
      line('M63 40 L63 126', s, 1.6, ' stroke-dasharray="4 3"') +
      dot(60, 50, 1.8, b, d) + dot(60, 70, 1.8, b, d) + dot(60, 90, 1.8, b, d) + dot(60, 110, 1.8, b, d) +
      shape('M40 56 L56 56 L56 70 L40 70 Z', 'none', s, 1.5) +
      shape('M64 56 L80 56 L80 70 L64 70 Z', 'none', s, 1.5) +
      line('M40 62 L56 62', s, 1.3) + line('M64 62 L80 62', s, 1.3) +
      line('M36 118 L84 118', s, 1.6, ' stroke-dasharray="4 3"') +
      line('M46 28 C41 38 38 52 36 66', s, 1.4, ' stroke-dasharray="4 3"') +
      line('M74 28 C79 38 82 52 84 66', s, 1.4, ' stroke-dasharray="4 3"')
    );
  };

  K.coat = function (c) {
    var e = edge(c), d = det(c), b = hi(c), u = shade(c, 62);
    return svg(
      shape('M45 22 C50 31 70 31 75 22 L89 26 L111 80 C112 84 110 87 106 88 L96 91 C92 92 89 90 88 87 L84 70 L86 137 L34 137 L36 70 L32 87 C31 90 28 92 24 91 L14 88 C10 87 8 84 9 80 L31 26 Z', c, e, 1.8) +
      shape('M45 22 C50 31 70 31 75 22 L60 100 Z', u, edge(u), 1.2) +
      shape('M45 22 L31 30 L44 66 L60 100 L60 92 L47 62 L40 36 Z', shade(c, -16), e, 1.3) +
      shape('M75 22 L89 30 L76 66 L60 100 L60 92 L73 62 L80 36 Z', shade(c, -16), e, 1.3) +
      line('M60 100 L60 137', d, 1.4) +
      dot(60, 104, 2.2, b, d) + dot(60, 118, 2.2, b, d) +
      shape('M38 108 L56 108 L56 113 L38 113 Z', 'none', d, 1.3) +
      shape('M64 108 L82 108 L82 113 L64 113 Z', 'none', d, 1.3) +
      line('M45 22 C41 32 38 48 36 62', d, 1.4) +
      line('M75 22 C79 32 82 48 84 62', d, 1.4) +
      line('M9 84 L20 90', d, 3.2) + line('M111 84 L100 90', d, 3.2)
    );
  };

  K.track = function (c, accent) {
    var e = edge(c), d = det(c), a = accent || shade(c, 50), b = hi(c);
    return svg(
      shape('M45 30 C50 40 70 40 75 30 L91 34 L110 76 L97 88 L84 70 L84 112 L36 112 L36 70 L23 88 L10 76 L29 34 Z', c, e, 1.8) +
      shape('M45 30 C50 40 70 40 75 30 L75 38 C70 48 50 48 45 38 Z', shade(c, -14), e, 1.4) +
      shape('M36 112 L84 112 L84 124 L36 124 Z', shade(c, -14), e, 1.4) +
      line('M60 38 L60 124', d, 1.6) + dot(60, 46, 1.6, b, d) +
      line('M34 38 L16 79', a, 3.4) + line('M40 41 L22 81', a, 3.4) +
      line('M86 38 L104 79', a, 3.4) + line('M80 41 L98 81', a, 3.4) +
      shape('M10 76 L23 88 L26 83 L13 71 Z', shade(c, -14), e, 1.2) +
      shape('M110 76 L97 88 L94 83 L107 71 Z', shade(c, -14), e, 1.2) +
      line('M45 30 C40 42 37 56 36 68', d, 1.2) + line('M75 30 C80 42 83 56 84 68', d, 1.2)
    );
  };

  /* ---------- بناطيل ---------- */

  function trousersShape(v) {
    if (v === 'slim') return 'M36 34 L84 34 L86 132 L64 132 L60 72 L56 132 L34 132 Z';
    if (v === 'wide') return 'M30 34 L90 34 L94 132 L62 132 L60 68 L58 132 L26 132 Z';
    if (v === 'sweat') return 'M32 36 L88 36 L92 122 L64 122 L60 66 L56 122 L28 122 Z';
    return 'M33 34 L87 34 L90 132 L63 132 L60 70 L57 132 L30 132 Z';
  }

  K.trousers = function (c, v) {
    var e = edge(c), d = det(c), w = v || 'straight';
    var body = trousersShape(w);
    var s = '';
    s += shape(body, c, e, 1.8);
    if (w === 'sweat') {
      s += shape('M32 36 L88 36 L88 46 L32 46 Z', shade(c, -14), e, 1.4);
      s += line('M52 42 C56 48 64 48 68 42', d, 1.6);
      s += dot(57, 45, 1.5, hi(c), d) + dot(63, 45, 1.5, hi(c), d);
      s += shape('M28 122 L56 122 L56 134 L28 134 Z', shade(c, -14), e, 1.4);
      s += shape('M64 122 L92 122 L92 134 L64 134 Z', shade(c, -14), e, 1.4);
      s += line('M34 126 L34 133', d, 1.1) + line('M41 126 L41 133', d, 1.1) + line('M48 126 L48 133', d, 1.1);
      s += line('M72 126 L72 133', d, 1.1) + line('M79 126 L79 133', d, 1.1) + line('M86 126 L86 133', d, 1.1);
      s += line('M46 60 L44 118', d, 1.2) + line('M74 60 L76 118', d, 1.2);
    } else {
      s += shape('M' + (w === 'wide' ? 30 : 33) + ' 34 L' + (w === 'wide' ? 90 : 87) + ' 34 L' + (w === 'wide' ? 90 : 87) + ' 44 L' + (w === 'wide' ? 30 : 33) + ' 44 Z', shade(c, -12), e, 1.4);
      s += line('M' + (w === 'wide' ? 42 : 44) + ' 34 L' + (w === 'wide' ? 42 : 44) + ' 47', d, 1.4);
      s += line('M' + (w === 'wide' ? 60 : 60) + ' 34 L60 48', d, 1.4);
      s += line('M' + (w === 'wide' ? 78 : 76) + ' 34 L' + (w === 'wide' ? 78 : 76) + ' 47', d, 1.4);
      s += line('M60 44 C58 52 57 58 57 64', d, 1.5);
      s += line(w === 'wide' ? 'M45 48 L43 130' : 'M47 48 L45 130', d, 1.1);
      s += line(w === 'wide' ? 'M75 48 L77 130' : 'M73 48 L75 130', d, 1.1);
      s += line('M' + (w === 'wide' ? 30 : 33) + ' 124 L' + (w === 'wide' ? 62 : 63) + ' 124', d, 1.3);
      s += line('M' + (w === 'wide' ? 58 : 57) + ' 124 L' + (w === 'wide' ? 94 : 90) + ' 124', d, 1.3);
      s += line(w === 'wide' ? 'M34 50 C40 58 44 60 48 58' : 'M36 50 C41 57 44 59 48 57', d, 1.2);
      s += line(w === 'wide' ? 'M86 50 C80 58 76 60 72 58' : 'M84 50 C79 57 76 59 72 57', d, 1.2);
    }
    return svg(s);
  };

  K.jeans = function (c) {
    var e = edge(c), d = det(c), s = shade(c, 34);
    var out = '';
    out += shape('M33 34 L87 34 L90 132 L63 132 L60 70 L57 132 L30 132 Z', c, e, 1.8);
    out += shape('M33 34 L87 34 L87 45 L33 45 Z', shade(c, -12), e, 1.4);
    out += line('M45 34 L45 48', s, 1.5, ' stroke-dasharray="3 2.5"');
    out += line('M60 34 L60 50', s, 1.5, ' stroke-dasharray="3 2.5"');
    out += line('M75 34 L75 48', s, 1.5, ' stroke-dasharray="3 2.5"');
    out += line('M60 45 C57 53 56 60 56 66', s, 1.6, ' stroke-dasharray="3 2.5"');
    out += line('M35 50 C41 60 47 62 52 60', s, 1.5, ' stroke-dasharray="3 2.5"');
    out += line('M85 50 C79 60 73 62 68 60', s, 1.5, ' stroke-dasharray="3 2.5"');
    out += dot(53, 60, 1.5, s, null) + dot(67, 60, 1.5, s, null);
    out += shape('M36 66 L48 66 L48 74 L36 74 Z', 'none', s, 1.4);
    out += line('M46 48 L44 130', s, 1.4, ' stroke-dasharray="3 2.5"');
    out += line('M74 48 L76 130', s, 1.4, ' stroke-dasharray="3 2.5"');
    out += line('M30 124 L63 124', s, 1.4, ' stroke-dasharray="3 2.5"');
    out += line('M57 124 L90 124', s, 1.4, ' stroke-dasharray="3 2.5"');
    return svg(out);
  };

  /* ---------- جزم ---------- */

  var SHOE_BOX = '0 0 120 66';

  K.sneaker = function (c) {
    var e = edge(c), d = det(c), w = '#ffffff', we = '#c3beb7';
    var out = '';
    out += shape('M18 52 L18 25 C18 20 21 17 26 17 L30 17 C34 17 36 20 37 24 L56 31 C72 34 88 35 98 35 C106 35 112 39 114 44 C115 47 116 49 116 52 Z', c, e, 1.8);
    out += shape('M10 52 L112 52 C116 52 118 54 118 57 L118 59 C118 61 116 62 112 62 L11 62 C8 62 6 60 6 57 L6 55 C6 53 7 52 10 52 Z', w, we, 1.7);
    out += line('M7 57 L117 57', we, 1.3);
    out += line('M20 24 C25 19 31 19 36 22', d, 3.2);
    out += shape('M37 22 L56 30 L54 37 L35 28 Z', shade(c, -18), e, 1.3);
    out += line('M39 28 L45 22', d, 1.5) + line('M44 31 L50 25', d, 1.5) + line('M49 34 L55 28', d, 1.5);
    out += shape('M18 40 C22 42 26 42 30 40 L30 52 L18 52 Z', shade(c, -18), e, 1.2);
    return svg(out, SHOE_BOX);
  };

  K.runner = function (c, accent) {
    var e = edge(c), d = det(c), a = accent || shade(c, 55);
    var out = '';
    out += shape('M18 50 L18 24 C18 19 21 16 26 16 L30 16 C34 16 36 19 37 23 L57 30 C73 33 88 34 98 34 C106 34 112 38 114 43 C115 46 116 48 116 50 Z', c, e, 1.8);
    out += shape('M6 50 C6 47 9 45 13 45 L98 45 C110 45 118 49 118 55 L118 59 C118 62 115 63 111 63 L14 63 C9 63 6 60 6 56 Z', '#f1efeb', '#c6c0b8', 1.7);
    out += line('M7 56 C40 51 84 51 117 57', '#c6c0b8', 1.4);
    out += line('M21 23 C26 18 32 18 37 21', d, 3.2);
    out += shape('M38 21 L57 29 L55 36 L36 27 Z', shade(c, -18), e, 1.3);
    out += line('M40 27 L46 21', d, 1.5) + line('M45 30 L51 24', d, 1.5);
    out += shape('M54 33 C68 37 80 38 94 37 L94 33 C80 34 68 32 56 28 Z', a, 'none');
    out += shape('M18 38 C22 40 26 40 30 38 L30 50 L18 50 Z', shade(c, -20), e, 1.2);
    return svg(out, SHOE_BOX);
  };

  K.loafer = function (c) {
    var e = edge(c), d = det(c), so = sole(c);
    var out = '';
    out += shape('M18 52 L19 32 C19 27 22 24 27 23 L52 19 C58 18 63 20 66 24 L96 32 C106 34 112 38 114 44 C115 47 116 49 116 52 Z', c, e, 1.8);
    out += shape('M30 52 L112 52 C116 52 118 54 118 56 L118 58 C118 60 116 61 112 61 L30 61 Z', so, e, 1.4);
    out += shape('M10 50 L30 50 L30 62 L13 62 C10 62 8 60 8 57 Z', so, e, 1.4);
    out += line('M30 50 L30 61', e, 1.2);
    out += line('M21 31 C28 26 36 24 44 25', d, 3);
    out += shape('M23 33 C29 28 37 26 45 27 L44 31 C38 28 31 30 25 36 Z', openTone(c), 'none');
    out += shape('M48 20 C54 18 60 19 65 23 L62 29 C58 25 53 24 49 25 Z', shade(c, 24), e, 1.3);
    out += line('M51 23 L61 27', d, 1.4);
    out += shape('M18 38 C22 40 26 40 30 38 L30 52 L18 52 Z', shade(c, -20), e, 1.2);
    return svg(out, SHOE_BOX);
  };

  K.derby = function (c) {
    var e = edge(c), d = det(c), so = sole(c);
    var out = '';
    out += shape('M18 52 L19 29 C19 24 22 21 27 20 L54 16 C60 15 65 17 68 21 L96 31 C106 34 112 38 114 44 C115 47 116 49 116 52 Z', c, e, 1.8);
    out += shape('M30 52 L112 52 C116 52 118 54 118 56 L118 59 C118 61 116 62 112 62 L30 62 Z', so, e, 1.4);
    out += shape('M10 50 L30 50 L30 62 L13 62 C10 62 8 60 8 57 Z', so, e, 1.4);
    out += line('M30 50 L30 62', e, 1.2);
    out += line('M30 52 L112 52', d, 1.1);
    out += line('M21 28 C28 22 36 20 44 21', d, 2.8);
    out += shape('M23 30 C29 25 37 23 45 24 L44 28 C38 25 31 27 25 33 Z', openTone(c), 'none');
    out += shape('M46 17 L66 24 L68 31 L50 24 Z', shade(c, -14), e, 1.2);
    out += line('M48 23 L66 30', d, 1.5) + line('M50 27 L67 33', d, 1.5);
    out += dot(50, 23, 1.2, d, null) + dot(55, 25, 1.2, d, null) + dot(60, 27, 1.2, d, null);
    out += shape('M18 38 C22 40 26 40 30 38 L30 52 L18 52 Z', shade(c, -20), e, 1.2);
    return svg(out, SHOE_BOX);
  };

  K.boot = function (c) {
    var e = edge(c), d = det(c), so = sole(c);
    var out = '';
    out += shape('M19 52 L19 15 C19 11 22 9 26 9 L40 9 C44 9 46 11 46 15 L46 20 L96 31 C106 34 112 38 114 44 C115 47 116 49 116 52 Z', c, e, 1.8);
    out += shape('M25 17 L44 17 L44 32 L25 32 Z', shade(c, -34), e, 1.2);
    out += line('M29 18 L29 31', d, 1.1) + line('M35 18 L35 31', d, 1.1) + line('M41 18 L41 31', d, 1.1);
    out += shape('M30 52 L112 52 C116 52 118 54 118 56 L118 59 C118 61 116 62 112 62 L30 62 Z', so, e, 1.4);
    out += shape('M10 50 L30 50 L30 62 L13 62 C10 62 8 60 8 57 Z', so, e, 1.4);
    out += line('M30 50 L30 62', e, 1.2);
    out += line('M30 52 L112 52', d, 1.1);
    out += shape('M46 20 C54 26 66 30 80 32', d, 1.4);
    out += line('M44 32 L44 52', d, 1.2);
    out += shape('M21 9 L21 4 L31 4 L31 9 Z', shade(c, -22), e, 1.2);
    out += line('M19 40 C23 42 27 42 31 40 L31 52 L19 52 Z', d, 1.2);
    return svg(out, SHOE_BOX);
  };

  function draw(p) {
    var f = K[p.k];
    if (!f) return '';
    return f(p.c, p.a);
  }

  return { draw: draw, shade: shade, K: K };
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
