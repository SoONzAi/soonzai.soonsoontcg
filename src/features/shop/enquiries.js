/** Shop: on-site enquiry form (contact page, card details) and owner inbox. */
import { validateEnquiry, sendEnquiry } from "../../services/enquiries.js?v=2026-12-30-v05";

export function register(appContext) {
  const esc = v => appContext.escapeHtml(String(v ?? ""));

  function formHtml(prefix, cardLine) {
    return `
      ${cardLine ? `<p class="hint">${esc(cardLine)}</p>` : ""}
      <div class="field"><label for="${prefix}Name">Name</label><input id="${prefix}Name" maxlength="200" autocomplete="name"></div>
      <div class="field-row">
        <div class="field"><label for="${prefix}Type">Reply via</label>
          <select id="${prefix}Type"><option value="carousell">Carousell</option><option value="telegram">Telegram</option><option value="whatsapp">WhatsApp</option><option value="instagram">Instagram</option></select></div>
        <div class="field"><label for="${prefix}Value">Your contact</label><input id="${prefix}Value" maxlength="200" placeholder="Your username or WhatsApp number"></div>
      </div>
      <div class="field"><label for="${prefix}Msg">Message</label><textarea id="${prefix}Msg" rows="4" maxlength="2000"></textarea></div>
      <div class="checkout-errors" id="${prefix}Err" role="alert"></div>
      <button type="button" class="btn-primary" id="${prefix}Send">Send enquiry</button>`;
  }

  function wireForm(prefix, cardId, onSent) {
    const $ = id => document.getElementById(prefix + id);
    $("Send").addEventListener("click", async () => {
      const e = { name: $("Name").value, contactType: $("Type").value, contactValue: $("Value").value, message: $("Msg").value };
      const check = validateEnquiry(e);
      if (!check.ok) { $("Err").textContent = Object.values(check.errors).join(" · "); return; }
      $("Err").textContent = ""; $("Send").disabled = true; $("Send").textContent = "Sending…";
      try { await sendEnquiry(appContext.supabaseClient, e, cardId); appContext.showToast("Sent. We'll reply on the contact you gave."); onSent(); }
      catch (err) { $("Err").textContent = err.message; $("Send").disabled = false; $("Send").textContent = "Send enquiry"; }
    });
  }

  function mountContactForm(mount) {
    if (!mount) return;
    mount.innerHTML = `<h3>Send an enquiry</h3>` + formHtml("enq", "");
    wireForm("enq", null, () => { mount.innerHTML = `<h3>Thanks!</h3><p>We've received your message and will reply on the contact you gave.</p>`; });
  }

  function openEnquiryForm(cardId) {
    const card = cardId ? appContext.getCardById(String(cardId)) : null;
    document.getElementById("enquiryModal")?.remove();
    const wrap = document.createElement("div");
    wrap.id = "enquiryModal"; wrap.className = "enquiry-modal";
    wrap.innerHTML = `<div class="enquiry-dialog panel" role="dialog" aria-modal="true" aria-label="Send an enquiry">
      <button type="button" class="enquiry-close" aria-label="Close">×</button><h3>Ask about this item</h3>
      <div id="enqModalMount">${formHtml("enqm", card ? `About: ${card.name}` : "")}</div></div>`;
    document.body.appendChild(wrap);
    const close = () => wrap.remove();
    wrap.querySelector(".enquiry-close").addEventListener("click", close);
    wrap.addEventListener("click", e => { if (e.target === wrap) close(); });
    wireForm("enqm", card ? String(card.id) : null, () => { wrap.querySelector("#enqModalMount").innerHTML = `<p>Thanks! We'll reply on the contact you gave.</p>`; setTimeout(close, 1800); });
  }

  async function renderEnquiriesPage() {
    if (!appContext.requireOwner("view enquiries")) return;
    appContext.view.innerHTML = `<div class="page-head"><div><div class="eyebrow">Shop</div><h2>Enquiries</h2></div></div><div class="panel" id="enqList"><p class="hint">Loading…</p></div>`;
    const { data, error } = await appContext.supabaseClient.from("enquiries").select("*").order("created_at", { ascending: false }).limit(200);
    const list = document.getElementById("enqList");
    if (error) { list.innerHTML = `<p class="hint">Could not load: ${esc(error.message)}</p>`; return; }
    if (!data.length) { list.innerHTML = `<p class="hint">No enquiries yet.</p>`; return; }
    list.innerHTML = data.map(e => {
      const card = e.card_id ? appContext.getCardById(String(e.card_id)) : null;
      return `<div class="order-card" data-enq="${esc(e.id)}">
        <div class="order-head"><b>${esc(e.name)}</b> · ${esc(e.contact_type)}: ${esc(e.contact_value)}
          <select data-enq-status>${["new", "replied", "archived"].map(s => `<option ${s === e.status ? "selected" : ""}>${s}</option>`).join("")}</select>
          <small>${esc(new Date(e.created_at).toLocaleString("en-SG"))}</small></div>
        ${card ? `<div>About: <a href="#/card/${esc(card.id)}">${esc(card.name)}</a></div>` : ""}
        <p>${esc(e.message)}</p></div>`;
    }).join("");
    list.querySelectorAll("[data-enq-status]").forEach(sel => sel.addEventListener("change", async () => {
      const id = sel.closest("[data-enq]").dataset.enq;
      const { error: err } = await appContext.supabaseClient.from("enquiries").update({ status: sel.value }).eq("id", id);
      appContext.showToast(err ? "Could not update: " + err.message : "Updated");
    }));
  }

  document.addEventListener("click", e => {
    const b = e.target.closest?.("[data-ask-card]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    openEnquiryForm(b.dataset.askCard);
  }, true);

  Object.assign(appContext, { mountContactForm, openEnquiryForm, renderEnquiriesPage });
}
