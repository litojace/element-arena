-- Dens (owner, 4 Dec 2026; packages/shared/src/lobby-dens.ts,
-- docs/lobby-dens.md): the room behind your party on the Lobby's stage.
-- Three are free, two open by level, three are bought with coins. Friends in
-- your party see the leader's den.
--
--   - arena_den_rule(den): how a den opens ('free', a level, or a price), as
--     DENS in lobby-dens.ts says (tests/integration/lobby-dens.test.ts holds
--     them equal). Null: no such den.
--   - arena_dens_owned: dens bought (kept for good).
--   - arena_preferences.den: the den you chose (null: the default, club).
--
-- Calls (players): arena_dens(), arena_buy_den(den), arena_choose_den(den);
-- the game server, with the player's own token: arena_my_den(). Coins are
-- spent like the Shop's: a locked balance update, then a ledger row (reason
-- 'den'); testers (arena_is_admin) pay nothing, on the record, as in
-- arena_buy_item.
--
-- Nothing old changes: a new column, table and functions, so an app built
-- before dens never sees them. Safe to run again.
begin;

alter table public.arena_preferences
  add column if not exists den text check (den ~ '^[a-z]{2,16}$');

create table if not exists public.arena_dens_owned (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  den text not null check (den ~ '^[a-z]{2,16}$'),
  bought_at timestamptz not null default now(),
  primary key (player_id, den)
);
alter table public.arena_dens_owned enable row level security;
revoke all on table public.arena_dens_owned from public, anon, authenticated;

create or replace function public.arena_den_rule(p_den text) returns jsonb
language sql immutable set search_path = '' as $$
  select case p_den
    when 'club' then '{"kind":"free"}'::jsonb
    when 'locker' then '{"kind":"free"}'::jsonb
    when 'tree' then '{"kind":"free"}'::jsonb
    when 'dojo' then '{"kind":"level","level":8}'::jsonb
    when 'beach' then '{"kind":"level","level":15}'::jsonb
    when 'cabin' then '{"kind":"coins","price":1500}'::jsonb
    when 'roof' then '{"kind":"coins","price":2500}'::jsonb
    when 'space' then '{"kind":"coins","price":3500}'::jsonb
  end
$$;

-- Whether a player may stand in a den now.
create or replace function public.arena_den_open(pid uuid, p_den text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare rule jsonb = public.arena_den_rule(p_den);
begin
  if rule is null then return false; end if;
  if rule->>'kind' = 'free' then return true; end if;
  if rule->>'kind' = 'level' then
    return public.arena_level_for(coalesce(
      (select xp from public.arena_player_xp where player_id = pid), 0))
      >= (rule->>'level')::integer;
  end if;
  return exists (select 1 from public.arena_dens_owned where player_id = pid and den = p_den);
end; $$;

-- The den a player stands in: their choice while it is open, else the default.
create or replace function public.arena_den_of(pid uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
declare chosen text;
begin
  select den into chosen from public.arena_preferences where user_id = pid;
  if chosen is not null and public.arena_den_open(pid, chosen) then return chosen; end if;
  return 'club';
end; $$;

-- Your dens: the one you stand in and those you bought.
create or replace function public.arena_dens() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid = auth.uid();
begin
  perform public.arena_require_player();
  return jsonb_build_object(
    'den', public.arena_den_of(me),
    'owned', coalesce((select jsonb_agg(den order by bought_at, den)
      from public.arena_dens_owned where player_id = me), '[]'::jsonb));
end; $$;

-- Buy a den for coins. Owned first, then paid (one transaction): a second
-- tap at the same moment waits on this row, then finds it and pays nothing.
create or replace function public.arena_buy_den(p_den text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid(); rule jsonb = public.arena_den_rule(p_den);
  price integer; got integer; paid integer;
begin
  perform public.arena_require_player();
  if rule is null or rule->>'kind' <> 'coins' then raise exception 'That den is not for sale'; end if;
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
  return public.arena_dens() || jsonb_build_object(
    'balance', coalesce((select balance from public.arena_wallets where player_id = me), 0));
end; $$;

-- Stand in a den you may use.
create or replace function public.arena_choose_den(p_den text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid(); rule jsonb = public.arena_den_rule(p_den);
begin
  perform public.arena_require_player();
  if rule is null then raise exception 'There is no such den'; end if;
  if not public.arena_den_open(me, p_den) then
    if rule->>'kind' = 'level' then
      raise exception 'Reach level % to use this den', rule->>'level';
    end if;
    raise exception 'Buy this den first';
  end if;
  insert into public.arena_preferences(user_id, den, updated_at) values (me, p_den, now())
  on conflict (user_id) do update set den = excluded.den, updated_at = excluded.updated_at;
  return public.arena_dens();
end; $$;

-- For the game server, with the player's own token: the den the party sees.
create or replace function public.arena_my_den() returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.arena_require_player();
  return public.arena_den_of(auth.uid());
end; $$;

revoke all on function public.arena_den_open(uuid, text), public.arena_den_of(uuid)
  from public, anon, authenticated;
revoke all on function public.arena_den_rule(text), public.arena_dens(),
  public.arena_buy_den(text), public.arena_choose_den(text), public.arena_my_den()
  from public, anon;
grant execute on function public.arena_den_rule(text), public.arena_dens(),
  public.arena_buy_den(text), public.arena_choose_den(text), public.arena_my_den()
  to authenticated;
commit;
notify pgrst, 'reload schema';
