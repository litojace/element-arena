-- Twice Mythic: a title for owning both Mythicals of one champion (Goldmend,
-- the second Mythical of every champion: docs/goldmend/PROPOSAL.md §2, the
-- name approved by the owner, 12 Dec 2026). Safe to run again.
--
-- 1. The title row. Legendary, not Mythical: time earns it, not skill or the
--    hardest fights (packages/shared/src/title-tier.ts, owner, 28 Nov).
--
-- 2. arena_buy_item, as 20261202090000 word for word, plus one step after a
--    Mythical is unlocked: when the player now owns two or more Mythicals of
--    that champion, they get Twice Mythic (once an account: the title's row
--    is keyed by player and title). Nothing else in a purchase changes:
--    prices, shards, coins, the admin path and the errors are as they were.
--    arena_buy_item is the only way a Mythical reaches a player (no bundle
--    holds one; tests/integration/mythic-shards.test.ts).
--
-- Until a Goldmend is in the Shop (each art batch adds its own rows) every
-- champion has one Mythical and nobody can earn the title, so no player
-- already qualifies and nothing is given here.
begin;

insert into public.arena_titles(name, description, color, active, tier)
values ('Twice Mythic', 'Own both Mythicals of one champion.', '#ffd65b', true, 'legendary')
on conflict (name) do nothing;

create or replace function public.arena_buy_item(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid = auth.uid(); d date = public.arena_today(); item public.arena_shop_items; price integer; paid integer;
  need integer = public.arena_mythic_shard_rule('need');
begin
  if me is null then raise exception 'Login required'; end if;
  if not exists (select 1 from public.arena_profiles where id = me and not suspended) then raise exception 'Login required'; end if;
  select * into item from public.arena_shop_items where id = p_item and active;
  if not found then raise exception 'That item is not for sale'; end if;
  price = public.arena_item_price(me, p_item, d);
  if price is null then raise exception 'You already own this'; end if;
  if item.kind = 'champion' and item.rarity = 'mythical' then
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
  if item.kind = 'champion' and item.rarity = 'mythical' and (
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
revoke all on function public.arena_buy_item(text) from public, anon;
grant execute on function public.arena_buy_item(text) to authenticated;

commit;
