/**
 * Put cards that have no picture after the ones that do (keeping the existing order inside each group).
 * With hideNoPicture, those cards are left out unless the buyer is searching for something.
 */
export function arrangeByPicture(list, { hasPicture, hideNoPicture = false, searching = false } = {}) {
  const withPic = [], without = [];
  for (const card of list) (hasPicture(card) ? withPic : without).push(card);
  if (hideNoPicture && !searching) return withPic;
  return withPic.concat(without);
}

/** The sort a list opens with. The WTB list goes cheapest first: those are the cards people most often have to trade in. */
export function defaultSortFor(scope) {
  if (scope === "sold") return "recent-sold";
  if (scope === "wtb") return "price-low";
  return scope === "inventory" || scope === "collection" ? "custom" : "name";
}

// Pokemon the shop most wants to buy: they open at the top of the WTB list.
export const WTB_PRIORITY = Object.freeze(["tyranitar", "larvitar"]);

/** Cards whose name contains one of the words go first; both groups keep their existing order. */
export function prioritizeWanted(list, words) {
  const ws = (words || []).map(w => String(w).toLowerCase()).filter(Boolean);
  if (!ws.length) return list.slice();
  const first = [], rest = [];
  for (const card of list) (ws.some(w => String(card.name || "").toLowerCase().includes(w)) ? first : rest).push(card);
  return first.concat(rest);
}
