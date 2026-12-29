# Cart, Checkout, Sealed and Auto Pictures Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add cart + on-site checkout + orders, on-site enquiries, hidden phone number, social links, a polished Sealed category and optional auto-filled pictures.

**Architecture:** Pure logic lives in new dependency-free modules under `src/services/` (`cart.js`, `orders.js`, `picture-finder.js`, `sealed.js`) tested with `node --test`. UI lives in new `src/features/shop/*.js` modules using the existing `register(appContext)` pattern, registered in `src/app/register-features.js` and routed in `src/app/routing.js`. Orders/enquiries are stored in Supabase through `security definer` RPCs; totals are always computed server-side.

**Tech Stack:** Vanilla ES modules, Supabase (client at `appContext.supabaseClient`), GitHub Pages, `node --test` (Node >= 18) for pure modules.

**Spec:** `docs/superpowers/specs/2026-12-29-cart-checkout-sealed-design.md`

## Global Constraints

- Delivery fee: **S$3 flat, SingPost SmartPac** (`DELIVERY_FEE_SGD = 3`); meetup/self-collection **S$0**.
- Currency for orders is **SGD** (`cards.price_sgd`). Cards without `price_sgd` cannot be added to cart (show "Enquire for price").
- Owner phone `<owner phone>` / `<owner phone>` must appear **nowhere** in shipped files (HTML, JS, CSS, SQL committed to the repo). It is stored only in the `shop_settings` table and returned by RPC only for orders in status `confirmed`, `paid` or `shipped`.
- Socials: Instagram, YouTube, TikTok, all handle `@SoonSoonTCG` (TikTok `https://www.tiktok.com/@soonsoontcg`; Instagram `https://www.instagram.com/soonsoontcg/`; YouTube `https://www.youtube.com/@SoonSoonTCG`). Carousell link stays.
- Owner = Supabase `auth.role() = 'authenticated'` (same as existing RLS). Public = `anon`.
- Own uploaded images are never overwritten by auto pictures.
- Do not copy code or styling from bakaripztcg.app.
- No payment gateway, no buyer accounts. Follow existing code style (`register(appContext)`, `appContext.$`, `appContext.view.innerHTML`), existing CSS custom properties and a new stylesheet `src/styles/30-shop.css`.
- SQL changes ship as one new dated file `2026-12-30-v01-CART-ORDERS-ENQUIRIES.sql` that the owner runs in the Supabase SQL editor; do not run it against production from the agent.

## Review Focus

1. Card sold/reserved between add-to-cart and checkout: flagged in cart, excluded from totals, order creation rejects it with a clear message.
2. Tampered or corrupt localStorage cart (bad JSON, negative or huge qty, unknown ids): treated as empty/clamped, never throws.
3. Double-click or reload on "Place order": only one order is created (button disabled + client idempotency key).
4. Buyer sends fake prices/totals: server ignores them and recomputes from `cards.price_sgd`.
5. One buyer reading another buyer's order, or the phone before confirmation: RPC returns nothing without the matching code + token; phone absent from page source and from unconfirmed responses.

---

### Task 1: Test harness + Sealed category polish

**Files:**
- Create: `package.json` (`{"private":true,"type":"module"}`), `src/services/sealed.js`, `tests/sealed.test.js`
- Modify: `src/features/owner/forms.js` (Format change handler near line 1161, label near 250-265), `src/features/inventory/page.js` (line ~30 tab list: confirm Sealed tab visible)

**Interfaces:**
- Produces: `SEALED_PRODUCT_TYPES: readonly string[]` = `["Booster Box","Booster Pack","Elite Trainer Box","Special Collection","Tin","Bundle","Other"]`; `isSealedFormat(format: string): boolean` (case-insensitive `"sealed"`).

- [ ] **Step 1: Write failing tests** in `tests/sealed.test.js`: `isSealedFormat("Sealed")` and `("sealed")` true, `("Raw")` false, `(undefined)` false; `SEALED_PRODUCT_TYPES` contains `"Booster Box"` and `"Special Collection"`.
- [ ] **Step 2: Run** `node --test tests/` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement `src/services/sealed.js`.**
- [ ] **Step 4: Run** `node --test tests/` — Expected: PASS.
- [ ] **Step 5: In `forms.js`**, when Format is Sealed, relabel the Rarity field "Product type" and replace its options with `SEALED_PRODUCT_TYPES` (store value in the existing `rarity` column; no schema change); restore original label/options for Raw/Graded. Import the module with a relative path. Condition is already forced to SEALED by existing code (line ~1105).
- [ ] **Step 6: Verify in browser** (serve with `python3 -m http.server`, owner login): add a Sealed listing, it appears under the Sealed tab/filter and its tile shows "Sealed" and the product type; editing an existing Raw card is unaffected.
- [ ] **Step 7: Commit** `add sealed product types and test harness`.

### Task 2: Remove public phone number, add social links

**Files:**
- Modify: `index.html` (wa.me links at ~181, 259, 345, 379), `src/features/cards/details.js` (~847-852, 881-895, 1886), `src/features/content/giveaways-data.js` (~50, 60, 548), `src/features/content/information.js` (~25, 39, 66, 91), `src/features/owner/*` or wherever `FB_POST_DEFAULTS.whatsappUrl` is used.
- Test: `tests/no-phone.test.js`

**Interfaces:**
- Produces: `appContext.COLLECT_SOCIAL_LINKS` gains `instagram`, `youtube` (keeps `tiktok`, `carousellSG`; `whatsapp` removed). `appContext.collectSocialLinksHtml()` renders Instagram, YouTube, TikTok, Carousell icons.

- [ ] **Step 1: Write failing test** `tests/no-phone.test.js`: read every `*.html|*.js|*.css|*.json|*.xml` under repo root (skip `node_modules`, `docs/`, `.git`, `tests/`), assert none contains `<owner phone>` or `<owner phone>` or `the numeric wa.me form`.
- [ ] **Step 2: Run** `node --test tests/no-phone.test.js` — Expected: FAIL listing the files.
- [ ] **Step 3: Replace** each WhatsApp icon/link with the three social icons (reuse existing icon markup style; add inline SVG for YouTube/Instagram). Delete `shareCurrentCardWhatsApp` button wiring and the "contact via WhatsApp" copy in `information.js`; reword to "Enquire on this site or message us on Instagram/TikTok". Remove `whatsappUrl` from `FB_POST_DEFAULTS` and any code reading it.
- [ ] **Step 4: Run** `node --test tests/` — Expected: PASS.
- [ ] **Step 5: Verify in browser:** header, footer, About, Contact, card details and giveaway pages show IG/YT/TikTok with `@SoonSoonTCG` titles and no WhatsApp; no console errors.
- [ ] **Step 6: Commit** `hide phone number, add Instagram/YouTube/TikTok links`.

### Task 3: Cart logic (pure)

**Files:** Create `src/services/cart.js`, `tests/cart.test.js`.

**Interfaces:**
- Produces:
  - `CART_KEY = "soonsoon_cart_v1"`, `DELIVERY_FEE_SGD = 3`, `MAX_LINE_QTY = 20`
  - `type Line = {cardId: string, qty: number}`
  - `loadCart(storage: {getItem(k): string|null}): Line[]` — never throws; invalid JSON/shape → `[]`; qty clamped to integer 1..`MAX_LINE_QTY`; duplicate ids merged; non-string ids dropped.
  - `saveCart(storage, lines: Line[]): void`
  - `addToCart(lines, cardId, maxQty): Line[]` (immutable; never exceeds `maxQty`)
  - `setQty(lines, cardId, qty, maxQty): Line[]` (qty<=0 removes)
  - `removeFromCart(lines, cardId): Line[]`
  - `priceCart(lines, cardsById: Record<string, {name, price_sgd, availability, quantity}>, method: "smartpac"|"meetup"): {items: {cardId, name, qty, unitSgd, lineSgd, problem?: "missing"|"unavailable"|"no_price"}[], subtotal: number, delivery: number, total: number}` — only lines without `problem` count toward totals; `delivery` is 3 for `smartpac` when at least one valid item, else 0; `meetup` 0.

- [ ] **Step 1: Write failing tests**: single card `price_sgd 120` qty 1 smartpac → subtotal 120, delivery 3, total 123; same with meetup → total 120; card `availability:"Sold"` → `problem:"unavailable"`, subtotal 0, delivery 0; `price_sgd:null` → `"no_price"`; unknown id → `"missing"`; `loadCart` with `"not json"`, `'[{"cardId":"a","qty":-5}]'`, `'[{"cardId":"a","qty":9999},{"cardId":"a","qty":1}]'` → `[]`, `[{a,1}]`, `[{a,20}]`; `addToCart` with `maxQty 1` called twice keeps qty 1.
- [ ] **Step 2: Run** `node --test tests/cart.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement `src/services/cart.js`.**
- [ ] **Step 4: Run** `node --test tests/` — Expected: PASS.
- [ ] **Step 5: Commit** `add cart logic`.

### Task 4: Database: orders, enquiries, settings (SQL only)

**Files:** Create `2026-12-30-v01-CART-ORDERS-ENQUIRIES.sql`; append a section to `PRODUCTION-DEPLOY.txt` describing how to run it and how to set `shop_settings` rows.

**Interfaces (Produces):**
- Tables: `orders(id uuid pk, code text unique, token_hash text, buyer_name text, contact_type text check in ('instagram','telegram','email','phone'), contact_value text, method text check in ('smartpac','meetup'), address text, note text, subtotal numeric, delivery_fee numeric, total numeric, status text default 'pending' check in ('pending','confirmed','paid','shipped','cancelled'), created_at timestamptz)`, `order_items(id, order_id fk, card_id uuid, name_snapshot text, qty int, unit_sgd numeric)`, `enquiries(id, name, contact_type, contact_value, message, card_id uuid null, status text default 'new', created_at)`, `shop_settings(key text pk, value text)`.
- RLS: all four tables owner-only (`auth.role()='authenticated'`) for select/update/delete; no anon access to the tables themselves. `shop_settings` keys used: `paynow_instructions`, `paynow_qr_url`, `emergency_phone`.
- RPCs (all `security definer`, `set search_path = public`, `grant execute to anon, authenticated`):
  - `create_order(p_items jsonb, p_buyer jsonb) returns jsonb` → `{code, token}`. `p_items = [{card_id, qty}]`; `p_buyer = {name, contact_type, contact_value, method, address, note}`. Validates 1..20 items, name/contact non-empty and ≤200 chars, address required for `smartpac`; locks each card row, requires `availability = 'Available'`, `price_sgd is not null`, `qty <= quantity`; raises readable errors (`'Card "X" is no longer available'`); computes subtotal, `delivery_fee = 3` for smartpac else 0; token = `gen_random_uuid()::text`, stored as sha256 hex.
  - `get_my_orders(p_codes text[], p_tokens text[]) returns jsonb` → array of `{code, status, method, subtotal, delivery_fee, total, created_at, items:[{name,qty,unit_sgd}], payment?: {instructions, qr_url, emergency_phone}}` for rows where sha256(token) matches; `payment` only when status in `confirmed|paid|shipped`; arrays capped at 20, lengths must match.
  - `create_enquiry(p_name text, p_contact_type text, p_contact_value text, p_message text, p_card_id uuid) returns void` (message ≤ 2000 chars).
- Owner order transitions use ordinary table UPDATE via RLS; marking `paid` is done client-side by the owner page calling `updateCardStorage` (Task 7).

- [ ] **Step 1: Write the SQL file** idempotently (`create table if not exists`, `drop policy if exists`, `create or replace function`); enable RLS on all tables; do NOT include the phone number — the owner inserts `emergency_phone` through the SQL editor (instructions in `PRODUCTION-DEPLOY.txt`).
- [ ] **Step 2: Validate syntax** with the Supabase MCP `execute_sql` inside a `begin; ... rollback;` block against a **branch/dev** project only, or with `psql --single-transaction` on a local Postgres. If neither is available, state that it was not executed and have the owner run it.
- [ ] **Step 3: Verify (after owner runs it):** as anon, `select * from orders` returns 0 rows/denied; `create_order` with a non-Available card raises the message; `get_my_orders` with a wrong token returns `[]`.
- [ ] **Step 4: Commit** `add orders, enquiries and settings schema`.

### Task 5: Orders service (client wrapper, pure parts tested)

**Files:** Create `src/services/orders.js`, `tests/orders.test.js`.

**Interfaces:**
- Consumes: `Line` from Task 3.
- Produces:
  - `ORDERS_KEY = "soonsoon_orders_v1"`; `type StoredOrder = {code: string, token: string}`
  - `loadStoredOrders(storage): StoredOrder[]` (never throws; max 20, newest first), `rememberOrder(storage, order: StoredOrder): void`
  - `validateBuyer(b: {name, contactType, contactValue, method, address}): {ok: boolean, errors: Record<string,string>}` — name and contactValue required; `contactType` in instagram/telegram/email/phone; email must contain `@`; address required when `method==="smartpac"`.
  - `buildCreateOrderArgs(lines: Line[], buyer): {p_items: {card_id,qty}[], p_buyer: object}`
  - `async createOrder(client, lines, buyer): Promise<{code,token}>` and `async fetchMyOrders(client, stored: StoredOrder[]): Promise<object[]>` — thin wrappers over the RPCs; throw `Error(message)` using the RPC error message.

- [ ] **Step 1: Write failing tests**: `validateBuyer` rejects empty name, bad email, smartpac without address, accepts meetup without address; `buildCreateOrderArgs` output contains only `card_id` and `qty` (no prices); `loadStoredOrders("garbage")`→`[]`; `rememberOrder` keeps newest first and caps at 20.
- [ ] **Step 2: Run** `node --test tests/orders.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement.** RPC wrappers call `client.rpc("create_order", args)` / `client.rpc("get_my_orders", {p_codes, p_tokens})`.
- [ ] **Step 4: Run** `node --test tests/` — Expected: PASS.
- [ ] **Step 5: Commit** `add orders service`.

### Task 6: Cart + checkout UI, recent orders

**Files:**
- Create: `src/features/shop/cart.js`, `src/features/shop/checkout.js`, `src/styles/30-shop.css`
- Modify: `src/app/register-features.js` (import + register both), `src/app/routing.js` (routes `cart` and `checkout`; one page "cart" showing items, then checkout form, then recent orders below), `index.html` (cart icon with count badge in desktop + mobile nav; link new stylesheet), `src/features/cards/details.js` and `src/features/cards/tiles.js` ("Add to cart" button on Available cards with `price_sgd`; "Enquire for price" otherwise)

**Interfaces:**
- Consumes: Task 3 (`loadCart`, `saveCart`, `addToCart`, `setQty`, `removeFromCart`, `priceCart`), Task 5 (`createOrder`, `fetchMyOrders`, `validateBuyer`, `loadStoredOrders`, `rememberOrder`).
- Produces: `appContext.addCardToCart(cardId: string): void` (toast "Added to cart"), `appContext.cartCount(): number`, `appContext.renderCartPage(): void`.

- [ ] **Step 1:** Implement `shop/cart.js` registering `addCardToCart`, `cartCount`, header badge refresh (`document` event `soonsoon:cart-changed`), and `renderCartPage` listing lines with qty +/- and remove, empty state ("Your cart is empty" + Browse link), and problem rows ("No longer available", struck through).
- [ ] **Step 2:** Implement `shop/checkout.js` inside the cart page: delivery choice (SingPost SmartPac S$3 / Meetup S$0), summary (subtotal, delivery, total in SGD), form fields from `validateBuyer`, "Place order" button (disabled while submitting; one in-flight request). On success: `rememberOrder`, clear cart, show "Order <code> placed. We'll confirm shortly; payment details appear here once confirmed." On error show the RPC message and keep the cart.
- [ ] **Step 3:** "Recent orders" section below: `fetchMyOrders` for stored orders, each with code, date, status chip, items, total; when `payment` present show instructions, QR image (`payment.qr_url`) and the emergency phone labelled "Emergency contact (use only if needed)". Empty state: "No recent orders on this device."
- [ ] **Step 4:** Add buttons on tiles/details; refresh badge. Add `30-shop.css` (mobile first, reuse theme variables).
- [ ] **Step 5: Verify in browser** against the dev Supabase with Task 4 SQL applied: add two cards, see total with +S$3, switch to Meetup (+S$0), place an order, see it under Recent orders as Pending with no phone; reload the page, order still listed; mark a card Sold in another tab and confirm the cart row is flagged; run the page source search for `<phone digits>` → no match.
- [ ] **Step 6: Commit** `add cart, checkout and recent orders`.

### Task 7: Owner orders page, payment settings, enquiry inbox

**Files:**
- Create: `src/features/shop/owner-orders.js`, `src/features/shop/enquiries.js`
- Modify: `src/app/register-features.js`, `src/app/routing.js` (owner-only routes `orders`, `enquiries`), `index.html` (owner-only nav links "Orders", "Enquiries" next to existing owner links), `src/features/content/information.js` (contact page form), `src/features/cards/details.js` ("Ask about this card" button opening a small form)
- Create (service): `src/services/enquiries.js` exporting `validateEnquiry({name, contactType, contactValue, message}): {ok, errors}` and `async sendEnquiry(client, enquiry, cardId?: string)`; test in `tests/enquiries.test.js` (empty message rejected, message > 2000 chars rejected, valid accepted).

**Interfaces:**
- Consumes: `orders`, `order_items`, `enquiries`, `shop_settings` tables via `appContext.supabaseClient`; `appContext.updateCardStorage(card)`; `appContext.requireOwner(action)`.
- Produces: `appContext.renderOwnerOrdersPage()`, `appContext.renderEnquiriesPage()`, `appContext.openEnquiryForm(cardId?: string)`.

- [ ] **Step 1: Write failing tests** for `validateEnquiry` (above), run `node --test tests/enquiries.test.js` — FAIL; implement `src/services/enquiries.js`; run — PASS.
- [ ] **Step 2:** Owner orders page: list newest first with buyer, contact, method/address, items, total, status select (pending → confirmed → paid → shipped, or cancelled). Setting **paid** sets each item's card to `availability: "Sold"` (or `Reserved` for status `confirmed` — owner choice via a checkbox "Reserve cards on confirm", default on) using `updateCardStorage`; cancelling an order restores `Available` only if the owner ticks "Release cards". Settings panel edits `shop_settings` keys `paynow_instructions`, `paynow_qr_url`, `emergency_phone` (the phone input is only ever rendered on this owner page).
- [ ] **Step 3:** Enquiry form (contact page and card details modal) calling `sendEnquiry`; success toast "Sent. We'll reply on the contact you gave." Owner inbox lists enquiries with card link, mark replied/archive.
- [ ] **Step 4: Verify in browser:** place an order as a visitor, confirm it as owner, reload the visitor tab → status Confirmed and payment block with phone appears; cancel → payment block gone; submit an enquiry and see it in the inbox; anon session cannot open `#/orders` (redirects/denied).
- [ ] **Step 5: Commit** `add owner orders, payment settings and enquiries`.

### Task 8: Auto pictures (optional feature)

**Files:**
- Create: `src/services/picture-finder.js`, `tests/picture-finder.test.js`
- Modify: `src/features/owner/forms.js` ("Find picture" button beside the image uploader), `src/features/owner/image-maintenance.js` (bulk "Fill pictures" tool), `src/features/owner/export.js` (expose existing `findStockImage` on `appContext` if not already, no behavior change)

**Interfaces:**
- Produces:
  - `tcgplayerImageUrl(productId: number): string` → `https://tcgplayer-cdn.tcgplayer.com/product/${productId}_in_1000x1000.jpg`
  - `normalizeSealedName(name: string): string` (lowercase, strip punctuation, remove words `pokemon`, `tcg`, `the`, collapse spaces)
  - `matchSealedProduct(query: string, products: {productId:number, name:string, groupName?:string}[]): {productId:number, name:string} | null` — best token-overlap score; returns null below 0.6 overlap.
  - `async findPictureForCard(card, deps: {fetchJson(url): Promise<any>, findStockImage(card): Promise<string>}): Promise<string>` — Sealed → `tcgcsv.com/tcgplayer/3/groups` then products of the group whose name best matches `card.set`/`card.series`, falling back to scanning the 5 newest groups; other formats → `deps.findStockImage(card)`; returns `""` when nothing found. Never rejects.
- Consumes: existing `lookupStock/findStockImage` (TCGdex) in `export.js`; data source `https://tcgcsv.com/tcgplayer/3/<groupId>/products` (fields `productId`, `name`, `imageUrl`).

- [ ] **Step 1: Write failing tests**: `tcgplayerImageUrl(613665)` equals the URL above; `matchSealedProduct("Surging Sparks Booster Box", [{productId:1,name:"Surging Sparks Booster Box"},{productId:2,name:"Surging Sparks Elite Trainer Box"}])` → productId 1; unrelated query → `null`; `findPictureForCard` with stub deps returns `""` (not throws) when `fetchJson` rejects, and returns the stock URL for a Raw card via `deps.findStockImage`.
- [ ] **Step 2: Run** `node --test tests/picture-finder.test.js` — FAIL.
- [ ] **Step 3: Implement** `picture-finder.js`.
- [ ] **Step 4: Run** `node --test tests/` — PASS.
- [ ] **Step 5: UI:** "Find picture" button fills the image field with the result only when the form has no images (otherwise asks first); bulk tool lists live cards without images, "Fill pictures" processes them sequentially with progress text and a skipped/not-found count, never touching cards that already have images.
- [ ] **Step 6: Verify in browser:** a Raw Pikachu with set+number gets a TCGdex image; a Sealed "Booster Box" with a set name gets a TCGplayer image; a card with an uploaded photo is untouched.
- [ ] **Step 7: Commit** `add optional auto pictures`.

### Task 9: Final checks

- [ ] **Step 1:** `node --test tests/` all pass; `grep -rn "<owner phone digits>\|the numeric wa.me form" --include=*.html --include=*.js --include=*.css --include=*.sql .` returns nothing.
- [ ] **Step 2:** Update `README.md` features and social list (remove empty WhatsApp line, add IG/YT/TikTok, cart and orders).
- [ ] **Step 3:** Bump cache-busting `?v=` strings in `register-features.js` for every changed imported module so GitHub Pages serves fresh files.
- [ ] **Step 4: Commit** `docs and cache bust for shop features`.
