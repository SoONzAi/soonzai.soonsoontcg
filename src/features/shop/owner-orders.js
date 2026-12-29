/** Shop (owner): orders list, status changes, and private payment settings. */
export function register(appContext) {
  const esc = v => appContext.escapeHtml(String(v ?? ""));
  const STATUSES = ["pending", "confirmed", "paid", "shipped", "cancelled"];
  const SETTINGS = [
    ["paynow_proxy_type", "PayNow type (the QR gets the exact order amount and order number)", "select"],
    ["paynow_proxy_value", "PayNow mobile number or UEN (shown only to buyers with a confirmed order)", "input"],
    ["paynow_instructions", "Payment instructions (shown after you confirm an order)", "textarea"],
    ["paynow_qr_url", "Fallback QR image URL (https, optional; used only if no PayNow number above)", "input"],
    ["emergency_phone", "Emergency phone (shown only on confirmed orders)", "input"],
    ["telegram_bot_token", "Telegram bot token (new-order alerts, from @BotFather)", "password"],
    ["telegram_chat_id", "Telegram chat id to alert", "input"],
    ["whatsapp_notify_phone", "WhatsApp number for alerts (with country code)", "input"],
    ["callmebot_apikey", "CallMeBot API key (WhatsApp alerts)", "password"]
  ];

  async function applyCardEffects(order, status, opts) {
    const target = status === "confirmed" && opts.reserve ? "Reserved"
      : status === "paid" ? "Sold"
      : status === "cancelled" && opts.release ? "Available" : null;
    if (!target) return 0;
    let n = 0;
    const skipped = [];
    for (const item of order.order_items || []) {
      const card = appContext.getCardById(String(item.card_id));
      if (!card) continue;
      const stock = Math.max(1, Number(card.qty) || 1);
      const unavailable = target !== "Available" && String(card.availability || "").toLowerCase() !== "available";
      // Only flip the whole listing when this order takes all of its stock.
      if (target !== "Available" && (item.qty < stock || unavailable)) { skipped.push(`${card.name}${unavailable ? " (not Available)" : ` (${stock} in stock, ordered ${item.qty})`}`); continue; }
      const saved = await appContext.updateCardMetadataFields(card, { availability: target });
      if (saved) n++;
    }
    if (skipped.length) appContext.showToast(`Left unchanged, update manually: ${skipped.join("; ")}`);
    return n;
  }

  async function renderOwnerOrdersPage() {
    if (!appContext.requireOwner("view orders")) return;
    const client = appContext.supabaseClient;
    appContext.view.innerHTML = `<div class="page-head"><div><div class="eyebrow">Shop</div><h2>Orders</h2></div></div>
      <div class="panel" id="ordersSettings"></div><div class="panel" id="ordersList"><p class="hint">Loading…</p></div>`;

    const { data: settingsRows } = await client.from("shop_settings").select("key,value");
    const settings = Object.fromEntries((settingsRows || []).map(r => [r.key, r.value]));
    const sMount = document.getElementById("ordersSettings");
    sMount.innerHTML = `<h3>Payment settings (private)</h3>` + SETTINGS.map(([k, label, kind]) => `
      <div class="field"><label for="set_${k}">${esc(label)}</label>
      ${kind === "textarea" ? `<textarea id="set_${k}" rows="3">${esc(settings[k])}</textarea>`
        : kind === "select" ? `<select id="set_${k}"><option value="mobile" ${settings[k] !== "uen" ? "selected" : ""}>Mobile number</option><option value="uen" ${settings[k] === "uen" ? "selected" : ""}>UEN</option></select>`
        : `<input id="set_${k}" type="${kind === "password" ? "password" : "text"}" autocomplete="off" value="${esc(settings[k])}">`}</div>`).join("") +
      `<button type="button" class="btn-primary" id="saveShopSettings">Save settings</button> <span class="hint" id="shopSettingsStatus"></span>`;
    document.getElementById("saveShopSettings").addEventListener("click", async () => {
      const rows = SETTINGS.map(([k]) => ({ key: k, value: document.getElementById("set_" + k).value.trim() }));
      const qr = rows.find(r => r.key === "paynow_qr_url").value;
      if (qr && !/^https:\/\//i.test(qr)) { document.getElementById("shopSettingsStatus").textContent = "QR URL must start with https://"; return; }
      const { error } = await client.from("shop_settings").upsert(rows);
      document.getElementById("shopSettingsStatus").textContent = error ? `Save failed: ${error.message}` : "Saved.";
    });

    const list = document.getElementById("ordersList");
    const { data: orders, error } = await client.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(200);
    if (error) { list.innerHTML = `<p class="hint">Could not load orders: ${esc(error.message)}</p>`; return; }
    if (!orders.length) { list.innerHTML = `<p class="hint">No orders yet.</p>`; return; }
    list.innerHTML = `<label class="quality-clean-toggle"><input type="checkbox" id="ordReserve" checked> <span>Reserve cards when confirming</span></label>
      <label class="quality-clean-toggle"><input type="checkbox" id="ordRelease"> <span>Release cards when cancelling</span></label>
      <p class="hint">Marking an order Paid sets its cards to Sold.</p>` + orders.map(o => `
      <div class="order-card" data-order="${esc(o.id)}">
        <div class="order-head"><b>${esc(o.code)}</b>
          <select data-order-status>${STATUSES.map(s => `<option value="${s}" ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}</select>
          <small>${esc(new Date(o.created_at).toLocaleString("en-SG"))}</small></div>
        <div><b>${esc(o.buyer_name)}</b> · ${esc(o.contact_type)}: ${esc(o.contact_value)}</div>
        <div>${o.method === "smartpac" ? `SmartPac to: ${esc(o.address)}` : "Meetup / self-collection"}</div>
        ${o.note ? `<div>Note: ${esc(o.note)}</div>` : ""}
        <ul>${(o.order_items || []).map(i => `<li>${esc(i.name_snapshot)} × ${esc(i.qty)} <span>S$${esc(i.unit_sgd * i.qty)}</span></li>`).join("")}</ul>
        <div class="order-total">Delivery S$${esc(o.delivery_fee)} · Total <b>S$${esc(o.total)}</b></div>
      </div>`).join("");

    list.querySelectorAll("[data-order-status]").forEach(sel => sel.addEventListener("change", async () => {
      const id = sel.closest("[data-order]").dataset.order;
      const order = orders.find(o => String(o.id) === id);
      const prev = order.status, next = sel.value;
      sel.disabled = true;
      const { error: upErr } = await client.from("orders").update({ status: next }).eq("id", id);
      if (upErr) { sel.value = prev; sel.disabled = false; appContext.showToast("Could not update: " + upErr.message); return; }
      order.status = next;
      const n = await applyCardEffects(order, next, { reserve: document.getElementById("ordReserve").checked, release: document.getElementById("ordRelease").checked });
      sel.disabled = false;
      appContext.showToast(`${order.code} → ${next}${n ? ` · ${n} card${n === 1 ? "" : "s"} updated` : ""}`);
    }));
  }

  function injectOwnerLinks() {
    document.querySelectorAll('a[data-route="fb-tools"]').forEach(a => {
      if (a.parentElement.querySelector('[data-route="orders"]')) return;
      const mk = (route, label, icon) => { const n = a.cloneNode(true); n.href = `#/${route}`; n.dataset.route = route; n.innerHTML = `<span class="ic">${icon}</span>${a.querySelector("span:not(.ic)") ? `<span>${label}</span>` : ` ${label}`}`; return n; };
      a.after(mk("orders", "Orders", "🛍"), mk("enquiries", "Enquiries", "✉"));
    });
  }
  document.addEventListener("DOMContentLoaded", injectOwnerLinks);
  if (document.readyState !== "loading") injectOwnerLinks();

  Object.assign(appContext, { renderOwnerOrdersPage });
}
