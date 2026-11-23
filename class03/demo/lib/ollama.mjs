// Small helper to talk to Ollama's REST API (Node 18+, no npm packages needed).
// Settings come from environment variables so the same code works on every laptop:
//   OLLAMA_URL    default http://localhost:11434
//   OLLAMA_MODEL  default qwen3:4b   (pick from the RAM table in README.md)

export const OLLAMA_URL = (process.env.OLLAMA_URL || "http://localhost:11434").replace(/\/$/, "");
export const MODEL = process.env.OLLAMA_MODEL || "qwen3:4b";

// Thinking models (qwen3, gemma4...) "think" before answering, which is slow on a laptop.
// We ask them not to think. If a model doesn't understand the option, we retry without it.
let sendThink = process.env.OLLAMA_THINK !== "keep";

export async function chat({ messages, tools, model = MODEL, timeoutMs = 300_000 }) {
  const body = { model, messages, stream: false };
  if (tools && tools.length) body.tools = tools;
  if (sendThink) body.think = false;

  const res = await post("/api/chat", body, timeoutMs);
  if (!res.ok) {
    const text = await res.text();
    if (sendThink && /think/i.test(text)) {
      sendThink = false; // model has no "thinking" mode: try again without the option
      return chat({ messages, tools, model, timeoutMs });
    }
    throw new Error(explain(res.status, text, model));
  }
  const data = await res.json();
  // Some models return arguments as a JSON string. Normalise to an object.
  for (const call of data.message?.tool_calls || []) {
    if (typeof call.function.arguments === "string") {
      try { call.function.arguments = JSON.parse(call.function.arguments); }
      catch { call.function.arguments = {}; }
    }
  }
  return data;
}

export async function listModels() {
  const res = await get("/api/tags");
  return (await res.json()).models || [];
}

export async function showModel(model = MODEL) {
  const res = await post("/api/show", { model }, 30_000);
  if (!res.ok) throw new Error(explain(res.status, await res.text(), model));
  return res.json();
}

async function get(path) {
  try {
    const res = await fetch(OLLAMA_URL + path);
    if (!res.ok) throw new Error(explain(res.status, await res.text()));
    return res;
  } catch (e) { throw friendly(e); }
}

async function post(path, body, timeoutMs) {
  try {
    return await fetch(OLLAMA_URL + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) { throw friendly(e); }
}

function friendly(e) {
  const code = e.cause?.code || e.code || "";
  if (code === "ECONNREFUSED" || /fetch failed/i.test(e.message))
    return new Error(`Cannot reach Ollama at ${OLLAMA_URL}. Is it running? Open the Ollama app or run: ollama serve`);
  if (e.name === "TimeoutError")
    return new Error("Ollama took too long. The model may be too big for this laptop: try a smaller one (see README).");
  return e;
}

function explain(status, text, model) {
  if (status === 404 || /not found/i.test(text))
    return `Model "${model}" is not on this machine. Run: ollama pull ${model}`;
  if (/does not support tools/i.test(text))
    return `Model "${model}" does not support tools. Pick one with the "tools" tag on ollama.com/search?c=tools`;
  if (/memory/i.test(text))
    return `Not enough memory for "${model}". Close other apps or use a smaller model. (${text})`;
  return `Ollama error ${status}: ${text}`;
}
