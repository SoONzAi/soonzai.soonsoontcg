import test from "node:test";
import assert from "node:assert/strict";
import { SEALED_PRODUCT_TYPES, isSealedFormat } from "../src/services/sealed.js";

test("isSealedFormat is case-insensitive", () => {
  assert.equal(isSealedFormat("Sealed"), true);
  assert.equal(isSealedFormat("sealed"), true);
  assert.equal(isSealedFormat("Raw"), false);
  assert.equal(isSealedFormat(undefined), false);
});
test("product types include box and special collection", () => {
  assert.ok(SEALED_PRODUCT_TYPES.includes("Booster Box"));
  assert.ok(SEALED_PRODUCT_TYPES.includes("Special Collection"));
});
