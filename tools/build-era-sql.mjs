// Works out Vintage / Mid-Era / Modern for every Pokemon listing from the set's release date (TCGplayer catalogue).
// Usage: node tools/build-era-sql.mjs > 2026-12-30-v06-ERA-TAGS.sql      (reads the public card list; changes nothing by itself)
//        node tools/build-era-sql.mjs --csv                                (also rewrites the Era column of assets/wtb.csv)
import fs from "fs";
import { eraForCard } from "../src/services/era.js";

const rt = fs.readFileSync(new URL("../src/app/production-runtime.js", import.meta.url), "utf8");
const url = rt.match(/https:\/\/[a-z0-9]+\.supabase\.co/)[0];
const key = rt.match(/(sb_publishable_[A-Za-z0-9_\-]+|eyJ[A-Za-z0-9_\-.]+)/)[1];
const UA = { "User-Agent": "soonsoontcg-era-builder/1.0" }; // tcgcsv asks every client to identify itself
const getJson = async u => { for (let t = 0; t < 3; t++) { try { const r = await fetch(u, { headers: UA }); if (r.ok) return await r.json(); } catch {} } return null; };
const groups = { 85: (await getJson("https://tcgcsv.com/tcgplayer/85/groups"))?.results || [], 3: (await getJson("https://tcgcsv.com/tcgplayer/3/groups"))?.results || [] };
const groupsFor = lang => (lang === "JP" ? groups[85] : groups[3]);

let cards = [], off = 0;
for (;;) {
  const r = await fetch(`${url}/rest/v1/cards?select=id,name,game,series,card_code,language,era&offset=${off}&limit=1000`, { headers: { apikey: key, Authorization: "Bearer " + key } });
  const d = await r.json(); cards = cards.concat(d); if (d.length < 1000) break; off += 1000;
}
const q = s => "'" + String(s).replace(/'/g, "''") + "'";
const out = [], moves = {}, unknown = {};
for (const c of cards.filter(c => /^pok/i.test(c.game || ""))) {
  const era = eraForCard(c, groupsFor(c.language)) || eraForCard(c, groupsFor(c.language === "JP" ? "ENG" : "JP"));
  if (!era) { unknown[c.series || "(no set)"] = (unknown[c.series || "(no set)"] || 0) + 1; continue; }
  if (era === c.era) continue;
  const k = `${c.era} -> ${era}`; moves[k] = (moves[k] || 0) + 1;
  out.push(`update public.cards set era = ${q(era)} where id = ${q(c.id)} and era is distinct from ${q(era)}; -- ${c.name.slice(0, 36)} | ${c.series || ""} | ${c.era} -> ${era}`);
}
console.log(["-- v06: era tags (Vintage = to e-Series, Mid-Era = ADV to XY, Modern = Sun & Moon onwards), from each set's release date.",
  "-- Run in the Supabase SQL editor (owner). Only cards whose tag changes are listed.",
  `-- ${out.length} cards change: ${Object.entries(moves).map(([k, v]) => `${k}: ${v}`).join(", ")}.`, "begin;", ...out, "commit;", ""].join("\n"));
console.error("moves", moves); console.error("unresolved sets", unknown);

if (process.argv.includes("--csv")) {
  // assets/wtb.csv: the "Set" column plays the role of the card's series.
  const parseCsv = text => { const rows = []; let row = [], cell = "", inQ = false;
    for (let i = 0; i < text.length; i++) { const ch = text[i];
      if (inQ) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') inQ = false; else cell += ch; }
      else if (ch === '"') inQ = true; else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else if (ch !== "\r") cell += ch; }
    if (cell || row.length) { row.push(cell); rows.push(row); } return rows; };
  const enc = v => (/[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);
  const rows = parseCsv(fs.readFileSync("assets/wtb.csv", "utf8")), h = rows[0];
  const iSet = h.indexOf("Set"), iEra = h.indexOf("Era"), iName = h.indexOf("Product Name"), iNum = h.indexOf("Card Number"), iCat = h.indexOf("Category");
  let changed = 0;
  for (const r of rows.slice(1)) {
    if (!/^pok/i.test(r[iCat] || "")) continue;
    const card = { series: r[iSet], card_code: r[iNum] };
    const era = eraForCard(card, groups[85]) || eraForCard(card, groups[3]);
    if (era && era !== r[iEra]) { console.error(`csv ${r[iName]} | ${r[iSet]}: ${r[iEra]} -> ${era}`); r[iEra] = era; changed++; }
  }
  fs.writeFileSync("assets/wtb.csv", rows.map(r => r.map(enc).join(",")).join("\n") + "\n");
  console.error("csv rows changed", changed);
}
