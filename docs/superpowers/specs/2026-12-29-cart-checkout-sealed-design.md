# Cart, checkout, Sealed category and auto pictures: design

## Intent
Let buyers add several listings to a cart and place one order on the website, with the owner's phone number kept private. Add a Sealed category and an optional way to fill listing pictures automatically.

## Goals
1. **Cart**: "Add to cart" on Available listings (qty 1 each unless quantity > 1), header cart icon, cart page. Stored in the browser (localStorage).
2. **Checkout**: item summary, delivery fee, buyer name and contact (Instagram / Telegram / email / phone, buyer's choice), Place order. Delivery = flat **S$3, SingPost SmartPac**. Self-collection/meetup = S$0 (owner confirms location after order).
3. **Orders**: new Supabase `orders` + `order_items` tables. Buyer sees **Recent orders** below checkout (this browser only) with status (Pending, Confirmed, Paid, Shipped, Cancelled). Payment instructions (PayNow QR/UEN, set by owner in a settings row) appear only once the owner marks the order Confirmed. Owner page lists orders, changes status; Paid marks cards Reserved/Sold.
4. **Privacy**: remove the public phone number and every `wa.me` link. Phone is shown to a buyer only on a Confirmed order, as an emergency contact.
5. **Enquiries stay on the website**: enquiry form (name, contact, message, optional card) saves to an `enquiries` table and shows in an owner inbox.
6. **Social links** (marketing): Instagram, YouTube, TikTok, all `@SoonSoonTCG`, in header/footer/about/contact. Carousell stays.
7. **Sealed category**: format "Sealed" selectable in Add/Edit, an inventory filter and tab, with fields: product type (Booster Box, Pack, ETB, Collection, Other), language, set.
8. **Auto pictures (optional)**: "Find picture" button in add/edit and a bulk "Fill pictures" tool. Singles from TCGdex (`assets.tcgdex.net`, no key), sealed from TCGplayer CDN (`tcgplayer-cdn.tcgplayer.com/product/<id>_in_1000x1000.jpg`) with product ids from `tcgcsv.com` (category 3). Own uploads always win and are never overwritten. Reuses the existing TCGdex stock-image code in `owner/export.js`.

## Non-goals
Online payment gateway; accounts/login for buyers; stock decrement before the owner confirms; copying any of bakaripztcg.app's code or design.

## Anti-goals
Phone number visible anywhere before confirmation; a buyer able to read other buyers' orders; auto-pictures replacing real photos.

## Constraints
Static GitHub Pages site (vanilla JS modules under `src/features`), Supabase backend with RLS. Schema changes ship as a dated `.sql` file the owner runs in Supabase. Orders are readable publicly only through a function taking order codes + secret tokens held in the buyer's browser.

## Approaches
- **A (chosen): Supabase orders + on-site status.** Fits the existing stack; owner manages from the site; phone stays private.
- B: Cart that only builds a WhatsApp/IG message. Simplest, but the number goes public, no order record. Rejected (conflicts with privacy goal).
- C: Third-party shop plugin (Shopify buy button etc.). Rebuilds the site; rejected.

## Order of work
(1) Sealed category, (2) privacy cleanup + socials + on-site enquiry, (3) cart/checkout/orders + owner orders page, (4) auto pictures.

## Left to the builder
Visual styling (match existing theme), exact SQL/RLS, handling of quantity > 1, cart cleanup when a card is sold.
