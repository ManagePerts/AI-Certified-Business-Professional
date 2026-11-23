// Step 1: a normal chat with a local model through the REST API (no tools yet).
// Run:  node 1_chat.mjs "Explain quantization in two sentences"
import { chat, MODEL } from "./lib/ollama.mjs";

const question = process.argv[2] || "In two sentences: why would a company run an AI model on its own computer?";

console.log(`Model: ${MODEL}\nYou:   ${question}\n`);
const t0 = Date.now();
try {
  const data = await chat({
    messages: [
      { role: "system", content: "You are a helpful assistant. Answer briefly." },
      { role: "user", content: question },
    ],
  });
  console.log(`AI:    ${data.message.content.trim()}\n`);
  const secs = (Date.now() - t0) / 1000;
  const tps = data.eval_count && data.eval_duration ? (data.eval_count / (data.eval_duration / 1e9)).toFixed(1) : "?";
  console.log(`(${secs.toFixed(1)} s total, ${data.eval_count ?? "?"} tokens out, ~${tps} tokens/second, no internet used)`);
} catch (e) {
  console.error(`X  ${e.message}`);
  process.exit(1);
}
