import test from "node:test";
import assert from "node:assert/strict";
import { describeAlertStatus } from "../src/services/alerts.js";

const good = { pg_net_installed: true, trigger_installed: true, telegram_configured: true, whatsapp_configured: false, recent_requests: [] };

test("everything installed and Telegram set up reads as ready", () => {
  const r = describeAlertStatus(good);
  assert.equal(r.ready, true);
  assert.ok(r.lines.some(l => l.ok && /Telegram/.test(l.text)));
});
test("missing trigger tells the owner to run the v02/v03 SQL", () => {
  const r = describeAlertStatus({ ...good, trigger_installed: false });
  assert.equal(r.ready, false);
  assert.ok(r.lines.some(l => !l.ok && /v03/.test(l.text)));
});
test("missing pg_net is reported", () => {
  const r = describeAlertStatus({ ...good, pg_net_installed: false });
  assert.equal(r.ready, false);
  assert.ok(r.lines.some(l => !l.ok && /pg_net/.test(l.text)));
});
test("no channel configured is not ready", () => {
  const r = describeAlertStatus({ ...good, telegram_configured: false });
  assert.equal(r.ready, false);
  assert.ok(r.lines.some(l => !l.ok && /bot token/i.test(l.text)));
});
test("recent failed requests are surfaced with their status", () => {
  const r = describeAlertStatus({ ...good, recent_requests: [{ id: 3, status_code: 401, detail: "Unauthorized" }, { id: 2, status_code: 200, detail: "" }] });
  assert.ok(r.lines.some(l => !l.ok && /401/.test(l.text)));
});
test("a null or odd response does not throw", () => {
  assert.equal(describeAlertStatus(null).ready, false);
  assert.equal(describeAlertStatus({}).ready, false);
});
