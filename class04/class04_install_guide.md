# الجلسة 4: دليل تثبيت n8n على Windows، وربط Gmail و Claude

**للمدرّب وللطلاب** · نسخة n8n المختبرة: **2.47.7** (آخر فحص 23 تشرين الثاني 2026) · الوقت المتوقع: 10 لـ 15 دقيقة للتثبيت، 15 دقيقة لـ Gmail، 10 دقايق لـ Claude

**المحتوى:** التثبيت (A أو B) · Docker بكلمات بسيطة · استيراد الـ workflows · ربط Gmail · ربط Claude بـ n8n عن طريق MCP · مشاكل شائعة

فيه طريقتين. **الطريقة A (Docker)** هي الأفضل لأنها نظيفة وما بتلخبط الجهاز. إذا Docker ما اشتغل عند حدا، يروح على **الطريقة B (npx)** فوراً وما يضيّع وقت.

| | A: Docker | B: npx (Node.js) |
|---|---|---|
| بتحتاج | Docker Desktop + WSL 2 | Node.js **24 أو أحدث** |
| الرام | 8GB كويس | 4GB بيمشي |
| وين بتنحفظ البيانات | volume اسمه `n8n_data` | `C:\Users\<اسمك>\.n8n` |
| أسرع تشغيل | بعد أول تحميل (~600MB) | بعد أول تحميل (~5 دقائق) |

---

## Docker بكلمات بسيطة (قبل ما تثبّت)

| الكلمة | يعني | وين بأمرنا |
|---|---|---|
| **Image** | البرنامج مغلّف وجاهز للتشغيل، زي ملف تثبيت ما بيتغيّر | `docker.n8n.io/n8nio/n8n` |
| **Container** | نسخة شغّالة من الـ image، بصندوق لحالها بعيد عن باقي الجهاز | `--name n8n` |
| **Volume** | مجلد Docker بيحتفظ فيه بين التشغيلات، عشان الـ workflows ما تضيع | `-v n8n_data:/home/node/.n8n` |
| **Port** | الباب من المتصفح للصندوق: بورت الجهاز : بورت الكونتينر | `-p 5678:5678` |
| `--rm` | امسح الكونتينر لما يوقف. الـ volume بيضل | `--rm` |

**تشبيه:** الـ image وصفة الطبخة، الـ container الطبخة اللي عملتها منها، والـ volume الثلاجة اللي بيضل فيها الأكل بعد ما تغسل الصحن.

**أوامر مفيدة:** `docker ps` (شو شغّال؟) · `docker logs n8n` (شو صار؟ أول مكان بتدوّر فيه لما يخرب) · `docker stop n8n` · `docker volume ls` (لازم تشوف `n8n_data`) · `docker pull docker.n8n.io/n8nio/n8n` (تحديث).

**انتبه:** جوا الكونتينر، كلمة `localhost` يعني الكونتينر نفسه. إذا بدك توصل لشي شغّال على جهازك (Ollama أو سيرفر الجلسة 2)، استخدم `host.docker.internal` بدل `localhost`. **ولا تمسح الـ volume** `n8n_data` إلا إذا بدك تخسر كل الـ workflows والـ credentials.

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
   - `04d_gmail_email_triage.json` (**ديمو الحصة**: Gmail Trigger، بدو Gmail و Google Sheets)
   - `04b_message_triage_no_accounts.json` (بدو مفتاح OpenRouter بس، خطة B للطلاب)
   - `04a_message_triage_sheets_telegram.json` (الديمو القديم: Webhook و Sheets و Telegram، اختياري)
   - `04c_message_triage_offline_rules.json` (بدون أي حساب ولا نت، للطوارئ)
4. **Save**.

طريقة أسرع: افتح ملف الـ JSON بـ Notepad، Ctrl+A، Ctrl+C، وبعدين بالـ canvas الفاضي Ctrl+V.

---

## ربط Gmail بـ n8n تبعك (Google OAuth) · 15 دقيقة أول مرة

n8n على جهازك (self-hosted) بيحتاج **OAuth client** خاص فيك من Google. بتعمله مرة وحدة، وبتستخدمه لـ Gmail و Google Sheets مع بعض. **استخدم حساب Gmail تجريبي**، مش إيميلك الحقيقي، خصوصاً قدام القاعة.

1. ادخل https://console.cloud.google.com واعمل **New project** اسمه `n8n-class`.
2. **APIs & Services > Library**: فعّل **Gmail API** و **Google Sheets API** و **Google Drive API**.
3. **OAuth consent screen** (اسمها الآن **Google Auth Platform**): نوع **External**، اسم التطبيق `n8n class`، إيميلك. بقسم **Audience / Test users** ضيف إيميل Gmail اللي رح تستخدمه.
4. **Clients > Create client**: نوع **Web application**. بـ **Authorized redirect URIs** حط:
   `http://localhost:5678/rest/oauth2-credential/callback`
   (الأحسن تنسخه من شاشة الـ credential بـ n8n عشان يكون مطابق حرف بحرف).
5. انسخ **Client ID** و **Client Secret**.
6. بـ n8n: **Create credential > Gmail OAuth2 API**، اسمه بالضبط `Gmail account`. الصق الاثنين واضغط **Sign in with Google**. إذا طلع "Google hasn't verified this app": **Advanced > Go to n8n class (unsafe)**. طبيعي، لأنه التطبيق تبعك إنت.
7. نفس الشي لـ **Google Sheets OAuth2 API** باسم `Google Sheets account` (نفس الـ Client ID و Secret).

**ليش Gmail Trigger بيشتغل على localhost؟** لأنه n8n هو اللي بيسأل Gmail كل دقيقة (polling). Gmail ما بيتصل بـ n8n، فما في داعي لرابط عام، عكس الـ Webhook.

**ملاحظات:**
- وضع **Testing** بـ Google بيخلي الدخول ينتهي بعد 7 أيام. إذا طلع خطأ بعد أسبوع، افتح الـ credential واعمل **Sign in** من جديد.
- `redirect_uri_mismatch` = الرابط بـ Google مش مطابق للرابط بـ n8n (انتبه لـ `http` مقابل `https` والبورت).
- `access_denied` أو "access blocked" = الإيميل مش مضاف كـ **Test user**.

---

## ربط Claude بـ n8n عن طريق MCP · 10 دقايق

n8n فيه **MCP server** جاهز (من نسخة 2.13، وإحنا على 2.47). لما توصل Claude فيه، Claude بيقدر يدوّر على الـ nodes، يشوف أسماء الـ credentials (مش الأسرار)، ويبني workflow جديد، ويعدّله، ويجربه.

### 1. فعّل الـ MCP بـ n8n

1. **Settings > Instance-level MCP** ← **Enable MCP access** (لازم تكون owner أو admin).
2. اضغط **Connect a client** واختار طريقة **Access token** (أو API key).
3. انسخ **Server URL** (على جهازك: `http://localhost:5678/mcp-server/http`) والـ **token**.

**الـ token زي الباسوورد:** لا تعرضه على البروجكتر ولا تبعته بالجروب. إذا عملت token جديد، القديم بيوقف.

### 2. ضيفه لـ Claude Desktop

بدك **Node.js** (ثبّتناه بالجلسة 2)، لأنه في helper صغير اسمه `supergateway` بيوصل Claude بالرابط المحلي.

1. Claude Desktop ← **Settings > Developer > Edit Config**. بيفتح ملف `claude_desktop_config.json` (على Windows: `%APPDATA%\Claude\claude_desktop_config.json`).
2. حط هاد (أو ضيف `"n8n"` جوا `mcpServers` إذا الملف فيه أشياء ثانية):

```json
{
  "mcpServers": {
    "n8n": {
      "command": "npx",
      "args": [
        "-y",
        "supergateway",
        "--streamableHttp",
        "http://localhost:5678/mcp-server/http",
        "--header",
        "Authorization:Bearer PASTE_YOUR_N8N_MCP_TOKEN"
      ]
    }
  }
}
```

3. احفظ، وسكّر Claude Desktop **كلياً** (من الـ system tray كمان)، وافتحه من جديد.
4. بقائمة الـ tools (أيقونة الأدوات تحت مربع الكتابة) لازم تشوف **n8n** وأدواته.

**ليش مش زر "Add custom connector"؟** الـ connectors المخصصة بـ Claude بتتصل من السحابة، فما بتوصل لـ `localhost` على جهازك. ملف الـ config بيشغّل الجسر على جهازك إنت. إذا n8n تبعك على سيرفر برابط عام، بتقدر تستخدم الزر مع تسجيل دخول (OAuth) بدل الـ token.

### 3. خلي Claude يشوف workflows موجودة (اختياري)

الـ workflows اللي Claude بيعملها بتكون متاحة إله تلقائياً. أي workflow قديم بدك Claude يقرأه أو يعدّله: افتحه ← `...` ← **Settings** ← فعّل **Available in MCP**.

### بديل: Claude Code (للي بيحب الـ terminal)

```powershell
claude mcp add --transport http n8n http://localhost:5678/mcp-server/http --header "Authorization: Bearer PASTE_YOUR_N8N_MCP_TOKEN"
```

### مشاكل شائعة بـ MCP

| المشكلة | الحل |
|---|---|
| n8n ما بيطلع بقائمة الأدوات | سكّر Claude Desktop كلياً وافتحه. افتح **Settings > Developer** وشوف إذا في خطأ جنب `n8n` |
| `spawn npx ENOENT` على Windows | Node مش مثبت، أو Claude ما بيلاقيه. ثبّت Node LTS، أو غيّر `"command": "npx"` لـ `"command": "cmd"` وحط `"/c", "npx",` بأول الـ `args` |
| `401` أو "You do not have sufficient permissions" | الـ MCP مطفي بـ n8n، أو الـ token غلط أو انعمل واحد جديد بعده |
| Claude ما بيشوف workflow قديم | فعّل **Available in MCP** بإعدادات الـ workflow |
| n8n بـ Docker و Claude ما بيوصل | تأكد إنه الكونتينر شغّال بـ `-p 5678:5678` وافتح `http://localhost:5678` بالمتصفح أول |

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
