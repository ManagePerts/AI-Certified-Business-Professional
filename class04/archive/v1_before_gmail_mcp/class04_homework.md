# الجلسة 4: الواجب

**workflow بـ 3 nodes على الأقل بيحل مهمة صغيرة من شغلك** · التسليم: قبل الجلسة 5

## المطلوب

ابني workflow بـ n8n فيه على الأقل:

1. **Trigger** واحد: Webhook، أو Schedule Trigger، أو Form Trigger، أو Manual Trigger لو المهمة يدوية.
2. **node منطق أو AI** واحد على الأقل: IF، أو Switch، أو Edit Fields، أو HTTP Request لموديل (OpenRouter أو Ollama).
3. **Output** واحد: Google Sheets، أو Telegram، أو Gmail، أو Respond to Webhook.

## خطوات مقترحة

1. ارجع للرسمة اللي عملتها بالحصة (Trigger ← خطوات ← نتيجة).
2. ابني أول node وجرّبه لحاله (**Execute step**) قبل ما تضيف اللي بعده.
3. جرّب الـ workflow على **3 مدخلات مختلفة**، وحدة منهم غلط أو فاضية، وشوف شو بيصير.
4. ضيف حماية وحدة على الأقل: **Retry On Fail**، أو IF بتفحص إنه البيانات مش فاضية، أو مسار للـ error.
5. صدّر الـ workflow: `...` > **Download**. افتح الملف وتأكد إنه **ما فيه أي مفتاح** (لازم تشوف بس اسم الـ credential).

## شو تسلّم

| الشي | تفاصيل |
|---|---|
| ملف الـ workflow | `.json` (بدون مفاتيح) |
| صورة | screenshot للـ canvas بعد تشغيل ناجح (الـ nodes خضرا) |
| جملتين | شو المهمة، وقديش بتوفّر عليك بالأسبوع تقريباً |

## أفكار إذا ما لقيت مهمة

| الفكرة | Trigger | الوسط | Output |
|---|---|---|---|
| ملخص أخبار الصبح | Schedule كل يوم 8:00 | HTTP Request لـ RSS + AI يلخص | Telegram |
| طلبات إجازة | Form Trigger | IF: هل التاريخ والسبب موجودين؟ | Google Sheets |
| مترجم سريع | Webhook | AI يترجم للإنجليزي | Respond to Webhook |
| تذكير فواتير | Schedule كل شهر | Google Sheets (قراءة) + IF: مستحقة هالأسبوع؟ | Telegram |
| فرز إيميلات | Gmail Trigger | AI يصنّف (مثل الديمو) | Gmail label أو Sheet |
| طقس للفريق | Schedule | HTTP Request لـ Open-Meteo (بدون مفتاح) | Telegram |

## معايير التقييم

| المعيار | العلامة |
|---|---|
| الـ workflow بيشتغل من أوله لآخره | 40% |
| مهمة حقيقية من شغلك ومفيدة | 20% |
| فيه حماية من الأخطاء أو المدخلات الغلط | 20% |
| الملف نظيف (أسماء nodes واضحة، ما في مفاتيح) | 20% |

## نصائح

- **سمّي كل node** اسم بيشرح شو بيعمل ("Check dates" أحسن من "If1").
- ابدأ بالـ **Test URL** وبعدين **Publish**.
- إذا علقت: افتح الـ node اللي فيه المشكلة، واقرأ الـ INPUT والـ OUTPUT. 90% من المشاكل بتنحل هيك.
- احتفظ بالـ workflow، **رح نستخدمه بالجلسة 6** لما نخلي Claude يشغّله عن طريق MCP.
