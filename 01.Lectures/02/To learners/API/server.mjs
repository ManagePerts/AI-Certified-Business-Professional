// Ask-AI server: send any question, get the model's answer back.
// Run it:   node server.mjs
// Then open http://localhost:3000 in your browser,
// or ask directly: http://localhost:3000/ai?ask=What is AI?
// No packages needed. Needs Node.js 18 or newer.

import http from "node:http";

// 1) Your OpenRouter key. Paste it between the quotes,
//    or set it in the terminal first:  set OPENROUTER_API_KEY=sk-or-...
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "PASTE-YOUR-KEY-HERE";

// 2) The model to use. Any model name from openrouter.ai/models works.
const MODEL = "nvidia/nemotron-3-ultra-550b-a55b:free";

const PORT = 3000;

// Sends one question to OpenRouter and returns { answer, reasoning }
async function askAI(question) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: question }],
      reasoning: { enabled: true },
    }),
  });

  const result = await response.json();
  if (!response.ok || !result.choices) {
    throw new Error(result.error?.message || `OpenRouter error ${response.status}`);
  }
  const message = result.choices[0].message;
  return { answer: message.content, reasoning: message.reasoning || "" };
}

// The test page you see at http://localhost:3000
const page = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Ask the AI</title>
<style>
  body { font-family: Calibri, Arial, sans-serif; max-width: 720px; margin: 40px auto; background: #111; color: #eee; }
  h1 { color: #C26E00; }
  textarea { width: 100%; height: 90px; font-size: 16px; padding: 8px; }
  button { background: #C26E00; color: #fff; border: 0; padding: 10px 22px; font-size: 16px; cursor: pointer; margin-top: 8px; }
  .box { background: #222; padding: 14px; margin-top: 16px; white-space: pre-wrap; border-left: 4px solid #C26E00; }
  details { margin-top: 10px; color: #aaa; }
</style></head>
<body>
  <h1>Ask the AI</h1>
  <textarea id="q">How many r's are in the word 'strawberry'?</textarea><br>
  <button onclick="ask()">Send</button>
  <div id="out"></div>
<script>
async function ask() {
  const out = document.getElementById("out");
  out.innerHTML = '<div class="box">Thinking...</div>';
  const res = await fetch("/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: document.getElementById("q").value }),
  });
  const data = await res.json();
  out.innerHTML = "";
  const box = document.createElement("div");
  box.className = "box";
  box.textContent = data.error ? "Error: " + data.error : data.answer;
  out.appendChild(box);
  if (data.reasoning) {
    const d = document.createElement("details");
    d.innerHTML = "<summary>Show the model's thinking</summary>";
    const p = document.createElement("div");
    p.className = "box";
    p.textContent = data.reasoning;
    d.appendChild(p);
    out.appendChild(d);
  }
}
</script>
</body></html>`;

function sendJSON(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  // Test page
  if (req.method === "GET" && url.pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(page);
  }

  // Ask from the browser address bar: http://localhost:3000/ai?ask=What is AI?
  if (req.method === "GET" && url.pathname === "/ai") {
    const question = url.searchParams.get("ask");
    if (!question) return sendJSON(res, 400, { error: "Add your question like this: /ai?ask=What is AI?" });

    console.log("Question:", question);
    try {
      const result = await askAI(question);
      console.log("Answer:", result.answer, "\n");
      return sendJSON(res, 200, { question, answer: result.answer });
    } catch (err) {
      console.log("Error:", err.message, "\n");
      return sendJSON(res, 500, { error: err.message });
    }
  }

  // Quick browser test: http://localhost:3000/ask?q=What is AI?
  // Or POST /ask with JSON body: { "question": "..." }
  if (url.pathname === "/ask") {
    let question = url.searchParams.get("q");
    if (req.method === "POST") {
      let body = "";
      for await (const chunk of req) body += chunk;
      try { question = JSON.parse(body).question; } catch { question = null; }
    }
    if (!question) return sendJSON(res, 400, { error: "Please send a question." });

    console.log("Question:", question);
    try {
      const result = await askAI(question);
      console.log("Answer:", result.answer, "\n");
      return sendJSON(res, 200, result);
    } catch (err) {
      console.log("Error:", err.message, "\n");
      return sendJSON(res, 500, { error: err.message });
    }
  }

  sendJSON(res, 404, { error: "Not found. Try /ai?ask=your question" });
});

server.listen(PORT, () => {
  console.log(`Server running. Open http://localhost:${PORT} in your browser.`);
  console.log(`Or ask directly: http://localhost:${PORT}/ai?ask=What is AI?`);
  if (OPENROUTER_API_KEY === "PASTE-YOUR-KEY-HERE") {
    console.log("Warning: no API key yet. Paste it at the top of server.mjs.");
  }
});
