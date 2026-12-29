import test from "node:test";
import assert from "node:assert/strict";
import { tcgplayerImageUrl, normalizeSealedName, matchSealedProduct, findPictureForCard } from "../src/services/picture-finder.js";

test("tcgplayerImageUrl", () => {
  assert.equal(tcgplayerImageUrl(613665), "https://tcgplayer-cdn.tcgplayer.com/product/613665_in_1000x1000.jpg");
});
test("normalizeSealedName", () => {
  assert.equal(normalizeSealedName("Pokémon TCG: The Surging-Sparks Booster Box!"), "surging sparks booster box");
});
test("matchSealedProduct prefers the exact product", () => {
  const products = [{ productId: 2, name: "Surging Sparks Elite Trainer Box" }, { productId: 1, name: "Surging Sparks Booster Box" }];
  assert.equal(matchSealedProduct("Surging Sparks Booster Box", products).productId, 1);
  assert.equal(matchSealedProduct("Charizard Plush Toy", products), null);
  assert.equal(matchSealedProduct("Booster Box", []), null);
});
test("findPictureForCard: sealed uses the index, raw uses stock finder, failures give empty string", async () => {
  const deps = {
    loadSealedIndex: async cat => cat === 85 ? [{ productId: 77, name: "Booster Box", groupName: "JP Set" }] : [
      { productId: 565630, name: "Surging Sparks Elite Trainer Box", groupName: "SV08: Surging Sparks" },
      { productId: 565606, name: "Surging Sparks Booster Box", groupName: "SV08: Surging Sparks" }],
    findStockImage: async () => "https://assets.tcgdex.net/x/high.webp"
  };
  const sealed = { format: "Sealed", name: "Surging Sparks Booster Box", set: "Surging Sparks", language: "EN" };
  assert.equal(await findPictureForCard(sealed, deps), tcgplayerImageUrl(565606));
  assert.equal(await findPictureForCard({ ...sealed, language: "JP", name: "Booster Box", set: "JP Set" }, deps), tcgplayerImageUrl(77));
  assert.equal(await findPictureForCard({ format: "Raw", name: "Pikachu" }, deps), "https://assets.tcgdex.net/x/high.webp");
  assert.equal(await findPictureForCard(sealed, { ...deps, loadSealedIndex: async () => { throw new Error("net"); } }), "");
  assert.equal(await findPictureForCard({ format: "Raw", name: "P" }, { ...deps, findStockImage: async () => { throw new Error("x"); } }), "");
});

test("matchSealedProduct requires the same product type (box vs pack)", () => {
  const products = [{ productId: 1, name: "Surging Sparks Booster Box" }, { productId: 2, name: "Surging Sparks Booster Bundle" }];
  assert.equal(matchSealedProduct("Surging Sparks Booster Pack", products), null);
  assert.equal(matchSealedProduct("Surging Sparks Booster Box", products).productId, 1);
});

import { looksSealed } from "../src/services/picture-finder.js";
test("looksSealed spots boxes and packs stored without a card number", () => {
  assert.equal(looksSealed({ name: "ABYSS EYE BOOSTER PACK", card_code: "" }), true);
  assert.equal(looksSealed({ name: "CHAMPION'S PATH COLLECTION [HATTERENE V]", card_code: "" }), true);
  assert.equal(looksSealed({ name: "DELUXE BATTLE DECK [NINETALES EX]" }), true);
  assert.equal(looksSealed({ name: "Pikachu", card_code: "025/165" }), false);
  assert.equal(looksSealed({ name: "Booster Box", card_code: "025/165" }), false);
  assert.equal(looksSealed({ name: "Pikachu", card_code: "" }), false);
});

test("One Piece sealed products are looked up in the One Piece category (68)", async () => {
  const asked = [];
  const deps = {
    loadSealedIndex: async category => { asked.push(category); return [{ productId: 777, name: "OP-05 Awakening of the New Era Booster Box", groupName: "OP05: Awakening of the New Era" }]; },
    findStockImage: async () => ""
  };
  const url = await findPictureForCard({ game: "One Piece", format: "Sealed", name: "Awakening of the New Era Booster Box", language: "JP" }, deps);
  assert.deepEqual(asked, [68]);
  assert.ok(url.includes("777"));
});
