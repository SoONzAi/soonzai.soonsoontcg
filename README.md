# SoonSoonTCG

Official website for **SoonSoonTCG**.

A dedicated trading card collector and vendor based in Singapore, focus on modern and vintage Pokémon cards in raw and graded slabs.

## Website Features

- Browse our current card inventory in real-time
- Multi-currency support (SGD, MYR, USD, Crypto)
- Filter cards by game, format, grade/condition, language, and era
- High-resolution card photos with multi-angle views
- Cart and on-site checkout (SingPost SmartPac S$3, or meetup), with Recent orders
- On-site enquiry form, no phone number published
- Sealed category for booster boxes, packs and collections
- Optional auto pictures: TCGdex for singles, TCGplayer for sealed
- Watch collection showcases and PSA returns

## Trading Card Games

- Pokémon
- One Piece Card Game
- Other collectible card games

## Connect with Us

- **Instagram:** [@soonsoontcg](https://www.instagram.com/soonsoontcg/)
- **Telegram:** [@soonsoontcg](https://t.me/soonsoontcg)
- **YouTube:** [@soonsoontcg](https://www.youtube.com/@soonsoontcg)
- **Carousell:** [@xsoonx](https://www.carousell.sg/u/xsoonx/)
- **TikTok:** [@soonsoontcg](https://www.tiktok.com/@soonsoontcg) 

## Website

Hosted using **GitHub Pages**.

---

© SoonSoonTCG

## Maintenance

- Tests: `node --test tests/`
- Orders/enquiries schema: run `2026-12-30-v01-CART-ORDERS-ENQUIRIES.sql` in Supabase (see `PRODUCTION-DEPLOY.txt`).
- Refresh the sealed-product picture index when new sets release: `node tools/build-sealed-index.mjs`, then commit `assets/sealed-index.json`.
