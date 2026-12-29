/** Match a stock card to its TCGplayer catalogue product (set + card number + name) to get a clean card picture. */
import { nameKey, parseCardCode } from "./stock-image.js?v=2026-12-30-v06";

export const productImageUrl = id => `https://tcgplayer-cdn.tcgplayer.com/product/${id}_in_1000x1000.jpg`;

const numberOf = p => (p.extendedData || []).find(e => e.name === "Number")?.value || "";
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

function groupMatches(card, group) {
  const want = nameKey(card.series || card.set_name || "");
  const have = nameKey(String(group.name || "").replace(/^[^:]*:\s*/, ""));
  return !!want && !!have && (want.includes(have) || have.includes(want));
}

export function pickProduct(card, groups, productsByGroup) {
  const code = parseCardCode(card.card_code);
  if (!code) return null;
  const wantNumbers = new Set(code.variants.map(v => v.toUpperCase()));
  const wantName = nameKey(card.name);
  const masterBall = /master\s*ball/i.test(card.name || "");
  const found = [];
  for (const g of groups) {
    if (!groupMatches(card, g)) continue;
    for (const p of productsByGroup[g.groupId] || []) {
      const num = numberOf(p).split("/")[0].toUpperCase();
      if (!num || !(wantNumbers.has(num) || wantNumbers.has(num.replace(/^0+/, "")))) continue;
      const base = String(p.name || "").split(" - ")[0];
      const baseKey = nameKey(base);
      // Listings often drop the card-type suffix ("Mega Gardevoir" for "Mega Gardevoir ex").
      if (baseKey !== wantName && !["ex", "gx", "v", "vmax", "vstar"].some(sfx => baseKey === wantName + sfx)) continue;
      found.push(p);
    }
  }
  if (found.length <= 1) return found[0] || null;
  const isVariant = p => /\(/.test(String(p.name || "").split(" - ").slice(1).join(" - "));
  const wanted = found.filter(p => masterBall ? /master\s*ball/i.test(p.name) : !isVariant(p));
  return wanted[0] || found[0];
}
