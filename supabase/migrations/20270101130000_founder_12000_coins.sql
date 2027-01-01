-- The Founder pack gives 12,000 coins, up from 6,000, at the same price
-- (owner, 1 Jan 2027; docs/founder-pack.md, "From 6,000 to 12,000 coins").
-- Everybody who bought it for real money at 6,000 gets the other 6,000, once.
-- Safe to run again: it pays nobody twice.
--
-- 1. The grant: the same function as 20261218180000_founder_grant_caller
--    with `coins integer = 12000` (FOUNDER_PACK.coins in
--    packages/shared/src/founder-pack.ts; tests/unit/founder-pack.test.ts
--    fails if the two differ). Its answer keeps its shape, so a game server
--    and an app from before this go on reading it.
-- 2. The top-up (arena_iap_founder_top_up): a purchase that is granted, in
--    Production, not refunded and was paid 6,000 gets 6,000 more, on the
--    ledger ('iap-founder-topup', the purchase's own ref) and on the
--    purchase: `coins` becomes all it was paid, 12,000, which is what
--    arena_iap_founder_revoke takes back, and `top_up` says how much of it
--    came later. Sandbox purchases (TestFlight, App Review) get none: they
--    cost nothing. Having 12,000 on its record, no purchase fits twice; the
--    ledger's one line a reason and ref is the second lock: should the line be
--    there while the record still says 6,000, that purchase is left as it is
--    and named in a warning, and every other one is paid.
-- 3. The thank-you (arena_iap_founder_gift): the game server asks when a
--    player opens the game, until the app says it was seen.
--
-- A purchase that arrives while this runs: the new grant is committed first;
-- then the migration waits for every grant that had already begun with the
-- old one, and only then tops up. One that still slipped through is topped up
-- when its player next opens the game, by the same function.
--
-- No purchase waits long for this: new grants queue behind whoever waits for
-- a whole table, so every step that does takes short tries (pg_temp.in_tries).
--
-- Tested by tests/integration/founder-top-up.test.ts.

-- Run one statement, waiting 3 seconds at most for its locks; after that let
-- everybody else go first for a second and try again. False when no try got
-- them: then the statement did nothing. Gone with this connection.
create or replace function pg_temp.in_tries(step text, tries integer, statement text)
returns boolean language plpgsql as $$
begin
  perform set_config('lock_timeout', '3s', true);
  for n in 1..tries loop
    begin
      execute statement;
      return true;
    exception when lock_not_available or deadlock_detected then
      raise warning 'Founder top-up, %: still locked after try % of %', step, n, tries;
      perform pg_sleep(1);
    end;
  end loop;
  return false;
end; $$;

begin;

-- Nothing works without these columns, so this step has the most tries, and
-- stops the file if none succeeds: nothing has changed then, run it again.
do $$
begin
  if not pg_temp.in_tries('new columns', 20, $sql$
    alter table public.arena_iap_purchases
      add column if not exists top_up integer not null default 0 check (top_up >= 0),
      add column if not exists top_up_at timestamptz,
      add column if not exists top_up_told_at timestamptz
  $sql$) then
    raise exception 'Founder top-up: arena_iap_purchases stayed locked, nothing was changed';
  end if;
end $$;
comment on column public.arena_iap_purchases.coins is
  'All the coins this purchase was paid, its top_up included: what a refund takes back.';
comment on column public.arena_iap_purchases.top_up is
  'The part of coins paid later, when the pack went from 6,000 to 12,000 coins.';
comment on column public.arena_iap_purchases.top_up_told_at is
  'When the buyer was thanked for the top-up (arena_iap_founder_gift).';

-- Grant a verified store transaction to the owner of its account token.
-- p: store, transactionId, originalTransactionId, token, productId,
-- environment, purchasedAt, receipt, caller (optional). Returns owned,
-- duplicate, balance, and otherAccount = true when the caller isn't the
-- token's owner.
create or replace function public.arena_iap_founder_grant(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pid uuid; st text = p->>'store'; tx text = p->>'transactionId'; prev arena_iap_purchases;
  give boolean; coins integer = 12000; bal integer;
  caller uuid = nullif(p->>'caller', '')::uuid; who uuid;
begin
  if p->>'productId' is distinct from 'com.litojace.elementarena.founder' then
    raise exception 'Not the Founder pack';
  end if;
  select player_id into pid from arena_iap_accounts where account_token = (p->>'token')::uuid;
  if pid is null then raise exception 'Unknown account token'; end if;
  -- One purchase at a time per player.
  perform 1 from arena_profiles where id = pid for update;
  select * into prev from arena_iap_purchases where store = st and transaction_id = tx;
  if found then
    give = false;
  else
    give = not public.arena_iap_founder_owned(pid);
    insert into arena_iap_purchases(store, transaction_id, original_transaction_id, player_id,
        product_id, granted, coins, environment, purchased_at, receipt)
    values (st, tx, p->>'originalTransactionId', pid, p->>'productId', give,
        case when give then coins else 0 end, p->>'environment',
        (p->>'purchasedAt')::timestamptz, p->>'receipt');
    if give then
      perform public.arena_grant(pid, coins, 'iap-founder', st || ':' || tx, public.arena_today());
      insert into arena_owned_items(player_id, item_id)
        values (pid, 'founder-frame'), (pid, 'founder-aura') on conflict do nothing;
      insert into arena_player_titles(player_id, title_id)
        select pid, t.id from arena_titles t where t.name = 'Founder' on conflict do nothing;
    end if;
  end if;
  -- The answer is about whoever asked: the caller, or the token's owner.
  who = coalesce(caller, pid);
  select balance into bal from arena_wallets where player_id = who;
  return jsonb_build_object('owned', public.arena_iap_founder_owned(who),
    'duplicate', not give, 'balance', coalesce(bal, 0))
    || case when who is distinct from pid
         then jsonb_build_object('otherAccount', true) else '{}'::jsonb end;
end; $$;

-- Pay the other 6,000 to each purchase that is owed them: one player's, or
-- everybody's without a player. Returns how many purchases it paid. Locks in
-- arena_iap_founder_revoke's order (the purchase, then the player), and reads
-- each purchase again under its lock, so a refund or a second run at the same
-- moment is seen.
create or replace function public.arena_iap_founder_top_up(p_player uuid default null)
returns integer language plpgsql security definer set search_path = public as $$
declare owed record; pur arena_iap_purchases; paid integer = 0;
  was constant integer = 6000; more constant integer = 6000;
begin
  for owed in select store, transaction_id from arena_iap_purchases
      where player_id is not null and (p_player is null or player_id = p_player)
        and product_id = 'com.litojace.elementarena.founder'
        and environment = 'Production' and granted and revoked_at is null and coins = was
      order by store, transaction_id loop
    select * into pur from arena_iap_purchases
     where store = owed.store and transaction_id = owed.transaction_id for update;
    continue when pur.player_id is null or pur.revoked_at is not null or pur.coins <> was;
    perform 1 from arena_profiles where id = pur.player_id for update;
    if not public.arena_grant(pur.player_id, more, 'iap-founder-topup',
        pur.store || ':' || pur.transaction_id, public.arena_today()) then
      -- The ledger has this top-up and the purchase doesn't say so: both are
      -- written at once, so a person has to look. Nobody is paid twice, and
      -- neither the migration nor the player's next start stops here.
      raise warning 'Founder top-up: %:% is on the ledger but not on the purchase, left as it is',
        pur.store, pur.transaction_id;
      continue;
    end if;
    -- A buyer whose app hasn't welcomed them yet (told_at) will be told of
    -- 12,000 coins by the welcome: no second thank-you for a part of them.
    update arena_iap_purchases set coins = was + more, top_up = more, top_up_at = now(),
        top_up_told_at = case when told_at is null then now() end
     where store = pur.store and transaction_id = pur.transaction_id;
    paid = paid + 1;
  end loop;
  return paid;
end; $$;

-- The coins to thank this player for: 0 when there are none, when they saw
-- the thank-you, or once the pack is refunded.
create or replace function public.arena_iap_founder_gift(p_player uuid) returns integer
language plpgsql security definer set search_path = public as $$
begin
  perform public.arena_iap_founder_top_up(p_player);
  return (select coalesce(sum(top_up), 0)::integer from arena_iap_purchases
    where player_id = p_player and top_up > 0 and top_up_told_at is null and revoked_at is null);
end; $$;

-- The thank-you was on the player's screen: never again.
create or replace function public.arena_iap_founder_gift_seen(p_player uuid) returns void
language sql security definer set search_path = public as $$
  update arena_iap_purchases set top_up_told_at = now()
   where player_id = p_player and top_up > 0 and top_up_told_at is null;
$$;

revoke all on function public.arena_iap_founder_grant(jsonb),
  public.arena_iap_founder_gift(uuid),
  public.arena_iap_founder_gift_seen(uuid) from public, anon, authenticated;
revoke all on function public.arena_iap_founder_top_up(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.arena_iap_founder_grant(jsonb),
  public.arena_iap_founder_gift(uuid),
  public.arena_iap_founder_gift_seen(uuid) to service_role;

commit;

-- Wait for the grants that began with the old function: each reads
-- arena_iap_accounts first and keeps that lock to its end. Nothing else is
-- held meanwhile, so nobody can be waiting for this in turn. Without the lock
-- the file goes on: a purchase missed here is topped up when its player opens
-- the game, and so is everybody if the top-up itself meets a lock each time.
begin;
select pg_temp.in_tries('open grants', 5,
  'lock table public.arena_iap_accounts in access exclusive mode');
commit;

begin;
select pg_temp.in_tries('paying', 5, 'select public.arena_iap_founder_top_up()');
commit;
notify pgrst, 'reload schema';
