/** Era tags used by the inventory filter: Vintage / Mid-Era / Modern, worked out from the set's release date. */
import { nameKey } from "./stock-image.js?v=2026-12-30-v06";

export const VINTAGE_ENDS = "2003-03-01";  // up to the end of e-Series (ADV starts March 2003)
export const MODERN_STARTS = "2016-11-01"; // Sun & Moon onwards

export function eraFromDate(iso) {
  const t = Date.parse(String(iso || "").slice(0, 10)); // calendar date only, so the timezone cannot move it across a cut-off
  if (!Number.isFinite(t)) return "";
  if (t < Date.parse(VINTAGE_ENDS)) return "Vintage";
  return t < Date.parse(MODERN_STARTS) ? "Mid-Era" : "Modern";
}

// WOTC and e-Series sets by name: release dates are unreliable for these (reprints, and the English e-Series ran to Aug 2003).
const VINTAGE_SETS = /^(wotc promo|old back|pokemon web|pokemon vs|vending promo|gb promo|neo premium file|mcdonald's pokemon-e promo|base set.*|base expansion pack|jungle|fossil|team rocket|rocket gang strikes back|gym heroes|gym challenge|neo .*|expedition.*|aquapolis|skyridge|legendary collection|legendary \(holo, shine\) collection|pokemon e-starter deck|intro pack neo.*|southern islands|unnumbered promos \(1999\))$/i;
const MID_SETS = /^(adv expansion pack|ruby & sapphire era|ex ruby & sapphire|reviving legends|shockwave! tyranitar ex deck|black & white|black & white promo|metagross starter deck|best of game)$/i;

/** Fallback when the set is not in the catalogue: promo number suffix, or a well-known set name. */
export function eraFromHints(card) {
  const code = String(card?.card_code || "").toUpperCase();
  if (/\/(SM|S|SV|M)-P$/.test(code)) return "Modern";
  if (/\/(XY|BW|DP|L|PCG|ADV)-P$/.test(code)) return "Mid-Era";
  const series = String(card?.series || "").trim().replace(/\s*\(.*\)$/, "");
  if (VINTAGE_SETS.test(series) || VINTAGE_SETS.test(String(card?.series || "").trim())) return "Vintage";
  if (MID_SETS.test(series)) return "Mid-Era";
  return "";
}

export function eraForCard(card, groups) {
  const raw = String(card?.series || "").trim();
  // "(2025)" in the set name is the release year.
  const year = raw.match(/\((\d{4})\)/);
  if (year) return eraFromDate(`${year[1]}-06-01`);
  // Well-known old sets by name first, then promo suffixes.
  const named = eraFromHints({ series: raw, card_code: card?.card_code });
  if (named) return named;
  const want = nameKey(raw);
  if (want) {
    const strip = g => nameKey(String(g.name || "").replace(/^[^:]*:\s*/, ""));
    const exact = (groups || []).filter(g => strip(g) === want);
    if (exact.length) return eraFromDate(exact.map(g => g.publishedOn).filter(Boolean).sort()[0]);
    // Looser matches only count when every one of them points to the same era.
    const fuzzy = (groups || []).filter(g => { const have = strip(g); return have.length >= 5 && (want.includes(have) || have.includes(want)); });
    const eras = new Set(fuzzy.map(g => eraFromDate(g.publishedOn)).filter(Boolean));
    if (eras.size === 1) return [...eras][0];
  }
  return eraFromHints(card);
}
