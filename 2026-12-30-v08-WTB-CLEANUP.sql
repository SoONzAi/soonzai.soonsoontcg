-- v08: WTB clean-up.
--  1. The site only ever loaded the oldest 1000 cards, so re-importing the WTB list kept adding copies of cards it could not see.
--     This deletes the old copies and keeps the NEWEST row of each WTB card (same name + set + card number).
--  2. Gives the WTB Zekrom and Reshiram their own pictures back (they were swapped).
-- Run in the Supabase SQL editor (owner). Safe to run twice. Check first (optional):
--   select count(*) as wtb_rows, count(distinct (upper(name), coalesce(series,''), coalesce(card_code,''))) as distinct_cards
--   from public.cards where availability = 'WTB';
begin;

delete from public.cards
where id in (
  select id from (
    select id,
           row_number() over (
             partition by upper(name), coalesce(series, ''), coalesce(card_code, '')
             order by created_at desc, id desc
           ) as rn
    from public.cards
    where availability = 'WTB'
  ) ranked
  where rn > 1
);

update public.cards
   set images = array['https://soonzai.github.io/soonzai.soonsoontcg/assets/wtb/9.jpg']
 where availability = 'WTB' and upper(name) = 'ZEKROM GX BLACK SR'
   and images = array['https://soonzai.github.io/soonzai.soonsoontcg/assets/wtb/10.jpg'];

update public.cards
   set images = array['https://soonzai.github.io/soonzai.soonsoontcg/assets/wtb/10.jpg']
 where availability = 'WTB' and upper(name) = 'RESHIRAM GX WHITE SR'
   and images = array['https://soonzai.github.io/soonzai.soonsoontcg/assets/wtb/9.jpg'];

commit;
