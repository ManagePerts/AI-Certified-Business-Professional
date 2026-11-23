# الجلسة 4: سكربت الديمو الحي

**AI يفرز الإيميلات (Gmail ← AI ← Sheets + نجمة + تنبيه)، وبعدين Claude يبني workflow لحاله عن طريق MCP** · من 2:10 لـ 2:50 (40 دقيقة) · سلايد 25 لـ 36

**الهدف:** الطالب يشوف أتمتة حقيقية بتشتغل لما يوصل إيميل: الـ AI بيصنّفه ويلخّصه، بينسجل بشيت، وإذا مستعجل بيتعلّم بنجمة وبيوصلك تنبيه. وبعدين يشوف المستوى 4 من الجلسة 1 بعينه: نحكي لـ Claude شو بدنا بكلام عادي، وهو يبني الـ workflow بـ n8n عن طريق MCP، وإحنا نفحص وننشر.

**الملفات (مجلد `demo`):**

| الملف | شو هو |
|---|---|
| `04d_gmail_email_triage.json` | **ديمو الحصة** (10 nodes): Gmail Trigger ← Read the email ← Config ← AI classify ← Parse ← Sheets ← IF ← نجمة + تنبيه |
| `04b_message_triage_no_accounts.json` | خطة B: بدو مفتاح OpenRouter بس، الرسالة بتوصل بـ Webhook من PowerShell. الطلاب بيمشوا عليه |
| `04c_message_triage_offline_rules.json` | خطة C: بدون نت ولا AI، كلمات مفتاحية |
| `04a_message_triage_sheets_telegram.json` | الديمو القديم (Webhook + Sheets + Telegram). اختياري، سكربته بـ `archive/v1_before_gmail_mcp/` |
| `samples/*.json` و `send_message.ps1` | للـ 04b: 4 رسائل جاهزة وسكربت إرسال بيدعم العربي |
| `prompts.md` | الـ system prompt، ونصوص الإيميلات الأربعة للديمو، والنتائج المتوقعة |
| `screenshot_04a/b/c/d.png` | شكل الـ workflows بعد الاستيراد |

**شو انفحص فعلياً (23 تشرين الثاني 2026، n8n 2.47.7):** `04d` انستورد بدون أي تحذير على الـ nodes. الـ MCP server تبع n8n اشتغل على `http://localhost:5678/mcp-server/http` مع token، وفيه أدوات `search_nodes` و `list_credentials` و `create_workflow_from_code` و `update_workflow` و `validate_workflow` و `test_workflow` و `publish_workflow`. **اللي ما انفحص** لأنه بدو حساباتك: الإرسال الحقيقي لـ Gmail و Sheets، واتصال Claude Desktop نفسه. جرّبهم إنت بالبروفة (القائمة بـ `class04_preclass_checklist`).

---

## قبل ما تبلش (بالبريك، 2:00 لـ 2:10)

- n8n مفتوح على `04d`، وكل الـ credentials مختارة (ما في مثلثات حمراء).
- الـ workflow **مش منشور** (Unpublished).
- تاب Gmail الديمو مفتوح (إيميل تجريبي، **مش إيميلك الحقيقي**)، وتاب الشيت فاضي إلا صف العناوين.
- الموبايل جاهز عليه 4 مسودات إيميل (النصوص بـ `demo/prompts.md`).
- Claude Desktop مفتوح، **New chat**، وأدوات n8n ظاهرة بقائمة الأدوات.
- **ملف `claude_desktop_config.json` مسكّر.** إذا بدك تعرضه، اعرض نسخة الدليل اللي فيها `PASTE_YOUR_N8N_MCP_TOKEN`، مش الملف الحقيقي.
- الإشعارات مطفية، Zoom المتصفح 125% لـ 150%.

**قاعدة الديمو:** كل ما يصير شي، **افتح الـ node** وفرجيهم الـ INPUT على اليسار والـ OUTPUT على اليمين.

---

## الجزء 1: الصورة الكاملة (2:10 لـ 2:12) · سلايد 26 و 27

1. اعرض سلايد 26 واحكي القصة: "عندنا محل قهوة أونلاين، بتوصله إيميلات كثير. بدنا كل إيميل ينسجل، والمستعجل يتعلّم بنجمة ويوصلنا تنبيه فوراً."
2. روح على n8n واكبس `Shift + 1` (zoom to fit). مرّ على الـ nodes بإصبعك، جملة لكل واحد.
3. **الجملة المفتاحية:** "نفس خطوة الـ AI تبعت `/api/classify` بالجلسة 2. اللي تغيّر بس الـ trigger. هاي قوة n8n: بتبدّل الـ trigger وبيضل المنطق نفسه."

## الجزء 2: الـ Trigger والـ nodes الأولى (2:12 لـ 2:15)

1. افتح **Gmail Trigger: new email**. وريهم:
   - **Poll Times:** Every Minute. "n8n هو اللي بيسأل Gmail كل دقيقة. لهيك بيشتغل على localhost بدون رابط عام."
   - **Simplify:** مطفي، عشان ياخذ نص الإيميل كامل مش بس مقتطف.
   - **Filters > Read Status:** Unread only. **Search:** `-subject:"[AI triage]"`. اسألهم: "ليش هاد الفلتر؟" (التنبيه بيوصل لنفس الـ inbox، وبدونه الـ workflow رح يقرأ تنبيهاته ويدخل بـ loop.)
2. افتح **Read the email** (Code): ما تقرا الكود. "بياخذ المرسل والعنوان وأول 1500 حرف من النص. أقل نص = أقل tokens = أرخص."
3. افتح **Config**: `model`، `aiBaseUrl`، `sheetId`، `alertEmail`. "أي قيمة ممكن تتغيّر، حطها بمكان واحد."

## الجزء 3: أول إيميل (2:15 لـ 2:20) · سلايد 28

1. من الموبايل ابعث الإيميل الأول (الشكوى بالعربي، عنوانه "طلبيتي متأخرة").
2. وريهم إنه وصل على تاب Gmail.
3. بـ n8n افتح الـ Gmail Trigger واكبس **Fetch Test Event**. بيجيب آخر إيميل. وريهم الـ OUTPUT: `from`، `subject`، `text`.
4. سكّر الـ node واكبس **Execute workflow**. الـ nodes بتصير خضرا وحدة ورا الثانية.
5. **افتح الـ nodes:**
   - **AI classify:** نفس request الجلسة 2: URL، Header Auth (المفتاح بالـ credential مش هون)، Body فيه `temperature: 0`. Settings: Retry On Fail (3 مرات) و On Error = Continue (using error output).
   - **Parse AI answer:** OUTPUT نظيف: `Category: complaint`، `Priority: high`، والملخص بالعربي.
   - **High priority?** راح على **true**.
6. روح على الشيت (في سطر جديد)، وعلى Gmail: الإيميل عليه **نجمة**، ووصل إيميل تنبيه عنوانه `[AI triage] High priority complaint: ...`.

**خليها لحظة "واو".** استنى ثانيتين قبل ما تحكي.

## الجزء 4: النشر وباقي الإيميلات (2:20 لـ 2:24)

1. اكبس **Publish**. "هلأ ما بدنا نكبس شي. n8n بيفحص كل دقيقة لحاله."
2. ابعث الطلب (إنجليزي) والسؤال (عربي) من الموبايل.
3. خلال دقيقة: افتح تاب **Executions** ووريهم الـ runs الجديدة. "بالإنتاج النتائج بتظهر هون، مش على الـ canvas."

| الإيميل | المتوقع | شو توريهم |
|---|---|---|
| Order for this week (إنجليزي) | order · medium | الـ IF راح على **false**: سطر بالشيت بس، ما في نجمة |
| سؤال (عربي) | question · low | الملخص بالعربي لأنه طلبنا "same language" |
| أي newsletter | other · low | "الـ AI فهم إنه مش عميل، والـ prompt قاله هيك" |

**إيميل من القاعة (أحلى جزء):** اطلب من طالب يمليك إيميل، وابعثه.

**بعد الديمو:** **Unpublish** عشان ما يضل شغّال على إيميلات الديمو.

## الجزء 5: خطة B مع الطلاب (2:24 لـ 2:28) · سلايد 30

- الطلاب يستوردوا `04b_message_triage_no_accounts.json`، يختاروا الـ credential تبعهم، ويبعثوا:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\send_message.ps1 -Url "http://localhost:5678/webhook-test/triage-b" -File samples\sample_complaint.json
```

- ذكّرهم: الـ test URL (`/webhook-test/`) بيسمع **مرة وحدة** بعد Execute workflow. الـ production URL (`/webhook/`) بدو Publish. هاد سبب 90% من أخطاء 404.
- إذا ضل وقت: ابعث `"الكرتونة وصلت مفتوحة والقهوة مكبوبة"` على `04c` (كلمات مفتاحية) بترجع `other`، والـ AI بيفهمها `complaint`.

---

## الجزء 6: كيف Claude بيوصل لـ n8n (2:28 لـ 2:35) · سلايد 31 لـ 33

1. سلايد 32: مرّ على الخطوات. "تذكروا MCP من الجلسة 1؟ الـ USB-C تبع الـ AI. هلأ بنوصل Claude بـ n8n."
2. بـ n8n: **Settings > Instance-level MCP**. وريهم إنه **مفعّل**، وزر **Connect a client**. **لا تكبس "Generate new token"** قدامهم (بيلغي القديم وبيوقف الاتصال).
3. سلايد 33: وريهم مدخل الـ config من الدليل (اللي فيه `PASTE_YOUR_N8N_MCP_TOKEN`). "الـ token زي الباسوورد. ما بينعرض وما بينبعت."
4. بـ Claude Desktop: افتح قائمة الأدوات، ووريهم أدوات **n8n**. اقرأ أسماء 4 منها: `search_nodes`، `list_credentials`، `create_workflow_from_code`، `test_workflow`.
5. "ليش مش زر Add connector؟ لأنه بيتصل من السحابة وما بيوصل لـ localhost. ملف الـ config بيشغّل جسر صغير على جهازنا."

## الجزء 7: Claude بيبني workflow (2:35 لـ 2:46) · سلايد 34

**الـ goal prompt** (الصقه بـ New chat):

```
بدي workflow جديد بـ n8n:
كل يوم الساعة 8:00 الصبح بتوقيت عمّان، اقرأ الإيميلات غير المقروءة
من آخر 24 ساعة بـ Gmail، وابعثها لـ OpenRouter عشان يلخصها بـ 5 نقاط
بالعربي (أهم شي أول)، وبعدين ابعتلي الملخص بإيميل على العنوان
اللي بـ Config.

استخدم الـ credentials الموجودة: "Gmail account" و "OpenRouter API key"
(Header Auth). استخدم HTTP Request لـ OpenRouter مثل workflow
"Session 04 · AI email triage". سمّي الـ workflow:
"Session 04 · Daily email summary (built by Claude)".
لا تنشره. أنا رح أجربه وأنشره بنفسي.
```

**وهو بيشتغل:**
1. خلي الموافقة على الأدوات على **Allow once** (مش Always)، عشان القاعة تشوف كل خطوة. اقرأ اسم كل أداة قبل ما توافق: "هلأ بيدوّر على nodes... هلأ بيشوف أسماء الـ credentials، مش الأسرار... هلأ بيبني."
2. لما يخلص، روح على n8n وحدّث الصفحة (F5). الـ workflow الجديد بيظهر بالقائمة.
3. افتحه وامشي عليه node بـ node: الـ Schedule Trigger (الساعة والـ timezone؟)، Gmail (Get many، unread، آخر 24 ساعة؟)، الـ HTTP Request (الـ credential الصح؟)، والإيميل (العنوان الصح؟).
4. **اطلب تعديل واحد** بنفس المحادثة:

```
عدّل الـ workflow: إذا ما في ولا إيميل غير مقروء، لا تبعت شي.
```

   وريهم إنه Claude استخدم `update_workflow`، وبالـ canvas صار في IF جديد.
5. جرّبه: **Execute workflow**. إذا في خطأ، انسخ رسالة الخطأ والصقها لـ Claude: "هاد الخطأ، صلّحه."

**شو تحكي:**
- "هاد المستوى 4 من الجلسة 1: هدف، و Claude خطّط واستخدم أدوات على كم خطوة."
- "Claude بنى المسودة بدقيقة. بس **إحنا** فحصنا الـ credential والإيميل والوقت، و**إحنا** بنقرر ننشر."
- **أشياء Claude غالباً بيغلط فيها:** timezone، اسم credential قريب بس مش هو، أو التنبيه رايح لعنوان غلط. إذا صار، ممتاز للتعليم.

## الجزء 8: الخلاصة والكويز (2:46 لـ 2:50) · سلايد 35 و 36

- سلايد 35: "Claude بيبني، إنت بتفحص". شدد على: n8n MCP بيقدر ينشر ويأرشف workflows كمان، فخلي الموافقات شغّالة ولا تخليه ينشر عنك.
- كويز سلايد 36 (الجواب B). سؤال شفهي إذا في وقت: "Sheets node طلّع 10 items، كم مرة بيشتغل الـ node اللي بعده؟" (10).

**بعد الحصة:** Archive للـ workflow اللي بناه Claude، أو خليه كمثال للجلسة 6.

---

## إذا الديمو خرب (خطط بديلة)

| المشكلة | الحل الفوري |
|---|---|
| Google OAuth خرب (انتهى الدخول، access blocked) | افتح الـ credential واعمل Sign in. إذا ما زبط خلال دقيقة، كمّل الديمو كله على `04b` (نفس القصة، الرسالة من PowerShell) |
| Fetch Test Event ما لقى شي | ابعث إيميل جديد **غير مقروء**، وتأكد إنه عنوانه ما فيه `[AI triage]` |
| بعد Publish ما صار شي | استنى دقيقة كاملة (polling). افتح Executions وشوف إذا في run فاشل |
| Google Sheets ما اشتغل | كمّل. الـ node مضبوط Continue on error، فالنجمة والتنبيه بيشتغلوا. "هاد بالضبط ليش عملنا error handling" |
| OpenRouter واقع أو ما في رصيد | غيّر `model` بـ Config لموديل ثاني، أو روح على `04c` |
| Claude Desktop ما بيشوف أدوات n8n | سكّر Claude كلياً (من الـ system tray) وافتحه. إذا ما زبط: اعرض فيديو البروفة، أو Claude Code (الأمر بالدليل) |
| Claude بنى workflow فيه أخطاء كثير | ممتاز للتعليم: الصق الخطأ لـ Claude واطلب يصلّح. إذا الوقت خلص، اعرض نسخة البروفة |
| النت واقع كلياً | `04c` بيشتغل على localhost بدون نت. Gmail و Claude بدهم نت، فاعرض فيديو البروفة |

---

## Troubleshooting كامل

| الخطأ | السبب | الحل |
|---|---|---|
| `redirect_uri_mismatch` | الرابط بـ Google Cloud مش مطابق لرابط n8n | انسخ الـ OAuth Redirect URL من شاشة الـ credential بـ n8n وحطه بالـ client بالضبط |
| `access_denied` أو "This app is blocked" | الإيميل مش مضاف كـ Test user | Google Auth Platform > Audience > Test users |
| الـ credential اشتغل وبعد أسبوع وقف | وضع Testing بـ Google بيخلّص الدخول بعد 7 أيام | Sign in with Google مرة ثانية |
| `401` من AI classify | المفتاح غلط أو ناقص كلمة `Bearer ` | بالـ credential: Name = `Authorization`، Value = `Bearer sk-or-v1-...` |
| Category دايماً `other` | الموديل ما رجّع JSON | افتح Parse واقرأ الـ `Note`؛ جرّب موديل أقوى |
| Sheets: `Could not find column` | عناوين الأعمدة مش مطابقة | الصف الأول بالضبط: `Time, From, Subject, Category, Priority, Summary, Language, MessageId, Note`، والتاب اسمها `Emails` |
| الـ workflow بيقرأ تنبيهاته | الفلتر انمسح من الـ Gmail Trigger | Search: `-subject:"[AI triage]"` |
| Claude: "You do not have sufficient permissions" | الـ MCP مطفي، أو الـ token تغيّر | فعّله بـ Settings > Instance-level MCP، وحدّث الـ token بملف الـ config |
| Claude: `spawn npx ENOENT` | Node مش مثبت أو Claude ما بيلاقيه | ثبّت Node LTS، أو `"command": "cmd"` و `"/c", "npx",` بأول الـ args |
| Claude ما بيشوف workflow قديم | مش مفعّل له MCP | بالـ workflow: `...` > Settings > Available in MCP |
| Docker: n8n ما بيوصل لـ Ollama على localhost | جوا Docker، `localhost` هو الكونتينر نفسه | استخدم `host.docker.internal` |

---

## 2:50 لـ 3:00: الإغلاق

- **2:50** الواجب (سلايد 37) ووزّع `class04_homework`. ذكّرهم بالبونص: يخلوا Claude يبنيه ويكتبوا شو صلّحوا.
- **2:57** Key takeaways، وارجع لسلايد الأهداف وخليهم يرفعوا إيديهم.
- **3:00** ذكّرهم: خلّوا n8n واتصال Claude، بنرجعلهم بالجلسة 6 لما Claude يشتغل كـ agent على أكثر من أداة مع بعض (Gmail و Drive و n8n) مع خطوات موافقة.
