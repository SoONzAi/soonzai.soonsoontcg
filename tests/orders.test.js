import test from "node:test";
import assert from "node:assert/strict";
import { validateBuyer, buildCreateOrderArgs, loadStoredOrders, rememberOrder, ORDERS_KEY, createOrder, fetchMyOrders } from "../src/services/orders.js";

const ok = { name: "Sam", contactType: "instagram", contactValue: "@sam", method: "smartpac", address: "1 Road" };

test("validateBuyer", () => {
  assert.equal(validateBuyer(ok).ok, true);
  assert.equal(validateBuyer({ ...ok, name: "" }).ok, false);
  assert.ok(validateBuyer({ ...ok, name: " " }).errors.name);
  assert.ok(validateBuyer({ ...ok, contactType: "email", contactValue: "a@b.co" }).errors.contactType, "email is no longer offered");
  assert.ok(validateBuyer({ ...ok, contactType: "phone", contactValue: "91234567" }).errors.contactType, "phone is no longer offered");
  for (const t of ["carousell", "telegram", "whatsapp", "instagram"]) assert.ok(validateBuyer({ ...ok, contactType: t }).ok, t);
  assert.ok(validateBuyer({ ...ok, address: "" }).errors.address);
  assert.equal(validateBuyer({ ...ok, method: "meetup", address: "" }).ok, true);
  assert.ok(validateBuyer({ ...ok, contactType: "fax" }).errors.contactType);
});
test("buildCreateOrderArgs sends no prices", () => {
  const a = buildCreateOrderArgs([{ cardId: "c1", qty: 2, price: 1 }], { ...ok, idem: "k1", note: "hi" });
  assert.deepEqual(a.p_items, [{ card_id: "c1", qty: 2 }]);
  assert.deepEqual(a.p_buyer, { name: "Sam", contact_type: "instagram", contact_value: "@sam", method: "smartpac", address: "1 Road", note: "hi", idem: "k1" });
});
test("stored orders are resilient and capped", () => {
  assert.deepEqual(loadStoredOrders({ getItem: () => "garbage" }), []);
  let data = null; const st = { getItem: () => data, setItem: (k, v) => { assert.equal(k, ORDERS_KEY); data = v; } };
  for (let i = 0; i < 25; i++) rememberOrder(st, { code: "C" + i, token: "t" + i });
  const l = loadStoredOrders(st);
  assert.equal(l.length, 20); assert.equal(l[0].code, "C24");
});
test("rpc wrappers surface error messages", async () => {
  const client = { rpc: async () => ({ data: null, error: { message: 'Card "X" is no longer available' } }) };
  await assert.rejects(() => createOrder(client, [{ cardId: "a", qty: 1 }], ok), /no longer available/);
  assert.deepEqual(await fetchMyOrders(client, []), []);
});
