-- Coin packs: coins for real money, as often as a player likes (owner,
-- 25 Dec 2026; docs/coin-packs.md). Safe to run again.
--
-- The Founder pack's records stay as they are: they hold one pack per
-- account, these hold any number. Shared with it: arena_iap_accounts (the
-- account token a purchase carries) and arena_iap_notifications.
--
-- * arena_iap_coin_packs: what each store product pays. The same numbers as
--   COIN_PACKS in packages/shared/src/coin-packs.ts (tested). To change what
--   a pack pays, sell a new product id: a purchase on its way pays what its
--   buyer saw.
-- * arena_iap_coin_purchases: one row per store transaction, the key of
--   every credit, whatever its quantity. A row can also stand for a purchase
--   refunded before it was credited (coins 0, revoked): its receipt then
--   pays nothing. Rows outlive the account, for refunds and accounting.
-- * Service-role functions only. The game server checks the store's
--   signature first (apps/server/src/iap/).
--
-- Ledger reasons start with iap-, so no reward count or economy review reads
-- them as coins earned. Bought coins never expire. A refund takes back what
-- the balance allows; the rest is recorded as clawback_due, and nothing
-- collects it.
--
-- The stores' sandbox (TestFlight, App Review) sells for free: at most 10
-- packs an account a Pacific day are credited there. Production: no limit.
begin;

create table if not exists public.arena_iap_coin_packs (
  product_id text primary key,
  coins integer not null check (coins > 0)
);
insert into public.arena_iap_coin_packs(product_id, coins) values
  ('com.litojace.elementarena.coins.1', 1100),
  ('com.litojace.elementarena.coins.2', 2900),
  ('com.litojace.elementarena.coins.3', 6000),
  ('com.litojace.elementarena.coins.4', 12500),
  ('com.litojace.elementarena.coins.5', 36000)
on conflict (product_id) do update set coins = excluded.coins;

create table if not exists public.arena_iap_coin_purchases (
  store text not null check (store in ('apple', 'google')),
  transaction_id text not null check (char_length(transaction_id) between 1 and 200),
  player_id uuid references public.arena_profiles(id) on delete set null,
  product_id text not null references public.arena_iap_coin_packs(product_id),
  quantity integer not null check (quantity between 1 and 100),
  -- Credited in all: 0 for a purchase refunded before it was credited.
  coins integer not null check (coins >= 0),
  environment text not null check (environment in ('Production', 'Sandbox')),
  purchased_at timestamptz not null,
  recorded_at timestamptz not null default now(),
  -- When the buyer's app was first told of the credit (it thanks them once).
  told_at timestamptz,
  revoked_at timestamptz,
  -- Times refunded: a refund Apple reverses can be asked for again.
  refunds integer not null default 0 check (refunds >= 0),
  coins_taken_back integer not null default 0 check (coins_taken_back >= 0),
  clawback_due integer not null default 0 check (clawback_due >= 0),
  receipt text not null,
  primary key (store, transaction_id)
);
create index if not exists arena_iap_coin_purchases_player
  on public.arena_iap_coin_purchases(player_id);
alter table public.arena_iap_coin_packs enable row level security;
alter table public.arena_iap_coin_purchases enable row level security;
revoke all on public.arena_iap_coin_packs, public.arena_iap_coin_purchases
  from public, anon, authenticated;

-- Move coins for a purchase, on the record. Down only as far as the balance
-- goes. Returns what moved. The caller holds the player's profile row.
create or replace function public.arena_iap_coins_move(p_player uuid, p_amount integer, p_reason text, p_ref text)
returns integer language plpgsql security definer set search_path = public as $$
declare bal integer; moved integer = p_amount;
begin
  if p_amount < 0 then
    select balance into bal from arena_wallets where player_id = p_player for update;
    moved = -least(coalesce(bal, 0), -p_amount);
  end if;
  if moved = 0 then return 0; end if;
  if not public.arena_grant(p_player, moved, p_reason, p_ref, public.arena_today()) then
    raise exception 'Coin purchase % already has %', p_ref, p_reason;
  end if;
  return moved;
end; $$;

-- Credit a verified purchase to the owner of its account token, once per
-- store transaction. p: store, transactionId, token, productId, quantity,
-- environment, purchasedAt, receipt, caller (the signed-in player who sent
-- it; none for a store notification).
-- Returns outcome 'limit' alone past the sandbox's day limit, with nothing
-- recorded, so the same receipt is credited another day. Else outcome
-- ('credited', 'refunded', or 'other' when the coins are
-- another player's than the caller), coins, first (the buyer's app hears of
-- it for the first time) and the caller's balance.
create or replace function public.arena_iap_coins_credit(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pid uuid; each integer; pur arena_iap_coin_purchases; bal integer; told boolean = false;
  st text = p->>'store'; tx text = p->>'transactionId'; n integer = (p->>'quantity')::integer;
  caller uuid = nullif(p->>'caller', '')::uuid;
begin
  select coins into each from arena_iap_coin_packs where product_id = p->>'productId';
  if each is null then raise exception 'Not a coin pack'; end if;
  select player_id into pid from arena_iap_accounts where account_token = (p->>'token')::uuid;
  if pid is null then raise exception 'Unknown account token'; end if;
  perform 1 from arena_profiles where id = pid for update;
  if p->>'environment' = 'Sandbox'
    and not exists (select 1 from arena_iap_coin_purchases where store = st and transaction_id = tx)
    and n + (select coalesce(sum(quantity), 0) from arena_iap_coin_purchases
      where player_id = pid and environment = 'Sandbox'
        and (recorded_at at time zone 'America/Los_Angeles')::date = public.arena_today()) > 10 then
    return jsonb_build_object('outcome', 'limit');
  end if;
  -- The row is the gate: of two receipts at the same moment, one inserts it.
  insert into arena_iap_coin_purchases(store, transaction_id, player_id, product_id, quantity,
      coins, environment, purchased_at, receipt)
  values (st, tx, pid, p->>'productId', n, each * n, p->>'environment',
      (p->>'purchasedAt')::timestamptz, p->>'receipt')
  on conflict do nothing;
  if found then
    perform public.arena_iap_coins_move(pid, each * n, 'iap-coins', st || ':' || tx);
  end if;
  select * into pur from arena_iap_coin_purchases where store = st and transaction_id = tx for update;
  if pur.revoked_at is null and pur.told_at is null and caller = pur.player_id then
    update arena_iap_coin_purchases set told_at = now() where store = st and transaction_id = tx;
    told = true;
  end if;
  select balance into bal from arena_wallets where player_id = coalesce(caller, pid);
  return jsonb_build_object(
    'outcome', case when caller is distinct from pur.player_id and caller is not null then 'other'
      when pur.revoked_at is not null then 'refunded' else 'credited' end,
    'coins', case when caller is not null and caller is distinct from pur.player_id then 0 else pur.coins end,
    'first', told, 'balance', coalesce(bal, 0));
end; $$;

-- The store refunded a purchase: take its coins back as far as the balance
-- allows. One that was never credited is kept as refunded, so its receipt
-- pays nothing later (needs p's purchase: Apple's notices carry it; Google's
-- list doesn't, and Google is asked again at every receipt).
-- p: as arena_iap_coins_credit, or store and transactionId alone.
-- Returns found, duplicate, takenBack, clawbackDue.
create or replace function public.arena_iap_coins_revoke(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pur arena_iap_coin_purchases; pid uuid; take integer = 0; ref text;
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
    take = -public.arena_iap_coins_move(pur.player_id, -pur.coins, 'iap-coins-refund', ref);
  end if;
  update arena_iap_coin_purchases set revoked_at = now(), refunds = refunds + 1,
      coins_taken_back = take, clawback_due = coins - take
   where store = st and transaction_id = tx;
  return jsonb_build_object('found', true, 'duplicate', false,
    'takenBack', take, 'clawbackDue', pur.coins - take);
end; $$;

-- Apple reversed a refund: the purchase counts again. Gives back what the
-- refund took (all of it, for a purchase never credited) and forgets the
-- rest it was owed. p: as arena_iap_coins_credit. Returns restored, coins.
create or replace function public.arena_iap_coins_restore(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pur arena_iap_coin_purchases; pid uuid; give integer; total integer;
  st text = p->>'store'; tx text = p->>'transactionId';
begin
  select player_id into pid from arena_iap_coin_purchases where store = st and transaction_id = tx;
  perform 1 from arena_profiles where id = pid for update;
  select * into pur from arena_iap_coin_purchases where store = st and transaction_id = tx for update;
  if not found or pur.revoked_at is null then
    return jsonb_build_object('restored', false, 'coins', 0);
  end if;
  total = pur.coins;
  give = pur.coins_taken_back;
  if pur.coins = 0 then
    select coins * pur.quantity into total from arena_iap_coin_packs where product_id = pur.product_id;
    give = total;
  end if;
  if pur.player_id is not null and give > 0 then
    perform public.arena_iap_coins_move(pur.player_id, give, 'iap-coins-restored',
      st || ':' || tx || ':' || pur.refunds);
  end if;
  update arena_iap_coin_purchases set revoked_at = null, coins = total,
      coins_taken_back = 0, clawback_due = 0
   where store = st and transaction_id = tx;
  return jsonb_build_object('restored', true, 'coins', give);
end; $$;

revoke all on function public.arena_iap_coins_move(uuid, integer, text, text)
  from public, anon, authenticated, service_role;
revoke all on function public.arena_iap_coins_credit(jsonb) from public, anon, authenticated;
revoke all on function public.arena_iap_coins_revoke(jsonb) from public, anon, authenticated;
revoke all on function public.arena_iap_coins_restore(jsonb) from public, anon, authenticated;
grant execute on function public.arena_iap_coins_credit(jsonb) to service_role;
grant execute on function public.arena_iap_coins_revoke(jsonb) to service_role;
grant execute on function public.arena_iap_coins_restore(jsonb) to service_role;

commit;
notify pgrst, 'reload schema';
