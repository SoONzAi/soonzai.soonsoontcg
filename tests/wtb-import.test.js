import test from "node:test";
import assert from "node:assert/strict";
import { wtbChanges } from "../src/services/wtb-import.js";

const WTB = "https://soonzai.github.io/soonzai.soonsoontcg/assets/wtb/";
const row = o => ({ price_sgd: 240, price_myr: 800, price_usd: 180, era: "Modern", images: [WTB + "10.jpg"], ...o });

test("nothing changes when price, picture and era already match", () => {
  assert.equal(wtbChanges(row(), row()), null);
});
test("a different price is refreshed with its converted prices", () => {
  const p = wtbChanges(row({ price_sgd: 200 }), row({ price_sgd: 240, price_myr: 801, price_usd: 181 }));
  assert.deepEqual(p, { price_sgd: 240, price_myr: 801, price_usd: 181, price: 181 });
});
test("a swapped spreadsheet picture replaces the old one", () => {
  const p = wtbChanges(row({ images: [WTB + "9.jpg"] }), row({ images: [WTB + "10.jpg"] }));
  assert.deepEqual(p, { images: [WTB + "10.jpg"] });
});
test("a picture the owner uploaded is never replaced", () => {
  assert.equal(wtbChanges(row({ images: ["https://example.supabase.co/storage/v1/object/public/cards/mine.jpg"] }), row({ images: [WTB + "10.jpg"] })), null);
});
test("a card with no picture gets the spreadsheet one", () => {
  assert.deepEqual(wtbChanges(row({ images: [] }), row({ images: [WTB + "10.jpg"] })), { images: [WTB + "10.jpg"] });
});
test("era is refreshed when the spreadsheet has a different one", () => {
  assert.deepEqual(wtbChanges(row({ era: "Modern" }), row({ era: "Mid-Era" })), { era: "Mid-Era" });
});

test("keepPrices: a different spreadsheet price is NOT written over the owner's price", () => {
  assert.equal(wtbChanges(row({ price_sgd: 200 }), row({ price_sgd: 240 }), { keepPrices: true }), null);
});
test("keepPrices: picture and era still refresh, the price is left out of the change", () => {
  const p = wtbChanges(row({ price_sgd: 200, images: [WTB + "9.jpg"], era: "Modern" }), row({ price_sgd: 240, images: [WTB + "10.jpg"], era: "Mid-Era" }), { keepPrices: true });
  assert.deepEqual(p, { images: [WTB + "10.jpg"], era: "Mid-Era" });
});
test("keepPrices off (the default) still updates the price", () => {
  assert.equal(wtbChanges(row({ price_sgd: 200 }), row({ price_sgd: 240 }), { keepPrices: false }).price_sgd, 240);
});

import { isPriceUpdateRow } from "../src/services/wtb-import.js";
test("a CSV row marked Y / Yes / 1 / TRUE in the Update Price column forces its price update", () => {
  for (const v of ["Y", "y", "Yes", "YES", " 1 ", "true", "TRUE", "update"]) assert.equal(isPriceUpdateRow({ "Update Price": v }), true, v);
});
test("blank, N, 0 or a missing column does not", () => {
  for (const row of [{}, { "Update Price": "" }, { "Update Price": "N" }, { "Update Price": "no" }, { "Update Price": "0" }, { "Update Price": "false" }, { "Update Price": undefined }]) assert.equal(isPriceUpdateRow(row), false, JSON.stringify(row));
  assert.equal(isPriceUpdateRow(null), false);
});
