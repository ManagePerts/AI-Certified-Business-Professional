// Offline test: runs a fake OpenRouter on port 4555 and checks server.js and step1_hello.js against it.
// Run: npm test   (no key, no internet needed)
const http = require("http");
const { spawn } = require("child_process");
const path = require("path");
const assert = require("assert");

const ROOT = path.join(__dirname, "..");
const FAKE_PORT = 4555;
const APP_PORT = 4556;
let lastRequest = null;

// Fake OpenRouter: behaviour depends on the prompt text
const fake = http.createServer((req, res) => {
  let data = "";
  req.on("data", (c) => (data += c));
  req.on("end", () => {
    lastRequest = { method: req.method, url: req.url, headers: req.headers, body: JSON.parse(data || "{}") };
    const prompt = lastRequest.body.messages?.at(-1)?.content || "";
    const send = (status, obj) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
    if (req.method === "GET" && req.url === "/models") return send(200, { data: [{ id: "a/model:free" }, { id: "b/model" }] });
    if (req.method === "GET" && req.url === "/key") {
      if (!req.headers.authorization) return send(401, { error: { code: 401, message: "No auth credentials found" } });
      if (req.headers.authorization !== "Bearer sk-or-v1-test") return send(401, { error: { code: 401, message: "User not found." } });
      return send(200, { data: { label: "sk-or-v1-te...est", usage: 0.5, limit: 2, is_free_tier: true } });
    }
    if (req.headers.authorization !== "Bearer sk-or-v1-test") return send(401, { error: { code: 401, message: "No auth credentials found" } });
    if (prompt === "RATE") return send(429, { error: { code: 429, message: "Rate limit exceeded: free-models-per-day" } });
    if (prompt === "ERR200") return send(200, { error: { code: 502, message: "Provider returned error" } });
    const reply = (content) => send(200, { id: "gen-124", model: lastRequest.body.model, choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content } }], usage: { prompt_tokens: 150, completion_tokens: 20, total_tokens: 170 } });
    if (prompt.includes("BADJSON")) return reply("Sure! This looks like a complaint.");
    if (prompt.includes("WRONGLABEL")) return reply('{"category":"angry","priority":"urgent","summary":"x"}');
    if (prompt.startsWith("Message:")) return reply('Here you go: {"category":"Complaint","priority":"HIGH","summary":"Order is late."}');
    send(200, {
      id: "gen-123", model: lastRequest.body.model, object: "chat.completion",
      choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: "Hello from the fake model" } }],
      usage: { prompt_tokens: 12, completion_tokens: 5, total_tokens: 17 },
    });
  });
});

function startApp(extraEnv = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ["server.js"], {
      cwd: ROOT,
      env: { ...process.env, PORT: String(APP_PORT), OPENROUTER_BASE_URL: `http://localhost:${FAKE_PORT}`, OPENROUTER_API_KEY: "sk-or-v1-test", OPENROUTER_MODEL: "openrouter/free", MOCK: "0", ...extraEnv },
    });
    child.stdout.on("data", (d) => { if (d.toString().includes("Server running")) resolve(child); });
    child.stderr.on("data", (d) => process.stderr.write(d));
  });
}

const classify = (body, raw) => fetch(`http://localhost:${APP_PORT}/api/classify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: raw ?? JSON.stringify(body) });
const post = (body, raw) => fetch(`http://localhost:${APP_PORT}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: raw ?? JSON.stringify(body) });

(async () => {
  await new Promise((r) => fake.listen(FAKE_PORT, r));
  let app = await startApp();
  let pass = 0;
  const ok = (name) => { pass++; console.log("  PASS", name); };

  try {
    // Page and health
    let r = await fetch(`http://localhost:${APP_PORT}/`);
    assert.equal(r.status, 200); assert.match(await r.text(), /Prompt Playground/); ok("GET / serves the page");
    r = await fetch(`http://localhost:${APP_PORT}/api/health`);
    const h = await r.json(); assert.equal(h.keyLoaded, true); assert.equal(h.model, "openrouter/free"); ok("GET /api/health");

    // Success
    r = await post({ prompt: "Hi", system: "Be brief", temperature: 0.2 });
    let d = await r.json();
    assert.equal(r.status, 200); assert.equal(d.reply, "Hello from the fake model"); assert.equal(d.usage.total_tokens, 17);
    assert.equal(lastRequest.method, "POST"); assert.equal(lastRequest.url, "/chat/completions");
    assert.equal(lastRequest.headers["content-type"], "application/json");
    assert.deepEqual(lastRequest.body.messages, [{ role: "system", content: "Be brief" }, { role: "user", content: "Hi" }]);
    assert.equal(lastRequest.body.model, "openrouter/free"); assert.equal(lastRequest.body.temperature, 0.2);
    ok("POST /api/chat success: correct endpoint, headers, body, reply");

    // Model override
    r = await post({ prompt: "Hi", model: "some/model:free" }); d = await r.json();
    assert.equal(lastRequest.body.model, "some/model:free"); assert.equal(lastRequest.body.temperature, undefined); ok("model override, no temperature sent by default");

    // Errors
    r = await post({}); assert.equal(r.status, 400); ok("missing prompt -> 400");
    r = await post(null, "{not json"); assert.equal(r.status, 400); ok("bad JSON -> 400");
    r = await post({ prompt: "RATE" }); d = await r.json(); assert.equal(r.status, 429); assert.match(d.error, /Rate limit/); ok("upstream 429 passed through");
    r = await post({ prompt: "ERR200" }); d = await r.json(); assert.equal(r.status, 502); assert.match(d.error, /Provider/); ok("error inside a 200 -> 502");
    r = await fetch(`http://localhost:${APP_PORT}/nope`); assert.equal(r.status, 404); ok("unknown route -> 404");

    // Our own endpoint: POST /api/classify
    r = await classify({ text: "My order is 3 days late" }); d = await r.json();
    assert.equal(r.status, 200); assert.equal(d.category, "complaint"); assert.equal(d.priority, "high"); assert.equal(d.summary, "Order is late.");
    assert.equal(lastRequest.body.temperature, 0); assert.equal(lastRequest.body.messages[0].role, "system");
    assert.equal(lastRequest.body.messages[1].content, 'Message: "My order is 3 days late"');
    ok("POST /api/classify: JSON found, labels cleaned, temperature 0");
    r = await classify({}); assert.equal(r.status, 400); ok("classify: missing text -> 400");
    r = await classify({ text: "   " }); assert.equal(r.status, 400); ok("classify: empty text -> 400");
    r = await classify({ text: "x".repeat(2001) }); assert.equal(r.status, 400); ok("classify: too long -> 400");
    r = await classify(null, "{oops"); assert.equal(r.status, 400); ok("classify: bad JSON -> 400");
    r = await classify({ text: "BADJSON" }); d = await r.json(); assert.equal(r.status, 502); assert.match(d.modelAnswer, /complaint/); ok("classify: model ignored JSON -> 502");
    r = await classify({ text: "WRONGLABEL" }); assert.equal(r.status, 502); ok("classify: label outside the list -> 502");
    app.kill();

    // Wrong key -> 401
    app = await startApp({ OPENROUTER_API_KEY: "sk-or-v1-wrong" });
    r = await post({ prompt: "Hi" }); assert.equal(r.status, 401); ok("wrong key -> 401");
    app.kill();

    // No key
    app = await startApp({ OPENROUTER_API_KEY: "" });
    r = await post({ prompt: "Hi" }); d = await r.json(); assert.equal(r.status, 500); assert.match(d.error, /OPENROUTER_API_KEY/); ok("no key -> clear message");
    app.kill();

    // Mock mode
    app = await startApp({ OPENROUTER_API_KEY: "", MOCK: "1" });
    r = await post({ prompt: "Hi" }); d = await r.json(); assert.equal(r.status, 200); assert.match(d.reply, /MOCK/); ok("MOCK=1 works with no key");
    r = await classify({ text: "طلبيتي متأخر 3 أيام" }); d = await r.json(); assert.equal(r.status, 200); assert.equal(d.category, "complaint"); assert.match(d.summary, /MOCK/); ok("MOCK=1 classify works offline");
    app.kill();

    // step1_hello.js
    const out = await new Promise((resolve) => {
      const c = spawn(process.execPath, ["step1_hello.js"], { cwd: ROOT, env: { ...process.env, OPENROUTER_BASE_URL: `http://localhost:${FAKE_PORT}`, OPENROUTER_API_KEY: "sk-or-v1-test" } });
      let s = ""; c.stdout.on("data", (x) => (s += x)); c.on("close", (code) => resolve({ code, s }));
    });
    assert.equal(out.code, 0); assert.match(out.s, /Status code: 200/); assert.match(out.s, /Hello from the fake model/); ok("step1_hello.js prints status and answer");

    // step0_locked_door.js
    const runStep0 = (key) => new Promise((resolve) => {
      const c = spawn(process.execPath, ["step0_locked_door.js"], { cwd: ROOT, env: { ...process.env, OPENROUTER_BASE_URL: `http://localhost:${FAKE_PORT}`, OPENROUTER_API_KEY: key } });
      let s = ""; c.stdout.on("data", (x) => (s += x)); c.on("close", (code) => resolve({ code, s }));
    });
    let s0 = await runStep0("sk-or-v1-test");
    assert.equal(s0.code, 0);
    assert.match(s0.s, /2 models/); assert.match(s0.s, /No auth credentials found/); assert.match(s0.s, /User not found/);
    assert.match(s0.s, /door open\. Free tier: true/); assert.doesNotMatch(s0.s, /sk-or-v1-test/);
    ok("step0_locked_door.js: open door 200, no key 401, wrong key 401, real key 200, key never printed");
    s0 = await runStep0("");
    assert.equal(s0.code, 0); assert.match(s0.s, /Skipped: no OPENROUTER_API_KEY/); ok("step0_locked_door.js works before a key exists");

    console.log(`\nAll ${pass} checks passed.`);
  } catch (e) {
    console.error("FAIL:", e.message);
    process.exitCode = 1;
  } finally {
    app.kill(); fake.close();
  }
})();
