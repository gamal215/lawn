/* ------------------------------------------------------------------
   lawn-api — باك إند كنز الملابس (Cloudflare Worker + D1 + KV)
   الحالة: متشر لايف على https://lawn-api.becky-assistant.workers.dev (D1 + KV).
   مفيش أي مفتاح دفع هنا: الدفع بيتفتح لما الحساب يتعمل.
   القواعد: كل مبلغ بيتحسب على السيرفر، ومفيش مبلغ جاي من المتصفح.
------------------------------------------------------------------ */

/* نسبة الموقع — نفس أرقام الصفحة المعلنة. السيرفر هو المرجع. */
const RATES = { retail: 5, wholesale: 3, factory: 2, brand: 4, logistics: 2 };

/* كتالوج المحلات على السيرفر — الأسعار مرجعها هنا، مش من المتصفح */
const SHOPS = {
  demo: {
    name: 'محل لون', kind: 'retail',
    items: {
      'tee-white': { name: 'تيشيرت قطن تقيل', price: 450 },
      'shirt-linen': { name: 'قميص كتان', price: 720 },
      'denim-jacket': { name: 'جاكيت جينز', price: 1450 }
    }
  }
};

/* CORS لازم يكون على كل رد، مش على OPTIONS بس */
const CORS = {
  'access-control-allow-origin': 'https://gamal215.github.io',
  'access-control-allow-headers': 'content-type, authorization, x-admin-token',
  'access-control-allow-methods': 'GET, POST, PATCH, OPTIONS',
  'access-control-max-age': '86400'
};

const json = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS } });

const bad = (msg, s = 400) => json({ error: msg }, s);

/* صفحة واحدة = ٢٠ سطر. page=1 أول صفحة. بنجيب ٢١ ونقص واحد عشان نعرف لو فيه كمان */
const PAGE = 20;
function pageOf(url) {
  const n = Number(new URL(url).searchParams.get('page') || 1);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

/* صورة المنتج في KV (مجاني، ومحتاجش كارت): أقصى ٢٠٠ كيلو، JPEG بعد الضغط في المتصفح
   (المتصفح بيستهدف تحت ١٥٠ كيلو، والسيرفر بيرفض أي حاجة فوق ٢٠٠) */
async function saveImage(env, shop, pid, dataUrl) {
  try {
    const m = String(dataUrl).match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return '';
    const bin = atob(m[2]);
    if (bin.length > 200 * 1024) return '';
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    await env.MEDIA.put('img:' + shop + ':' + pid, bytes, { metadata: { type: m[1] } });
    return '1';
  } catch (e) { return ''; }
}

async function hash(password, saltHex) {
  const enc = new TextEncoder();
  const salt = saltHex ? hexToBuf(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return { salt: bufToHex(salt), hash: bufToHex(new Uint8Array(bits)) };
}
const bufToHex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
const hexToBuf = (h) => new Uint8Array(h.match(/.{2}/g).map((x) => parseInt(x, 16)));
const token = () => bufToHex(crypto.getRandomValues(new Uint8Array(32)));

/* جلسات في KV: session:<token> = userId (٧ أيام) */
async function session(env, request) {
  const auth = request.headers.get('authorization') || '';
  const t = auth.replace(/^Bearer\s+/i, '');
  if (!t) return null;
  const uid = await env.SESSIONS.get('session:' + t);
  return uid ? Number(uid) : null;
}

function commissionPct(kind, confirmedComplaints = 0) {
  const base = RATES[kind] ?? RATES.retail;
  let pct = base - confirmedComplaints * 0.5;
  if (pct < 0.5) pct = 0.5;
  return Math.round(pct * 100) / 100;
}

/* نسخة احتياطية: بتتصدّر في KV باسم backup:YYYY-MM-DD وتفضل ٨ أيام.
   بتتقري على دفعات ١٠٠٠ سطر عشان القاعدة ماتتحملش. */
async function runBackup(env) {
  const tables = ['users', 'shops', 'products', 'shop_orders', 'orders', 'audit'];
  const out = { at: new Date().toISOString(), tables: {} };
  for (const t of tables) {
    const rows = [];
    for (let off = 0; off < 5000; off += 1000) {
      const r = await env.DB.prepare('SELECT rowid AS _rid, * FROM ' + t + ' LIMIT 1000 OFFSET ' + off).all();
      const part = r.results || [];
      part.forEach((x) => rows.push(x));
      if (part.length < 1000) break;
    }
    out.tables[t] = rows;
  }
  const key = 'backup:' + out.at.slice(0, 10);
  const body = JSON.stringify(out);
  await env.BACKUPS.put(key, body, { expirationTtl: 8 * 86400 });
  await env.BACKUPS.put('backup:last', key);
  return { key, size: body.length };
}

export default {
  /* نسخة احتياطية يومية: بتتصدّر في KV باسم backup:YYYY-MM-DD وتفضل ٧ أيام.
     بتتقري على دفعات (١٠٠٠ سطر) عشان مايتحملش على القاعدة. */
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runBackup(env));
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');
    const method = request.method;

    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }

    try {
      if (path === '/api/health') {
        const row = await env.DB.prepare('SELECT 1 AS ok').first();
        return json({ ok: row?.ok === 1, checkout: 'disabled', payment_provider: null });
      }

      /* ---------- تسجيل ودخول ---------- */
      if (path === '/api/register' && method === 'POST') {
        const b = await request.json();
        const { email, password, name } = b;
        /* حدود مجانية بدل الكابتشا: الجهاز ٥ في الساعة، والإيميل ٣ في اليوم، وسؤال حساب بسيط */
        const rip = request.headers.get('cf-connecting-ip') || 'x';
        const rKey = 'rl:reg:' + rip;
        const rTries = Number(await env.SESSIONS.get(rKey) || 0);
        if (rTries >= 5) return bad('حسابات كتير من الجهاز ده — استنى ساعة', 429);
        const mail = String(email || '').toLowerCase().trim();
        const mKey = 'rl:regmail:' + mail;
        const mTries = Number(await env.SESSIONS.get(mKey) || 0);
        if (mail && mTries >= 3) return bad('جرّبت تسجل بالإيميل ده كتير — استنى بكرة', 429);
        if (!email || !password || password.length < 8) return bad('إيميل وكلمة سر ٨ حروف على الأقل');
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(email))) return bad('الإيميل مش صحيح');
        if (password.length > 200) return bad('كلمة السر طويلة');
        /* سؤال حساب: q = رقمين مفصولين بفاصلة، answer = مجموعهم */
        const q = String(b.q || ''), ans = Number(b.answer);
        if (!q || !isFinite(ans)) return bad('جاوب سؤال التحقق', 400);
        const parts = q.split(',').map(Number);
        if (parts.length !== 2 || parts.some((n) => !isFinite(n))) return bad('سؤال التحقق غلط', 400);
        if (parts[0] + parts[1] !== ans) return bad('إجابة سؤال التحقق غلط', 400);
        await env.SESSIONS.put(rKey, String(rTries + 1), { expirationTtl: 3600 });
        await env.SESSIONS.put(mKey, String(mTries + 1), { expirationTtl: 86400 });
        const exists = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email.toLowerCase()).first();
        if (exists) return bad('الإيميل مسجل قبل كده', 409);
        const h = await hash(password);
        const r = await env.DB.prepare(
          'INSERT INTO users (email, name, salt, hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        ).bind(email.toLowerCase(), name || '', h.salt, h.hash, 'merchant', new Date().toISOString()).run();
        const uid = r.meta.last_row_id;
        const t = token();
        await env.SESSIONS.put('session:' + t, String(uid), { expirationTtl: 604800 });
        return json({ user_id: uid, token: t });
      }

      if (path === '/api/login' && method === 'POST') {
        const { email, password } = await request.json();
        /* حد لمحاولات الدخول: ١٠ محاولات لكل (IP + إيميل) كل ربع ساعة — عشان محاولات حد ما تقفلش حساب حد تاني */
        const ip = request.headers.get('cf-connecting-ip') || 'x';
        const rlKey = 'rl:login:' + ip + ':' + String(email || '').toLowerCase().slice(0, 60);
        const tries = Number((await env.SESSIONS.get(rlKey)) || 0);
        if (tries >= 10) return bad('محاولات كتير — استنى ربع ساعة', 429);
        await env.SESSIONS.put(rlKey, String(tries + 1), { expirationTtl: 900 });
        const u = await env.DB.prepare('SELECT id, email, salt, hash, role FROM users WHERE email = ?').bind((email || '').toLowerCase()).first();
        if (!u) return bad('بيانات الدخول غلط', 401);
        const h = await hash(password, u.salt);
        if (h.hash !== u.hash) return bad('بيانات الدخول غلط', 401);
        const t = token();
        await env.SESSIONS.put('session:' + t, String(u.id), { expirationTtl: 604800 });
        return json({ user_id: u.id, token: t, role: u.role });
      }

      /* ---------- صفقات/أوامر العمولة ---------- */
      if (path === '/api/orders' && method === 'POST') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const b = await request.json();
        const kind = String(b.kind || 'retail');
        const dealValue = Number(b.deal_value);
        if (!isFinite(dealValue) || dealValue <= 0) return bad('قيمة الصفقة غلط');
        const pct = commissionPct(kind, 0);
        const amount = Math.round(dealValue * pct) / 100;
        const code = 'LN' + Date.now().toString(36).toUpperCase();
        const r = await env.DB.prepare(
          `INSERT INTO orders (user_id, kind, deal_value, pct, amount, currency, status, ref_code, terms, created_at)
           VALUES (?, ?, ?, ?, ?, 'EGP', 'awaiting_payment', ?, ?, ?)`
        ).bind(uid, kind, dealValue, pct, amount, code, String(b.terms || '').slice(0, 2000), new Date().toISOString()).run();
        return json({ order_id: r.meta.last_row_id, ref_code: code, pct, amount, currency: 'EGP', status: 'awaiting_payment' });
      }

      if (path === '/api/orders' && method === 'GET') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const rows = await env.DB.prepare(
          'SELECT id, kind, deal_value, pct, amount, currency, status, ref_code, created_at, paid_at, delivered_at FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 21'
        ).bind(uid).all();
        return json({ orders: rows.results });
      }

      /* المشتري بيدخل رقم التحويل/المرجع — الحالة بتفضل «بانتظار التأكيد» */
      const refMatch = path.match(/^\/api\/orders\/(\d+)\/reference$/);
      if (refMatch && method === 'POST') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const id = Number(refMatch[1]);
        const o = await env.DB.prepare('SELECT id, kind, deal_value, pct, amount, currency, status, ref_code, created_at, paid_at, delivered_at FROM orders WHERE id = ? AND user_id = ?').bind(id, uid).first();
        if (!o) return bad('الصفقة مش موجودة', 404);
        if (o.status !== 'awaiting_payment') return bad('الصفقة مش في مرحلة الدفع', 409);
        const { reference } = await request.json();
        if (!reference || String(reference).trim().length < 4) return bad('رقم المرجع غلط');
        await env.DB.prepare(
          "UPDATE orders SET status = 'reference_submitted', payment_ref = ?, ref_submitted_at = ? WHERE id = ?"
        ).bind(String(reference).trim().slice(0, 120), new Date().toISOString(), id).run();
        return json({ order_id: id, status: 'reference_submitted' });
      }

      /* ---------- المتجر: محلات ومنتجات وطلبات ---------- */
      /* المحل بتاع التاجر: من جدول shops، والملكية بالـuser_id */
      async function myShop(uid) {
        return await env.DB.prepare('SELECT id, owner_id, name, kind, city, listed, created_at FROM shops WHERE owner_id = ? ORDER BY id LIMIT 1').bind(uid).first();
      }

      if (path === '/api/shops' && method === 'GET') {
        /* دليل المحلات: بس المحلات اللي صاحبها فعّل الظهور العلني.
           مفيش أي بيانات مالك ولا إيميل ولا رقم — اسم المحل والمدينة وعدد المنتجات وأقل سعر. */
        const page = pageOf(request.url);
        const rows = await env.DB.prepare(
          `SELECT s.id, s.name, s.kind, s.city, COUNT(p.id) AS n, MIN(p.price) AS min_price
             FROM shops s LEFT JOIN products p ON p.shop = s.id AND p.active = 1
            WHERE s.listed = 1
            GROUP BY s.id ORDER BY s.created_at DESC LIMIT ? OFFSET ?`
        ).bind(PAGE + 1, (page - 1) * PAGE).all();
        const all = rows.results || [];
        const shops = all.slice(0, PAGE);
        return json({ shops, count: shops.length, page, has_more: all.length > PAGE });
      }

      if (path === '/api/shops/listed' && method === 'POST') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const sh = await myShop(uid);
        if (!sh) return bad('اعمل محل الأول', 409);
        const b = await request.json();
        const v = b.listed ? 1 : 0;
        await env.DB.prepare('UPDATE shops SET listed = ? WHERE id = ?').bind(v, sh.id).run();
        return json({ shop: sh.id, listed: !!v });
      }

      if (path === '/api/shops' && method === 'POST') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const have = await myShop(uid);
        if (have) return json({ shop: have.id, name: have.name, kind: have.kind, existed: true });
        const b = await request.json();
        const name = String(b.name || '').trim().slice(0, 60);
        if (name.length < 2) return bad('اسم المحل قصير');
        const kind = RATES[b.kind] ? b.kind : 'retail';
        let id = String(b.shop_id || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
        if (id.length < 3) id = 's' + Date.now().toString(36);
        const taken = await env.DB.prepare('SELECT id FROM shops WHERE id = ?').bind(id).first();
        if (taken) return bad('الاسم ده محجوز، جرّب غيره', 409);
        await env.DB.prepare('INSERT INTO shops (id, owner_id, name, kind, city, created_at) VALUES (?, ?, ?, ?, ?, ?)')
          .bind(id, uid, name, kind, String(b.city || '').slice(0, 40), new Date().toISOString()).run();
        return json({ shop: id, name, kind, link: '/stores/shop/?s=' + id });
      }

      if (path === '/api/shops/mine' && method === 'GET') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const sh = await myShop(uid);
        if (!sh) return json({ shop: null });
        const ps = await env.DB.prepare('SELECT id, name, price, sizes, note, img, active FROM products WHERE shop = ? AND active = 1 ORDER BY id').bind(sh.id).all();
        ps.results.forEach((p) => { p.img = !!p.img; });
        return json({ shop: sh.id, name: sh.name, kind: sh.kind, city: sh.city, listed: !!sh.listed, link: '/stores/shop/?s=' + sh.id, products: ps.results });
      }

      if (path === '/api/products' && method === 'POST') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const sh = await myShop(uid);
        if (!sh) return bad('اعمل محل الأول', 409);
        const b = await request.json();
        const name = String(b.name || '').trim().slice(0, 60);
        const price = Math.round(Number(b.price) * 100) / 100;
        if (name.length < 2) return bad('اسم المنتج قصير');
        if (!isFinite(price) || price <= 0 || price > 1000000) return bad('السعر غلط');
        const cnt = await env.DB.prepare('SELECT COUNT(*) AS n FROM products WHERE shop = ? AND active = 1').bind(sh.id).first();
        if (cnt && cnt.n >= 50) return bad('المحل وصل لأقصى ٥٠ منتج — امسح منتج قديم عشان تضيف جديد');
        const pid = 'p' + Date.now().toString(36);
        let img = '';
        if (b.image) {
          img = await saveImage(env, sh.id, pid, b.image);
          if (!img) return bad('الصورة كبيرة أو مش صورة — أقصى حجم ٢٠٠ كيلو');
        }
        await env.DB.prepare('INSERT INTO products (id, shop, name, price, sizes, note, img, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)')
          .bind(pid, sh.id, name, price, String(b.sizes || '').slice(0, 40), String(b.note || '').slice(0, 120), img, new Date().toISOString()).run();
        return json({ id: pid, shop: sh.id, name, price, img: !!img });
      }

      const pEdit = path.match(/^\/api\/products\/([a-z0-9]+)$/);
      if (pEdit && (method === 'POST' || method === 'DELETE')) {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const sh = await myShop(uid);
        if (!sh) return bad('مفيش محل على الحساب', 403);
        const row = await env.DB.prepare('SELECT id, name, price, sizes, note, img, active FROM products WHERE id = ? AND shop = ?').bind(pEdit[1], sh.id).first();
        if (!row) return bad('المنتج مش موجود', 404);
        if (method === 'DELETE') {
          await env.DB.prepare('UPDATE products SET active = 0 WHERE id = ?').bind(row.id).run();
          return json({ id: row.id, deleted: true });
        }
        const b = await request.json();
        const name = b.name != null ? String(b.name).trim().slice(0, 60) : row.name;
        const price = b.price != null ? Math.round(Number(b.price) * 100) / 100 : row.price;
        if (name.length < 2) return bad('اسم المنتج قصير');
        if (!isFinite(price) || price <= 0 || price > 1000000) return bad('السعر غلط');
        let img = row.img || '';
        if (b.image) { const ni = await saveImage(env, sh.id, row.id, b.image); if (ni) img = ni; }
        await env.DB.prepare('UPDATE products SET name = ?, price = ?, sizes = ?, note = ?, img = ? WHERE id = ?')
          .bind(name, price, b.sizes != null ? String(b.sizes).slice(0, 40) : row.sizes, b.note != null ? String(b.note).slice(0, 120) : row.note, img, row.id).run();
        return json({ id: row.id, name, price, img: !!img });
      }

      const imgGet = path.match(/^\/api\/img\/([a-z0-9-]+)\/([a-z0-9]+)$/);
      if (imgGet && method === 'GET') {
        const v = await env.MEDIA.get('img:' + imgGet[1] + ':' + imgGet[2], { type: 'arrayBuffer' });
        if (!v) return bad('مفيش صورة', 404);
        return new Response(v, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable', ...CORS } });
      }

      const cat = path.match(/^\/api\/shop\/([a-z0-9-]+)$/);
      if (cat && method === 'GET') {
        const sh = await env.DB.prepare('SELECT id, name, kind, city FROM shops WHERE id = ?').bind(cat[1]).first();
        if (!sh) return bad('المحل مش موجود', 404);
        const ps = await env.DB.prepare('SELECT id, name, price, sizes, note, img FROM products WHERE shop = ? AND active = 1 ORDER BY id').bind(sh.id).all();
        ps.results.forEach((p) => { p.img = !!p.img; });
        return json({ shop: sh.id, name: sh.name, kind: sh.kind, city: sh.city, products: ps.results });
      }

      if (path === '/api/shop-orders' && method === 'POST') {
        const b = await request.json();
        const shopId = String(b.shop || '');
        const sh = await env.DB.prepare('SELECT id, name, kind FROM shops WHERE id = ?').bind(shopId).first();
        if (!sh) return bad('المحل مش موجود', 404);
        const items = Array.isArray(b.items) ? b.items : [];
        if (!items.length || items.length > 30) return bad('الطلب فاضي');
        let total = 0;
        const clean = [];
        for (const it of items) {
          const p = await env.DB.prepare('SELECT id, name, price FROM products WHERE id = ? AND shop = ? AND active = 1').bind(String(it.id || ''), shopId).first();
          if (!p) return bad('منتج مش موجود');
          const qty = Math.floor(Number(it.qty));
          if (!isFinite(qty) || qty < 1 || qty > 20) return bad('كمية غلط');
          const line = Math.round(p.price * qty * 100) / 100;
          total += line;
          clean.push({ id: p.id, name: p.name, size: String(it.size || '').slice(0, 8), qty, price: p.price, line });
        }
        total = Math.round(total * 100) / 100;
        if (total <= 0) return bad('الإجمالي غلط');
        const code = 'LN' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
        await env.DB.prepare(
          `INSERT INTO shop_orders (shop, ref_code, items, total, kind, status, note, created_at)
           VALUES (?, ?, ?, ?, ?, 'new', '', ?)`
        ).bind(shopId, code, JSON.stringify(clean), total, sh.kind, new Date().toISOString()).run();
        return json({ ref_code: code, total, currency: 'EGP', status: 'new', items: clean, shop: shopId, shop_name: sh.name });
      }

      if (path === '/api/shop-orders' && method === 'GET') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const sh = await myShop(uid);
        if (!sh) return json({ shop: null, pct: 0, orders: [], totals: { count: 0, sum: 0, delivered: 0, commission: 0 } });
        const page = pageOf(request.url);
        const rows = await env.DB.prepare(
          'SELECT ref_code, items, total, kind, status, created_at, delivered_at FROM shop_orders WHERE shop = ? ORDER BY id DESC LIMIT ? OFFSET ?'
        ).bind(sh.id, PAGE + 1, (page - 1) * PAGE).all();
        const all = rows.results || [];
        const hasMore = all.length > PAGE;
        const list = all.slice(0, PAGE).map((r) => ({ ...r, items: JSON.parse(r.items || '[]') }));
        const pct = commissionPct(sh.kind, 0);
        /* الإجماليات من قاعدة البيانات نفسها، مش من الصفحة المعروضة */
        const agg = await env.DB.prepare(
          `SELECT COUNT(*) AS n, COALESCE(SUM(total),0) AS sum,
                  COALESCE(SUM(CASE WHEN status = 'delivered' THEN total ELSE 0 END),0) AS delivered
             FROM shop_orders WHERE shop = ?`
        ).bind(sh.id).first();
        const sum = Math.round((agg.sum || 0) * 100) / 100;
        const delivered = Math.round((agg.delivered || 0) * 100) / 100;
        return json({ shop: sh.id, shop_name: sh.name, pct, page, has_more: hasMore, orders: list,
          totals: { count: agg.n || 0, sum, delivered, commission: Math.round(delivered * pct) / 100 } });
      }

      const st = path.match(/^\/api\/shop-orders\/([A-Z0-9]+)\/status$/);
      if (st && method === 'POST') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const sh = await myShop(uid);
        if (!sh) return bad('مفيش محل على الحساب ده', 403);
        const { status } = await request.json();
        if (!['confirmed', 'delivered', 'canceled'].includes(status)) return bad('حالة غلط');
        /* العزل: الطلب لازم يكون بتاع محل التاجر ده */
        const o = await env.DB.prepare('SELECT id, ref_code, total, status, shop, kind, delivered_at FROM shop_orders WHERE ref_code = ? AND shop = ?').bind(st[1], sh.id).first();
        if (!o) return bad('الطلب مش موجود', 404);
        const now = new Date().toISOString();
        await env.DB.prepare('UPDATE shop_orders SET status = ?, delivered_at = ? WHERE id = ?')
          .bind(status, status === 'delivered' ? now : o.delivered_at, o.id).run();
        const pct = commissionPct(o.kind, 0);
        return json({ ref_code: st[1], status, total: o.total, pct, commission: status === 'delivered' ? Math.round(o.total * pct) / 100 : 0 });
      }

      /* تتبع الطلب بالكود — من غير تسجيل دخول، ومن غير أي بيانات شخصية */
      const tr = path.match(/^\/api\/track\/([A-Z0-9]+)$/);
      if (tr && method === 'GET') {
        const o = await env.DB.prepare(
          'SELECT o.ref_code, o.total, o.status, o.created_at, o.delivered_at, s.name AS shop_name FROM shop_orders o JOIN shops s ON s.id = o.shop WHERE o.ref_code = ?'
        ).bind(tr[1]).first();
        if (!o) return bad('مفيش طلب بالكود ده', 404);
        return json({ ref_code: o.ref_code, total: o.total, status: o.status, created_at: o.created_at, delivered_at: o.delivered_at, shop_name: o.shop_name });
      }

      /* ---------- الأدمن ---------- */
      if (path.startsWith('/api/admin/')) {
        const admin = request.headers.get('x-admin-token') || '';
        if (!env.ADMIN_TOKEN || admin !== env.ADMIN_TOKEN) return bad('مش مصرح', 403);

        if (path === '/api/admin/orders' && method === 'GET') {
          const rows = await env.DB.prepare(
            'SELECT o.*, u.email FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC LIMIT 200'
          ).all();
          return json({ orders: rows.results });
        }

        const act = path.match(/^\/api\/admin\/orders\/(\d+)\/(confirm|reject|refund|cancel)$/);
        if (act && method === 'POST') {
          const id = Number(act[1]);
          const what = act[2];
          const now = new Date().toISOString();
          const map = {
            confirm: ["UPDATE orders SET status = 'paid', paid_at = ?, delivered_at = ? WHERE id = ?", [now, now, id]],
            reject: ["UPDATE orders SET status = 'payment_rejected', note = ? WHERE id = ?", ['المرجع مش مطابق', id]],
            refund: ["UPDATE orders SET status = 'refunded', note = ? WHERE id = ?", ['استرداد', id]],
            cancel: ["UPDATE orders SET status = 'cancelled', note = ? WHERE id = ?", ['إلغاء', id]]
          };
          await env.DB.prepare(map[what][0]).bind(...map[what][1]).run();
          await env.DB.prepare('INSERT INTO audit (order_id, action, at) VALUES (?, ?, ?)').bind(id, what, now).run();
          return json({ order_id: id, action: what });
        }
      }

      /* ---------- التسليم: إيصال الصفقة للمشتري اللي دفع بس ---------- */
      const dl = path.match(/^\/api\/orders\/(\d+)\/receipt$/);
      if (dl && method === 'GET') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const o = await env.DB.prepare('SELECT id, kind, deal_value, pct, amount, currency, status, ref_code, created_at, paid_at, delivered_at FROM orders WHERE id = ? AND user_id = ?').bind(Number(dl[1]), uid).first();
        if (!o) return bad('مش موجود', 404);
        if (o.status !== 'paid') return bad('الإيصال بيتفتح بعد تأكيد الدفع', 403);
        return json({
          receipt: `إيصال صفقة كنز الملابس رقم ${o.id}`,
          amount: o.amount, currency: o.currency, pct: o.pct, deal_value: o.deal_value,
          paid_at: o.paid_at, delivered_at: o.delivered_at, ref_code: o.ref_code
        });
      }

      /* تشغيل نسخة احتياطية دلوقتي (للإدارة بس) */
      if (path === '/api/admin/backup-run' && method === 'POST') {
        const tok = request.headers.get('x-admin-token') || '';
        if (!env.ADMIN_TOKEN || tok !== env.ADMIN_TOKEN) return bad('مش مسموح', 403);
        const r = await runBackup(env);
        return json({ ok: true, ...r });
      }

      /* فحص النسخ الاحتياطي (للإدارة بس) */
      if (path === '/api/admin/backup' && method === 'GET') {
        const tok = request.headers.get('x-admin-token') || '';
        if (!env.ADMIN_TOKEN || tok !== env.ADMIN_TOKEN) return bad('مش مسموح', 403);
        const last = await env.BACKUPS.get('backup:last');
        const body = last ? await env.BACKUPS.get(last) : null;
        return json({ last_key: last || null, size: body ? body.length : 0, at: body ? JSON.parse(body).at : null });
      }

      return bad('مش موجود', 404);
    } catch (e) {
      return json({ error: 'خطأ في السيرفر', detail: String(e).slice(0, 200) }, 500);
    }
  }
};

function cors() {
  return {
    'access-control-allow-origin': 'https://gamal215.github.io',
    'access-control-allow-headers': 'content-type, authorization, x-admin-token',
    'access-control-allow-methods': 'GET, POST, PATCH, OPTIONS'
  };
}
