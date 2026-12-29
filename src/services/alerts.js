// Turns the owner_alert_status() result into plain-English lines for the Orders page.
export function describeAlertStatus(s) {
  const lines = [];
  const add = (ok, text) => lines.push({ ok, text });
  const st = s && typeof s === "object" ? s : {};

  add(!!st.pg_net_installed, st.pg_net_installed ? "pg_net (sends the alerts) is installed" : "pg_net is not installed: run 2026-12-30-v03-CONTACT-ALERT-DIAGNOSTICS.sql in Supabase");
  add(!!st.trigger_installed, st.trigger_installed ? "New-order trigger is installed" : "New-order trigger is missing: run 2026-12-30-v03-CONTACT-ALERT-DIAGNOSTICS.sql in Supabase");
  add(!!st.telegram_configured, st.telegram_configured ? "Telegram is set up" : "Telegram is not set up: fill in the bot token and chat id above, then Save");
  add(!!st.whatsapp_configured, st.whatsapp_configured ? "WhatsApp (CallMeBot) is set up" : "WhatsApp alerts are not set up (optional)");

  const recent = Array.isArray(st.recent_requests) ? st.recent_requests : [];
  for (const r of recent) {
    const code = Number(r.status_code);
    if (!(code >= 200 && code < 300)) add(false, `Recent alert request #${r.id} failed${code ? ` (HTTP ${code})` : ""}${r.detail ? `: ${String(r.detail).slice(0, 120)}` : ""}`);
  }

  // WhatsApp is optional; everything else must be fine, and at least one channel must be configured.
  const ready = !!st.pg_net_installed && !!st.trigger_installed && (!!st.telegram_configured || !!st.whatsapp_configured);
  return { ready, lines };
}
