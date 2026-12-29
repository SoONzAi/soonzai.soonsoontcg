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
