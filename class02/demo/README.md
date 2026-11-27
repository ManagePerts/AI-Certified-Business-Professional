# Session 02 Demo: سيرفر JavaScript بسيط بيحكي مع OpenRouter

**الفكرة:** المتصفح ← السيرفر تبعنا (Node على localhost:3000) ← OpenRouter ← الموديل. الـ API key موجود بس عند السيرفر، والمتصفح ما بيشوفه أبداً.

## الملفات

| الملف | شو بيعمل |
|---|---|
| `step0_locked_door.js` | **الباب المقفول:** بيطرق على بابين من OpenRouter. باب مفتوح (`/models`) بيجاوب بدون مفتاح، وباب مقفول (`/key`) بيجربه 3 مرات: بدون مفتاح ← 401، مفتاح غلط ← 401، مفتاحك ← 200. ما بيطبع المفتاح أبداً وما بيصرف ولا credit. (Module 2، دقيقة 1:33) |
| `step1_hello.js` | أبسط API call ممكن: request واحد، بيطبع الـ status code والجواب والـ tokens. (الخطوة 1 بالديمو) |
| `server.js` | السيرفر: بيعرض صفحة الويب، وعنده endpoint اسمه `POST /api/chat` بيبعث الـ prompt لـ OpenRouter (الخطوة 2)، و `POST /api/classify`: الـ API اللي صممناه بالحصة، بياخد نص وبيرجّع category و priority و summary (الخطوة 4) |
| `env.js` | بيقرأ ملف `.env` (عشان ما نحتاج نثبّت `dotenv`، وبيشتغل على Node 18) |
| `public/index.html` | صفحة "Prompt Playground": system message، user prompt، model، temperature، وزر يعرض الـ raw JSON. وتحت قسم **Classify** للـ endpoint تبعنا |
| `.env.example` | نموذج للإعدادات. بننسخه لـ `.env` وبنحط المفتاح فيه |
| `test/mock_test.js` | تست بدون إنترنت وبدون مفتاح: بيشغّل OpenRouter وهمي وبيفحص 23 حالة |
| `.gitignore` | بيمنع رفع `.env` على GitHub |

**ما في ولا package للتثبيت.** بس Node 18 أو أحدث (فيه `fetch` جاهز).

## التجهيز (مرة وحدة قبل الحصة)

1. **Node.js:** نزّل نسخة **LTS** من https://nodejs.org وثبّتها (Next, Next, Finish). افتح PowerShell جديد وتأكد:
   ```powershell
   node -v
   ```
   لازم يطلع `v18` أو أكبر (الأفضل v20 أو v22).
2. **OpenRouter key:** ادخل https://openrouter.ai ← Sign in ← من القائمة **Keys** ← **Create API Key** ← سمّيه `class02` ← انسخه فوراً (بيبين مرة وحدة). المفتاح بيبلش بـ `sk-or-v1-`.
3. **الموديل المجاني:** افتح https://openrouter.ai/collections/free-models وتأكد إنه `openrouter/free` لسا موجود، واختار كمان موديل احتياطي من اللي آخره `:free` (مثلاً واحد من الموجودين يوم الحصة).
4. **الإعدادات:** جوّا مجلد `demo`:
   ```powershell
   copy .env.example .env
   notepad .env
   ```
   حط المفتاح مكان `sk-or-v1-paste-your-key-here` واحفظ.
5. **بروفة بدون إنترنت:**
   ```powershell
   npm test
   ```
   لازم يطلع `All 23 checks passed.`

## خطوات الديمو بالحصة (Windows / PowerShell)

### الخطوة 1: أول API call (10 دقائق)

```powershell
cd "C:\Users\X1\Desktop\Claude\AI Course\classes\class02\demo"
node step1_hello.js
```

**الناتج المتوقع:**
```
Status code: 200
Model used: <اسم الموديل اللي اختاره الراوتر>
Answer:
An API is like a waiter ...
Tokens: { prompt_tokens: 38, completion_tokens: 45, total_tokens: 83, ... }
```

افتح `step1_hello.js` بـ VS Code أو Notepad واشرح الأجزاء الأربعة: **method** (`POST`)، **endpoint** (`/chat/completions`)، **headers** (`Authorization: Bearer ...`)، **body** (JSON فيه `model` و `messages`). وبعدين الـ response: `status` و `choices[0].message.content` و `usage`.

### الخطوة 2: نشغّل السيرفر (15 دقيقة)

```powershell
node server.js
```

**الناتج المتوقع:**
```
Server running:  http://localhost:3000
Model:           openrouter/free
API key loaded:  yes (sk-or-v1-...)
```

افتح المتصفح على http://localhost:3000

1. اضغط **Load: weak prompt** ← **Send to model**. اقرأ الجواب.
2. اضغط **Load: structured prompt** ← **Send**. قارن.
3. اضغط **Load: few-shot** ← **Send**. لازم يرجع كلمة وحدة: `Complaint`.
4. افتح **Show the raw JSON** واشرح الـ request والـ response.
5. خلي الطلاب يشوفوا الـ terminal: كل request بيطلع سطر زي `POST /api/chat -> 200 (1840 ms)`.

### الخطوة 3: نفس الـ endpoint من برا المتصفح (5 دقائق)

بـ PowerShell **ثاني** (والسيرفر شغّال بالأول):

```powershell
Invoke-RestMethod -Uri http://localhost:3000/api/chat -Method Post -ContentType "application/json" -Body '{"prompt":"Give me 3 names for a coffee shop in Amman"}'
```

أو بـ curl (على Windows لازم `curl.exe` مش `curl`):

```powershell
curl.exe -X POST http://localhost:3000/api/chat -H "Content-Type: application/json" -d "{\"prompt\":\"Give me 3 names for a coffee shop in Amman\"}"
```

الرسالة: "الصفحة مش سحر. أي برنامج بيقدر يبعث نفس الـ request، وهاد اللي رح يعمله n8n بالحصة 4."

### الخطوة 4: الـ API اللي صممناه: `/api/classify` (5 دقائق)

الـ design card مكتوبة كتعليق فوق الكود بـ `server.js`:

| الجزء | القرار |
|---|---|
| Method و Path | `POST /api/classify` |
| Request | `{ "text": "رسالة العميل" }`، إجباري، أقصى شي 2000 حرف |
| Success (200) | `{ "category": "complaint|order|question|other", "priority": "high|medium|low", "summary": "..." }` |
| Errors | `400` النص ناقص أو فاضي أو طويل · `502` الموديل ما التزم بالـ JSON · `401` و `429` من OpenRouter زي ما هم |

```powershell
Invoke-RestMethod -Uri http://localhost:3000/api/classify -Method Post -ContentType "application/json" -Body '{"text":"My order is 3 days late and I want a refund"}'
```

أو من الصفحة: قسم **Our own endpoint**، اختار عينة واضغط **Classify**. بوضع MOCK الجواب بيجي من قواعد كلمات بسيطة (مكتوب عليه `(MOCK)`)، مش من موديل.

### الخطوة 5: نكسر الأشياء عن قصد (5 دقائق)

| جرّب | النتيجة المتوقعة | الدرس |
|---|---|---|
| غيّر حرف بالمفتاح بـ `.env` وأعد تشغيل السيرفر | `Status 401` | الـ key غلط أو ملغي |
| اكتب بخانة Model: `abc/not-a-model` | `Status 400` أو `404` مع رسالة إنه الموديل مش موجود | صيغة `provider/model` لازم تكون صح |
| ابعث prompt فاضي | `Status 400` من السيرفر تبعنا | السيرفر بيفحص الـ input قبل ما يصرف request |
| طفّي السيرفر (`Ctrl+C`) واضغط Send | "Could not reach the server" | ما في سيرفر، ما في جواب |

بعد كل تجربة رجّع الإعداد الصح.

## الوضع الاحتياطي: MOCK (إذا النت أو OpenRouter وقع)

```powershell
$env:MOCK="1"; node server.js
```

الصفحة بتشتغل بأجوبة وهمية مكتوب عليها `(MOCK)`. احكي للطلاب بصراحة إنه هاد جواب وهمي، واعرض الـ JSON. للرجوع للوضع الطبيعي سكّر الـ PowerShell وافتح واحد جديد (أو `$env:MOCK="0"`).

## أخطاء شائعة وحلها

| الرسالة | السبب | الحل |
|---|---|---|
| `'node' is not recognized` | Node مش مثبت أو الـ PowerShell قديم | ثبّت Node LTS وافتح PowerShell **جديد** |
| `Missing OPENROUTER_API_KEY` أو `API key loaded: NO` | ما في ملف `.env`، أو اسمه `.env.txt` | بـ File Explorer فعّل View ← File name extensions، وتأكد إنه الاسم `.env` بالضبط |
| `Status 401` | المفتاح غلط، فيه مسافة، أو انلغى | انسخه من جديد بدون مسافات أو علامات تنصيص زيادة |
| `Status 402` | الموديل مش مجاني والرصيد صفر | استخدم `openrouter/free` أو موديل آخره `:free` |
| `Status 429` | وصلت الحد: الموديلات المجانية 20 request بالدقيقة و 50 باليوم للحساب اللي ما اشترى رصيد (1000 باليوم إذا اشترى 10 credits أو أكثر) | استنى دقيقة، أو جرّب موديل `:free` ثاني، أو حساب المدرّب |
| `Status 502` / `503` | الموديل أو المزوّد واقف | غيّر الموديل من خانة Model |
| `EADDRINUSE: address already in use :::3000` | السيرفر شغّال أصلاً بنافذة ثانية | سكّر النافذة الثانية، أو `$env:PORT="3001"; node server.js` |
| `The model took too long (timeout)` | الموديل المجاني بطيء أو عليه ضغط | جرّب مرة ثانية أو غيّر الموديل |
| `fetch is not defined` | Node أقدم من 18 | حدّث Node |

## الأمان (قولها بالحصة بصوت عالي)

- المفتاح زي كلمة سر البنك: **ما بينحط بالكود، ولا بسكرين شوت، ولا بجروب واتساب، ولا على GitHub.**
- مكانه ملف `.env`، والـ `.gitignore` بيمنع رفعه.
- المتصفح ما بيعرف المفتاح. السيرفر هو اللي بيحطه بالـ header. لهيك بنعمل سيرفر بدل ما نحط المفتاح بصفحة HTML.
- إذا المفتاح انكشف: ادخل OpenRouter ← Keys ← **Delete** واعمل واحد جديد. ممكن كمان تحط **credit limit** على المفتاح.
- بعد الدورة: الطلاب يلغوا مفتاح `class02` إذا ما رح يستخدموه.

## مصادر تم التحقق منها (16 نوفمبر 2026)

- Endpoint والـ headers والـ body: https://openrouter.ai/docs/api/reference/overview
- صيغة المفتاح والـ Authorization: https://openrouter.ai/docs/api-reference/authentication
- الـ status codes: https://openrouter.ai/docs/api/reference/errors-and-debugging
- حدود الموديلات المجانية: https://openrouter.ai/docs/api-reference/limits
- الموديلات المجانية و `openrouter/free`: https://openrouter.ai/collections/free-models
