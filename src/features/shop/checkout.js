/** Shop: checkout form (delivery, buyer details, place order) and Recent orders. */
import { validateBuyer, createOrder, fetchMyOrders, loadStoredOrders, rememberOrder } from "../../services/orders.js?v=2026-12-30-v05";
import { buildPayNowPayload } from "../../services/paynow.js?v=2026-12-30-v05";

export function register(appContext) {
  const storage = () => { try { return window.localStorage; } catch { return { getItem() { return null; }, setItem() {} }; } };
  const esc = v => appContext.escapeHtml(String(v ?? ""));
  const STATUS_LABEL = { pending: "Pending", confirmed: "Confirmed", paid: "Paid", shipped: "Shipped", cancelled: "Cancelled" };

  const IDEM_KEY = "soonsoon_idem_v1";
  let draft = { name: "", contactType: "instagram", contactValue: "", method: "smartpac", address: "", note: "" };
  function currentIdem() {
    try {
      let k = window.sessionStorage.getItem(IDEM_KEY);
      if (!k) { k = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random(); window.sessionStorage.setItem(IDEM_KEY, k); }
      return k;
    } catch { return draft._idem || (draft._idem = String(Date.now()) + Math.random()); }
  }
  function clearIdem() { try { window.sessionStorage.removeItem(IDEM_KEY); } catch { /* ignore */ } delete draft._idem; }

  function mountCheckout(mount, ctx) {
    const idem = currentIdem();
    let submitting = false;
    mount.innerHTML = `
      <h3>Checkout</h3>
      <div class="checkout-methods">
        <label><input type="radio" name="coMethod" value="smartpac" checked> SingPost SmartPac (S$3)</label>
        <label><input type="radio" name="coMethod" value="meetup"> Meetup / self-collection in Singapore (free)</label>
      </div>
      <div class="field"><label for="coName">Name</label><input id="coName" maxlength="200" autocomplete="name"></div>
      <div class="field-row">
        <div class="field"><label for="coContactType">Contact via</label>
          <select id="coContactType"><option value="carousell">Carousell</option><option value="telegram">Telegram</option><option value="whatsapp">WhatsApp</option><option value="instagram">Instagram</option></select></div>
        <div class="field"><label for="coContactValue">Your contact</label><input id="coContactValue" maxlength="200" placeholder="Your username or WhatsApp number"></div>
      </div>
      <div class="field" id="coAddressField"><label for="coAddress">Delivery address</label><textarea id="coAddress" maxlength="500" rows="2" autocomplete="street-address"></textarea></div>
      <div class="field"><label for="coNote">Note (optional)</label><textarea id="coNote" maxlength="1000" rows="2"></textarea></div>
      <div class="checkout-summary" id="coSummary"></div>
      <div class="checkout-errors" id="coErrors" role="alert"></div>
      <button type="button" class="btn-primary" id="coPlace">Place order</button>
      <p class="hint">No payment is taken now. We'll confirm your order, then payment details appear under Recent orders below.</p>`;

    // Restore what the buyer already typed (the cart page re-renders when quantities change).
    const setVal = (sel, v) => { mount.querySelector(sel).value = v; };
    setVal("#coName", draft.name); setVal("#coContactType", draft.contactType); setVal("#coContactValue", draft.contactValue);
    setVal("#coAddress", draft.address); setVal("#coNote", draft.note);
    const radio = mount.querySelector(`input[name="coMethod"][value="${draft.method}"]`); if (radio) radio.checked = true;
    const saveDraft = () => {
      draft = { ...draft, name: mount.querySelector("#coName").value, contactType: mount.querySelector("#coContactType").value, contactValue: mount.querySelector("#coContactValue").value,
        address: mount.querySelector("#coAddress").value, note: mount.querySelector("#coNote").value, method: mount.querySelector('input[name="coMethod"]:checked').value };
    };
    mount.addEventListener("input", saveDraft); mount.addEventListener("change", saveDraft);
    const method = () => mount.querySelector('input[name="coMethod"]:checked').value;
    function refreshSummary() {
      const p = ctx.getPricing(method());
      mount.querySelector("#coAddressField").hidden = method() !== "smartpac";
      mount.querySelector("#coSummary").innerHTML = `
        <div><span>Subtotal</span><b>${appContext.formatSgd(p.subtotal)}</b></div>
        <div><span>Delivery</span><b>${appContext.formatSgd(p.delivery)}</b></div>
        <div class="checkout-total"><span>Total</span><b>${appContext.formatSgd(p.total)}</b></div>`;
      mount.querySelector("#coPlace").disabled = submitting || p.subtotal <= 0;
    }
    mount.querySelectorAll('input[name="coMethod"]').forEach(r => r.addEventListener("change", refreshSummary));
    refreshSummary();

    mount.querySelector("#coPlace").addEventListener("click", async () => {
      if (submitting) return;
      const val = id => mount.querySelector(id).value;
      const buyer = { name: val("#coName"), contactType: val("#coContactType"), contactValue: val("#coContactValue"), method: method(), address: val("#coAddress"), note: val("#coNote"), idem };
      const check = validateBuyer(buyer);
      const errBox = mount.querySelector("#coErrors");
      if (!check.ok) { errBox.textContent = Object.values(check.errors).join(" · "); return; }
      const valid = ctx.getLines().filter(l => !ctx.getPricing(method()).items.find(i => i.cardId === l.cardId)?.problem);
      if (!valid.length) { errBox.textContent = "Nothing in your cart can be ordered."; return; }
      errBox.textContent = "";
      submitting = true; refreshSummary();
      mount.querySelector("#coPlace").textContent = "Placing order…";
      try {
        const res = await createOrder(appContext.supabaseClient, valid, buyer);
        rememberOrder(storage(), res);
        clearIdem();
        draft = { ...draft, note: "" };
        appContext.showToast(`Order ${res.code} placed`);
        ctx.onOrdered(res.code);
      } catch (err) {
        errBox.textContent = err.message || "Could not place order. Please try again.";
        submitting = false;
        mount.querySelector("#coPlace").textContent = "Place order";
        refreshSummary();
      }
    });
  }

  function payNowPayload(o) {
    const p = o.payment || {};
    return buildPayNowPayload({ proxy: { type: p.proxy_type, value: p.proxy_value }, amountSgd: o.total, reference: o.code });
  }

  function drawQrs(mount, orders) {
    mount.querySelectorAll("[data-paynow-qr]").forEach(el => {
      if (typeof QRCode !== "function") { el.textContent = "QR could not load. Please refresh."; return; }
      el.innerHTML = "";
      new QRCode(el, { text: el.dataset.paynowQr, width: 220, height: 220, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
    });
    mount.querySelectorAll("[data-copy-payment]").forEach(btn => btn.addEventListener("click", async () => {
      const o = orders.find(x => x.code === btn.dataset.copyPayment);
      if (!o) return;
      const text = `Order ${o.code}\nAmount: ${appContext.formatSgd(o.total)}\nPayNow reference: ${o.code}`;
      try { await navigator.clipboard.writeText(text); appContext.showToast("Payment details copied"); } catch { appContext.showToast("Could not copy"); }
    }));
  }

  async function mountRecentOrders(mount) {
    if (!mount) return;
    mount.innerHTML = `<h3>Recent orders</h3><p class="hint">Loading…</p>`;
    const stored = loadStoredOrders(storage());
    if (!stored.length) { mount.innerHTML = `<h3>Recent orders</h3><p class="hint">No recent orders on this device.</p>`; return; }
    let orders = [];
    try { orders = await fetchMyOrders(appContext.supabaseClient, stored); }
    catch { mount.innerHTML = `<h3>Recent orders</h3><p class="hint">Could not load your orders right now.</p>`; return; }
    if (!orders.length) { mount.innerHTML = `<h3>Recent orders</h3><p class="hint">No recent orders on this device.</p>`; return; }
    mount.innerHTML = `<h3>Recent orders</h3>` + orders.map(o => `
      <div class="order-card">
        <div class="order-head"><b>${esc(o.code)}</b><span class="order-status order-${esc(o.status)}">${esc(STATUS_LABEL[o.status] || o.status)}</span>
          <small>${esc(new Date(o.created_at).toLocaleDateString("en-SG"))}</small></div>
        <ul>${(o.items || []).map(i => `<li>${esc(i.name)} × ${esc(i.qty)} <span>${appContext.formatSgd(i.unit_sgd * i.qty)}</span></li>`).join("")}</ul>
        <div class="order-total">Delivery ${appContext.formatSgd(o.delivery_fee)} · Total <b>${appContext.formatSgd(o.total)}</b></div>
        ${o.payment ? `<div class="order-payment">
          <strong>Payment</strong>
          <p>Pay <b>${appContext.formatSgd(o.total)}</b> by PayNow. Reference: <b>${esc(o.code)}</b></p>
          ${o.payment.instructions ? `<p>${esc(o.payment.instructions)}</p>` : ""}
          ${payNowPayload(o) ? `<div class="order-qr paynow-qr" data-paynow-qr="${esc(payNowPayload(o))}"></div>
            <button type="button" class="btn-ghost" data-copy-payment="${esc(o.code)}">Copy payment details</button>`
            : (/^https:\/\//i.test(o.payment.qr_url || "") ? `<img class="order-qr" src="${esc(o.payment.qr_url)}" alt="Payment QR">` : "")}
          ${o.payment.emergency_phone ? `<p class="hint">Emergency contact (only if needed): ${esc(o.payment.emergency_phone)}</p>` : ""}
        </div>` : (o.status === "pending" ? `<p class="hint">Waiting for confirmation. Payment details will appear here once confirmed.</p>` : "")}
      </div>`).join("");
    drawQrs(mount, orders);
  }

  Object.assign(appContext, { mountCheckout, mountRecentOrders });
}
