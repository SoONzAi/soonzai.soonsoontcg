const CONTACT_TYPES = ["instagram", "telegram", "email", "phone"];

export function validateEnquiry(e) {
  const errors = {};
  if (!String(e?.name ?? "").trim()) errors.name = "Please enter your name";
  if (!CONTACT_TYPES.includes(e?.contactType)) errors.contactType = "Choose how we can reach you";
  const cv = String(e?.contactValue ?? "").trim();
  if (!cv) errors.contactValue = "Please enter your contact details";
  else if (e?.contactType === "email" && !cv.includes("@")) errors.contactValue = "Enter a valid email address";
  const msg = String(e?.message ?? "").trim();
  if (!msg) errors.message = "Please enter a message";
  else if (msg.length > 2000) errors.message = "Message is too long (max 2000 characters)";
  return { ok: Object.keys(errors).length === 0, errors };
}

export async function sendEnquiry(client, e, cardId = null) {
  const { error } = await client.rpc("create_enquiry", {
    p_name: String(e.name).trim(), p_contact_type: e.contactType, p_contact_value: String(e.contactValue).trim(),
    p_message: String(e.message).trim(), p_card_id: cardId || null
  });
  if (error) throw new Error(error.message || "Could not send enquiry");
}
