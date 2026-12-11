/* قسم النسائي: قطع وأطقم وستايلات. صور فوتوغرافية حقيقية من Pexels. */
var W_TYPES = [
  {id:'all', ar:'الكل'}, {id:'dress', ar:'فستان'}, {id:'abaya', ar:'عباية'},
  {id:'blouse', ar:'بلوزة'}, {id:'shirt', ar:'قميص'}, {id:'knit', ar:'بلوفر'},
  {id:'blazer', ar:'بليزر'}, {id:'coat', ar:'معطف'}, {id:'trousers', ar:'بنطلون'},
  {id:'jeans', ar:'جينز'}, {id:'skirt', ar:'تنورة'}, {id:'shoes', ar:'جزمة'},
  {id:'sneakers', ar:'سنيكرز'}, {id:'bag', ar:'شنطة'}
];

var W_PIECES = [
 {id:'w-shirt-white', ar:'قميص أبيض', type:'shirt', hex:'#F6F4EE', cname:'أبيض', note:'قطن مكوي، واسع شوية', styles:['w-classic','w-work','w-summer']},
 {id:'w-blouse-white', ar:'بلوزة بيضاء', type:'blouse', hex:'#F3F0E9', cname:'أبيض', note:'أكمام ناعمة، مش شفافة', styles:['w-summer','w-classic']},
 {id:'w-blouse-silk', ar:'بلوزة حرير', type:'blouse', hex:'#D8A7A0', cname:'وردي باهت', note:'حرير، بيتكوي على حرارة واطية', styles:['w-event','w-work']},
 {id:'w-knit-cream', ar:'بلوفر كريمي', type:'knit', hex:'#E9DFCB', cname:'كريمي', note:'تريكو ناعم، رقبة دائرية', styles:['w-simple','w-winter']},
 {id:'w-cardigan', ar:'كارديجان', type:'knit', hex:'#C6B49B', cname:'بيج', note:'بيتلبس مفتوح أو مقفول', styles:['w-simple','w-winter']},
 {id:'w-blazer-beige', ar:'بليزر بيج', type:'blazer', hex:'#D3BE9E', cname:'بيج', note:'كتف طبيعي، طول تحت الوسط', styles:['w-work','w-classic']},
 {id:'w-coat-camel', ar:'معطف كامل', type:'coat', hex:'#C3A079', cname:'كاميل', note:'صوف، طول تحت الركبة', styles:['w-winter','w-classic']},
 {id:'w-jeans', ar:'جينز', type:'jeans', hex:'#4A5D72', cname:'أزرق', note:'مستقيم، وسط عالي', styles:['w-simple','w-winter']},
 {id:'w-trousers-wide', ar:'بنطلون واسع', type:'trousers', hex:'#2A2A2C', cname:'أسود', note:'واسع من الوسط، مش مخلّع', styles:['w-classic','w-work','w-simple']},
 {id:'w-trousers-linen', ar:'بنطلون كتان', type:'trousers', hex:'#D5C6A8', cname:'بيج', note:'كتان للصيف', styles:['w-summer']},
 {id:'w-skirt', ar:'تنورة', type:'skirt', hex:'#4A3A3A', cname:'غامق', note:'طول تحت الركبة', styles:['w-classic','w-event']},
 {id:'w-dress-black', ar:'فستان أسود', type:'dress', hex:'#1C1C1E', cname:'أسود', note:'قصّة بسيطة، مفيش زينة زيادة', styles:['w-event','w-classic']},
 {id:'w-dress-beige', ar:'فستان بيج', type:'dress', hex:'#D9C3A5', cname:'بيج', note:'سادة، سهل يتظبط بحزام', styles:['w-summer','w-event']},
 {id:'w-dress-floral', ar:'فستان بنقش', type:'dress', hex:'#7E93B8', cname:'أزرق بنقش', note:'نقش صغير، مش كبير', styles:['w-summer','w-simple']},
 {id:'w-abaya', ar:'عباية سوداء', type:'abaya', hex:'#1A1A1C', cname:'أسود', note:'قصّة واسعة، قماش بيقع', styles:['w-modest']},
 {id:'w-hijab', ar:'طرحة', type:'hijab', hex:'#A8BFA8', cname:'أخضر فاتح', note:'قطن، مش بيتزحلق', styles:['w-modest']},
 {id:'w-heels', ar:'كعب بيج', type:'shoes', hex:'#D8BFA6', cname:'بيج', note:'كعب متوسط، مش رفيع أوي', styles:['w-event','w-work']},
 {id:'w-flats', ar:'باليرينا سوداء', type:'shoes', hex:'#1E1E1E', cname:'أسود', note:'جلد ناعم، بتستحمل المشي', styles:['w-classic','w-simple','w-modest','w-summer']},
 {id:'w-sneakers', ar:'سنيكرز أبيض', type:'sneakers', hex:'#EFEDE7', cname:'أبيض', note:'نضيف، من غير ألوان', styles:['w-simple','w-summer']},
 {id:'w-bag', ar:'شنطة جلد', type:'bag', hex:'#C9A88A', cname:'بيج', note:'حجم متوسط، بتشيل الأساسيات', styles:['w-classic','w-event','w-work']}
];

var W_OUTFITS = [
 {id:'w-classic-1', ar:'كلاسيك هادي', occ:'شغل وخروج', styles:['w-classic'], pieces:['w-shirt-white','w-trousers-wide','w-flats','w-bag'],
  why:'قميص أبيض وبنطلون أسود: تباين واحد قوي، والباقي محايد. الشنطة والجزمة بنفس العيلة عشان الطقم يبان متظبط.'},
 {id:'w-simple-1', ar:'عصري بسيط', occ:'يوم عادي', styles:['w-simple'], pieces:['w-knit-cream','w-jeans','w-sneakers'],
  why:'كريمي على جينز، والسنيكرز الأبيض بيقفل. تلات قطع بس، والفرق كله في المقاس.'},
 {id:'w-modest-1', ar:'محتشم', occ:'خروج ومناسبة', styles:['w-modest'], pieces:['w-abaya','w-hijab','w-flats'],
  why:'العباية هي اللون الغامق الوحيد، والطرحة الفاتحة بتفصل بين الوش والهدوم. حاجة واحدة بس هي اللي ليها لون.'},
 {id:'w-event-1', ar:'مناسبة', occ:'فرح وعزومة', styles:['w-event'], pieces:['w-dress-black','w-heels','w-bag'],
  why:'فستان أسود سادة وكعب بيج: الأسود بيرسم، والبيج بيدفي الشكل، والشنطة بتكمّل الكعب مش بتنافسه.'},
 {id:'w-summer-1', ar:'صيفي', occ:'صيف وخروج', styles:['w-summer'], pieces:['w-blouse-white','w-trousers-linen','w-flats'],
  why:'كتان وأبيض في الصيف: القماش بيتنفس، والدرجتين قريبين فالشكل هادي. الكرمشة مقصودة في الكتان.'},
 {id:'w-work-1', ar:'شغل بليزر', occ:'شغل ومقابلة', styles:['w-work'], pieces:['w-blazer-beige','w-shirt-white','w-trousers-wide','w-heels'],
  why:'بليزر بيج فوق أبيض وأسود: التلاتية الكلاسيكية، والبليزر هو اللي بيدي الشكل الرسمي من غير بدلة كاملة.'},
 {id:'w-winter-1', ar:'شتا', occ:'شتا ويوم شغل', styles:['w-winter'], pieces:['w-coat-camel','w-knit-cream','w-jeans','w-flats'],
  why:'معطف كاميل فوق كريمي وجينز غامق: الكاميل بيدفي الوش، والجينز بيثبت الطقم عشان ميبقاش حلو زيادة.'},
 {id:'w-event-2', ar:'فستان نهاري', occ:'عزومة نهار', styles:['w-event','w-summer'], pieces:['w-dress-beige','w-flats','w-bag'],
  why:'فستان بيج سادة وكعب واطي: اللون الفاتح محتاج حاجة غامقة واحدة بس، ودي الشنطة.'},
 {id:'w-classic-2', ar:'تنورة وقميص', occ:'شغل وخروج', styles:['w-classic','w-event'], pieces:['w-skirt','w-blouse-white','w-heels'],
  why:'تنورة غامقة وقميص أبيض: التباين هو الشكل كله، ومفيش نقش في أي حاجة.'},
 {id:'w-summer-2', ar:'فستان بنقش', occ:'خروج صيف', styles:['w-summer','w-simple'], pieces:['w-dress-floral','w-sneakers','w-bag'],
  why:'النقش هو البطل، فكل حاجة تانية سادة. السنيكرز الأبيض بيكسر رسمية الفستان.'}
];

var W_STYLES = [
 {id:'w-classic', ar:'كلاسيك هادي', tag:'سهل', hex:['#1C1C1E','#F6F4EE','#C9A88A'], sub:'أسود وأبيض وبيج، وقصّات بسيطة من غير نقش.'},
 {id:'w-simple', ar:'عصري بسيط', tag:'سهل', hex:['#E9DFCB','#4A5D72','#EFEDE7'], sub:'قطعتين تلاتة، درجات فاتحة، وسنيكرز نضيف.'},
 {id:'w-modest', ar:'محتشم', tag:'متوسط', hex:['#1A1A1C','#A8BFA8','#C6B49B'], sub:'تغطية كاملة وقماش بيقع، واللون الغامق هو الأساس.'},
 {id:'w-work', ar:'شغل ومقابلة', tag:'متوسط', hex:['#D3BE9E','#F6F4EE','#2A2A2C'], sub:'بليزر وقميص وبنطلون، وكعب متوسط. رسمي من غير بدلة.'},
 {id:'w-summer', ar:'صيفي', tag:'سهل', hex:['#F3F0E9','#D5C6A8','#7E93B8'], sub:'كتان وقطن، ألوان فاتحة، وقطع واسعة بتتنفس.'},
 {id:'w-winter', ar:'شتا', tag:'متوسط', hex:['#C3A079','#E9DFCB','#4A5D72'], sub:'معطف وصوف وجينز غامق، وطبقتين مش أكتر.'},
 {id:'w-event', ar:'مناسبات', tag:'محتاج شغل', hex:['#1C1C1E','#D8BFA6','#C9A88A'], sub:'لون واحد قوي وحاجة واحدة لامعة، والباقي سادة.'}
];

/* الجولة التانية: معاطف وشنط أكتر، وقطع للمحتشم والشغل */
W_PIECES = W_PIECES.concat([
 {id:'w-coat-grey', ar:'معطف رمادي', type:'coat', hex:'#8B8A86', cname:'رمادي', note:'صوف، طول تحت الركبة', styles:['w-winter','w-work']},
 {id:'w-coat-trench', ar:'ترنش بيج', type:'coat', hex:'#CBB08A', cname:'بيج', note:'خفيف للربيع، بحزام', styles:['w-classic','w-work']},
 {id:'w-blazer-black', ar:'بليزر أسود', type:'blazer', hex:'#1E1E20', cname:'أسود', note:'قصّة مستقيمة، كتف طبيعي', styles:['w-work','w-event']},
 {id:'w-abaya-beige', ar:'عباية بيج', type:'abaya', hex:'#D3C3AC', cname:'بيج', note:'قماش بيقع، مفتوحة', styles:['w-modest','w-event']},
 {id:'w-hijab-work', ar:'طرحة عمل', type:'hijab', hex:'#E4D9C6', cname:'بيج فاتح', note:'قطن مكوي، مش لامع', styles:['w-modest','w-work']},
 {id:'w-skirt-long', ar:'تنورة طويلة', type:'skirt', hex:'#6B5B4A', cname:'بني مقلّم', note:'طول الكعب، مش ضيقة', styles:['w-modest','w-classic']},
 {id:'w-blouse-work', ar:'بلوزة شغل', type:'blouse', hex:'#F1EEE6', cname:'أبيض', note:'قماش مش شفاف، أكمام طويلة', styles:['w-work','w-classic']},
 {id:'w-loafers', ar:'لوفر بني', type:'shoes', hex:'#8A5A33', cname:'بني', note:'جلد، نعل سميك شوية', styles:['w-work','w-classic','w-modest']},
 {id:'w-bag-tote', ar:'شنطة توت', type:'bag', hex:'#C3A57E', cname:'بيج', note:'بتشيل لابتوب وأساسيات', styles:['w-work','w-simple']},
 {id:'w-bag-chain', ar:'شنطة سلسلة', type:'bag', hex:'#D8C3A5', cname:'بيج', note:'صغيرة للمناسبات', styles:['w-event','w-classic']}
]);

W_OUTFITS = W_OUTFITS.concat([
 {id:'w-work-2', ar:'شغل ببليزر أسود', occ:'شغل ومقابلة', styles:['w-work'], pieces:['w-blazer-black','w-blouse-work','w-trousers-wide','w-loafers'],
  why:'بليزر أسود وبلوزة بيضاء وبنطلون أسود: تباين واحد قوي، واللوفر البني هو الحاجة الوحيدة الدافية.'},
 {id:'w-modest-2', ar:'محتشم نهاري', occ:'خروج ويوم شغل', styles:['w-modest'], pieces:['w-abaya-beige','w-hijab-work','w-loafers','w-bag-tote'],
  why:'عباية بيج فاتحة وطرحة أغمق شوية: درجتين من نفس العيلة، والشنطة بتشيل الشغل من غير ما تبان.'},
 {id:'w-winter-2', ar:'شتا رمادي', occ:'شتا وشغل', styles:['w-winter','w-work'], pieces:['w-coat-grey','w-blouse-work','w-trousers-wide','w-loafers'],
  why:'معطف رمادي فوق أبيض وأسود: الرمادي بيدفي الأسود، واللوفر البني بيكسر البرودة.'},
 {id:'w-classic-3', ar:'ترنش على جينز', occ:'خروج نهاري', styles:['w-classic','w-simple'], pieces:['w-coat-trench','w-shirt-white','w-jeans','w-flats'],
  why:'ترنش بيج فوق قميص أبيض وجينز: التلاتة الكلاسيكية، والترنش هو اللي بيدي الشكل.'},
 {id:'w-modest-3', ar:'شغل محتشم', occ:'شغل', styles:['w-modest','w-work'], pieces:['w-hijab-work','w-blazer-beige','w-skirt-long','w-loafers'],
  why:'بليزر بيج وتنورة طويلة غامقة: التغطية كاملة، والشكل رسمي من غير بدلة.'}
]);
