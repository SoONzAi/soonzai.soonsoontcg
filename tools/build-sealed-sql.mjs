// Finds sealed products stored as Raw (no card number, box/pack/collection in the name) and writes the SQL that stores them as Sealed.
// Usage: node tools/build-sealed-sql.mjs > 2026-12-30-v07-SEALED-FORMAT.sql   (reads the public card list; changes nothing by itself)
import fs from "fs";
import { sealedFields } from "../src/services/sealed.js";

const rt = fs.readFileSync(new URL("../src/app/production-runtime.js", import.meta.url), "utf8");
const url = rt.match(/https:\/\/[a-z0-9]+\.supabase\.co/)[0];
const key = rt.match(/(sb_publishable_[A-Za-z0-9_\-]+|eyJ[A-Za-z0-9_\-.]+)/)[1];
let cards = [], off = 0;
for (;;) {
  const r = await fetch(`${url}/rest/v1/cards?select=id,name,card_code,format,condition,rarity,availability,grading&offset=${off}&limit=1000`, { headers: { apikey: key, Authorization: "Bearer " + key } });
  const d = await r.json(); cards = cards.concat(d); if (d.length < 1000) break; off += 1000;
}
const q = s => "'" + String(s).replace(/'/g, "''") + "'";
const out = [];
for (const c of cards) {
  if (c.availability === "WTB" || c.format === "Sealed" || (c.grading || []).length) continue;
  const f = sealedFields(c);
  if (f) out.push(`update public.cards set format = ${q(f.format)}, condition = ${q(f.condition)}, rarity = ${q(f.rarity)} where id = ${q(c.id)} and format is distinct from 'Sealed'; -- ${c.name.slice(0, 60)} -> ${f.rarity}`);
}
console.log(["-- v07: sealed products stored as Sealed (format Sealed, condition SEALED, product type in rarity) so the Sealed filter finds them.",
  "-- Run in the Supabase SQL editor (owner). Safe to run twice.", `-- ${out.length} listings.`, "begin;", ...out, "commit;", ""].join("\n"));
