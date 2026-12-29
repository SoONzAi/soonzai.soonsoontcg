import test from "node:test";
import assert from "node:assert/strict";
import { crc16, buildPayNowPayload, normalizeProxy } from "../src/services/paynow.js";

// Fake number used only for tests.
const mobile = { type: "mobile", value: "91234567" };

test("crc16 CCITT-FALSE known vector", () => {
  assert.equal(crc16("123456789"), "29B1");
});
test("normalizeProxy formats mobile and uen", () => {
  assert.equal(normalizeProxy({ type: "mobile", value: "9123 4567" }), "+6591234567");
  assert.equal(normalizeProxy({ type: "mobile", value: "+65 9123-4567" }), "+6591234567");
  assert.equal(normalizeProxy({ type: "uen", value: "201912345a" }), "201912345A");
  assert.equal(normalizeProxy({ type: "mobile", value: "123" }), "");
});
test("payload carries amount, locked flag, reference and a valid checksum", () => {
  const p = buildPayNowPayload({ proxy: mobile, amountSgd: 123, reference: "SS-AB12CD", merchantName: "SoonSoonTCG" });
  assert.ok(p.startsWith("000201010212"));
  assert.ok(p.includes("SG.PAYNOW"));
  assert.ok(p.includes("0101" + "0"));            // proxy type mobile = 0
  assert.ok(p.includes("0211+6591234567"));
  assert.ok(p.includes("03010"));                 // amount not editable
  assert.ok(p.includes("5406123.00"));
  assert.ok(p.includes("5303702") && p.includes("5802SG"));
  assert.ok(p.includes("0109SS-AB12CD") || p.includes("0109SSAB12CD"));
  assert.equal(p.slice(-8, -4), "6304");
  assert.equal(crc16(p.slice(0, -4)), p.slice(-4));
});
test("uen proxy uses type 2 and rounds amount to cents", () => {
  const p = buildPayNowPayload({ proxy: { type: "uen", value: "201912345A" }, amountSgd: 10.005, reference: "X1", merchantName: "A" });
  assert.ok(p.includes("01012"));
  assert.ok(/54\d\d10\.0[01]/.test(p));
});
test("invalid input returns empty string", () => {
  assert.equal(buildPayNowPayload({ proxy: { type: "mobile", value: "1" }, amountSgd: 5, reference: "A" }), "");
  assert.equal(buildPayNowPayload({ proxy: mobile, amountSgd: 0, reference: "A" }), "");
  assert.equal(buildPayNowPayload({ proxy: mobile, amountSgd: 5, reference: "" }), "");
});
