import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const ORDER = ["carousell", "tiktok", "instagram", "youtube", "telegram", "whatsapp"];
const keyOf = href => ORDER.find((k, i) => href.includes(["carousell.sg", "tiktok.com", "instagram.com", "youtube.com", "t.me/", "wa.me/"][i]));
const read = p => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");

// The social links shown on every page, in the order the shop wants them.
function groups(html, openMarker) {
  const out = []; let from = 0;
  for (;;) {
    const i = html.indexOf(openMarker, from); if (i < 0) break;
    const start = html.indexOf(">", i) + 1, end = html.indexOf("</div>", start);
    out.push([...html.slice(start, end).matchAll(/<a\s[^>]*href="([^"]+)"/g)].map(m => keyOf(m[1])));
    from = end;
  }
  return out;
}
const index = read("index.html"), info = read("src/features/content/information.js");

for (const [name, html, marker, count] of [
  ["mobile header", index, 'class="mobile-header-social-links', 1],
  ["desktop strip", index, 'class="premium-social-strip"', 1],
  ["sidebar footer", index, 'class="header-social-links', 1],
  ["page footer", index, 'class="collect-social-links page-social-links"', 1],
  ["about page", info, 'class="about-links"', 1],
  ["contact page", info, 'class="contact-links"', 1],
]) {
  test(`social links order: ${name}`, () => {
    const g = groups(html, marker);
    assert.equal(g.length, count);
    assert.deepEqual(g[0], ORDER);
  });
}
