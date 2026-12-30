import test from "node:test";
import assert from "node:assert/strict";
import { QUICK_FILTERS, QUICK_VALUES, quickLabel, matchesEraQuick } from "../src/services/quick-filters.js";

test("Mid-Era sits right after Vintage in the Category filters", () => {
  const values = QUICK_FILTERS.map(f => f.value);
  assert.equal(values.indexOf("midera"), values.indexOf("vintage") + 1);
  assert.deepEqual(QUICK_FILTERS.find(f => f.value === "midera"), { value: "midera", desktop: "Mid-Era", mobile: "Mid-Era" });
});
test("every filter button is an allowed value in the URL", () => {
  for (const f of QUICK_FILTERS) assert.ok(QUICK_VALUES.includes(f.value), f.value);
  assert.ok(QUICK_VALUES.includes("new"));
});
test("labels used in the active-filter chip", () => {
  assert.equal(quickLabel("midera"), "Mid-Era");
  assert.equal(quickLabel("graded"), "Slabs");
  assert.equal(quickLabel("nope"), "nope");
});
test("Mid-Era filter keeps only Mid-Era cards, and other eras are untouched by it", () => {
  assert.equal(matchesEraQuick("midera", { era: "Mid-Era" }), true);
  assert.equal(matchesEraQuick("midera", { era: "Modern" }), false);
  assert.equal(matchesEraQuick("midera", { era: "Vintage" }), false);
  assert.equal(matchesEraQuick("midera", {}), false);
  assert.equal(matchesEraQuick("graded", { era: "Modern" }), true);
});

test("Championship is no longer a Category filter, and an old link to it falls back to All", () => {
  assert.equal(QUICK_FILTERS.some(f => f.value === "championship"), false);
  assert.equal(QUICK_VALUES.includes("championship"), false);
});
