-- v07: sealed products stored as Sealed (format Sealed, condition SEALED, product type in rarity) so the Sealed filter finds them.
-- Run in the Supabase SQL editor (owner). Safe to run twice.
-- 8 listings.
begin;
update public.cards set format = 'Sealed', condition = 'SEALED', rarity = 'Booster Pack' where id = '8e96f1bb-7a34-489f-ac82-21c22c6fa394' and format is distinct from 'Sealed'; -- ABYSS EYE BOOSTER PACK -> Booster Pack
update public.cards set format = 'Sealed', condition = 'SEALED', rarity = 'Special Collection' where id = '66c540ec-fcaa-4282-a7db-28d7efcc01a8' and format is distinct from 'Sealed'; -- CHAMPION'S PATH COLLECTION [HATTERENE V] -> Special Collection
update public.cards set format = 'Sealed', condition = 'SEALED', rarity = 'Booster Pack' where id = 'fddd8937-5771-4913-9d7c-a45fa21c6159' and format is distinct from 'Sealed'; -- FIRST PARTNER COLLECTION 2026 SERIES 3 BOOSTER PACK -> Booster Pack
update public.cards set format = 'Sealed', condition = 'SEALED', rarity = 'Other' where id = 'bd1da1eb-1b9a-4f3b-b54f-83fb3370275d' and format is distinct from 'Sealed'; -- DELUXE BATTLE DECK [NINETALES EX] -> Other
update public.cards set format = 'Sealed', condition = 'SEALED', rarity = 'Special Collection' where id = '2769f7af-54ef-4128-bf7a-8d371dd67585' and format is distinct from 'Sealed'; -- MEGA CHARIZARD X EX ULTRA PREMIUM COLLECTION -> Special Collection
update public.cards set format = 'Sealed', condition = 'SEALED', rarity = 'Special Collection' where id = 'ce45a34b-0d22-41ee-b08e-031a952c5722' and format is distinct from 'Sealed'; -- PRISMATIC EVOLUTIONS SUPER PREMIUM COLLECTION -> Special Collection
update public.cards set format = 'Sealed', condition = 'SEALED', rarity = 'Special Collection' where id = 'af46aa2f-235d-4554-8eb0-8e2b5e22416a' and format is distinct from 'Sealed'; -- PRISMATIC EVOLUTIONS SUPER PREMIUM COLLECTION -> Special Collection
update public.cards set format = 'Sealed', condition = 'SEALED', rarity = 'Special Collection' where id = 'f63c8748-4ccc-46d8-bd5e-19ef1da2bd8f' and format is distinct from 'Sealed'; -- CHARIZARD EX SPECIAL COLLECTION -> Special Collection
commit;

