/* فحص آلي: بيشتغل من GitHub Actions كل ساعة.
   ١) بيجرّب يفتح لينك كل متجر ويكتب الحالة في stores/health.json
   ٢) بيقرا سعر الدولار والمؤشر المصري ويكتبهم في stores/market.json
   مفيش رقم بيتكتب بإيد: لو المصدر مش راد، الملف بيقول كده. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const linksPath = path.join(root, 'stores', 'links.json');
const healthPath = path.join(root, 'stores', 'health.json');
const marketPath = path.join(root, 'stores', 'market.json');

const UA = 'Mozilla/5.0 (compatible; lawn-link-check/1.0; +https://gamal215.github.io/lawn/)';

async function once(url, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { redirect: 'follow', signal: ctrl.signal, headers: { 'user-agent': UA } });
    const code = r.status;
    /* 403/429 = السايت شغال بس بيمنع البوتات */
    const ok = code < 400 || code === 403 || code === 429;
    return { ok, code };
  } catch (e) {
    return { ok: false, code: 0, error: String(e.message || e).slice(0, 80) };
  } finally {
    clearTimeout(t);
  }
}

/* محاولتين: لو الاتنين فشلوا من غير رد خالص، الحالة «غير محسومة» مش «مش راد» */
async function check(url) {
  let r = await once(url, 5000);
  if (r.code !== 0) return r;
  r = await once(url, 8000);
  if (r.code !== 0) return r;
  return { ok: false, code: 0, inconclusive: true, error: r.error || 'timeout' };
}

async function market() {
  const out = { fetchedAt: new Date().toISOString(), fx: null, egx30: null };
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/USD', { headers: { 'user-agent': UA } });
    const j = await r.json();
    if (j && j.result === 'success' && j.rates && j.rates.EGP) {
      out.fx = {
        usdEgp: j.rates.EGP,
        eurEgp: j.rates.EUR ? j.rates.EGP / j.rates.EUR : null,
        updatedAt: j.time_last_update_unix ? new Date(j.time_last_update_unix * 1000).toISOString() : null,
        source: 'open.er-api.com'
      };
    }
  } catch (e) { out.fx = { error: String(e.message || e).slice(0, 80) }; }

  try {
    const r = await fetch('https://scanner.tradingview.com/egypt/scan', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'user-agent': UA },
      body: JSON.stringify({ symbols: { tickers: ['EGX:EGX30'], query: { types: [] } }, columns: ['close', 'change'] })
    });
    const j = await r.json();
    const d = j && j.data && j.data[0] && j.data[0].d;
    if (d && d[0] != null) {
      out.egx30 = { close: d[0], changePct: d[1], source: 'TradingView EGX:EGX30' };
    }
  } catch (e) { out.egx30 = { error: String(e.message || e).slice(0, 80) }; }
  return out;
}

const links = JSON.parse(fs.readFileSync(linksPath, 'utf8'));
const now = new Date().toISOString();
const result = { checkedAt: now, links: {} };
const ids = Object.keys(links);
for (let i = 0; i < ids.length; i += 10) {
  const batch = ids.slice(i, i + 10);
  const res = await Promise.all(batch.map((id) => check(links[id])));
  batch.forEach((id, k) => { result.links[id] = { ...res[k], checkedAt: now }; });
}

fs.writeFileSync(healthPath, JSON.stringify(result, null, 1) + '\n');
fs.writeFileSync(marketPath, JSON.stringify(await market(), null, 1) + '\n');
console.log('checked', ids.length, 'links');
