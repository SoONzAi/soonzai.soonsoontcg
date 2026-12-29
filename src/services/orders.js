export const ORDERS_KEY = "soonsoon_orders_v1";
const CONTACT_TYPES = ["instagram", "telegram", "email", "phone"];

export function validateBuyer(b) {
  const errors = {};
  if (!String(b?.name ?? "").trim()) errors.name = "Please enter your name";
  if (!CONTACT_TYPES.includes(b?.contactType)) errors.contactType = "Choose how we can reach you";
  const cv = String(b?.contactValue ?? "").trim();
  if (!cv) errors.contactValue = "Please enter your contact details";
  else if (b?.contactType === "email" && !cv.includes("@")) errors.contactValue = "Enter a valid email address";
  if (!["smartpac", "meetup"].includes(b?.method)) errors.method = "Choose a delivery method";
  if (b?.method === "smartpac" && !String(b?.address ?? "").trim()) errors.address = "Delivery address is required for SmartPac";
  return { ok: Object.keys(errors).length === 0, errors };
}

export function buildCreateOrderArgs(lines, buyer) {
  return {
    p_items: lines.map(l => ({ card_id: l.cardId, qty: l.qty })),
    p_buyer: {
      name: String(buyer.name ?? "").trim(),
      contact_type: buyer.contactType,
      contact_value: String(buyer.contactValue ?? "").trim(),
      method: buyer.method,
      address: String(buyer.address ?? "").trim(),
      note: String(buyer.note ?? "").trim(),
      idem: buyer.idem || ""
    }
  };
}

export function loadStoredOrders(storage) {
  try {
    const d = JSON.parse(storage.getItem(ORDERS_KEY));
    if (!Array.isArray(d)) return [];
    return d.filter(o => o && typeof o.code === "string" && typeof o.token === "string").slice(0, 20);
  } catch { return []; }
}

export function rememberOrder(storage, order) {
  const next = [{ code: order.code, token: order.token }, ...loadStoredOrders(storage).filter(o => o.code !== order.code)].slice(0, 20);
  try { storage.setItem(ORDERS_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
}

export async function createOrder(client, lines, buyer) {
  const { data, error } = await client.rpc("create_order", buildCreateOrderArgs(lines, buyer));
  if (error) throw new Error(error.message || "Could not place order");
  return data;
}

export async function fetchMyOrders(client, stored) {
  if (!stored.length) return [];
  const { data, error } = await client.rpc("get_my_orders", { p_codes: stored.map(o => o.code), p_tokens: stored.map(o => o.token) });
  if (error) throw new Error(error.message || "Could not load orders");
  return Array.isArray(data) ? data : [];
}
