// Step 3: the full loop.
//   1. send question + tools  ->  2. model returns tool call(s)  ->  3. WE run the function locally
//   4. send the result back (role "tool")  ->  5. model writes the final answer
// Run:  node 3_agent.mjs "Is Turkish coffee in stock in Irbid, and how much is it?"
import { chat, MODEL } from "./lib/ollama.mjs";
import { toolDefinitions, runTool } from "./lib/tools.mjs";

const question = process.argv[2] || "How much is the cardamom coffee 250g, and do we have it in stock in Irbid?";
const MAX_ROUNDS = 5; // safety limit so a confused model can't loop forever

const messages = [
  {
    role: "system",
    content:
      "You are the assistant of a Jordanian coffee shop. Use the tools for any price or stock question. " +
      "Never invent prices or stock numbers. Answer in one or two short sentences.",
  },
  { role: "user", content: question },
];

console.log(`Model: ${MODEL}\nYou:   ${question}\n`);

try {
  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const data = await chat({ messages, tools: toolDefinitions });
    const msg = data.message;
    messages.push(msg); // keep the assistant turn (with its tool_calls) in the history

    const calls = msg.tool_calls || [];
    if (calls.length === 0) {
      console.log(`AI:    ${msg.content.trim()}`);
      if (round === 1) console.log("\n(The model answered without a tool. Small models do this sometimes: rephrase or try a bigger model.)");
      process.exit(0);
    }

    for (const call of calls) {
      const { name, arguments: args } = call.function;
      console.log(`[round ${round}] model asks: ${name}(${JSON.stringify(args)})`);
      const result = runTool(name, args);
      console.log(`[round ${round}] our code returns: ${JSON.stringify(result)}`);
      messages.push({ role: "tool", tool_name: name, content: JSON.stringify(result) });
    }
    console.log();
  }
  console.log(`Stopped after ${MAX_ROUNDS} rounds without a final answer.`);
} catch (e) {
  console.error(`X  ${e.message}`);
  process.exit(1);
}
