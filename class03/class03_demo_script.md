# الجلسة 3: سكربت الحصة والديمو

**Local Models و Ollama** · 3 ساعات · استراحة 1:00 لـ 1:10 و 2:00 لـ 2:10 · الـ deck: `class03.pptx` (37 سلايد)

**الهدف:** الطالب يفهم إمتى يشغّل موديل محلياً، يشغّل واحد على جهازه، ويشوف tool calling بعينه.

**الكود:** مجلد `demo/` (اقرأ `demo/README.md` للتثبيت وحل المشاكل).

## جدول الحصة دقيقة بدقيقة

| الوقت | السلايد | شو بيصير |
|---|---|---|
| 0:00 – 0:03 | 1 – 3 | ترحيب، الأجندة، الأهداف |
| 0:03 – 0:12 | 4 – 6 | ريكاب الجلسة 2: سؤالين على السلايد + سؤال شفهي عن الـ endpoint |
| 0:12 – 0:15 | 7 | الجسر: نفس الطلب، عنوان مختلف (localhost) |
| 0:15 – 0:30 | 8 – 11 | Cloud مقابل Local، 4 أسباب، تصويت "وين بتناسب المهمة" |
| 0:30 – 0:50 | 12 – 16 | Parameters، أحجام qwen3، Quantization، جدول الـ RAM، RAM مقابل VRAM (الطلاب يفتحوا Task Manager) |
| 0:50 – 1:00 | 17 – 18 | Function calling + سؤال |
| 1:00 – 1:10 | 19 | **استراحة** (الطلاب يبلشوا تنزيل Ollama) |
| 1:10 – 1:20 | 20 – 21 | تثبيت Ollama لايف |
| 1:20 – 1:40 | 22 – 23 | أوامر CLI + نشاط "أول موديل محلي" (15 د) |
| 1:40 – 1:52 | 24 – 25 | REST API: `/api/tags` بالمتصفح، `1_chat.mjs`، نفس الطلب بـ PowerShell |
| 1:52 – 2:00 | 26 | فحص دعم tools: `ollama show` و `0_check_setup.mjs` |
| 2:00 – 2:10 | 27 | **استراحة** (توزيع مجلد demo، `node -v`) |
| 2:10 – 2:35 | 28 – 31 | **الديمو الرئيسي** (تحت بالتفصيل) |
| 2:35 – 2:50 | 32 – 33 | الطلاب يشغّلوا الديمو بأزواج + شو ممكن يخرب |
| 2:50 – 3:00 | 34 – 37 | سؤال، الواجب، الخلاصة، ختام |

## قبل ما تبلش (20 دقيقة قبل الحصة)

- [ ] Ollama شغّال: http://localhost:11434 بيقول `Ollama is running`.
- [ ] الموديل المختار منزّل (`ollama list`)، وموديل ثاني أصغر احتياط (مثلاً `qwen3:1.7b`).
- [ ] **Warm-up:** `node 1_chat.mjs` مرة وحدة عشان الموديل يتحمّل بالـ RAM (أول طلب دايماً أبطأ).
- [ ] `node 0_check_setup.mjs` بيطلع `OK ... supports tools`.
- [ ] PowerShell مفتوح بمجلد `demo`، خط كبير (Ctrl + Scroll أو Properties › Font 24).
- [ ] VS Code (أو Notepad++) فاتح `lib/tools.mjs` و `data/products.json` و `3_agent.mjs`.
- [ ] Chrome وبرامج ثقيلة مسكّرة (بدك الـ RAM للموديل).
- [ ] اللابتوب على الشاحن ووضع الطاقة **Best performance**.
- [ ] فيديو الديمو المسجّل جاهز على سطح المكتب (خطة طوارئ).
- [ ] مجلد `demo` على فلاشة أو رابط للطلاب.

إذا الموديل مش `qwen3:4b`، بكل نافذة PowerShell جديدة:
```powershell
$env:OLLAMA_MODEL = "qwen3:8b"
```

## الجزء 1 (1:10 – 2:00): تثبيت Ollama والـ API

### 1. التثبيت لايف (10 دقائق) · سلايد 21

1. افتح https://ollama.com/download/windows وورجيهم زر التنزيل (`OllamaSetup.exe`).
2. ما تثبّت من جديد على جهازك (هو مثبّت)، بس ورجيهم أيقونة اللاما جنب الساعة.
3. بالمتصفح: http://localhost:11434 ← `Ollama is running`.
   **قول:** "localhost يعني هاد الجهاز. 11434 هو رقم الباب اللي Ollama بيسمع عليه."
4. بـ PowerShell:
   ```powershell
   ollama -v
   ollama pull qwen3:4b
   ```
   (إذا منزّل، بيخلص فوراً. ورجيهم شكل شريط التنزيل.)

### 2. أوامر الـ CLI (5 دقائق شرح + 15 دقيقة نشاط) · سلايد 22 – 23

```powershell
ollama list
ollama run qwen3:4b
```
جوّا المحادثة:
```
>>> /set verbose
>>> اكتبلي رسالة واتساب قصيرة لعميل إنه طلبيته وصلت
>>> /bye
```
**وقف عند السطر `eval rate: xx tokens/s`.** هاد سرعة الموديل على جهازك.
**قول:** "هاد الموديل هلأ شغّال على اللابتوب. ما في إنترنت ولا اشتراك ولا مفتاح."

بعدين:
```powershell
ollama ps
ollama show qwen3:4b
```
بـ `ollama ps` ورجيهم عمود `PROCESSOR` (مثلاً `100% GPU` أو `100% CPU`). بـ `ollama show` ورجيهم `parameters`، `quantization` (`Q4_K_M`)، و`Capabilities` (لازم يكون فيها `tools`).

**النشاط (سلايد 23):** اكتب على اللوح جدول: الاسم | RAM | الموديل | tokens/s. كل طالب بيعبّي سطره.

**لحظة الـ Wi-Fi:** اطلب من الكل يطفوا الـ Wi-Fi ويسألوا مرة ثانية. لما يشتغل، هاي أقوى لحظة بالحصة الأولى.

### 3. الـ REST API (12 دقيقة) · سلايد 24 – 25

1. بالمتصفح: http://localhost:11434/api/tags ← JSON بالموديلات.
   **قول:** "هاد API، زي OpenRouter بالجلسة 2، بس على جهازك."
2. شغّل:
   ```powershell
   node 1_chat.mjs "Explain quantization in two sentences"
   ```
   ورجيهم السطر الأخير: الوقت، عدد الـ tokens، tokens/second.
3. افتح `1_chat.mjs` بالمحرر. أشّر على: `model`، `messages` (system + user)، والـ URL. **20 سطر بس.**
4. نفس الطلب بدون كود، بـ PowerShell (انسخه من README):
   ```powershell
   $body = @{ model = "qwen3:4b"; stream = $false; think = $false
     messages = @(@{ role = "user"; content = "Why is the sky blue? One sentence." }) } | ConvertTo-Json -Depth 5
   Invoke-RestMethod -Uri http://localhost:11434/api/chat -Method Post -Body $body -ContentType "application/json" |
     Select-Object -ExpandProperty message
   ```

### 4. هل الموديل بيدعم tools؟ (8 دقائق) · سلايد 26

```powershell
node 0_check_setup.mjs
```
النتيجة المتوقعة:
```
OK  "qwen3:4b" supports tools. You are ready for the demo.
```
افتح https://ollama.com/search?c=tools وورجيهم الفلتر والتاغ `tools` على صفحة `qwen3`.

اختياري: إذا عندك موديل بدون tools (مثلاً `gemma3:1b`):
```powershell
$env:OLLAMA_MODEL = "gemma3:1b"; node 2_tool_call.mjs
$env:OLLAMA_MODEL = "qwen3:4b"
```
بيطلع: `does not support tools`. **رجّع الموديل بعدها!**

## الجزء 2 (2:10 – 3:00): الديمو الرئيسي

### الخطوة 1: المشكلة (4 دقائق) · سلايد 29

1. افتح `data/products.json`. اقرأ معهم: "القهوة بالهيل 250 غرام، 3.75 دينار، بإربد **صفر**."
2. **قول:** "خلينا نسأل الموديل بدون ما نعطيه أي أداة."
   ```powershell
   node 1_chat.mjs "How much is the cardamom coffee 250g at our shop, and is it in stock in Irbid?"
   ```
3. الموديل إما بيألّف رقم، أو بيقول "ما بعرف". **الحالتين بيخدموا الفكرة:** الموديل ما بيعرف بياناتنا.
   **قول:** "الموديل ذكي بس ما عنده وصول لنظامنا. بدنا نعطيه أداة."

### الخطوة 2: تعريف الأداة (5 دقائق) · سلايد 30

افتح `lib/tools.mjs` وورجيهم `toolDefinitions`:
- `name`: اسم الـ function.
- `description`: **أهم سطر**. منه الموديل بيقرر إمتى يستخدمها.
- `parameters`: المدخلات (JSON Schema). `required` و `enum` للفروع.

بعدين ورجيهم تحت `toolFunctions`: هاد الكود الحقيقي اللي بيقرأ من الملف. **الموديل ما بيشوف هاد الكود أبداً.**

### الخطوة 3: الـ tool call الخام (6 دقائق) · سلايد 30 ⭐ أهم لحظة

```powershell
node 2_tool_call.mjs "How much does the cardamom coffee 250g cost?"
```
النتيجة المتوقعة (تقريباً):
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
**اقرأ معهم سطر سطر:**
- `content` فاضي: الموديل ما جاوب.
- `tool_calls`: "لو سمحت شغّلي `get_product_price` بهاد المدخل."
- الموديل طلّع اسم المنتج من الجملة لحاله.

**قول:** "لهلأ ما صار إشي. الكرة بملعبنا: إحنا بنقرر نشغّلها أو لا."

### الخطوة 4: اللوب الكامل (8 دقائق) · سلايد 31

```powershell
node 3_agent.mjs "How much is the cardamom coffee 250g, and do we have it in stock in Irbid?"
```
النتيجة المتوقعة:
```
[round 1] model asks: get_product_price({"product":"cardamom coffee 250g"})
[round 1] our code returns: {"product":"Cardamom coffee 250g","price_jod":3.75}
[round 1] model asks: check_stock({"product":"cardamom coffee 250g","branch":"Irbid"})
[round 1] our code returns: {"product":"Cardamom coffee 250g","branch":"Irbid","units_in_stock":0}

AI:    Cardamom coffee 250g costs 3.75 JOD, but it is currently out of stock in Irbid.
```
- ممكن يطلب الأداتين بنفس الجولة، أو وحدة وحدة (round 1 ثم round 2). الاثنين صح.
- الصياغة بتتغيّر، بس **3.75 وصفر لازم يكونوا صح**.

افتح `3_agent.mjs` وأشّر على:
1. `messages.push(msg)`: بنحتفظ برد الموديل.
2. `runTool(name, args)`: إحنا بنشغّل.
3. `{ role: "tool", tool_name: name, content: ... }`: بنرجّع النتيجة.
4. `MAX_ROUNDS = 5`: حماية من اللوب اللانهائي.

### الخطوة 5: الإثبات (2 دقيقة)

1. غيّر سعر القهوة بالهيل بـ `products.json` لـ `4.10` واحفظ.
2. شغّل نفس الأمر. الجواب صار 4.10.
   **قول:** "الرقم جاي من بياناتنا، مش من ذاكرة الموديل."
3. رجّع السعر لـ `3.75`.

### الخطوة 6: حالات حدّية (اختياري، إذا في وقت)

```powershell
node 3_agent.mjs "Do you sell green tea?"
node 3_agent.mjs "What is the capital of Jordan?"
```
- الشاي الأخضر: الأداة بترجع `error`، والموديل لازم يقول مش موجود.
- عاصمة الأردن: ما في tool call. الموديل **بيقرر** إمتى يحتاج أداة.

نسخة Python للمهتمين: `python python\agent.py "Is Turkish coffee in stock in Aqaba?"`

### الطلاب يجرّبوا (15 دقيقة) · سلايد 32

- بأزواج. كل زوج يحط سؤاله، يغيّر سعر، ويشوف النتيجة.
- البونص: يضيف فرع `Zarqa` بالـ `enum` بـ `lib/tools.mjs` وبالـ `stock` بـ `products.json`.
- إذا جهاز الطالب ضعيف: يتابع مع زميله، أو يستخدم `qwen3:1.7b` ويلاحظ الفرق بالدقة (نقطة نقاش).

## إذا صار إشي غلط بالديمو

| المشكلة | شو تعمل بالقاعة |
|---|---|
| `Cannot reach Ollama` | افتح Ollama من Start، استنى 5 ثواني، أعد |
| بطيء كثير | بدّل لموديل أصغر: `$env:OLLAMA_MODEL = "qwen3:1.7b"`. **حوّلها لدرس:** "هاد بالضبط ليش بنحكي عن RAM" |
| الموديل جاوب بدون tool | أعد الصياغة بالإنجليزي بوضوح، أو جرّب مرة ثانية. **استغلها:** هاي سلايد 33 |
| رقم غلط بالجواب النهائي | ورجيهم الـ `our code returns` (الرقم الصح هناك). نقطة عن الثقة والتحقق |
| كل شي خرب | شغّل الفيديو المسجّل. أو `node mock\mock_ollama.mjs` بعد ما تسكّر Ollama، **وقول بصراحة إنه محاكاة** لشرح الـ JSON |

## أسئلة متوقعة من الطلاب

- **"هل الموديل المحلي بيتعلّم من بياناتي؟"** لا. الموديل ثابت، ما بيتدرّب وقت ما تستخدمه. البيانات ما بتطلع من جهازك.
- **"ليش ما نستخدم المحلي دايماً؟"** لأنه أضعف من Claude وGPT بالمهام الصعبة، وبطيء على اللابتوبات العادية.
- **"بقدر أشغّله على الموبايل؟"** في تطبيقات، بس مش موضوعنا. اللابتوب أو سيرفر صغير أنسب للشغل.
- **"شو الفرق بين tool calling و MCP؟"** MCP طريقة موحّدة لتعريف الأدوات ومشاركتها بين التطبيقات. حكينا عنه بالجلسة 1، وبالجلسة 4 رح نوصل فيه Claude بـ n8n ويبني workflow لحاله.
- **"قانوني أستخدم هاي الموديلات بالشغل؟"** أغلبها بترخيص مفتوح (Apache 2.0 لـ Qwen3، ورخصة Meta لـ Llama). كل موديل إله رخصة على صفحته، **اقرأها قبل الاستخدام التجاري**.
