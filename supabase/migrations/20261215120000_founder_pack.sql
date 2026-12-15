-- The Founder pack: a real-money supporter pack, once per account
-- (owner, 15 Dec 2026; docs/founder-pack.md). Safe to run again.
--
-- 1. Its three cosmetics: two Look pieces that are never sold for coins
--    (active = false, price 0, so arena_buy_item refuses them) and a title.
--    The ids are FOUNDER_PACK in packages/shared/src/founder-pack.ts.
-- 2. Store purchases, kept apart from everything players earn:
--    * arena_iap_accounts: a random UUID per player, which the store carries
--      in the purchase (Apple appAccountToken, Google obfuscatedAccountId),
--      so a receipt is granted to the account that bought it, whoever is
--      signed in when it arrives, without telling the store a login id.
--    * arena_iap_purchases: one row per store transaction, the key of every
--      grant (a resend or a restore never pays twice). A player who already
--      owns the pack is recorded but not granted again. Rows outlive the
--      account (player_id set null on delete) for refunds and accounting.
--    * arena_iap_notifications: store notifications already handled.
-- 3. Service-role functions only; players never call them. The game server
--    checks the store's signature first (apps/server/src/iap/).
--    Coins go through arena_grant under reason 'iap-founder', which no daily
--    cap or reward statistic counts; a refund takes back what the balance
--    allows ('iap-founder-refund') and keeps the rest as clawback_due.
begin;

insert into public.arena_shop_items(id, kind, slot, name, rarity, price, active) values
  ('founder-frame', 'look', 'frame', 'Founder frame', 'legendary', 0, false),
  ('founder-aura', 'look', 'aura', 'Founder aura', 'legendary', 0, false)
on conflict (id) do update set kind = excluded.kind, slot = excluded.slot, name = excluded.name,
  rarity = excluded.rarity, price = 0, active = false;

-- Its colour is the table's default until the Founder design's migration
-- sets the founder colour (owner's pick, 15 Dec): never the UI gold here.
insert into public.arena_titles(name, description, active, tier)
values ('Founder', 'Supported the game with the Founder pack.', true, 'legendary')
on conflict (name) do nothing;

create table if not exists public.arena_iap_accounts (
  player_id uuid primary key references public.arena_profiles(id) on delete cascade,
  account_token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create table if not exists public.arena_iap_purchases (
  store text not null check (store in ('apple', 'google')),
  transaction_id text not null check (char_length(transaction_id) between 1 and 200),
  original_transaction_id text,
  player_id uuid references public.arena_profiles(id) on delete set null,
  product_id text not null,
  granted boolean not null,
  coins integer not null check (coins >= 0),
  environment text not null check (environment in ('Production', 'Sandbox')),
  purchased_at timestamptz not null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  coins_taken_back integer not null default 0 check (coins_taken_back >= 0),
  clawback_due integer not null default 0 check (clawback_due >= 0),
  receipt text not null,
  primary key (store, transaction_id)
);
create index if not exists arena_iap_purchases_player on public.arena_iap_purchases(player_id);
-- Once per account: one live grant of a product per player.
create unique index if not exists arena_iap_purchases_once
  on public.arena_iap_purchases(player_id, product_id) where granted and revoked_at is null;
create table if not exists public.arena_iap_notifications (
  store text not null check (store in ('apple', 'google')),
  notification_id text not null,
  kind text not null,
  transaction_id text,
  received_at timestamptz not null default now(),
  primary key (store, notification_id)
);
alter table public.arena_iap_accounts enable row level security;
alter table public.arena_iap_purchases enable row level security;
alter table public.arena_iap_notifications enable row level security;
revoke all on public.arena_iap_accounts, public.arena_iap_purchases,
  public.arena_iap_notifications from public, anon, authenticated;

-- The player's purchase token, made on first ask. Signed-in players only: a
-- guest login can't be recovered, so a purchase on it could be lost.
create or replace function public.arena_iap_account_token(p_player uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare tok uuid;
begin
  if not exists (select 1 from arena_profiles where id = p_player and not suspended) then
    raise exception 'Login required';
  end if;
  if exists (select 1 from arena_profiles where id = p_player and guest) then
    raise exception 'Save your account to buy';
  end if;
  insert into arena_iap_accounts(player_id) values (p_player) on conflict do nothing;
  select account_token into tok from arena_iap_accounts where player_id = p_player;
  return tok;
end; $$;

-- Owns the Founder pack: granted and not refunded.
create or replace function public.arena_iap_founder_owned(p_player uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from arena_iap_purchases where player_id = p_player
    and product_id = 'com.litojace.elementarena.founder' and granted and revoked_at is null)
$$;

-- Grant a verified store transaction to the owner of its account token.
-- p: store, transactionId, originalTransactionId, token, productId,
-- environment, purchasedAt, receipt. Returns owned, duplicate, balance.
create or replace function public.arena_iap_founder_grant(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pid uuid; st text = p->>'store'; tx text = p->>'transactionId'; prev arena_iap_purchases;
  give boolean; coins integer = 5000; bal integer;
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
    select balance into bal from arena_wallets where player_id = pid;
    return jsonb_build_object('owned', public.arena_iap_founder_owned(pid),
      'duplicate', true, 'balance', coalesce(bal, 0));
  end if;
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
  select balance into bal from arena_wallets where player_id = pid;
  return jsonb_build_object('owned', true, 'duplicate', not give, 'balance', coalesce(bal, 0));
end; $$;

-- A refund or a revocation: take the cosmetics back, and the coins as far
-- as the balance allows (wallets never go below 0); the rest is
-- clawback_due. p: store, transactionId. Returns found, duplicate,
-- takenBack, clawbackDue.
create or replace function public.arena_iap_founder_revoke(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pur arena_iap_purchases; take integer = 0; bal integer;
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
    select balance into bal from arena_wallets where player_id = pur.player_id;
    take = least(coalesce(bal, 0), pur.coins);
    if take > 0 then
      update arena_wallets set balance = balance - take where player_id = pur.player_id;
      insert into arena_coin_ledger(player_id, amount, reason, ref, day)
      values (pur.player_id, -take, 'iap-founder-refund', pur.store || ':' || pur.transaction_id,
        public.arena_today()) on conflict do nothing;
    end if;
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
    'takenBack', take, 'clawbackDue', case when pur.granted then pur.coins - take else 0 end);
end; $$;

-- A store notification, once: true the first time it is seen.
create or replace function public.arena_iap_notification_seen(p jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  insert into arena_iap_notifications(store, notification_id, kind, transaction_id)
  values (p->>'store', p->>'id', p->>'kind', p->>'transactionId') on conflict do nothing;
  get diagnostics n = row_count;
  return n = 1;
end; $$;

revoke all on function public.arena_iap_account_token(uuid) from public, anon, authenticated;
revoke all on function public.arena_iap_founder_owned(uuid) from public, anon, authenticated;
revoke all on function public.arena_iap_founder_grant(jsonb) from public, anon, authenticated;
revoke all on function public.arena_iap_founder_revoke(jsonb) from public, anon, authenticated;
revoke all on function public.arena_iap_notification_seen(jsonb) from public, anon, authenticated;
grant execute on function public.arena_iap_account_token(uuid) to service_role;
grant execute on function public.arena_iap_founder_owned(uuid) to service_role;
grant execute on function public.arena_iap_founder_grant(jsonb) to service_role;
grant execute on function public.arena_iap_founder_revoke(jsonb) to service_role;
grant execute on function public.arena_iap_notification_seen(jsonb) to service_role;

commit;
notify pgrst, 'reload schema';
