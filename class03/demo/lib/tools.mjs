// The "tools" our model is allowed to ask for, plus the real code that runs them.
// The model never runs this code itself: it only ASKS us to run it (a tool call).
import { readFileSync } from "node:fs";

const products = JSON.parse(readFileSync(new URL("../data/products.json", import.meta.url), "utf8"));

// 1) Tool definitions: what the model sees (name + description + parameters as JSON Schema)
export const toolDefinitions = [
  {
    type: "function",
    function: {
      name: "get_product_price",
      description: "Get the current price in Jordanian dinars (JOD) of a product sold by our coffee shop",
      parameters: {
        type: "object",
        required: ["product"],
        properties: {
          product: { type: "string", description: "Product name, for example 'cardamom coffee 250g'" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "check_stock",
      description: "Check how many units of a product are in stock at a branch",
      parameters: {
        type: "object",
        required: ["product", "branch"],
        properties: {
          product: { type: "string", description: "Product name" },
          branch: { type: "string", enum: ["Amman", "Irbid", "Aqaba"], description: "Branch city" },
        },
      },
    },
  },
];

// 2) The real functions (in a real company these would query a database or an ERP)
function findProduct(name = "") {
  const q = String(name).toLowerCase();
  return products.find((p) => p.name.toLowerCase() === q)
    || products.find((p) => p.name.toLowerCase().includes(q) || q.includes(p.name.toLowerCase()))
    || products.find((p) => p.keywords.some((k) => q.includes(k)));
}

export const toolFunctions = {
  get_product_price({ product }) {
    const p = findProduct(product);
    if (!p) return { error: `No product called "${product}". Available: ${products.map((x) => x.name).join(", ")}` };
    return { product: p.name, price_jod: p.price_jod };
  },
  check_stock({ product, branch = "Amman" }) {
    const p = findProduct(product);
    if (!p) return { error: `No product called "${product}"` };
    const key = Object.keys(p.stock).find((b) => b.toLowerCase() === String(branch).toLowerCase());
    if (!key) return { error: `Unknown branch "${branch}". Branches: ${Object.keys(p.stock).join(", ")}` };
    return { product: p.name, branch: key, units_in_stock: p.stock[key] };
  },
};

export function runTool(name, args) {
  const fn = toolFunctions[name];
  if (!fn) return { error: `Unknown tool "${name}"` };
  return fn(args || {});
}
