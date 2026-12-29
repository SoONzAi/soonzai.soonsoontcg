import test from "node:test";
import assert from "node:assert/strict";
import { validateEnquiry, sendEnquiry } from "../src/services/enquiries.js";

const ok = { name: "Sam", contactType: "telegram", contactValue: "@sam", message: "Is it still available?" };
test("validateEnquiry", () => {
  assert.equal(validateEnquiry(ok).ok, true);
  assert.ok(validateEnquiry({ ...ok, message: "  " }).errors.message);
  assert.ok(validateEnquiry({ ...ok, message: "x".repeat(2001) }).errors.message);
  assert.ok(validateEnquiry({ ...ok, name: "" }).errors.name);
  assert.ok(validateEnquiry({ ...ok, contactType: "email", contactValue: "a@b.co" }).errors.contactType, "email is no longer offered");
  for (const t of ["carousell", "telegram", "whatsapp", "instagram"]) assert.ok(validateEnquiry({ ...ok, contactType: t }).ok, t);
});
test("sendEnquiry calls rpc and surfaces errors", async () => {
  let args;
  await sendEnquiry({ rpc: async (n, a) => { args = [n, a]; return { error: null }; } }, ok, "card-1");
  assert.deepEqual(args, ["create_enquiry", { p_name: "Sam", p_contact_type: "telegram", p_contact_value: "@sam", p_message: "Is it still available?", p_card_id: "card-1" }]);
  await assert.rejects(() => sendEnquiry({ rpc: async () => ({ error: { message: "Too many messages" } }) }, ok), /Too many/);
});
