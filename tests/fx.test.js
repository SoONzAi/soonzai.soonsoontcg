import test from "node:test";
import assert from "node:assert/strict";
import { roundUpListingPrice, convertFromUsd, rateTable } from "../src/services/fx.js";

// rates as the site holds them: how many USD / SGD one MYR buys
const rates = { usdPerMyr: 0.25, sgdPerMyr: 0.32 };

test("roundUpListingPrice never rounds down: under 10 to whole, otherwise to next 10", () => {
  assert.equal(roundUpListingPrice(4.2), 5);
  assert.equal(roundUpListingPrice(10), 10);
  assert.equal(roundUpListingPrice(10.01), 20);
  assert.equal(roundUpListingPrice(71.5), 80);
});
test("rateTable gives SGD and MYR per USD", () => {
  const t = rateTable(rates);
  assert.ok(Math.abs(t.sgdPerUsd - 1.28) < 1e-9);
  assert.ok(Math.abs(t.myrPerUsd - 4) < 1e-9);
});
test("convertFromUsd derives SGD (main) and MYR from the USD price", () => {
  assert.deepEqual(convertFromUsd(100, rates), { sgd: 130, myr: 400 });
  assert.deepEqual(convertFromUsd(5, rates), { sgd: 7, myr: 20 });
});
test("convertFromUsd returns null for blank, zero, negative or missing rates", () => {
  assert.equal(convertFromUsd("", rates), null);
  assert.equal(convertFromUsd(0, rates), null);
  assert.equal(convertFromUsd(-3, rates), null);
  assert.equal(convertFromUsd(10, null), null);
  assert.equal(convertFromUsd(10, { usdPerMyr: 0, sgdPerMyr: 0.3 }), null);
});
