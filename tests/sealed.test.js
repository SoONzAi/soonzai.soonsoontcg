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

import { classifySealed, looksSealed, sealedFields } from "../src/services/sealed.js";

test("classifySealed: product type from the name", () => {
  assert.equal(classifySealed("ABYSS EYE BOOSTER PACK"), "Booster Pack");
  assert.equal(classifySealed("FIRST PARTNER COLLECTION 2026 SERIES 3 BOOSTER PACK"), "Booster Pack");
  assert.equal(classifySealed("Scarlet & Violet Booster Box"), "Booster Box");
  assert.equal(classifySealed("Stellar Crown Booster Display"), "Booster Box");
  assert.equal(classifySealed("Prismatic Evolutions Elite Trainer Box"), "Elite Trainer Box");
  assert.equal(classifySealed("Surging Sparks Booster Bundle"), "Bundle");
  assert.equal(classifySealed("Paldea Legends Tin"), "Tin");
  assert.equal(classifySealed("PRISMATIC EVOLUTIONS SUPER PREMIUM COLLECTION"), "Special Collection");
  assert.equal(classifySealed("CHARIZARD EX SPECIAL COLLECTION"), "Special Collection");
  assert.equal(classifySealed("CHAMPION'S PATH COLLECTION [HATTERENE V]"), "Special Collection");
  assert.equal(classifySealed("DELUXE BATTLE DECK [NINETALES EX]"), "Other");
});
test("looksSealed: only listings with no card number and a product word", () => {
  assert.equal(looksSealed({ name: "ABYSS EYE BOOSTER PACK", card_code: "" }), true);
  assert.equal(looksSealed({ name: "Pikachu Collection", card_code: "001/028" }), false);
  assert.equal(looksSealed({ name: "UNOWN B", card_code: "" }), false);
});
test("sealedFields: what a sealed listing is stored as", () => {
  assert.deepEqual(sealedFields({ name: "ABYSS EYE BOOSTER PACK", card_code: "" }), { format: "Sealed", condition: "SEALED", rarity: "Booster Pack" });
  assert.equal(sealedFields({ name: "UNOWN B", card_code: "" }), null);
});
