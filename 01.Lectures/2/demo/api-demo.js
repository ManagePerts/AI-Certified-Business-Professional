// =============================================================
//  Lecture 2 demo: a very small API built with Node.js
//  No installation needed. Only uses Node's built-in "http" module.
//
//  HOW TO RUN
//    1. Open a terminal in this "demo" folder
//    2. Type:  node api-demo.js
//    3. Open http://localhost:3000 for the test page (test.html),
//       or open the links below directly in your browser
//    4. Press Ctrl + C in the terminal to stop the server
//
//  SCENARIO 1: open API (no key needed)
//    http://localhost:3000/sum?a=5&b=7          -> {"a":5,"b":7,"sum":12}
//    http://localhost:3000/sum?a=5&b=abc        -> error: numbers only
//
//  SCENARIO 2: protected API (needs an API key), multiplies a x b
//    http://localhost:3000/secure-multiply?a=5&b=7                     -> 401, no key
//    http://localhost:3000/secure-multiply?a=5&b=7&key=wrong           -> 401, wrong key
//    http://localhost:3000/secure-multiply?a=5&b=7&key=hello    -> {"product":35}
//
//  The key is sent in the link itself (the "query string"): &key=hello
//  NOTE: "hello" is a simple fake key for class. Real keys are long,
//  secret, and should never be written in code or shown on screen.
// =============================================================

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;               // the "door number" our API listens on
const API_KEY = 'hello';         // the secret key for scenario 2

// Helper: send an answer back as JSON (structured text)
function reply(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    // Allow web pages from anywhere (even test.html opened by double-click)
    // to read our answers. Without this, the browser blocks them (CORS).
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(data, null, 2));
}

// Helper: read a and b from the URL, then do the math
// operation is 'sum' (a + b) or 'multiply' (a x b)
function calculate(url, res, operation) {
  const a = Number(url.searchParams.get('a'));
  const b = Number(url.searchParams.get('b'));

  const aText = url.searchParams.get('a') || '';
  const bText = url.searchParams.get('b') || '';
  if (aText.trim() === '' || bText.trim() === '' || Number.isNaN(a) || Number.isNaN(b)) {
    // 400 = "Bad request": the question was not asked correctly
    return reply(res, 400, { error: 'Please send two numbers, like ?a=5&b=7' });
  }
  // 200 = "OK": here is your answer
  if (operation === 'multiply') {
    return reply(res, 200, { a, b, product: a * b });
  }
  reply(res, 200, { a, b, sum: a + b });
}

// The server: this runs every time a request arrives
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  console.log(new Date().toLocaleTimeString(), 'Request:', req.url);

  // The test page: http://localhost:3000/
  if (url.pathname === '/' || url.pathname === '/test.html') {
    const page = fs.readFileSync(path.join(__dirname, 'test.html'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(page);
  }

  // SCENARIO 1: anyone can use this (a + b)
  if (url.pathname === '/sum') {
    return calculate(url, res, 'sum');
  }

  // SCENARIO 2: only callers with the right key get an answer (a x b)
  if (url.pathname === '/secure-multiply') {
    const key = url.searchParams.get('key');   // read the key from the link

    if (!key) {
      // 401 = "Unauthorized": the service does not know who is asking
      return reply(res, 401, { error: 'No API key. Add &key=YOUR_KEY to the link.' });
    }
    if (key !== API_KEY) {
      return reply(res, 401, { error: 'Wrong API key. Access refused.' });
    }
    return calculate(url, res, 'multiply');
  }

  // Anything else: show a short menu (the API's "menu")
  reply(res, 404, {
    message: 'Welcome! This API has two routes.',
    try: [
      `http://localhost:${PORT}/sum?a=5&b=7`,
      `http://localhost:${PORT}/secure-multiply?a=5&b=7&key=${API_KEY}`
    ]
  });
});

server.listen(PORT, () => {
  console.log(`API is running. Open the test page: http://localhost:${PORT}`);
  console.log('Press Ctrl + C to stop.');
});
