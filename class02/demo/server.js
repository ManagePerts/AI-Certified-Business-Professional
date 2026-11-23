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
async function askModel({ prompt, system, model, temperature }) {
  if (MOCK) {
    await new Promise((r) => setTimeout(r, 600));
    return {
      status: 200,
      body: {
        model: "mock/demo-model",
        choices: [{ message: { role: "assistant", content: `(MOCK) You asked: "${prompt.slice(0, 80)}". In class, this text comes from a real model.` }, finish_reason: "stop" }],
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
