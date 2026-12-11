(function(){
  var G = {all:'الكل', egypt:'بيوصل مصر', intl:'شحن دولي', second:'مستعمل'},
      state = 'all',
      list = document.getElementById('list'),
      grp = document.getElementById('grp');
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function chips(){
    grp.innerHTML = Object.keys(G).map(function(k){
      var n = k==='all' ? STORES.length : STORES.filter(function(s){return s.group===k;}).length;
      return '<button class="chip" data-g="'+k+'" aria-pressed="'+(state===k)+'">'+G[k]+' ('+n+')</button>';
    }).join('');
  }
  function render(){
    var items = STORES.filter(function(s){ return state==='all' || s.group===state; });
    list.innerHTML = items.map(function(s){
      var cls = s.group==='intl' ? 'intl' : (s.group==='second' ? 'second' : '');
      return '<article class="store">'+
        '<div class="store-top"><div class="store-name">'+esc(s.name)+'</div><span class="badge '+cls+'">'+G[s.group]+'</span></div>'+
        '<p><b>أحسن حاجة فيه:</b> '+esc(s.strong.ar)+'</p>'+
        '<p><b>إمتى أرخص:</b> '+esc(s.cheapest.ar)+'</p>'+
        '<p><b>مش مستاهل:</b> '+esc(s.waste.ar)+'</p>'+
        '<p><b>مصر:</b> '+esc(s.egypt.note.ar)+'</p>'+
        '<a class="go" href="'+storeUrl(s.id)+'" target="_blank" rel="noopener">افتح المتجر</a>'+
      '</article>';
    }).join('');
  }
  grp.addEventListener('click', function(e){
    var b = e.target.closest('[data-g]'); if(!b) return;
    state = b.getAttribute('data-g'); chips(); render();
  });
  chips(); render();
})();
