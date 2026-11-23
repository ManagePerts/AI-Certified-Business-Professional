// Step 2: send a question + tool definitions. The model does NOT answer:
// it returns a "tool call" (which function to run, with which arguments). We just print it.
// Run:  node 2_tool_call.mjs "How much is the cardamom coffee?"
import { chat, MODEL } from "./lib/ollama.mjs";
import { toolDefinitions } from "./lib/tools.mjs";

const question = process.argv[2] || "How much does the cardamom coffee 250g cost?";

console.log(`Model: ${MODEL}\nYou:   ${question}`);
console.log(`Tools offered: ${toolDefinitions.map((t) => t.function.name).join(", ")}\n`);

try {
  const data = await chat({ messages: [{ role: "user", content: question }], tools: toolDefinitions });
  const calls = data.message.tool_calls || [];

  if (calls.length === 0) {
    console.log("The model answered directly, without asking for a tool:");
    console.log(`AI:    ${data.message.content.trim()}`);
    console.log("\nTip: small models sometimes skip tools. Rephrase the question or try a bigger model.");
  } else {
    console.log("The model asked us to run a tool. Raw message from Ollama:\n");
    console.log(JSON.stringify(data.message, null, 2));
    for (const c of calls) console.log(`\n=> Call ${c.function.name}(${JSON.stringify(c.function.arguments)})`);
    console.log("\nNothing has run yet. Our code decides whether to run it (see step 3).");
  }
} catch (e) {
  console.error(`X  ${e.message}`);
  process.exit(1);
}
