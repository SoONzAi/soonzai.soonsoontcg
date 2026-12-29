import test from "node:test";
import assert from "node:assert/strict";
import { arrangeByPicture } from "../src/services/listing-order.js";

const withPic = id => ({ id, images: ["x.jpg"] });
const noPic = id => ({ id, images: [] });
const hasPic = c => Array.isArray(c.images) && c.images.length > 0;
const ids = l => l.map(c => c.id).join(",");

test("cards without a picture move to the bottom, order otherwise kept", () => {
  const out = arrangeByPicture([noPic("a"), withPic("b"), noPic("c"), withPic("d")], { hasPicture: hasPic });
  assert.equal(ids(out), "b,d,a,c");
});
test("hideNoPicture drops them when nobody is searching", () => {
  const out = arrangeByPicture([noPic("a"), withPic("b")], { hasPicture: hasPic, hideNoPicture: true, searching: false });
  assert.equal(ids(out), "b");
});
test("hideNoPicture keeps them (at the bottom) while searching", () => {
  const out = arrangeByPicture([noPic("a"), withPic("b")], { hasPicture: hasPic, hideNoPicture: true, searching: true });
  assert.equal(ids(out), "b,a");
});
test("does not mutate the input", () => {
  const input = [noPic("a"), withPic("b")];
  arrangeByPicture(input, { hasPicture: hasPic });
  assert.equal(ids(input), "a,b");
});

import { defaultSortFor } from "../src/services/listing-order.js";
test("WTB list opens cheapest first; other lists keep their usual default", () => {
  assert.equal(defaultSortFor("wtb"), "price-low");
  assert.equal(defaultSortFor("sold"), "recent-sold");
  assert.equal(defaultSortFor("inventory"), "custom");
  assert.equal(defaultSortFor("collection"), "custom");
  assert.equal(defaultSortFor("reserved"), "name");
});

import { prioritizeWanted, WTB_PRIORITY } from "../src/services/listing-order.js";
test("prioritizeWanted: wanted Pokemon first, each group keeps its order", () => {
  const list = [{ n: "Pikachu" }, { n: "Dark Tyranitar No.248 (JP)" }, { n: "Eevee" }, { n: "LARVITAR McDonald's" }, { n: "Tyranitar V SA" }].map((c, i) => ({ id: i, name: c.n }));
  const out = prioritizeWanted(list, ["tyranitar", "larvitar"]);
  assert.equal(out.map(c => c.id).join(","), "1,3,4,0,2");
});
test("prioritizeWanted: no words means no change, and the input is not mutated", () => {
  const list = [{ name: "A" }, { name: "B" }];
  assert.deepEqual(prioritizeWanted(list, []), list);
  const input = [{ name: "Eevee" }, { name: "Tyranitar" }]; prioritizeWanted(input, ["tyranitar"]);
  assert.equal(input[0].name, "Eevee");
});
test("the shop's priority list is Tyranitar and Larvitar", () => {
  assert.deepEqual(WTB_PRIORITY, ["tyranitar", "larvitar"]);
});
