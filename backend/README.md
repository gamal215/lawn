# lawn-api — باك إند كنز الملابس

الحالة: **مكتوب، مش متشرش.** النشر مستني توكن Cloudflare من جيمي (Workers Scripts:Edit + KV:Edit + D1:Edit).

## اللي بيعمله
- تسجيل ودخول تاجر (PBKDF2 + جلسات في KV).
- صفقة عمولة: القيمة بتتاخد من المتصفح، والنسبة والمبلغ بيتحسبوا **على السيرفر** من جدول النسب.
- حالة الطلب: `awaiting_payment` → `reference_submitted` (المشتري بيدخل رقم التحويل) → `paid` (بس لما الأدمن يأكد).
- إيصال الصفقة بيتفتح للمشتري صاحب الطلب، وبعد الدفع بس.
- أدمن: يشوف الطلبات، يأكد أو يرفض التحويل، يسترد أو يلغي، وكل حركة بتتسجل في `audit`.

## اللي مش موجود عن قصد
- مفيش بوابة دفع ولا مفتاح دفع. الدفع مش مفعّل لحد ما الحساب يتفتح.
- مفيش أي رقم شخصي في الكود ولا في أي رد API.

## النشر (لما التوكن يوصل)
```
wrangler d1 create lawn
wrangler d1 execute lawn --file=schema.sql --remote
wrangler kv namespace create SESSIONS
# حط المعرّفات في wrangler.toml
wrangler secret put ADMIN_TOKEN
wrangler deploy
```
