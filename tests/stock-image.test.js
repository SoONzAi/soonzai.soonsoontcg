import test from "node:test";
import assert from "node:assert/strict";
import { parseCardCode, nameKey, chooseHit } from "../src/services/stock-image.js";

test("parseCardCode splits number and set total and offers id variants", () => {
  const p = parseCardCode("025/165");
  assert.equal(p.total, "165");
  assert.deepEqual(p.variants, ["025", "25"]);
  const q = parseCardCode("6/105");
  assert.deepEqual(q.variants, ["6", "006", "06"]);
  assert.equal(parseCardCode("SWSH001").total, "");
  assert.deepEqual(parseCardCode("SWSH001").variants, ["SWSH001"]);
  assert.equal(parseCardCode(""), null);
  assert.equal(parseCardCode("  "), null);
});
test("nameKey ignores case, brackets and punctuation", () => {
  assert.equal(nameKey("MEWTWO VSTAR (79) (SECRET)"), "mewtwovstar");
  assert.equal(nameKey("Mr. Mime [Reverse]"), "mrmime");
});
test("chooseHit prefers the only name match", () => {
  const hits = [{ name: "Pikachu", image: "a" }, { name: "Raichu", image: "b" }];
  assert.equal(chooseHit({ name: "PIKACHU" }, hits).image, "a");
});
test("chooseHit breaks a tie on set name and refuses real ambiguity", () => {
  const hits = [
    { name: "Pikachu", image: "a", set: { name: "151" } },
    { name: "Pikachu", image: "b", set: { name: "Celebrations" } }
  ];
  assert.equal(chooseHit({ name: "Pikachu", set: "Celebrations" }, hits).image, "b");
  assert.equal(chooseHit({ name: "Pikachu", set: "" }, hits), null);
});
test("chooseHit accepts duplicates that share the same picture", () => {
  const hits = [{ name: "Mew ex", image: "same" }, { name: "Mew ex", image: "same" }];
  assert.equal(chooseHit({ name: "Mew ex" }, hits).image, "same");
});
test("chooseHit returns null for no match", () => {
  assert.equal(chooseHit({ name: "Pikachu" }, [{ name: "Mew", image: "a" }]), null);
  assert.equal(chooseHit({ name: "" }, [{ name: "Mew", image: "a" }]), null);
});

test("chooseHit prefers the exact name over a longer name that contains it", () => {
  const hits = [{ name: "Kingdra", image: "a" }, { name: "Kingdra ex", image: "b" }];
  assert.equal(chooseHit({ name: "KINGDRA" }, hits).image, "a");
  assert.equal(chooseHit({ name: "Kingdra ex" }, hits).image, "b");
});

test("lookup finds a card once even when the set lookup and the search both return it", async () => {
  const { createStockImageFinder } = await import("../src/services/stock-image.js");
  const card = { id: "S12a-209", localId: "209", name: "メリープ", image: "https://img/ja/S/S12a/209" };
  const fetchJson = async url => {
    if (url.endsWith("/ja/sets")) return [{ id: "S12a", cardCount: { official: 172 } }];
    if (url.includes("/ja/sets/S12a/209")) return card;
    if (url.includes("pokemon-species/mareep")) return { names: [{ language: { name: "ja-hrkt" }, name: "メリープ" }] };
    if (url.includes("/ja/cards?localId=209")) return [card];
    return null;
  };
  const finder = createStockImageFinder({ fetchJson });
  assert.equal(await finder.findStockImage({ name: "MAREEP", card_code: "209/172", language: "JP" }), "https://img/ja/S/S12a/209/high.webp");
});

test("filterBySet keeps only candidates from the listing's set, and keeps all when the set is unknown", async () => {
  const { filterBySet } = await import("../src/services/stock-image.js");
  const hits = [{ name: "Kingdra", image: "a", set: { name: "Neo Genesis" } }, { name: "Kingdra", image: "b", set: { name: "Dragon Frontiers" } }];
  assert.deepEqual(filterBySet({ set: "Neo Genesis" }, hits).map(h => h.image), ["a"]);
  assert.deepEqual(filterBySet({ set: "Base Set (Japanese)" }, hits), []);
  assert.equal(filterBySet({ set: "" }, hits).length, 2);
});

test("filterBySet treats differently named promo sets as the same", async () => {
  const { filterBySet } = await import("../src/services/stock-image.js");
  const hits = [{ name: "Pikachu", image: "a", set: { name: "Scarlet & Violet Black Star Promos" } }];
  assert.equal(filterBySet({ set: "SV Promos" }, hits).length, 1);
  assert.equal(filterBySet({ set: "XY Promos" }, [{ name: "x", image: "b", set: { name: "Base Set" } }]).length, 0);
});

import { isOnePiece, onePieceCode, chooseOnePieceImage } from "../src/services/stock-image.js";

test("isOnePiece recognises the game labels used in the inventory", () => {
  assert.equal(isOnePiece({ game: "One Piece" }), true);
  assert.equal(isOnePiece({ game: "One Piece Card Game" }), true);
  assert.equal(isOnePiece({ game: "Pokémon" }), false);
});
test("onePieceCode accepts set and promo codes only", () => {
  assert.equal(onePieceCode("op13-007"), "OP13-007");
  assert.equal(onePieceCode(" ST01-012 "), "ST01-012");
  assert.equal(onePieceCode("EB01-006"), "EB01-006");
  assert.equal(onePieceCode("P-041"), "P-041");
  assert.equal(onePieceCode("025/165"), "");
  assert.equal(onePieceCode(""), "");
});
test("chooseOnePieceImage uses the base art, or the parallel art when the listing says parallel", () => {
  const entries = [
    { card_image_id: "OP09-119", card_image: "https://x/OP09-119.jpg" },
    { card_image_id: "OP09-119_p1", card_image: "https://x/OP09-119_p1.jpg" }
  ];
  assert.equal(chooseOnePieceImage({ name: "MONKEY.D.LUFFY" }, "OP09-119", entries), "https://x/OP09-119.jpg");
  assert.equal(chooseOnePieceImage({ name: "MONKEY.D.LUFFY (PARALLEL)" }, "OP09-119", entries), "https://x/OP09-119_p1.jpg");
  assert.equal(chooseOnePieceImage({ name: "X (PARALLEL)" }, "OP09-119", [entries[0]]), "https://x/OP09-119.jpg");
  assert.equal(chooseOnePieceImage({ name: "X" }, "OP09-119", []), "");
  assert.equal(chooseOnePieceImage({ name: "X" }, "OP09-119", null), "");
});

import { onePieceEndpoint, sharesNameWord } from "../src/services/stock-image.js";
test("promo codes use the promos endpoint, set codes the sets endpoint", () => {
  assert.equal(onePieceEndpoint("P-037"), "https://optcgapi.com/api/promos/card/P-037/");
  assert.equal(onePieceEndpoint("OP13-007"), "https://optcgapi.com/api/sets/card/OP13-007/");
});
test("sharesNameWord needs a real shared word", () => {
  assert.equal(sharesNameWord("MONKEY.D.LUFFY (037) (1ST ANNIVERSARY TOURNAMENT)", "Monkey.D.Luffy (037) (1st Anniversary Tournament)"), true);
  assert.equal(sharesNameWord("SHANKS (PREMIUM CARD COLLECTION)", "Usopp (Premium Card Collection)"), false);
  assert.equal(sharesNameWord("", "Luffy"), false);
});

test("Japanese card: a same-size set with a different card is rejected, and a card with no image field gets its picture address built", async () => {
  const { createStockImageFinder } = await import("../src/services/stock-image.js");
  const data = {
    "https://api.tcgdex.net/v2/ja/sets": [{ id: "S12", cardCount: { official: 98 } }, { id: "SV10", cardCount: { official: 98 } }],
    "https://api.tcgdex.net/v2/ja/sets/S12/125": { id: "S12-125", localId: "125", name: "大口の沼", image: "https://assets.tcgdex.net/ja/S/S12/125", set: { id: "S12", name: "パラダイムトリガー" } },
    "https://api.tcgdex.net/v2/ja/sets/SV10/125": { id: "SV10-125", localId: "125", name: "ロケット団のミュウツーex", set: { id: "SV10", name: "ロケット団の栄光" } },
    "https://api.tcgdex.net/v2/ja/sets/SV10": { id: "SV10", serie: { id: "SV" } },
    "https://api.tcgdex.net/v2/ja/sets/S12": { id: "S12", serie: { id: "S" } },
    "https://pokeapi.co/api/v2/pokemon-species/mewtwo": { names: [{ language: { name: "ja-hrkt" }, name: "ミュウツー" }] }
  };
  const finder = createStockImageFinder({ fetchJson: async url => data[url] ?? null });
  const card = { name: "TEAM ROCKET'S MEWTWO EX", card_code: "125/098", language: "JP", series: "Glory Of Team Rocket", game: "Pokemon" };
  assert.equal(await finder.findStockImage(card), "https://assets.tcgdex.net/ja/SV/SV10/125/high.webp");
});

test("a built picture address that does not load is not used", async () => {
  const { createStockImageFinder } = await import("../src/services/stock-image.js");
  const data = {
    "https://api.tcgdex.net/v2/ja/sets": [{ id: "M5", cardCount: { official: 81 } }],
    "https://api.tcgdex.net/v2/ja/sets/M5/084": { id: "M5-084", localId: "084", name: "ヒトカゲ", set: { id: "M5", name: "x" } },
    "https://api.tcgdex.net/v2/ja/sets/M5": { id: "M5", serie: { id: "M" } },
    "https://pokeapi.co/api/v2/pokemon-species/charmander": { names: [{ language: { name: "ja-hrkt" }, name: "ヒトカゲ" }] }
  };
  const card = { name: "CHARMANDER", card_code: "084/081", language: "JP", game: "Pokemon" };
  const missing = createStockImageFinder({ fetchJson: async u => data[u] ?? null, checkImage: async () => false });
  assert.equal(await missing.findStockImage(card), "");
  const present = createStockImageFinder({ fetchJson: async u => data[u] ?? null, checkImage: async () => true });
  assert.equal(await present.findStockImage(card), "https://assets.tcgdex.net/ja/M/M5/084/high.webp");
});
