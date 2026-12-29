-- 2026-12-30-v03 Buyer contact options (Carousell / Telegram / WhatsApp / Instagram) + order-alert diagnostics.
-- Run once in the Supabase SQL editor after v01 and v02. Safe to re-run.
-- No phone numbers, tokens or keys are in this file.

-- 1. Contact options: email/phone are no longer offered. Old rows that used them stay valid.
alter table public.orders drop constraint if exists orders_contact_type_check;
alter table public.orders add constraint orders_contact_type_check
  check (contact_type in ('carousell','telegram','whatsapp','instagram','email','phone'));
alter table public.enquiries drop constraint if exists enquiries_contact_type_check;
alter table public.enquiries add constraint enquiries_contact_type_check
  check (contact_type in ('carousell','telegram','whatsapp','instagram','email','phone'));

-- 2. The two functions below are v01's, with only the accepted contact types changed.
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

revoke all on function public.create_order(jsonb, jsonb) from public;
revoke all on function public.create_enquiry(text, text, text, text, uuid) from public;
grant execute on function public.create_order(jsonb, jsonb) to anon, authenticated;
grant execute on function public.create_enquiry(text, text, text, text, uuid) to anon, authenticated;

-- 3. One shared alert sender (used by the new-order trigger and by the owner's test button).
create extension if not exists pg_net with schema extensions;

create or replace function public.url_encode(p text)
returns text
language sql
immutable
as $$
  select coalesce(string_agg(
           case when c ~ '^[A-Za-z0-9_.~-]$' then c
                else regexp_replace(upper(encode(convert_to(c, 'utf8'), 'hex')), '(..)', '%\1', 'g') end, ''), '')
  from regexp_split_to_table(coalesce(p, ''), '') as c;
$$;

-- Returns what happened per channel: a pg_net request id, "not configured", or the error text.
create or replace function public.send_shop_alert(p_text text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_token text; v_chat text; v_wa text; v_key text;
  v_id bigint;
  v_out jsonb := '{}'::jsonb;
begin
  select coalesce(max(value) filter (where key = 'telegram_bot_token'), ''),
         coalesce(max(value) filter (where key = 'telegram_chat_id'), ''),
         coalesce(max(value) filter (where key = 'whatsapp_notify_phone'), ''),
         coalesce(max(value) filter (where key = 'callmebot_apikey'), '')
    into v_token, v_chat, v_wa, v_key
    from public.shop_settings;

  if v_token = '' or v_chat = '' then
    v_out := v_out || jsonb_build_object('telegram', 'not configured (needs bot token and chat id)');
  else
    begin
      v_id := net.http_post(
        url := 'https://api.telegram.org/bot' || v_token || '/sendMessage',
        body := jsonb_build_object('chat_id', v_chat, 'text', p_text),
        headers := '{"Content-Type": "application/json"}'::jsonb);
      v_out := v_out || jsonb_build_object('telegram', 'sent, request ' || v_id);
    exception when others then
      v_out := v_out || jsonb_build_object('telegram', 'error: ' || sqlerrm);
    end;
  end if;

  if v_wa = '' or v_key = '' then
    v_out := v_out || jsonb_build_object('whatsapp', 'not configured (needs number and CallMeBot key)');
  else
    begin
      v_id := net.http_get(
        url := 'https://api.callmebot.com/whatsapp.php?phone=' || public.url_encode(v_wa)
               || '&text=' || public.url_encode(p_text) || '&apikey=' || public.url_encode(v_key));
      v_out := v_out || jsonb_build_object('whatsapp', 'sent, request ' || v_id);
    exception when others then
      v_out := v_out || jsonb_build_object('whatsapp', 'error: ' || sqlerrm);
    end;
  end if;

  return v_out;
end;
$$;
revoke all on function public.send_shop_alert(text) from public;

-- The new-order trigger now uses the shared sender and never blocks an order.
create or replace function public.notify_new_order()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_items text; v_text text;
begin
  if not (coalesce(old.total, 0) = 0 and new.total > 0) then return new; end if;
  select string_agg(name_snapshot || ' x' || qty, ', ') into v_items from public.order_items where order_id = new.id;
  v_text := 'New order ' || new.code || ': S$' || new.total || ' (' || new.method || '). ' || coalesce(v_items, '') || '. Open Orders on the site to confirm.';
  begin
    perform public.send_shop_alert(v_text);
  exception when others then null;
  end;
  return new;
end;
$$;
revoke all on function public.notify_new_order() from public;

drop trigger if exists orders_notify on public.orders;
create trigger orders_notify
  after update of total on public.orders
  for each row execute function public.notify_new_order();

-- 4. Owner-only diagnostics (the Orders settings page calls these).
create or replace function public.owner_alert_status()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_net boolean := to_regclass('net._http_response') is not null;
  v_trigger boolean := exists (select 1 from pg_trigger where tgname = 'orders_notify' and not tgisinternal);
  v_cfg jsonb;
  v_recent jsonb := '[]'::jsonb;
begin
  if not public.is_app_owner() then raise exception 'Owner only'; end if;
  select jsonb_build_object(
           'telegram_configured', coalesce(bool_or(key = 'telegram_bot_token' and value <> ''), false)
                                  and coalesce(bool_or(key = 'telegram_chat_id' and value <> ''), false),
           'whatsapp_configured', coalesce(bool_or(key = 'whatsapp_notify_phone' and value <> ''), false)
                                  and coalesce(bool_or(key = 'callmebot_apikey' and value <> ''), false))
    into v_cfg from public.shop_settings;
  if v_net then
    execute 'select coalesce(jsonb_agg(r), ''[]''::jsonb) from (select id, status_code, left(coalesce(error_msg, content, ''''), 160) as detail, created from net._http_response order by id desc limit 5) r'
      into v_recent;
  end if;
  return coalesce(v_cfg, '{}'::jsonb) || jsonb_build_object('pg_net_installed', v_net, 'trigger_installed', v_trigger, 'recent_requests', v_recent);
end;
$$;

create or replace function public.owner_send_test_alert()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_app_owner() then raise exception 'Owner only'; end if;
  return public.send_shop_alert('SoonSoonTCG test alert: if you can read this, new-order alerts work.');
end;
$$;

revoke all on function public.owner_alert_status() from public;
revoke all on function public.owner_send_test_alert() from public;
grant execute on function public.owner_alert_status() to authenticated;
grant execute on function public.owner_send_test_alert() to authenticated;
