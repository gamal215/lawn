/* اختبار الـAPI — بيشتغل على staging أو production حسب أول باراميتر.
   الاستخدام: node scripts/test-api.mjs https://lawn-api-staging.becky-assistant.workers.dev
   بيغطي: إنشاء حساب بسؤال التحقق، دخول، محل، منتج، طلب، تغيير حالة، تتبع، عزل تاجرين، ترقيم.
   بيرجع كود 1 لو أي خطوة فشلت. */

const BASE = process.argv[2] || 'https://lawn-api-staging.becky-assistant.workers.dev';
const tag = Date.now().toString(36);
let pass = 0, fail = 0;
const out = [];

function ok(name, cond, extra) {
  if (cond) { pass++; out.push('✓ ' + name); }
  else { fail++; out.push('✗ ' + name + (extra ? ' — ' + JSON.stringify(extra).slice(0, 160) : '')); }
}
async function call(path, opts = {}) {
  const r = await fetch(BASE + path, opts);
  let j = null;
  try { j = await r.json(); } catch (e) {}
  return { status: r.status, j };
}
const jbody = (o) => ({ headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) });
const auth = (t) => ({ headers: { authorization: 'Bearer ' + t } });
/* توكن + جسم في نفس الطلب (الدمج اليدوي للهيدرز مهم) */
const withAuth = (t, body) => ({ headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t }, body: JSON.stringify(body || {}) });

async function newUser(prefix) {
  const email = prefix + tag + '@test.lawn';
  const reg = await call('/api/register', { method: 'POST', ...jbody({ email, password: 'pass12345', q: '3,4', answer: 7 }) });
  return { email, token: reg.j && reg.j.token, reg };
}

const run = async () => {
  const health = await call('/api/health');
  ok('health', health.status === 200 && health.j && health.j.checkout === 'disabled', health);

  /* التحقق من السؤال */
  const bad = await call('/api/register', { method: 'POST', ...jbody({ email: 'x' + tag + '@test.lawn', password: 'pass12345', q: '3,4', answer: 9 }) });
  ok('رفض إجابة التحقق الغلط', bad.status === 400, bad);

  const a = await newUser('a');
  ok('إنشاء حساب أ', !!a.token, a.reg);
  const b = await newUser('b');
  ok('إنشاء حساب ب', !!b.token, b.reg);

  const login = await call('/api/login', { method: 'POST', ...jbody({ email: a.email, password: 'pass12345' }) });
  ok('تسجيل الدخول', login.status === 200 && !!login.j.token, login);

  const shA = await call('/api/shops', { method: 'POST', ...withAuth(a.token, { name: 'محل أ', shop_id: 'sa' + tag, kind: 'retail', city: 'الجيزة' }) });
  ok('إنشاء محل أ', shA.status === 200, shA);
  const shB = await call('/api/shops', { method: 'POST', ...withAuth(b.token, { name: 'محل ب', shop_id: 'sb' + tag, kind: 'retail', city: 'القاهرة' }) });
  ok('إنشاء محل ب', shB.status === 200, shB);

  const pA = await call('/api/products', { method: 'POST', ...withAuth(a.token, { name: 'منتج أ', price: 420, sizes: 'M,L' }) });
  ok('إضافة منتج', pA.status === 200 && !!pA.j.id, pA);

  const mine = await call('/api/shops/mine', { ...auth(a.token) });
  ok('محلي بيرجع بياناته', mine.status === 200 && mine.j.shop === shA.j.shop, mine);

  const cat = await call('/api/shop/' + shA.j.shop);
  ok('كتالوج المحل العام', cat.status === 200 && (cat.j.products || []).length === 1, cat);

  const order = await call('/api/shop-orders', { method: 'POST', ...jbody({ shop: shA.j.shop, items: [{ id: pA.j.id, size: 'M', qty: 1 }] }) });
  ok('تسجيل طلب', order.status === 200 && !!order.j.ref_code, order);

  /* العزل: تاجر ب ميقدرش يغيّر حالة طلب تاجر أ */
  const steal = await call('/api/shop-orders/' + order.j.ref_code + '/status', { method: 'POST', ...withAuth(b.token, { status: 'delivered' }) });
  ok('العزل: تاجر تاني ميقدرش يغيّر الحالة', steal.status === 404, steal);

  /* تاجر ب ميشوفش طلبات أ */
  const bOrders = await call('/api/shop-orders', { ...auth(b.token) });
  ok('العزل: قائمة طلبات التاني فاضية', bOrders.status === 200 && (bOrders.j.orders || []).length === 0, bOrders);

  const st1 = await call('/api/shop-orders/' + order.j.ref_code + '/status', { method: 'POST', ...withAuth(a.token, { status: 'confirmed' }) });
  ok('تأكيد الطلب', st1.status === 200 && st1.j.status === 'confirmed', st1);
  const st2 = await call('/api/shop-orders/' + order.j.ref_code + '/status', { method: 'POST', ...withAuth(a.token, { status: 'delivered' }) });
  ok('تسليم الطلب + عمولة', st2.status === 200 && st2.j.status === 'delivered' && st2.j.commission === 21, st2);

  const track = await call('/api/track/' + order.j.ref_code);
  ok('تتبع الطلب', track.status === 200 && track.j.status === 'delivered' && !!track.j.delivered_at, track);

  const page = await call('/api/shop-orders?page=1', { ...auth(a.token) });
  ok('ترقيم ٢٠ في الصفحة', page.status === 200 && page.j.orders.length <= 20 && typeof page.j.has_more === 'boolean', page);

  const dir = await call('/api/shops?page=1');
  ok('دليل المحلات', dir.status === 200 && Array.isArray(dir.j.shops) && dir.j.shops.length <= 20, dir);

  const noauth = await call('/api/shops/mine');
  ok('من غير توكن = 401', noauth.status === 401, noauth);

  const t0 = Date.now();
  await call('/api/shop-orders?page=1', { ...auth(a.token) });
  out.push('⏱ زمن صفحة الطلبات: ' + (Date.now() - t0) + 'ms');

  console.log(out.join('\n'));
  console.log('\n' + BASE + ' → ناجح ' + pass + ' / فاشل ' + fail);
  process.exit(fail ? 1 : 0);
};

run().catch((e) => { console.error('انهار:', e); process.exit(1); });
