// Builds assets/sealed-index.json: sealed Pokemon (3, 85) and One Piece (68) products (name + TCGplayer product id) from tcgcsv.com.
// Run: node tools/build-sealed-index.mjs   (re-run when new sets release, then commit the file)
import { writeFileSync } from "node:fs";

const UA = { "User-Agent": "SoonSoonTCG-sealed-index/1.0" };
const get = async url => { const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); };
const out = { built: new Date().toISOString().slice(0, 10), "3": [], "85": [], "68": [] };
for (const category of [3, 85, 68]) {
  const groups = (await get(`https://tcgcsv.com/tcgplayer/${category}/groups`)).results;
  for (const g of groups) {
    let products = [];
    try { products = (await get(`https://tcgcsv.com/tcgplayer/${category}/${g.groupId}/products`)).results; } catch (e) { console.warn("skip", g.name, e.message); continue; }
    for (const p of products) {
      const isCard = (p.extendedData || []).some(d => d.name === "Number");
      if (!isCard) out[category].push({ id: p.productId, n: p.name, g: g.name });
    }
  }
  console.log(category, out[category].length, "sealed products");
}
writeFileSync(new URL("../assets/sealed-index.json", import.meta.url), JSON.stringify(out));
