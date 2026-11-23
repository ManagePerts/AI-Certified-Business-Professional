# الجلسة 4: قائمة التجهيز قبل الحصة

**الأتمتة، n8n، Gmail و Claude عن طريق MCP** · 3 ساعات · ابدأ التجهيز **قبل الحصة بيومين** عشان Google OAuth بياخذ وقت أول مرة، وجرّب الـ MCP مع Claude قبلها بيوم.

## قبل الحصة بأسبوع: رسالة للطلاب

انسخ هاي الرسالة للجروب:

> مرحبا جميعاً 👋 بالجلسة 4 رح نثبّت **n8n** على اللابتوب، نبني أتمتة بتشتغل لما يوصل إيميل، ونخلي **Claude** يبني workflow لحاله. لو سمحتوا قبل الحصة:
> 1. ثبّتوا **Docker Desktop** (https://www.docker.com/products/docker-desktop/) وتأكدوا إنه بيفتح وبيكتب Engine running.
> 2. إذا Docker ما زبط معكم: ثبّتوا **Node.js 24 LTS** من https://nodejs.org وتأكدوا إنه `node -v` بيطلع v24 أو أعلى.
> 3. خلّوا **مفتاح OpenRouter** من الجلسة 2 جاهز (ملف نصي على جهازكم، مش بالجروب).
> 4. ثبّتوا **Claude Desktop** من https://claude.ai/download وسجّلوا دخول (Node.js من الجلسة 2 لازم يضل مثبّت).
> 5. فكروا بمهمة متكررة بشغلكم بدكم تأتموها.
> 6. اختياري: حساب **Gmail تجريبي** (مش إيميلكم الأساسي) إذا بدكم تجربوا Gmail بالبيت.
> اللابتوب لازم يكون عليه 8GB RAM ومساحة فاضية 5GB على الأقل.

## المدرّب: الحسابات والمفاتيح (قبل بيومين)

### 1. OpenRouter

- [ ] ادخل https://openrouter.ai/keys واعمل مفتاح جديد اسمه `n8n-class04`.
- [ ] حط عليه **حد صرف** (Credit limit) مثلاً 2 دولار، عشان الديمو.
- [ ] تأكد إنه في رصيد بالحساب (أو اختار موديل مجاني `:free`، بس الموديلات المجانية حدودها قليلة وبتتغيّر).
- [ ] جرّب الموديل `openai/gpt-4o-mini` (أو اللي بتختاره) على صفحة الـ Chat بالموقع برسالة عربي.

### 2. حساب Gmail تجريبي للديمو (5 دقائق)

- [ ] اعمل حساب Gmail جديد للديمو (مثلاً `coffee.demo.class@gmail.com`). **ما تعرض إيميلك الحقيقي على البروجكتر.**
- [ ] ابعتله من موبايلك 3 إيميلات تجربة (شكوى، طلب، سؤال) عشان يكون فيه شي بالـ inbox.
- [ ] جهّز على الموبايل 4 إيميلات **مسودة** جاهزة للإرسال بالحصة (نصوصها بـ `class04_demo_script`، الجزء 3).
- [ ] Telegram صار اختياري (بس للـ workflow القديم `04a`). إذا بدك تستخدمه، الخطوات بنسخة الأرشيف من هاي القائمة.

### 3. Google Sheets

- [ ] اعمل Google Sheet جديد اسمه **Email triage log**، والتاب اسمها **Emails**.
- [ ] الصف الأول بالضبط (كل كلمة بعمود):
  `Time | From | Subject | Category | Priority | Summary | Language | MessageId | Note`
- [ ] انسخ الـ **Sheet ID** من الرابط: `https://docs.google.com/spreadsheets/d/`**`هون_الـID`**`/edit`.

### 4. Google credentials بـ n8n (self-hosted, OAuth2): Gmail و Sheets · بياخذ 15 لـ 20 دقيقة أول مرة

الخطوات الكاملة مع الصور النصية بـ `class04_install_guide` (قسم ربط Gmail). باختصار:

1. [ ] ادخل https://console.cloud.google.com واعمل **New project** اسمه `n8n-class`.
2. [ ] **APIs & Services > Library**: فعّل **Gmail API** و **Google Sheets API** و **Google Drive API**.
3. [ ] **OAuth consent screen** (اسمها الآن **Google Auth Platform**): نوع **External**، اسم التطبيق `n8n class`، إيميلك. بقسم **Audience / Test users** ضيف **إيميل Gmail التجريبي**.
4. [ ] **Clients > Create client**: نوع **Web application**. بـ **Authorized redirect URIs** حط:
   `http://localhost:5678/rest/oauth2-credential/callback`
   (انسخه من شاشة الـ credential بـ n8n عشان يكون مطابق).
5. [ ] انسخ **Client ID** و **Client Secret**.
6. [ ] بـ n8n: **Create credential > Gmail OAuth2 API** (اسمه `Gmail account`)، وبعدها **Google Sheets OAuth2 API** (اسمه `Google Sheets account`). الصق الاثنين بكل وحدة، اضغط **Sign in with Google**، اختار حسابك. إذا طلع "Google hasn't verified this app" اضغط **Advanced > Go to n8n class (unsafe)**، هاد طبيعي لأنه تطبيقك إنت.
7. [ ] لازم يطلع **Connection tested successfully** أو أيقونة خضرا.

**ملاحظة:** وضع **Testing** بـ Google بيخلي التوكن ينتهي بعد 7 أيام. إذا عملت الـ credential قبل أكثر من أسبوع من الحصة، أعد **Sign in** يوم الحصة.

### 5. Credentials بـ n8n (بأسماء الديمو بالضبط)

| اسم الـ credential | النوع بـ n8n | القيم |
|---|---|---|
| `OpenRouter API key` | **Header Auth** | Name: `Authorization` · Value: `Bearer sk-or-v1-...` (كلمة Bearer ثم مسافة ثم المفتاح) |
| `Gmail account` | **Gmail OAuth2 API** | من الخطوة 4 |
| `Google Sheets account` | **Google Sheets OAuth2 API** | من الخطوة 4 |

بعد الاستيراد: افتح كل node عليه مثلث أحمر واختار الـ credential من القائمة.

### 6. Claude و n8n عن طريق MCP (قبل بيوم) · 10 دقايق

الخطوات الكاملة بـ `class04_install_guide` (قسم ربط Claude).

- [ ] Claude Desktop مثبت ومسجّل دخول. Node.js مثبت (`node -v`).
- [ ] بـ n8n: **Settings > Instance-level MCP > Enable MCP access**، وبعدين **Connect a client** وانسخ الـ token.
- [ ] Claude Desktop: **Settings > Developer > Edit Config**، حط مدخل `n8n` من الدليل والـ token، وسكّر Claude **كلياً** وافتحه.
- [ ] لازم تشوف أدوات **n8n** بقائمة الأدوات. اسأل Claude: "شو الـ workflows اللي عندي بـ n8n؟" لازم يجاوب.
- [ ] **بروفة الديمو:** الصق الـ goal prompt من `class04_demo_script` (الجزء 5)، وتأكد إنه بيبني workflow بيظهر بـ n8n. سجّل الشاشة كخطة بديلة.
- [ ] امسح (Archive) الـ workflow اللي بناه Claude بالبروفة عشان تبلش الحصة نظيف.
- [ ] تأكد إنه خطة Claude اللي معك بتسمح بـ MCP servers محلية بـ Claude Desktop، وإنه الـ token مش ظاهر بأي سلايد أو screenshot.

## المدرّب: اللابتوب (قبل بيوم)

- [ ] n8n شغّال على `http://localhost:5678` (نفس النسخة اللي بالدليل، 2.47.x أو أحدث).
- [ ] استوردت `04d` (ديمو Gmail) و `04b` و `04c` من مجلد `demo` وحفظتهم.
- [ ] بـ `04d`: عدّلت بـ node **Config** قيمة `sheetId` و `alertEmail` (إيميل يوصلك عليه التنبيه)، واخترت الـ credentials بالـ nodes: Gmail Trigger، AI classify، Log to Google Sheets، Star it in Gmail، Alert me by email.
- [ ] بعثت لإيميل الديمو الأربع إيميلات، والنتائج مطابقة لجدول `demo/prompts.md` (الشكوى بس بتعمل نجمة وتنبيه).
- [ ] تأكدت إنه إيميل التنبيه (عنوانه بيبلش بـ `[AI triage]`) **ما** بيشغّل الـ workflow مرة ثانية.
- [ ] شغّلت الأربع samples على `04b` و `04c` كمان (خطة B و C).
- [ ] **امسح سطور التجربة من الشيت** (خلي صف العناوين)، وعلّم إيميلات التجربة كمقروءة، عشان الديمو يبلش نظيف.
- [ ] **Unpublish** لـ `04d` عشان تبلش الحصة بـ Fetch Test Event وبعدين تنشره قدامهم.
- [ ] جرّبت سكربت `send_message.ps1` من PowerShell (وإذا انمنع: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`).
- [ ] حطيت المجلد `demo` على USB أو رابط مشاركة للطلاب (**بدون** أي مفاتيح).

## يوم الحصة (قبل بنص ساعة)

- [ ] Docker Desktop شغّال، و n8n شغّال، وفتحت الـ editor.
- [ ] Zoom المتصفح 125% لـ 150%.
- [ ] تابات جاهزة: n8n (workflow 04d)، Gmail الديمو، Google Sheet، Claude Desktop (أدوات n8n ظاهرة)، PowerShell بمجلد `demo`.
- [ ] الإشعارات الخاصة مطفية (Focus mode)، وما في مفاتيح ظاهرة على الشاشة.
- [ ] السلايدات مفتوحة على سلايد 1، والـ speaker notes ظاهرة عندك.
- [ ] خطة بديلة: إذا Google خرب، `04b` بدون حساب Google. إذا النت وقع، `04c` بدون نت ولا حسابات. إذا Claude ما اتصل بـ n8n، فيديو البروفة.

## للطلاب: شو لازم يكون جاهز بالحصة

| الشي | ضروري؟ | ليش |
|---|---|---|
| لابتوب 8GB RAM + 5GB فاضي | ضروري | تشغيل n8n |
| Docker Desktop **أو** Node.js 24+ | ضروري | التثبيت |
| مفتاح OpenRouter | مستحسن | خطوة الـ AI بـ `04b` |
| Claude Desktop + Node.js | مستحسن | يشوفوا Claude بيبني workflow، والبونص بالواجب |
| حساب Gmail تجريبي | اختياري | Gmail Trigger و Sheets بالواجب |
