# الجلسة 4: سكربت الديمو الحي

**AI يفرز رسائل العملاء: Webhook ← AI ← Google Sheets + Telegram** · من 2:10 لـ 2:45 (35 دقيقة) · سلايد 22 لـ 28

**الهدف:** الطالب يشوف أتمتة حقيقية من أولها لآخرها: رسالة بتوصل، الـ AI بيصنّفها ويلخّصها، بتنسجل بشيت، وإذا مستعجلة بيوصل تنبيه على Telegram. وبنفس الوقت بيتعلم كيف يقرأ كل node ويلاقي الخطأ.

**الملفات (مجلد `demo`):**

| الملف | شو هو |
|---|---|
| `04a_message_triage_sheets_telegram.json` | الديمو الكامل (9 nodes) |
| `04b_message_triage_no_accounts.json` | خطة B: بدو مفتاح OpenRouter بس، النتيجة بترجع بالرد. الطلاب بيمشوا عليه |
| `04c_message_triage_offline_rules.json` | خطة C: بدون نت ولا AI، كلمات مفتاحية |
| `samples/*.json` | 4 رسائل جاهزة (شكوى عربي، طلب إنجليزي، سؤال عربي، رسالة فاضية) |
| `send_message.ps1` | سكربت PowerShell يبعث رسالة للـ webhook (بيدعم العربي صح) |
| `send_message.sh` | نفس الشي لـ Mac أو Git Bash |
| `prompts.md` | الـ system prompt والنتائج المتوقعة |
| `screenshot_04a/b/c.png` | شكل الـ workflows بعد الاستيراد |

**تم اختبار الثلاث workflows** على n8n 2.47.7 (16 تشرين الثاني 2026): استيراد، نشر، وتشغيل الأربع samples، وحالة إن الـ AI واقع (بيعمل retry 3 مرات وبعدين بيرجّع `other` بدل ما يوقف). اللي ما انفحص فعلياً: الإرسال الحقيقي لـ Google و Telegram لأنه بدو حساباتك، فلازم تجربه إنت قبل الحصة (القائمة بـ `class04_preclass_checklist`).

---

## قبل ما تبلش (5 دقائق قبل 2:10، يعني بالبريك)

- n8n مفتوح على `04a`، وكل الـ credentials مختارة (ما في مثلثات حمراء على الـ nodes).
- الـ workflow **مش منشور** (Unpublished)، عشان نبلش بالـ test URL.
- الشيت مفتوح بتاب ثاني، فاضي إلا صف العناوين.
- Telegram مفتوح (Telegram Web أو الموبايل معروض على الشاشة) على محادثة البوت.
- PowerShell مفتوح بمجلد `demo`، والخط كبير (Ctrl + عجلة الماوس).
- اكتب بالـ Notepad أمر الإرسال جاهز:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\send_message.ps1 -Url "http://localhost:5678/webhook-test/triage" -File samples\sample_complaint.json
```

**قاعدة الديمو:** كل ما يصير شي، **افتح الـ node** وفرجيهم الـ INPUT على اليسار والـ OUTPUT على اليمين. هاي أهم مهارة بـ n8n.

---

## الجزء 1: الصورة الكاملة (3 دقائق) · سلايد 23 و 24

1. اعرض سلايد 23 (What we are building) واحكي القصة: "عندنا محل قهوة أونلاين، بتوصله رسائل من الموقع والإيميل والإنستغرام. بدنا كل رسالة تنسجل، والمستعجل يوصل للفريق فوراً."
2. روح على n8n واعرض الـ canvas كامل. اكبس `1` (zoom to fit).
3. مرّ على الـ nodes بالترتيب بإصبعك على الشاشة، جملة وحدة لكل واحد. لا تفتح شي لسا.

**سؤال للقاعة:** "وين الـ trigger؟ وين الـ AI؟ وين الـ output؟" خليهم يجاوبوا.

## الجزء 2: الـ Webhook والـ Config (5 دقائق)

1. افتح node **Webhook**. وريهم:
   - **HTTP Method:** POST
   - **Path:** `triage`
   - **Respond:** Using 'Respond to Webhook' Node (يعني الرد بيجي من آخر الـ flow)
   - فوق في تابين: **Test URL** و **Production URL**. انسخ الـ Test URL.
2. افتح node **Config** (هو Edit Fields). وريهم إنه فيه:
   - `model` = `openai/gpt-4o-mini`
   - `aiBaseUrl` = `https://openrouter.ai/api/v1`
   - `sheetId` و `telegramChatId`
   - وإنه **Include Other Input Fields** مفعّل، يعني بيمرّر الرسالة الأصلية كمان.

**الجملة المفتاحية:** "أي قيمة ممكن تتغير، حطها بمكان واحد. بدك تجرب موديل ثاني؟ بتغيّر سطر واحد هون."

## الجزء 3: أول تشغيل (7 دقائق)

1. اكبس **Execute workflow** (الزر تحت بالنص). الـ Webhook بيصير ينتظر.
2. روح على PowerShell وشغّل:

```powershell
.\send_message.ps1 -Url "http://localhost:5678/webhook-test/triage" -File samples\sample_complaint.json
```

3. ارجع على n8n بسرعة: الـ nodes بتصير خضرا وحدة ورا الثانية.
4. بـ PowerShell بيطلع الرد:

```json
{ "ok": true, "category": "complaint", "priority": "high", "summary": "...", "note": "ok" }
```

5. روح على الشيت: في سطر جديد.
6. روح على Telegram: وصل تنبيه 🚨.

**خليها لحظة "واو".** استنى ثانيتين قبل ما تحكي.

### افتح الـ nodes (هون التعليم الحقيقي)

- **Webhook** OUTPUT: البيانات تحت `body` (يعني `$json.body.message`). ووريهم `headers` كمان: "هاد كل الطلب اللي إجا من PowerShell."
- **AI classify** (HTTP Request):
  - **URL:** `{{ $json.aiBaseUrl }}/chat/completions` (expression، لونها أخضر/بنفسجي)
  - **Authentication:** Generic credential type > Header Auth > `OpenRouter API key`. "المفتاح مش هون، هو بالـ credential."
  - **Body:** JSON فيه `model` و `temperature: 0` و `messages` (system و user). ذكّرهم: "هاد نفس الـ request اللي بعتناه من Node.js بالجلسة 2."
  - OUTPUT: `choices[0].message.content` فيه JSON كنص.
  - **Settings:** Retry On Fail مفعّل (3 مرات، ثانيتين)، و On Error = **Continue (using error output)**. لهيك الـ node إله مخرجين: Success و Error.
- **Parse AI answer** (Code): ما تقرا الكود سطر سطر. احكي الفكرة: "بيدوّر على الـ JSON جوا جواب الموديل حتى لو حط كلام زيادة أو \`\`\`، وإذا في إشي غلط بيحط `other` بدل ما يوقّف كل شي." وريهم الـ OUTPUT النظيف: `Time, Name, Channel, Category, Priority, Summary, Language, Message, Note`.
- **Log to Google Sheets:** Operation = Append Row، Mapping = **Map Automatically**. "أسماء الحقول لازم تكون نفس عناوين الأعمدة بالضبط."
- **High priority?** (IF): الشرط `Priority` is equal to `high`. وريهم المخرج **true** وفيه item واحد.

## الجزء 4: باقي الرسائل (6 دقائق)

لكل sample: **Execute workflow** ثم الأمر. (أو بسرعة: انشر الـ workflow واستخدم الـ production URL، شوف الجزء 6.)

```powershell
.\send_message.ps1 -Url "http://localhost:5678/webhook-test/triage" -File samples\sample_order.json
.\send_message.ps1 -Url "http://localhost:5678/webhook-test/triage" -File samples\sample_question.json
.\send_message.ps1 -Url "http://localhost:5678/webhook-test/triage" -File samples\sample_empty.json
```

| الرسالة | المتوقع | شو توريهم |
|---|---|---|
| order (إنجليزي) | order · medium | الـ IF راح على **false**، ما في Telegram. الملخص بالإنجليزي |
| question (عربي) | question · low | الملخص بالعربي لأنه طلبنا "same language" |
| empty | other · low | افتح Parse: الـ `Note` بتشرح ليش. "هيك بنحمي الـ workflow من البيانات الغلط" |

**رسالة من القاعة (أحلى جزء):** اطلب من طالب يمليك رسالة، وابعثها:

```powershell
.\send_message.ps1 -Url "http://localhost:5678/webhook-test/triage" -Name "Omar" -Message "اشتريت مطحنة من عندكم وصارت تعمل صوت غريب بعد يومين"
```

## الجزء 5: خليها تخرب (4 دقائق) · سلايد 26

اختار خطأ واحد أو اثنين، **قدامهم**:

1. **الـ 404:** ابعث على الـ test URL **بدون** ما تكبس Execute. بيطلع:
   `The requested webhook "triage" is not registered.` ومعه hint: "Click the 'Execute workflow' button on the canvas, then try again" اسألهم: "ليش؟" (الـ test URL بيسمع مرة وحدة بس بعد Execute.)
2. **مفتاح غلط:** بـ Config غيّر `aiBaseUrl` لـ `https://openrouter.ai/api/v1x`. شغّل. وريهم إنه **AI classify** حاول 3 مرات، وطلع من مخرج **Error**، والـ workflow كمّل وسجّل `other` مع `Note: AI call failed...`. "هاد الفرق بين workflow هاوي و workflow محترف." **رجّع القيمة الصح.**
3. **Executions:** افتح تاب **Executions** فوق ووريهم الـ runs كلها، وافتح وحدة فاشلة.

## الجزء 6: من التجربة للإنتاج (3 دقائق)

1. اكبس **Publish** (فوق على اليمين). بيصير مكتوب **Published**.
2. انسخ الـ **Production URL** من الـ Webhook (فيه `/webhook/` مش `/webhook-test/`).
3. ابعث مرتين بدون ما تكبس Execute:

```powershell
.\send_message.ps1 -Url "http://localhost:5678/webhook/triage" -File samples\sample_complaint.json
```

4. الـ canvas ما بيتحرك! وضّح: "بالإنتاج النتائج بتظهر بـ **Executions** مش على الـ canvas."
5. **Unpublish** بعد الديمو عشان ما يضل شغّال.

**ملاحظة مهمة للطلاب:** هاد الرابط `localhost` بيشتغل من جهازك بس. لموقع حقيقي بدك n8n Cloud أو tunnel (بالدليل).

## الجزء 7: خطة B مع الطلاب (5 دقائق، إذا في وقت) · سلايد 27

- الطلاب يستوردوا `04b_message_triage_no_accounts.json`، يختاروا الـ credential تبعهم، ويبعثوا الـ samples على `/webhook-test/triage-b`.
- وريهم node **Route by category** (Switch) بأربع مخارج، وكل مخرج إله Edit Fields بـ "next action".
- قارن مع `04c` (كلمات مفتاحية بدون AI): ابعث `"الكرتونة وصلت مفتوحة والقهوة مكبوبة"` على الاثنين. الـ rules ما بتلاقي كلمة من قائمتها فبترجع `other`، والـ AI بيفهمها `complaint`. **هاي هي قيمة الـ AI بالأتمتة.**

---

## إذا الديمو خرب (خطط بديلة)

| المشكلة | الحل الفوري |
|---|---|
| Google Sheets ما اشتغل | كمّل، الـ node مضبوط **Continue on error**، فالـ Telegram والرد بيشتغلوا. احكي "هاد بالضبط ليش عملنا error handling" |
| Telegram ما اشتغل | افتح الـ node واقرأ الخطأ معهم، وكمّل على الشيت |
| OpenRouter واقع أو ما في رصيد | غيّر `model` بـ Config لموديل ثاني، أو روح على `04c` |
| النت واقع كلياً | `04c` بيشتغل على localhost بدون نت. وإذا عندك Ollama من الجلسة 3: بـ `04b` غيّر `aiBaseUrl` لـ `http://localhost:11434/v1` (npx) أو `http://host.docker.internal:11434/v1` (Docker)، و `model` لاسم موديلك، وخلي قيمة الـ credential `Bearer ollama` |
| PowerShell مانع السكربت | `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` أو استخدم curl تحت |
| العربي بيوصل `???` | انت مستخدم `Invoke-RestMethod` مباشرة بنص عادي. استخدم السكربت (بيبعث UTF-8) أو curl بملف |

### بديل curl (موجود بـ Windows 10/11)

```powershell
curl.exe -X POST "http://localhost:5678/webhook-test/triage" -H "Content-Type: application/json; charset=utf-8" --data-binary "@samples/sample_complaint.json"
```

استخدم `curl.exe` مش `curl` بـ PowerShell، لأن `curl` لحالها اسم مستعار لـ `Invoke-WebRequest`.

---

## Troubleshooting كامل

| الخطأ | السبب | الحل |
|---|---|---|
| `404 webhook "triage" is not registered` | test URL بدون Execute، أو production URL والـ workflow مش منشور | Execute workflow، أو Publish واستخدم `/webhook/` |
| `This webhook is not registered for GET requests` | بعثت GET (مثلاً فتحت الرابط بالمتصفح) | لازم POST: استخدم السكربت أو curl |
| الطلب بيعلق وما بيرجع رد | الـ Webhook مضبوط Respond = Using Respond node بس الـ flow وقف قبله | افتح Executions وشوف وين وقف |
| `401` من AI classify | المفتاح غلط أو ناقص كلمة `Bearer ` | بالـ credential: Name = `Authorization`، Value = `Bearer sk-or-v1-...` |
| `402` | ما في رصيد على OpenRouter | اشحن، أو موديل `:free` |
| `429` | كثير طلبات (خصوصاً الموديلات المجانية) | Retry مفعّل؛ استنى أو غيّر الموديل |
| `400 ... model` | اسم الموديل غلط | انسخه من https://openrouter.ai/models |
| Category دايماً `other` | الموديل ما رجّع JSON | افتح Parse، اقرأ الـ `Note`؛ جرّب موديل أقوى |
| Sheets: `Could not find column` أو السطر فاضي | عناوين الأعمدة مش مطابقة | الصف الأول بالضبط: `Time, Name, Channel, Category, Priority, Summary, Language, Message` |
| Sheets: `Unable to sign without access token` | الـ OAuth ما خلص | افتح الـ credential واعمل Sign in with Google مرة ثانية |
| Sheets: `Requested entity was not found` | الـ Sheet ID غلط أو التاب مش اسمها `Messages` | انسخ الـ ID من الرابط، وسمّي التاب `Messages` |
| Telegram: `chat not found` | ما بعثت `/start` للبوت، أو الـ chat ID غلط | ابعث `/start`، وارجع على `getUpdates` |
| Telegram: `Unauthorized` / `Forbidden` | التوكن غلط | انسخه مرة ثانية من BotFather |
| Docker: n8n ما بيوصل لـ Ollama على localhost | جوا Docker، `localhost` هو الكونتينر نفسه | استخدم `host.docker.internal` |

---

## 2:45 لـ 3:00: الإغلاق

- **2:45** كويز سلايد 28 (الجواب B)، وسؤال شفهي: "Sheets node طلّع 10 items، كم مرة بيشتغل الـ node اللي بعده؟" (10).
- **2:48** الواجب (سلايد 29) ووزّع `class04_homework`.
- **2:55** Key takeaways، وارجع لسلايد الأهداف وخليهم يرفعوا إيديهم.
- **3:00** ذكّرهم: خلّوا n8n مثبّت، بنرجعله بالجلسة 6 لما Claude يشغّل هاي الـ workflows بنفسه عن طريق MCP.
