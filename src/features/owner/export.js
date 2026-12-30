/** V93 beta: features/owner/export. Shared dependencies are explicit on appContext. */
import { findPictureForCard as findPictureForCardService, looksSealed } from "../../services/picture-finder.js?v=2026-12-30-v08";
import { createStockImageFinder } from "../../services/stock-image.js?v=2026-12-30-v06";
import { convertFromUsd } from "../../services/fx.js?v=2026-12-30-v05";
import { isSealedFormat, sealedFields } from "../../services/sealed.js?v=2026-12-30-v08";
import { wtbChanges, isPriceUpdateRow } from "../../services/wtb-import.js?v=2026-12-30-v16";

export function register(appContext) {
  function csvEscape(value) {
    const s = String(value ?? "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function parseCsv(text) {
    const rows = [];
    let row = [], field = "", quoted = false;
    text = String(text || "").replace(/^\uFEFF/, "");
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (c === '"') quoted = false;
        else field += c;
      } else if (c === '"') quoted = true;
      else if (c === ',') { row.push(field); field = ""; }
      else if (c === '\n') { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
      else field += c;
    }
    if (field || row.length) { row.push(field); rows.push(row); }
    const header = (rows.shift() || []).map(h => h.trim());
    return rows
      .filter(r => r.some(v => v.trim()))
      .map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || "").trim()])));
  }

  const IMPORT_CONDITIONS = { "near mint": "NM", "mint": "M", "lightly played": "LP", "moderately played": "MP", "heavily played": "HP", "damaged": "DMG" };
  // Collectr no language column, Japanese and English sets use rarity to distinguish
  const JP_RARITIES = /^(art rare|special art rare|sar|super rare|super secret rare|special rare|character rare|character super rare|shiny super rare)$/i;
  const EN_RARITIES = /^(illustration rare|special illustration rare|hyper rare|holo rare|ace spec rare|shiny holo rare|classic collection)$/i;
  const isJpRow = row => /\(JP\)/i.test(`${row["Product Name"]} ${row["Set"]}`) || JP_RARITIES.test(row["Rarity"] || "");

  // Collectr export row > card object accepted by createCardStorage.
  // Price: USD market +10%; under 10 rounds up to the next whole unit, otherwise up to the nearest 10.
  // MYR/SGD are converted fron that USO price with live FX and rounded the sane way.

  function collectrRowToCard(row, rates) {
    const roundUp = v => v < 10 ? Math.ceil(v) : Math.ceil(v / 10) * 10;
    const marketKey = Object.keys(row).find(k => /^market price/i.test(k));
    const market = Number(row[marketKey]);
    const usd = Number.isFinite(market) && market > 0 ? roundUp(market * 1.1) : null;
    const converted = usd == null ? null : convertFromUsd(usd, rates);
    const myr = converted ? converted.myr : null;
    const gradeMatch = /^(PSA|BGS|CGC|TAG|SGC|ACE|ARS)\s+([\d.]+)/i.exec(row["Grade"] || "");
    const stripJp = v => String(v || "").replace(/\s*\(JP\)\s*/gi, " ").replace(/\s+/g, " ").trim();
    const card = {
      name: stripJp(row["Product Name"]),
      card_code: row["Card Number"] || "",
      year: "",
      game: /^pok/i.test(row["Category"]) ? "Pokémon" : (row["Category"] || ""),
      era: appContext.ERA_OPTIONS.find(e => e.replace(/\W/g, "").toLowerCase() === String(row["Era"] || "").replace(/\W/g, "").toLowerCase()) || "Modern",
      language: isJpRow(row) ? "JP" : "ENG",
      availability: "Available",
      set: stripJp(row["Set"]),
      series: stripJp(row["Set"]),
      format: gradeMatch ? "Graded" : "Raw",
      rarity: row["Rarity"] || "Common",
      condition: gradeMatch ? "NA" : (IMPORT_CONDITIONS[(row["Card Condition"] || "").toLowerCase()] || "NM"),
      qty: Math.max(1, parseInt(row["Quantity"], 10) || 1),
      price_usd: usd,
      price_myr: myr,
      price_sgd: converted ? converted.sgd : null,
      notes: "Price terms: Negotiable",
      images: [],
      grading: gradeMatch ? [{ company: gradeMatch[1].toUpperCase(), grade: String(Number(gradeMatch[2])) }] : [],
      lifecycle_status: "live"
    };
    // Boxes, packs and collections come in with no card number: store them as Sealed so the Sealed filter finds them.
    if (!gradeMatch) { const sealed = sealedFields(card); if (sealed) Object.assign(card, sealed); }
    // WTB rows: exact SGD buying price (no +10%), image from the CSV.
    if (/^wtb$/i.test(row["Availability"] || "")) {
      const sgd = Number(row["Buy Price (SGD)"]) || 0;
      Object.assign(card, {
        availability: "WTB",
        price_sgd: sgd || null,
        price_myr: sgd ? Math.round(sgd / rates.sgdPerMyr) : null,
        price_usd: sgd ? Math.round(sgd * rates.usdPerMyr / rates.sgdPerMyr) : null,
        images: row["Image"] ? [row["Image"]] : [],
        notes: "We are buying this card in PSA 10. \nPrice terms: Negotiable"
      });
    }
    return card;
  }

  // Stock images from TCGdex for low-value raw listings without photos.
  const STOCK_MAX_USD = 500000;

  async function tcgdexJson(url) {
    try { const r = await fetch(url); return r.ok ? await r.json() : null; } catch { return null; }
  }

  function needStockImage(card) {
    return /^(pok|one\s*piece)/i.test(card.game || "") && appContext.normalizeFilterValue(appContext.effectiveFormat(card)) === "raw" && !(Array.isArray(card.grading) && card.grading.some(g => g && g.company)) && Number(card.price_usd) > 0 && Number(card.price_usd) <= STOCK_MAX_USD && card._images_loaded !== false && !appContext.getImages(card).length;
  }

  // Matching lives in services/stock-image.js (tested). Collectr sometimes omits "(JP)", so a Japanese hit marks the card JP.
  async function pictureLoads(url) {
    try { return (await fetch(url, { method: "HEAD" })).ok; } catch { return false; }
  }
  const stockFinder = createStockImageFinder({ fetchJson: tcgdexJson, checkImage: pictureLoads });
  async function findStockImage(card) {
    const url = await stockFinder.findStockImage(card);
    if (url.includes("/ja/")) card.language = "JP";
    return url;
  }

  // Sealed products: TCGplayer image via assets/sealed-index.json (built from tcgcsv.com); anything else falls back to the TCGdex stock lookup.
  let sealedIndexPromise;
  async function loadSealedIndex(category) {
    sealedIndexPromise = sealedIndexPromise || fetch(new URL("../../../assets/sealed-index.json", import.meta.url)).then(r => r.ok ? r.json() : {}).catch(() => ({}));
    const rows = (await sealedIndexPromise)[String(category)] || [];
    return rows.map(r => ({ productId: r.id, name: r.n, groupName: r.g }));
  }

  function findPictureForCard(card) {
    return findPictureForCardService(card, { loadSealedIndex, findStockImage });
  }

  function exportGradingText(card) {
    const grades = Array.isArray(card.grading) ? card.grading.filter(g => g && g.company) : [];
    return grades.map(g => `${g.company} ${g.grade || ""}`.trim()).join(" | ");
  }

  function exportCertText(card) {
    const grades = Array.isArray(card.grading) ? card.grading.filter(g => g && g.company) : [];
    return grades.map(g => g.cert || "").filter(Boolean).join(" | ");
  }

  function safeExportScope(value) {
    return ["all", "available", "reserved", "sold", "collection (nfs)"].includes(value) ? value : "all";
  }

  function exportCardsForScope(scope) {
    const s = appContext.safeExportScope(scope);
    if (s === "all") return appContext.cards.slice();
    return appContext.cards.filter(card => appContext.normalizeFilterValue(card.availability) === s);
  }

  function downloadTextFile(filename, text, mime = "text/plain;charset=utf-8") {
    const blob = new Blob([text], { type: mime });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1200);
  }

  function buildInventoryCsv(rows, includeCert) {
    const header = [
      "ID", "Card Code", "Name", "Year", "Game", "Series", "Set", "Era", "Language", "Language Details", "Format",
      "Rarity", "Condition", "Availability", "Quantity", "MYR", "USD", "SGD", "Cost",
      "Grading", ...(includeCert ? ["Certificate"] : []), "Notes", "Images", "Created At", "Updated At", "Sold At"
    ];

    const lines = [header.map(appContext.csvEscape).join(",")];

    rows.forEach(card => {
      const values = [
        card.id,
        card.card_code,
        card.name,
        card.year,
        card.game,
        card.series,
        card.set,
        card.era,
        card.language,
        card.language_details,
        appContext.effectiveFormat(card),
        card.rarity,
        card.condition,
        card.availability,
        card.qty,
        card.price_myr,
        card.price_usd ?? card.price,
        card.price_sgd,
        card.cost,
        appContext.exportGradingText(card),
        ...(includeCert ? [appContext.exportCertText(card)] : []),
        card.notes,
        appContext.getImages(card).join(" | "),
        card.created_at,
        card.updated_at,
        card.sold_at
      ];
      lines.push(values.map(appContext.csvEscape).join(","));
    });

    return "\uFEFF" + lines.join("\r\n");
  }

  function buildInventoryBackupJson(rows, includePrivate) {
    const safeRows = rows.map(card => {
      const backup = {
        id: card.id,
        name: card.name,
        card_code: card.card_code,
        year: card.year,
        game: card.game,
        language: card.language,
        language_details: card.language_details,
        era: card.era,
        availability: card.availability,
        set: card.set,
        series: card.series,
        format: card.format,
        rarity: card.rarity,
        condition: card.condition,
        qty: card.qty,
        price_myr: card.price_myr,
        price_usd: card.price_usd ?? card.price ?? null,
        price_sgd: card.price_sgd,
        cost: card.cost,
        notes: card.notes,
        images: appContext.getImages(card).slice(),
        grading: Array.isArray(card.grading) ? card.grading.map(g => ({
          company: g.company || "",
          grade: g.grade || "",
          ...(includePrivate ? { cert: g.cert || "" } : {}),
          pop_count: g.pop_count == null ? null : Number(g.pop_count),
          pop_higher: g.pop_higher == null ? null : Number(g.pop_higher),
          pop_updated_at: g.pop_updated_at || null
        })) : [],
        sold_at: card.sold_at || null,
        created_at: card.created_at || null,
        updated_at: card.updated_at || null
      };
      return backup;
    });

    return JSON.stringify({
      format: "collect-tcg-inventory-backup",
      version: 1,
      exported_at: new Date().toISOString(),
      count: safeRows.length,
      cards: safeRows
    }, null, 2);
  }

  function renderInventoryExportPage() {
    if (!appContext.requireOwner("open inventory export")) return;

    appContext.view.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Owner Tool</div>
          <h2>Inventory Export, Backup & Import</h2>
          <p>Download an offline copy of your inventory, or bulk-add listings from a CSV.</p>
        </div>
      </div>

      <div class="export-owner-grid">
        <section class="panel export-owner-card">
          <div class="eyebrow">CSV Export</div>
          <h3>Spreadsheet Export</h3>
          <p>Exports inventory as UTF-8 CSV for Excel, Numbers or Google Sheets.</p>

          <div class="field">
            <label for="exportCsvScope">Listings</label>
            <select id="exportCsvScope">
              <option value="all">All listings</option>
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
              <option value="collection (nfs)">Collection (NFS)</option>
            </select>
          </div>

          <label class="export-owner-check">
            <input type="checkbox" id="exportCsvCert">
            <span>Include grading certificate numbers</span>
          </label>
          <div class="export-owner-sensitive">Certificate numbers are owner-private data. Leave this off unless you specifically need them in the export.</div>

          <button type="button" class="btn-primary" id="exportCsvBtn">Download CSV</button>
          <div class="hint" id="exportCsvStatus"></div>
        </section>

        <section class="panel export-owner-card">
          <div class="eyebrow">JSON Backup</div>
          <h3>Full Inventory Backup</h3>
          <p>Creates a structured JSON backup containing inventory metadata, prices, images and grading data.</p>

          <div class="field">
            <label for="exportJsonScope">Listings</label>
            <select id="exportJsonScope">
              <option value="all">All listings</option>
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
              <option value="collection (nfs)">Collection (NFS)</option>
            </select>
          </div>

          <label class="export-owner-check">
            <input type="checkbox" id="exportJsonPrivate">
            <span>Include grading certificate numbers</span>
          </label>
          <div class="export-owner-sensitive">The backup never includes authentication tokens, passwords, Supabase keys, visitor IDs or owner-session data.</div>

          <button type="button" class="btn-primary" id="exportJsonBtn">Download JSON Backup</button>
          <div class="hint" id="exportJsonStatus"></div>
        </section>

        <section class="panel export-owner-card">
          <div class="eyebrow">CSV Import</div> 
          <h3>Bulk Add from Collectr CSV</h3>
          <p>Adds each row as a live, Available listing without photos. Cards already in inventory (same name, number and grade) are skipped unless you tick the update box below.</p>
          
          <div class="field">
            <input type="file" id="importCsvFile" accept=".csv,text/csv">
          </div>
          <label class="quality-clean-toggle"><input type="checkbox" id="importUpdateWtbPrices"><span>Also update buying prices of WTB cards already listed from this CSV (leave unticked to keep the prices you set. Rows with Y in the "Update Price" column are still updated; other existing cards keep their price, and only their pictures and eras are refreshed)</span></label>
          <label class="quality-clean-toggle"><input type="checkbox" id="importUpdateExisting"><span>Also update prices of listings already in stock (Available / Reserved) from this CSV's Collectr market price</span></label>
          <button type="button" class="btn-primary" id="importCsvBtn">Import CSV</button>
          <div class="hint" id="importCsvStatus"></div>
          <p> Raw Pokemon cards listed at USD ${STOCK_MAX_USD} or less get a TCGdex stock image automatically. Use the button below for cards already listed.</p>
          <button type="button" class="btn-ghost" id="fillStockImagesBtn">Fill stock images</button>
          <div class="hint" id="fillStockImagesStatus"></div>
          <p>Sealed listings without a photo can get a TCGplayer product picture (booster boxes, packs, collections). Your own uploaded photos are never replaced.</p>
          <button type="button" class="btn-ghost" id="fillSealedImagesBtn">Fill sealed pictures</button>
          <div class="hint" id="fillSealedImagesStatus"></div>
        </section>
      </div>

      <div class="panel export-owner-note">
        <strong>Backup recommendation</strong>
        <span>Keep periodic copies somewhere separate from the website. Export files are generated locally in your browser and do not create a new database write.</span>
      </div>
    `;

    appContext.$("exportCsvBtn").addEventListener("click", () => {
      if (!appContext.requireOwner("export inventory CSV")) return;
      const scope = appContext.safeExportScope(appContext.$("exportCsvScope").value);
      const includeCert = appContext.$("exportCsvCert").checked;
      const rows = appContext.exportCardsForScope(scope);
      const csv = appContext.buildInventoryCsv(rows, includeCert);
      const stamp = new Date().toISOString().slice(0, 10);
      appContext.downloadTextFile(`Collect-TCG-Inventory-${scope.replace(/[^a-z0-9]+/gi, "-")}-${stamp}.csv`, csv, "text/csv;charset=utf-8");
      appContext.$("exportCsvStatus").textContent = `Exported ${rows.length} listing${rows.length === 1 ? "" : "s"}.`;
      appContext.showToast(`CSV downloaded · ${rows.length} listings`);
    });

    appContext.$("importCsvBtn").addEventListener("click", async () => {
      if (!appContext.requireOwner("import inventory CSV")) return;
      const status = appContext.$("importCsvStatus");
      const file = appContext.$("importCsvFile").files?.[0];
      if (!file) { status.textContent = "Choose a CSV file first."; return; }
      const rows = parseCsv(await file.text());
      // A set with any Japanese-only card 
      const jpSets = new Set(rows.filter(isJpRow).map(r => r["Set"]));
      const enSets = new Set(rows.filter(r => EN_RARITIES.test(r["Rarity"] || "")).map(r => r["Set"]));
      const rates = await appContext.fetchCurrentMyrFxRates();
      if (!rates) { status.textContent = "Could not load exchange rates. Try again later."; return; }
      if (!window.confirm(`Import ${rows.length} rows from ${file.name}?`)) return;
      const importKey = c => `${String(c.name || "").toUpperCase()}|${String(c.card_code || "").toUpperCase()}|${exportGradingText(c)}|${c.availability === "WTB" ? "WTB" : ""}`;
      const existing = new Set(appContext.cards.map(importKey));
      const existingWtb = new Map(appContext.cards.filter(c => c.availability === "WTB").map(c => [importKey(c), c]));
      const updateExisting = appContext.$("importUpdateExisting")?.checked === true;
      const keepWtbPrices = appContext.$("importUpdateWtbPrices")?.checked !== true;
      const existingStock = new Map(appContext.cards.filter(c => ["available", "reserved"].includes(appContext.normalizeFilterValue(c.availability))).map(c => [importKey(c), c]));
      let stockRepriced = 0;
      const btn = appContext.$("importCsvBtn");
      btn.disabled = true;
      let added = 0, skipped = 0, failed = 0, stocked = 0, repriced = 0, unchanged = 0;
      for (const row of rows) {
        const card = collectrRowToCard(row, rates);
        if (jpSets.has(row["Set"]) && !enSets.has(row["Set"]) && !/promo|miscellaneous/i.test(row["Set"] || "")) card.language = "JP";
        // Existing WTB listing: refresh its buying price, spreadsheet picture and era instead of skipping.
        const current = card.availability === "WTB" ? existingWtb.get(importKey(card)) : null;
        if (current) {
          await appContext.ensureCardImagesLoaded(current);
          const patch = wtbChanges(current, card, { keepPrices: keepWtbPrices && !isPriceUpdateRow(row) });
          if (!patch) unchanged++;
          else {
            const saved = await appContext.updateCardStorage({ ...current, ...patch });
            if (saved) { Object.assign(current, saved); repriced++; } else failed++;
          }
          status.textContent = `Importing... ${added + skipped + failed + repriced + unchanged} /${rows.length}`;
          continue;
        }
        // Existing in-stock listing: only when the owner ticked the box, refresh SGD/MYR/USD from the new Collectr price.
        const inStock = updateExisting && card.availability !== "WTB" ? existingStock.get(importKey(card)) : null;
        if (inStock && card.price_usd != null) {
          if (Number(inStock.price_usd ?? inStock.price) !== Number(card.price_usd) || Number(inStock.price_sgd) !== Number(card.price_sgd)) {
            await appContext.ensureCardImagesLoaded(inStock);
            const saved = await appContext.updateCardStorage({ ...inStock, price_sgd: card.price_sgd, price_myr: card.price_myr, price_usd: card.price_usd, price: card.price_usd });
            if (saved) { Object.assign(inStock, saved); stockRepriced++; } else failed++;
          } else unchanged++;
          status.textContent = `Importing... ${added + skipped + failed + repriced + stockRepriced + unchanged} /${rows.length}`;
          continue;
        }
        if (!card.name || !card.game || existing.has(importKey(card))) { skipped++; continue; }
        if (needStockImage(card)) {
          const image = await findStockImage(card);
          if (image) { card.images = [image]; stocked++; }
        }
        const saved = await appContext.createCardStorage(card);
        if (saved) { appContext.cards.push(saved); existing.add(importKey(card)); added++; }
        else failed++;
        status.textContent = `Importing... ${added + skipped + failed + repriced + unchanged} /${rows.length}`;
      }
      btn.disabled = false;
      status.textContent = `Done: ${added} added (${stocked} with stock image), ${repriced} WTB listings updated (price, picture or era), ${stockRepriced} in-stock prices updated, ${unchanged} unchanged, ${skipped} skipped, ${failed} failed.`;
      appContext.showToast(`CSV import ${added} added · ${repriced + stockRepriced} repriced`);
    });

    appContext.$("fillStockImagesBtn").addEventListener("click", async () => {
      if (!appContext.requireOwner("fill stock images")) return;
      const status = appContext.$("fillStockImagesStatus");
      const targets = appContext.cards.filter(c => needStockImage({ ...c, _images_loaded: true }));
      if (!targets.length) {
        status.textContent = "No raw Pokemon cards without photos at or under the threshold.";
        return;
      }
      if (!window.confirm(`Look up stock images for ${targets.length} cards?`)) return;
      const btn = appContext.$("fillStockImagesBtn");
      btn.disabled = true;
      let filled = 0, notFound = 0, failed = 0;
      for (const card of targets) {
        await appContext.ensureCardImagesLoaded(card);
        if (!needStockImage(card)) continue;
        const image = await findStockImage(card);
        if (!image) { notFound++; }
        else {
          const saved = await appContext.updateCardStorage({ ...card, images: [image] });
          if (saved) { Object.assign(card, saved, { images: [image], image }); filled++; } else { failed++; }
        }
      }
      btn.disabled = false;
      status.textContent = `Done: ${filled} filled, ${notFound} not found, ${failed} failed.`;
      appContext.showToast(`Stock images ${filled} cards updated`);
    });

    appContext.$("fillSealedImagesBtn").addEventListener("click", async () => {
      if (!appContext.requireOwner("fill sealed pictures")) return;
      const status = appContext.$("fillSealedImagesStatus");
      const targets = appContext.cards.filter(c => (isSealedFormat(appContext.effectiveFormat(c)) || looksSealed(c)) && c._images_loaded !== false && !appContext.getImages(c).length);
      if (!targets.length) { status.textContent = "No sealed listings without photos."; return; }
      if (!window.confirm(`Look up pictures for ${targets.length} sealed listings?`)) return;
      const btn = appContext.$("fillSealedImagesBtn");
      btn.disabled = true;
      let filled = 0, notFound = 0, failed = 0;
      for (const card of targets) {
        await appContext.ensureCardImagesLoaded(card);
        if (appContext.getImages(card).length) continue;
        const image = await findPictureForCard({ ...card, format: "Sealed" });
        if (!image) { notFound++; }
        else {
          const saved = await appContext.updateCardStorage({ ...card, images: [image] });
          if (saved) { Object.assign(card, saved, { images: [image], image }); filled++; } else { failed++; }
        }
        status.textContent = `Working… ${filled + notFound + failed}/${targets.length}`;
      }
      btn.disabled = false;
      status.textContent = `Done: ${filled} filled, ${notFound} not found, ${failed} failed.`;
      appContext.showToast(`Sealed pictures ${filled} updated`);
    });

    appContext.$("exportJsonBtn").addEventListener("click", () => {
      if (!appContext.requireOwner("export inventory backup")) return;
      const scope = appContext.safeExportScope(appContext.$("exportJsonScope").value);
      const includePrivate = appContext.$("exportJsonPrivate").checked;
      const rows = appContext.exportCardsForScope(scope);
      const json = appContext.buildInventoryBackupJson(rows, includePrivate);
      const stamp = new Date().toISOString().slice(0, 10);
      appContext.downloadTextFile(`Collect-TCG-Backup-${scope.replace(/[^a-z0-9]+/gi, "-")}-${stamp}.json`, json, "application/json;charset=utf-8");
      appContext.$("exportJsonStatus").textContent = `Backed up ${rows.length} listing${rows.length === 1 ? "" : "s"}.`;
      appContext.showToast(`JSON backup downloaded · ${rows.length} listings`);
    });
  }

  Object.assign(appContext, { STOCK_MAX_USD, needStockImage, findStockImage, findPictureForCard, csvEscape, exportGradingText, exportCertText, safeExportScope, exportCardsForScope, downloadTextFile, buildInventoryCsv, buildInventoryBackupJson, renderInventoryExportPage });
}
