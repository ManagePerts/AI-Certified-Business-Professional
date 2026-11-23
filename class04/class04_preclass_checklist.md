# الجلسة 4: قائمة التجهيز قبل الحصة

**الأتمتة و n8n** · 3 ساعات · ابدأ التجهيز **قبل الحصة بيومين** عشان Google OAuth بياخذ وقت أول مرة.

## قبل الحصة بأسبوع: رسالة للطلاب

انسخ هاي الرسالة للجروب:

> مرحبا جميعاً 👋 بالجلسة 4 رح نثبّت **n8n** على اللابتوب ونبني أول أتمتة. لو سمحتوا قبل الحصة:
> 1. ثبّتوا **Docker Desktop** (https://www.docker.com/products/docker-desktop/) وتأكدوا إنه بيفتح وبيكتب Engine running.
> 2. إذا Docker ما زبط معكم: ثبّتوا **Node.js 24 LTS** من https://nodejs.org وتأكدوا إنه `node -v` بيطلع v24 أو أعلى.
> 3. خلّوا **مفتاح OpenRouter** من الجلسة 2 جاهز (ملف نصي على جهازكم، مش بالجروب).
> 4. اختياري: ثبّتوا **Telegram** على الموبايل.
> 5. فكروا بمهمة متكررة بشغلكم بدكم تأتموها.
> اللابتوب لازم يكون عليه 8GB RAM ومساحة فاضية 5GB على الأقل.

## المدرّب: الحسابات والمفاتيح (قبل بيومين)

### 1. OpenRouter

- [ ] ادخل https://openrouter.ai/keys واعمل مفتاح جديد اسمه `n8n-class04`.
- [ ] حط عليه **حد صرف** (Credit limit) مثلاً 2 دولار، عشان الديمو.
- [ ] تأكد إنه في رصيد بالحساب (أو اختار موديل مجاني `:free`، بس الموديلات المجانية حدودها قليلة وبتتغيّر).
- [ ] جرّب الموديل `openai/gpt-4o-mini` (أو اللي بتختاره) على صفحة الـ Chat بالموقع برسالة عربي.

### 2. بوت Telegram (5 دقائق)

- [ ] افتح Telegram وابحث عن **@BotFather** (عليه علامة زرقا ✔).
- [ ] ابعث `/newbot`، اختار اسم (مثلاً `Coffee Triage Demo`) و username لازم يخلص بـ `bot` (مثلاً `coffee_triage_demo_bot`).
- [ ] BotFather بيعطيك **token** شكله `123456789:AA...`. احفظه بمكان آمن، هاد مثل الباسوورد.
- [ ] افتح البوت تبعك وابعثله `/start` (إذا ما بعثت، البوت ما بيقدر يبعثلك وبيطلع خطأ `chat not found`).
- [ ] اعرف الـ **chat ID** تبعك: افتح بالمتصفح
  `https://api.telegram.org/bot<TOKEN>/getUpdates`
  ودوّر على `"chat":{"id":123456789`. هاد الرقم هو الـ chat ID. (إذا طلع `"result":[]` ابعث للبوت رسالة ثانية وحدّث الصفحة.)
- [ ] بديل للـ chat ID: جروب Telegram فيه البوت، والـ ID تبعه بيبلش بـ `-100`.

### 3. Google Sheets

- [ ] اعمل Google Sheet جديد اسمه **Customer messages log**، والتاب اسمها **Messages**.
- [ ] الصف الأول بالضبط (كل كلمة بعمود):
  `Time | Name | Channel | Category | Priority | Summary | Language | Message`
- [ ] انسخ الـ **Sheet ID** من الرابط: `https://docs.google.com/spreadsheets/d/`**`هون_الـID`**`/edit`.

### 4. Google credential بـ n8n (self-hosted, OAuth2) — بياخذ 15 لـ 20 دقيقة أول مرة

1. [ ] ادخل https://console.cloud.google.com واعمل **New project** اسمه `n8n-class`.
2. [ ] **APIs & Services > Library**: فعّل **Google Sheets API** و **Google Drive API**.
3. [ ] **OAuth consent screen** (اسمها الآن **Google Auth Platform**): نوع **External**، اسم التطبيق `n8n class`، إيميلك. بقسم **Audience / Test users** ضيف إيميلك.
4. [ ] **Clients > Create client**: نوع **Web application**. بـ **Authorized redirect URIs** حط:
   `http://localhost:5678/rest/oauth2-credential/callback`
   (انسخه من شاشة الـ credential بـ n8n عشان يكون مطابق).
5. [ ] انسخ **Client ID** و **Client Secret**.
6. [ ] بـ n8n: **Create credential > Google Sheets OAuth2 API**، الصق الاثنين، اضغط **Sign in with Google**، اختار حسابك. إذا طلع "Google hasn't verified this app" اضغط **Advanced > Go to n8n class (unsafe)**، هاد طبيعي لأنه تطبيقك إنت.
7. [ ] لازم يطلع **Connection tested successfully** أو أيقونة خضرا.

**ملاحظة:** وضع **Testing** بـ Google بيخلي التوكن ينتهي بعد 7 أيام. إذا عملت الـ credential قبل أكثر من أسبوع من الحصة، أعد **Sign in** يوم الحصة.

### 5. Credentials بـ n8n (بأسماء الديمو بالضبط)

| اسم الـ credential | النوع بـ n8n | القيم |
|---|---|---|
| `OpenRouter API key` | **Header Auth** | Name: `Authorization` · Value: `Bearer sk-or-v1-...` (كلمة Bearer ثم مسافة ثم المفتاح) |
| `Telegram bot` | **Telegram API** | Access Token: الـ token من BotFather |
| `Google Sheets account` | **Google Sheets OAuth2 API** | من الخطوة 4 |

بعد الاستيراد: افتح كل node عليه مثلث أحمر واختار الـ credential من القائمة.

## المدرّب: اللابتوب (قبل بيوم)

- [ ] n8n شغّال على `http://localhost:5678` (نفس النسخة اللي بالدليل، 2.47.x أو أحدث).
- [ ] استوردت الثلاث workflows من مجلد `demo` وحفظتهم.
- [ ] بـ `04a`: عدّلت بـ node **Config** قيمة `telegramChatId` و `sheetId`، واخترت الـ credentials بالـ nodes الأربعة.
- [ ] شغّلت الأربع samples على `04a` و `04b` و `04c`، والنتائج مطابقة لجدول `demo/prompts.md`.
- [ ] صار في سطور بالشيت ورسالة Telegram وحدة (للـ complaint بس).
- [ ] **امسح سطور التجربة من الشيت** (خلي صف العناوين) وامسح المحادثة بالبوت، عشان الديمو يبلش نظيف.
- [ ] **Unpublish** للـ workflows عشان تبلش الحصة بالـ test URL.
- [ ] جرّبت سكربت `send_message.ps1` من PowerShell (وإذا انمنع: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`).
- [ ] حطيت المجلد `demo` على USB أو رابط مشاركة للطلاب (**بدون** أي مفاتيح).

## يوم الحصة (قبل بنص ساعة)

- [ ] Docker Desktop شغّال، و n8n شغّال، وفتحت الـ editor.
- [ ] Zoom المتصفح 125% لـ 150%.
- [ ] تابات جاهزة: n8n (workflow 04a)، Google Sheet، Telegram Web أو الموبايل على الشاشة، PowerShell بمجلد `demo`.
- [ ] الإشعارات الخاصة مطفية (Focus mode)، وما في مفاتيح ظاهرة على الشاشة.
- [ ] السلايدات مفتوحة على سلايد 1، والـ speaker notes ظاهرة عندك.
- [ ] خطة بديلة: إذا النت وقع، workflow `04c` بيشتغل بدون نت ولا حسابات.

## للطلاب: شو لازم يكون جاهز بالحصة

| الشي | ضروري؟ | ليش |
|---|---|---|
| لابتوب 8GB RAM + 5GB فاضي | ضروري | تشغيل n8n |
| Docker Desktop **أو** Node.js 24+ | ضروري | التثبيت |
| مفتاح OpenRouter | مستحسن | خطوة الـ AI بـ `04b` |
| Telegram + بوت | اختياري | بيقدروا يعملوه بالواجب |
| Google account | اختياري | Sheets بالواجب |
