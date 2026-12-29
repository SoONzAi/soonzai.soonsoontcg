-- 2026-12-30-v02 PayNow QR data + new-order notifications (Telegram, WhatsApp).
-- Run once in the Supabase SQL editor after v01. Safe to re-run.
-- No phone numbers, tokens or keys are in this file: enter them on the Orders settings page.

-- 1. get_my_orders: now also returns the PayNow proxy (confirmed/paid/shipped orders only)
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
  v_ptype text;
  v_pvalue text;
begin
  if p_codes is null or p_tokens is null
     or coalesce(array_length(p_codes, 1), 0) <> coalesce(array_length(p_tokens, 1), 0)
     or coalesce(array_length(p_codes, 1), 0) = 0
     or array_length(p_codes, 1) > 20 then
    return '[]'::jsonb;
  end if;

  select coalesce(max(value) filter (where key = 'emergency_phone'), ''),
         coalesce(max(value) filter (where key = 'paynow_instructions'), ''),
         coalesce(max(value) filter (where key = 'paynow_qr_url'), ''),
         coalesce(max(value) filter (where key = 'paynow_proxy_type'), ''),
         coalesce(max(value) filter (where key = 'paynow_proxy_value'), '')
    into v_phone, v_instructions, v_qr, v_ptype, v_pvalue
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
             then jsonb_build_object('payment', jsonb_build_object('instructions', v_instructions, 'qr_url', v_qr, 'emergency_phone', v_phone, 'proxy_type', v_ptype, 'proxy_value', v_pvalue))
             else '{}'::jsonb end as o_json
    from public.orders o
    join unnest(p_codes, p_tokens) as t(code, token) on t.code = o.code
    where o.token_hash = encode(sha256(convert_to(t.token, 'utf8')), 'hex')
  ) q;
  return v_result;
end;
$$;


-- 2. Notifications ------------------------------------------------------------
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

-- Runs when create_order finishes (total goes from 0 to the real total). Never blocks the order.
-- The message holds only the order code, total, method and item names: no buyer contact or address.
create or replace function public.notify_new_order()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_token text; v_chat text; v_wa text; v_key text;
  v_items text; v_text text;
begin
  if not (coalesce(old.total, 0) = 0 and new.total > 0) then return new; end if;

  select coalesce(max(value) filter (where key = 'telegram_bot_token'), ''),
         coalesce(max(value) filter (where key = 'telegram_chat_id'), ''),
         coalesce(max(value) filter (where key = 'whatsapp_notify_phone'), ''),
         coalesce(max(value) filter (where key = 'callmebot_apikey'), '')
    into v_token, v_chat, v_wa, v_key
    from public.shop_settings;

  select string_agg(name_snapshot || ' x' || qty, ', ') into v_items from public.order_items where order_id = new.id;
  v_text := 'New order ' || new.code || ': S$' || new.total || ' (' || new.method || '). ' || coalesce(v_items, '') || '. Open Orders on the site to confirm.';

  begin
    if v_token <> '' and v_chat <> '' then
      perform net.http_post(
        url := 'https://api.telegram.org/bot' || v_token || '/sendMessage',
        body := jsonb_build_object('chat_id', v_chat, 'text', v_text),
        headers := '{"Content-Type": "application/json"}'::jsonb);
    end if;
  exception when others then null;
  end;

  begin
    if v_wa <> '' and v_key <> '' then
      perform net.http_get(
        url := 'https://api.callmebot.com/whatsapp.php?phone=' || public.url_encode(v_wa)
               || '&text=' || public.url_encode(v_text) || '&apikey=' || public.url_encode(v_key));
    end if;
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

-- 3. Permissions for the replaced function -----------------------------------
revoke all on function public.get_my_orders(text[], text[]) from public;
grant execute on function public.get_my_orders(text[], text[]) to anon, authenticated;
