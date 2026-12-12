var IMGV = '?v=31';
(function(){
  var SETS = {
    men:{pieces:PIECES, outfits:OUTFITS, types:TYPES, name:'رجالي'},
    women:{pieces:W_PIECES, outfits:W_OUTFITS, types:W_TYPES, name:'نسائي'},
    kids:{pieces:K_PIECES, outfits:K_OUTFITS, types:K_TYPES, name:'أطفالي'}
  };
  var aud='men', state='all', A=SETS.men, owned={}, byId={}, TYPE={};
  function key(){ return 'lawn-wardrobe-v2-'+aud; }
  function load(){
    owned={};
    try{ (JSON.parse(localStorage.getItem(key())||'[]')).forEach(function(id){ owned[id]=1; }); }catch(e){}
  }
  function save(){ try{ localStorage.setItem(key(), JSON.stringify(Object.keys(owned))); }catch(e){} }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function by(id){ return byId[id]; }
  function ph(p){ return '<div class="ph" style="background:'+p.hex+'"><img src="../img/'+p.id+'.webp'+IMGV+'" alt="'+esc(p.ar)+'" width="480" height="600" loading="lazy" decoding="async" onload="this.classList.add(\'in\')"></div>'; }

  function setAudience(a){
    aud=a; A=SETS[a]; byId={}; TYPE={};
    A.pieces.forEach(function(p){ byId[p.id]=p; });
    A.types.forEach(function(t){ TYPE[t.id]=t.ar; });
    state='all'; load();
    renderAud(); renderTypes(); renderGrid(); renderOutfits(); renderGaps();
  }
  function renderAud(){
    document.getElementById('aud').innerHTML = Object.keys(SETS).map(function(k){
      return '<button class="chip" data-aud="'+k+'" aria-pressed="'+(aud===k)+'">'+SETS[k].name+'</button>';
    }).join('');
  }
  function renderTypes(){
    var t=[{id:'all',ar:'الكل'}];
    A.types.forEach(function(x){ if(x.id!=='all') t.push(x); });
    document.getElementById('types').innerHTML = t.map(function(x){
      return '<button class="chip" data-t="'+x.id+'" aria-pressed="'+(state===x.id)+'">'+x.ar+'</button>';
    }).join('');
  }
  function renderGrid(){
    var list=A.pieces.filter(function(p){ return state==='all' || p.type===state; });
    document.getElementById('cnt').textContent = Object.keys(owned).length+' من '+A.pieces.length;
    document.getElementById('grid').innerHTML = list.map(function(p){
      return '<button class="card pick" data-p="'+p.id+'" aria-pressed="'+(!!owned[p.id])+'">'+ph(p)+
        '<span class="tick">'+(owned[p.id]?'✓':'+')+'</span>'+
        '<div class="meta"><div class="nm">'+esc(p.ar)+'</div><div class="sub">'+esc(p.cname)+'</div></div></button>';
    }).join('');
  }
  function renderOutfits(){
    var full=[], partial=[];
    A.outfits.forEach(function(o){
      var have=o.pieces.filter(function(id){return owned[id];}).length;
      if(have===o.pieces.length) full.push(o);
      else if(have>=Math.max(2,o.pieces.length-1)) partial.push(o);
    });
    document.getElementById('ocnt').textContent = full.length+' طقم كامل';
    document.getElementById('empty').hidden = full.length>0;
    var html = full.map(function(o){
      return '<article class="oc"><div class="oc-head"><div><div class="oc-title">'+esc(o.ar)+'</div><div class="oc-occ">'+esc(o.occ)+'</div></div>'+
        '<div class="oc-pal">'+o.pieces.map(function(id){var p=by(id);return '<i style="background:'+p.hex+'"></i>';}).join('')+'</div></div>'+
        '<div class="oc-strip">'+o.pieces.map(function(id){return ph(by(id));}).join('')+'</div>'+
        '<div class="oc-body"><p class="oc-why">'+esc(o.why)+'</p></div></article>';
    }).join('');
    html += partial.map(function(o){
      var miss=o.pieces.filter(function(id){return !owned[id];}).map(function(id){return by(id).ar;});
      return '<article class="oc"><div class="oc-head"><div><div class="oc-title">'+esc(o.ar)+'</div><div class="oc-occ">ناقصك: '+esc(miss.join('، '))+'</div></div></div>'+
        '<div class="oc-strip">'+o.pieces.map(function(id){return ph(by(id));}).join('')+'</div></article>';
    }).join('');
    document.getElementById('outfits').innerHTML=html;
  }
  function renderGaps(){
    var unlock={};
    A.outfits.forEach(function(o){
      var miss=o.pieces.filter(function(id){return !owned[id];});
      if(miss.length===1 && o.pieces.length-miss.length>=2) unlock[miss[0]]=(unlock[miss[0]]||0)+1;
    });
    var top=Object.keys(unlock).sort(function(a,b){return unlock[b]-unlock[a];}).slice(0,3);
    document.getElementById('gaps').innerHTML = top.length ? top.map(function(id){
      var p=by(id);
      return '<div class="st"><div class="st-pal"><i style="background:'+p.hex+';width:26px;height:26px"></i></div>'+
        '<div class="st-body"><div class="st-name">'+esc(p.ar)+'</div><p class="st-sub">بتفتح '+unlock[id]+' طقم مع اللي عندك</p>'+
        '<button class="st-btn" data-p="'+id+'">ضيفها لخزانتك</button></div></div>';
    }).join('') : '<p class="empty">علّم على شوية قطع الأول، وبعدها هقولك الناقص.</p>';
  }
  document.addEventListener('click', function(e){
    var b=e.target.closest('[data-p],[data-t],[data-aud]'); if(!b) return;
    if(b.hasAttribute('data-aud')){ setAudience(b.getAttribute('data-aud')); return; }
    if(b.hasAttribute('data-t')){ state=b.getAttribute('data-t'); renderTypes(); renderGrid(); return; }
    var id=b.getAttribute('data-p');
    if(owned[id]) delete owned[id]; else owned[id]=1;
    save(); renderGrid(); renderOutfits(); renderGaps();
  });
  setAudience('men');
})();
