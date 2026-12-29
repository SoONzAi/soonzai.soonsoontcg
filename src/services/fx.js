// Currency helpers. USD (Collectr market price) is the source; SGD is the main shop price; MYR is derived.
// Pure functions, no network.

// Never rounds down: under 10 up to a whole unit, otherwise up to the next 10 (same rule the CSV import uses).
export function roundUpListingPrice(v) {
  return v < 10 ? Math.ceil(v) : Math.ceil(v / 10) * 10;
}

// The site's rates say how much USD / SGD one MYR buys.
export function rateTable(rates) {
  const usdPerMyr = Number(rates?.usdPerMyr);
  const sgdPerMyr = Number(rates?.sgdPerMyr);
  if (!(usdPerMyr > 0) || !(sgdPerMyr > 0)) return null;
  return { sgdPerUsd: sgdPerMyr / usdPerMyr, myrPerUsd: 1 / usdPerMyr };
}

export function convertFromUsd(usd, rates) {
  const table = rateTable(rates);
  const amount = Number(usd);
  if (!table || usd === "" || usd == null || !(amount > 0)) return null;
  // Same arithmetic order the CSV import has always used, so existing prices do not drift.
  return {
    sgd: roundUpListingPrice(amount * Number(rates.sgdPerMyr) / Number(rates.usdPerMyr)),
    myr: roundUpListingPrice(amount / Number(rates.usdPerMyr))
  };
}
