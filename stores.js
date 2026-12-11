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

/* One record per store. `offer` stays empty until there is something current
   and checked to say; it renders only when filled, so nothing goes stale on
   the page by itself. */
var STORES = [
  {
    id: 'farfetch_eg', name: 'FARFETCH Egypt', group: 'egypt',
    good: { ar: 'ماركات عالمية في مكان واحد، ومنها قسم أوتلت.', en: 'Global designers in one place, including an outlet section.' },
    cheap: { ar: 'الأوتلت وقسم التخفيضات، وأكتر لما الموسم يخلص.', en: 'The outlet and sale section, most of all at the end of a season.' },
    delivery: { ar: 'فيه موقع مخصص لمصر. الشحن والجمارك بيظهروا في الشيك أوت قبل الدفع حسب صفحة المساعدة بتاعتهم.', en: 'A dedicated Egypt site. Shipping and any duties show at checkout before you pay, per their help pages.' },
    when: { ar: 'لما تكون عايز ماركة معروفة بضمان إرجاع، مش أرخص سعر ممكن.', en: 'When you want a known label with a real returns process, not the lowest possible price.' },
    offer: null
  },
  {
    id: 'amazon_eg', name: 'Amazon.eg', group: 'egypt',
    good: { ar: 'كل حاجة، وأسهل مكان تتبع فيه السعر قبل ما تشتري.', en: 'Everything, and the easiest place to track a price before you buy.' },
    cheap: { ar: 'الأساسيات والماركات اللي بتشارك في العروض، مش بالضرورة الأرخص في الأزياء.', en: 'Basics and brands that join the promotions; not necessarily the cheapest for fashion.' },
    delivery: { ar: 'توصيل محلي في مصر. الاسترجاع من حسابك، والمدة بتظهر على صفحة المنتج نفسه.', en: 'Local delivery in Egypt. Returns go through your account, and the window shows on the product page itself.' },
    when: { ar: 'لما تحتاج حاجة بسرعة، أو عايز تشوف تاريخ السعر قبل ما تقرر.', en: 'When you need something fast, or want to see the price history before deciding.' },
    offer: null
  },
  {
    id: 'noon_eg', name: 'noon Egypt', group: 'egypt',
    good: { ar: 'ماركات وأقسام أزياء واسعة، وعروض متكررة.', en: 'Brands and wide fashion sections, with frequent promotions.' },
    cheap: { ar: 'العروض الأسبوعية والكوبونات، وأكتر في المواسم.', en: 'Weekly offers and coupons, more of them in sale seasons.' },
    delivery: { ar: 'توصيل محلي. الاسترجاع خلال ١٥ يوم من الاستلام حسب سياسة نون.', en: 'Local delivery. Returns within 15 days of delivery, per noon\u2019s own policy.' },
    when: { ar: 'لما تلاقي نفس القطعة أرخص هنا، أو محتاجها بكرة.', en: 'When the same piece is cheaper here, or you need it tomorrow.' },
    offer: null
  },
  {
    id: 'jumia_eg', name: 'Jumia', group: 'egypt',
    good: { ar: 'أرخص في الأساسيات والأسعار الصغيرة.', en: 'Cheaper on basics and low price points.' },
    cheap: { ar: 'المنتجات المحلية والماركات الاقتصادية.', en: 'Local products and budget brands.' },
    delivery: { ar: 'توصيل محلي. الاسترجاع متاح، والمدة بتختلف حسب القسم والبايع، فاقراها على صفحة المنتج.', en: 'Local delivery. Returns exist but the window varies by category and seller, so read it on the product page.' },
    when: { ar: 'لما تكون بتشتري حاجة بسيطة ومش فارق معاك الماركة، بس راجع تقييم البايع.', en: 'When it is a simple item and the brand does not matter, but check the seller rating.' },
    offer: null
  },
  {
    id: 'zara_eg', name: 'Zara Egypt', group: 'egypt',
    good: { ar: 'قصّات وأساسيات بتعيش، ومقاسات ثابتة تعرفها من مرة.', en: 'Cuts and basics that last, with sizing you learn once.' },
    cheap: { ar: 'التخفيضات آخر الموسم: آخر يناير وآخر يوليو.', en: 'End-of-season sales: late January and late July.' },
    delivery: { ar: 'موقع لمصر. تفاصيل الشحن والاسترجاع على صفحة الموقع.', en: 'An Egypt site. Shipping and return details sit on the site\u2019s own pages.' },
    when: { ar: 'لما تعرف مقاسك في زارا وعايز قطعة تلبسها كتير.', en: 'When you know your Zara size and want a piece you will wear a lot.' },
    offer: null
  },
  {
    id: 'theoutnet', name: 'THE OUTNET', group: 'outlet',
    good: { ar: 'أوتلت العلامات الفاخرة، وموديلات مواسم فاتت بأسعار أقل بكتير.', en: 'The outlet for luxury labels: past-season styles at a fraction of the price.' },
    cheap: { ar: 'الماركات الفاخرة نفسها. الموقع بيقول خصم لحد ٧٠٪.', en: 'Luxury labels themselves. The site says up to 70% off.' },
    delivery: { ar: 'فيه نسخة مصرية للموقع، والإرجاع خلال ٢٨ يوم من الاستلام حسب سياسة الإرجاع بتاعتهم.', en: 'There is an Egypt version of the site, and returns within 28 days of delivery per their return policy.' },
    when: { ar: 'لما تكون عايز ماركة فاخرة ومستعد تقبل اختيار مقاسات أقل.', en: 'When you want a luxury label and accept a thinner size choice.' },
    offer: null
  },
  {
    id: 'yoox', name: 'YOOX', group: 'outlet',
    good: { ar: 'ديزاينر بتشكيلة أوسع وأسعار أقل من الأوتلت الفاخر.', en: 'Designer with a wider range and lower prices than the luxury outlets.' },
    cheap: { ar: 'قطع الموسم الفايت والمقاسات المتفرقة.', en: 'Past-season pieces and the odd leftover size.' },
    delivery: { ar: 'شحن بتكلفة ثابتة، والجمارك بتتحسب في الشيك أوت لو الموقع قادر يحسبها لبلدك.', en: 'Flat shipping cost, and duties are calculated at checkout where the site can calculate them for your country.' },
    when: { ar: 'لما تدور على قطعة معينة أو مقاس نادر بسعر أقل.', en: 'When you are hunting one specific piece or a rare size for less.' },
    offer: null
  },
  {
    id: 'nordstrom_rack', name: 'Nordstrom Rack', group: 'outlet',
    good: { ar: 'أوتلت أمريكي كبير، ماركات أمريكية وأحذية.', en: 'The large US outlet: American brands and shoes.' },
    cheap: { ar: 'الأحذية والماركات الأمريكية اللي مش بتوصل مصر بسهولة.', en: 'Shoes and American labels that are hard to find in Egypt.' },
    delivery: { ar: 'أمريكي، فالشحن لمصر بيتحسب في الشيك أوت. راجع الجمارك قبل الدفع.', en: 'US-based, so shipping to Egypt is calculated at checkout. Check duties before paying.' },
    when: { ar: 'لما تلاقي شحن لمصر بسعر معقول، وإلا الإجمالي بيغلى في الآخر.', en: 'When shipping to Egypt is reasonable, otherwise the total climbs at the end.' },
    offer: null
  },
  {
    id: 'aivi', name: 'AIVI (ex-6thStreet)', group: 'outlet',
    good: { ar: 'ماركات عالمية بشحن في الخليج.', en: 'Global brands shipping in the Gulf.' },
    cheap: { ar: 'العروض المتكررة على الماركات الرياضية واليومية.', en: 'Frequent promotions on sport and everyday brands.' },
    delivery: { ar: 'الشحن للخليج أساسًا، فاتأكد من مصر قبل الشراء.', en: 'Shipping is mainly within the Gulf, so check Egypt before ordering.' },
    when: { ar: 'لو انت في الخليج أو بتشحن لعنوان هناك.', en: 'If you are in the Gulf or shipping to an address there.' },
    offer: null
  },
  {
    id: 'ounass', name: 'OUNASS', group: 'outlet',
    good: { ar: 'فاخر في الخليج، وتوصيل سريع جوه الخليج.', en: 'Luxury in the Gulf, with fast delivery inside it.' },
    cheap: { ar: 'قسم التخفيضات، وأكتر في آخر الموسم.', en: 'The sale section, most of all at the end of a season.' },
    delivery: { ar: 'الشحن في الخليج، فاتأكد من مصر قبل الشراء.', en: 'Shipping is in the Gulf, so check Egypt before ordering.' },
    when: { ar: 'لو انت في الخليج وعايز ماركة فاخرة بسرعة.', en: 'If you are in the Gulf and want a luxury piece quickly.' },
    offer: null
  },
  {
    id: 'vinted', name: 'Vinted', group: 'second',
    good: { ar: 'بيع وشرا مستعمل بين أفراد بأسعار منخفضة.', en: 'Peer-to-peer resale at low prices.' },
    cheap: { ar: 'الماركات المستعملة النضيفة، والقطع اللي بتتلبس مرة أو مرتين.', en: 'Clean second-hand brands and pieces worn once or twice.' },
    delivery: { ar: 'موجود في أوروبا وأمريكا وأستراليا، ومش في مصر. ينفع لو عندك عنوان هناك.', en: 'Available in Europe, the US and Australia, not in Egypt. Works if you have an address there.' },
    when: { ar: 'لو عندك عنوان في أوروبا، أو حد هناك يقدر يبعتلك.', en: 'If you have an address in Europe, or someone there can send it on.' },
    offer: null
  },
  {
    id: 'grailed', name: 'Grailed', group: 'second',
    good: { ar: 'مستعمل مخصص للرجالي والماركات.', en: 'Second-hand focused on menswear and designer.' },
    cheap: { ar: 'قطع ديزاينر مستعملة، ومنها حاجات نادرة.', en: 'Used designer pieces, including rare ones.' },
    delivery: { ar: 'الشحن من البايع، فاسأله عن الشحن لمصر قبل ما تشتري.', en: 'Shipping comes from each seller, so ask about Egypt before buying.' },
    when: { ar: 'لما تدور على قطعة ماركة مش موجودة جديدة.', en: 'When you want a brand piece that is not sold new anymore.' },
    offer: null
  },
  {
    id: 'depop', name: 'Depop', group: 'second',
    good: { ar: 'مستعمل شبابي وقطع مش موجودة في المتاجر.', en: 'Younger resale market with pieces you cannot find in stores.' },
    cheap: { ar: 'القطع الفينتاج والستايل الشخصي.', en: 'Vintage and one-off personal styles.' },
    delivery: { ar: 'الشحن من البايع، فاسأله عن مصر.', en: 'Shipping comes from each seller, so ask about Egypt.' },
    when: { ar: 'لما تدور على حاجة مش منتشرة.', en: 'When you want something not everyone has.' },
    offer: null
  },
  {
    id: 'ebay', name: 'eBay', group: 'second',
    good: { ar: 'كل حاجة، ومنها ماركات جديدة ومستعملة.', en: 'Everything, including new and used brands.' },
    cheap: { ar: 'المزادات والبايعين اللي عايزين يبيعوا بسرعة.', en: 'Auctions and sellers who want a quick sale.' },
    delivery: { ar: 'الشحن والاسترجاع حسب البايع، فاقرا الصفحة قبل الشراء.', en: 'Shipping and returns depend on the seller, so read the page first.' },
    when: { ar: 'لما تلاقي بايع بيشحن لمصر وتقييمه عالي.', en: 'When you find a seller who ships to Egypt and has a strong rating.' },
    offer: null
  },
  {
    id: 'asos', name: 'ASOS', group: 'everyday',
    good: { ar: 'أساسيات وماركات شبابية بأسعار متوسطة، وتشكيلة كبيرة تقارن فيها بسرعة.', en: 'Basics and young brands at mid prices, with a big range to compare quickly.' },
    cheap: { ar: 'آخر الموسم، والماركات اللي بتشارك في التخفيضات.', en: 'End of season, and the brands that join the sales.' },
    delivery: { ar: 'موقع عالمي. اختار مصر من صفحة الشحن وشوف الرقم النهائي قبل الدفع.', en: 'A global site. Set Egypt on the shipping page and read the final total before paying.' },
    when: { ar: 'لما عايز تشوف اختيارات كتير في مكان واحد.', en: 'When you want a lot of choice in one place.' },
    offer: null
  },
  {
    id: 'uniqlo', name: 'UNIQLO', group: 'everyday',
    good: { ar: 'أساسيات بجودة ثابتة وأسعار معقولة.', en: 'Basics with consistent quality at fair prices.' },
    cheap: { ar: 'التيشيرتات والقطنيات والبنطلونات، وأكتر في التخفيضات المحدودة.', en: 'Tees, cottons and trousers, most of all in their limited-time offers.' },
    delivery: { ar: 'مفيش موقع لمصر دلوقتي حسب اللي اتأكدنا منه، فالشحن بيكون من موقع بلد تاني.', en: 'No Egypt site as far as we could check, so orders come from another country\u2019s site.' },
    when: { ar: 'لما تكون عايز أساسيات تلبس كتير بسعر معقول.', en: 'When you want basics you will wear constantly, at a fair price.' },
    offer: null
  },
  {
    id: 'ssense', name: 'SSENSE', group: 'everyday',
    good: { ar: 'ديزاينر مستقل وفاخر في مكان واحد.', en: 'Independent and luxury designers in one place.' },
    cheap: { ar: 'قسم التخفيضات، اللي بيوصل لنص السعر.', en: 'The sale section, which can reach half price.' },
    delivery: { ar: 'شحن دولي، والجمارك حسب البلد وبتظهر في الشيك أوت.', en: 'International shipping; duties depend on the country and show at checkout.' },
    when: { ar: 'لما تدور على ماركة مستقلة مش موجودة في المتاجر الكبيرة.', en: 'When you want an independent label the big stores do not carry.' },
    offer: null
  }
];

var GROUPS = [
  { id: 'egypt', ar: 'بتوصل مصر', en: 'Ships to Egypt' },
  { id: 'outlet', ar: 'أوتلت وماركات بخصم', en: 'Off-price and outlet' },
  { id: 'second', ar: 'مستعمل', en: 'Second-hand' },
  { id: 'everyday', ar: 'أساسيات ويومي', en: 'Everyday and high street' }
];

/* "Which store do I open?" one need at a time. */
var NEEDS = [
  {
    id: 'basics', ar: 'أساسيات كل يوم', en: 'Everyday basics', pick: ['uniqlo', 'asos'],
    why: { ar: 'الأساسيات محتاجة قماش يعيش وسعر معقول، مش ماركة. الاتنين دول أقرب حاجة لده.', en: 'Basics need fabric that lasts and a fair price, not a label. These two are closest to that.' }
  },
  {
    id: 'designer', ar: 'ماركة غالية بأقل سعر', en: 'A designer piece for less', pick: ['theoutnet', 'yoox'],
    why: { ar: 'الأوتلت بيبيع نفس الماركات بخصم حقيقي، والتمن إن المقاسات أقل والموديل موسم فات.', en: 'The outlets sell the same labels at a real discount. The price is fewer sizes and last season\u2019s styles.' }
  },
  {
    id: 'now', ar: 'حاجة محتاجها بكرة في مصر', en: 'Something you need tomorrow in Egypt', pick: ['noon_eg', 'amazon_eg'],
    why: { ar: 'التوصيل المحلي هو الفرق. الشحن الدولي بيمشي بالأسابيع مهما كان السعر حلو.', en: 'Local delivery is the difference. International shipping runs in weeks, however good the price.' }
  },
  {
    id: 'sale', ar: 'خصم حقيقي على ماركة معروفة', en: 'A real discount on a known brand', pick: ['farfetch_eg', 'theoutnet'],
    why: { ar: 'الاتنين بيعرضوا السعر قبل وبعد، وفيهم إرجاع واضح. قارن الإجمالي بعد الشحن، مش الخصم لوحده.', en: 'Both show the before and after price and have a clear returns route. Compare the total with shipping, not the discount alone.' }
  },
  {
    id: 'used', ar: 'مستعمل نضيف', en: 'Second-hand', pick: ['vinted', 'grailed'],
    why: { ar: 'أعلى قيمة للماركات. محتاج تعرف مقاسك في الماركة، وتسأل عن العيوب وصور التيكيت.', en: 'The best value on brands. You need your size in that brand, and to ask about flaws and tag photos.' }
  },
  {
    id: 'first', ar: 'أول مرة أشتري أونلاين وعايز إرجاع سهل', en: 'First online order, easy returns', pick: ['amazon_eg', 'noon_eg'],
    why: { ar: 'ابدأ بمتجر محلي بإرجاع واضح، عشان تعرف مقاسك في الماركة قبل ما تدفع شحن دولي.', en: 'Start with a local store with clear returns, so you learn your size before paying international shipping.' }
  }
];
