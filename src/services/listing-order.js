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
