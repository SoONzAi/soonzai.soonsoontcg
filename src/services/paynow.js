// PayNow (SGQR / EMVCo) payload builder. Pure functions, no network.
const tlv = (id, value) => id + String(value.length).padStart(2, "0") + value;

export function crc16(text) {
  let crc = 0xFFFF;
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function normalizeProxy(proxy) {
  const raw = String(proxy?.value ?? "").trim();
  if (proxy?.type === "uen") { const u = raw.replace(/\s+/g, "").toUpperCase(); return /^[0-9A-Z]{9,10}$/.test(u) ? u : ""; }
  const digits = raw.replace(/\D/g, "").replace(/^65(?=\d{8}$)/, "");
  return /^[3689]\d{7}$/.test(digits) ? `+65${digits}` : "";
}

export function buildPayNowPayload({ proxy, amountSgd, reference, merchantName = "SoonSoonTCG" }) {
  const proxyValue = normalizeProxy(proxy);
  const amount = Math.round(Number(amountSgd) * 100) / 100;
  const ref = String(reference ?? "").replace(/[^0-9A-Za-z-]/g, "").slice(0, 25);
  if (!proxyValue || !(amount > 0) || !ref) return "";
  const account = tlv("00", "SG.PAYNOW") + tlv("01", proxy.type === "uen" ? "2" : "0") + tlv("02", proxyValue) + tlv("03", "0");
  const body = tlv("00", "01") + tlv("01", "12") + tlv("26", account) + tlv("52", "0000") + tlv("53", "702")
    + tlv("54", amount.toFixed(2)) + tlv("58", "SG") + tlv("59", String(merchantName).slice(0, 25) || "SoonSoonTCG")
    + tlv("60", "Singapore") + tlv("62", tlv("01", ref)) + "6304";
  return body + crc16(body);
}
