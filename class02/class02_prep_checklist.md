# الجلسة 2: قائمة التجهيز

## أولاً: المدرّب

### قبل بأسبوع

- [ ] ابعت للمشاركين قسم "المشاركين" تحت (تثبيت Node + حساب OpenRouter) عشان ما نضيّع وقت الحصة.
- [ ] جهّز مجلد الديمو `demo/` بنسخة للتوزيع **بدون `.env`** (zip على Drive أو USB).

### قبل بيوم (ضروري، لأنه الموديلات المجانية بتتغيّر)

- [ ] `node -v` ← v18 أو أعلى (الأفضل v20 أو v22 LTS).
- [ ] مفتاح OpenRouter للمدرّب، مع **credit limit**، ومحفوظ بـ `demo/.env`.
- [ ] افتح https://openrouter.ai/collections/free-models:
  - [ ] `openrouter/free` لسا موجود؟
  - [ ] اكتب **موديلين احتياط** آخرهم `:free`: ________________ و ________________
- [ ] افتح https://openrouter.ai/docs/api-reference/limits وتأكد من الحدود (لحد 16 نوفمبر 2026: 20 request بالدقيقة، 50 باليوم، 1000 باليوم بعد شراء 10 credits). إذا تغيّرت، عدّل سلايد 37.
- [ ] `npm test` ← `All 23 checks passed.`
- [ ] بنافذة Incognito افتح `openrouter.ai/api/v1/models` (لازم يطلع JSON) و `openrouter.ai/api/v1/key` (لازم يطلع 401). إذا تغيّرت رسالة الخطأ، عدّل سلايد 24 و 31.
- [ ] `node step0_locked_door.js` ← 200، 401، 401، 200 بالترتيب.
- [ ] `node step1_hello.js` مع النت ← `Status code: 200`.
- [ ] `node server.js` ← جرّب الـ 3 presets بالمتصفح.
- [ ] جرّب `Invoke-RestMethod` من PowerShell ثاني.
- [ ] جرّب `$env:MOCK="1"; node server.js` (الخطة البديلة).
- [ ] (اختياري) اشتري 10 credits مرة وحدة عشان يصير حدّك 1000 request باليوم بدل 50.

### يوم الحصة

- [ ] لابتوب على الكهرباء، Wi-Fi القاعة مجرّب، و hotspot الجوال جاهز احتياط.
- [ ] الشاشة: Zoom المتصفح 150%، خط PowerShell كبير.
- [ ] **ملف `.env` مسكّر** وما بيبين على البروجكتر. الإشعارات مطفية.
- [ ] السلايدات `class02.pptx` + `class02_demo_script` مطبوع أو على شاشة ثانية.
- [ ] `class02_prompt_examples` و `class02_homework` جاهزين للتوزيع (PDF على الجروب).
- [ ] على اللوح: METHOD · URL · HEADERS · BODY.

## ثانياً: المشاركين (ابعتها قبل الحصة)

> **قبل الجلسة 2 جهّز جهازك (15 دقيقة):**
>
> **1. ثبّت Node.js**
> - روح على https://nodejs.org ونزّل نسخة **LTS**.
> - ثبّتها بالإعدادات الافتراضية (Next, Next, Finish).
> - افتح **PowerShell جديد** (Start ← اكتب PowerShell) واكتب: `node -v`
> - لازم يطلع رقم زي `v22.x.x`. إذا طلع خطأ، أعد تشغيل الجهاز وجرّب مرة ثانية.
> - (ماك: نفس الشي من nodejs.org، والأوامر بالـ Terminal.)
>
> **2. اعمل حساب على OpenRouter**
> - https://openrouter.ai ← Sign in (بـ Google أو إيميل).
> - **ما في داعي تدفع إشي.** رح نستخدم موديلات مجانية.
> - المفتاح (API key) رح نعمله سوا بالحصة.
>
> **3. (اختياري) ثبّت VS Code** من https://code.visualstudio.com عشان تقرأ الكود براحة. Notepad بيمشي كمان.
>
> **قواعد الأمان للمفتاح (مهم):**
> - المفتاح زي كلمة سر حسابك البنكي.
> - **لا تبعته لحدا،** ولا بجروب الواتساب، ولا بسكرين شوت، ولا على GitHub، حتى للمدرّب.
> - مكانه ملف `.env` على جهازك بس.
> - إذا انكشف بالغلط: OpenRouter ← Keys ← Delete، واعمل واحد جديد.

## ثالثاً: أشياء لازم تتأكد منها قبل الحصة (بتتغيّر)

| الشي | وين | ليش |
|---|---|---|
| `openrouter/free` لسا شغّال | openrouter.ai/collections/free-models | هو الموديل الافتراضي بالكود (`.env` ← `OPENROUTER_MODEL`) |
| موديلات `:free` للاحتياط | نفس الصفحة | إذا صار 429 أو 503 |
| حدود الاستخدام المجاني | openrouter.ai/docs/api-reference/limits | سلايد 37 |
| اسم الـ header الاختياري `X-OpenRouter-Title` | openrouter.ai/docs/api/reference/overview | موجود بـ `server.js`، مش ضروري للشغل (`X-Title` القديم كمان مقبول) |
| الـ endpoint `https://openrouter.ai/api/v1/chat/completions` | نفس الصفحة | تم التحقق 16 نوفمبر 2026 |
