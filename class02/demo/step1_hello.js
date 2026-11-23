// Step 1: the smallest possible API call to OpenRouter.
// Run:  node step1_hello.js            (reads the key from .env)
// Needs Node 18 or newer (built-in fetch). No packages to install.

const { loadEnv } = require("./env");
loadEnv();

const API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = process.env.OPENROUTER_MODEL || "openrouter/free";
const BASE_URL = process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";

if (!API_KEY) {
  console.error("Missing OPENROUTER_API_KEY. Copy .env.example to .env and paste your key.");
  process.exit(1);
}

async function main() {
  // 1) The request: method + URL (endpoint) + headers + JSON body
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`, // the API key goes in a header, never in the URL
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL, // "provider/model" format, e.g. "openrouter/free"
      messages: [
        { role: "system", content: "You are a helpful assistant. Answer in 2 short sentences." },
        { role: "user", content: "What is an API? Explain it with a restaurant example." },
      ],
    }),
  });

  // 2) The response: status code + JSON body
  console.log("Status code:", response.status);
  const data = await response.json();

  if (!response.ok || data.error) {
    console.error("Error:", JSON.stringify(data.error || data, null, 2));
    process.exit(1);
  }

  console.log("Model used:", data.model);
  console.log("Answer:\n" + data.choices[0].message.content);
  console.log("Tokens:", data.usage);
}

main().catch((err) => {
  console.error("Could not reach the API:", err.message);
  process.exit(1);
});
