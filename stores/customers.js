/* ------------------------------------------------------------------
   دفتر العملاء — الأرقام متشفّرة على جهاز التاجر (AES-GCM + PBKDF2).
   المفتاح من كلمة سر بيدخلها التاجر ومش بتتحفظ في أي مكان.
   اللي بيظهر على الشاشة: اسم + رقم مقنّع (٠١٠٦•••٣٥٩) + عدد الصفقات.
   الرقم الكامل مبيظهرش غير لما التاجر يفتح القفل بكلمة السر.
------------------------------------------------------------------ */
var CUSTOMERS = (function () {
  var KEY = 'lawn.customers.v1';
  var META = 'lawn.customers.meta.v1';
  var key = null;                 /* في الذاكرة بس */
  var enc = new TextEncoder();
  var dec = new TextDecoder();

  function b64(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))); }
  function unb64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function rand(n) { return crypto.getRandomValues(new Uint8Array(n)); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function meta() {
    try { return JSON.parse(localStorage.getItem(META) || 'null'); } catch (e) { return null; }
  }
  function entries() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function saveEntries(l) { localStorage.setItem(KEY, JSON.stringify(l)); }

  async function deriveKey(pass, saltB64) {
    var base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: unb64(saltB64), iterations: 150000, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  }

  async function setup(pass) {
    var salt = b64(rand(16));
    key = await deriveKey(pass, salt);
    var iv = rand(12);
    var ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode('ok'));
    localStorage.setItem(META, JSON.stringify({ salt: salt, iv: b64(iv), check: b64(ct), v: 1 }));
  }

  async function unlock(pass) {
    var m = meta();
    if (!m) return false;
    var k = await deriveKey(pass, m.salt);
    try {
      await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(m.iv) }, k, unb64(m.check));
      key = k;
      return true;
    } catch (e) { return false; }
  }

  async function encryptText(t) {
    var iv = rand(12);
    var ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(t));
    return b64(iv) + ':' + b64(ct);
  }
  async function decryptText(blob) {
    var p = String(blob).split(':');
    var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(p[0]) }, key, unb64(p[1]));
    return dec.decode(pt);
  }

  /* بصمة للرقم عشان نعرف «عميل متكرر» من غير ما نفك التشفير */
  async function fingerprint(phone, saltB64) {
    var data = enc.encode(saltB64 + '|' + String(phone).replace(/\D/g, ''));
    var h = await crypto.subtle.digest('SHA-256', data);
    return b64(h).slice(0, 16);
  }

  function mask(phone) {
    var d = String(phone).replace(/\D/g, '');
    if (d.length < 7) return '••••';
    return d.slice(0, 4) + '•••' + d.slice(-3);
  }

  async function add(name, phone, note) {
    var m = meta();
    if (!key || !m) throw new Error('locked');
    var l = entries();
    var fp = await fingerprint(phone, m.salt);
    l.push({
      id: 'C-' + Date.now().toString(36),
      name: String(name || '').slice(0, 60),
      mask: mask(phone),
      phone: await encryptText(String(phone)),
      fp: fp,
      note: String(note || '').slice(0, 200),
      deals: 0,
      createdAt: new Date().toISOString()
    });
    saveEntries(l);
    return l[l.length - 1];
  }

  function repeatCount(fp) {
    var l = entries(), n = 0;
    l.forEach(function (e) { if (e.fp === fp) n++; });
    return n;
  }

  function bump(id) {
    var l = entries();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) { l[i].deals = (l[i].deals || 0) + 1; break; }
    saveEntries(l);
  }

  async function reveal(id) {
    var e = entries().filter(function (x) { return x.id === id; })[0];
    if (!e) return null;
    if (!key) throw new Error('locked');
    return decryptText(e.phone);
  }

  function remove(id) {
    saveEntries(entries().filter(function (x) { return x.id !== id; }));
  }

  /* ---------------- الرسم ---------------- */
  var host = null;

  function html() {
    var m = meta();
    var l = entries();
    var locked = !key;
    var h = '<div class="toolbar"><span class="count">دفتر العملاء</span>' +
      (m ? (locked ? '<button class="chip" id="custUnlock">افتح القفل</button>' : '<button class="chip" id="custAdd">عميل جديد</button>') : '<button class="chip" id="custSetup">اعمل دفتر مشفّر</button>') +
      '</div>';

    if (!m) {
      h += '<p class="mk-src">لسه مفيش دفتر. بتدّي كلمة سر مرة واحدة، والأرقام بتتخزن مشفّرة على جهازك (AES-GCM) — مش بتروح لأي سيرفر، ومش بتظهر في أي صفحة عامة. كلمة السر مش بتتحفظ، فلو نسيتها الأرقام مش هتتقرأ تاني.</p>';
      host.innerHTML = h;
      return;
    }
    if (locked) {
      h += '<p class="mk-src">الدفتر مقفول. افتحه بكلمة السر عشان تضيف عميل أو تكشف رقم. ' +
        'اللي ظاهر من غير قفل: ' + l.length + ' عميل مسجل.</p>';
      host.innerHTML = h;
      return;
    }
    h += '<p class="mk-src">' + l.length + ' عميل مسجل — الأرقام مشفّرة، والظاهر منها مقنّع بس.</p>';
    if (!l.length) {
      h += '<p class="mk-src">مفيش عملاء مسجلين.</p>';
    } else {
      h += '<table class="tbl"><thead><tr><th>الاسم</th><th>الرقم</th><th>الصفقات</th><th>الحالة</th><th></th></tr></thead><tbody>';
      l.forEach(function (e) {
        var rep = repeatCount(e.fp) > 1 || (e.deals || 0) > 1;
        h += '<tr><td>' + esc(e.name) + '</td><td class="mono" dir="ltr">' + esc(e.mask) + '</td>' +
          '<td>' + (e.deals || 0) + '</td>' +
          '<td>' + (rep ? '<span class="badge ok">عميل متكرر</span>' : '<span class="badge">عميل</span>') + '</td>' +
          '<td><button class="chip" data-cust="reveal" data-id="' + esc(e.id) + '">اكشف</button>' +
          '<button class="chip" data-cust="del" data-id="' + esc(e.id) + '">امسح</button></td></tr>';
      });
      h += '</tbody></table>';
    }
    h += '<p class="mk-src">التاجر بيشوف «عميل متكرر» من غير الرقم. الرقم الكامل مبيبانش غير بكلمة السر، وبيتقفل تاني أول ما تقفل الصفحة.</p>';
    host.innerHTML = h;
  }

  async function askPass(creating) {
    var pass = prompt(creating
      ? 'اكتب كلمة سر للدفتر (٨ حروف على الأقل). مش هتتحفظ — لو نسيتها الأرقام مش هتتقرأ تاني.'
      : 'اكتب كلمة سر الدفتر:');
    if (!pass) return false;
    if (creating && pass.length < 8) { alert('كلمة السر قصيرة. ٨ حروف على الأقل.'); return false; }
    if (creating) { await setup(pass); alert('الدفتر اتقفل بكلمة السر.'); return true; }
    var ok = await unlock(pass);
    if (!ok) alert('كلمة السر غلط.');
    return ok;
  }

  function bind() {
    document.addEventListener('click', async function (e) {
      var b = e.target.closest('[id^="cust"], [data-cust]');
      if (!b) return;
      var id = b.getAttribute('data-id');
      if (b.id === 'custSetup') { if (await askPass(true)) html(); return; }
      if (b.id === 'custUnlock') { if (await askPass(false)) html(); return; }
      if (b.id === 'custAdd') {
        var name = prompt('اسم العميل (أو وصف: «صاحب محل فيصل»):');
        if (!name) return;
        var phone = prompt('رقم العميل:');
        if (!phone) return;
        await add(name, phone, '');
        html();
        return;
      }
      if (b.getAttribute('data-cust') === 'reveal') {
        try {
          var full = await reveal(id);
          alert('الرقم: ' + full + '\n(بيتقفل أول ما تقفل الصفحة)');
        } catch (err) { alert('الدفتر مقفول. افتحه بكلمة السر الأول.'); }
        return;
      }
      if (b.getAttribute('data-cust') === 'del') {
        if (confirm('تمسح العميل من الدفتر؟')) { remove(id); html(); }
      }
    });
  }

  return {
    start: function (el) { host = el; bind(); html(); },
    add: add, list: entries, bump: bump, mask: mask, refresh: html,
    ready: function () { return !!key; },
    names: function () { return entries().map(function (e) { return { id: e.id, label: e.name + ' — ' + e.mask }; }); }
  };
})();
