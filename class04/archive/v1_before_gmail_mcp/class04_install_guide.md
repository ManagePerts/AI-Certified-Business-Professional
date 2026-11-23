# الجلسة 4: دليل تثبيت n8n على Windows

**للمدرّب وللطلاب** · نسخة n8n المختبرة: **2.47.7** (16 تشرين الثاني 2026) · الوقت المتوقع: 10 لـ 15 دقيقة

فيه طريقتين. **الطريقة A (Docker)** هي الأفضل لأنها نظيفة وما بتلخبط الجهاز. إذا Docker ما اشتغل عند حدا، يروح على **الطريقة B (npx)** فوراً وما يضيّع وقت.

| | A: Docker | B: npx (Node.js) |
|---|---|---|
| بتحتاج | Docker Desktop + WSL 2 | Node.js **24 أو أحدث** |
| الرام | 8GB كويس | 4GB بيمشي |
| وين بتنحفظ البيانات | volume اسمه `n8n_data` | `C:\Users\<اسمك>\.n8n` |
| أسرع تشغيل | بعد أول تحميل (~600MB) | بعد أول تحميل (~5 دقائق) |

---

## الطريقة A: Docker (مستحسنة)

### 1. ثبّت Docker Desktop

1. نزّل **Docker Desktop for Windows** من https://www.docker.com/products/docker-desktop/
2. أثناء التثبيت خلّي خيار **Use WSL 2** مفعّل.
3. اعمل Restart للجهاز إذا طلب.
4. افتح Docker Desktop واستنى لحد ما يكتب تحت **Engine running** (الأيقونة خضرا).

**إذا طلع خطأ WSL:** افتح PowerShell كـ **Administrator** واكتب:

```powershell
wsl --install
```

بعدين Restart. إذا قال إنه الـ virtualization مطفي، لازم تفعّله من الـ BIOS (اسمه Intel VT-x أو AMD-V أو SVM). هاد بياخذ وقت، فالطالب يروح على الطريقة B بالحصة.

### 2. شغّل n8n

افتح **PowerShell** (عادي، مش admin) واكتب سطر سطر:

```powershell
docker volume create n8n_data
docker run -it --rm --name n8n -p 5678:5678 -e GENERIC_TIMEZONE="Asia/Amman" -e TZ="Asia/Amman" -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

- أول مرة بينزّل الـ image، استنى.
- لما تشوف سطر فيه `Editor is now accessible via: http://localhost:5678` معناها جاهز.
- **خلّي نافذة PowerShell مفتوحة.** إذا سكّرتها n8n بيوقف. البيانات ما بتروح لأنها بالـ volume.
- `GENERIC_TIMEZONE` مهم عشان الـ Schedule Trigger يشتغل على توقيت عمّان مش UTC.

لتوقيفه: `Ctrl + C` بنفس النافذة. لتشغيله مرة ثانية: نفس أمر `docker run`.

---

## الطريقة B: npx (بدون Docker)

> **تنبيه:** n8n 2.47 بيطبع رسالة عند التشغيل بدون Docker: *Running n8n outside a container is deprecated. Future versions will require running n8n via the official Docker image.* يعني npx لسا شغّال اليوم وكويس للحصة، بس على المدى البعيد Docker هو الطريق الرسمي. الرسالة طبيعية وما بتوقف شي.

### 1. ثبّت Node.js

1. نزّل نسخة **LTS** من https://nodejs.org (لازم تكون **24 أو أحدث**، n8n 2.x ما بيشتغل على 18 أو 20 أو 22).
2. ثبّت بالإعدادات الافتراضية.
3. افتح PowerShell **جديد** وتأكد:

```powershell
node -v
```

لازم يطلع `v24.x.x` أو أعلى. إذا طلع رقم أقل، في نسخة قديمة مثبتة، احذفها من Add or remove programs وثبّت الجديدة.

### 2. شغّل n8n

```powershell
$env:GENERIC_TIMEZONE="Asia/Amman"
npx n8n
```

- أول مرة بيسأل `Ok to proceed? (y)` اكتب `y`.
- التحميل بياخذ من 3 لـ 7 دقائق حسب النت.
- بس يكتب `Editor is now accessible via: http://localhost:5678` افتح الرابط.

**بديل** إذا بدك تثبيت دائم: `npm install -g n8n` وبعدين كل مرة `n8n start`.

---

## بعد ما يفتح: أول مرة على http://localhost:5678

1. بيطلب **Set up owner account**: إيميل واسم وباسوورد. هاد حساب محلي على جهازك بس، ما بيروح لأي مكان. اكتب أي إيميل بتتذكره.
2. ممكن يعرض عليك **free license key** للميزات الإضافية (مثل الـ folders والـ execution history الأطول). اختياري، مش لازم للحصة.
3. اضغط **Skip** على أسئلة الاستبيان إذا بدك.
4. لازم تشوف صفحة **Overview** وزر **Create workflow**.

## استيراد workflows الديمو

1. **Create workflow** (أو افتح workflow فاضي).
2. من القائمة `...` فوق على اليمين اختار **Import from File**.
3. اختار ملف من مجلد `demo`:
   - `04a_message_triage_sheets_telegram.json` (الكامل، بدو Google و Telegram)
   - `04b_message_triage_no_accounts.json` (بدو مفتاح OpenRouter بس)
   - `04c_message_triage_offline_rules.json` (بدون أي حساب ولا نت، للطوارئ)
4. **Save**.

طريقة أسرع: افتح ملف الـ JSON بـ Notepad، Ctrl+A، Ctrl+C، وبعدين بالـ canvas الفاضي Ctrl+V.

---

## Test URL مقابل Production URL (أهم نقطة بالحصة)

كل Webhook node إله رابطين:

| | Test URL | Production URL |
|---|---|---|
| شكله | `http://localhost:5678/webhook-test/triage` | `http://localhost:5678/webhook/triage` |
| متى بيشتغل | بس بعد ما تكبس **Execute workflow** (أو **Listen for test event**)، ولطلب **واحد** بس | بس لما الـ workflow يكون **Published / Active** |
| بتشوف البيانات على الـ canvas؟ | نعم، مباشرة | لا، بتشوفها بـ **Executions** |
| استخدامه | وأنت بتبني وبتجرب | الاستخدام الحقيقي |

**أشهر خطأ:** `404 The requested webhook "triage" is not registered.`. معناه إما نسيت تكبس Execute قبل ما تبعث على الـ test URL، أو بعثت على الـ production URL والـ workflow مش منشور.

### رابط localhost بيشتغل بس من جهازك

`localhost` يعني "هاد الجهاز". إذا بدك موقع خارجي أو تلفون يبعث للـ webhook، لازم رابط عام:

- **للحصة:** مش محتاجينه، كل شي من نفس اللابتوب.
- **بعدين:** n8n Cloud (رابط عام جاهز)، أو tunnel مثل **Cloudflare Tunnel** أو **ngrok**، وبعدين بتحط `WEBHOOK_URL=https://your-tunnel-url/` كـ environment variable عشان n8n يعرض الرابط الصح.
- **ملاحظة Telegram Trigger:** نود الـ Telegram Trigger (استقبال رسائل من البوت) بيحتاج رابط **HTTPS عام**، فما بيشتغل على localhost لحاله. عشان هيك بالديمو بنستخدم Telegram للإرسال بس.

---

## مشاكل التثبيت الشائعة

| المشكلة | الحل |
|---|---|
| `docker: command not found` أو `error during connect` | Docker Desktop مش شغّال. افتحه واستنى Engine running. |
| `WSL 2 installation is incomplete` | PowerShell admin: `wsl --install` ثم Restart. |
| `port is already allocated` أو `EADDRINUSE 5678` | في n8n ثاني شغّال. سكّره، أو استخدم `-p 5679:5678` وافتح `localhost:5679`. لـ npx: `$env:N8N_PORT=5679`. |
| `npm ERR! engine` أو `Unsupported engine` | Node قديم. ثبّت 24 LTS. |
| `npx` بيعلق على التحميل | النت بطيء أو proxy الشركة. جرّب Docker، أو نت الموبايل. |
| `running scripts is disabled on this system` | `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` بنفس النافذة. |
| الصفحة فاضية أو بيضاء | جرّب Chrome أو Edge، وامسح الكاش، وتأكد إنك كاتب `http` مش `https`. |
| نسيت الباسوورد | Docker: `docker exec -it n8n n8n user-management:reset` ثم أعد التشغيل. npx: `npx n8n user-management:reset`. |
| الـ credentials ما بتشتغل بعد ما نقلت n8n لجهاز ثاني | لازم نفس `N8N_ENCRYPTION_KEY` القديم (موجود بملف `config` جوا مجلد `.n8n`). |

## التحديث لاحقاً

- Docker: `docker pull docker.n8n.io/n8nio/n8n` ثم شغّل من جديد.
- npx: `npx n8n@latest`.
- قبل أي تحديث كبير: صدّر الـ workflows المهمة (`...` > **Download**).
