import test from "node:test";
import assert from "node:assert/strict";
import { loadCart, saveCart, addToCart, setQty, removeFromCart, priceCart, CART_KEY, DELIVERY_FEE_SGD, MAX_LINE_QTY } from "../src/services/cart.js";

const store = v => ({ getItem: () => v });
const card = (o = {}) => ({ name: "Pikachu", price_sgd: 120, availability: "Available", quantity: 1, ...o });

test("constants", () => {
  assert.equal(DELIVERY_FEE_SGD, 3);
  assert.equal(MAX_LINE_QTY, 20);
  assert.equal(CART_KEY, "soonsoon_cart_v1");
});
test("smartpac adds S$3, meetup adds none", () => {
  const lines = [{ cardId: "a", qty: 1 }];
  const r = priceCart(lines, { a: card() }, "smartpac");
  assert.deepEqual([r.subtotal, r.delivery, r.total], [120, 3, 123]);
  const m = priceCart(lines, { a: card() }, "meetup");
  assert.deepEqual([m.subtotal, m.delivery, m.total], [120, 0, 120]);
});
test("problem lines are flagged and excluded", () => {
  const lines = [{ cardId: "s", qty: 1 }, { cardId: "n", qty: 1 }, { cardId: "x", qty: 1 }];
  const r = priceCart(lines, { s: card({ availability: "Sold" }), n: card({ price_sgd: null }) }, "smartpac");
  assert.deepEqual(r.items.map(i => i.problem), ["unavailable", "no_price", "missing"]);
  assert.deepEqual([r.subtotal, r.delivery, r.total], [0, 0, 0]);
});
test("qty multiplies line total", () => {
  const r = priceCart([{ cardId: "a", qty: 2 }], { a: card({ quantity: 5 }) }, "meetup");
  assert.equal(r.items[0].lineSgd, 240);
});
test("qty above stock is flagged", () => {
  const r = priceCart([{ cardId: "a", qty: 3 }], { a: card({ quantity: 2 }) }, "meetup");
  assert.equal(r.items[0].problem, "unavailable");
});
test("loadCart survives garbage", () => {
  assert.deepEqual(loadCart(store("not json")), []);
  assert.deepEqual(loadCart(store(null)), []);
  assert.deepEqual(loadCart(store('{"a":1}')), []);
  assert.deepEqual(loadCart(store('[{"cardId":"a","qty":-5}]')), [{ cardId: "a", qty: 1 }]);
  assert.deepEqual(loadCart(store('[{"cardId":"a","qty":9999},{"cardId":"a","qty":1}]')), [{ cardId: "a", qty: 20 }]);
  assert.deepEqual(loadCart(store('[{"cardId":5,"qty":1},null,{"qty":2}]')), []);
  assert.deepEqual(loadCart({ getItem() { throw new Error("blocked"); } }), []);
});
test("addToCart never exceeds maxQty and is immutable", () => {
  const a = addToCart([], "a", 1);
  const b = addToCart(a, "a", 1);
  assert.deepEqual(b, [{ cardId: "a", qty: 1 }]);
  assert.deepEqual(a, [{ cardId: "a", qty: 1 }]);
  assert.deepEqual(addToCart(b, "a", 3), [{ cardId: "a", qty: 2 }]);
});
test("setQty and removeFromCart", () => {
  const l = [{ cardId: "a", qty: 2 }];
  assert.deepEqual(setQty(l, "a", 0, 5), []);
  assert.deepEqual(setQty(l, "a", 9, 5), [{ cardId: "a", qty: 5 }]);
  assert.deepEqual(removeFromCart(l, "a"), []);
});
test("saveCart writes json under CART_KEY", () => {
  let k, v; saveCart({ setItem: (a, b) => { k = a; v = b; } }, [{ cardId: "a", qty: 1 }]);
  assert.equal(k, CART_KEY); assert.equal(v, '[{"cardId":"a","qty":1}]');
});
