import test from "node:test";
import assert from "node:assert/strict";
import { pickProduct, productImageUrl } from "../src/services/tcgplayer-picture.js";

const groups = [{ groupId: 1, name: "M5: Abyss Eye" }, { groupId: 2, name: "SV10: Glory of Team Rocket" }];
const prod = (productId, name, number, groupId) => ({ productId, name, groupId, extendedData: [{ name: "Number", value: number }] });
const products = {
  1: [prod(10, "Goldeen - 084/081", "084/081", 1), prod(11, "Goldeen - 012/081", "012/081", 1)],
  2: [prod(20, "Team Rocket's Mewtwo ex - 125/098", "125/098", 2), prod(21, "Team Rocket's Mewtwo ex - 125/098 (Master Ball)", "125/098", 2)]
};

test("matches by set, card number and name", () => {
  const p = pickProduct({ name: "GOLDEEN", card_code: "084/081", series: "Abyss Eye" }, groups, products);
  assert.equal(p.productId, 10);
});
test("prefers the plain print unless the listing says Master Ball", () => {
  const plain = pickProduct({ name: "TEAM ROCKET'S MEWTWO EX", card_code: "125/098", series: "Glory Of Team Rocket" }, groups, products);
  assert.equal(plain.productId, 20);
  const mb = pickProduct({ name: "TEAM ROCKET'S MEWTWO EX (MASTER BALL PATTERN)", card_code: "125/098", series: "Glory Of Team Rocket" }, groups, products);
  assert.equal(mb.productId, 21);
});
test("no match when the set differs, the number differs, or the name differs", () => {
  assert.equal(pickProduct({ name: "GOLDEEN", card_code: "084/081", series: "Glory Of Team Rocket" }, groups, products), null);
  assert.equal(pickProduct({ name: "GOLDEEN", card_code: "085/081", series: "Abyss Eye" }, groups, products), null);
  assert.equal(pickProduct({ name: "SEAKING", card_code: "084/081", series: "Abyss Eye" }, groups, products), null);
});
test("productImageUrl is the large TCGplayer picture", () => {
  assert.equal(productImageUrl(695065), "https://tcgplayer-cdn.tcgplayer.com/product/695065_in_1000x1000.jpg");
});

test("a listing named without its ex/GX suffix still finds the card, but only when the number matches", () => {
  const g = [{ groupId: 5, name: "M1S: Mega Symphonia" }];
  const p = { 5: [prod(30, "Mega Gardevoir ex - 087/063", "087/063", 5), prod(31, "Nincada - 007/063", "007/063", 5)] };
  assert.equal(pickProduct({ name: "MEGA GARDEVOIR", card_code: "087/063", series: "Mega Symphonia" }, g, p).productId, 30);
  assert.equal(pickProduct({ name: "MEGA GARDEVOIR", card_code: "007/063", series: "Mega Symphonia" }, g, p), null);
});
