/* ---------- palette ---------- */
var PALETTE = [
  {hex:'#FFFFFF', ar:'أبيض', en:'White', g:'n'},
  {hex:'#F5F1EA', ar:'أوف وايت', en:'Off-white', g:'n'},
  {hex:'#EFE3CE', ar:'كريمي', en:'Cream', g:'n'},
  {hex:'#E5D5C0', ar:'بيج رملي', en:'Sand', g:'n'},
  {hex:'#D9C3A5', ar:'بيج', en:'Beige', g:'n'},
  {hex:'#C9B79C', ar:'كاكي فاتح', en:'Light khaki', g:'n'},
  {hex:'#C9C9C9', ar:'رمادي فاتح', en:'Light gray', g:'n'},
  {hex:'#8E8E8E', ar:'رمادي وسط', en:'Mid gray', g:'n'},
  {hex:'#4F4F4F', ar:'رمادي غامق', en:'Charcoal', g:'n'},
  {hex:'#1A1A1A', ar:'أسود', en:'Black', g:'n'},
  {hex:'#6B4A2F', ar:'بني', en:'Brown', g:'n'},
  {hex:'#3E2A1C', ar:'بني غامق', en:'Dark brown', g:'n'},
  {hex:'#1F2A44', ar:'كحلي', en:'Navy', g:'n'},
  {hex:'#34506B', ar:'أزرق بحري', en:'Slate blue', g:'n'},

  {hex:'#C0392B', ar:'أحمر', en:'Red', g:'w'},
  {hex:'#7B1E28', ar:'نبيتي', en:'Burgundy', g:'w'},
  {hex:'#B5563C', ar:'طوبي', en:'Brick', g:'w'},
  {hex:'#A9744F', ar:'نحاسي', en:'Copper', g:'w'},
  {hex:'#E07B39', ar:'برتقالي', en:'Orange', g:'w'},
  {hex:'#C9A227', ar:'خردلي', en:'Mustard', g:'w'},
  {hex:'#C8A15A', ar:'ذهبي', en:'Gold', g:'w'},
  {hex:'#E8C33A', ar:'أصفر', en:'Yellow', g:'w'},
  {hex:'#D9E04B', ar:'أصفر ليموني', en:'Chartreuse', g:'w'},
  {hex:'#E8A87C', ar:'خوخي', en:'Peach', g:'w'},
  {hex:'#D98C8C', ar:'روز', en:'Dusty rose', g:'w'},
  {hex:'#F0C9CE', ar:'بمبي فاتح', en:'Pale pink', g:'w'},

  {hex:'#2A4C8F', ar:'أزرق ملكي', en:'Royal blue', g:'c'},
  {hex:'#7FA8D9', ar:'أزرق فاتح', en:'Light blue', g:'c'},
  {hex:'#A9CCE3', ar:'أزرق سماوي', en:'Sky blue', g:'c'},
  {hex:'#2FA5A0', ar:'تركواز', en:'Turquoise', g:'c'},
  {hex:'#9FD8CB', ar:'نعناعي', en:'Mint', g:'c'},
  {hex:'#1F7A5C', ar:'أخضر زمردي', en:'Emerald', g:'c'},
  {hex:'#24483C', ar:'أخضر غامق', en:'Forest', g:'c'},
  {hex:'#6B7A3A', ar:'زيتي', en:'Olive', g:'c'},
  {hex:'#A8C686', ar:'أخضر فاتح', en:'Sage', g:'c'},
  {hex:'#5B3E8E', ar:'بنفسجي', en:'Purple', g:'c'},
  {hex:'#7A6E93', ar:'موف', en:'Mauve', g:'c'},
  {hex:'#B9A7D6', ar:'لافندر', en:'Lavender', g:'c'},
  {hex:'#3B4C7A', ar:'نيلي', en:'Indigo', g:'c'},
  {hex:'#B0347A', ar:'فوشيا', en:'Fuchsia', g:'c'},
  {hex:'#C7CBD1', ar:'فضي', en:'Silver', g:'c'}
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
  if(h>=30&&h<=65&&s<45&&l<62)return lang==='en'?(tone?tone+' khaki':'khaki'):(tone?tone+' خاكي':'خاكي');
  if(h>=300&&h<=345&&l<48)return lang==='en'?(tone?tone+' plum':'plum'):(tone?tone+' برقوقي':'برقوقي');
  var words=lang==='en'?HUE_EN:HUE_AR, hue=words[words.length-1];
  for(var i=0;i<words.length;i++){ if(h<words[i].u){hue=words[i];break;} }
  if(s<28)return tone?(tone+' '+hue.n):(lang==='en'?('muted '+hue.n):(hue.n+' مطفي'));
  if(s<55)return tone?(tone+' '+hue.n):(lang==='en'?('soft '+hue.n):(hue.n+' هادي'));
  return tone?(tone+' '+hue.n):hue.n;
}
function nearestNamed(hex){
  var t=hslOf(hex),best=null,bestScore=1e9;
  for(var i=0;i<PALETTE.length;i++){
    var p=PALETTE[i],c=hslOf(p.hex);
    var hueWeight=Math.min(t.s,c.s)/100;
    var score=Math.abs(t.l-c.l)*1.1+Math.abs(t.s-c.s)*0.9+hueDistance(t.h,c.h)*hueWeight*1.4;
    if(score<bestScore){bestScore=score;best=p;}
  }
  return bestScore<16?best:null;
}
function nameOf(hex,lang){
  var n=nearestNamed(hex);
  return n?(lang==='en'?n.en:n.ar):describe(hex,lang);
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
    if(seen[label]){ var alt=describe(p.hex,lang); if(!seen[alt])label=alt; }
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
    h1match:'صوّر قطعة، واعرف إيه يليق معاها',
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
