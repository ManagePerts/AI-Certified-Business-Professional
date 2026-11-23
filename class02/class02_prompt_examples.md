# الجلسة 2: أمثلة الـ Prompts (سيء مقابل جيد)

**للمدرّب والطلاب** · استخدمها بالجزء الأول (0:15 لـ 1:00) وبالـ Activity 1

## الأجزاء الخمسة (R-C-T-C-O)

| الجزء | السؤال اللي بيجاوب عليه | مثال |
|---|---|---|
| **Role** | مين أنا هون؟ | You are an HR officer at a Jordanian bank |
| **Context** | شو القصة؟ | New staff join on Sunday; half of them work remotely |
| **Task** | شو بدك بالضبط؟ (فعل واحد) | Write a welcome email |
| **Constraints** | شو القواعد؟ | Under 150 words, formal Arabic, no jargon |
| **Output format** | كيف بدك شكل الجواب؟ | Subject line, then 3 short paragraphs |

مش كل prompt بدها الخمسة. سؤال سريع بيكفيه **Task + Context**. prompt بتستخدمها كل أسبوع، أو بتبعتها من خلال API، بدها الخمسة.

## مثال 1: رسالة لعميل (موجود كـ preset بصفحة الديمو)

**سيء:**
```
write a message to a customer about a late order
```

**جيد:**
```
Role: You are a senior customer service agent at "Bait Al Qahwa", an online coffee shop in Amman, Jordan.

Context: Order #4821 for customer Ahmad will arrive 3 days late because the supplier was delayed at Aqaba port. He is a repeat customer.

Task: Write a WhatsApp message apologising for the delay.

Constraints:
- Polite Jordanian Arabic dialect
- Mention the order number and the reason
- Offer 10% off his next order
- Under 60 words, no emojis

Output format: the message text only, ready to send.
```

**شو تغيّر:** صار في هوية، ومعلومات حقيقية بدل ما الموديل يألّف، ولهجة وطول، وشكل جاهز للإرسال.

## مثال 2: تلخيص إيميل

**سيء:** `summarise this`

**جيد:**
```
You are an executive assistant. Summarise the email below for my manager, who has 30 seconds to read it.
Return exactly 3 bullets: (1) the decision needed, (2) the deadline, (3) the cost.
If any of the three is not in the email, write "not mentioned".

<email>
...paste the email here...
</email>
```

**شو تغيّر:** جمهور واضح، شكل ثابت (3 نقاط)، وقاعدة لما المعلومة مش موجودة (بتقلل الـ hallucination). والـ tags `<email>` بتفصل التعليمات عن النص.

## مثال 3: بوست سوشال ميديا

**سيء:** `post about our sale`

**جيد:**
```
Role: You are the social media marketer for a home appliances shop in Zarqa.
Context: 50% off all coffee machines, this week only, ends Friday at midnight. Free delivery inside Zarqa and Amman.
Task: Write an Instagram caption.
Constraints: Arabic (Jordanian), max 40 words, exactly 2 hashtags, one clear call to action.
Output format: caption text, then the 2 hashtags on a new line.
```

## مثال 4: استخراج بيانات (مهم للـ API والأتمتة)

**سيء:** `get the info from this invoice`

**جيد:**
```
Extract these fields from the invoice below and return JSON only, no explanation:
{"vendor": string, "invoice_date": "YYYY-MM-DD", "total": number, "currency": string}
Use null for any field that is not in the invoice.

<invoice>
...paste invoice text here...
</invoice>
```

**ليش مهم:** لما برنامج (مش إنسان) رح يقرأ الجواب، الشكل لازم يكون دقيق 100%. هاد اللي رح نعمله بـ n8n بالجلسة 4.

## مثال 5: Zero-shot مقابل Few-shot

**Zero-shot (بدون أمثلة):**
```
Classify this customer message as Complaint, Question or Praise:
"I was charged twice for the same order."
```
بيشتغل غالباً، بس أحياناً بيرجع جملة كاملة بدل كلمة، أو تصنيف مش من القائمة.

**Few-shot (مع أمثلة، موجود كـ preset):**
```
Classify each message as: Complaint, Question, or Praise. Reply with the label only.

Message: "My order arrived broken." -> Complaint
Message: "Do you deliver to Irbid?" -> Question
Message: "Best coffee I have had this year!" -> Praise

Message: "I was charged twice for the same order." ->
```
الجواب المتوقع: `Complaint` (كلمة وحدة، بنفس الشكل كل مرة).

**القاعدة:** ابدأ zero-shot. إذا الشكل أو التصنيفات بتتغيّر من مرة لمرة، زيد 2 لـ 5 أمثلة.

## مثال 6: الـ System message مقابل الـ User message

بالـ API في نوعين رسائل بنبعتهم:

| | System | User |
|---|---|---|
| شو فيه | الـ Role والقواعد الثابتة | السؤال أو المهمة هاي المرة |
| بيتغيّر؟ | نادراً، نفسه لكل الطلبات | كل request |
| مثال | You are a support agent for Bait Al Qahwa. Always answer in Jordanian Arabic, max 60 words. | Customer asks: when does my order arrive? |

جرّبها بصفحة الديمو: نفس الـ user prompt مع system مختلف.

## Activity 1: صلّح 3 prompts ضعيفة (15 دقيقة، أزواج)

اختار 2 من الـ 3، واكتب كل وحدة من جديد بالأجزاء الخمسة. شغّل القديمة والجديدة وقارن.

1. `write a job ad`
2. `make a plan for the meeting`
3. `reply to this angry customer`

| | Prompt القديمة | Prompt الجديدة | شو تحسّن بالجواب؟ |
|---|---|---|---|
| 1 | | | |
| 2 | | | |

**مثال حل لرقم 1 (للمدرّب):**
```
Role: You are an HR specialist at a 40-person logistics company in Amman.
Context: We need a full-time accountant, 3+ years experience, Arabic and English, starts next month, office-based in Khalda.
Task: Write a job ad for LinkedIn.
Constraints: Under 150 words, professional but friendly, no salary figure, include how to apply (email hr@example.com).
Output format: title line, 3 short sections (About the role, You have, How to apply).
```

## خمس عادات بتصلّح أغلب الـ prompts

1. **مهمة وحدة بكل prompt.** "ابحث واكتب وترجم" ← 3 خطوات.
2. **أعطي الحقائق.** أسماء، أرقام، تواريخ. لا تخلي الموديل يخمّن.
3. **احكي شو يعمل،** مش بس شو ما يعمل.
4. **اسمحله يقول "مش عارف".** If unsure, say so instead of guessing.
5. **حسّن خطوة خطوة.** غيّر شي واحد، قارن، وخلي اللي اشتغل.
