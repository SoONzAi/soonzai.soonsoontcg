-- 2026-12-30-v01 Cart, orders, enquiries and shop settings.
-- Run once in the Supabase SQL editor. Safe to re-run.
-- The owner's emergency phone is NOT in this file: insert it yourself, see PRODUCTION-DEPLOY.txt.

-- 1. Tables ------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  token_hash text not null,
  idem_key text unique,
  buyer_name text not null,
  contact_type text not null check (contact_type in ('carousell','telegram','whatsapp','instagram','email','phone')),
  contact_value text not null,
  method text not null check (method in ('smartpac','meetup')),
  address text default '',
  note text default '',
  subtotal numeric not null default 0,
  delivery_fee numeric not null default 0,
  total numeric not null default 0,
  status text not null default 'pending' check (status in ('pending','confirmed','paid','shipped','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  card_id uuid,
  name_snapshot text not null,
  qty integer not null check (qty > 0),
  unit_sgd numeric not null
);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists orders_created_at_idx on public.orders(created_at);
create index if not exists orders_contact_idx on public.orders(lower(contact_value), created_at);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_type text not null check (contact_type in ('carousell','telegram','whatsapp','instagram','email','phone')),
  contact_value text not null,
  message text not null,
  card_id uuid,
  status text not null default 'new' check (status in ('new','replied','archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.shop_settings (
  key text primary key,
  value text not null default ''
);

-- 2. RLS: tables are owner-only; the public uses the functions below ---------
-- IMPORTANT: is_app_owner() means "any signed-in user", so keep Supabase Auth
-- "Allow new users to sign up" switched OFF (Authentication > Providers > Email).
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.enquiries enable row level security;
alter table public.shop_settings enable row level security;

drop policy if exists "Owner manages orders" on public.orders;
create policy "Owner manages orders" on public.orders for all
  using (public.is_app_owner()) with check (public.is_app_owner());
drop policy if exists "Owner manages order items" on public.order_items;
create policy "Owner manages order items" on public.order_items for all
  using (public.is_app_owner()) with check (public.is_app_owner());
drop policy if exists "Owner manages enquiries" on public.enquiries;
create policy "Owner manages enquiries" on public.enquiries for all
  using (public.is_app_owner()) with check (public.is_app_owner());
drop policy if exists "Owner manages shop settings" on public.shop_settings;
create policy "Owner manages shop settings" on public.shop_settings for all
  using (public.is_app_owner()) with check (public.is_app_owner());

-- 3. create_order: validates and prices everything on the server -------------
create or replace function public.create_order(p_items jsonb, p_buyer jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_name text := btrim(coalesce(p_buyer->>'name', ''));
  v_ctype text := lower(btrim(coalesce(p_buyer->>'contact_type', '')));
  v_cval text := btrim(coalesce(p_buyer->>'contact_value', ''));
  v_method text := lower(btrim(coalesce(p_buyer->>'method', '')));
  v_address text := btrim(coalesce(p_buyer->>'address', ''));
  v_note text := btrim(coalesce(p_buyer->>'note', ''));
  v_idem text := nullif(btrim(coalesce(p_buyer->>'idem', '')), '');
  v_item jsonb;
  v_card public.cards%rowtype;
  v_qty integer;
  v_seen uuid[] := '{}';
  v_subtotal numeric := 0;
  v_fee numeric := 0;
  v_order_id uuid := gen_random_uuid();
  v_code text;
  v_token text := gen_random_uuid()::text;
  v_tries integer := 0;
begin
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'Your cart must have between 1 and 20 items';
  end if;
  if v_name = '' or length(v_name) > 200 then raise exception 'Please enter your name'; end if;
  if v_ctype not in ('carousell','telegram','whatsapp','instagram') then raise exception 'Please choose how we can contact you'; end if;
  if v_cval = '' or length(v_cval) > 200 then raise exception 'Please enter your contact details'; end if;
  if v_method not in ('smartpac','meetup') then raise exception 'Please choose a delivery method'; end if;
  if v_method = 'smartpac' and (v_address = '' or length(v_address) > 500) then raise exception 'Please enter your delivery address'; end if;
  if length(v_note) > 1000 then raise exception 'Note is too long'; end if;
  -- Retry of an order that was already created (lost response / reload): rotate the read token and return it.
  if v_idem is not null then
    select code into v_code from public.orders where idem_key = v_idem;
    if found then
      update public.orders set token_hash = encode(sha256(convert_to(v_token, 'utf8')), 'hex') where idem_key = v_idem;
      return jsonb_build_object('code', v_code, 'token', v_token);
    end if;
  end if;
  if (select count(*) from public.orders where created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'We are receiving many orders right now. Please try again in a few minutes';
  end if;
  if (select count(*) from public.orders
        where lower(contact_value) = lower(v_cval) and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'Too many orders. Please wait a few minutes';
  end if;

  loop
    v_code := 'SS-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from public.orders where code = v_code);
    v_tries := v_tries + 1;
    if v_tries > 5 then raise exception 'Could not create order, please retry'; end if;
  end loop;

  begin
    insert into public.orders (id, code, token_hash, idem_key, buyer_name, contact_type, contact_value, method, address, note)
    values (v_order_id, v_code, encode(sha256(convert_to(v_token, 'utf8')), 'hex'), v_idem, v_name, v_ctype, v_cval, v_method,
            case when v_method = 'smartpac' then v_address else '' end, v_note);
  exception when unique_violation then
    -- two concurrent submits with the same idem key: return the one that won
    select code into v_code from public.orders where idem_key = v_idem;
    if v_code is null then raise; end if;
    update public.orders set token_hash = encode(sha256(convert_to(v_token, 'utf8')), 'hex') where idem_key = v_idem;
    return jsonb_build_object('code', v_code, 'token', v_token);
  end;

  for v_item in select * from jsonb_array_elements(p_items) loop
    begin
      v_qty := (v_item->>'qty')::integer;
    exception when others then
      raise exception 'Invalid quantity';
    end;
    if v_qty is null or v_qty < 1 or v_qty > 20 then raise exception 'Invalid quantity'; end if;

    begin
      select * into v_card from public.cards where id = (v_item->>'card_id')::uuid for update;
    exception when others then
      raise exception 'An item in your cart is no longer available';
    end;
    if not found then raise exception 'An item in your cart is no longer available'; end if;
    if v_card.id = any(v_seen) then raise exception 'Duplicate item in cart'; end if;
    v_seen := v_seen || v_card.id;
    if lower(coalesce(v_card.availability, '')) <> 'available' or coalesce(v_card.lifecycle_status, 'live') <> 'live' or v_qty > coalesce(v_card.quantity, 1) then
      raise exception 'Card "%" is no longer available', v_card.name;
    end if;
    if v_card.price_sgd is null or v_card.price_sgd <= 0 then
      raise exception 'Card "%" has no price, please send an enquiry instead', v_card.name;
    end if;

    insert into public.order_items (order_id, card_id, name_snapshot, qty, unit_sgd)
    values (v_order_id, v_card.id, v_card.name, v_qty, v_card.price_sgd);
    v_subtotal := v_subtotal + v_card.price_sgd * v_qty;
  end loop;

  if v_method = 'smartpac' then v_fee := 3; end if;
  update public.orders set subtotal = v_subtotal, delivery_fee = v_fee, total = v_subtotal + v_fee where id = v_order_id;

  return jsonb_build_object('code', v_code, 'token', v_token);
end;
$$;

-- 4. get_my_orders: only returns orders whose code AND token match -----------
create or replace function public.get_my_orders(p_codes text[], p_tokens text[])
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_result jsonb;
  v_phone text;
  v_instructions text;
  v_qr text;
begin
  if p_codes is null or p_tokens is null
     or coalesce(array_length(p_codes, 1), 0) <> coalesce(array_length(p_tokens, 1), 0)
     or coalesce(array_length(p_codes, 1), 0) = 0
     or array_length(p_codes, 1) > 20 then
    return '[]'::jsonb;
  end if;

  select coalesce(max(value) filter (where key = 'emergency_phone'), ''),
         coalesce(max(value) filter (where key = 'paynow_instructions'), ''),
         coalesce(max(value) filter (where key = 'paynow_qr_url'), '')
    into v_phone, v_instructions, v_qr
    from public.shop_settings;

  select coalesce(jsonb_agg(o_json order by created_at desc), '[]'::jsonb) into v_result
  from (
    select o.created_at,
      jsonb_build_object(
        'code', o.code, 'status', o.status, 'method', o.method,
        'subtotal', o.subtotal, 'delivery_fee', o.delivery_fee, 'total', o.total,
        'created_at', o.created_at,
        'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.name_snapshot, 'qty', i.qty, 'unit_sgd', i.unit_sgd)), '[]'::jsonb)
                  from public.order_items i where i.order_id = o.id)
      ) || case when o.status in ('confirmed','paid','shipped')
             then jsonb_build_object('payment', jsonb_build_object('instructions', v_instructions, 'qr_url', v_qr, 'emergency_phone', v_phone))
             else '{}'::jsonb end as o_json
    from public.orders o
    join unnest(p_codes, p_tokens) as t(code, token) on t.code = o.code
    where o.token_hash = encode(sha256(convert_to(t.token, 'utf8')), 'hex')
  ) q;
  return v_result;
end;
$$;

-- 5. create_enquiry ----------------------------------------------------------
create or replace function public.create_enquiry(p_name text, p_contact_type text, p_contact_value text, p_message text, p_card_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_ctype text := lower(btrim(coalesce(p_contact_type, '')));
  v_cval text := btrim(coalesce(p_contact_value, ''));
  v_msg text := btrim(coalesce(p_message, ''));
begin
  if v_name = '' or length(v_name) > 200 then raise exception 'Please enter your name'; end if;
  if v_ctype not in ('carousell','telegram','whatsapp','instagram') then raise exception 'Please choose how we can contact you'; end if;
  if v_cval = '' or length(v_cval) > 200 then raise exception 'Please enter your contact details'; end if;
  if v_msg = '' or length(v_msg) > 2000 then raise exception 'Please enter a message (up to 2000 characters)'; end if;
  if (select count(*) from public.enquiries where created_at > now() - interval '10 minutes') >= 60 then
    raise exception 'Too many messages right now. Please try again shortly';
  end if;
  if (select count(*) from public.enquiries
        where lower(contact_value) = lower(v_cval) and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'Too many messages. Please wait a few minutes';
  end if;
  insert into public.enquiries (name, contact_type, contact_value, message, card_id)
  values (v_name, v_ctype, v_cval, v_msg, p_card_id);
end;
$$;

-- 6. Function permissions ----------------------------------------------------
revoke all on function public.create_order(jsonb, jsonb) from public;
revoke all on function public.get_my_orders(text[], text[]) from public;
revoke all on function public.create_enquiry(text, text, text, text, uuid) from public;
grant execute on function public.create_order(jsonb, jsonb) to anon, authenticated;
grant execute on function public.get_my_orders(text[], text[]) to anon, authenticated;
grant execute on function public.create_enquiry(text, text, text, text, uuid) to anon, authenticated;
