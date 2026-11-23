// Step 2: a small web server that sits between the browser and OpenRouter.
// The browser never sees the API key: only this server knows it.
//
// Run:   node server.js        then open http://localhost:3000
// Mock:  set MOCK=1 (no key, no internet) to rehearse or as a backup in class.
// Needs Node 18 or newer. No packages to install.

const http = require("http");
const fs = require("fs");
const path = require("path");
const { loadEnv } = require("./env");
loadEnv();

const PORT = Number(process.env.PORT) || 3000;
const API_KEY = process.env.OPENROUTER_API_KEY;
const DEFAULT_MODEL = process.env.OPENROUTER_MODEL || "openrouter/free";
const BASE_URL = process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";
const MOCK = process.env.MOCK === "1";

// ---- Talk to OpenRouter -------------------------------------------------
async function askModel({ prompt, system, model, temperature, mockContent }) {
  if (MOCK) {
    await new Promise((r) => setTimeout(r, 600));
    return {
      status: 200,
      body: {
        model: "mock/demo-model",
        choices: [{ message: { role: "assistant", content: mockContent || `(MOCK) You asked: "${prompt.slice(0, 80)}". In class, this text comes from a real model.` }, finish_reason: "stop" }],
        usage: { prompt_tokens: 25, completion_tokens: 20, total_tokens: 45 },
      },
    };
  }

  const messages = [];
  if (system) messages.push({ role: "system", content: system });
  messages.push({ role: "user", content: prompt });

  const payload = { model: model || DEFAULT_MODEL, messages };
  if (typeof temperature === "number") payload.temperature = temperature;

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      // Optional: shows your app's name on openrouter.ai
      "X-OpenRouter-Title": "AI and Automation Course Demo",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(60_000),
  });

  let body;
  try {
    body = await res.json();
  } catch {
    body = { error: { code: res.status, message: "Response was not JSON" } };
  }
  return { status: res.status, body };
}

// ---- Our own endpoint: POST /api/classify ---------------------------------
// The API design (the "contract") we agree on BEFORE writing code:
//   Request:  POST /api/classify   body { "text": "customer message" }
//   Success:  200 { "category": "complaint|order|question|other",
//                   "priority": "high|medium|low", "summary": "...", "model", "usage", "ms" }
//   Errors:   400 text missing, empty or longer than 2000 characters
//             502 the model answered, but not with the JSON we asked for
//             401 / 429 / 5xx passed through from OpenRouter
const CATEGORIES = ["complaint", "order", "question", "other"];
const PRIORITIES = ["high", "medium", "low"];
const MAX_TEXT = 2000;

const CLASSIFY_SYSTEM = `You sort customer messages for a small online coffee shop in Jordan.
Reply with JSON only. No markdown, no extra text. Use exactly these keys:
  "category": one of "complaint", "order", "question", "other"
  "priority": one of "high", "medium", "low"
  "summary": one short sentence (max 15 words) in the same language as the message
Priority is "high" when the customer is angry, lost money, or has a deadline today.

Examples:
Message: "My order arrived broken and nobody answers the phone!"
{"category":"complaint","priority":"high","summary":"Order arrived broken and support does not answer."}
Message: "بدي أطلب 2 كيلو قهوة تركي مع هيل"
{"category":"order","priority":"medium","summary":"بدو يطلب 2 كيلو قهوة تركي مع هيل."}
Message: "What time do you close on Friday?"
{"category":"question","priority":"low","summary":"Asks about Friday closing time."}`;

// Offline stand-in used only when MOCK=1: simple keyword rules, clearly marked.
function mockClassify(text) {
  const t = text.toLowerCase();
  let category = "other", priority = "low";
  if (/(broken|late|refund|angry|charged twice|متأخر|مكسور|زعلان|استرجاع)/.test(t)) { category = "complaint"; priority = "high"; }
  else if (/(order|buy|kilo|أطلب|بدي|كيلو)/.test(t)) { category = "order"; priority = "medium"; }
  else if (/(\?|؟|when|what|how|متى|شو|كيف)/.test(t)) { category = "question"; priority = "low"; }
  return JSON.stringify({ category, priority, summary: "(MOCK) keyword rules, not a real model." });
}

// Turn the model's text into a checked object, or null if it broke the contract.
function parseClassification(raw) {
  const match = String(raw || "").match(/\{[\s\S]*\}/); // first {...}, even if the model added extra text
  if (!match) return null;
  let obj;
  try { obj = JSON.parse(match[0]); } catch { return null; }
  const category = String(obj.category || "").toLowerCase().trim();
  const priority = String(obj.priority || "").toLowerCase().trim();
  if (!CATEGORIES.includes(category) || !PRIORITIES.includes(priority)) return null;
  return { category, priority, summary: String(obj.summary || "").slice(0, 200) };
}

// ---- Helpers -------------------------------------------------------------
function sendJson(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 100_000) reject(new Error("Body too large"));
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

// ---- Routes (endpoints of OUR server) ------------------------------------
const server = http.createServer(async (req, res) => {
  const started = Date.now();
  const log = (status) => console.log(`${new Date().toLocaleTimeString()}  ${req.method} ${req.url}  ->  ${status}  (${Date.now() - started} ms)`);

  try {
    // GET /  -> the web page
    if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
      const html = fs.readFileSync(path.join(__dirname, "public", "index.html"));
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
      return log(200);
    }

    // GET /api/health -> quick check that the server is alive
    if (req.method === "GET" && req.url === "/api/health") {
      sendJson(res, 200, { ok: true, model: DEFAULT_MODEL, mock: MOCK, keyLoaded: Boolean(API_KEY) });
      return log(200);
    }

    // POST /api/chat -> forward the prompt to OpenRouter
    if (req.method === "POST" && req.url === "/api/chat") {
      let input;
      try {
        input = JSON.parse((await readBody(req)) || "{}");
      } catch {
        sendJson(res, 400, { error: "Body must be JSON, e.g. {\"prompt\": \"Hello\"}" });
        return log(400);
      }
      if (!input.prompt || typeof input.prompt !== "string") {
        sendJson(res, 400, { error: "Field \"prompt\" is required" });
        return log(400);
      }
      if (!API_KEY && !MOCK) {
        sendJson(res, 500, { error: "Server has no OPENROUTER_API_KEY. Add it to .env and restart." });
        return log(500);
      }

      const { status, body } = await askModel(input);
      const ms = Date.now() - started;

      // OpenRouter can send an error with status 200 too, so check both
      if (status !== 200 || body.error || !body.choices) {
        const message = body.error?.message || "Unknown error from OpenRouter";
        sendJson(res, status === 200 ? 502 : status, { error: message, upstreamStatus: status, raw: body, ms });
        return log(status);
      }

      sendJson(res, 200, {
        reply: body.choices[0].message.content,
        model: body.model,
        usage: body.usage,
        ms,
        raw: body,
      });
      return log(200);
    }

    // POST /api/classify -> our own designed endpoint (see the contract above)
    if (req.method === "POST" && req.url === "/api/classify") {
      let input;
      try {
        input = JSON.parse((await readBody(req)) || "{}");
      } catch {
        sendJson(res, 400, { error: "Body must be JSON, e.g. {\"text\": \"My order is late\"}" });
        return log(400);
      }
      const text = typeof input.text === "string" ? input.text.trim() : "";
      if (!text) {
        sendJson(res, 400, { error: "Field \"text\" is required and cannot be empty" });
        return log(400);
      }
      if (text.length > MAX_TEXT) {
        sendJson(res, 400, { error: `Field "text" is too long (max ${MAX_TEXT} characters)` });
        return log(400);
      }
      if (!API_KEY && !MOCK) {
        sendJson(res, 500, { error: "Server has no OPENROUTER_API_KEY. Add it to .env and restart." });
        return log(500);
      }

      const { status, body } = await askModel({
        system: CLASSIFY_SYSTEM,
        prompt: `Message: "${text}"`,
        model: input.model,
        temperature: 0, // same message, same label
        mockContent: mockClassify(text),
      });
      const ms = Date.now() - started;

      if (status !== 200 || body.error || !body.choices) {
        const message = body.error?.message || "Unknown error from OpenRouter";
        sendJson(res, status === 200 ? 502 : status, { error: message, upstreamStatus: status, ms });
        return log(status);
      }

      const result = parseClassification(body.choices[0].message.content);
      if (!result) {
        sendJson(res, 502, { error: "The model did not answer with the JSON we asked for", modelAnswer: body.choices[0].message.content, ms });
        return log(502);
      }

      sendJson(res, 200, { ...result, model: body.model, usage: body.usage, ms });
      return log(200);
    }

    sendJson(res, 404, { error: "Not found" });
    log(404);
  } catch (err) {
    const timeout = err.name === "TimeoutError";
    sendJson(res, timeout ? 504 : 500, { error: timeout ? "The model took too long (timeout)" : err.message });
    log(timeout ? 504 : 500);
  }
});

server.listen(PORT, () => {
  console.log(`Server running:  http://localhost:${PORT}`);
  console.log(`Model:           ${DEFAULT_MODEL}`);
  console.log(`API key loaded:  ${API_KEY ? "yes (" + API_KEY.slice(0, 9) + "...)" : "NO"}`);
  if (MOCK) console.log("MOCK mode:       ON (no real API calls)");
});
