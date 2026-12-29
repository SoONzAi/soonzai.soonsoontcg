export const SEALED_PRODUCT_TYPES = Object.freeze(["Booster Box","Booster Pack","Elite Trainer Box","Special Collection","Tin","Bundle","Other"]);
export function isSealedFormat(format){ return String(format ?? "").trim().toLowerCase() === "sealed"; }

// Boxes, decks and packs are sometimes imported with no card number (Collectr CSV): they must be stored as Sealed, not Raw.
export const SEALED_NAME = /\b(booster|box|deck|collection|tin|bundle|pack|blister|case|display|premium file|starter)\b/i;
export function looksSealed(card) {
  return !String(card?.card_code || "").trim() && SEALED_NAME.test(String(card?.name || ""));
}

export function classifySealed(name) {
  const n = String(name || "").toLowerCase();
  if (/elite trainer|\betb\b/.test(n)) return "Elite Trainer Box";
  if (/booster box|booster display|\bdisplay\b|\bcase\b/.test(n)) return "Booster Box";
  if (/bundle/.test(n)) return "Bundle";
  if (/booster pack|\bpack\b/.test(n)) return "Booster Pack";
  if (/\btin\b/.test(n)) return "Tin";
  if (/collection|premium file/.test(n)) return "Special Collection";
  return "Other";
}

/** The fields a sealed listing is stored with (format Sealed, condition SEALED, product type in rarity), or null. */
export function sealedFields(card) {
  return looksSealed(card) ? { format: "Sealed", condition: "SEALED", rarity: classifySealed(card.name) } : null;
}
