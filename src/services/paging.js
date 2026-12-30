/**
 * The server returns at most 1000 rows per request, so a bigger table has to be read page by page.
 * fetchPage(from, to) must return { data, error } for rows from..to inclusive.
 * Any error is returned as-is: a half-loaded list must never look complete.
 */
export async function fetchAllPages(fetchPage, pageSize = 1000) {
  const all = [];
  for (let from = 0; ; from += pageSize) {
    const res = await fetchPage(from, from + pageSize - 1);
    if (res?.error) return { data: null, error: res.error };
    const page = Array.isArray(res?.data) ? res.data : [];
    all.push(...page);
    if (page.length < pageSize) break;
  }
  return { data: all, error: null };
}
