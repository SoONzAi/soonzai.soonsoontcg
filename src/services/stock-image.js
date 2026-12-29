// Stock picture lookup for single cards (TCGdex). Pure matching helpers plus a finder whose
// network access (fetchJson) is injected, so the logic is testable and reusable.

export const TCGDEX = "https://api.tcgdex.net/v2";
export const ASSETS = "https://assets.tcgdex.net";

export const nameKey = s => String(s || "").toLowerCase().replace(/\s*[\(\[].*?[\)\]]/g, "").replace(/[^a-z0-9]/g, "");

// "025/165" -> { localId: "025", total: "165", variants: ["025", "25"] }; set cards use different zero padding.
export function parseCardCode(code) {
  const raw = String(code || "").trim().toUpperCase();
  if (!raw) return null;
  const [a, b] = raw.split("/");
  const localId = String(a || "").trim();
  if (!localId) return null;
  const stripped = localId.replace(/^0+(?=\d)/, "");
  const variants = [localId];
  const add = v => { if (v && !variants.includes(v)) variants.push(v); };
  add(stripped);
  if (/^\d+$/.test(stripped)) { add(stripped.padStart(3, "0")); add(stripped.padStart(2, "0")); }
  return { localId, total: String(b || "").trim(), variants };
}

// Pick the one card that is clearly the listing. Never guesses between different pictures.
export function chooseHit(card, hits) {
  const want = nameKey(card?.name);
  if (!want) return null;
  const named = (hits || []).filter(c => c?.image && (nameKey(c.name) && (want.includes(nameKey(c.name)) || nameKey(c.name).includes(want))));
  if (named.length <= 1) return named[0] || null;
  // "Kingdra" must not be mistaken for "Kingdra ex": an exact name wins over a name that merely contains it.
  const exact = named.filter(c => nameKey(c.name) === want);
  if (exact.length === 1) return exact[0];
  if (exact.length > 1) named.splice(0, named.length, ...exact);
  const wantSet = nameKey(card?.set || card?.series || "");
  if (wantSet) {
    const bySet = named.filter(c => { const s = nameKey(c.set?.name); return s && (wantSet.includes(s) || s.includes(wantSet)); });
    if (bySet.length === 1) return bySet[0];
  }
  return new Set(named.map(c => c.image)).size === 1 ? named[0] : null;
}

// Searches without a set total can collide across sets, so the set name must agree (when the listing has one).
export function filterBySet(card, hits) {
  const want = nameKey(card?.set || card?.series || "");
  if (!want) return hits;
  // Promo sets are named differently everywhere ("SV Promos" / "Scarlet & Violet Black Star Promos").
  const promo = want.includes("promo");
  return hits.filter(c => { const s = nameKey(c.set?.name); return s && (want.includes(s) || s.includes(want) || (promo && s.includes("promo"))); });
}

// One Piece cards come from optcgapi.com (open CORS, looked up by card code such as OP13-007).
export const OPTCG = "https://optcgapi.com/api";
export const isOnePiece = card => /one\s*piece/i.test(String(card?.game || ""));
export function onePieceCode(code) {
  const c = String(code || "").trim().toUpperCase();
  return /^([A-Z]{1,3}\d{2}-\d{3}|P-\d{3})$/.test(c) ? c : "";
}
export const onePieceEndpoint = code => `${OPTCG}/${code.startsWith("P-") ? "promos" : "sets"}/card/${encodeURIComponent(code)}/`;
// Promo numbers can map to several cards, so the listing and the candidate must share a distinctive word.
const GENERIC_WORDS = new Set(["premium", "card", "collection", "anniversary", "tournament", "edition", "live", "action", "parallel", "promo"]);
const nameWords = n => String(n || "").toLowerCase().replace(/\([^)]*\)|\[[^\]]*\]/g, " ").split(/[^a-z]+/).filter(w => w.length >= 4 && !GENERIC_WORDS.has(w));
export function sharesNameWord(a, b) {
  const wb = new Set(nameWords(b));
  return nameWords(a).some(w => wb.has(w));
}
export function chooseOnePieceImage(card, code, entries) {
  const list = Array.isArray(entries) ? entries.filter(e => e?.card_image) : [];
  if (!list.length) return "";
  const wantParallel = /parallel|alt/i.test(String(card?.name || ""));
  const isParallel = e => /_p\d/i.test(String(e.card_image_id || ""));
  const base = list.find(e => String(e.card_image_id || "").toUpperCase() === code);
  const parallel = list.find(isParallel);
  return ((wantParallel && parallel) || base || list[0]).card_image;
}

const IGNORED_NAME_WORDS = /^(ex|gx|v|vmax|vstar|mega|radiant|shining|dark|light|team|rocket)$/;

export function createStockImageFinder({ fetchJson, checkImage }) {
  const sets = {};
  const jaNames = {};

  async function pokemonJaName(name) {
    const words = String(name || "").toLowerCase().replace(/'s\b/g, "").split(/[^a-z0-9-]+/);
    for (const w of words) {
      if (!w || /^\d+$/.test(w) || IGNORED_NAME_WORDS.test(w)) continue;
      if (!(w in jaNames)) {
        const s = await fetchJson(`https://pokeapi.co/api/v2/pokemon-species/${w}`);
        jaNames[w] = (s?.names || []).find(n => n.language?.name === "ja-hrkt" || n.language?.name === "ja")?.name || "";
      }
      if (jaNames[w]) return jaNames[w];
    }
    return "";
  }

  // TCGdex lists many newer cards without an image field, but the picture file still exists at a fixed address.
  const setInfo = {};
  async function ensureImage(c, lang, setId) {
    if (!c || c.image) return c;
    const id = setId || c.set?.id || String(c.id || "").replace(/-[^-]+$/, "");
    if (!id || !c.localId) return null;
    const key = `${lang}/${id}`;
    setInfo[key] = setInfo[key] || fetchJson(`${TCGDEX}/${lang}/sets/${encodeURIComponent(id)}`);
    const serie = (await setInfo[key])?.serie?.id;
    if (!serie) return null;
    const image = `${ASSETS}/${lang}/${serie}/${id}/${c.localId}`;
    // The newest sets have no picture file yet: only use the address if it really loads.
    if (checkImage && !(await checkImage(`${image}/high.webp`))) return null;
    return { ...c, image };
  }

  async function lookup(card, lang) {
    const code = parseCardCode(card.card_code);
    if (!code) return "";
    let hits = [];

    // 1. Sets that have this many cards, then the card inside each set.
    if (/^\d+$/.test(code.total)) {
      sets[lang] = sets[lang] || fetchJson(`${TCGDEX}/${lang}/sets`);
      const matching = ((await sets[lang]) || []).filter(s => s.cardCount?.official === Number(code.total));
      const found = await Promise.all(matching.map(async s => {
        for (const id of code.variants) {
          const c = await fetchJson(`${TCGDEX}/${lang}/sets/${s.id}/${encodeURIComponent(id)}`);
          if (c) { const withImage = await ensureImage(c, lang, s.id); if (withImage) return withImage; }
        }
        return null;
      }));
      hits = found.filter(Boolean);
    }

    // 2. No usable set total (promos, "112", "SWSH001") or nothing found: search by number + name word.
    // Japanese names cannot be compared with the English listing name, so a set hit there is trusted as-is.
    if (hits.length === 0 || (lang === "en" && !chooseHit(card, hits))) {
      let words = String(card.name || "").split(/[^A-Za-z0-9'-]+/).filter(w => w.length > 2 && !IGNORED_NAME_WORDS.test(w.toLowerCase()));
      if (lang === "ja") words = [await pokemonJaName(card.name)].filter(Boolean);
      const search = [];
      for (const w of words.slice(0, 2)) {
        for (const id of code.variants.slice(0, 2)) {
          const r = await fetchJson(`${TCGDEX}/${lang}/cards?localId=${encodeURIComponent(id)}&name=${encodeURIComponent(w)}`);
          // the search matches numbers loosely ("8" also returns 18 and 080), so keep only the exact number
          if (Array.isArray(r)) {
            const exact = r.filter(c => c && code.variants.includes(String(c.localId).toUpperCase()));
            search.push(...(await Promise.all(exact.map(c => ensureImage(c, lang)))).filter(Boolean));
          }
        }
        if (search.length) break;
      }
      if (search.length) hits = hits.concat(search);
    }
    hits = [...new Map(hits.map(c => [c.image, c])).values()];
    if (!/^\d+$/.test(code.total) && hits.length) {
      hits = await Promise.all(hits.map(async c => (c.set ? c : { ...c, set: (await fetchJson(`${TCGDEX}/${lang}/cards/${encodeURIComponent(c.id)}`))?.set })));
      hits = filterBySet(card, hits);
    }

    // A Japanese hit must be the same Pokemon: sets of the same size share card numbers (S12 and SV10 both have 98).
    if (lang === "ja" && hits.length >= 1) {
      const jaName = await pokemonJaName(card.name);
      if (jaName) hits = hits.filter(c => String(c.name || "").includes(jaName));
    }
    const hit = lang === "ja" && hits.length === 1 && !chooseHit(card, hits) ? hits[0] : chooseHit(card, hits);
    return hit ? `${hit.image}/high.webp` : "";
  }

  async function lookupOnePiece(card) {
    const code = onePieceCode(card.card_code);
    if (!code) return "";
    let entries = await fetchJson(onePieceEndpoint(code));
    if (code.startsWith("P-") && Array.isArray(entries)) entries = entries.filter(e => sharesNameWord(card.name, e.card_name));
    return chooseOnePieceImage(card, code, entries);
  }

  // Collectr sometimes omits "(JP)", so the other language is tried too.
  async function findStockImage(card) {
    if (isOnePiece(card)) return lookupOnePiece(card);
    const first = card.language === "JP" ? "ja" : "en";
    const url = (await lookup(card, first)) || (await lookup(card, first === "ja" ? "en" : "ja"));
    return url;
  }

  return { findStockImage, lookup };
}
