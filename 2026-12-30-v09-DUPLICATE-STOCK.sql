-- v09: remove the duplicate stock listings made by importing the same file twice on 29 Dec 2026 (the second import, 16:29, copied
-- 61 cards that the first import, 11:59, had already added). Keeps the OLDEST row of each identical set and deletes the newer copies.
-- "Identical" = same name, set, card number, grading, condition, availability, price and quantity. WTB rows are not touched.
-- Orders keep a copy of the card name, so deleting a listing cannot break an order.
-- Run in the Supabase SQL editor (owner). Safe to run twice.
-- Preview first (should list 61 rows):
--   select name, series, card_code, price_sgd, created_at from public.cards c where availability <> 'WTB' and exists (
--     select 1 from public.cards o where o.id <> c.id and o.availability = c.availability and upper(o.name) = upper(c.name)
--       and coalesce(o.series,'') = coalesce(c.series,'') and coalesce(o.card_code,'') = coalesce(c.card_code,'')
--       and o.grading is not distinct from c.grading and o.condition is not distinct from c.condition
--       and o.price_sgd is not distinct from c.price_sgd and o.quantity is not distinct from c.quantity
--       and (o.created_at, o.id) < (c.created_at, c.id)) order by name;
begin;

delete from public.cards
where id in (
  select id from (
    select id,
           row_number() over (
             partition by upper(name), coalesce(series, ''), coalesce(card_code, ''), grading, condition, availability, price_sgd, quantity
             order by created_at asc, id asc
           ) as rn
    from public.cards
    where availability <> 'WTB'
  ) ranked
  where rn > 1
);

commit;
