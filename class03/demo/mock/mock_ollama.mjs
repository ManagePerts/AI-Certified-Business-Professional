// A FAKE Ollama server for rehearsing (or testing) the demo with no model installed.
// It copies the shape of Ollama's real answers, but the "AI" is a few if-statements.
// Run:   node mock/mock_ollama.mjs            (listens on 11434, so stop real Ollama first)
//        MOCK_PORT=11500 node mock/mock_ollama.mjs   then set OLLAMA_URL=http://localhost:11500
// Never present this as a real model in class. It exists only as a backup and for tests.
import http from "node:http";

const PORT = Number(process.env.MOCK_PORT || 11434);
const MODELS = ["qwen3:4b", "llama3.2:3b", "qwen3:8b"];
const NO_TOOLS = ["gemma3:1b"]; // lets you show the "does not support tools" error

function reply(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
}

function fakeToolCalls(question) {
  const q = question.toLowerCase();
  const product = /turkish/.test(q) ? "Turkish coffee 500g"
    : /espresso|beans/.test(q) ? "Espresso beans 1kg"
    : /moka/.test(q) ? "Moka pot"
    : /date/.test(q) ? "Dates box 1kg"
    : /cardamom|coffee/.test(q) ? "cardamom coffee 250g" : null;
  if (!product) return [];
  const branch = /irbid/.test(q) ? "Irbid" : /aqaba/.test(q) ? "Aqaba" : "Amman";
  const calls = [];
  if (/price|cost|how much|كم|سعر/.test(q)) calls.push({ name: "get_product_price", arguments: { product } });
  if (/stock|available|have|متوفر/.test(q)) calls.push({ name: "check_stock", arguments: { product, branch } });
  if (!calls.length) calls.push({ name: "get_product_price", arguments: { product } });
  return calls.map((f, index) => ({ id: `call_${index}`, function: { index, ...f } }));
}

function finalAnswer(toolMsgs) {
  const parts = toolMsgs.map((m) => {
    const r = JSON.parse(m.content);
    if (r.error) return r.error;
    if ("price_jod" in r) return `${r.product} costs ${r.price_jod} JOD`;
    if ("units_in_stock" in r)
      return r.units_in_stock > 0 ? `${r.branch} has ${r.units_in_stock} in stock` : `it is out of stock in ${r.branch}`;
    return JSON.stringify(r);
  });
  return parts.join(", and ") + ".";
}

const server = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", () => {
    const body = raw ? JSON.parse(raw) : {};
    if (req.method === "GET" && req.url === "/") return res.end("Ollama is running (MOCK)");
    if (req.url === "/api/version") return reply(res, 200, { version: "mock" });
    if (req.url === "/api/tags")
      return reply(res, 200, { models: [...MODELS, ...NO_TOOLS].map((name) => ({ name, model: name, size: 2.5e9 })) });
    if (req.url === "/api/show") {
      if (![...MODELS, ...NO_TOOLS].includes(body.model)) return reply(res, 404, { error: `model '${body.model}' not found` });
      const caps = NO_TOOLS.includes(body.model) ? ["completion"] : ["completion", "tools", "thinking"];
      return reply(res, 200, { capabilities: caps, details: { parameter_size: body.model.split(":")[1]?.toUpperCase(), quantization_level: "Q4_K_M" } });
    }
    if (req.url === "/api/chat") {
      if (![...MODELS, ...NO_TOOLS].includes(body.model)) return reply(res, 404, { error: `model '${body.model}' not found, try pulling it first` });
      // Like some real versions: a model without a thinking mode rejects the "think" option
      if ("think" in body && !body.model.startsWith("qwen3")) return reply(res, 400, { error: `"${body.model}" does not support thinking` });
      if (body.tools && NO_TOOLS.includes(body.model)) return reply(res, 400, { error: `registry.ollama.ai/library/${body.model} does not support tools` });
      const msgs = body.messages || [];
      const base = { model: body.model, created_at: new Date().toISOString(), done: true, done_reason: "stop", eval_count: 40, eval_duration: 2e9 };
      const last = msgs[msgs.length - 1];
      // Tool results came back: write the final answer
      if (last?.role === "tool") {
        const toolMsgs = [];
        for (let i = msgs.length - 1; i >= 0 && msgs[i].role === "tool"; i--) toolMsgs.unshift(msgs[i]);
        return reply(res, 200, { ...base, message: { role: "assistant", content: finalAnswer(toolMsgs) } });
      }
      const question = [...msgs].reverse().find((m) => m.role === "user")?.content || "";
      if (body.tools?.length) {
        const calls = fakeToolCalls(question);
        if (calls.length) return reply(res, 200, { ...base, message: { role: "assistant", content: "", tool_calls: calls } });
      }
      return reply(res, 200, { ...base, message: { role: "assistant", content: "(mock) Running a model locally keeps your data on your machine and works offline." } });
    }
    reply(res, 404, { error: "not found" });
  });
});

server.listen(PORT, () => console.log(`MOCK Ollama listening on http://localhost:${PORT}  (fake answers, for rehearsal only)`));
