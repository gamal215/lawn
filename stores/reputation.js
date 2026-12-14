/* ------------------------------------------------------------------
   سجل الشكاوى والتقييمات — ده المصدر الوحيد للنسبة والتقييم.
   فاضي عن قصد: مفيش شكوى ولا تقييم مكتوب من الموقع.
   أي شكوى مؤكدة أو تقييم حقيقي بيتسجل هنا بتاريخه ورقم صفقته.
------------------------------------------------------------------ */
var REPUTATION = {
  /* شكوى: { store:'zara_eg', deal:'L-2026-0001', date:'2026-12-14',
              status:'open' | 'confirmed' | 'rejected', kind:'تأخير شحن', detail:'' } */
  complaints: [],

  /* تقييم: { store:'zara_eg', deal:'L-2026-0001', date:'2026-12-14',
              stars:4, by:'customer' | 'merchant', comment:'' } */
  ratings: []
};

function repOf(storeId) {
  var C = LAWN.complaints;
  var confirmed = 0, open = 0, rejected = 0;
  REPUTATION.complaints.forEach(function (c) {
    if (c.store !== storeId) return;
    if (c.status === 'confirmed') confirmed++;
    else if (c.status === 'open') open++;
    else rejected++;
  });
  var mine = REPUTATION.ratings.filter(function (r) { return r.store === storeId; });
  var rating = C.ratingStart;
  if (mine.length) {
    var sum = 0;
    mine.forEach(function (r) { sum += Number(r.stars) || 0; });
    rating = sum / mine.length;
  }
  rating = rating - open * C.openPenalty - confirmed * C.confirmedPenalty;
  if (rating < C.minRating) rating = C.minRating;

  return {
    confirmed: confirmed,
    open: open,
    rejected: rejected,
    ratings: mine.length,
    rating: Math.round(rating * 100) / 100,
    rated: mine.length > 0
  };
}

/* النسبة الفعلية: نسبة النوع − عقوبة الشكاوى المؤكدة، والحد الأدنى من الإعدادات */
function rateOf(store) {
  var base = (store && store.rateOverride != null)
    ? store.rateOverride
    : (LAWN.rates[store && store.kind] || LAWN.rates.retail).pct;
  var rep = repOf(store && store.id);
  var eff = base - rep.confirmed * LAWN.complaints.ratePenaltyPct;
  if (eff < LAWN.complaints.minRatePct) eff = LAWN.complaints.minRatePct;
  return { base: base, pct: Math.round(eff * 100) / 100, rep: rep };
}
