import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const SKIP = new Set(["node_modules", ".git", "tests", ".superpowers"]);
const EXT = new Set([".html", ".js", ".css", ".json", ".xml", ".sql", ".txt", ".md", ".webmanifest"]);
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXT.has(extname(p))) out.push(p);
  }
  return out;
}
test("owner phone number is not shipped anywhere", () => {
  const bad = walk(".").filter(f => /6587539837|8753 9837|wa\.me\/65/.test(readFileSync(f, "utf8")));
  assert.deepEqual(bad, []);
});
