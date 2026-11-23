"""Same demo as 3_agent.mjs, in Python 3.9+ with no extra packages (standard library only).

Run:   python agent.py "Is Turkish coffee in stock in Irbid?"
Model: set OLLAMA_MODEL (default qwen3:4b). Server: OLLAMA_URL (default http://localhost:11434).
"""
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://localhost:11434").rstrip("/")
MODEL = os.environ.get("OLLAMA_MODEL", "qwen3:4b")
PRODUCTS = json.loads((Path(__file__).parent.parent / "data" / "products.json").read_text(encoding="utf-8"))
send_think = os.environ.get("OLLAMA_THINK") != "keep"

# 1) Tool definitions: what the model sees
TOOLS = [
    {"type": "function", "function": {
        "name": "get_product_price",
        "description": "Get the current price in Jordanian dinars (JOD) of a product sold by our coffee shop",
        "parameters": {"type": "object", "required": ["product"], "properties": {
            "product": {"type": "string", "description": "Product name, for example 'cardamom coffee 250g'"}}}}},
    {"type": "function", "function": {
        "name": "check_stock",
        "description": "Check how many units of a product are in stock at a branch",
        "parameters": {"type": "object", "required": ["product", "branch"], "properties": {
            "product": {"type": "string", "description": "Product name"},
            "branch": {"type": "string", "enum": ["Amman", "Irbid", "Aqaba"], "description": "Branch city"}}}}},
]


# 2) The real functions, run on OUR machine
def find_product(name=""):
    q = str(name).lower()
    for p in PRODUCTS:
        if p["name"].lower() == q:
            return p
    for p in PRODUCTS:
        if p["name"].lower() in q or q in p["name"].lower():
            return p
    for p in PRODUCTS:
        if any(k in q for k in p["keywords"]):
            return p
    return None


def get_product_price(product=""):
    p = find_product(product)
    if not p:
        return {"error": f'No product called "{product}"'}
    return {"product": p["name"], "price_jod": p["price_jod"]}


def check_stock(product="", branch="Amman"):
    p = find_product(product)
    if not p:
        return {"error": f'No product called "{product}"'}
    key = next((b for b in p["stock"] if b.lower() == str(branch).lower()), None)
    if not key:
        return {"error": f'Unknown branch "{branch}"'}
    return {"product": p["name"], "branch": key, "units_in_stock": p["stock"][key]}


FUNCTIONS = {"get_product_price": get_product_price, "check_stock": check_stock}


def chat(messages):
    global send_think
    body = {"model": MODEL, "messages": messages, "tools": TOOLS, "stream": False}
    if send_think:
        body["think"] = False
    req = urllib.request.Request(OLLAMA_URL + "/api/chat", data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        text = e.read().decode(errors="replace")
        if send_think and "think" in text.lower():
            send_think = False
            return chat(messages)
        if e.code == 404 or "not found" in text:
            sys.exit(f"Model {MODEL} is not on this machine. Run: ollama pull {MODEL}")
        sys.exit(f"Ollama error {e.code}: {text}")
    except urllib.error.URLError:
        sys.exit(f"Cannot reach Ollama at {OLLAMA_URL}. Open the Ollama app or run: ollama serve")


def main():
    question = sys.argv[1] if len(sys.argv) > 1 else \
        "How much is the cardamom coffee 250g, and do we have it in stock in Irbid?"
    messages = [
        {"role": "system", "content": "You are the assistant of a Jordanian coffee shop. Use the tools for any "
                                      "price or stock question. Never invent prices or stock numbers. "
                                      "Answer in one or two short sentences."},
        {"role": "user", "content": question},
    ]
    print(f"Model: {MODEL}\nYou:   {question}\n")
    for rnd in range(1, 6):
        msg = chat(messages)["message"]
        messages.append(msg)
        calls = msg.get("tool_calls") or []
        if not calls:
            print("AI:   ", msg.get("content", "").strip())
            return
        for call in calls:
            name = call["function"]["name"]
            args = call["function"].get("arguments") or {}
            if isinstance(args, str):
                args = json.loads(args or "{}")
            print(f"[round {rnd}] model asks: {name}({json.dumps(args)})")
            fn = FUNCTIONS.get(name)
            try:
                result = fn(**args) if fn else {"error": f"Unknown tool {name}"}
            except TypeError as e:
                result = {"error": f"Bad arguments: {e}"}
            print(f"[round {rnd}] our code returns: {json.dumps(result)}")
            messages.append({"role": "tool", "tool_name": name, "content": json.dumps(result)})
        print()
    print("Stopped after 5 rounds without a final answer.")


if __name__ == "__main__":
    main()
