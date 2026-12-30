import test from "node:test";
import assert from "node:assert/strict";
import { register, initialize } from "../src/app/theme.js";

// A tiny page: one theme button, a body with a class list, and a click that reaches the button's own
// listener first and then the document-level listener, the way a real browser delivers it.
function setup(startLight = false) {
  const classes = new Set(startLight ? ["light-mode"] : []);
  const store = new Map(startLight ? [["collect-tcg-theme", "light"]] : []);
  const docHandlers = [];
  const btn = { handlers: [], addEventListener(t, f) { if (t === "click") this.handlers.push(f); }, closest() { return btn; }, textContent: "", querySelector: () => null, setAttribute() {} };
  global.document = {
    body: { classList: { toggle(c, on) { if (on) classes.add(c); else classes.delete(c); }, contains: c => classes.has(c) } },
    querySelectorAll: () => [btn],
    addEventListener(t, f) { if (t === "click") docHandlers.push(f); },
    querySelector: () => null
  };
  global.window = { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  const appContext = { view: { addEventListener() {} }, localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }, $: id => (id === "themeToggle" ? btn : null) };
  register(appContext);
  initialize(appContext, {});
  const click = () => {
    const e = { target: btn, stopPropagation() {} };
    btn.handlers.forEach(f => f(e));      // the button's own listener
    docHandlers.forEach(f => f(e));       // then the page-wide one it bubbles to
  };
  return { classes, store, click };
}

test("one click on the theme button switches dark to light", () => {
  const { classes, store, click } = setup(false);
  click();
  assert.equal(classes.has("light-mode"), true);
  assert.equal(store.get("collect-tcg-theme"), "light");
});
test("one click switches light back to dark", () => {
  const { classes, click } = setup(true);
  click();
  assert.equal(classes.has("light-mode"), false);
});
test("two clicks return to where it started", () => {
  const { classes, click } = setup(false);
  click(); click();
  assert.equal(classes.has("light-mode"), false);
});
