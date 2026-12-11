/* ---------- palette ---------- */
var PALETTE = [
  {hex:'#FFFFFF', ar:'أبيض', en:'White', g:'n', f:'neu'},
  {hex:'#F7F4EF', ar:'أوف وايت', en:'Off-white', g:'n', f:'neu'},
  {hex:'#EFE3CE', ar:'كريمي', en:'Cream', g:'n', f:'neu'},
  {hex:'#E8DCC8', ar:'عاجي', en:'Ivory', g:'n', f:'neu'},
  {hex:'#E5D5C0', ar:'بيج رملي', en:'Sand', g:'n', f:'neu'},
  {hex:'#D9C3A5', ar:'بيج', en:'Beige', g:'n', f:'neu'},
  {hex:'#C9B79C', ar:'كاكي فاتح', en:'Light khaki', g:'n', f:'neu'},
  {hex:'#B89B72', ar:'رملي غامق', en:'Deep sand', g:'n', f:'neu'},
  {hex:'#D8C3B4', ar:'بيج وردي', en:'Rosy beige', g:'n', f:'neu'},
  {hex:'#C9C9C9', ar:'رمادي فاتح', en:'Light gray', g:'n', f:'neu'},
  {hex:'#A8A8A8', ar:'رمادي متوسط', en:'Mid gray', g:'n', f:'neu'},
  {hex:'#8E8E8E', ar:'رمادي', en:'Gray', g:'n', f:'neu'},
  {hex:'#4F4F4F', ar:'رمادي غامق', en:'Charcoal', g:'n', f:'neu'},
  {hex:'#3A3A3C', ar:'جرافيت', en:'Graphite', g:'n', f:'neu'},
  {hex:'#1A1A1A', ar:'أسود', en:'Black', g:'n', f:'neu'},
  {hex:'#6B4A2F', ar:'بني', en:'Brown', g:'n', f:'neu'},
  {hex:'#3E2A1C', ar:'بني غامق', en:'Dark brown', g:'n', f:'neu'},
  {hex:'#1F2A44', ar:'كحلي', en:'Navy', g:'n', f:'neu'},
  {hex:'#34506B', ar:'أزرق بحري', en:'Slate blue', g:'n', f:'neu'},
  {hex:'#6E8CA0', ar:'أزرق دخاني', en:'Dusty blue', g:'n', f:'neu'},
  {hex:'#C8D2DA', ar:'رمادي مزرق', en:'Blue gray', g:'n', f:'neu'},

  {hex:'#C1663F', ar:'تيراكوتا', en:'Terracotta', g:'w', f:'earth'},
  {hex:'#A9805B', ar:'طيني', en:'Clay', g:'w', f:'earth'},
  {hex:'#9C4A2A', ar:'صدئ', en:'Rust', g:'w', f:'earth'},
  {hex:'#C58B2B', ar:'عسلي', en:'Honey', g:'w', f:'earth'},
  {hex:'#B07A4A', ar:'كراميل', en:'Caramel', g:'w', f:'earth'},
  {hex:'#5A3A28', ar:'قهوي', en:'Coffee', g:'w', f:'earth'},
  {hex:'#A98C63', ar:'بيج غامق', en:'Deep beige', g:'w', f:'earth'},
  {hex:'#7A4A2B', ar:'بني محروق', en:'Burnt umber', g:'w', f:'earth'},
  {hex:'#4F5A2E', ar:'زيتوني غامق', en:'Deep olive', g:'c', f:'earth'},
  {hex:'#6B7A3A', ar:'زيتي', en:'Olive', g:'c', f:'earth'},

  {hex:'#C0392B', ar:'أحمر', en:'Red', g:'w', f:'warm'},
  {hex:'#D2452F', ar:'طماطم', en:'Tomato', g:'w', f:'warm'},
  {hex:'#A32035', ar:'كرزي', en:'Cherry', g:'w', f:'warm'},
  {hex:'#7B1E28', ar:'نبيتي', en:'Burgundy', g:'w', f:'warm'},
  {hex:'#B5563C', ar:'طوبي', en:'Brick', g:'w', f:'warm'},
  {hex:'#A9744F', ar:'نحاسي', en:'Copper', g:'w', f:'warm'},
  {hex:'#E07B39', ar:'برتقالي', en:'Orange', g:'w', f:'warm'},
  {hex:'#C25A28', ar:'برتقالي محروق', en:'Burnt orange', g:'w', f:'warm'},
  {hex:'#C9A227', ar:'خردلي', en:'Mustard', g:'w', f:'warm'},
  {hex:'#C8A15A', ar:'ذهبي', en:'Gold', g:'w', f:'warm'},
  {hex:'#E8C33A', ar:'أصفر', en:'Yellow', g:'w', f:'warm'},
  {hex:'#D9E04B', ar:'أصفر ليموني', en:'Chartreuse', g:'w', f:'warm'},
  {hex:'#E2725B', ar:'مرجاني', en:'Coral', g:'w', f:'warm'},
  {hex:'#E8A87C', ar:'خوخي', en:'Peach', g:'w', f:'warm'},
  {hex:'#D98C8C', ar:'روز', en:'Dusty rose', g:'w', f:'warm'},
  {hex:'#F0C9CE', ar:'بمبي فاتح', en:'Pale pink', g:'w', f:'warm'},

  {hex:'#2A4C8F', ar:'أزرق ملكي', en:'Royal blue', g:'c', f:'cool'},
  {hex:'#7FA8D9', ar:'أزرق فاتح', en:'Light blue', g:'c', f:'cool'},
  {hex:'#A9CCE3', ar:'أزرق سماوي', en:'Sky blue', g:'c', f:'cool'},
  {hex:'#2E5F73', ar:'أزرق بترولي', en:'Petrol blue', g:'c', f:'cool'},
  {hex:'#2FA5A0', ar:'تركواز', en:'Turquoise', g:'c', f:'cool'},
  {hex:'#1C7C7C', ar:'تركواز غامق', en:'Deep teal', g:'c', f:'cool'},
  {hex:'#3AB0A2', ar:'فيروزي', en:'Turquoise green', g:'c', f:'cool'},
  {hex:'#9FD8CB', ar:'نعناعي', en:'Mint', g:'c', f:'cool'},
  {hex:'#1F7A5C', ar:'أخضر زمردي', en:'Emerald', g:'c', f:'cool'},
  {hex:'#24483C', ar:'أخضر غامق', en:'Forest', g:'c', f:'cool'},
  {hex:'#7FA650', ar:'أخضر تفاحي', en:'Apple green', g:'c', f:'cool'},
  {hex:'#A8C686', ar:'أخضر فاتح', en:'Sage', g:'c', f:'cool'},
  {hex:'#5B3E8E', ar:'بنفسجي', en:'Purple', g:'c', f:'cool'},
  {hex:'#7B3FA0', ar:'أرجواني', en:'Violet', g:'c', f:'cool'},
  {hex:'#7A6E93', ar:'موف', en:'Mauve', g:'c', f:'cool'},
  {hex:'#B9A7D6', ar:'لافندر', en:'Lavender', g:'c', f:'cool'},
  {hex:'#3B4C7A', ar:'نيلي', en:'Indigo', g:'c', f:'cool'},
  {hex:'#B0347A', ar:'فوشيا', en:'Fuchsia', g:'c', f:'cool'},
  {hex:'#C7CBD1', ar:'فضي', en:'Silver', g:'c', f:'cool'},

  {hex:'#8E1F35', ar:'ياقوتي', en:'Ruby', g:'w', f:'jewel'},
  {hex:'#5C1220', ar:'نبيتي غامق', en:'Deep burgundy', g:'w', f:'jewel'},
  {hex:'#1F3A6E', ar:'سفيري', en:'Sapphire', g:'c', f:'jewel'},
  {hex:'#101B2E', ar:'كحلي غامق', en:'Midnight navy', g:'n', f:'jewel'},
  {hex:'#0E5A44', ar:'زمردي غامق', en:'Deep emerald', g:'c', f:'jewel'},
  {hex:'#134E4A', ar:'أخضر بترولي', en:'Pine teal', g:'c', f:'jewel'},
  {hex:'#5B2E6E', ar:'أميثيست', en:'Amethyst', g:'c', f:'jewel'},
  {hex:'#8E1A5A', ar:'فوشيا غامق', en:'Deep fuchsia', g:'c', f:'jewel'},

  {hex:'#F3D3D6', ar:'بمبي بودرة', en:'Powder pink', g:'w', f:'pastel'},
  {hex:'#F7D3B8', ar:'خوخي فاتح', en:'Pale peach', g:'w', f:'pastel'},
  {hex:'#F2EFA8', ar:'ليموني فاتح', en:'Pale lemon', g:'w', f:'pastel'},
  {hex:'#CDEBDD', ar:'نعناعي فاتح', en:'Pale mint', g:'c', f:'pastel'},
  {hex:'#CFE4F2', ar:'سماوي فاتح', en:'Pale sky', g:'c', f:'pastel'},
  {hex:'#DED3F0', ar:'لافندر فاتح', en:'Pale lavender', g:'c', f:'pastel'},
  {hex:'#DCE8CF', ar:'أخضر فاتح جدًا', en:'Pale sage', g:'c', f:'pastel'}
];

/* ---------- color math ---------- */
function hexToRgb(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function rgbToHex(r,g,b){function f(v){v=Math.max(0,Math.min(255,Math.round(v))).toString(16);return v.length<2?'0'+v:v;}return ('#'+f(r)+f(g)+f(b)).toUpperCase();}
function rgbToHsl(r,g,b){
  r/=255;g/=255;b/=255;
  var max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2,h=0,s=0;
  if(max!==min){
    var d=max-min;
    s=l>0.5?d/(2-max-min):d/(max+min);
    if(max===r)h=((g-b)/d+(g<b?6:0))*60;
    else if(max===g)h=((b-r)/d+2)*60;
    else h=((r-g)/d+4)*60;
  }
  return {h:Math.round(h),s:Math.round(s*100),l:Math.round(l*100)};
}
function hslToHex(h,s,l){
  h=((h%360)+360)%360;s=Math.max(0,Math.min(100,s))/100;l=Math.max(0,Math.min(100,l))/100;
  var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(((h/60)%2)-1)),m=l-c/2,r=0,g=0,b=0;
  if(h<60){r=c;g=x;}else if(h<120){r=x;g=c;}else if(h<180){g=c;b=x;}
  else if(h<240){g=x;b=c;}else if(h<300){r=x;b=c;}else{r=c;b=x;}
  return rgbToHex((r+m)*255,(g+m)*255,(b+m)*255);
}
function hslOf(hex){var c=hexToRgb(hex);return rgbToHsl(c[0],c[1],c[2]);}
function luminance(hex){
  var c=hexToRgb(hex).map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});
  return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];
}
function readableOn(hex){return luminance(hex)>0.45?'#1d181a':'#ffffff';}
function contrastRatio(a,b){var x=luminance(a),y=luminance(b),hi=Math.max(x,y),lo=Math.min(x,y);return Math.round(((hi+0.05)/(lo+0.05))*10)/10;}
function hueDistance(a,b){var d=Math.abs(a-b)%360;return d>180?360-d:d;}

var HUE_AR=[{u:10,n:'أحمر'},{u:25,n:'طوبي'},{u:45,n:'برتقالي'},{u:62,n:'خردلي'},{u:72,n:'أصفر'},{u:90,n:'أخضر ليموني'},{u:150,n:'أخضر'},{u:175,n:'أخضر مزرق'},{u:195,n:'تركواز'},{u:230,n:'أزرق'},{u:250,n:'نيلي'},{u:280,n:'بنفسجي'},{u:310,n:'أرجواني'},{u:335,n:'فوشيا'},{u:361,n:'بمبي'}];
var HUE_EN=[{u:10,n:'red'},{u:25,n:'brick'},{u:45,n:'orange'},{u:62,n:'mustard'},{u:72,n:'yellow'},{u:90,n:'lime'},{u:150,n:'green'},{u:175,n:'teal'},{u:195,n:'turquoise'},{u:230,n:'blue'},{u:250,n:'indigo'},{u:280,n:'violet'},{u:310,n:'purple'},{u:335,n:'magenta'},{u:361,n:'pink'}];

function describe(hex,lang){
  var c=hslOf(hex),h=c.h,s=c.s,l=c.l;
  if(s<10){
    if(lang==='en'){
      if(l>95)return 'white'; if(l>88)return 'off-white'; if(l>70)return 'light gray';
      if(l>45)return 'gray'; if(l>18)return 'dark gray'; return 'black';
    }
    if(l>95)return 'أبيض'; if(l>88)return 'أوف وايت'; if(l>70)return 'رمادي فاتح';
    if(l>45)return 'رمادي'; if(l>18)return 'رمادي غامق'; return 'أسود';
  }
  if(l>=80&&s<30){
    if(lang==='en')return (h>=18&&h<=70)?'cream':'off-white';
    return (h>=18&&h<=70)?'كريمي':'أوف وايت';
  }
  var tone='';
  if(l>78)tone=lang==='en'?'very light':'فاتح جدًا';
  else if(l>62)tone=lang==='en'?'light':'فاتح';
  else if(l<26)tone=lang==='en'?'very deep':'غامق جدًا';
  else if(l<40)tone=lang==='en'?'deep':'غامق';
  if(h>=30&&h<=65&&s<45&&l<62)return lang==='en'?(tone?tone+' khaki':'khaki'):(tone?'خاكي '+tone:'خاكي');
  if(h>=300&&h<=345&&l<48)return lang==='en'?(tone?tone+' plum':'plum'):(tone?'برقوقي '+tone:'برقوقي');
  var words=lang==='en'?HUE_EN:HUE_AR, hue=words[words.length-1];
  for(var i=0;i<words.length;i++){ if(h<words[i].u){hue=words[i];break;} }
  if(s<28)return lang==='en'?(tone?(tone+' '+hue.n):('muted '+hue.n)):(tone?(hue.n+' '+tone):(hue.n+' مطفي'));
  if(s<55)return lang==='en'?(tone?(tone+' '+hue.n):('soft '+hue.n)):(tone?(hue.n+' '+tone):(hue.n+' هادي'));
  return lang==='en'?(tone?(tone+' '+hue.n):hue.n):(tone?(hue.n+' '+tone):hue.n);
}
function nearestNamed(hex,limit){
  var max=limit||16;
  var t=hslOf(hex),best=null,bestScore=1e9;
  for(var i=0;i<PALETTE.length;i++){
    var p=PALETTE[i],c=hslOf(p.hex);
    var hueWeight=Math.min(t.s,c.s)/100;
    var score=Math.abs(t.l-c.l)*1.1+Math.abs(t.s-c.s)*0.9+hueDistance(t.h,c.h)*hueWeight*1.4;
    if(score<bestScore){bestScore=score;best=p;}
  }
  return bestScore<max?best:null;
}
function nameOf(hex,lang){
  var n=nearestNamed(hex);
  if(n)return lang==='en'?n.en:n.ar;
  var loose=nearestNamed(hex,26);
  if(loose)return lang==='en'?loose.en:loose.ar;
  return describe(hex,lang);
}

/* ---------- harmony ---------- */
function tone(baseL){ if(baseL>=60)return Math.max(38,baseL-26); if(baseL<=35)return Math.min(58,baseL+26); return baseL; }
function wearable(h,s,baseL,satScale,lightShift){
  satScale=satScale||1; lightShift=lightShift||0;
  var s2=Math.min(46,Math.max(24,s*satScale));
  var l2=Math.min(66,Math.max(24,tone(baseL)+lightShift));
  return hslToHex(h,s2,l2);
}
function anchorFor(c){ if(c.l>66)return hslToHex(30,12,30); if(c.l<38)return hslToHex(36,22,88); return hslToHex(34,16,22); }

var REASON={
  warm:{ar:'لون دافي واحد بيحوّل المحايد من «لبس عادي» لإطلالة ليها دفء. الطوبي والنحاسي والخردلي بيلعبوا الدور ده أحسن من غيرهم.',en:'One warm color stops a neutral outfit from looking plain. Brick, copper and mustard do this best.'},
  cool:{ar:'البارد بيدي إحساس نضيف وهادي. الكحلي والأخضر الزمردي أسهل اختيارين مع المحايدات الفاتحة.',en:'A cool color reads clean and calm. Navy and emerald are the easiest pairings with light neutrals.'},
  greenish:{ar:'الأخضر المطفي بيشتغل زي المحايد بس بإحساس أغلى. آمن مع البيج والرمادي والأوف وايت.',en:'A muted green behaves like a neutral but looks more expensive. Safe with beige, gray and off-white.'},
  deeper:{ar:'نفس اللون بدرجة أغمق بيخلق تباين من غير ما تدخّل لون جديد. أسهل طريقة إن الإطلالة تبان مترتبة.',en:'The same color one step darker adds contrast without introducing anything new. The easiest way to look put together.'},
  comp:{ar:'اللون المقابل على عجلة الألوان. بيشتغل أحسن لما واحد من اللونين يبقى سادة والتاني نقش صغير، أو لما واحد منهم يبقى لمسة صغيرة مش قطعة كاملة.',en:'The opposite color on the wheel. It works best when one of the two is plain and the other a small pattern, or when one is a small accent rather than a full piece.'},
  split:{ar:'نسخة أهدى من المكمّل: نفس قوة التباين من غير ما اللونين يبقوا متضادين بشكل صريح. أنسب لو اللون الأساسي غامق.',en:'A calmer version of the complement: the same contrast without an outright clash. Better when your base color is dark.'},
  near:{ar:'لون جار على العجلة. أسهل مزيج يبان مدروس، والفرق في الدرجة هو اللي بيعمل العمق بدل ما تعمل صدمة لون.',en:'The neighbor on the wheel. The easiest combination that looks deliberate: the step between shades does the work instead of a clash.'},
  tri:{ar:'تلات ألوان على مسافات متساوية. استخدم التالت في إكسسوار أو قطعة صغيرة بس، لو دخل كقطعة كبيرة الإطلالة بتتقل.',en:'Three colors spaced evenly apart. Keep the third one to an accessory or a small piece; as a large piece it drags the outfit down.'},
  mono:{ar:'نفس اللون بدرجة تانية. مضمون، ونضيف، وبيبان غالي لو القماشين مختلفين في الخامة (قطن مع صوف، أو حرير مع جبردين).',en:'The same color in another shade. Safe, clean, and it looks expensive when the two fabrics differ: cotton with wool, silk with gabardine.'}
};

function analyze(hex,lang){
  var c=hslOf(hex), neutral=c.s<12;
  var family=neutral?'n':(c.h<70||c.h>=340?'w':(c.h<170?'g':'c'));
  var depth=c.l>65?'light':(c.l<38?'deep':'mid');
  var strength=c.s<15?'quiet':(c.s<45?'medium':'strong');
  var partners=[];
  if(neutral){
    partners.push({hex:hslToHex(18,52,c.l>60?48:40),kind:'warm'});
    partners.push({hex:hslToHex(212,46,c.l>60?34:28),kind:'cool'});
    partners.push({hex:hslToHex(150,26,46),kind:'greenish'});
    partners.push({hex:hslToHex(c.h,Math.max(c.s,6),Math.max(14,c.l-32)),kind:'deeper'});
  }else{
    partners.push({hex:wearable(c.h+180,c.s,c.l,1,-4),kind:'comp'});
    partners.push({hex:wearable(c.h+150,c.s,c.l,0.8,2),kind:'split'});
    partners.push({hex:wearable(c.h+28,c.s,c.l,0.95,8),kind:'near'});
    partners.push({hex:wearable(c.h+120,c.s,c.l,0.7,-8),kind:'tri'});
    partners.push({hex:hslToHex(c.h,Math.max(c.s,10),c.l>50?c.l-30:c.l+26),kind:'mono'});
  }
  var seen={};
  partners=partners.map(function(p){
    var label=nameOf(p.hex,lang);
    if(seen[label]){
      var alt=describe(p.hex,lang);
      if(!seen[alt]){ label=alt; }
      else {
        var lp=hslOf(p.hex), word=(lp.l>50?'فاتح':'غامق');
        if(lang==='en')word=(lp.l>50?'lighter':'deeper');
        var cand=label+' '+word;
        label=seen[cand]?cand+' '+p.hex:cand;
      }
    }
    seen[label]=true;
    return {hex:p.hex,name:label,kind:p.kind};
  });
  var anchorHex=anchorFor(c);
  var partner=partners[0];
  var accentHex=neutral?hslToHex(18,58,48):hslToHex(c.h+160,58,50);
  var ratio=contrastRatio(hex,partner.hex);
  var level=ratio<1.6?'low':(ratio<4?'mid':'high');
  return {
    hex:hex, name:nameOf(hex,lang), hsl:c, family:family, depth:depth, strength:strength,
    partners:partners,
    outfit:[
      {label:'base',hex:hex,name:nameOf(hex,lang),share:60,icon:'top'},
      {label:'second',hex:partner.hex,name:partner.name,share:30,icon:'bottom'},
      {label:'accent',hex:accentHex,name:nameOf(accentHex,lang),share:10,icon:'bag'}
    ],
    anchor:{hex:anchorHex,name:nameOf(anchorHex,lang)},
    contrast:{level:level,ratio:ratio},
    neutral:neutral, light:c.l>65, dark:c.l<38, vivid:c.s>55
  };
}

/* ---------- text ---------- */
var T={
  ar:{
    brand:'لون',
    tabs:{match:'المطابقة',wardrobe:'خزانتي',style:'الاستايل',buy:'الشراء',stores:'المتاجر'},
    h1w:'إزاي أعمل طقم من الهدوم اللي عندي؟',
    leadw:'صوّر الهدوم اللي عندك فعلًا، والتطبيق يطلّع لك طقم منها بنفس قاعدة ٦٠/٣٠/١٠ وبنفس الأسباب. كل حاجة بتتخزن على جهازك، مفيش حساب ولا رفع لأي مكان.',
    addPiece:'أضف قطعة للخزانة',
    addHint:'صورة واحدة واضحة للقطعة. بنحفظ نسخة صغيرة عشان تاخد مساحة قليلة على الموبايل.',
    pickCat:'القطعة دي إيه؟',
    cat:{top:'قطعة فوق',bottom:'قطعة تحت',shoes:'جزمة',outer:'جاكيت أو طبقة',acc:'إكسسوار'},
    saved:'اتحفظت في خزانتك',
    full:'الخزانة امتلت. امسح قطعة قديمة عشان تضيف جديدة.',
    noStore:'المتصفح مش بيسمح بالتخزين هنا، فالخزانة هتفضل في الصفحة دي بس.',
    emptyTitle:'خزانتك فاضية لسه',
    emptyBody:'أول قطعة تضيفها هنبني منها طقم كامل. لحد ساعتها، ده مثال من اللون اللي في تاب المطابقة:',
    example:'مثال',
    outfitN:'طقم من خزانتك',
    another:'طقم تاني',
    why1:'الأساس',
    why2:'مع',
    why3:'ولمسة',
    addBottom:'ضيف قطعة تحت (بنطلون أو جيبة) عشان نكمّل الطقم من عندك.',
    addTop:'ضيف قطعة فوق عشان نبدأ نبني من خزانتك.',
    count:'قطعة في الخزانة',
    remove:'امسح',
    clear:'امسح الخزانة كلها',
    confirmClear:'متأكد؟ الخزانة هتتمسح من الجهاز.',
    lowres:'الصورة صغيرة أوي، جرّب تصوّر تاني في نور أحسن.',
    pairRules:{neutral:'محايد مع أي حاجة',near:'لون جار: نفس العيلة بدرجة تانية',comp:'مكمّل: تباين واضح بس متوازن',same:'نفس العائلة اللونية',safe:'تباين هادي وآمن'},
    storeMsg:'الخزانة محفوظة على جهازك',
    h1match:'إزاي أنسّق ألوان لبسي؟',
    leadmatch:'التطبيق بيقرا لون القطعة، ويطلع لك الألوان اللي تنسّق معاها وليه، وإزاي تلبسها كاملة. الصورة بتتقري جوه متصفحك ومش بتطلع من جهازك.',
    step1:'١. القطعة', step1lead:'ارفع صورة واضحة للقطعة، أو اختار اللون بنفسك.',
    upload:'ارفع صورة القطعة',
    uploadhint:'صورة واحدة واضحة على خلفية سادة بتدي أدق نتيجة.',
    found:'الألوان دي من نص الصورة، والنسبة جنب كل لون هي قد إيه هو موجود.',
    picker:'أو اختار اللون بنفسك',
    readerr:'المتصفح مش قادر يقرا الصورة دي. اختار اللون من العيّنات، والنتيجة هي هي.',
    gneutral:'محايدات', gwarm:'دافية', gcool:'باردة',
    step2:'٢. اللون اللي اخترته', fam:'العيلة', dep:'الدرجة', str:'القوة',
    famW:'دافي', famC:'بارد', famN:'محايد', famG:'أخضر',
    depL:'فاتح', depM:'وسط', depD:'غامق', strQ:'هادي', strM:'متوسط', strS:'قوي',
    step3:'٣. إيه يليق معاه', step3lead:'الألوان دي محسوبة من عجلة الألوان على اللون اللي فوق، ومع كل واحد السبب في إنه بيشتغل.',
    tryit:'جرّبه كأساس',
    kind:{comp:'مكمّل',split:'مكمّل مقسوم',near:'متجاور',tri:'ثلاثي',mono:'نفس العيلة',warm:'دافي',cool:'بارد',greenish:'أخضر هادي',deeper:'درجة أغمق'},
    step4:'٤. إطلالة كاملة', step4lead:'توزيع ٦٠ / ٣٠ / ١٠ على القطع. النسب دي هي اللي بتخلي الإطلالة تبان مقصودة مش متراكمة.',
    pieceBase:'القطعة الأساسية', pieceSecond:'القطعة التانية', pieceAccent:'اللمسة',
    anchorLabel:'المحايد اللي يربط الإطلالة:',
    contrast:{low:'تباين منخفض',mid:'تباين متوسط',high:'تباين عالي'},
    contrastNote:{
      low:'التباين قليل، فالإطلالة هادية ومترتبة. عشان ميبقاش شكلها مسطح، خلّي الخامتين مختلفين (قطن مع كتان، أو صوف مع حرير) وأضف حزام أو ساعة.',
      mid:'أحسن تباين للاستخدام اليومي: الفرق واضح من غير ما يبقى صارخ. مناسب للشغل والجامعة وأي مكان مش عايز تلفت فيه زيادة.',
      high:'تباين قوي، العين بتروح على القطعة الغامقة الأول. حلو لما تكون عايز حاجة تبان، ووحش لو الاتنين فيهم نقش أو لوجو كبير.'
    },
    step5:'٥. نصيحة على اللون ده',
    tipN:'المحايد أسهل حاجة تتنسّق، بس لو سيبته لوحده بيبان ناقص. لمسة لون واحدة صغيرة (إيشارب، شراب، شنطة) هي اللي بتخلي الشكل يبان مقصود.',
    tipD:'الغامق بيرسم الجسم والفواتح بتوسّعه. لو اللون غامق أوي، قرّب درجة أفتح منه عند وشك (ياقة، إيشارب، تيشيرت تحت) عشان الوش يبان مش غاطس في اللون.',
    tipL:'الفاتح بيبان نضيف وأغلى لما القماش يبقى تقيل شوية. الفاتح الرخيص بيبان من أول لبسة، فاختار قطن ١٠٠٪ أو كتان مش شفاف.',
    tipV:'لما اللون قوي كده، سيب باقي القطع هادية وخليه هو البطل. لو حسّيت إنه كتير على وشك، انزّله لتحت (بنطلون أو جيبة) وقرّب محايد فاتح فوق.',
    tipM:'اللون الهادي ده بيستحمل نقش وخامات أكتر من الألوان القوية. جرّب معاه جلد بني أو حزام جلد، بيديله شكل أدفأ من غير ما تزود لون.',

    h1style:'إزاي ألبس شيك من غير ما أتبع الموضة؟',
    leadstyle:'خمس قواعد وقايمة قطع بتخلي أي حاجة تلبسها تبان مقصودة، وتوفر عليك فلوس ووقت.',
    rules:'خمس قواعد', rulesLead:'لو مش فاضي تحفظ حاجة، احفظ أول واحدة.',
    capsule:'خزانة ١٠ قطع', capsuleLead:'عشرة قطع محايدة بتتنسّق مع بعضها بأكتر من ٢٥ طريقة، وبتحل معظم الأيام من غير ما تفكر الصبح.',
    size:'المقاس', sizeLead:'أغلب اللي بيخلي القطعة تبان غلط هو المقاس، مش اللون ولا السعر.',
    pattern:'النقشة', patternLead:'النقش أسهل حاجة تخرب إطلالة، وأسهل حاجة ترفعها لو اتعمل صح.',
    quality:'جودة القطعة في ٣٠ ثانية', qualityLead:'في المحل، من غير ما تسأل حد، الحاجات دي بتقولك القطعة هتعيش ولا هتبوظ بعد أول غسلة.',

    h1buy:'إزاي تشتري حلو بسعر أقل',
    leadbuy:'التوقيت والمقارنة والقراءة قبل الدفع. التلاتة دول بيوفروا أكتر من أي كوبون.',
    when:'امتى تشتري', whenLead:'نفس القطعة بتبقى بنص السعر في وقت تاني من السنة. التوقيت هو أرخص خصم موجود.',
    real:'خصم حقيقي ولا وهمي', realLead:'قبل ما تحسب اللي هتوفره، اتأكد إن السعر المشطوب كان سعر حقيقي أصلًا.',
    before:'قبل ما تدفع', beforeLead:'الخطوات دي بتوفر عليك فلوس أكتر من أي كوبون.',
    honestTitle:'مفيش أسعار لايف هنا، وده مقصود',
    honest:'المتاجر الكبيرة بتمنع قراءة أسعارها من برّه إلا باشتراك مدفوع، وأي رقم ثابت يتكتب في تطبيق بيبقى غلط بعد يومين. اللي هنا هو الطريقة والروابط، والرابط بيوديك للمتجر نفسه تشوف السعر الحقيقي وقتها.',

    h1stores:'أشتري هدوم حلوة منين وبسعر أقل؟',
    leadstores:'لكل متجر هنا سبب وجود: بينفع في إيه، ورخيص في إيه فعلًا، والشحن والإرجاع لمصر، وامتى تفتحه بدل التاني. الروابط لصفحة المتجر نفسها مش لمنتج معيّن، لأن السعر والتشكيلة بيتغيروا كل يوم.',
    pickTitle:'افتح أنهي متجر؟',
    pickLead:'اختار اللي محتاجه، والتطبيق يقولك تفتح فين وليه.',
    bestFor:'الأنسب',
    lblStrong:'شاطر في',
    lblCheapest:'أرخص إمتى',
    lblWaste:'مضيعة وقت في',
    lblEgypt:'التوصيل لمصر',
    lblGood:'ينفع لـ',
    lblCheap:'رخيص في',
    lblWhen:'استخدمه لما',
    status:{real:'توصيل حقيقي',nominal:'شحن بيتحسب',no:'مش لمصر',check:'اتأكد الأول'},
    checkedOn:'اتأكدنا منه',
    warnTitle:'الشحن والجمارك مش دايمًا في السعر',
    warn:'في الشحن الدولي، الشحن والجمارك بيتحددوا حسب البلد والوزن. اختار بلدك من صفحة الشحن في المتجر، وشوف الرقم النهائي قبل ما تدخل بيانات الدفع. ولو الإرجاع مش متاح لبلدك، المقاس الغلط هيبقى خسارة كاملة.',
    open:'افتح المتجر',
    foot:'© جمال أيمن · الألوان بتتحسب جوه متصفحك، وصورتك مش بتطلع من جهازك · المتاجر اتأكدنا منها ١١ ديسمبر ٢٠٢٦ · إحصائيات مجهولة من غير كوكيز'
  },
  en:{
    brand:'Lawn',
    tabs:{match:'Match',wardrobe:'My wardrobe',style:'Style',buy:'Buying',stores:'Stores'},
    h1w:'How do I put together an outfit from what I own?',
    leadw:'Photograph the clothes you actually own and the app builds an outfit from them, on the same 60/30/10 rule and with the same reasons. Everything is saved on your device: no account, nothing uploaded.',
    addPiece:'Add a piece',
    addHint:'One clear photo of the piece. We keep a small copy so it costs almost nothing on your phone.',
    pickCat:'What is this piece?',
    cat:{top:'Top',bottom:'Bottom',shoes:'Shoes',outer:'Jacket or layer',acc:'Accessory'},
    saved:'Saved to your wardrobe',
    full:'Your wardrobe is full. Remove a piece to add another.',
    noStore:'This browser will not let the page store data, so the wardrobe will only last while this page is open.',
    emptyTitle:'Your wardrobe is empty',
    emptyBody:'The first piece you add, we build a full outfit from. Until then, here is an example from the colour in the Match tab:',
    example:'Example',
    outfitN:'From your wardrobe',
    another:'Another outfit',
    why1:'Base',
    why2:'with',
    why3:'and a touch of',
    addBottom:'Add a bottom (trousers or a skirt) so we can finish the outfit from your own pieces.',
    addTop:'Add a top so we can start building from your wardrobe.',
    count:'pieces in your wardrobe',
    remove:'Remove',
    clear:'Clear the wardrobe',
    confirmClear:'Sure? This clears the wardrobe from this device.',
    lowres:'That photo is very small. Try again in better light.',
    pairRules:{neutral:'Neutral goes with anything',near:'Neighbouring colour: same family, another shade',comp:'Complement: clear contrast, still balanced',same:'Same colour family',safe:'Quiet, safe contrast'},
    storeMsg:'Wardrobe saved on your device',
    h1match:'How do I match the colors in my clothes?',
    leadmatch:'The app reads the color of the garment, shows the colors that work with it and why, then builds the whole outfit. Your photo is read in the browser and never leaves your device.',
    step1:'1. The piece', step1lead:'Upload a clear photo of the garment, or pick the color yourself.',
    upload:'Upload a photo',
    uploadhint:'One clear photo on a plain background gives the most accurate result.',
    found:'These come from the middle of the photo. The percentage is how much of the garment each color covers.',
    picker:'Or pick the color yourself',
    readerr:'This browser could not read that photo. Pick the color from the swatches instead: the result is the same.',
    gneutral:'Neutrals', gwarm:'Warm', gcool:'Cool',
    step2:'2. The color you chose', fam:'Family', dep:'Depth', str:'Strength',
    famW:'warm', famC:'cool', famN:'neutral', famG:'green',
    depL:'light', depM:'mid', depD:'deep', strQ:'quiet', strM:'medium', strS:'strong',
    step3:'3. What goes with it', step3lead:'These are calculated from the color wheel against the color above, with the reason each one works.',
    tryit:'Use this as the base',
    kind:{comp:'Complement',split:'Split complement',near:'Analogous',tri:'Triadic',mono:'Same family',warm:'Warm',cool:'Cool',greenish:'Muted green',deeper:'One step darker'},
    step4:'4. The whole outfit', step4lead:'A 60 / 30 / 10 split across the pieces. That ratio is what makes an outfit look deliberate rather than piled on.',
    pieceBase:'The main piece', pieceSecond:'The second piece', pieceAccent:'The accent',
    anchorLabel:'The neutral that ties it together:',
    contrast:{low:'Low contrast',mid:'Medium contrast',high:'High contrast'},
    contrastNote:{
      low:'Low contrast reads calm and tidy. So it does not go flat, make the two fabrics different (cotton with linen, wool with silk) and add a belt or a watch.',
      mid:'The best contrast for everyday wear: the difference is clear without shouting. Right for work, class and anywhere you do not want attention.',
      high:'Strong contrast: the eye goes to the darker piece first. Good when you want something to stand out, bad when both pieces have a pattern or a big logo.'
    },
    step5:'5. One tip for this color',
    tipN:'Neutrals are the easiest thing to wear, but left alone they look unfinished. One small touch of color (a scarf, socks, a bag) is what makes it look intended.',
    tipD:'Dark recedes and light expands. If the color is very dark, bring a lighter shade of it near your face (collar, scarf, tee underneath) so your face is not swallowed by it.',
    tipL:'Light colors look cleaner and more expensive when the fabric has some weight. Cheap light fabric shows immediately, so go for 100% cotton or a linen that is not see-through.',
    tipV:'When the color is this strong, keep everything else quiet and let it lead. If it feels like too much near your face, move it down (trousers or a skirt) and bring a light neutral up top.',
    tipM:'A quiet color like this carries pattern and texture better than a strong one. Try it with brown leather or a leather belt: it warms the outfit without adding another color.',

    h1style:'How do I dress well without chasing trends?',
    leadstyle:'Five rules and one short list of clothes that make anything you wear look considered, and save you money and time.',
    rules:'Five rules', rulesLead:'If you only remember one, remember the first.',
    capsule:'A ten-piece wardrobe', capsuleLead:'Ten neutral pieces that combine into more than 25 outfits and cover most days without morning decisions.',
    size:'Fit', sizeLead:'Most of what makes a garment look wrong is the fit, not the color or the price.',
    pattern:'Pattern', patternLead:'Pattern is the quickest way to ruin an outfit, and the quickest way to lift one when it is done right.',
    quality:'Quality in 30 seconds', qualityLead:'In the shop, without asking anyone, these tell you whether a piece will last or fall apart after one wash.',

    h1buy:'How to buy well for less',
    leadbuy:'Timing, comparison, and reading before you pay. Those three save more than any coupon.',
    when:'When to buy', whenLead:'The same piece is often half price at another point in the year. Timing is the cheapest discount there is.',
    real:'Real discount or fake', realLead:'Before you count the saving, check the crossed-out price was ever real.',
    before:'Before you pay', beforeLead:'These steps save you more money than any coupon code.',
    honestTitle:'No live prices here, on purpose',
    honest:'Large stores block outside price reads except through paid data feeds, and any fixed number printed in an app is wrong two days later. What you get here is the method and the links: the link takes you to the store to see the real price at that moment.',

    h1stores:'Where can I buy good clothes for less?',
    leadstores:'Every store here has a reason to exist: what it is good for, what it is actually cheap at, delivery and returns where they are known, and when to open it instead of the others. Links go to the store itself, not to a product, because prices and stock change daily.',
    pickTitle:'Which store should I open?',
    pickLead:'Pick what you need and the app tells you where to go, and why.',
    bestFor:'Best fit',
    lblStrong:'Strong at',
    lblCheapest:'Cheapest when',
    lblWaste:'A waste of time for',
    lblEgypt:'Delivery to Egypt',
    lblGood:'Good for',
    lblCheap:'Actually cheap at',
    lblWhen:'Use it when',
    status:{real:'Really delivers',nominal:'Shipping is added',no:'Not to Egypt',check:'Check first'},
    checkedOn:'Checked',
    warnTitle:'Shipping and duties are not always in the price',
    warn:'On international orders, shipping and duties depend on the country and the weight. Set your country on the store’s shipping page and read the final total before you enter payment details. If returns are not available where you live, the wrong size is a total loss.',
    open:'Open the store',
    foot:'© جمال أيمن · Colors are calculated in your browser; your photo never leaves your device · Stores checked 11 December 2026 · Cookieless, anonymous visit counts'
  }
};

/* ---------- colour families (picker groups) ---------- */
var FAMILIES = [
  {id:'neu', ar:'محايدات', en:'Neutrals'},
  {id:'earth', ar:'ألوان ترابي', en:'Earth tones'},
  {id:'warm', ar:'دافية', en:'Warm'},
  {id:'cool', ar:'باردة', en:'Cool'},
  {id:'jewel', ar:'جواهر', en:'Jewel tones'},
  {id:'pastel', ar:'باستيل', en:'Pastels'}
];
function paletteIn(fam) {
  return PALETTE.filter(function (c) { return (c.f || 'neu') === fam; });
}
function lighten(hex, l) { var c = hslOf(hex); return hslToHex(c.h, Math.min(c.s, 42), l); }

/* same scoring the wardrobe uses, kept here so the buying list can reason about colour */
function pairScore(a, b) {
  var ca = hslOf(a), cb = hslOf(b);
  if (ca.s < 12 || cb.s < 12) return 3;
  var d = hueDistance(ca.h, cb.h);
  if (d < 15) return 2;
  if (d <= 45) return 3;
  if (d >= 150) return 2.5;
  return 1.2;
}

/* ---------- what to buy next ---------- */
var SHOP_TEXT = {
  top: {ar:'تيشيرت قطن تقيل أو قميص بسيط', en:'A heavy cotton tee or a plain shirt'},
  bottom: {ar:'بنطلون شينو أو جينز غامق مستقيم', en:'Chino trousers or dark straight jeans'},
  shoes: {ar:'جزمة جلد بسيطة', en:'A simple leather shoe'},
  outer: {ar:'جاكيت جينز أو بليزر كحلي', en:'A denim jacket or a navy blazer'},
  acc: {ar:'حزام جلد', en:'A leather belt'}
};

var SHOP_WHY = {
  bottom: {ar:'من غير بنطلون مفيش طقم أصلاً، واللون ده أقرب واحد يمشي مع اللي عندك فوق.', en:'Without trousers there is no outfit at all, and this is the colour closest to what you already own on top.'},
  top: {ar:'القطعة الفوق هي أكتر حاجة بتتغير في الطقم، فأرخص طريقة لتجديد الشكل هي قطعة فوق جديدة بلون بسيط.', en:'The top is what changes an outfit most, so one new top in a plain colour refreshes everything for the least money.'},
  shoes: {ar:'الجزمة هي اللي بتقفل الطقم. لون واحد بسيط بيمشي مع معظم اللي عندك أحسن من خمس جزمات.', en:'Shoes finish an outfit. One plain pair that works with most of what you own beats five pairs that each match one thing.'},
  outer: {ar:'الطبقة التانية هي اللي بتخلي التيشيرت يبان مقصود، وبتشتغل في البرد وفي المناسبات.', en:'A second layer is what makes a t-shirt look intended, and it carries you from cold days to occasions.'},
  acc: {ar:'الإكسسوار البسيط أرخص حاجة ترفع بها طقم موجود من غير ما تشتري قطعة كاملة.', en:'A small accessory is the cheapest way to lift an outfit you already have without buying a whole piece.'}
};

function bestOf(list, against) {
  var best = list[0], bs = -1;
  for (var i = 0; i < list.length; i++) {
    var s = 0;
    for (var j = 0; j < against.length; j++) { s += pairScore(list[i], against[j].hex); }
    s = against.length ? s / against.length : 3;
    if (s > bs) { bs = s; best = list[i]; }
  }
  return best;
}

/* Which one piece unlocks the most outfits from what he already owns. */
function shopGaps(items) {
  var cats = {}, tops = [], bottoms = [];
  for (var i = 0; i < items.length; i++) {
    cats[items[i].cat] = true;
    if (items[i].cat === 'top') tops.push(items[i]);
    if (items[i].cat === 'bottom') bottoms.push(items[i]);
  }
  if (!items.length) {
    return [
      {cat: 'bottom', hex: '#1F2A44', unlocks: 0, why: SHOP_WHY.bottom},
      {cat: 'top', hex: '#FFFFFF', unlocks: 0, why: SHOP_WHY.top},
      {cat: 'shoes', hex: '#3E2A1C', unlocks: 0, why: SHOP_WHY.shoes}
    ];
  }
  var cands = {
    bottom: ['#1F2A44', '#D9C3A5', '#1A1A1A', '#6B7A3A'],
    top: ['#FFFFFF', '#EFE3CE', '#1F2A44', '#C9C9C9'],
    shoes: ['#3E2A1C', '#1A1A1A', '#EFE3CE'],
    outer: ['#1F2A44', '#3E2A1C', '#24483C'],
    acc: ['#6B4A2F', '#C8A15A', '#1A1A1A']
  };
  var order = ['bottom', 'top', 'shoes', 'outer', 'acc'], out = [];
  for (var k = 0; k < order.length; k++) {
    var cat = order[k];
    if (cats[cat]) continue;
    var against = cat === 'bottom' ? tops : (cat === 'top' ? bottoms : items);
    out.push({
      cat: cat,
      hex: bestOf(cands[cat], against),
      unlocks: cat === 'bottom' ? tops.length : (cat === 'top' ? bottoms.length : 0),
      why: SHOP_WHY[cat]
    });
  }
  out.sort(function (a, b) { return b.unlocks - a.unlocks; });
  return out.slice(0, 3);
}
