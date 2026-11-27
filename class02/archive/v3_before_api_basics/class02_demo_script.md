# الجلسة 2: سكربت الديمو الحي

**سيرفر JavaScript بسيط بيبعث prompt لـ OpenRouter** · من 2:10 لـ 2:50 (40 دقيقة) + 10 دقائق واجب وختام · سلايد 39 لـ 45

**الهدف:** كل طالب يشوف بعينه الرحلة كاملة: المتصفح ← السيرفر تبعنا ← OpenRouter ← الموديل، ويفهم إنه الـ API key ما بيطلع من السيرفر أبداً. بعدين نشوف الـ endpoint اللي **صممناه إحنا** قبل البريك (`/api/classify`) شغّال بالكود. وبالآخر كل واحد يشغّلها على جهازه.

**الكود:** مجلد `demo/` جنب هاد الملف. التفاصيل الكاملة والأخطاء الشائعة بـ `demo/README.md`.

## قبل الحصة بيوم

- [ ] ثبّت **Node.js LTS** وتأكد: `node -v` بيطلع v18 أو أعلى.
- [ ] اعمل **API key** على OpenRouter باسم `class02-trainer`، وحط له **credit limit** صغير.
- [ ] افتح https://openrouter.ai/collections/free-models وتأكد إنه `openrouter/free` لسا موجود. اختار **موديلين احتياط** آخرهم `:free` واكتبهم على ورقة (بتحتاجهم إذا صار 429 أو 503).
- [ ] بمجلد `demo`: `copy .env.example .env` وحط المفتاح.
- [ ] شغّل `npm test` ← لازم `All 21 checks passed.`
- [ ] جرّب `/api/classify` بالعينات الثلاث بالصفحة مع موديل حقيقي، وتأكد إنه بيرجع labels صح. إذا الموديل المجاني بيرجع 502 كثير (ما بيلتزم بالـ JSON)، اختار موديل `:free` ثاني والتزم فيه.
- [ ] شغّل `node step1_hello.js` مرة وحدة مع النت الحقيقي وتأكد إنه بيرجع `Status code: 200`.
- [ ] جهّز نسخة من مجلد `demo` **بدون ملف `.env`** (zip أو USB أو رابط Drive) عشان توزعها بالبريك الثاني.

## قبل ما تبلش الديمو (بالبريك الثاني، 2:00 لـ 2:10)

- PowerShell مفتوح على مجلد الديمو، الخط كبير (`Ctrl` + عجلة الماوس).
- VS Code أو Notepad مفتوح على `step1_hello.js`.
- المتصفح Zoom 150%.
- **ما تفتح ملف `.env` على البروجكتر أبداً.** إذا بدك تشرحه، افتح `.env.example`.
- الطلاب: كل واحد عمل مفتاح OpenRouter وحفظه بمكان خاص (Notes على الجوال مثلاً، مش بالجروب).

## الخطوة 1: أول API call بالـ terminal (2:10 لـ 2:17)

```powershell
cd "C:\Users\X1\Desktop\Claude\AI Course\classes\class02\demo"
node step1_hello.js
```

**الناتج المتوقع (الأرقام بتختلف):**

```
Status code: 200
Model used: <اسم الموديل اللي اختاره الراوتر>
Answer:
An API is like a waiter in a restaurant...
Tokens: { prompt_tokens: 38, completion_tokens: 52, total_tokens: 90 }
```

**شو تحكي:**
1. "هاد أصغر برنامج ممكن بيحكي مع موديل. 40 سطر، وما ثبّتنا ولا شي."
2. افتح الملف وأشّر على الأجزاء الأربعة اللي على اللوح: **Method** (`POST`)، **URL** (`.../chat/completions`)، **Headers** (`Authorization: Bearer`)، **Body** (`model` و `messages`).
3. "وين المفتاح؟" ← `process.env.OPENROUTER_API_KEY`. "الكود بيطلب المفتاح باسمه، والقيمة بملف `.env` على جهازي بس."
4. ارجع للناتج: `Status code: 200` يعني تمام. `usage` هي الـ tokens اللي حكينا عنها بالجلسة 1.
5. "شو اسم الموديل اللي جاوب؟" ← `openrouter/free` اختار موديل مجاني لحاله. "بس بنغيّر كلمة وحدة وبنحكي مع موديل ثاني."

**جرّب قدامهم:** غيّر سطر الـ user content لسؤال من الطلاب، احفظ، وشغّل مرة ثانية.

## الخطوة 2: السيرفر وصفحة الويب (2:17 لـ 2:24)

```powershell
node server.js
```

**الناتج المتوقع:**

```
Server running:  http://localhost:3000
Model:           openrouter/free
API key loaded:  yes (sk-or-v1-...)
```

> انتبه: السطر الأخير بيعرض أول 9 حروف بس (`sk-or-v1-`)، وهاد آمن لأنه نفس البداية عند الكل.

افتح http://localhost:3000 واعرض سلايد 40 (Four hops). **شو تحكي:** "ليش ما حطينا المفتاح بصفحة الـ HTML مباشرة؟ لأنه أي حدا بيعمل View Source بيشوفه. السيرفر هو الوحيد اللي بيعرف المفتاح."

1. **Load: weak prompt** ← **Send to model**. اقرأ الجواب بصوت عالي. "مين بيبعث هاد لعميل؟"
2. **Load: structured prompt** ← **Send**. قارن: رقم الطلبية، السبب، الخصم، الطول، اللهجة.
3. **Load: few-shot** ← **Send**. لازم يرجع `Complaint`. "ما شرحنا شو يعني شكوى، بس أعطيناه 3 أمثلة."
4. افتح **Show the raw JSON**: الـ request اللي بعثته الصفحة لسيرفرنا، والـ response. أشّر على `choices[0].message.content` و `usage` و `model`.
5. أشّر على الـ terminal: كل request بيطلع سطر زي `POST /api/chat -> 200 (1840 ms)`. "هاد الـ log. بالحصة 4 و 6 رح نحتاجه كتير."
6. اكتب بخانة **Model** واحد من موديلات الاحتياط (`...:free`) وابعث نفس الـ prompt. "نفس الكود، نفس المفتاح، موديل ثاني. هاي فايدة OpenRouter."
7. (اختياري) Temperature = 0 وبعدين 1.5 على نفس الـ prompt. "تذكروا الـ temperature من الجلسة 1."

## الخطوة 3: نفس الـ endpoint من برا المتصفح (2:24 لـ 2:26)

افتح PowerShell **ثاني** (السيرفر لازم يضل شغّال بالأول):

```powershell
Invoke-RestMethod -Uri http://localhost:3000/api/chat -Method Post -ContentType "application/json" -Body '{"prompt":"Give me 3 names for a coffee shop in Amman"}'
```

**شو تحكي:** "الصفحة مش سحر. أي برنامج بيعرف يبعث نفس الـ request: PowerShell، Excel، تطبيق موبايل، أو n8n بالحصة 4."

## الخطوة 4: الـ endpoint اللي صممناه: `/api/classify` (2:26 لـ 2:31) · سلايد 43

**الفكرة:** قبل البريك كتبنا design card على الورق. هلأ بنشوف نفس الـ card صارت كود.

1. افتح `server.js` وانزل لتعليق **"Our own endpoint: POST /api/classify"**. اقرأ الـ contract بصوت عالي: Request، Success، Errors. "شايفين؟ نفس الكرت اللي على السلايد 36، مكتوب فوق الكود."
2. أشّر على 3 أشياء بالكود بدون ما تشرح syntax:
   - **فحص الـ input:** نص فاضي أو أطول من 2000 حرف ← 400 قبل ما نصرف أي token.
   - **الـ prompt مخفي ورا الباب:** نفس الـ few-shot من الموديول 1، و `temperature: 0`.
   - **فحص الجواب:** إذا الموديل ما رجّع JSON، أو رجّع label مش من القائمة ← 502. "وعدنا اللي بيستخدم الـ API بـ labels نظيفة، فما بنرجعله زبالة."
3. بالصفحة، انزل لقسم **Our own endpoint**. جرّب العينات الثلاث (شكوى بالإنجليزي، طلب بالعربي، سؤال بالعربي) واضغط **Classify**.
4. من PowerShell الثاني:

```powershell
Invoke-RestMethod -Uri http://localhost:3000/api/classify -Method Post -ContentType "application/json" -Body '{"text":"My order is 3 days late and I want a refund"}'
```

5. جرّب الغلط: `-Body '{"text":""}'` ← 400 مع رسالة واضحة.

**شو تحكي:** "اللي بيستخدم هاد الـ API ما بيعرف إحنا شو موديل بنستخدم ولا شو الـ prompt. بكرة بنغيّر الموديل وما حدا بيتأثر. وبالجلسة 4، n8n رح ينادي نفس الـ endpoint بـ HTTP Request node."

## الخطوة 5: نكسر الأشياء عن قصد (2:31 لـ 2:35)

**5 دقايق بس:** اعمل أول سطر وثالث سطر حي، والباقي احكيه.

| جرّب | بيطلع | شو تحكي |
|---|---|---|
| غيّر حرف بالمفتاح بـ `.env`، `Ctrl+C`، وشغّل `node server.js` من جديد | `Status 401` | "المفتاح غلط. أول شي بتفحصه لما يطلعلك 401" |
| بخانة Model اكتب `abc/not-a-model` | `Status 400` مع رسالة إنه الموديل مش موجود | "صيغة `provider/model` لازم تكون اسم موجود فعلاً" |
| امسح الـ prompt وابعث | `Status 400` من سيرفرنا | "السيرفر تبعنا فحص الـ input قبل ما يصرف request" |
| `Ctrl+C` على السيرفر واضغط Send | "Could not reach the server" | "ما في سيرفر، ما في جواب" |

**مهم:** بعد كل تجربة رجّع الإعداد الصح وتأكد إنه بيرجع 200.

## الخطوة 6: الطلاب بيشغّلوها (2:35 لـ 2:50) · سلايد 45

1. وزّع مجلد الديمو (بدون `.env`).
2. كل طالب: `copy .env.example .env` ← `notepad .env` ← يحط مفتاحه ← يحفظ.
3. `node step1_hello.js` ← لازم 200.
4. `node server.js` ← http://localhost:3000 ← يبعث الـ prompt اللي حسّنه بالـ Activity 1.
5. يجرّب **Classify** على رسالة من شغله، ويفتح الـ raw JSON ويلاقي عدد الـ tokens.

**أكثر 4 مشاكل رح تشوفها:**
- الملف انحفظ `.env.txt`: بـ File Explorer ← View ← فعّل **File name extensions** وغيّر الاسم.
- `'node' is not recognized`: ثبّت Node وسكّر الـ PowerShell وافتح واحد **جديد**.
- `EADDRINUSE`: في سيرفر شغّال بنافذة ثانية. سكّرها أو `$env:PORT="3001"; node server.js`.
- `429`: الحد المجاني. خليه يغيّر الموديل لواحد من الاحتياط، أو يستنى دقيقة.

طالب ما عنده مفتاح أو حسابه ما اشتغل: `$env:MOCK="1"; node server.js` وبيشتغل مع جاره على الحقيقي.

## خطة الطوارئ

| المشكلة | الحل |
|---|---|
| النت بالقاعة واقف | `$env:MOCK="1"; node server.js`. احكي بصراحة إنه الجواب وهمي، والـ JSON والـ status codes بنفس الشكل. ورجّع للحقيقي من hotspot الجوال إذا بتقدر |
| OpenRouter بيرجع 503 أو 502 لكل الموديلات | جرّب موديل احتياط. إذا ما زبط: MOCK |
| `openrouter/free` اختفى أو تغيّر | حط موديل `:free` من القائمة بـ `.env` مكان `OPENROUTER_MODEL` |
| 429 على مفتاحك | الحد 50 request باليوم للحساب المجاني اللي ما اشترى رصيد. بلّش الديمو بمفتاح حساب جديد، أو اشتري 10 credits مرة وحدة عشان يصير الحد 1000 |

## الواجب والختام (2:50 لـ 3:00) · سلايد 46 لـ 48

- اعرض سلايد الواجب ووزّع `class02_homework`. ذكّرهم إنه فيه **بونص 2**: design card للـ endpoint اللي كتبوه بالـ Activity 2.
- ارجع لسلايد الأهداف: رفع إيد على كل هدف.
- **قبل ما يروحوا:** "إذا مش رح تستخدموا المفتاح، الغوه من صفحة Keys. ولا تبعتوه لحدا، حتى إلي."
- تحضير الجلسة 3: "جيبوا معكم قديش RAM بجهازكم (Settings ← System ← About)."
