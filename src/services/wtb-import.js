/** What a re-import should change on a WTB listing that already exists (price, spreadsheet picture, era), or null.
 *  keepPrices: leave the price the owner has set alone (new cards still get the spreadsheet price). */
const SHEET_PICTURE = /\/assets\/wtb\//;

export function wtbChanges(current, incoming, { keepPrices = false } = {}) {
  const patch = {};
  if (!keepPrices && incoming.price_sgd != null && Number(current.price_sgd) !== Number(incoming.price_sgd)) {
    Object.assign(patch, { price_sgd: incoming.price_sgd, price_myr: incoming.price_myr, price_usd: incoming.price_usd, price: incoming.price_usd });
  }
  const have = (current.images || [])[0] || "";
  const want = (incoming.images || [])[0] || "";
  // Only a picture that came from the spreadsheet (or none) may be replaced: never one the owner uploaded.
  if (want && want !== have && (!have || SHEET_PICTURE.test(have))) patch.images = [want];
  if (incoming.era && incoming.era !== current.era) patch.era = incoming.era;
  return Object.keys(patch).length ? patch : null;
}

/** A WTB spreadsheet row marked Y / Yes / 1 / TRUE in its "Update Price" column has its buying price forced on re-import. */
export function isPriceUpdateRow(row) {
  return /^(y|yes|1|true|update)$/i.test(String(row?.["Update Price"] ?? "").trim());
}
