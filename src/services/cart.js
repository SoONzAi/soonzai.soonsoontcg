export const CART_KEY = "soonsoon_cart_v1";
export const DELIVERY_FEE_SGD = 3;
export const MAX_LINE_QTY = 20;

const clampQty = (n, max = MAX_LINE_QTY) => Math.min(Math.max(1, Math.floor(Number(n)) || 1), Math.max(1, max));

export function loadCart(storage) {
  try {
    const data = JSON.parse(storage.getItem(CART_KEY));
    if (!Array.isArray(data)) return [];
    const merged = new Map();
    for (const l of data) {
      if (!l || typeof l.cardId !== "string" || !l.cardId) continue;
      merged.set(l.cardId, clampQty((merged.get(l.cardId) || 0) + clampQty(l.qty)));
    }
    return [...merged].map(([cardId, qty]) => ({ cardId, qty }));
  } catch { return []; }
}

export function saveCart(storage, lines) {
  try { storage.setItem(CART_KEY, JSON.stringify(lines.map(({ cardId, qty }) => ({ cardId, qty })))); } catch { /* storage blocked */ }
}

export function addToCart(lines, cardId, maxQty) {
  const cap = clampQty(maxQty, MAX_LINE_QTY);
  const has = lines.some(l => l.cardId === cardId);
  if (!has) return [...lines, { cardId, qty: 1 }];
  return lines.map(l => l.cardId === cardId ? { cardId, qty: Math.min(l.qty + 1, cap) } : l);
}

export function setQty(lines, cardId, qty, maxQty) {
  if (!(Number(qty) > 0)) return removeFromCart(lines, cardId);
  return lines.map(l => l.cardId === cardId ? { cardId, qty: clampQty(qty, Math.min(maxQty, MAX_LINE_QTY)) } : l);
}

export function removeFromCart(lines, cardId) {
  return lines.filter(l => l.cardId !== cardId);
}

export function priceCart(lines, cardsById, method) {
  let subtotal = 0;
  const items = lines.map(({ cardId, qty }) => {
    const c = cardsById[cardId];
    if (!c) return { cardId, name: "", qty, unitSgd: 0, lineSgd: 0, problem: "missing" };
    const unit = Number(c.price_sgd);
    const base = { cardId, name: c.name, qty, unitSgd: Number.isFinite(unit) ? unit : 0, lineSgd: 0 };
    if (String(c.availability || "").toLowerCase() !== "available" || qty > Number(c.quantity || 1)) return { ...base, problem: "unavailable" };
    if (c.price_sgd == null || !(unit > 0)) return { ...base, problem: "no_price" };
    const lineSgd = unit * qty;
    subtotal += lineSgd;
    return { ...base, lineSgd };
  });
  const valid = items.some(i => !i.problem);
  const delivery = method === "smartpac" && valid ? DELIVERY_FEE_SGD : 0;
  return { items, subtotal, delivery, total: subtotal + delivery };
}
