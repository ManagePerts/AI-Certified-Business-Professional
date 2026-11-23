// Step 0: is Ollama running, which models do I have, and does my model support tools?
// Run:  node 0_check_setup.mjs
import { OLLAMA_URL, MODEL, listModels, showModel } from "./lib/ollama.mjs";

const [major] = process.versions.node.split(".").map(Number);
if (major < 18) {
  console.error(`Node ${process.versions.node} is too old. Install Node 18 or newer from nodejs.org`);
  process.exit(1);
}

try {
  const models = await listModels();
  console.log(`OK  Ollama is running at ${OLLAMA_URL}`);
  console.log(`    Models on this machine (${models.length}):`);
  for (const m of models) console.log(`    - ${m.name.padEnd(24)} ${(m.size / 1e9).toFixed(1)} GB`);

  const info = await showModel(MODEL);
  const caps = info.capabilities || [];
  console.log(`\nModel for the demo: ${MODEL}`);
  console.log(`    Capabilities: ${caps.join(", ") || "(not reported by this Ollama version)"}`);
  if (info.details) console.log(`    Size: ${info.details.parameter_size}, quantization: ${info.details.quantization_level}`);

  if (caps.includes("tools")) console.log(`\nOK  "${MODEL}" supports tools. You are ready for the demo.`);
  else if (caps.length) console.log(`\nNO  "${MODEL}" does NOT support tools. Choose another model (README, RAM table).`);
} catch (e) {
  console.error(`\nX   ${e.message}`);
  process.exit(1);
}
