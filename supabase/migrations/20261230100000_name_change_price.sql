-- A name change costs coins (owner, 29 Dec 2026): the first one is free, each
-- later one 1,000 coins, still at most once every 14 days. Run after
-- 20261230091000_friend_spire_floor.sql. Safe to run again; changes no
-- player's data.
--
-- Apps 1.0, 1.1 and 1.2 show no price, so they never pay one: they call
-- arena_change_name(name), untouched (066). Version 2.0 calls
-- arena_change_name_at(name, price seen), which takes nothing when the price
-- the player saw isn't the price now.
--
-- "First" is read from name_changed_at: null, the next change is free and at
-- once. That is so for a player who never changed their name, a "Trainer" the
-- filter named at sign-up (110) included, and again after a name was taken
-- away (the trigger below).
-- Tested by tests/integration/name-change-price.test.ts.
begin;

-- What the next change costs, given when the last one was (null: free). Held
-- to NAME_CHANGE_COINS (packages/shared/src/accounts.ts) by the test.
create or replace function public.arena_name_price(p_changed timestamptz) returns integer
language sql immutable set search_path = '' as $$
  select case when p_changed is null then 0 else 1000 end
$$;

-- A name changed by anyone but the player (an administrator, a clean-up of
-- names) was taken away: they choose the next one free and at once. The
-- player's own change is the one that moves name_changed_at with the name.
create or replace function public.arena_name_taken_away() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.display_name is distinct from old.display_name
     and new.name_changed_at is not distinct from old.name_changed_at then
    new.name_changed_at := null;
  end if;
  return new;
end; $$;
drop trigger if exists arena_profiles_name_taken_away on public.arena_profiles;
create trigger arena_profiles_name_taken_away before update of display_name
  on public.arena_profiles for each row execute function public.arena_name_taken_away();

-- Change your name and pay for it, all or nothing. Returns what
-- arena_change_name does, and the coins left.
create or replace function public.arena_change_name_at(p_name text, p_price integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid(); last_change timestamptz; price integer; coins integer; result jsonb;
begin
  perform public.arena_require_player();
  -- A second tap waits here, then finds the 14 days running. The profile
  -- before the wallet: the order a refund locks them in (20261227140000).
  select name_changed_at into last_change from public.arena_profiles where id = me for update;
  price = public.arena_name_price(last_change);
  -- Every check of the name and the 14 days. What is raised from here on
  -- takes the new name back with it.
  result = public.arena_change_name(p_name);
  if price <> coalesce(p_price, -1) then
    raise exception 'That price has changed. Have another look before you buy.';
  end if;
  if price > 0 then
    if public.arena_is_admin() then
      -- Testers pay nothing, on the record, as in the Shop.
      insert into public.arena_admin_audit(actor_id, action, target_id, details)
      values (me, 'name_test_purchase', me, jsonb_build_object('price', price));
    else
      select balance into coins from public.arena_wallets where player_id = me for update;
      if coalesce(coins, 0) < price then raise exception 'Not enough coins'; end if;
      perform public.arena_grant(me, -price, 'name', gen_random_uuid()::text, public.arena_today());
    end if;
  end if;
  return result || jsonb_build_object('balance',
    coalesce((select balance from public.arena_wallets where player_id = me), 0));
end; $$;

revoke all on function public.arena_name_price(timestamptz), public.arena_name_taken_away()
  from public, anon, authenticated, service_role;
revoke all on function public.arena_change_name_at(text, integer) from public, anon;
grant execute on function public.arena_change_name_at(text, integer) to authenticated;

commit;
notify pgrst, 'reload schema';
