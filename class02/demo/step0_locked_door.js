// Step 0: the locked door. Shows what an API key does, with no AI call and no cost.
// Run:  node step0_locked_door.js         (reads your key from .env)
// Needs Node 18 or newer. No packages to install.
//
// It knocks on two doors of the OpenRouter API:
//   1. GET /models  -> an open door: anyone may ask, no key needed
//   2. GET /key     -> a locked door: asked three times, with no key, a wrong key, and your key
// Your key is never printed on the screen.

const { loadEnv } = require("./env");
loadEnv();

const API_KEY = process.env.OPENROUTER_API_KEY;
const BASE_URL = process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";

function wrongVersionOf(key) {
  // Change the last character, like a typo when copying the key
  if (!key) return "sk-or-v1-this-key-does-not-exist";
  const last = key.slice(-1) === "a" ? "b" : "a";
  return key.slice(0, -1) + last;
}

async function knock(title, path, key) {
  const headers = {};
  if (key) headers.Authorization = `Bearer ${key}`; // the key travels in a header
  console.log(`\n=== ${title} ===`);
  console.log(`Request : GET ${BASE_URL}${path}`);
  console.log(`Key sent: ${key ? "yes (hidden)" : "no"}`);
  const response = await fetch(`${BASE_URL}${path}`, { headers });
  const data = await response.json().catch(() => ({}));
  console.log(`Status  : ${response.status}`);
  return { status: response.status, data };
}

async function main() {
  // 1) Open door
  const open = await knock("1. Open door: list of models, no key", "/models", null);
  if (open.status === 200) console.log(`Answer  : ${open.data.data?.length ?? "?"} models. Public information.`);

  // 2) Locked door, no key
  const none = await knock("2. Locked door: no key", "/key", null);
  console.log(`Answer  : ${none.data.error?.message || JSON.stringify(none.data)}`);

  // 3) Locked door, wrong key
  const wrong = await knock("3. Locked door: wrong key (one letter changed)", "/key", wrongVersionOf(API_KEY));
  console.log(`Answer  : ${wrong.data.error?.message || JSON.stringify(wrong.data)}`);

  // 4) Locked door, your key
  if (!API_KEY) {
    console.log("\n=== 4. Locked door: your key ===");
    console.log("Skipped: no OPENROUTER_API_KEY yet. Copy .env.example to .env and paste your key, then run again.");
    return;
  }
  const mine = await knock("4. Locked door: your key", "/key", API_KEY);
  if (mine.status === 200) {
    const d = mine.data.data || {};
    // Only safe fields. Never print the key itself.
    console.log(`Answer  : door open. Free tier: ${d.is_free_tier}. Credits used: ${d.usage ?? 0}. Credit limit: ${d.limit ?? "none"}.`);
  } else {
    console.log(`Answer  : ${mine.data.error?.message || JSON.stringify(mine.data)}`);
    console.log("Your key was refused. Copy it again from openrouter.ai/keys, with no spaces.");
  }
  console.log("\nSame door, same request. Only the key in the header changed.");
}

main().catch((err) => {
  console.error("Could not reach the API:", err.message);
  process.exit(1);
});
