-- A refund takes back coins that were bought, never coins that were earned
-- (the coordinating session's decision, 25 Dec 2026; docs/coin-packs.md,
-- "Refunds"). Run after 20261226130000_coin_packs.sql. Safe to run again;
-- changes no player's data.
--
-- A balance holds bought and earned coins together. Which are which is read
-- from arena_coin_ledger at the moment of a refund: every coin in and out is
-- there, in order, with its reason. Reasons that start with iap- are bought
-- coins (the Founder pack, coin packs, reversed refunds) and their refunds.
-- Everything else in is earned, an administrator's coins included. Earned
-- coins are spent first.
--
-- So the ledger is never pruned: a missing line makes the two impossible to
-- tell apart for that player. If it doesn't add up to the balance, the
-- balance alone decides, as before this migration, and the answer carries
-- ledgerOff, which the game server logs.
--
-- What a refund can't take is recorded as clawback_due; nothing collects it.
-- Tested by tests/integration/bought-coins.test.ts.
begin;

comment on table public.arena_coin_ledger is
  'Every coin in and out. Never delete a line: refunds tell bought coins from earned ones by it (arena_bought_coins).';

-- How many of a player's coins were bought, earned ones being spent first.
-- Null when the ledger doesn't add up to the balance.
create or replace function public.arena_bought_coins(p_player uuid) returns integer
language plpgsql stable security definer set search_path = public as $$
declare line record; held bigint = 0; bought bigint = 0; bal integer;
begin
  for line in select amount, reason from arena_coin_ledger
               where player_id = p_player order by id loop
    held = held + line.amount;
    if line.reason like 'iap-%' then bought = bought + line.amount; end if;
    -- Spending reaches bought coins only once no earned one is left.
    bought = greatest(0, least(bought, held));
  end loop;
  select balance into bal from arena_wallets where player_id = p_player;
  if held <> coalesce(bal, 0) then return null; end if;
  return bought;
end; $$;

-- Take a refunded purchase's coins back, on the record: the bought ones that
-- are still there, up to p_coins. Returns taken, and ledgerOff when the
-- ledger didn't add up. The caller holds the player's profile row.
create or replace function public.arena_iap_take_back(p_player uuid, p_coins integer, p_reason text, p_ref text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare bal integer; bought integer; taken integer;
begin
  -- Every change of a balance takes this row: the ledger stands still.
  select balance into bal from arena_wallets where player_id = p_player for update;
  bought = public.arena_bought_coins(p_player);
  taken = least(p_coins, coalesce(bought, bal, 0));
  if taken > 0 and not public.arena_grant(p_player, -taken, p_reason, p_ref, public.arena_today()) then
    raise exception 'Coin purchase % already has %', p_ref, p_reason;
  end if;
  return jsonb_build_object('taken', taken)
    || case when bought is null then '{"ledgerOff": true}'::jsonb else '{}'::jsonb end;
end; $$;

-- The store refunded a purchase: take back the coins of it that are
-- still there (arena_iap_take_back). One that was never credited is kept as refunded, so its receipt
-- pays nothing later (needs p's purchase: Apple's notices carry it; Google's
-- list doesn't, and Google is asked again at every receipt).
-- p: as arena_iap_coins_credit, or store and transactionId alone.
-- Returns found, duplicate, takenBack, clawbackDue, and ledgerOff when the
-- ledger didn't add up.
create or replace function public.arena_iap_coins_revoke(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pur arena_iap_coin_purchases; pid uuid; take integer = 0; back jsonb = '{}'; ref text;
  st text = p->>'store'; tx text = p->>'transactionId';
begin
  select player_id into pid from arena_iap_coin_purchases where store = st and transaction_id = tx;
  if not found and p->>'productId' is not null then
    select player_id into pid from arena_iap_accounts where account_token = (p->>'token')::uuid;
  end if;
  -- The same order of locks as the credit: the player, then the purchase.
  perform 1 from arena_profiles where id = pid for update;
  if p->>'productId' is not null then
    insert into arena_iap_coin_purchases(store, transaction_id, player_id, product_id, quantity,
        coins, environment, purchased_at, receipt, revoked_at, refunds)
    values (st, tx, pid, p->>'productId', (p->>'quantity')::integer, 0, p->>'environment',
        (p->>'purchasedAt')::timestamptz, p->>'receipt', now(), 1)
    on conflict do nothing;
    if found then
      return jsonb_build_object('found', true, 'duplicate', false, 'takenBack', 0, 'clawbackDue', 0);
    end if;
  end if;
  select * into pur from arena_iap_coin_purchases where store = st and transaction_id = tx for update;
  if not found then return jsonb_build_object('found', false); end if;
  if pur.revoked_at is not null then
    return jsonb_build_object('found', true, 'duplicate', true,
      'takenBack', pur.coins_taken_back, 'clawbackDue', pur.clawback_due);
  end if;
  ref = st || ':' || tx || ':' || (pur.refunds + 1);
  if pur.player_id is not null then
    back = public.arena_iap_take_back(pur.player_id, pur.coins, 'iap-coins-refund', ref);
    take = (back->>'taken')::integer;
  end if;
  update arena_iap_coin_purchases set revoked_at = now(), refunds = refunds + 1,
      coins_taken_back = take, clawback_due = coins - take
   where store = st and transaction_id = tx;
  return jsonb_build_object('found', true, 'duplicate', false,
    'takenBack', take, 'clawbackDue', pur.coins - take) || (back - 'taken');
end; $$;

-- The Founder pack's refund, as in 20261215120000: the coins by the same
-- rule, then its frame, aura and title.
create or replace function public.arena_iap_founder_revoke(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pur arena_iap_purchases; take integer = 0; back jsonb = '{}';
begin
  select * into pur from arena_iap_purchases
   where store = p->>'store' and transaction_id = p->>'transactionId' for update;
  if not found then return jsonb_build_object('found', false); end if;
  if pur.revoked_at is not null then
    return jsonb_build_object('found', true, 'duplicate', true,
      'takenBack', pur.coins_taken_back, 'clawbackDue', pur.clawback_due);
  end if;
  if pur.granted and pur.player_id is not null then
    perform 1 from arena_profiles where id = pur.player_id for update;
    back = public.arena_iap_take_back(pur.player_id, pur.coins, 'iap-founder-refund',
      pur.store || ':' || pur.transaction_id);
    take = (back->>'taken')::integer;
  end if;
  update arena_iap_purchases set revoked_at = now(), coins_taken_back = take,
      clawback_due = case when granted then coins - take else 0 end
   where store = pur.store and transaction_id = pur.transaction_id;
  if pur.granted and pur.player_id is not null
     and not public.arena_iap_founder_owned(pur.player_id) then
    delete from arena_owned_items where player_id = pur.player_id
       and item_id in ('founder-frame', 'founder-aura');
    update arena_raid_loadouts set frame = null where player_id = pur.player_id and frame = 'founder-frame';
    update arena_raid_loadouts set aura = null where player_id = pur.player_id and aura = 'founder-aura';
    update arena_profiles set equipped_title = null where id = pur.player_id
       and equipped_title = (select id from arena_titles where name = 'Founder');
    delete from arena_player_titles where player_id = pur.player_id
       and title_id = (select id from arena_titles where name = 'Founder');
  end if;
  return jsonb_build_object('found', true, 'duplicate', false,
    'takenBack', take, 'clawbackDue', case when pur.granted then pur.coins - take else 0 end)
    || (back - 'taken');
end; $$;

revoke all on function public.arena_bought_coins(uuid),
  public.arena_iap_take_back(uuid, integer, text, text)
  from public, anon, authenticated, service_role;
revoke all on function public.arena_iap_coins_revoke(jsonb),
  public.arena_iap_founder_revoke(jsonb) from public, anon, authenticated;
grant execute on function public.arena_iap_coins_revoke(jsonb),
  public.arena_iap_founder_revoke(jsonb) to service_role;

commit;
notify pgrst, 'reload schema';
