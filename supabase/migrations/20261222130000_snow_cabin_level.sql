-- The Snow Cabin opens at level 15, free, like the Beach Hut (owner, 22 Dec
-- 2026; packages/shared/src/lobby-dens.ts, docs/lobby-dens.md). It cost
-- 1,500 coins (20261205120000_lobby_dens.sql).
--
--   - arena_den_rule: 'cabin' is a level den.
--   - arena_den_open: a den bought stays its owner's at any level, also one
--     that opens by level now.
--   - arena_dens: `owned` also lists the level dens your level opens. An app
--     built while the Snow Cabin cost coins (iPhone 1.0 and 1.1) decides by
--     `owned` alone, so it shows the den as yours instead of a price.
--   - arena_buy_den: a level den is never charged. An app that still shows a
--     price gets it for free at its level, and is told the level before it.
--
-- arena_den_ids() is new: every den, in the picker's order (DEN_IDS). No
-- player's row changes. Safe to run again.
begin;

create or replace function public.arena_den_ids() returns text[]
language sql immutable set search_path = '' as $$
  select array['club', 'locker', 'tree', 'dojo', 'beach', 'cabin', 'roof', 'space']
$$;

create or replace function public.arena_den_rule(p_den text) returns jsonb
language sql immutable set search_path = '' as $$
  select case p_den
    when 'club' then '{"kind":"free"}'::jsonb
    when 'locker' then '{"kind":"free"}'::jsonb
    when 'tree' then '{"kind":"free"}'::jsonb
    when 'dojo' then '{"kind":"level","level":8}'::jsonb
    when 'beach' then '{"kind":"level","level":15}'::jsonb
    when 'cabin' then '{"kind":"level","level":15}'::jsonb
    when 'roof' then '{"kind":"coins","price":2500}'::jsonb
    when 'space' then '{"kind":"coins","price":3500}'::jsonb
  end
$$;

-- Whether a player may stand in a den now: free, bought, or at its level.
create or replace function public.arena_den_open(pid uuid, p_den text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare rule jsonb = public.arena_den_rule(p_den);
begin
  if rule is null then return false; end if;
  if rule->>'kind' = 'free' then return true; end if;
  if exists (select 1 from public.arena_dens_owned where player_id = pid and den = p_den) then
    return true;
  end if;
  return rule->>'kind' = 'level' and public.arena_level_for(coalesce(
    (select xp from public.arena_player_xp where player_id = pid), 0))
    >= (rule->>'level')::integer;
end; $$;

-- Your dens: the one you stand in, and those that are yours (bought, in the
-- order you bought them, then the level dens your level opens).
create or replace function public.arena_dens() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid = auth.uid(); bought text[]; opened text[];
begin
  perform public.arena_require_player();
  select coalesce(array_agg(den order by bought_at, den), '{}') into bought
    from public.arena_dens_owned where player_id = me;
  select coalesce(array_agg(d.id order by d.place), '{}') into opened
    from unnest(public.arena_den_ids()) with ordinality as d(id, place)
   where public.arena_den_rule(d.id)->>'kind' = 'level'
     and d.id <> all (bought)
     and public.arena_den_open(me, d.id);
  return jsonb_build_object(
    'den', public.arena_den_of(me),
    'owned', to_jsonb(bought || opened));
end; $$;

-- Buy a den for coins. Owned first, then paid (one transaction): a second
-- tap at the same moment waits on this row, then finds it and pays nothing.
-- A level den costs nothing: open, it is answered as bought, with no charge
-- and no row; not yet open, the level is named.
create or replace function public.arena_buy_den(p_den text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid(); rule jsonb = public.arena_den_rule(p_den);
  price integer; got integer; paid integer;
begin
  perform public.arena_require_player();
  if rule is null or rule->>'kind' = 'free' then raise exception 'That den is not for sale'; end if;
  if rule->>'kind' = 'level' then
    if not public.arena_den_open(me, p_den) then
      raise exception 'Reach level % to use this den', rule->>'level';
    end if;
  else
    price = (rule->>'price')::integer;
    insert into public.arena_dens_owned(player_id, den) values (me, p_den)
    on conflict do nothing;
    get diagnostics got = row_count;
    if got = 0 then raise exception 'You already own this'; end if;
    if public.arena_is_admin() then
      insert into public.arena_admin_audit(actor_id, action, target_id, details)
      values (me, 'den_test_purchase', me, jsonb_build_object('den', p_den, 'price', price));
    else
      insert into public.arena_wallets(player_id) values (me) on conflict do nothing;
      update public.arena_wallets set balance = balance - price
       where player_id = me and balance >= price;
      get diagnostics paid = row_count;
      if paid = 0 then raise exception 'Not enough coins'; end if;
      insert into public.arena_coin_ledger(player_id, amount, reason, ref, day)
      values (me, -price, 'den', p_den || ':' || gen_random_uuid(), public.arena_today());
    end if;
  end if;
  return public.arena_dens() || jsonb_build_object(
    'balance', coalesce((select balance from public.arena_wallets where player_id = me), 0));
end; $$;

revoke all on function public.arena_den_ids(), public.arena_den_open(uuid, text)
  from public, anon, authenticated;
revoke all on function public.arena_den_rule(text), public.arena_dens(),
  public.arena_buy_den(text) from public, anon;
grant execute on function public.arena_den_rule(text), public.arena_dens(),
  public.arena_buy_den(text) to authenticated;
commit;
notify pgrst, 'reload schema';
