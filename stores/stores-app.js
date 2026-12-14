(function(){
  'use strict';

  var ALL = (typeof STORES !== 'undefined' ? STORES : []).concat(typeof EXTRA_STORES !== 'undefined' ? EXTRA_STORES : []);
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n){ return String(n).replace(/[0-9]/g, function(d){ return AR[+d]; }); }
  function num(n){ return ar(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '٬')); }
  function pluralStores(n){
    if(n === 1) return 'متجر واحد';
    if(n === 2) return 'متجرين';
    if(n >= 3 && n <= 10) return ar(n) + ' متاجر';
    return ar(n) + ' متجر';
  }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function txt(o){ return o && (o.ar || o.en) ? (o.ar || o.en) : ''; }

  var GROUPS = {
    cat:   { label: 'الفئة',    all: 'الكل', opts: [['men','رجالي'],['women','حريمي'],['kids','أطفال']] },
    style: { label: 'النوع',    all: 'الكل', opts: [['casual','كاجوال'],['formal','رسمي'],['sport','رياضي']] },
    budget:{ label: 'الميزانية', all: 'الكل', opts: [['low','حتى ١٬٠٠٠ جنيه'],['mid','١٬٠٠٠–٣٬٠٠٠'],['high','فوق ٣٬٠٠٠']] },
    ships: { label: 'الشحن',    all: 'الكل', opts: [['yes','بيشحن لمصر']] }
  };
  var BUDGET = { low: [0, 1000], mid: [1000, 3000], high: [3000, Infinity] };

  var state = { cat: 'all', style: 'all', budget: 'all', ships: 'all' };
  var list = document.getElementById('list');
  var filters = document.getElementById('filters');
  var countEl = document.getElementById('count');
  var updatedEl = document.getElementById('updated');

  function meta(s){ return (typeof STORE_META !== 'undefined' && STORE_META[s.id]) || null; }

  function matches(s){
    var m = meta(s);
    if(!m) return false;
    if(state.cat !== 'all' && m.cats.indexOf(state.cat) === -1) return false;
    if(state.style !== 'all' && m.styles.indexOf(state.style) === -1) return false;
    if(state.budget !== 'all'){
      var b = BUDGET[state.budget];
      if(!(m.egp[0] <= b[1] && m.egp[1] >= b[0])) return false;
    }
    if(state.ships === 'yes' && m.ships !== 'yes') return false;
    return true;
  }

  function chips(){
    var html = '';
    Object.keys(GROUPS).forEach(function(key){
      var g = GROUPS[key];
      html += '<div class="fgroup"><span class="flabel">' + g.label + '</span>';
      html += '<button class="chip" data-k="' + key + '" data-v="all" aria-pressed="' + (state[key] === 'all') + '">' + g.all + '</button>';
      g.opts.forEach(function(o){
        html += '<button class="chip" data-k="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (state[key] === o[0]) + '">' + o[1] + '</button>';
      });
      html += '</div>';
    });
    filters.innerHTML = html;
  }

  function card(s){
    var m = meta(s);
    var shipCls = m.ships === 'yes' ? 'ok' : (m.ships === 'no' ? 'no' : 'maybe');
    var shipTxt = m.ships === 'yes' ? 'بيشحن لمصر' : (m.ships === 'no' ? 'مش بيشحن مصر' : 'شحن — أكد');
    var cats = m.cats.map(function(c){ return CAT_LABEL[c]; }).join(' · ');
    var styles = m.styles.map(function(c){ return STYLE_LABEL[c]; }).join(' · ');
    var used = s.group === 'second' ? '<span class="badge second">مستعمل</span>' : '';
    var url = m.url || (typeof storeUrl === 'function' ? storeUrl(s.id) : '#');
    return '<article class="store">' +
      '<div class="store-top"><div class="store-name">' + esc(s.name) + '</div>' +
        '<div class="badges">' + used + '<span class="badge ' + shipCls + '">' + shipTxt + '</span></div></div>' +
      '<p class="price"><b>من ' + num(m.egp[0]) + ' جنيه لـ ' + num(m.egp[1]) + ' جنيه</b> <span class="usd">(حوالي ' + num(m.usd[0]) + ' لـ ' + num(m.usd[1]) + ' دولار)</span></p>' +
      '<p class="cats">' + esc(cats) + ' — ' + esc(styles) + '</p>' +
      '<p class="ship">' + esc(txt(SHIP_NOTE[m.ships])) + '</p>' +
      '<details><summary>تفاصيل المتجر</summary>' +
        '<p><b>أحسن حاجة فيه:</b> ' + esc(txt(s.strong)) + '</p>' +
        '<p><b>إمتى أرخص:</b> ' + esc(txt(s.cheapest)) + '</p>' +
        '<p><b>مش مستاهل:</b> ' + esc(txt(s.waste)) + '</p>' +
        '<p><b>مصر:</b> ' + esc(txt(s.egypt && s.egypt.note)) + '</p>' +
      '</details>' +
      '<div class="store-foot"><span class="dom">' + esc(m.domain) + '</span>' +
        '<a class="go" href="' + esc(url) + '" target="_blank" rel="noopener">افتح المتجر</a></div>' +
    '</article>';
  }

  function render(){
    var RANK = { yes: 0, check: 1, no: 2 };
    var items = ALL.filter(matches).sort(function(a, b){
      var ma = meta(a), mb = meta(b);
      var d = RANK[ma.ships] - RANK[mb.ships];
      return d !== 0 ? d : ma.egp[0] - mb.egp[0];
    });
    countEl.textContent = items.length ? pluralStores(items.length) : 'مفيش متجر بالفلتر ده';
    list.innerHTML = items.map(card).join('') || '<p class="none">جرّب تشيل فلتر أو توسّع الميزانية.</p>';
    if(updatedEl && typeof PRICES_CHECKED !== 'undefined') updatedEl.textContent = PRICES_CHECKED.ar;
  }

  filters.addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if(!b) return;
    var k = b.getAttribute('data-k');
    state[k] = b.getAttribute('data-v');
    chips(); render();
  });

  chips(); render();
})();
