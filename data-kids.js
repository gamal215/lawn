/* قسم الأطفال: قطع وأطقم وستايلات. الصور بتغطي تقريبًا من ٢ لـ ١٢ سنة. */
var K_TYPES = [
  {id:'all', ar:'الكل'}, {id:'top', ar:'تيشيرت وهودي'}, {id:'shirt', ar:'قميص'}, {id:'shoes', ar:'جزمة'},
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
 {id:'k-sneakers-blue', ar:'سنيكرز رياضي', type:'sneakers', hex:'#DCD6C8', cname:'كريمي', note:'نعل طري، ٤–١٢', styles:['k-play','k-winter'], age:'٤–١٢'},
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

/* الجولة التانية: قطع وأطقم أكتر للأطفال */
K_PIECES = K_PIECES.concat([
 {id:'k-shoes-white', ar:'جزمة بيبي بيضاء', type:'shoes', hex:'#E6E2DA', cname:'أبيض', note:'نعل طري، ١–٣ سنين', styles:['k-eid','k-visit'], age:'١–٣'},
 {id:'k-shoes-canvas', ar:'سنيكرز كانفس', type:'shoes', hex:'#EFE7DA', cname:'أوف وايت', note:'قماش، خفيف، ٢–٥', styles:['k-play','k-visit'], age:'٢–٥'},
 {id:'k-boots-rain', ar:'بوت مطر', type:'shoes', hex:'#D8B12A', cname:'أصفر', note:'مطاط، للشتا والمطر، ٣–٧', styles:['k-winter','k-play'], age:'٣–٧'},
 {id:'k-sweater-knit', ar:'بلوفر تريكو', type:'top', hex:'#C7A98C', cname:'بيج', note:'تريكو ناعم، ١–٣', styles:['k-winter','k-visit'], age:'١–٣'},
 {id:'k-shorts', ar:'شورت قطن', type:'trousers', hex:'#B08968', cname:'بني فاتح', note:'قطن، للصيف، ٢–٥', styles:['k-play'], age:'٢–٥'},
 {id:'k-shirt-formal', ar:'بدلة ببيبيونة', type:'uniform', hex:'#23242A', cname:'أسود', note:'للمناسبات، ٤–٧', styles:['k-eid'], age:'٤–٧'},
 {id:'k-jacket-black', ar:'جاكيت أسود', type:'jacket', hex:'#1F2024', cname:'أسود', note:'مبطن، ٧–١٢', styles:['k-winter','k-eid'], age:'٧–١٢'},
 {id:'k-coat-winter', ar:'معطف شتوي', type:'jacket', hex:'#7B2D33', cname:'نبيتي', note:'جوخ، ٤–٨', styles:['k-winter'], age:'٤–٨'},
 {id:'k-dress-white', ar:'فستان أبيض', type:'dress', hex:'#E9E4D6', cname:'أبيض', note:'مناسبة، ٤–٧', styles:['k-eid'], age:'٤–٧'},
 {id:'k-dress-tulle', ar:'فستان تول', type:'dress', hex:'#E6B7C4', cname:'وردي', note:'مناسبة، ٥–٩', styles:['k-eid'], age:'٥–٩'},
 {id:'k-backpack', ar:'شنطة مدرسة', type:'uniform', hex:'#2F5D8A', cname:'أزرق', note:'ظبط الكتفين، ٦–١٢', styles:['k-school'], age:'٦–١٢'},
 {id:'k-pyjama', ar:'بيجامة', type:'top', hex:'#8FA8C4', cname:'أزرق مقلّم', note:'قطن، ٤–١٠', styles:['k-home'], age:'٤–١٠'},
 {id:'k-tracksuit', ar:'تراك سوت', type:'top', hex:'#9AA6AE', cname:'رمادي وأبيض', note:'قطن بوليستر، ١٠–١٤', styles:['k-sport'], age:'١٠–١٤'},
 {id:'k-tee-white', ar:'تيشيرت أبيض', type:'top', hex:'#F4F2EC', cname:'أبيض', note:'قطن، ٦–١٢', styles:['k-visit','k-play'], age:'٦–١٢'},
 {id:'k-tee-print', ar:'تيشيرت بطبعة', type:'top', hex:'#E8E6E1', cname:'أبيض', note:'طبعة صغيرة، ١٠–١٤', styles:['k-play','k-sport'], age:'١٠–١٤'}
]);

K_OUTFITS = K_OUTFITS.concat([
 {id:'k-rain-1', ar:'يوم مطر', occ:'شتا ومطر', styles:['k-winter','k-play'], pieces:['k-boots-rain','k-coat-winter','k-hoodie-grey'],
  why:'بوت مطاط وجاكيت جوخ: الحاجة الوحيدة اللي بتفرق في المطر إن الرجلين ناشفة. اللون الأصفر في البوت هو اللي بيبان.'},
 {id:'k-sport-1', ar:'رياضة', occ:'جيم ومشي', styles:['k-sport'], pieces:['k-tracksuit','k-sneakers-blue'],
  why:'تراك سوت وسنيكرز: قطعتين بس، والمقاس الواسع شوية هو اللي بيخليه يتحرك.'},
 {id:'k-formal-1', ar:'مناسبة ببدلة', occ:'فرح وعزومة', styles:['k-eid'], pieces:['k-shirt-formal','k-shoes-white'],
  why:'البدلة السودة هي البطل، والجزمة الفاتحة بتكسر السواد عشان الشكل ميبقاش تقيل على طفل صغير.'},
 {id:'k-summer-1', ar:'صيف ولعب', occ:'صيف ونزول', styles:['k-play'], pieces:['k-tee-white','k-shorts','k-shoes-canvas'],
  why:'تيشيرت وشورت قطن وسنيكرز قماش: كل حاجة بتتنفس، والأبيض بيرجع ينضف بسهولة.'},
 {id:'k-party-1', ar:'حفلة بنت', occ:'عيد وحفلة', styles:['k-eid'], pieces:['k-dress-tulle','k-sneakers-white'],
  why:'فستان تول وجزمة بيبي فاتحة: لون واحد قوي، والباقي فاتح عشان الصور تطلع حلوة.'},
 {id:'k-school-2', ar:'مدرسة بشنطة', occ:'مدرسة', styles:['k-school'], pieces:['k-tee-white','k-trousers-beige','k-backpack','k-sneakers-white'],
  why:'قميص أبيض وبنطلون بيج: نضيف وسهل يتغسل، والشنطة الزرقاء هي اللون الوحيد في الطقم.'},
 {id:'k-winter-2', ar:'شتا بجاكيت', occ:'شتا', styles:['k-winter'], pieces:['k-jacket-black','k-sweater-knit','k-trousers-beige','k-sneakers-blue'],
  why:'جاكيت أسود فوق بلوفر بيج وبنطلون فاتح: الطبقة الغامقة برة والفاتحة جوه، فالشكل مرتب.'}
]);

K_STYLES = K_STYLES.concat([
 {id:'k-home', ar:'قعدة البيت', tag:'سهل', hex:['#8FA8C4','#F4F2EC','#C7A98C'], sub:'بيجامة قطن ومقاس مريح. مفيش لون قوي ولا حاجة بتزنق.'},
 {id:'k-sport', ar:'رياضة', tag:'سهل', hex:['#9AA6AE','#2C7BB8','#EFEDE7'], sub:'تراك سوت وسنيكرز، ومقاس بيسمح بالحركة.'}
]);

/* الجولة التالتة: سن أكبر، ٨ لـ ١٤، وجزم وقمصان ناقصة */
K_PIECES = K_PIECES.concat([
 {id:'k-polo-maroon', ar:'قميص بولو نبيتي', type:'shirt', hex:'#7B2D3B', cname:'نبيتي', note:'بولو قطن، ٨–١٢ سنة', styles:['k-school','k-visit'], age:'٨–١٢'},
 {id:'k-sweater-olive', ar:'بلوفر أوليف', type:'top', hex:'#8A8B63', cname:'أوليف', note:'تريكو، ٦–١٠', styles:['k-winter','k-visit'], age:'٦–١٠'},
 {id:'k-blazer', ar:'بليزر أسود', type:'jacket', hex:'#1C1D21', cname:'أسود', note:'للمناسبات، ١٠–١٤', styles:['k-eid','k-school'], age:'١٠–١٤'},
 {id:'k-shirt-print', ar:'قميص بطبعات', type:'shirt', hex:'#2A2E38', cname:'كحلي', note:'قطن خفيف، ٦–٩', styles:['k-visit','k-play'], age:'٦–٩'},
 {id:'k-jacket-grey', ar:'جاكيت رمادي', type:'jacket', hex:'#9C9EA0', cname:'رمادي', note:'بسحاب، ١٠–١٤', styles:['k-sport','k-winter'], age:'١٠–١٤'},
 {id:'k-sneakers-red', ar:'سنيكرز أحمر', type:'sneakers', hex:'#B03A32', cname:'أحمر', note:'قماش، ٣–٧', styles:['k-play','k-visit'], age:'٣–٧'},
 {id:'k-hoodie-mint', ar:'هودي مينت', type:'top', hex:'#6FD3C7', cname:'مينت', note:'طويل شوية، ٦–١٠', styles:['k-home','k-play'], age:'٦–١٠'}
]);

K_OUTFITS = K_OUTFITS.concat([
 {id:'k-teen-1', ar:'مدرسة إعدادي', occ:'مدرسة ويوم دراسي', styles:['k-school'], pieces:['k-polo-maroon','k-jacket-grey','k-sneakers-blue'],
  why:'بولو نبيتي تحت جاكيت رمادي: البولو لوحده رسمي شوية والجاكيت بيخففه، والسنيكرز الأزرق هو اللون الفاتح الوحيد.'},
 {id:'k-big-1', ar:'بليزر على تيشيرت', occ:'مناسبة كبيرة', styles:['k-eid'], pieces:['k-blazer','k-tee-white','k-sneakers-blue'],
  why:'بليزر أسود فوق تيشيرت أبيض وسنيكرز أزرق: مناسب من غير بدلة كاملة، والسنيكرز بيخلي الطقم مش متكلف.'},
 {id:'k-denim-1', ar:'جينز وخروجة', occ:'خروجة', styles:['k-visit','k-play'], pieces:['k-shirt-print','k-jacket-denim','k-sneakers-red'],
  why:'قميص بطبعات تحت جاكيت جينز: طبقتين بنفس الدرجة، والسنيكرز الأحمر هو اللون اللي بيشد العين.'}
]);
