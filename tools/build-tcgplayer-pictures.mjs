// Writes the SQL that gives listings without a picture (or with a TCGdex picture, which can be misnumbered) the matching TCGplayer card picture.
// Usage: node tools/build-tcgplayer-pictures.mjs [skip-ids.json] > 2026-12-30-v05-TCGPLAYER-PICTURES.sql
// Reads the public card list (publishable key from src/app/production-runtime.js); changes nothing by itself.
import fs from "fs";
import { pickProduct, productImageUrl } from "../src/services/tcgplayer-picture.js";

const rt = fs.readFileSync(new URL("../src/app/production-runtime.js", import.meta.url), "utf8");
const url = rt.match(/https:\/\/[a-z0-9]+\.supabase\.co/)[0];
const key = rt.match(/(sb_publishable_[A-Za-z0-9_\-]+|eyJ[A-Za-z0-9_\-.]+)/)[1];
const skip = new Set(process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], "utf8")) : []);
const UA = { "User-Agent": "soonsoontcg-picture-builder/1.0" }; // tcgcsv asks every client to identify itself
const getJson = async u => { for (let t = 0; t < 3; t++) { try { const r = await fetch(u, { headers: UA }); if (r.ok) return await r.json(); } catch {} } return null; };

let cards = [], off = 0;
for (;;) {
  const r = await fetch(`${url}/rest/v1/cards?select=id,name,game,series,card_code,language,format,availability,images&offset=${off}&limit=1000`, { headers: { apikey: key, Authorization: "Bearer " + key } });
  const d = await r.json(); cards = cards.concat(d); if (d.length < 1000) break; off += 1000;
}
const todo = cards.filter(c => /^pok/i.test(c.game || "") && c.availability !== "WTB" && c.format !== "Sealed" && c.card_code && (!(c.images || []).length || /^https:\/\/assets\.tcgdex\.net\//.test(c.images[0])) && !skip.has(c.id));

const categoryOf = c => (c.language === "JP" ? 85 : 3);
const groupsBy = {}, productsBy = {};
for (const cat of new Set(todo.map(categoryOf))) groupsBy[cat] = (await getJson(`https://tcgcsv.com/tcgplayer/${cat}/groups`))?.results || [];
const q = s => "'" + String(s).replace(/'/g, "''") + "'";
const out = [], missed = [];
for (const c of todo) {
  const cat = categoryOf(c);
  const groups = groupsBy[cat];
  const { nameKey } = await import("../src/services/stock-image.js");
  const want = nameKey(c.series || "");
  const cand = groups.filter(g => { const h = nameKey(String(g.name).replace(/^[^:]*:\s*/, "")); return want && h && (want.includes(h) || h.includes(want)); });
  const byGroup = {};
  for (const g of cand) { const k = cat + "/" + g.groupId; productsBy[k] = productsBy[k] || ((await getJson(`https://tcgcsv.com/tcgplayer/${cat}/${g.groupId}/products`))?.results || []); byGroup[g.groupId] = productsBy[k]; }
  const p = pickProduct(c, cand, byGroup);
  if (!p) { missed.push(c); continue; }
  const img = productImageUrl(p.productId);
  const ok = await fetch(img, { method: "HEAD" }).then(r => r.ok).catch(() => false);
  if (!ok) { missed.push(c); continue; }
  out.push(`update public.cards set images = array[${q(img)}] where id = ${q(c.id)} and (coalesce(array_length(images,1),0) = 0 or images[1] like 'https://assets.tcgdex.net/%'); -- ${c.name.slice(0, 40)} ${c.card_code}`);
}
console.log(["-- v05: card pictures from TCGplayer (matched by set + card number + name; every address checked to load).",
  "-- Run in the Supabase SQL editor (owner), after v04. Each line only touches a card that has no picture or a TCGdex one.",
  `-- ${out.length} cards get a picture; ${missed.length} could not be matched and stay without one.`, "begin;", ...out, "commit;", ""].join("\n"));
console.error(`considered ${todo.length}, matched ${out.length}, missed ${missed.length}`);
fs.writeFileSync(process.env.MISSED_OUT || "/dev/null", JSON.stringify(missed.map(c => ({ id: c.id, name: c.name, code: c.card_code, series: c.series, language: c.language }))));
