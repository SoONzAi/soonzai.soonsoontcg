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
