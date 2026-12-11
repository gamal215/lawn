/* ------------------------------------------------------------------
   Store links live here and nowhere else.
   To run affiliate links later, put the query fragment in AFFILIATE for
   that key (e.g. 'utm_source=lawn&aff=1234') after registering. Nothing
   in the layout changes, and no tag is invented here.
------------------------------------------------------------------ */
var LINKS = {
  farfetch_eg: 'https://www.farfetch.com/eg/',
  amazon_eg: 'https://www.amazon.eg/',
  noon_eg: 'https://www.noon.com/egypt-en/',
  jumia_eg: 'https://www.jumia.com.eg/',
  zara_eg: 'https://www.zara.com/eg/',
  theoutnet: 'https://theoutnet.com/en-eg/',
  yoox: 'https://www.yoox.com/',
  nordstrom_rack: 'https://www.nordstromrack.com/',
  aivi: 'https://www.aivi.com/',
  ounass: 'https://www.ounass.ae/',
  vinted: 'https://www.vinted.com/',
  grailed: 'https://www.grailed.com/',
  depop: 'https://www.depop.com/',
  ebay: 'https://www.ebay.com/',
  asos: 'https://www.asos.com/',
  uniqlo: 'https://www.uniqlo.com/',
  ssense: 'https://www.ssense.com/'
};

var AFFILIATE = {}; /* empty on purpose: no partner program is registered yet */

function storeUrl(key) {
  var url = LINKS[key] || '#';
  var tag = AFFILIATE[key];
  if (!tag) return url;
  return url + (url.indexOf('?') > -1 ? '&' : '?') + tag;
}

var CHECKED = { ar: '١١ ديسمبر ٢٠٢٦', en: '11 December 2026' };

/* One record per store.
   strong   what it is genuinely good at
   cheapest when it is really cheapest (a window, not a number that goes stale)
   waste    what it is a waste of time for
   egypt    real | nominal | no | check, with the reason
   offer    stays null until there is something current and checked to say;
            it renders only when filled, so nothing goes stale on its own. */
var STORES = [
  {
    id: 'amazon_eg', name: 'Amazon.eg', group: 'egypt',
    strong: { ar: 'التوفر: المقاس والماركة اللي مش لاقيها في محل قريب، وتوصيل محلي في مصر.', en: 'Availability: the size and brand you cannot find in a shop nearby, delivered locally.' },
    cheapest: { ar: 'العروض بتتكرر طول السنة، وأقواها في الجمعة البيضاء (نوفمبر). قبل أي شراء شوف تاريخ السعر.', en: 'Offers run all year; the strongest are in White Friday (November). Check the price history before you buy.' },
    waste: { ar: 'الأزياء مش أقوى قسم فيه، والتشكيلة بتخلط بين بايعين مختلفين في الجودة.', en: 'Fashion is not its strongest section, and the range mixes sellers of very different quality.' },
    egypt: { status: 'real', note: { ar: 'توصيل محلي، والاسترجاع من حسابك والمدة بتظهر على صفحة المنتج.', en: 'Local delivery. Returns go through your account, and the window shows on the product page.' } },
    offer: null
  },
  {
    id: 'noon_eg', name: 'noon Egypt', group: 'egypt',
    strong: { ar: 'العروض والكوبونات، والتوصيل السريع جوه القاهرة والجيزة.', en: 'Offers, coupons and fast delivery inside Cairo and Giza.' },
    cheapest: { ar: 'العروض الأسبوعية والمناسبات (رمضان، الجمعة البيضاء).', en: 'Weekly offers and seasonal moments (Ramadan, White Friday).' },
    waste: { ar: 'الماركات العالمية الحقيقية قليلة، وكثير من القطع بأسامي تجارية محلية.', en: 'Real international labels are thin; many pieces carry local house names.' },
    egypt: { status: 'real', note: { ar: 'توصيل محلي، والاسترجاع خلال ١٥ يوم من الاستلام حسب سياسة نون.', en: 'Local delivery. Returns within 15 days of delivery, per noon\u2019s own policy.' } },
    offer: null
  },
  {
    id: 'farfetch_eg', name: 'FARFETCH Egypt', group: 'egypt',
    strong: { ar: 'ماركات عالمية حقيقية في مكان واحد، ومنها قسم أوتلت.', en: 'Real international labels in one place, including an outlet section.' },
    cheapest: { ar: 'الأوتلت وقسم التخفيضات، وأعمقها آخر الموسم. الخصومات بتتغير كل أسبوع.', en: 'The outlet and sale section, deepest at the end of a season. Discounts rotate weekly.' },
    waste: { ar: 'الأسعار الكاملة غالية، والشحن والجمارك بيزودوا الإجمالي.', en: 'Full prices are high, and shipping plus duties add to the total.' },
    egypt: { status: 'real', note: { ar: 'موقع مخصص لمصر، والشحن والجمارك بيظهروا في الشيك أوت قبل الدفع.', en: 'A dedicated Egypt site; shipping and any duties show at checkout before you pay.' } },
    offer: null
  },
  {
    id: 'zara_eg', name: 'Zara Egypt', group: 'egypt',
    strong: { ar: 'قصّات نضيفة وأساسيات بتعيش، ومقاسات ثابتة تعرفها من مرة.', en: 'Clean cuts and basics that last, with sizing you learn once.' },
    cheapest: { ar: 'آخر يناير وآخر يوليو، ولما القطعة توصل آخر مقاساتها.', en: 'Late January and late July, and when a piece reaches its last sizes.' },
    waste: { ar: 'الأسعار الكاملة مش قيمة مقابل السعر، والترندات بتقدم بسرعة.', en: 'Full prices are not great value, and the trends age fast.' },
    egypt: { status: 'real', note: { ar: 'موقع لمصر، والشحن والاسترجاع على صفحات الموقع نفسه.', en: 'An Egypt site; shipping and returns sit on the site\u2019s own pages.' } },
    offer: null
  },
  {
    id: 'jumia_eg', name: 'Jumia', group: 'egypt',
    strong: { ar: 'أرخص في الأساسيات والاحتياجات الصغيرة.', en: 'Cheapest on basics and small needs.' },
    cheapest: { ar: 'الحملات الموسمية (الجمعة البيضاء، رمضان).', en: 'Seasonal campaigns (White Friday, Ramadan).' },
    waste: { ar: 'الأزياء: الجودة بتتفاوت كتير حسب البايع، والصور مش دايمًا حقيقية.', en: 'Fashion: quality varies a lot by seller, and the photos are not always accurate.' },
    egypt: { status: 'real', note: { ar: 'توصيل محلي، والاسترجاع حسب القسم والبايع فاقراه على صفحة المنتج.', en: 'Local delivery; returns depend on the category and seller, so read the product page.' } },
    offer: null
  },
  {
    id: 'theoutnet', name: 'THE OUTNET', group: 'egypt',
    strong: { ar: 'أوتلت للعلامات الفاخرة: نفس الماركات بأسعار أقل بكتير.', en: 'The outlet for luxury labels: the same brands at a fraction of the price.' },
    cheapest: { ar: 'التخفيضات بتتغير كل أسبوع، وأعمقها آخر الموسم. المقاسات هي التمن.', en: 'Discounts rotate weekly and go deepest at the end of a season. Sizes are the price.' },
    waste: { ar: 'لو محتاج مقاس معين أو موديل السنة دي، أو لسه مش عارف مقاسك في الماركة.', en: 'If you need a specific size or this season\u2019s style, or you do not know your size in that label yet.' },
    egypt: { status: 'real', note: { ar: 'فيه نسخة مصرية للموقع، والإرجاع خلال ٢٨ يوم من الاستلام حسب سياسة الإرجاع بتاعتهم.', en: 'There is an Egypt version of the site; returns within 28 days of delivery per their policy.' } },
    offer: null
  },
  {
    id: 'asos', name: 'ASOS', group: 'intl',
    strong: { ar: 'تشكيلة كبيرة تقارن فيها بسرعة، وأساسيات بأسعار متوسطة.', en: 'A big range to compare quickly, and basics at mid prices.' },
    cheapest: { ar: 'آخر الموسم، وخصومات منتصف الموسم.', en: 'End of season, and the mid-season discounts.' },
    waste: { ar: 'الجودة بتتفاوت كتير بين الماركات على نفس الموقع، والصور بتبالغ في القماش.', en: 'Quality varies a lot between brands on the same site, and the photos flatter the fabric.' },
    egypt: { status: 'check', note: { ar: 'موقع عالمي: اختار مصر من صفحة الشحن وشوف الرقم النهائي قبل الدفع.', en: 'A global site: set Egypt on the shipping page and read the final total before paying.' } },
    offer: null
  },
  {
    id: 'uniqlo', name: 'UNIQLO', group: 'intl',
    strong: { ar: 'أساسيات بجودة ثابتة: التيشيرتات والقطنيات والبنطلونات.', en: 'Basics with consistent quality: tees, cottons, trousers.' },
    cheapest: { ar: 'عروض محدودة بتتكرر طول السنة، وأكتر آخر الموسم.', en: 'Limited-time offers that repeat through the year, more of them at the end of a season.' },
    waste: { ar: 'الشحن لمصر: مفيش موقع لمصر حسب اللي اتأكدنا منه.', en: 'Shipping to Egypt: no Egypt site as far as we could check.' },
    egypt: { status: 'check', note: { ar: 'مفيش موقع لمصر دلوقتي، فالشحن بيكون من موقع بلد تاني.', en: 'No Egypt site right now, so orders come from another country\u2019s site.' } },
    offer: null
  },
  {
    id: 'ssense', name: 'SSENSE', group: 'intl',
    strong: { ar: 'ديزاينر مستقل وفاخر في مكان واحد.', en: 'Independent and luxury designers in one place.' },
    cheapest: { ar: 'قسم التخفيضات آخر الموسم، وأحيانًا بينزل لنص السعر.', en: 'The sale section at the end of a season, sometimes down to half price.' },
    waste: { ar: 'لو ميزانيتك محدودة: الأسعار عالية والقطع مش أساسيات.', en: 'If your budget is tight: prices are high and the pieces are not basics.' },
    egypt: { status: 'check', note: { ar: 'شحن دولي، والجمارك حسب البلد وبتظهر في الشيك أوت.', en: 'International shipping; duties depend on the country and show at checkout.' } },
    offer: null
  },
  {
    id: 'yoox', name: 'YOOX', group: 'intl',
    strong: { ar: 'تشكيلة أوسع من الأوتلت الفاخر وأسعار أقل، وقطع مش موجودة في مكان تاني.', en: 'A wider range than the luxury outlets at lower prices, with pieces you will not find elsewhere.' },
    cheapest: { ar: 'عروض متجددة طول السنة، وأعمقها آخر الموسم.', en: 'Rolling offers all year, deepest at the end of a season.' },
    waste: { ar: 'البحث: الفلاتر ضخمة والصور قديمة، فبتقضي وقت طويل لحد ما تلاقي حاجة.', en: 'Searching: the filters are huge and the photos are dated, so it takes a while to find something.' },
    egypt: { status: 'check', note: { ar: 'شحن دولي، والجمارك بتتحسب في الشيك أوت لو الموقع قادر يحسبها لبلدك.', en: 'International shipping; duties are calculated at checkout where the site can calculate them for your country.' } },
    offer: null
  },
  {
    id: 'nordstrom_rack', name: 'Nordstrom Rack', group: 'intl',
    strong: { ar: 'أحذية وماركات أمريكية بأسعار أوتلت.', en: 'Shoes and American brands at outlet prices.' },
    cheapest: { ar: 'تخفيضات إضافية على آخر المقاسات، وأكتر حول المواسم الأمريكية.', en: 'Extra clearance on last sizes, more of it around US holidays.' },
    waste: { ar: 'الشحن لمصر: الإجمالي بيغلى في الآخر، فقارن قبل ما تكمل.', en: 'Shipping to Egypt: the total climbs at the end, so compare before you go on.' },
    egypt: { status: 'nominal', note: { ar: 'أمريكي، فالشحن والجمارك بيتحسبوا في الشيك أوت.', en: 'US-based, so shipping and duties are calculated at checkout.' } },
    offer: null
  },
  {
    id: 'aivi', name: 'AIVI (ex-6thStreet)', group: 'intl',
    strong: { ar: 'ماركات عالمية بشحن في الخليج.', en: 'Global brands shipping in the Gulf.' },
    cheapest: { ar: 'العروض المتكررة على الماركات الرياضية واليومية.', en: 'Frequent promotions on sport and everyday brands.' },
    waste: { ar: 'مصر: الشحن مش لمصر.', en: 'Egypt: it does not ship there.' },
    egypt: { status: 'no', note: { ar: 'الشحن للخليج أساسًا.', en: 'Shipping is mainly within the Gulf.' } },
    offer: null
  },
  {
    id: 'ounass', name: 'OUNASS', group: 'intl',
    strong: { ar: 'فاخر في الخليج بتوصيل سريع جوه الخليج.', en: 'Luxury in the Gulf with fast delivery inside it.' },
    cheapest: { ar: 'قسم التخفيضات آخر الموسم.', en: 'The sale section at the end of a season.' },
    waste: { ar: 'مصر: مش لمصر.', en: 'Egypt: not available there.' },
    egypt: { status: 'no', note: { ar: 'الشحن في الخليج.', en: 'Shipping is in the Gulf.' } },
    offer: null
  },
  {
    id: 'vinted', name: 'Vinted', group: 'second',
    strong: { ar: 'مستعمل بين أفراد بأسعار منخفضة، وماركات نضيفة.', en: 'Peer-to-peer resale at low prices, with clean branded pieces.' },
    cheapest: { ar: 'طول السنة: السعر بيتحدد من البايع مش من موسم.', en: 'All year: the seller sets the price, not the season.' },
    waste: { ar: 'مصر: الخدمة مش متاحة فيها.', en: 'Egypt: the service is not available there.' },
    egypt: { status: 'no', note: { ar: 'موجود في أوروبا وأمريكا وأستراليا. ينفع لو عندك عنوان هناك.', en: 'Available in Europe, the US and Australia. Works if you have an address there.' } },
    offer: null
  },
  {
    id: 'grailed', name: 'Grailed', group: 'second',
    strong: { ar: 'مستعمل مخصص للرجالي والماركات، ومنه قطع نادرة.', en: 'Second-hand focused on menswear and designer, including rare pieces.' },
    cheapest: { ar: 'القطع اللي باقية كتير، والبايعين اللي عايزين يبيعوا بسرعة.', en: 'Pieces that sit unsold, and sellers who want a quick sale.' },
    waste: { ar: 'الشحن: كل بايع بيشحن لوحده، فالتكلفة بتختلف كل مرة.', en: 'Shipping: every seller ships alone, so the cost changes each time.' },
    egypt: { status: 'check', note: { ar: 'الشحن من البايع، فاسأله عن مصر قبل الشراء.', en: 'Shipping comes from each seller, so ask about Egypt before buying.' } },
    offer: null
  },
  {
    id: 'depop', name: 'Depop', group: 'second',
    strong: { ar: 'مستعمل شبابي وقطع مش موجودة في المتاجر.', en: 'Younger resale market with pieces you cannot find in stores.' },
    cheapest: { ar: 'القطع الفينتاج والستايل الشخصي.', en: 'Vintage and one-off personal styles.' },
    waste: { ar: 'الشحن لمصر: بيتحدد من البايع.', en: 'Shipping to Egypt: set by each seller.' },
    egypt: { status: 'check', note: { ar: 'الشحن من البايع، فاسأله عن مصر.', en: 'Shipping comes from each seller, so ask about Egypt.' } },
    offer: null
  },
  {
    id: 'ebay', name: 'eBay', group: 'second',
    strong: { ar: 'كل حاجة، ومنها ماركات جديدة ومستعملة.', en: 'Everything, including new and used brands.' },
    cheapest: { ar: 'المزادات والبايعين اللي عايزين يبيعوا بسرعة.', en: 'Auctions and sellers who want a quick sale.' },
    waste: { ar: 'الوقت: لازم تراجع تقييم البايع وسياسة الإرجاع في كل مرة.', en: 'Time: you have to check the seller rating and returns policy every time.' },
    egypt: { status: 'check', note: { ar: 'الشحن والاسترجاع حسب البايع، فاقرا الصفحة قبل الشراء.', en: 'Shipping and returns depend on the seller, so read the page first.' } },
    offer: null
  }
];

var GROUPS = [
  { id: 'egypt', ar: 'بتوصل مصر فعليًا', en: 'Really ships to Egypt' },
  { id: 'intl', ar: 'شحن دولي، اتأكد قبل الشراء', en: 'International shipping, check first' },
  { id: 'second', ar: 'مستعمل، حسب البايع أو البلد', en: 'Second-hand, depends on seller or country' }
];

/* "Which store do I open?" one need at a time. */
var NEEDS = [
  {
    id: 'basics', ar: 'أساسيات كل يوم', en: 'Everyday basics', pick: ['zara_eg', 'amazon_eg'],
    why: { ar: 'الأساسيات محتاجة قماش يعيش ومقاس تعرفه، وتوصيل لمصر من غير حسابات. دول الاتنين الأقرب لده.', en: 'Basics need fabric that lasts, a size you know, and delivery to Egypt without surprises. These two come closest.' }
  },
  {
    id: 'designer', ar: 'ماركة غالية بأقل سعر', en: 'A designer piece for less', pick: ['theoutnet', 'farfetch_eg'],
    why: { ar: 'الأوتلت بيبيع نفس الماركات بخصم حقيقي، والتمن إن المقاسات أقل والموديل موسم فات. الاتنين فيهم توصيل لمصر.', en: 'The outlets sell the same labels at a real discount. The price is fewer sizes and last season\u2019s styles. Both deliver to Egypt.' }
  },
  {
    id: 'now', ar: 'حاجة محتاجها بكرة', en: 'Something you need tomorrow', pick: ['noon_eg', 'amazon_eg'],
    why: { ar: 'التوصيل المحلي هو الفرق. الشحن الدولي بيمشي بالأسابيع مهما كان السعر حلو.', en: 'Local delivery is the difference. International shipping runs in weeks, however good the price.' }
  },
  {
    id: 'sale', ar: 'خصم حقيقي على ماركة معروفة', en: 'A real discount on a known brand', pick: ['farfetch_eg', 'theoutnet'],
    why: { ar: 'الاتنين بيعرضوا السعر قبل وبعد، وفيهم إرجاع واضح. قارن الإجمالي بعد الشحن، مش الخصم لوحده.', en: 'Both show the before and after price and have a clear returns route. Compare the total with shipping, not the discount alone.' }
  },
  {
    id: 'used', ar: 'مستعمل نضيف', en: 'Second-hand', pick: ['grailed', 'ebay'],
    why: { ar: 'أعلى قيمة للماركات، بس الشحن من البايع لمصر مش مضمون. اسأله قبل ما تدفع، واتأكد من مقاسك.', en: 'The best value on brands, but seller shipping to Egypt is not guaranteed. Ask before paying, and know your size.' }
  },
  {
    id: 'first', ar: 'أول مرة أشتري أونلاين', en: 'My first online order', pick: ['amazon_eg', 'noon_eg'],
    why: { ar: 'ابدأ بمتجر محلي بإرجاع واضح، عشان تعرف مقاسك في الماركة قبل ما تدفع شحن دولي.', en: 'Start with a local store with clear returns, so you learn your size before paying international shipping.' }
  }
];
