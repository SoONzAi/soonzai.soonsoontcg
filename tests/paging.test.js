import test from "node:test";
import assert from "node:assert/strict";
import { fetchAllPages } from "../src/services/paging.js";

const rows = n => Array.from({ length: n }, (_, i) => ({ id: i }));
const source = all => async (from, to) => ({ data: all.slice(from, to + 1), error: null });

test("returns every row, not just the first page", async () => {
  const { data, error } = await fetchAllPages(source(rows(2351)), 1000);
  assert.equal(error, null);
  assert.equal(data.length, 2351);
  assert.equal(data[2350].id, 2350);
});
test("an exact multiple of the page size ends cleanly", async () => {
  const { data } = await fetchAllPages(source(rows(2000)), 1000);
  assert.equal(data.length, 2000);
});
test("a small list is one request", async () => {
  let calls = 0;
  const { data } = await fetchAllPages(async (f, t) => { calls++; return { data: rows(5).slice(f, t + 1), error: null }; }, 1000);
  assert.equal(data.length, 5); assert.equal(calls, 1);
});
test("an error on any page is returned, never a half list passed off as complete", async () => {
  const flaky = async (from) => (from === 0 ? { data: rows(1000), error: null } : { data: null, error: new Error("boom") });
  const res = await fetchAllPages(flaky, 1000);
  assert.ok(res.error); assert.equal(res.data, null);
});
test("passes through the first page's shape when nothing is returned", async () => {
  const { data, error } = await fetchAllPages(async () => ({ data: [], error: null }), 1000);
  assert.deepEqual(data, []); assert.equal(error, null);
});
