# الجلسة 3: ديمو Ollama و Tool Calling

موديل شغّال محلياً على اللابتوب، بنسأله عن سعر منتج ومخزونه بمحل قهوة، والموديل بدل ما يألّف رقم بيطلب منّا نشغّل function (tool call)، إحنا بنشغّلها على جهازنا وبنرجّعله النتيجة، وهو بيكتب الجواب النهائي.

- **بدون أي npm install** وبدون مفتاح API وبدون إنترنت (بعد ما ينزل الموديل).
- Node 18 أو أحدث. وفي نسخة Python (3.9+) بمكتبات Python الأساسية بس.

## شو في بالمجلد

| الملف | شو بيعمل | إمتى بتشغّله بالحصة |
|---|---|---|
| `0_check_setup.mjs` | بيتأكد إن Ollama شغّال، بيعرض الموديلات، وبيفحص إذا الموديل بيدعم `tools` | قبل الحصة وبأول الديمو |
| `1_chat.mjs` | محادثة عادية عبر REST API (بدون tools)، وبيطبع السرعة tokens/second | الديمو، الخطوة 1 |
| `2_tool_call.mjs` | بيبعت سؤال + تعريف الأدوات، وبيطبع الـ tool call الخام اللي رجّعه الموديل. **ما بيشغّل إشي** | الديمو، الخطوة 2 (أهم لحظة) |
| `3_agent.mjs` | اللوب الكامل: tool call ← نشغّل الـ function ← نرجّع النتيجة ← جواب نهائي | الديمو، الخطوة 3 |
| `python/agent.py` | نفس `3_agent.mjs` بالـ Python | للطلاب اللي بيفضّلوا Python |
| `lib/tools.mjs` | تعريف الأداتين (`get_product_price` و `check_stock`) والكود الحقيقي تبعهم | بتفتحه على الشاشة وبتشرحه |
| `lib/ollama.mjs` | الاتصال بـ Ollama ورسائل أخطاء مفهومة | ما في داعي تشرحه |
| `data/products.json` | "قاعدة البيانات": 5 منتجات، أسعار بالدينار، ومخزون بعمّان وإربد والعقبة | بتفتحه عشان يشوفوا إن الأرقام حقيقية |
| `mock/mock_ollama.mjs` | **سيرفر وهمي** بيقلّد Ollama للتدريب أو إذا كل شي خرب. مش موديل حقيقي | خطة طوارئ بس |

## الموديل: اختار حسب الـ RAM

الأحجام من صفحات مكتبة Ollama (تم التحقق 16 تشرين الثاني 2026، وكلها عليها تاغ **tools**). **ارجع تأكد قبل الحصة بيومين**، لأن المكتبة بتتغيّر.

| RAM الجهاز | الموديل المقترح | حجم التنزيل | بديل |
|---|---|---|---|
| 4 إلى 6 GB (أو جهاز قديم) | `qwen3:1.7b` | 1.4 GB | `llama3.2:1b` (1.3 GB) |
| 8 GB | **`qwen3:4b`** (الافتراضي بالكود) | 2.5 GB | `llama3.2:3b` (2.0 GB) أو `granite4:3b` (2.1 GB) |
| 16 GB | `qwen3:8b` | 5.2 GB | `llama3.1:8b` (4.9 GB) أو `qwen2.5:7b` (4.7 GB) |
| 32 GB أو كرت شاشة 12GB+ VRAM | `qwen3:14b` | 9.3 GB | `ministral-3:14b` (9.1 GB) |

قاعدة سريعة: الموديل لازم يكون أصغر من **نص الـ RAM** تقريباً، لأن Windows والمتصفح بدهم الباقي. كرت الشاشة (VRAM) بيسرّع كثير بس مش شرط.

**تنبيهات لازم تتأكد منها:**
- `qwen3` موديل "thinking". الكود بيبعت `think: false` عشان يكون أسرع. إذا حبيت تورجيهم التفكير، شغّل بـ `OLLAMA_THINK=keep`.
- الموديلات الصغيرة جداً (1B إلى 2B) أحياناً بتجاوب بدون ما تطلب tool، أو بتغلط باسم المنتج. هاد **درس مفيد** بالحصة، بس للديمو الرئيسي استخدم 4B أو أكبر.
- `ministral-3` كان بيحتاج Ollama 0.13.1 أو أحدث. نزّل آخر نسخة Ollama.
- تأكد من دعم tools على جهازك بـ `node 0_check_setup.mjs` (بيقرأ `capabilities` من `/api/show`)، أو من صفحة الموديل على ollama.com (تاغ `tools`).

## التجهيز على Windows (خطوة بخطوة)

1. **Ollama:** نزّل `OllamaSetup.exe` من https://ollama.com/download/windows وثبّته (ما بيحتاج Administrator). المتطلب: Windows 10 22H2 أو أحدث. إذا عندك كرت NVIDIA: درايفر 551.61 أو أحدث.
2. بعد التثبيت بيشتغل Ollama بالخلفية (أيقونة اللاما جنب الساعة). تأكد: افتح المتصفح على http://localhost:11434 لازم تشوف `Ollama is running`.
3. **Node.js:** نزّل نسخة LTS من https://nodejs.org وثبّتها. تأكد بـ PowerShell:
   ```powershell
   node -v      # لازم v18 أو أعلى
   ollama -v
   ```
4. **نزّل الموديل** (مرة وحدة، بدها إنترنت):
   ```powershell
   ollama pull qwen3:4b
   ollama list
   ```
5. **جرّب بالـ terminal:**
   ```powershell
   ollama run qwen3:4b "Say hello in Jordanian Arabic"
   ```
   (للخروج من المحادثة التفاعلية: `/bye`)
6. **انسخ مجلد `demo`** للجهاز، وافتح PowerShell جوّا المجلد (بالـ Explorer: اكتب `powershell` بشريط العنوان واضغط Enter).
7. **اختار الموديل** (إذا مش `qwen3:4b`):
   ```powershell
   $env:OLLAMA_MODEL = "llama3.2:3b"
   ```
   هاد بيضل بس بنفس نافذة PowerShell. (بالـ CMD: `set OLLAMA_MODEL=llama3.2:3b`)

## تشغيل الديمو والنتيجة المتوقعة

```powershell
node 0_check_setup.mjs
```
```
OK  Ollama is running at http://localhost:11434
    Models on this machine (1):
    - qwen3:4b                 2.5 GB

Model for the demo: qwen3:4b
    Capabilities: completion, tools, thinking
    Size: 4.0B, quantization: Q4_K_M

OK  "qwen3:4b" supports tools. You are ready for the demo.
```

```powershell
node 1_chat.mjs "Explain quantization in two sentences"
```
بيطبع الجواب وآخر سطر فيه السرعة، مثلاً `(6.2 s total, 85 tokens out, ~14.3 tokens/second, no internet used)`. الأرقام بتختلف حسب الجهاز.

```powershell
node 2_tool_call.mjs "How much does the cardamom coffee 250g cost?"
```
```json
{
  "role": "assistant",
  "content": "",
  "tool_calls": [
    { "function": { "index": 0, "name": "get_product_price",
                    "arguments": { "product": "cardamom coffee 250g" } } }
  ]
}
=> Call get_product_price({"product":"cardamom coffee 250g"})
Nothing has run yet. Our code decides whether to run it (see step 3).
```

```powershell
node 3_agent.mjs "How much is the cardamom coffee 250g, and do we have it in stock in Irbid?"
```
```
[round 1] model asks: get_product_price({"product":"cardamom coffee 250g"})
[round 1] our code returns: {"product":"Cardamom coffee 250g","price_jod":3.75}
[round 1] model asks: check_stock({"product":"cardamom coffee 250g","branch":"Irbid"})
[round 1] our code returns: {"product":"Cardamom coffee 250g","branch":"Irbid","units_in_stock":0}

AI:    Cardamom coffee 250g costs 3.75 JOD, but it is currently out of stock in Irbid.
```
ملاحظة: الموديل الحقيقي ممكن يطلب الأداتين بنفس الجولة، أو وحدة بكل جولة (round 1 و round 2). الاثنين صح. الصياغة النهائية بتختلف من تشغيل لتشغيل، بس **الأرقام لازم تطابق `products.json`** (3.75 دينار، صفر بإربد). هاي النقطة اللي بتركّز عليها.

نسخة Python:
```powershell
python python\agent.py "Is Turkish coffee in stock in Aqaba?"
```

### نفس الطلب بدون كود (PowerShell)

لتوضيح إنه مجرد HTTP request زي الجلسة 2:
```powershell
$body = @{ model = "qwen3:4b"; stream = $false; think = $false
  messages = @(@{ role = "user"; content = "Why is the sky blue? One sentence." }) } | ConvertTo-Json -Depth 5
Invoke-RestMethod -Uri http://localhost:11434/api/chat -Method Post -Body $body -ContentType "application/json" |
  Select-Object -ExpandProperty message
```
ولعرض الموديلات: `Invoke-RestMethod http://localhost:11434/api/tags`

## أسئلة جاهزة للتجربة

| السؤال | شو المفروض يصير |
|---|---|
| How much is the cardamom coffee 250g, and do we have it in stock in Irbid? | أداتين. السعر 3.75 والمخزون بإربد صفر |
| Is Turkish coffee in stock in Aqaba? | `check_stock` بس: 3 قطع |
| How much is a moka pot? | `get_product_price`: 22.5 دينار |
| Do you sell green tea? | الأداة بترجع error "No product called"، والموديل لازم يقول مش موجود (مش يألّف سعر) |
| What is the capital of Jordan? | ما في tool call، جواب مباشر. بيورجي إن الموديل **بيقرر** إمتى يستخدم الأداة |
| كم سعر القهوة بالهيل؟ | سؤال عربي. الموديلات الصغيرة ممكن تتلخبط، وهاي فرصة تحكي عن حدودها |

## حل المشاكل

| المشكلة | الحل |
|---|---|
| `Cannot reach Ollama at http://localhost:11434` | Ollama مش شغّال. افتح تطبيق Ollama من Start، أو بـ PowerShell: `ollama serve` |
| `Error: listen tcp 127.0.0.1:11434: bind: Only one usage of each socket address...` عند `ollama serve` | Ollama أصلاً شغّال بالخلفية. ما في داعي لـ `serve`. أو في برنامج ثاني ماخذ البورت: سكّر أيقونة Ollama وجرّب مرة ثانية |
| بدّك بورت ثاني | `$env:OLLAMA_HOST = "127.0.0.1:11500"` قبل `ollama serve`، وبالكود: `$env:OLLAMA_URL = "http://localhost:11500"` |
| `Model "..." is not on this machine` | `ollama pull <اسم الموديل>`، وتأكد إن الاسم بـ `OLLAMA_MODEL` مطابق لـ `ollama list` بالحرف |
| `does not support tools` | الموديل ما عليه تاغ tools. بدّله بواحد من الجدول فوق |
| بطيء كثير (أقل من 3 tokens/second) أو الجهاز علّق | الموديل كبير على الجهاز. نزّل حجم أصغر (8b ← 4b ← 1.7b)، سكّر Chrome والبرامج الثقيلة، وخلي اللابتوب على الشاحن |
| `model requires more system memory` أو out of memory | نفس الحل: موديل أصغر، أو سكّر برامج. شوف الاستهلاك بـ `ollama ps` |
| أول سؤال بطيء والباقي أسرع | طبيعي: أول مرة بيحمّل الموديل للـ RAM. شغّل `1_chat.mjs` مرة قبل ما تبلش الديمو (warm-up) |
| الموديل جاوب بدون ما يطلب tool | موديل صغير. أعد صياغة السؤال بالإنجليزي وبوضوح، أو جرّب `qwen3:8b` |
| `node` مش معروف | ما في Node أو PowerShell انفتح قبل التثبيت. سكّر PowerShell وافتحه من جديد |
| `fetch is not defined` | Node أقدم من 18. حدّث Node |
| التنزيل بطيء بالقاعة | نزّل الموديلات بالبيت قبل الحصة. الموديلات محفوظة بـ `C:\Users\<user>\.ollama\models`، وبتقدر تنقلها بفلاشة لنفس المسار. لتغيير المكان: متغير `OLLAMA_MODELS` |

## خطة بديلة إذا أجهزة الطلاب ضعيفة

1. **الديمو على جهاز المدرب بس** (الأفضل للفهم): الكل بيتابع الشاشة، وما في 15 لابتوب بيعلقوا مع بعض.
2. **موديل صغير للطلاب:** `qwen3:1.7b` أو `llama3.2:1b` بيشتغلوا على 4 إلى 8GB. للمحادثة بيكفّوا، وللـ tool calling ممكن يغلطوا، وهاد بحد ذاته نقطة نقاش (حجم الموديل مقابل الدقة).
3. **الشغل بأزواج:** طالب جهازه قوي مع طالب جهازه ضعيف.
4. **المدرب كسيرفر بالشبكة (اختياري، للمتقدمين):** على جهاز المدرب `$env:OLLAMA_HOST="0.0.0.0"` ثم `ollama serve`، والطلاب بيحطوا `$env:OLLAMA_URL="http://<IP المدرب>:11434"`. بيحتاج نفس الـ Wi-Fi والسماح بالبورت بالـ Firewall. **جرّبه قبل الحصة**، وما تعمله على شبكة عامة.
5. **إذا كل شي خرب:** فيديو مسجّل للديمو (سجّله وقت التحضير)، أو `mock/mock_ollama.mjs` (سيرفر وهمي على نفس البورت بيرجّع نفس شكل الجواب). **قول للطلاب بصراحة إنه محاكاة** لشرح شكل الـ JSON بس.

## اختبار الكود بدون Ollama (للمدرب)

```powershell
# نافذة 1
$env:MOCK_PORT = "11500"; node mock\mock_ollama.mjs
# نافذة 2
$env:OLLAMA_URL = "http://localhost:11500"; node 3_agent.mjs
```

## المراجع

- Tool calling (الصيغة الرسمية): https://docs.ollama.com/capabilities/tool-calling
- Ollama على Windows: https://docs.ollama.com/windows
- الموديلات اللي بتدعم tools: https://ollama.com/search?c=tools
