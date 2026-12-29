/* Global-store facts for lawn: official domain, categories, approximate price band, shipping to Egypt.
   Prices are TEXT on purpose (no API, no affiliate). Band = typical range in EGP, USD rounded at 1 USD = 53.88 EGP.
   Key-store bands re-measured from live listing pages 30 December 2026; others last verified 14 December 2026. */

var RATE = 53.88;
var PRICES_CHECKED = { ar: '٣٠ ديسمبر ٢٠٢٦', en: '30 December 2026' };

var STORE_META = {
  zara_eg: { domain: 'zara.com/eg', url: 'https://www.zara.com/eg/', cats: ["men", "women", "kids"], styles: ["casual", "formal"], egp: [1000, 7500], usd: [19, 139], ships: 'yes' },
  hm_eg: { domain: 'eg.hm.com', url: 'https://eg.hm.com/en/', cats: ["men", "women", "kids"], styles: ["casual"], egp: [400, 2800], usd: [7, 52], ships: 'yes' },
  massimodutti_eg: { domain: 'massimodutti.com/eg', url: 'https://www.massimodutti.com/eg/en/', cats: ["men", "women"], styles: ["formal"], egp: [1500, 8500], usd: [28, 158], ships: 'yes' },
  namshi_eg: { domain: 'namshi.com/eg', url: 'https://www.namshi.com/eg/', cats: ["men", "women", "kids"], styles: ["casual", "sport"], egp: [350, 3200], usd: [6, 59], ships: 'yes' },
  amazon_eg: { domain: 'amazon.eg', url: 'https://www.amazon.eg/', cats: ["men", "women", "kids"], styles: ["casual", "sport"], egp: [150, 2400], usd: [3, 45], ships: 'yes' },
  noon_eg: { domain: 'noon.com/egypt-en', url: 'https://www.noon.com/egypt-en/', cats: ["men", "women", "kids"], styles: ["casual", "sport"], egp: [70, 5600], usd: [1, 104], ships: 'yes' },
  jumia_eg: { domain: 'jumia.com.eg', url: 'https://www.jumia.com.eg/', cats: ["men", "women", "kids"], styles: ["casual"], egp: [100, 3800], usd: [2, 71], ships: 'yes' },
  decathlon_eg: { domain: 'decathlon.eg', url: 'https://www.decathlon.eg/en/', cats: ["men", "women", "kids"], styles: ["sport"], egp: [250, 4500], usd: [5, 84], ships: 'yes' },
  shein_eg: { domain: 'shein.com', url: 'https://m.shein.com/ar/', cats: ["women", "men", "kids"], styles: ["casual"], egp: [300, 2200], usd: [6, 41], ships: 'yes' },
  lcwaikiki_eg: { domain: 'lcwaikiki.com', url: 'https://www.lcwaikiki.com/eg-ar', cats: ["women", "men", "kids"], styles: ["casual"], egp: [300, 1600], usd: [6, 30], ships: 'check' },
  farfetch_eg: { domain: 'farfetch.com/eg', url: 'https://www.farfetch.com/eg/', cats: ["men", "women"], styles: ["formal"], egp: [4000, 45000], usd: [74, 835], ships: 'yes' },
  theoutnet: { domain: 'theoutnet.com', url: 'https://theoutnet.com/en-eg/', cats: ["women", "men"], styles: ["formal"], egp: [2000, 18000], usd: [37, 334], ships: 'check' },
  asos: { domain: 'asos.com', url: 'https://www.asos.com/', cats: ["men", "women"], styles: ["casual"], egp: [800, 5500], usd: [15, 102], ships: 'check' },
  uniqlo: { domain: 'uniqlo.com', url: 'https://www.uniqlo.com/', cats: ["men", "women"], styles: ["casual"], egp: [700, 3500], usd: [13, 65], ships: 'no' },
  yoox: { domain: 'yoox.com', url: 'https://www.yoox.com/', cats: ["men", "women"], styles: ["formal"], egp: [2500, 25000], usd: [46, 464], ships: 'check' },
  ssense: { domain: 'ssense.com', url: 'https://www.ssense.com/', cats: ["men", "women"], styles: ["formal"], egp: [6000, 60000], usd: [111, 1114], ships: 'check' },
  ounass: { domain: 'ounass.ae', url: 'https://www.ounass.ae/', cats: ["men", "women"], styles: ["formal"], egp: [6000, 60000], usd: [111, 1114], ships: 'check' },
  aivi: { domain: 'aivi.com', url: 'https://www.aivi.com/', cats: ["women"], styles: ["formal"], egp: [3000, 25000], usd: [56, 464], ships: 'check' },
  nordstrom_rack: { domain: 'nordstromrack.com', url: 'https://www.nordstromrack.com/', cats: ["men", "women", "kids"], styles: ["casual"], egp: [1500, 12000], usd: [28, 223], ships: 'check' },
  vinted: { domain: 'vinted.com', url: 'https://www.vinted.com/', cats: ["men", "women", "kids"], styles: ["casual"], egp: [100, 1500], usd: [2, 28], ships: 'check' },
  grailed: { domain: 'grailed.com', url: 'https://www.grailed.com/', cats: ["men"], styles: ["casual"], egp: [1500, 20000], usd: [28, 371], ships: 'check' },
  depop: { domain: 'depop.com', url: 'https://www.depop.com/', cats: ["men", "women"], styles: ["casual"], egp: [500, 6000], usd: [9, 111], ships: 'check' },
  ebay: { domain: 'ebay.com', url: 'https://www.ebay.com/', cats: ["men", "women", "kids"], styles: ["casual"], egp: [300, 8000], usd: [6, 148], ships: 'check' },
};

var SHIP_NOTE = {
  yes: { ar: 'بيشحن لمصر من المتجر الرسمي.', en: 'Ships to Egypt from the official store.' },
  check: { ar: 'شحن دولي، بس مصر مش مؤكدة من صفحة المتجر — أكد الشحن قبل الدفع.', en: 'International shipping, but Egypt is not confirmed on the store page — check before paying.' },
  no: { ar: 'مفيش شحن مباشر لمصر؛ الوصول بيكون عبر وسطاء شحن.', en: 'No direct shipping to Egypt; only via parcel forwarders.' }
};

var CAT_LABEL = { men: 'رجالي', women: 'حريمي', kids: 'أطفال' };
var STYLE_LABEL = { casual: 'كاجوال', formal: 'رسمي', sport: 'رياضي' };

/* Stores the global-stores pass added. Same record shape as STORES in stores.js,
   so the page renders them with the same layout and language fields. */
var EXTRA_STORES = [
  {
    id: 'hm_eg', name: 'H&M', group: 'egypt',
    strong: { ar: 'أساسيات لكل العيلة بسعر معقول، ومقاسات أطفال واسعة وبتتكرر كل موسم.', en: 'Family basics at a fair price, with a wide kids size range that returns every season.' },
    cheapest: { ar: 'التنزيلات النص الموسم وآخر الموسم، وأكترها على الأساسيات والأطفال.', en: 'Mid-season and end-of-season sales, strongest on basics and kids.' },
    waste: { ar: 'القطع الرسمية والجاكيتات — الخامة بتفرق بسرعة.', en: 'Formal pieces and tailoring — the fabric shows wear fast.' },
    egypt: { status: 'real', note: { ar: 'متجر مصري رسمي (eg.hm.com) وتوصيل محلي.', en: 'Official Egypt store (eg.hm.com) with local delivery.' } },
    offer: null
  },
  {
    id: 'namshi_eg', name: 'Namshi', group: 'egypt',
    strong: { ar: 'ماركات رياضية وكاجوال بأسعار أقل من المحلات، وتشكيلة أحذية كبيرة.', en: 'Sport and casual labels cheaper than the high street, with a big shoe range.' },
    cheapest: { ar: 'العروض الموسمية والكوبونات، وأحسنها على الأحذية والماركات الرياضية.', en: 'Seasonal offers and coupons, best on shoes and sportswear.' },
    waste: { ar: 'الرسمي والمناسبات — التشكيلة محدودة.', en: 'Formal and occasion wear — the range is thin.' },
    egypt: { status: 'real', note: { ar: 'موقع مصري رسمي (namshi.com/eg) وتوصيل لمصر.', en: 'Official Egypt site (namshi.com/eg) with delivery to Egypt.' } },
    offer: null
  },
  {
    id: 'massimodutti_eg', name: 'Massimo Dutti', group: 'egypt',
    strong: { ar: 'الرسمي والجاكيتات والجلد بخامات أحسن من متوسط السوق.', en: 'Formal wear, blazers and leather with better materials than the mid-market.' },
    cheapest: { ar: 'آخر الموسم (يناير ويوليو) بتنزيلات حقيقية على الجاكيتات.', en: 'End of season (January and July) brings real discounts on blazers.' },
    waste: { ar: 'الرياضي والكاجوال اليومي.', en: 'Sport and everyday casual.' },
    egypt: { status: 'real', note: { ar: 'سوق مصري على المتجر الرسمي (massimodutti.com/eg).', en: 'Egypt market on the official store (massimodutti.com/eg).' } },
    offer: null
  },
  {
    id: 'decathlon_eg', name: 'Decathlon Egypt', group: 'egypt',
    strong: { ar: 'الرياضي: أحذية وجير رياضي بأسعار معقولة وضمان على معظم القطع.', en: 'Sport: shoes and gear at fair prices, with a warranty on most items.' },
    cheapest: { ar: 'آخر الموسم وتخفيضات المخزون على الماركات الداخلية.', en: 'End of season and stock clearances on its own brands.' },
    waste: { ar: 'اللبس اليومي والرسمي — كله رياضي.', en: 'Everyday and formal wear — it is all sport.' },
    egypt: { status: 'real', note: { ar: 'متجر مصري رسمي (decathlon.eg) بتوصيل محلي.', en: 'Official Egypt store (decathlon.eg) with local delivery.' } },
    offer: null
  },
  {
    id: 'shein_eg', name: 'SHEIN', group: 'intl',
    strong: { ar: 'التنوع الكبير والسعر الرخيص، ومقاسات وأشكال مش موجودة في السوق المحلي.', en: 'Huge range and low prices, with cuts and sizes the local market does not carry.' },
    cheapest: { ar: 'طول السنة فيه كوبونات وأيام تخفيضات، بس السعر بيتغير كل يوم.', en: 'Coupons and sale days run all year, but the price moves daily.' },
    waste: { ar: 'الجودة والاسترجاع — القطعة بتوصل مختلفة عن الصورة أحيانًا، والاسترجاع بيتكلف.', en: 'Quality and returns — the piece can arrive unlike the photo, and returns cost.' },
    egypt: { status: 'nominal', note: { ar: 'بيشحن لمصر، بس الجمارك والاسترجاع على حسابك.', en: 'Ships to Egypt, but customs and returns are on you.' } },
    offer: null
  },
  {
    id: 'lcwaikiki_eg', name: 'LC Waikiki', group: 'intl',
    strong: { ar: 'أطفال وأساسيات بأسعار من أرخص اللي في السوق.', en: 'Kids and basics among the cheapest on the market.' },
    cheapest: { ar: 'العروض الموسمية والأطفال — بيتغيروا كل شهرين.', en: 'Seasonal offers and kids — they change every couple of months.' },
    waste: { ar: 'الرسمي والقطع اللي محتاجة خامة كويسة.', en: 'Formal wear and anything that needs good fabric.' },
    egypt: { status: 'check', note: { ar: 'فيه صفحة مصر على المتجر، بس الشحن والدفع لمصر محتاجين تأكيد من صفحة الشحن.', en: 'There is an Egypt page, but shipping and payment to Egypt need confirming on the delivery page.' } },
    offer: null
  }
];
