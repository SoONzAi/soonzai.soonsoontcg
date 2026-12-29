import { isSealedFormat } from "./sealed.js";

const STOP = new Set(["pokemon", "pokémon", "tcg", "the"]);

export const tcgplayerImageUrl = productId => `https://tcgplayer-cdn.tcgplayer.com/product/${productId}_in_1000x1000.jpg`;

export function normalizeSealedName(name) {
  return String(name ?? "").toLowerCase().replace(/[^a-z0-9\u00c0-\u024f]+/g, " ").split(" ").filter(w => w && !STOP.has(w)).join(" ");
}

const tokens = s => new Set(normalizeSealedName(s).split(" ").filter(Boolean));

function overlap(queryTokens, text) {
  if (!queryTokens.size) return 0;
  const t = tokens(text);
  let hit = 0;
  for (const w of queryTokens) if (t.has(w)) hit++;
  return hit / queryTokens.size;
}

const TYPE_WORDS = ["box", "pack", "packs", "etb", "trainer", "tin", "bundle", "collection", "display", "case", "blister"];

export function matchSealedProduct(query, products) {
  const q = tokens(query);
  const qTypes = TYPE_WORDS.filter(w => q.has(w));
  let best = null, bestScore = 0, bestExtra = Infinity;
  for (const p of products || []) {
    if (qTypes.length && !qTypes.every(w => tokens(p.name).has(w))) continue;
    const score = overlap(q, p.name);
    const extra = tokens(p.name).size - q.size;
    if (score > bestScore || (score === bestScore && extra < bestExtra)) { best = p; bestScore = score; bestExtra = extra; }
  }
  return best && bestScore >= 0.6 ? { productId: best.productId, name: best.name } : null;
}

// index rows: {productId, name, groupName}. Prefer products from the matching set, then fall back to all.
async function findSealed(card, loadSealedIndex) {
  const category = /one\s*piece/i.test(String(card.game || "")) ? 68 : (String(card.language || "").toUpperCase() === "JP" ? 85 : 3);
  const index = (await loadSealedIndex(category)) || [];
  const setTokens = tokens(card.set || card.series || "");
  const inSet = setTokens.size ? index.filter(p => overlap(setTokens, p.groupName) >= 0.6) : [];
  const m = matchSealedProduct(card.name, inSet) || matchSealedProduct(card.name, index);
  return m ? tcgplayerImageUrl(m.productId) : "";
}

// Boxes, decks and packs are sometimes stored as Raw with no card number.
const SEALED_NAME = /\b(booster|box|deck|collection|tin|bundle|pack|blister|case|display|premium file|starter)\b/i;
export function looksSealed(card) {
  return !String(card?.card_code || "").trim() && SEALED_NAME.test(String(card?.name || ""));
}

export async function findPictureForCard(card, deps) {
  try {
    if (isSealedFormat(card?.format) || looksSealed(card)) return await findSealed(card, deps.loadSealedIndex);
    return (await deps.findStockImage(card)) || "";
  } catch { return ""; }
}
