var IMGV = '?v=31';
(function(){
  'use strict';
  var SETS = {
    men:   {pieces:PIECES,   outfits:OUTFITS,   styles:STYLES,   types:TYPES},
    women: {pieces:W_PIECES, outfits:W_OUTFITS, styles:W_STYLES, types:W_TYPES},
    kids:  {pieces:K_PIECES, outfits:K_OUTFITS, styles:K_STYLES, types:K_TYPES}
  };
  var NAMES = {men:'رجالي', women:'نسائي', kids:'أطفالي'};
  var state = {aud:'men', q:'', type:'all', style:'', color:''};
  var A = SETS.men, byId = {}, TYPE = {};

  function el(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function ph(p){
    return '<div class="ph" style="background:'+p.hex+'"><img src="img/'+p.id+'.webp'+IMGV+'" alt="'+esc(p.ar)+'" width="480" height="600" loading="lazy" decoding="async" onload="this.classList.add(\'in\')"></div>';
  }
  function swatch(hex){ return '<span class="sw" style="background:'+hex+'"></span>'; }
  function setAudience(a){
    state.aud=a; A=SETS[a]; byId={}; TYPE={};
    A.pieces.forEach(function(p){ byId[p.id]=p; });
    A.types.forEach(function(t){ TYPE[t.id]=t.ar; });
    state.type='all'; state.style=''; state.q=''; state.color='';
    el('q').value=''; el('clearQ').classList.remove('on');
    renderAud(); renderTypeChips(); renderStyleChips(); renderPieces(); renderOutfits(); renderStyles(); renderColorChips(); renderMatch();
    el('piecesEmpty').hidden = true;
  }

  function hsl(hex){
    var r=parseInt(hex.slice(1,3),16)/255, g=parseInt(hex.slice(3,5),16)/255, b=parseInt(hex.slice(5,7),16)/255;
    var mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn, h=0, s=0, l=(mx+mn)/2;
    if(d){ s = l>0.5 ? d/(2-mx-mn) : d/(mx+mn);
      if(mx===r) h=((g-b)/d+(g<b?6:0)); else if(mx===g) h=((b-r)/d+2); else h=((r-g)/d+4);
      h*=60; }
    return {h:h, s:s*100, l:l*100};
  }
  function reasonFor(a,b){
    var A1=hsl(a), B=hsl(b), dH=Math.abs(A1.h-B.h); if(dH>180) dH=360-dH;
    if(B.s<16 || B.l>86 || B.l<14) return 'محايد، بيسند اللون من غير ما ينافسه';
    if(A1.s<16 || A1.l>86 || A1.l<14) return 'اللون الغامق هنا هو اللي بيمشي على المحايد';
    if(dH<28 && Math.abs(A1.l-B.l)>10) return 'نفس العيلة بدرجة تانية، أسهل من لون متضاد';
    if(dH>150) return 'لون مكمّل، بيدي تباين قوي';
    if(dH<60) return 'لون قريب، الطقم بيبقى هادي';
    return 'لون بيكسر الطقم من غير ما يشدّ العين';
  }
  function scoreFor(a,b){
    var A1=hsl(a), B=hsl(b), dH=Math.abs(A1.h-B.h); if(dH>180) dH=360-dH;
    if(B.s<16 || B.l>86 || B.l<14) return 3;
    if(A1.s<16 || A1.l>86 || A1.l<14) return 2.8;
    if(dH<28 && Math.abs(A1.l-B.l)>10) return 2.6;
    if(dH>150) return 2.2;
    if(dH<60) return 1.8;
    return 1;
  }
  function matches(p){
    if(state.type!=='all' && p.type!==state.type) return false;
    if(state.style && p.styles.indexOf(state.style)<0) return false;
    if(state.q){
      var hay=(p.ar+' '+p.cname+' '+TYPE[p.type]+' '+p.note).toLowerCase();
      var words=state.q.toLowerCase().trim().split(/\s+/);
      for(var i=0;i<words.length;i++){ if(hay.indexOf(words[i])<0) return false; }
    }
    return true;
  }

  function renderAud(){
    el('aud').innerHTML = Object.keys(NAMES).map(function(k){
      return '<button class="chip" data-aud="'+k+'" aria-pressed="'+(state.aud===k)+'">'+NAMES[k]+'</button>';
    }).join('');
  }
  function renderTypeChips(){
    el('typeChips').innerHTML = A.types.map(function(t){
      return '<button class="chip" data-type="'+t.id+'" aria-pressed="'+(state.type===t.id)+'">'+t.ar+'</button>';
    }).join('');
  }
  function renderStyleChips(){
    el('styleChips').innerHTML = A.styles.map(function(s){
      return '<button class="chip dotchip" data-style="'+s.id+'" aria-pressed="'+(state.style===s.id)+'">'+s.ar+'<span class="sw" style="background:'+s.hex[0]+'"></span></button>';
    }).join('');
  }
  function renderPieces(){
    var list = A.pieces.filter(matches);
    el('piecesCount').textContent = list.length + ' قطعة';
    el('piecesGrid').innerHTML = list.map(function(p){
      return '<button class="card" data-piece="'+p.id+'">'+ph(p)+'<div class="meta"><div class="nm">'+esc(p.ar)+'</div>'+
             '<div class="sub">'+swatch(p.hex)+esc(p.cname)+' · '+TYPE[p.type]+'</div></div></button>';
    }).join('');
    el('piecesEmpty').hidden = list.length>0;
  }
  function renderOutfits(){
    var list = A.outfits.filter(function(o){ return !state.style || o.styles.indexOf(state.style)>=0; });
    el('outfitsCount').textContent = list.length + ' طقم';
    el('outfitsList').innerHTML = list.map(function(o){
      var ps=o.pieces.map(function(id){ return byId[id]; }).filter(Boolean);
      return '<article class="oc"><div class="oc-head"><div><div class="oc-title">'+esc(o.ar)+'</div><div class="oc-occ">'+esc(o.occ)+'</div></div>'+
        '<div class="oc-pal">'+ps.map(function(p){return '<i style="background:'+p.hex+'"></i>';}).join('')+'</div></div>'+
        '<div class="oc-strip">'+ps.map(ph).join('')+'</div>'+
        '<div class="oc-body"><p class="oc-why">'+esc(o.why)+'</p>'+
        '<div class="oc-pieces">'+ps.map(function(p){return '<button class="tagpiece" data-piece="'+p.id+'">'+esc(p.ar)+'</button>';}).join('')+'</div></div></article>';
    }).join('');
  }
  function renderStyles(){
    el('stylesList').innerHTML = A.styles.map(function(s){
      return '<div class="st"><div class="st-pal">'+s.hex.map(function(h){return '<i style="background:'+h+'"></i>';}).join('')+'</div>'+
        '<div class="st-body"><div class="st-name">'+esc(s.ar)+'<span class="st-tag">'+esc(s.tag)+'</span></div>'+
        '<p class="st-sub">'+esc(s.sub)+'</p>'+
        '<button class="st-btn" data-style-jump="'+s.id+'">شوف قطعه وأطقمه</button></div></div>';
    }).join('');
  }
  var COLORS=[{hex:'#FFFFFF',n:'أبيض'},{hex:'#1C1C1E',n:'أسود'},{hex:'#2B3A55',n:'كحلي'},{hex:'#CBB08A',n:'بيج'},{hex:'#8E8E8E',n:'رمادي'},{hex:'#6B4429',n:'بني'},{hex:'#7B1E28',n:'نبيتي'},{hex:'#24483C',n:'زيتي'}];
  function renderColorChips(){
    el('colorChips').innerHTML = COLORS.map(function(c){
      return '<button class="chip dotchip" data-color="'+c.hex+'" aria-pressed="'+(state.color===c.hex)+'">'+c.n+'<span class="sw" style="background:'+c.hex+'"></span></button>';
    }).join('');
  }
  function renderMatch(){
    if(!state.color){ el('matchGrid').innerHTML=''; return; }
    var ranked=A.pieces.map(function(p){ return {p:p,s:scoreFor(state.color,p.hex)}; }).sort(function(a,b){return b.s-a.s;}).slice(0,6);
    el('matchGrid').innerHTML = ranked.map(function(r){
      return '<button class="card" data-piece="'+r.p.id+'">'+ph(r.p)+'<div class="meta"><div class="nm">'+esc(r.p.ar)+'</div>'+
        '<div class="sub" style="display:block;line-height:1.5">'+esc(reasonFor(state.color,r.p.hex))+'</div></div></button>';
    }).join('');
  }

  function goesWith(id){
    var count={};
    A.outfits.forEach(function(o){ if(o.pieces.indexOf(id)<0) return; o.pieces.forEach(function(x){ if(x!==id) count[x]=(count[x]||0)+1; }); });
    return Object.keys(count).sort(function(a,b){return count[b]-count[a];}).slice(0,3).map(function(x){return byId[x];}).filter(Boolean);
  }
  function openPiece(id){
    var p=byId[id]; if(!p) return;
    var mates=goesWith(id), outs=A.outfits.filter(function(o){return o.pieces.indexOf(id)>=0;}).slice(0,4);
    el('sheetBody').innerHTML =
      '<div class="sheet-hero"><img src="img/'+p.id+'.webp'+IMGV+'" alt="'+esc(p.ar)+'" width="480" height="600" decoding="async"></div>'+
      '<h3>'+esc(p.ar)+'</h3><p class="row">'+esc(p.cname)+' · '+TYPE[p.type]+' · '+esc(p.note)+(p.age?' · '+esc(p.age)+' سنة':'')+'</p>'+
      (mates.length?'<div class="block-t">بيتلبس مع</div><div class="mini">'+mates.map(function(m){
        return '<div><div class="ph" style="background:'+m.hex+'"><img src="img/'+m.id+'.webp'+IMGV+'" alt="'+esc(m.ar)+'" loading="lazy" decoding="async"></div><span class="lb">'+esc(m.ar)+'</span></div>';
      }).join('')+'</div>':'')+
      (outs.length?'<div class="block-t">أطقم فيها القطعة دي</div><div class="oc-pieces">'+outs.map(function(o){
        return '<span class="tagpiece">'+esc(o.ar)+' · '+esc(o.occ)+'</span>';
      }).join('')+'</div>':'');
    el('sheet').hidden=false; document.body.style.overflow='hidden';
  }
  function closeSheet(){ el('sheet').hidden=true; document.body.style.overflow=''; }

  document.addEventListener('click', function(e){
    var t=e.target.closest('[data-piece],[data-type],[data-style],[data-style-jump],[data-color],[data-aud],[data-close]');
    if(!t) return;
    if(t.hasAttribute('data-close')){ closeSheet(); return; }
    if(t.hasAttribute('data-piece')){ openPiece(t.getAttribute('data-piece')); return; }
    if(t.hasAttribute('data-aud')){ setAudience(t.getAttribute('data-aud')); return; }
    if(t.hasAttribute('data-type')){ state.type=t.getAttribute('data-type'); renderTypeChips(); renderPieces(); return; }
    if(t.hasAttribute('data-style')){
      var s=t.getAttribute('data-style'); state.style=(state.style===s?'':s);
      renderStyleChips(); renderPieces(); renderOutfits(); return;
    }
    if(t.hasAttribute('data-style-jump')){
      state.style=t.getAttribute('data-style-jump'); state.q=''; el('q').value='';
      renderStyleChips(); renderPieces(); renderOutfits();
      el('pieces').scrollIntoView({behavior:'smooth',block:'start'}); return;
    }
    if(t.hasAttribute('data-color')){ state.color=t.getAttribute('data-color'); renderColorChips(); renderMatch(); return; }
  });
  var timer;
  el('q').addEventListener('input', function(e){
    clearTimeout(timer);
    var v=e.target.value;
    el('clearQ').classList.toggle('on', !!v);
    timer=setTimeout(function(){ state.q=v; renderPieces(); },120);
  });
  el('clearQ').addEventListener('click', function(){
    el('q').value=''; el('clearQ').classList.remove('on'); state.q=''; renderPieces(); el('q').focus();
  });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') closeSheet(); });

  setAudience('men');
})();
