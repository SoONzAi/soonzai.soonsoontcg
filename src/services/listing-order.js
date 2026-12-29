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
