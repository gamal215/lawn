/* قسم الأطفال: قطع وأطقم وستايلات. الصور بتغطي تقريبًا من ٢ لـ ١٢ سنة. */
var K_TYPES = [
  {id:'all', ar:'الكل'}, {id:'top', ar:'تيشيرت وهودي'}, {id:'shirt', ar:'قميص'},
  {id:'dress', ar:'فستان'}, {id:'trousers', ar:'بنطلون'}, {id:'jacket', ar:'جاكيت'},
  {id:'sneakers', ar:'سنيكرز'}, {id:'uniform', ar:'زي مدرسي'}
];

var K_PIECES = [
 {id:'k-hoodie-grey', ar:'هودي رمادي', type:'top', hex:'#B9B7B4', cname:'رمادي', note:'قطن تقيل، ٣–٦ سنين', styles:['k-play','k-winter'], age:'٣–٦'},
 {id:'k-trousers-beige', ar:'بنطلون بيج', type:'trousers', hex:'#C8B79B', cname:'بيج', note:'قطن، وسط مطاط، ٢–٥ سنين', styles:['k-visit','k-play'], age:'٢–٥'},
 {id:'k-overall', ar:'أفرول جينز', type:'trousers', hex:'#3E5670', cname:'أزرق', note:'جينز، بيتوسّع مع الطفل، ٣–٦', styles:['k-play','k-winter'], age:'٣–٦'},
 {id:'k-jacket-denim', ar:'جاكيت جينز', type:'jacket', hex:'#4A6A8C', cname:'أزرق', note:'خفيف، ٦–١٢ سنة', styles:['k-visit','k-play'], age:'٦–١٢'},
 {id:'k-jacket-blue', ar:'جاكيت أزرق', type:'jacket', hex:'#6E8CA8', cname:'أزرق', note:'خفيف للربيع، ٢–٥', styles:['k-visit'], age:'٢–٥'},
 {id:'k-jacket-yellow', ar:'جاكيت أصفر', type:'jacket', hex:'#D8A93C', cname:'أصفر', note:'لون قوي، ٤–٧', styles:['k-play','k-winter'], age:'٤–٧'},
 {id:'k-puffer', ar:'جاكيت شتوي', type:'jacket', hex:'#C0392B', cname:'أحمر', note:'مدفّي، ٤–٧', styles:['k-winter'], age:'٤–٧'},
 {id:'k-dress-blue', ar:'فستان أزرق', type:'dress', hex:'#2E6FA8', cname:'أزرق', note:'مناسبة، ٤–٧', styles:['k-eid'], age:'٤–٧'},
 {id:'k-dress-teal', ar:'فستان تركواز', type:'dress', hex:'#3FA9A0', cname:'تركواز', note:'قطن، بيتحرك معاه، ٦–١٠', styles:['k-eid','k-play'], age:'٦–١٠'},
 {id:'k-dress-mint', ar:'فستان مينت', type:'dress', hex:'#B9D3B4', cname:'مينت', note:'مناسبة، ٣–٦', styles:['k-eid'], age:'٣–٦'},
 {id:'k-uniform', ar:'زي مدرسي', type:'uniform', hex:'#2A3E5C', cname:'كحلي', note:'قميص أبيض وبنطلون كحلي، ٦–١٢', styles:['k-school'], age:'٦–١٢'},
 {id:'k-sneakers-blue', ar:'سنيكرز أزرق', type:'sneakers', hex:'#2C7BB8', cname:'أزرق', note:'نعل طري، ٤–٨', styles:['k-play','k-winter'], age:'٤–٨'},
 {id:'k-sneakers-white', ar:'سنيكرز أبيض', type:'sneakers', hex:'#EFEDE7', cname:'أبيض', note:'خفيف، ٢–٦', styles:['k-visit','k-school','k-eid'], age:'٢–٦'}
];

var K_OUTFITS = [
 {id:'k-school-1', ar:'مدرسة', occ:'مدرسة ويوم دراسي', styles:['k-school'], pieces:['k-uniform','k-sneakers-white'],
  why:'الزي المدرسي لونين بس: كحلي وأبيض، والسنيكرز نضيف من غير ألوان عشان ميتنافسش مع الزي.'},
 {id:'k-play-1', ar:'لعب', occ:'لعب ونزول', styles:['k-play'], pieces:['k-hoodie-grey','k-overall','k-sneakers-blue'],
  why:'أفرول جينز وهودي: بيستحملوا اللعب والغسيل، والأزرق في السنيكرز بيربط مع الأفرول.'},
 {id:'k-winter-1', ar:'شتا', occ:'شتا وبرد', styles:['k-winter'], pieces:['k-puffer','k-hoodie-grey','k-overall','k-sneakers-blue'],
  why:'طبقتين تحت الجاكيت: الهودي والأفرول، والجاكيت الأحمر هو اللون الوحيد القوي.'},
 {id:'k-eid-1', ar:'عيد بنت', occ:'عيد ومناسبة', styles:['k-eid'], pieces:['k-dress-mint','k-sneakers-white'],
  why:'فستان فاتح وسنيكرز أبيض: الطفل بيفضل مرتاح، واللون الفاتح هو اللي بيبان في الصور.'},
 {id:'k-visit-1', ar:'زيارة', occ:'زيارة عيلة', styles:['k-visit'], pieces:['k-jacket-blue','k-trousers-beige','k-sneakers-white'],
  why:'جاكيت أزرق فاتح وبنطلون بيج: ألوان هادية، ومفيش نقش، والسنيكرز بيقفل من غير جزمة رسمية.'}
];

var K_STYLES = [
 {id:'k-school', ar:'مدرسة', tag:'سهل', hex:['#2A3E5C','#FFFFFF','#1C1C1E'], sub:'زي نضيف ولونين بس. الشكل كله في النضافة والكوي.'},
 {id:'k-play', ar:'لعب', tag:'سهل', hex:['#3E5670','#B9B7B4','#2C7BB8'], sub:'جينز وقطن تقيل بيستحمل الحك والغسيل.'},
 {id:'k-winter', ar:'شتا', tag:'متوسط', hex:['#C0392B','#B9B7B4','#3E5670'], sub:'طبقتين تحت جاكيت مدفّي، ولون واحد قوي.'},
 {id:'k-eid', ar:'مناسبات', tag:'سهل', hex:['#B9D3B4','#2E6FA8','#EFEDE7'], sub:'فستان أو طقم نضيف بلون فاتح، وسنيكرز مرتاح.'},
 {id:'k-visit', ar:'زيارات', tag:'سهل', hex:['#6E8CA8','#C8B79B','#EFEDE7'], sub:'جاكيت خفيف وبنطلون قطن، ألوان هادية.'}
];
