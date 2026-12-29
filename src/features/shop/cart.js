/** Shop: cart state, "Add to cart" buttons, header badge and the cart page. */
import { loadCart, saveCart, addToCart, setQty, removeFromCart, priceCart, MAX_LINE_QTY } from "../../services/cart.js?v=2026-12-30-v05";

export function register(appContext) {
  const storage = () => { try { return window.localStorage; } catch { return { getItem() { return null; }, setItem() {} }; } };
  let lines = loadCart(storage());
  let justPlaced = "";

  const money = n => `S$${Number(n || 0).toLocaleString("en-SG", { maximumFractionDigits: 2 })}`;
  const cardById = id => (appContext.cards || []).find(c => String(c.id) === String(id));
  const stockOf = c => Math.max(1, Math.min(MAX_LINE_QTY, Number(c?.qty) || 1));
  const priceable = c => !!c && String(c.availability || "").toLowerCase() === "available" && Number(c.price_sgd) > 0;

  function cardsMap() {
    const out = {};
    for (const l of lines) { const c = cardById(l.cardId); if (c) out[l.cardId] = { ...c, quantity: stockOf(c) }; }
    return out;
  }

  function commit(next) {
    lines = next;
    saveCart(storage(), lines);
    refreshBadge();
    document.dispatchEvent(new CustomEvent("soonsoon:cart-changed"));
  }

  function cartCount() { return lines.reduce((n, l) => n + l.qty, 0); }

  function addCardToCart(cardId) {
    const c = cardById(cardId);
    if (!priceable(c)) { appContext.showToast("This card can't be added to the cart. Send an enquiry instead."); return; }
    const max = stockOf(c);
    const had = lines.find(l => l.cardId === String(c.id))?.qty || 0;
    if (had >= max) { appContext.showToast("Already in your cart"); return; }
    justPlaced = "";
    commit(addToCart(lines, String(c.id), max));
    appContext.showToast("Added to cart");
  }

  function addToCartButtonHtml(card) {
    if (!priceable(card)) return "";
    return `<button type="button" class="btn-primary add-to-cart-btn" data-add-to-cart="${appContext.escapeHtml(String(card.id))}">Add to cart</button>`;
  }

  function injectNavLinks() {
    if (document.getElementById("cartNavLinkDesktop")) return;
    // Desktop: sits beside "More" in the utilities cluster (not in the wrapped top tabs).
    const utilities = document.getElementById("premiumDesktopUtilities");
    if (utilities) utilities.insertAdjacentHTML("afterbegin", `<a href="#/cart" data-route="cart" id="cartNavLinkDesktop" class="premium-more-toggle cart-nav-link cart-nav-desktop" aria-label="Cart"><span aria-hidden="true">🛒</span><span>Cart</span><span class="cart-badge" data-cart-badge hidden>0</span></a>`);
    const mobile = document.getElementById("mainnav");
    if (mobile) mobile.insertAdjacentHTML("beforeend", `<a href="#/cart" data-route="cart" class="cart-nav-link mobile-primary-nav" aria-label="Cart"><span class="ic">🛒</span> Cart <span class="cart-badge" data-cart-badge hidden>0</span></a>`);
    refreshBadge();
  }

  function refreshBadge() {
    const n = cartCount();
    document.querySelectorAll("[data-cart-badge]").forEach(b => { b.textContent = String(n); b.hidden = n === 0; });
  }

  function renderCartPage() {
    const priced = priceCart(lines, cardsMap(), "meetup");
    const rows = priced.items.map(i => {
      const c = cardById(i.cardId);
      const img = c ? (appContext.getImages(c)[0] || c.thumbnail_url || "") : "";
      const bad = i.problem ? `<div class="cart-problem">${i.problem === "no_price" ? "No price. Send an enquiry." : "No longer available"}</div>` : "";
      return `
        <div class="cart-row ${i.problem ? "cart-row-problem" : ""}" data-cart-row="${appContext.escapeHtml(i.cardId)}">
          <div class="cart-thumb">${img ? `<img src="${appContext.escapeHtml(img)}" alt="" loading="lazy">` : "—"}</div>
          <div class="cart-info">
            <strong>${appContext.escapeHtml(i.name || c?.name || "Unknown item")}</strong>
            ${bad}
            <div class="cart-qty">
              <button type="button" data-cart-qty="-1" aria-label="Fewer">−</button>
              <span>${i.qty}</span>
              <button type="button" data-cart-qty="1" aria-label="More">+</button>
              <button type="button" class="cart-remove" data-cart-remove>Remove</button>
            </div>
          </div>
          <div class="cart-line">${i.problem ? "—" : money(i.lineSgd)}</div>
        </div>`;
    }).join("");

    appContext.view.innerHTML = `
      <div class="page-head"><div><div class="eyebrow">Your order</div><h2>Cart</h2></div></div>
      ${justPlaced ? `<div class="panel order-placed" role="status"><strong>Order ${appContext.escapeHtml(justPlaced)} placed.</strong> Keep this code. We'll confirm it, then payment details appear under Recent orders below.</div>` : ""}
      ${lines.length ? `<div class="panel cart-panel">${rows}</div>
        <div class="panel checkout-panel" id="checkoutMount"></div>`
        : `<div class="panel cart-empty"><p>Your cart is empty.</p><a class="btn-primary" href="#/inventory">Browse cards</a></div>`}
      <div class="panel recent-orders-panel" id="recentOrdersMount"></div>`;

    appContext.view.querySelectorAll("[data-cart-row]").forEach(row => {
      const id = row.dataset.cartRow;
      row.querySelectorAll("[data-cart-qty]").forEach(b => b.addEventListener("click", () => {
        const cur = lines.find(l => l.cardId === id)?.qty || 1;
        commit(setQty(lines, id, cur + Number(b.dataset.cartQty), stockOf(cardById(id))));
        renderCartPage();
      }));
      row.querySelector("[data-cart-remove]")?.addEventListener("click", () => { commit(removeFromCart(lines, id)); renderCartPage(); });
    });

    const checkout = document.getElementById("checkoutMount");
    if (checkout) appContext.mountCheckout(checkout, {
      getPricing: method => priceCart(lines, cardsMap(), method),
      getLines: () => lines,
      onOrdered: code => { justPlaced = code || ""; commit([]); renderCartPage(); }
    });
    appContext.mountRecentOrders(document.getElementById("recentOrdersMount"));
  }

  document.addEventListener("click", e => {
    const btn = e.target.closest?.("[data-add-to-cart]");
    if (!btn) return;
    e.preventDefault(); e.stopPropagation();
    addCardToCart(btn.dataset.addToCart);
  }, true);

  Object.assign(appContext, { addCardToCart, addToCartButtonHtml, cartCount, renderCartPage, injectCartNavLinks: injectNavLinks, formatSgd: money });
  document.addEventListener("DOMContentLoaded", injectNavLinks);
  if (document.readyState !== "loading") injectNavLinks();
}
