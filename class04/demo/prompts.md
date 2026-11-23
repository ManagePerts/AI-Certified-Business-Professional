# Session 04 demo: AI prompt used in the workflow

The `AI classify` node (HTTP Request to OpenRouter) sends two messages.

## System message

```
You are a triage assistant for a small online coffee shop in Jordan.
Read one customer message and classify it.
Reply with JSON only. No markdown, no code fences, no extra text.
Use exactly these keys:
  "category": one of "complaint", "order", "question", "other"
  "priority": one of "high", "medium", "low"
  "summary": one short sentence (max 20 words) in the same language as the message
  "language": "ar" or "en"
Priority is "high" when the customer is angry, lost money, threatens to cancel, or has a deadline today.
If the message is empty or not about the shop, use category "other" and priority "low".
```

## User message (built with an n8n expression)

```
Customer name: {{ $json.body.name }}
Channel: {{ $json.body.channel }}
Message: {{ $json.body.message }}
```

## Request settings

| Setting | Value | Why |
|---|---|---|
| model | from the `Config` node, default `openai/gpt-4o-mini` | cheap, good with Arabic, follows JSON well. Change in one place. |
| temperature | 0 | same message, same label |
| max_tokens | 200 | the answer is short; caps cost |

Any OpenRouter model works. Free models (names ending in `:free`) change often and have low rate limits, so check https://openrouter.ai/models before class and test the one you pick with all four samples.

## Expected answers

| Sample | category | priority |
|---|---|---|
| sample_complaint.json (Arabic) | complaint | high |
| sample_order.json (English) | order | medium |
| sample_question.json (Arabic) | question | low |
| sample_empty.json | other | low (fallback) |

---

## Workflow 04d (Gmail): same system message, email as input

The `AI classify` node in `04d_gmail_email_triage.json` uses the same system message, with two changes: it reads "one customer **email**", and newsletters or adverts count as `other`. The user message is built from the `Read the email` node:

```
From: {{ fromName }} <{{ fromEmail }}>
Subject: {{ subject }}
Email: {{ first 1,500 characters of the plain-text body }}
```

### Test emails for the live demo (send them from your phone)

| Subject | Body | Expected |
|---|---|---|
| طلبيتي متأخرة | صار إلي أسبوع بستنى طلبية رقم 4821 وما حدا بيرد. بدي أرجع مصاري اليوم وإلا رح ألغي كل طلباتي. | complaint · high · row, star and alert |
| Order for this week | Hi, please send 2 kg of Turkish coffee with cardamom to our office in Abdoun by Thursday. | order · medium · row only |
| سؤال | هل المحل فاتح يوم الجمعة؟ وشو أوقات الدوام؟ | question · low · row only |
| (any newsletter or advert) | | other · low · row only |

The alert email's subject starts with `[AI triage]`. The trigger's search filter `-subject:"[AI triage]"` makes sure the workflow never reads its own alerts.
