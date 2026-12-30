/** The "Category" quick filters on the shop pages, in the order they are shown. */
export const QUICK_FILTERS = Object.freeze([
  { value: "all", desktop: "All", mobile: "All" },
  { value: "graded", desktop: "Slabs", mobile: "Slabs" },
  { value: "raw", desktop: "Raw", mobile: "Raw" },
  { value: "sealed", desktop: "Sealed", mobile: "Sealed" },
  { value: "championship", desktop: "Championship", mobile: "Champ" },
  { value: "vintage", desktop: "Vintage", mobile: "Vintage" },
  { value: "midera", desktop: "Mid-Era", mobile: "Mid-Era" },
  { value: "trending", desktop: "🔥 Trending", mobile: "Trending" }
]);

// "new" has no button of its own but is still a valid link target.
export const QUICK_VALUES = Object.freeze(["all", "new", ...QUICK_FILTERS.map(f => f.value).filter(v => v !== "all")]);

const LABELS = { graded: "Slabs", raw: "Raw", sealed: "Sealed", championship: "Championship", vintage: "Vintage", midera: "Mid-Era", trending: "Trending" };
export const quickLabel = value => LABELS[value] || value;

/** True unless the active filter is the Mid-Era one and the card is from another era. */
export function matchesEraQuick(quick, card) {
  return quick !== "midera" || card?.era === "Mid-Era";
}
