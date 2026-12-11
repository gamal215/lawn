/* Lawn — colour matching, style rules and buying guide. */
(function () {
  var WKEY = 'lawn.wardrobe.v1';
function loadWardrobe() { try { return JSON.parse(localStorage.getItem(WKEY) || '[]') || []; } catch (e) { return []; } }
function saveWardrobe(list) { try { localStorage.setItem(WKEY, JSON.stringify(list)); return true; } catch (e) { return false; } }

var path = location.pathname.replace(/\/index\.html$/, '/');
var pageTab = path.indexOf('/style/') >= 0 ? 'style' : path.indexOf('/stores/') >= 0 ? 'stores' : path.indexOf('/wardrobe/') >= 0 ? 'wardrobe' : 'match';
var state = { lang: 'ar', tab: pageTab, base: '#1F2A44', photo: null, msg: '', need: 'basics', wardrobe: loadWardrobe(), pending: null, outfit: 0, wmsg: '', sit: 'school' };

  function T_() { return T[state.lang]; }
  function num(n) {
    var s = String(n);
    return state.lang === 'ar' ? s.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }) : s;
  }
  function pct(n) { return state.lang === 'ar' ? num(n) + '٪' : n + '%'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var ICON = {
    top: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M17 7 21 5q3 5 6 0l4 2 8 6-4 7-4-3v24H17V17l-4 3-4-7z" fill="currentColor"/></svg>',
    bottom: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M13 6h22l-2 36h-8l-1-22-1 22h-8z" fill="currentColor"/></svg>',
    bag: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M11 18h26l-3 24H14z" fill="currentColor"/><path d="M19 18v-4a5 5 0 0 1 10 0v4" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    shoes: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M6 30h20l10 4c4 1.6 6 3 6 6H6z" fill="currentColor"/><path d="M6 36h36" stroke="currentColor" stroke-width="0" /></svg>',
    outer: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M18 6h12l10 8-4 8-3-2v22H15V20l-3 2-4-8z" fill="currentColor"/><path d="M24 6v36" stroke="rgba(0,0,0,.25)" stroke-width="2"/></svg>'
  };

  function chip(hex, label, on, extra) {
    return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-hex="' + hex + '" aria-pressed="' + (on ? 'true' : 'false') + '"' + (extra || '') + '>' +
      '<i style="background:' + hex + '"></i><b>' + esc(label) + '</b></button>';
  }

  function matchHtml() {
    var t = T_(), r = analyze(state.base, state.lang);

    var photo = '<div class="photo-row">' +
      '<button type="button" class="btn" id="upload">' + esc(t.upload) + '</button>' +
      '<input type="file" id="file" accept="image/*">' +
      (state.photo ? '<div class="found">' + state.photo.map(function (s) {
        return chip(s.hex, pct(s.share), s.hex === state.base, ' aria-label="' + esc(nameOf(s.hex, state.lang)) + '"');
      }).join('') + '</div>' : '') +
      '</div>' +
      '<p class="hint">' + esc(state.msg || (state.photo ? t.found : t.uploadhint)) + '</p>';

    var groups = FAMILIES.map(function (f) { return [f.id, state.lang === 'en' ? f.en : f.ar]; });
    var picker = '<details class="picker"><summary>' + esc(t.picker) + '</summary>' +
      groups.map(function (g) {
        return '<div class="group-label">' + esc(g[1]) + '</div><div class="grid">' +
          paletteIn(g[0]).map(function (c) {
            return chip(c.hex, state.lang === 'en' ? c.en : c.ar, c.hex === state.base);
          }).join('') + '</div>';
      }).join('') + '</details>';

    var famKey = { w: 'famW', c: 'famC', n: 'famN', g: 'famG' }[r.family];
    var depKey = { light: 'depL', mid: 'depM', deep: 'depD' }[r.depth];
    var strKey = { quiet: 'strQ', medium: 'strM', strong: 'strS' }[r.strength];

    var hero = '<div class="hero"><div class="hero-swatch" style="background:' + r.hex + ';color:' + readableOn(r.hex) + '">' +
      '<strong>' + esc(r.name) + '</strong></div>' +
      '<div class="facts">' +
      '<div class="fact"><span>' + esc(t.fam) + '</span><b>' + esc(t[famKey]) + '</b></div>' +
      '<div class="fact"><span>' + esc(t.dep) + '</span><b>' + esc(t[depKey]) + '</b></div>' +
      '<div class="fact"><span>' + esc(t.str) + '</span><b>' + esc(t[strKey]) + '</b></div>' +
      '</div></div>';

    var partners = '<div class="partners">' + r.partners.map(function (p) {
      return '<div class="partner">' +
        '<div class="partner-head"><i style="background:' + p.hex + '"></i><div>' +
        '<div class="partner-kind">' + esc(t.kind[p.kind]) + '</div>' +
        '<div class="partner-name">' + esc(p.name) + '</div></div></div>' +
        '<p class="partner-why">' + esc(REASON[p.kind][state.lang]) + '</p>' +
        '<button type="button" class="try" data-hex="' + p.hex + '">' + esc(t.tryit) + '</button>' +
        '</div>';
    }).join('') + '</div>';

    var labels = { base: t.pieceBase, second: t.pieceSecond, accent: t.pieceAccent };
    var outfit = '<div class="outfit">' + r.outfit.map(function (p) {
      return '<div class="piece"><i style="background:' + p.hex + ';color:' + readableOn(p.hex) + '">' + ICON[p.icon] + '</i>' +
        '<p>' + esc(labels[p.label]) + '<b>' + esc(p.name) + '</b></p></div>';
    }).join('') + '</div>' +
      '<div class="bar">' + r.outfit.map(function (p) {
        return '<span style="background:' + p.hex + ';flex:' + p.share + '"></span>';
      }).join('') + '</div>' +
      '<div class="anchor"><i style="background:' + r.anchor.hex + '"></i><span>' + esc(t.anchorLabel) + ' <b>' + esc(r.anchor.name) + '</b></span></div>' +
      '<div class="note"><b>' + esc(t.contrast[r.contrast.level]) + '</b>' + esc(t.contrastNote[r.contrast.level]) + '</div>';

    var tipKey = r.neutral ? 'tipN' : (r.dark ? 'tipD' : (r.light ? 'tipL' : (r.vivid ? 'tipV' : 'tipM')));

    return '<h1 class="page">' + esc(t.h1match) + '</h1><p class="lead">' + esc(t.leadmatch) + '</p>' +
      '<div class="block"><h2>' + esc(t.step1) + '</h2><p class="lead">' + esc(t.step1lead) + '</p>' + photo + picker + '</div>' +
      '<div class="block"><h2>' + esc(t.step2) + '</h2>' + hero + '</div>' +
      '<div class="block"><h2>' + esc(t.step3) + '</h2><p class="lead">' + esc(t.step3lead) + '</p>' + partners + '</div>' +
      '<div class="block"><h2>' + esc(t.step4) + '</h2><p class="lead">' + esc(t.step4lead) + '</p>' + outfit + '</div>' +
      combosHtml() +
      sitHtml() +
      '<div class="block"><h2>' + esc(t.tipTitle) + '</h2><p class="tip">' + esc(t[tipKey]) + '</p></div>';
  }

  function stylesHtml() {
    var t = T_(), en = state.lang === 'en';
    if (typeof STYLES === 'undefined') return '';
    var canDraw = typeof GARMENTS !== 'undefined' && typeof STYLE_LOOKS !== 'undefined';
    var cards = STYLES.map(function (s, i) {
      var v = en ? s.en : s.ar;
      var looks = canDraw ? (STYLE_LOOKS[s.id] || []) : [];
      var fig = looks.length ? '<span class="stl-fig"><span class="stl-pieces">' + looks.map(function (p) {
        return '<span class="stl-pc"><span class="fig">' + GARMENTS.draw(p) + '</span><span class="stl-cap">' + esc(en ? p.en : p.ar) + '</span></span>';
      }).join('') + '</span></span>' : '';
      var pal = '<p class="stl-h">' + esc(t.stlColours) + '</p><ul class="stl-pal">' + s.hex.map(function (h) {
        return '<li><i style="background:' + h + '"></i>' + esc(nameOf(h, state.lang)) + '</li>';
      }).join('') + '</ul>';
      var words = '<p class="stl-h">' + esc(t.stlWhat) + '</p><ul class="list">' +
        v.is.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p class="stl-line"><b>' + esc(t.stlWins) + '</b> ' + esc(v.wins) + '</p>' +
        '<p class="stl-line"><b>' + esc(t.stlEffort) + '</b> ' + esc(v.effort) + '</p>';
      return '<details class="stl"' + (i === 0 ? ' open' : '') + '><summary>' +
        '<span class="stl-txt"><b>' + esc(v.name) + '<span class="stl-tag">' + esc(v.tag) + '</span></b><span class="stl-sub">' + esc(v.sub) + '</span></span>' +
        fig + '</summary>' +
        '<div class="stl-body"><div class="stl-side">' + pal + words + '</div></div></details>';
    }).join('');
    var rows = VERDICT.map(function (x, i) {
      var v = en ? x.en : x.ar;
      return '<div class="row"><span>' + num(i + 1) + '</span><div><b>' + esc(v[0]) + '</b><p>' + esc(v[1]) + '</p></div></div>';
    }).join('');
    return '<div class="block"><h2>' + esc(t.stlTitle) + '</h2><p class="lead">' + esc(t.stlLead) + '</p>' +
      '<div class="styles">' + cards + '</div></div>' +
      '<div class="block"><h2>' + esc(t.stlVerdict) + '</h2><p class="lead">' + esc(t.stlVerdictLead) + '</p><div class="rows">' + rows + '</div>' +
      '<div class="note gap"><b>' + esc(t.stlBest) + '</b>' + esc(t.stlBestBody) + '</div></div>' +
      '<div class="block"><div class="note"><b>' + esc(t.stlNoteTitle) + '</b>' + esc(t.stlNote) + '</div></div>';
  }

  function styleHtml() {
    var t = T_(), en = state.lang === 'en';
    var rules = CONTENT.rules.map(function (x) { return '<li>' + (en ? x.en : x.ar) + '</li>'; }).join('');
    var capsule = CONTENT.capsule.map(function (x, i) {
      var v = en ? x.en : x.ar;
      return '<div class="row"><span>' + num(i + 1) + '</span><div><b>' + esc(v[0]) + '</b><p>' + esc(v[1]) + '</p></div></div>';
    }).join('');
    function bullets(list) {
      return '<ul class="list">' + list.map(function (x) { return '<li>' + esc(en ? x.en : x.ar) + '</li>'; }).join('') + '</ul>';
    }
    return '<h1 class="page">' + esc(t.h1style) + '</h1><p class="lead">' + esc(t.leadstyle) + '</p>' +
      stylesHtml() +
      '<div class="block"><h2>' + esc(t.rules) + '</h2><p class="lead">' + esc(t.rulesLead) + '</p><ol class="rules">' + rules + '</ol></div>' +
      '<div class="block"><h2>' + esc(t.capsule) + '</h2><p class="lead">' + esc(t.capsuleLead) + '</p><div class="rows">' + capsule + '</div></div>' +
      '<div class="block"><h2>' + esc(t.size) + '</h2><p class="lead">' + esc(t.sizeLead) + '</p>' + bullets(CONTENT.fit) + '</div>' +
      '<div class="block"><h2>' + esc(t.pattern) + '</h2><p class="lead">' + esc(t.patternLead) + '</p>' + bullets(CONTENT.pattern) + '</div>' +
      '<div class="block"><h2>' + esc(t.quality) + '</h2><p class="lead">' + esc(t.qualityLead) + '</p>' + bullets(CONTENT.quality) + '</div>';
  }

  function buyHtml() {
    var t = T_(), en = state.lang === 'en';
    var timing = CONTENT.timing.map(function (x, i) {
      var v = en ? x.en : x.ar;
      return '<div class="row"><span>' + num(i + 1) + '</span><div><b>' + esc(v[0]) + '</b><p>' + esc(v[1]) + '</p></div></div>';
    }).join('');
    function bullets(list) {
      return '<ul class="list">' + list.map(function (x) { return '<li>' + esc(en ? x.en : x.ar) + '</li>'; }).join('') + '</ul>';
    }
    return '<h1 class="page">' + esc(t.h1buy) + '</h1><p class="lead">' + esc(t.leadbuy) + '</p>' +
      '<div class="block"><h2>' + esc(t.when) + '</h2><p class="lead">' + esc(t.whenLead) + '</p><div class="rows">' + timing + '</div></div>' +
      '<div class="block"><h2>' + esc(t.real) + '</h2><p class="lead">' + esc(t.realLead) + '</p>' + bullets(CONTENT.discount) + '</div>' +
      '<div class="block"><h2>' + esc(t.before) + '</h2><p class="lead">' + esc(t.beforeLead) + '</p>' + bullets(CONTENT.before) + '</div>' +
      '<div class="block"><div class="note"><b>' + esc(t.honestTitle) + '</b>' + esc(t.honest) + '</div></div>';
  }

  function storesHtml() {
    var t = T_(), en = state.lang === 'en';
    var need = null;
    for (var i = 0; i < NEEDS.length; i++) { if (NEEDS[i].id === state.need) need = NEEDS[i]; }
    if (!need) need = NEEDS[0];

    var chips = '<div class="needs">' + NEEDS.map(function (n) {
      return '<button type="button" class="need" data-need="' + n.id + '" aria-pressed="' + (n.id === need.id) + '">' +
        esc(en ? n.en : n.ar) + '</button>';
    }).join('') + '</div>';

    function findStore(id) {
      for (var k = 0; k < STORES.length; k++) { if (STORES[k].id === id) return STORES[k]; }
      return null;
    }

    var rec = '<div class="rec-grid">' + need.pick.map(function (id, index) {
      var s = findStore(id);
      if (!s) return '';
      return '<div class="rec' + (index === 0 ? ' first' : '') + '">' +
        (index === 0 ? '<span class="rec-tag">' + esc(t.bestFor) + '</span>' : '') +
        '<b>' + esc(s.name) + '</b>' +
        (index === 0 ? '<p>' + esc(en ? need.why.en : need.why.ar) + '</p>' : '') +
        '<p><strong>' + esc(t.lblCheapest) + ':</strong> ' + esc(en ? s.cheapest.en : s.cheapest.ar) + '</p>' +
        '<a href="' + storeUrl(s.id) + '" target="_blank" rel="noopener">' + esc(t.open) + '</a>' +
        '</div>';
    }).join('') + '</div>';

    var order = ['egypt', 'intl', 'second'];
    var list = order.map(function (gid) { return GROUPS.filter(function (x) { return x.id === gid; })[0]; }).map(function (g) {
      var items = STORES.filter(function (s) { return s.group === g.id; });
      if (!items.length) return '';
      return '<div class="block"><h2>' + esc(en ? g.en : g.ar) + '</h2>' +
        items.map(function (s) {
          return '<article class="store-card">' +
            '<div class="store-top"><b>' + esc(s.name) + '<span class="st ' + s.egypt.status + '">' + esc(t.status[s.egypt.status]) + '</span></b>' +
            '<a href="' + storeUrl(s.id) + '" target="_blank" rel="noopener">' + esc(t.open) + '</a></div>' +
            '<p class="store-line"><span>' + esc(t.lblStrong) + '</span>' + esc(en ? s.strong.en : s.strong.ar) + '</p>' +
            '<p class="store-line"><span>' + esc(t.lblCheapest) + '</span>' + esc(en ? s.cheapest.en : s.cheapest.ar) + '</p>' +
            '<p class="store-line"><span>' + esc(t.lblWaste) + '</span>' + esc(en ? s.waste.en : s.waste.ar) + '</p>' +
            '<p class="store-line"><span>' + esc(t.lblEgypt) + '</span>' + esc(en ? s.egypt.note.en : s.egypt.note.ar) + '</p>' +
            (s.offer ? '<p class="store-foot">' + esc(en ? s.offer.en : s.offer.ar) + ' · ' + esc(t.checkedOn) + ' ' + esc(en ? CHECKED.en : CHECKED.ar) + '</p>' : '') +
            '</article>';
        }).join('') + '</div>';
    }).join('');

    return '<h1 class="page">' + esc(t.h1stores) + '</h1><p class="lead">' + esc(t.leadstores) + '</p>' +
      '<div class="block"><h2>' + esc(t.pickTitle) + '</h2><p class="lead">' + esc(t.pickLead) + '</p>' + chips + rec + '</div>' +
      list +
      '<div class="block"><div class="note"><b>' + esc(t.warnTitle) + '</b>' + esc(t.warn) + '</div></div>';
  }


  function pairRule(a, b) {
    var ca = hslOf(a), cb = hslOf(b);
    if (ca.s < 12 || cb.s < 12) return { rule: 'neutral', score: 3 };
    var d = hueDistance(ca.h, cb.h);
    if (d < 15) return { rule: 'same', score: 2 };
    if (d <= 45) return { rule: 'near', score: 3 };
    if (d >= 150) return { rule: 'comp', score: 2.5 };
    return { rule: 'safe', score: 1.2 };
  }

  function buildOutfits(items) {
    var tops = items.filter(function (i) { return i.cat === 'top'; });
    var bottoms = items.filter(function (i) { return i.cat === 'bottom'; });
    var shoes = items.filter(function (i) { return i.cat === 'shoes'; });
    var accs = items.filter(function (i) { return i.cat === 'acc'; });
    var out = [];
    tops.forEach(function (top) {
      bottoms.forEach(function (bottom) {
        var r = pairRule(top.hex, bottom.hex);
        var ratio = contrastRatio(top.hex, bottom.hex);
        var score = r.score + (ratio > 1.5 && ratio < 7 ? 0.6 : 0);
        var extras = shoes.concat(accs);
        var touch = null;
        extras.forEach(function (e) {
          var re = pairRule(top.hex, e.hex);
          var s2 = re.score + (contrastRatio(e.hex, bottom.hex) > 1.4 ? 0.4 : 0);
          if (!touch || s2 > touch.s2) touch = { item: e, s2: s2 };
        });
        out.push({ top: top, bottom: bottom, touch: touch ? touch.item : null, rule: r.rule, ratio: ratio, score: score + (touch ? touch.s2 * 0.3 : 0) });
      });
    });
    out.sort(function (x, y) { return y.score - x.score; });
    return out;
  }

  function pieceCard(item, removable) {
    var en = state.lang === 'en';
    return '<div class="w-item">' +
      (item.thumb ? '<img src="' + item.thumb + '" alt="">' : '<i style="background:' + item.hex + '"></i>') +
      '<div class="w-meta"><b>' + esc(item.name) + '</b><span>' + esc(T_().cat[item.cat]) + '</span></div>' +
      (removable ? '<button type="button" class="w-del" data-del="' + item.id + '">' + esc(T_().remove) + '</button>' : '') +
      '</div>';
  }

  function renderWardrobe() {
    var t = T_(), en = state.lang === 'en';
    var items = state.wardrobe;
    var add = '<div class="photo-row"><button type="button" class="btn" id="wadd">' + esc(t.addPiece) + '</button>' +
      '<input type="file" id="wfile" accept="image/*"></div>' +
      '<p class="hint">' + esc(state.wmsg || t.addHint) + '</p>';

    var pending = '';
    if (state.pending) {
      pending = '<div class="w-pending"><img src="' + state.pending.thumb + '" alt="">' +
        '<div><p><b>' + esc(nameOf(state.pending.hex, state.lang)) + '</b></p><p class="w-ask">' + esc(t.pickCat) + '</p>' +
        '<div class="needs">' + ['top', 'bottom', 'shoes', 'outer', 'acc'].map(function (c) {
          return '<button type="button" class="need" data-cat="' + c + '">' + esc(t.cat[c]) + '</button>';
        }).join('') + '</div></div></div>';
    }

    var body;
    if (!items.length) {
      var demo = analyze(state.base, state.lang);
      body = '<div class="block"><h2>' + esc(t.emptyTitle) + '</h2><p class="lead">' + esc(t.emptyBody) + '</p>' +
        '<div class="rec-grid"><div class="rec first"><span class="rec-tag">' + esc(t.example) + '</span>' +
        '<div class="outfit">' + demo.outfit.map(function (p) {
          return '<div class="piece"><i style="background:' + p.hex + ';color:' + readableOn(p.hex) + '">' + ICON[p.icon] + '</i><p>' + esc(p.name) + '<b>' + esc(p.share === 60 ? t.pieceBase : p.share === 30 ? t.pieceSecond : t.pieceAccent) + '</b></p></div>';
        }).join('') + '</div>' +
        '<p>' + esc(t[demo.neutral ? 'tipN' : demo.dark ? 'tipD' : demo.light ? 'tipL' : demo.vivid ? 'tipV' : 'tipM']) + '</p></div></div></div>';
    } else {
      var outfits = buildOutfits(items);
      var idx = state.outfit % Math.max(1, outfits.length);
      var o = outfits[idx];
      var card = '';
      if (o) {
        card = '<div class="w-outfit"><p class="eyebrow">' + esc(t.outfitN) + '</p>' +
          '<div class="outfit">' +
          '<div class="piece"><i style="background:' + o.top.hex + ';color:' + readableOn(o.top.hex) + '">' + ICON.top + '</i><p>' + esc(o.top.name) + '<b>' + esc(t.pieceBase) + '</b></p></div>' +
          '<div class="piece"><i style="background:' + o.bottom.hex + ';color:' + readableOn(o.bottom.hex) + '">' + ICON.bottom + '</i><p>' + esc(o.bottom.name) + '<b>' + esc(t.pieceSecond) + '</b></p></div>' +
          (o.touch ? '<div class="piece"><i style="background:' + o.touch.hex + ';color:' + readableOn(o.touch.hex) + '">' + ICON.bag + '</i><p>' + esc(o.touch.name) + '<b>' + esc(t.pieceAccent) + '</b></p></div>' : '') +
          '</div>' +
          '<p class="w-why">' + esc(t.pairRules[o.rule]) + (o.ratio < 1.6 ? ' ' + esc(t.contrastNote.low) : '') + '</p>' +
          (outfits.length > 1 ? '<button type="button" class="btn ghost" id="wnext">' + esc(t.another) + '</button>' : '') +
          '</div>';
      }
      var missing = '';
      if (!items.some(function (i) { return i.cat === 'bottom'; })) missing = '<p class="hint">' + esc(t.addBottom) + '</p>';
      else if (!items.some(function (i) { return i.cat === 'top'; })) missing = '<p class="hint">' + esc(t.addTop) + '</p>';

      body = '<div class="block"><h2>' + esc(t.count) + ' · ' + num(items.length) + '</h2>' +
        '<div class="w-grid">' + items.map(function (i) { return pieceCard(i, true); }).join('') + '</div>' +
        '<button type="button" class="w-clear" id="wclear">' + esc(t.clear) + '</button></div>' +
        '<div class="block">' + card + missing + '</div>';
    }

    return '<h1 class="page">' + esc(t.h1w) + '</h1><p class="lead">' + esc(t.leadw) + '</p>' +
      '<div class="block">' + add + pending + '</div>' + body + shopHtml();
  }

  function combosHtml() {
    var t = T_(), en = state.lang === 'en';
    var cards = COMBOS.map(function (c) {
      return '<button type="button" class="combo" data-combo="' + c.hex[0] + '">' +
        '<span class="combo-sw">' + c.hex.map(function (h) { return '<i style="background:' + h + '"></i>'; }).join('') + '</span>' +
        '<span class="combo-txt"><b>' + esc(en ? c.name.en : c.name.ar) + '</b>' +
        '<span class="combo-names">' + c.hex.map(function (h) { return esc(nameOf(h, state.lang)); }).join(' \u00b7 ') + '</span>' +
        '<span class="combo-why">' + esc(en ? c.why.en : c.why.ar) + '</span></span></button>';
    }).join('');
    return '<div class="block"><h2>' + esc(t.combos) + '</h2><p class="lead">' + esc(t.combosLead) + '</p><div class="combos">' + cards + '</div></div>';
  }

  function sitHtml() {
    var t = T_(), en = state.lang === 'en', sit = null;
    for (var i = 0; i < SITUATIONS.length; i++) { if (SITUATIONS[i].id === state.sit) sit = SITUATIONS[i]; }
    if (!sit) sit = SITUATIONS[0];
    var c = hslOf(state.base);
    var rec = c.s >= 48 ? sit.accent : sit.main;
    var pieces = rec.pieces.map(function (p) {
      var isBase = p.hex === 'BASE' || p.hex === 'BASE_LIGHT';
      var hex = p.hex === 'BASE' ? state.base : (p.hex === 'BASE_LIGHT' ? lighten(state.base, 72) : p.hex);
      return '<div class="piece' + (isBase ? ' mine' : '') + '"><i style="background:' + hex + ';color:' + readableOn(hex) + '">' + (ICON[p.cat] || ICON.top) + '</i>' +
        '<p>' + esc(t.cat[p.cat]) + (isBase ? ' \u00b7 ' + esc(t.yourPiece) : '') + '<b>' + esc(nameOf(hex, state.lang)) + '</b></p></div>';
    }).join('');
    var chips = '<div class="needs">' + SITUATIONS.map(function (s) {
      return '<button type="button" class="need" data-sit="' + s.id + '" aria-pressed="' + (s.id === sit.id) + '">' + esc(en ? s.en : s.ar) + '</button>';
    }).join('') + '</div>';
    return '<div class="block"><h2>' + esc(t.sitTitle) + '</h2><p class="lead">' + esc(t.sitLead) + '</p>' + chips +
      '<div class="sit-card"><p class="eyebrow">' + esc(en ? sit.en : sit.ar) + ' \u2014 ' + esc(en ? sit.lead.en : sit.lead.ar) + '</p>' +
      '<div class="outfit">' + pieces + '</div>' +
      '<p class="sit-why">' + esc(en ? rec.why.en : rec.why.ar) + '</p></div></div>';
  }

  function shopHtml() {
    var t = T_(), en = state.lang === 'en';
    var gaps = shopGaps(state.wardrobe);
    var list = gaps.map(function (g, i) {
      var unlocks = g.unlocks ? (g.unlocks === 1 ? t.shopUnlocksOne : t.shopUnlocks.replace('{n}', num(g.unlocks))) : '';
      return '<div class="shop-item' + (i === 0 ? ' first' : '') + '">' +
        '<i style="background:' + g.hex + '"></i><div>' +
        '<p class="shop-cat">' + esc(t.cat[g.cat]) + ' \u00b7 ' + esc(nameOf(g.hex, state.lang)) + '</p>' +
        '<b>' + esc(en ? SHOP_TEXT[g.cat].en : SHOP_TEXT[g.cat].ar) + '</b>' +
        '<p class="shop-why">' + esc(en ? g.why.en : g.why.ar) + '</p>' +
        (unlocks ? '<p class="shop-unlocks">' + esc(unlocks) + '</p>' : '') +
        '</div></div>';
    }).join('');
    return '<div class="block"><h2>' + esc(t.shopTitle) + '</h2><p class="lead">' + esc(t.shopLead) + '</p>' +
      (state.wardrobe.length ? '' : '<p class="hint">' + esc(t.shopEmpty) + '</p>') +
      (gaps.length > 1 ? '<p class="shop-first">' + esc(t.shopFirst) + '</p>' : '') +
      (gaps.length ? '<div class="shop">' + list + '</div>' : '<div class="note">' + esc(t.shopEnough) + '</div>') +
      '<div class="note"><b>' + esc(t.buyNoteTitle) + '</b>' + esc(t.buyNote) + '</div>' +
      '<p class="shop-links"><a class="btn ghost" href="/lawn/stores/#need=basics">' + esc(t.storesBtn) + '</a></p></div>';
  }

  function renderTabs() {
    var t = T_(), keys = ['match', 'wardrobe', 'style', 'buy', 'stores'];
    var suffix = state.lang === 'en' ? '?lang=en' : '';
    var paths = { match: '/lawn/' + suffix, wardrobe: '/lawn/wardrobe/' + suffix, style: '/lawn/style/' + suffix, buy: '/lawn/style/' + suffix + '#buy', stores: '/lawn/stores/' + suffix };
    document.getElementById('tabs').innerHTML = keys.map(function (k) {
      return '<a class="tab" role="tab" href="' + paths[k] + '" data-tab="' + k + '" aria-selected="' + (state.tab === k) + '">' + esc(t.tabs[k]) + '</a>';
    }).join('');
  }

  function render() {
    var y = window.scrollY;
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.body.setAttribute('data-lang', state.lang);
    var pageTitles = { match: ['لون | إزاي أنسّق ألوان لبسي؟', 'Lawn | How do I match clothes by color?'], style: ['الاستايل | إزاي ألبس شيك من غير ما أتبع الموضة؟', 'Style | How to dress well without chasing trends'], stores: ['متاجر الملابس | أشتري هدوم حلوة منين وبسعر أقل؟', 'Clothing stores | Where to buy good clothes for less'], wardrobe: ['خزانة ملابسي | إزاي أعمل طقم من الهدوم اللي عندي؟', 'My wardrobe | Build an outfit from clothes I own'] };
    document.title = pageTitles[state.tab === 'buy' ? 'style' : state.tab][state.lang === 'ar' ? 0 : 1];
    document.querySelector('.brand').innerHTML = state.lang === 'ar' ? 'لون<span>Lawn</span>' : 'Lawn<span>لون</span>';
    document.querySelector('.brand').href = '/lawn/';
    document.getElementById('lang').textContent = state.lang === 'ar' ? 'EN' : 'عربي';
    renderTabs();
    var main = document.getElementById('main');
    main.innerHTML = state.tab === 'wardrobe' ? renderWardrobe() : state.tab === 'style' ? styleHtml() : state.tab === 'buy' ? buyHtml() : state.tab === 'stores' ? storesHtml() : matchHtml();
    document.getElementById('footer').textContent = T_().foot;
    window.scrollTo(0, y);
  }

  function readPhoto(file, done, fail) {
    var reader = new FileReader();
    reader.onerror = fail;
    reader.onload = function () {
      var img = new Image();
      img.onerror = fail;
      img.onload = function () {
        try {
          var side = 180, canvas = document.createElement('canvas');
          canvas.width = side; canvas.height = side;
          var ctx = canvas.getContext('2d');
          var scale = Math.max(side / img.width, side / img.height);
          var w = img.width * scale, h = img.height * scale;
          ctx.drawImage(img, (side - w) / 2, (side - h) / 2, w, h);
          var box = Math.round(side * 0.34);
          var data = ctx.getImageData(box, box, side - box * 2, side - box * 2).data;
          var counts = {}, total = 0;
          for (var i = 0; i < data.length; i += 4) {
            if (data[i + 3] < 200) continue;
            var key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
            if (!counts[key]) counts[key] = { r: 0, g: 0, b: 0, n: 0 };
            counts[key].r += data[i]; counts[key].g += data[i + 1]; counts[key].b += data[i + 2]; counts[key].n++;
            total++;
          }
          var list = Object.keys(counts).map(function (k) {
            var c = counts[k];
            return { hex: rgbToHex(c.r / c.n, c.g / c.n, c.b / c.n), share: c.n / total * 100, n: c.n };
          }).sort(function (a, b) { return b.n - a.n; });
          var kept = [];
          for (var j = 0; j < list.length && kept.length < 5; j++) {
            var item = list[j];
            if (item.share < 1.5) continue;
            var near = kept.some(function (k2) {
              var a = hexToRgb(k2.hex), b = hexToRgb(item.hex);
              return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 60;
            });
            if (!near) kept.push({ hex: item.hex, share: Math.round(item.share) });
          }
          if (!kept.length) { fail(); return; }
          var tw = 200, tc = document.createElement('canvas');
          tc.width = tw; tc.height = tw;
          var tctx = tc.getContext('2d');
          var tscale = Math.max(tw / img.width, tw / img.height);
          tctx.drawImage(img, (tw - img.width * tscale) / 2, (tw - img.height * tscale) / 2, img.width * tscale, img.height * tscale);
          var thumb = tc.toDataURL('image/jpeg', 0.68);
          done(kept, thumb);
        } catch (e) { fail(); }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-hex],[data-tab],[data-need],[data-cat],[data-del],[data-sit],[data-combo],#upload,#lang,#wadd,#wnext,#wclear') : null;
    if (!el) return;
    if (el.id === 'lang') {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      try { localStorage.setItem('lawn.lang', state.lang); } catch (e) {}
      state.msg = '';
      render();
      return;
    }
    if (el.id === 'upload') {
      var input = document.getElementById('file');
      if (input) input.click();
      return;
    }
    if (el.hasAttribute('data-tab')) {
      var target = el.getAttribute('data-tab');
      var targetPath = target === 'match' ? '/lawn/' : target === 'wardrobe' ? '/lawn/wardrobe/' : target === 'stores' ? '/lawn/stores/' : '/lawn/style/';
      if (location.pathname.replace(/\/index\.html$/, '/') === targetPath.replace(/#.*$/, '')) {
        e.preventDefault(); state.tab = target; if (history.replaceState) history.replaceState(null, '', (state.lang === 'en' ? '?lang=en' : '') + (target === 'buy' ? '#buy' : '')); render();
      }
      return;
    }
    if (el.id === 'wadd') {
      var wf = document.getElementById('wfile');
      if (wf) wf.click();
      return;
    }
    if (el.id === 'wnext') {
      state.outfit = state.outfit + 1;
      render();
      return;
    }
    if (el.id === 'wclear') {
      if (window.confirm(T_().confirmClear)) {
        state.wardrobe = [];
        saveWardrobe([]);
        state.outfit = 0;
        render();
      }
      return;
    }
    if (el.hasAttribute('data-cat') && state.pending) {
      var cat = el.getAttribute('data-cat');
      var item = {
        id: 'w' + Date.now(),
        name: nameOf(state.pending.hex, state.lang),
        hex: state.pending.hex,
        thumb: state.pending.thumb,
        cat: cat
      };
      var next = state.wardrobe.concat([item]);
      var ok = saveWardrobe(next);
      state.wardrobe = next;
      state.pending = null;
      state.wmsg = ok ? T_().saved : T_().noStore;
      state.outfit = 0;
      render();
      return;
    }
    if (el.hasAttribute('data-del')) {
      var id = el.getAttribute('data-del');
      state.wardrobe = state.wardrobe.filter(function (x) { return x.id !== id; });
      saveWardrobe(state.wardrobe);
      render();
      return;
    }
    if (el.hasAttribute('data-sit')) {
      state.sit = el.getAttribute('data-sit');
      render();
      return;
    }
    if (el.hasAttribute('data-combo')) {
      state.base = el.getAttribute('data-combo');
      render();
      return;
    }
    if (el.hasAttribute('data-need')) {
      state.need = el.getAttribute('data-need');
      render();
      return;
    }
    if (el.hasAttribute('data-hex')) {
      state.base = el.getAttribute('data-hex');
      render();
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'wfile' && e.target.files && e.target.files[0]) {
      var wfile = e.target.files[0];
      state.wmsg = '';
      readPhoto(wfile, function (swatches, thumb) {
        state.pending = { hex: swatches[0].hex, thumb: thumb };
        render();
      }, function () {
        state.wmsg = T_().readerr;
        render();
      });
      e.target.value = '';
      return;
    }
    if (e.target && e.target.id === 'file' && e.target.files && e.target.files[0]) {
      var file = e.target.files[0];
      state.msg = '';
      readPhoto(file, function (swatches) {
        state.photo = swatches;
        state.base = swatches[0].hex;
        render();
      }, function () {
        state.msg = T_().readerr;
        render();
      });
    }
  });

  window.addEventListener('hashchange', function () {
    var h = (location.hash || '').replace('#', '');
    if (h === 'style' || h === 'buy' || h === 'stores' || h === 'wardrobe' || h === 'match') { state.tab = h; render(); }
  });

  var start = (location.hash || '').replace('#', '');
  var legacy = { wardrobe: '/lawn/wardrobe/', stores: '/lawn/stores/', style: '/lawn/style/', buy: '/lawn/style/#buy' };
  if (pageTab === 'match' && legacy[start]) { location.replace(legacy[start]); return; }
  try { if (localStorage.getItem('lawn.lang') === 'en' || /(^|[?&])lang=en/.test(location.search)) state.lang = 'en'; } catch (e) { if (/(^|[?&])lang=en/.test(location.search)) state.lang = 'en'; }
  if (/^need=/.test(start)) {
    state.need = start.slice(5);
    if (pageTab !== 'stores') { location.replace('/lawn/stores/#' + start); return; }
  }
  if (start === 'buy' && pageTab === 'style') state.tab = 'buy';
  else state.tab = pageTab;
  render();
})();
