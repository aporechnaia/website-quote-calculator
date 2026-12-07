const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const calc = require("../calc.js");

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../config.js"), "utf8"), sandbox);
const config = sandbox.window.QUOTE_CONFIG;
const product = id => config.products.find(p => p.id === id);
let passed = 0;
function test(name, fn) { fn(); passed++; console.log("ok -", name); }

test("tier price picks the highest tier reached", () => {
  assert.equal(calc.tierPrice(product("cards"), 100), 0.12);
  assert.equal(calc.tierPrice(product("cards"), 499), 0.09);
  assert.equal(calc.tierPrice(product("cards"), 1000), 0.05);
});

test("500 standard cards: base + setup + VAT", () => {
  const q = calc.computeQuote(config, product("cards"), { quantity: 500, options: {} });
  assert.equal(q.subtotal, 50);
  assert.equal(q.vat, 10);
  assert.equal(q.total, 60);
});

test("double-sided multiplier and per-unit extras", () => {
  const q = calc.computeQuote(config, product("cards"), { quantity: 1000, options: { sides: 1, finish: true, corners: true } });
  assert.equal(q.subtotal, 50 + 17.5 + 15 + 12 + 15);
  assert.equal(q.total, Math.round(q.subtotal * 1.2 * 100) / 100);
});

test("minimum order top-up applies to small orders", () => {
  const q = calc.computeQuote(config, product("cards"), { quantity: 50, options: {} });
  assert.equal(q.subtotal, 25);
  assert.ok(q.lines.some(l => l.label.startsWith("Minimum order")));
});

test("banner priced by area", () => {
  const q = calc.computeQuote(config, product("banners"), { quantity: 2, width: 2, height: 1, options: { eyelets: true } });
  assert.equal(q.subtotal, 2 * 28 * 2 + 12 + 15);
});

test("validation rejects out-of-range sizes", () => {
  const errs = calc.validate(product("banners"), { quantity: 1, width: 9, height: 1 });
  assert.equal(errs.length, 1);
});

test("line items always add up to the subtotal", () => {
  for (const p of config.products) {
    for (const qty of p.quantities) {
      const q = calc.computeQuote(config, p, { quantity: qty, width: 1.5, height: 0.8, options: { sides: 1, finish: true, fold: true, eyelets: true } });
      const sum = Math.round(q.lines.reduce((s, l) => s + l.amount, 0) * 100) / 100;
      assert.equal(sum, q.subtotal, `${p.id} x${qty}`);
    }
  }
});
console.log(`\n${passed} tests passed`);
