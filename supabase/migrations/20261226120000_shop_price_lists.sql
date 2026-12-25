-- Two price lists for the Shop (owner, 25 Dec 2026; docs/coin-packs.md, "Old
-- and new prices"). Safe to run again.
--
-- Apps 1.0, 1.1 and 1.2 carry their own price list and keep paying it.
-- Version 2.0 pays the same list until the new prices start, and the new one
-- from then on: the game server knows when (SHOP_PRICES_FROM) and says so with
-- each purchase. Nobody sees one price and pays another:
--   * arena_shop_items.price stays the 1.x list; arena_buy_item(item) still
--     charges it, for old apps, word for word as before.
--   * arena_new_price is the 2.0 list (SHOP_PRICES in
--     packages/shared/src/shop-prices.ts), read off the item's 1.x price. An
--     item added later gets its 2.0 price with no further step; one whose
--     1.x price isn't in the table can't be bought by 2.0.
--   * arena_buy_item_at(item, price seen, new prices or not) takes nothing
--     when the price the player saw isn't the price now.
-- Both go through arena_buy_checked, the body arena_buy_item had in
-- 20261214120000, so a set, today's deal, a Mythical's shards, the admin
-- path, Twice Mythic and the collection frames work the same in both.
begin;

-- The 2.0 list price for an item's 1.x list price (null: no 2.0 price).
create or replace function public.arena_new_price(p_kind text, p_slot text, p_old integer) returns integer
language sql immutable set search_path = '' as $$
  select v.new from (values
    ('champion', null,         500,  500),
    ('champion', null,        1500, 1700),
    ('champion', null,        3500, 4000),
    ('champion', null,        5500, 6000),
    -- Mythicals: Void Shards, never coins. The number only ranks them.
    ('champion', null,        8000, 8000),
    ('look',     'aura',       900, 1000),
    ('look',     'aura',      1440, 1700),
    ('look',     'aura',      2250, 2700),
    ('look',     'entrance',  1000, 1200),
    ('look',     'entrance',  1600, 1900),
    ('look',     'entrance',  2500, 3000),
    ('look',     'frame',      800,  900),
    ('look',     'frame',     1280, 1400),
    ('look',     'frame',     2000, 2200),
    ('look',     'victory',   1800, 2100),
    ('look',     'victory',   2880, 3400),
    ('look',     'victory',   4500, 5400)
  ) as v(kind, slot, old, new)
  where v.kind = p_kind and v.slot is not distinct from p_slot and v.old = p_old
$$;

-- What an item costs this player today, from the 1.x list or the 2.0 one
-- (null: can't be bought, or already owned). The rules are 010's: a set is
-- 80% of the pieces not yet owned, today's deal is 20% off.
create or replace function public.arena_list_price(pid uuid, p_item text, p_day date, p_new boolean) returns integer
language plpgsql stable security definer set search_path = '' as $$
declare item public.arena_shop_items; base integer; unpriced integer;
begin
  select * into item from public.arena_shop_items where id = p_item and active;
  if not found then return null; end if;
  if item.kind = 'bundle' then
    select sum(p.price), count(*) filter (where p.price is null) into base, unpriced
      from (select case when p_new then public.arena_new_price(i.kind, i.slot, i.price) else i.price end as price
              from public.arena_shop_items i
             where i.id = any(item.items) and i.active
               and not exists (select 1 from public.arena_owned_items o
                                where o.player_id = pid and o.item_id = i.id)) p;
    if base is null or unpriced > 0 then return null; end if;
    return (round(base * 0.8 / 10) * 10)::integer;
  end if;
  if exists (select 1 from public.arena_owned_items where player_id = pid and item_id = p_item) then
    return null;
  end if;
  base = case when p_new then public.arena_new_price(item.kind, item.slot, item.price) else item.price end;
  if exists (select 1 from public.arena_shop_picks(p_day) where item_id = p_item and deal) then
    return (round(base * 0.8 / 10) * 10)::integer;
  end if;
  return base;
end; $$;

-- The 1.x price, under the name it always had.
create or replace function public.arena_item_price(pid uuid, p_item text, p_day date) returns integer
language sql stable security definer set search_path = '' as $$
  select public.arena_list_price(pid, p_item, p_day, false)
$$;

-- Buy an item for the signed-in player, on the 1.x list (p_new false) or the
-- 2.0 list: coins, or Void Shards for a Mythical. Where the app says which
-- price it showed (p_seen), that must be the price now, on either list.
create or replace function public.arena_buy_checked(p_item text, p_new boolean, p_seen integer) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid = auth.uid(); d date = public.arena_today(); item public.arena_shop_items; price integer; paid integer;
  need integer = public.arena_mythic_shard_rule('need'); in_shards boolean;
begin
  if me is null then raise exception 'Login required'; end if;
  if not exists (select 1 from public.arena_profiles where id = me and not suspended) then raise exception 'Login required'; end if;
  select * into item from public.arena_shop_items where id = p_item and active;
  if not found then raise exception 'That item is not for sale'; end if;
  price = public.arena_list_price(me, p_item, d, p_new);
  if price is null then raise exception 'You already own this'; end if;
  in_shards = item.kind = 'champion' and item.rarity = 'mythical';
  if p_seen is not null and p_seen <> (case when in_shards then need else price end) then
    raise exception 'That price has changed. Have another look before you buy.';
  end if;
  if in_shards then
    -- Void Shards, not coins (testers unlock it free, on the record).
    if public.arena_is_admin() then
      insert into public.arena_admin_audit(actor_id, action, target_id, details)
      values (me, 'shop_test_purchase', me, jsonb_build_object('item', p_item, 'shards', need));
    else
      update public.arena_mythic_shards set shards = shards - need
       where player_id = me and champion = item.champion and shards >= need;
      get diagnostics paid = row_count;
      if paid = 0 then
        raise exception 'Collect % Void Shards with this champion first', need;
      end if;
      insert into public.arena_mythic_shard_ledger(player_id, champion, amount, reason, ref, day)
      values (me, item.champion, -need, 'unlock', p_item, d) on conflict do nothing;
    end if;
  -- Resolve privileges from the authenticated identity, never a client flag.
  elsif public.arena_is_admin() then
    insert into public.arena_admin_audit(actor_id, action, target_id, details)
    values (me, 'shop_test_purchase', me, jsonb_build_object('item', p_item, 'price', price));
  else
    insert into public.arena_wallets(player_id) values (me) on conflict do nothing;
    update public.arena_wallets set balance = balance - price where player_id = me and balance >= price;
    get diagnostics paid = row_count;
    if paid = 0 then raise exception 'Not enough coins'; end if;
    insert into public.arena_coin_ledger(player_id, amount, reason, ref, day)
    values (me, -price, 'buy', p_item || ':' || gen_random_uuid(), d);
  end if;
  insert into public.arena_owned_items(player_id, item_id)
  select me, x from unnest(case when item.kind = 'bundle' then item.items else array[item.id] end) x
  on conflict do nothing;
  -- Both Mythicals of one champion: Twice Mythic, once.
  if in_shards and (
    select count(*) from public.arena_owned_items o
      join public.arena_shop_items i on i.id = o.item_id
     where o.player_id = me and i.kind = 'champion' and i.rarity = 'mythical'
       and i.champion = item.champion
  ) >= 2 then
    insert into public.arena_player_titles(player_id, title_id)
    select me, t.id from public.arena_titles t where t.name = 'Twice Mythic'
    on conflict do nothing;
  end if;
  perform public.arena_collection_bonus(me);
  return public.arena_economy();
end; $$;

-- Apps 1.x: the item alone, at the 1.x price.
create or replace function public.arena_buy_item(p_item text) returns jsonb
language sql security definer set search_path = '' as $$
  select public.arena_buy_checked(p_item, false, null)
$$;
-- Version 2.0: the item, the price the player saw, and whether the new prices
-- have started (the game server's setting). No price is never the price now.
create or replace function public.arena_buy_item_at(p_item text, p_price integer, p_new boolean) returns jsonb
language sql security definer set search_path = '' as $$
  select public.arena_buy_checked(p_item, p_new, coalesce(p_price, -1))
$$;

revoke all on function public.arena_new_price(text, text, integer),
  public.arena_list_price(uuid, text, date, boolean),
  public.arena_item_price(uuid, text, date),
  public.arena_buy_checked(text, boolean, integer)
  from public, anon, authenticated, service_role;
revoke all on function public.arena_buy_item(text), public.arena_buy_item_at(text, integer, boolean) from public, anon;
grant execute on function public.arena_buy_item(text), public.arena_buy_item_at(text, integer, boolean) to authenticated;

commit;
notify pgrst, 'reload schema';
