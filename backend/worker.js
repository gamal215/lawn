/* ------------------------------------------------------------------
   lawn-api — باك إند كنز الملابس (Cloudflare Worker + D1 + KV)
   الحالة: متشر لايف على https://lawn-api.becky-assistant.workers.dev (D1 + KV).
   مفيش أي مفتاح دفع هنا: الدفع بيتفتح لما الحساب يتعمل.
   القواعد: كل مبلغ بيتحسب على السيرفر، ومفيش مبلغ جاي من المتصفح.
------------------------------------------------------------------ */

/* نسبة الموقع — نفس أرقام الصفحة المعلنة. السيرفر هو المرجع. */
const RATES = { retail: 5, wholesale: 3, factory: 2, brand: 4, logistics: 2 };

const json = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const bad = (msg, s = 400) => json({ error: msg }, s);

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');
    const method = request.method;

    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors() });
    }

    try {
      if (path === '/api/health') {
        const row = await env.DB.prepare('SELECT 1 AS ok').first();
        return json({ ok: row?.ok === 1, checkout: 'disabled', payment_provider: null });
      }

      /* ---------- تسجيل ودخول ---------- */
      if (path === '/api/register' && method === 'POST') {
        const { email, password, name } = await request.json();
        if (!email || !password || password.length < 8) return bad('إيميل وكلمة سر ٨ حروف على الأقل');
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
        const u = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind((email || '').toLowerCase()).first();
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
          'SELECT id, kind, deal_value, pct, amount, currency, status, ref_code, created_at, paid_at, delivered_at FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 100'
        ).bind(uid).all();
        return json({ orders: rows.results });
      }

      /* المشتري بيدخل رقم التحويل/المرجع — الحالة بتفضل «بانتظار التأكيد» */
      const refMatch = path.match(/^\/api\/orders\/(\d+)\/reference$/);
      if (refMatch && method === 'POST') {
        const uid = await session(env, request);
        if (!uid) return bad('لازم تسجيل دخول', 401);
        const id = Number(refMatch[1]);
        const o = await env.DB.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').bind(id, uid).first();
        if (!o) return bad('الصفقة مش موجودة', 404);
        if (o.status !== 'awaiting_payment') return bad('الصفقة مش في مرحلة الدفع', 409);
        const { reference } = await request.json();
        if (!reference || String(reference).trim().length < 4) return bad('رقم المرجع غلط');
        await env.DB.prepare(
          "UPDATE orders SET status = 'reference_submitted', payment_ref = ?, ref_submitted_at = ? WHERE id = ?"
        ).bind(String(reference).trim().slice(0, 120), new Date().toISOString(), id).run();
        return json({ order_id: id, status: 'reference_submitted' });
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
        const o = await env.DB.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').bind(Number(dl[1]), uid).first();
        if (!o) return bad('مش موجود', 404);
        if (o.status !== 'paid') return bad('الإيصال بيتفتح بعد تأكيد الدفع', 403);
        return json({
          receipt: `إيصال صفقة كنز الملابس رقم ${o.id}`,
          amount: o.amount, currency: o.currency, pct: o.pct, deal_value: o.deal_value,
          paid_at: o.paid_at, delivered_at: o.delivered_at, ref_code: o.ref_code
        });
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
    'access-control-allow-methods': 'GET, POST, OPTIONS'
  };
}
