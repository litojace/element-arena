-- The Founder pack gives 6,767 coins, up from 6,000 (owner, 25 Dec 2026),
-- from version 2.0. docs/founder-pack.md. Safe to run again.
--
-- 1. arena_iap_founder_grant is the one of 20261218180000_founder_grant_caller
--    with the new number and nothing else. Its answer keeps the same keys:
--    apps 1.0 and 1.1 refuse an answer with one they don't know.
-- 2. Everyone who owns the pack at 6,000 gets the missing 767, once. The
--    purchase then says 6,767, so a refund takes back exactly what was given
--    and running this again finds nobody. A refunded purchase, and one whose
--    account was deleted, get nothing.
begin;

-- No grant and no refund between the two.
lock table public.arena_iap_purchases in share row exclusive mode;

-- Grant a verified store transaction to the owner of its account token.
-- p: store, transactionId, originalTransactionId, token, productId,
-- environment, purchasedAt, receipt, caller (optional). Returns owned,
-- duplicate, balance, and otherAccount = true when the caller isn't the
-- token's owner.
create or replace function public.arena_iap_founder_grant(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pid uuid; st text = p->>'store'; tx text = p->>'transactionId'; prev arena_iap_purchases;
  give boolean; coins integer = 6767; bal integer;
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

revoke all on function public.arena_iap_founder_grant(jsonb) from public, anon, authenticated;
grant execute on function public.arena_iap_founder_grant(jsonb) to service_role;

do $$
declare pur record;
begin
  for pur in select store, transaction_id, player_id from public.arena_iap_purchases
    where product_id = 'com.litojace.elementarena.founder' and granted
      and revoked_at is null and player_id is not null and coins = 6000
  loop
    if not public.arena_grant(pur.player_id, 767, 'iap-founder',
        pur.store || ':' || pur.transaction_id || ':6767', public.arena_today()) then
      raise exception 'A Founder purchase at 6,000 coins already had its 767';
    end if;
    update public.arena_iap_purchases set coins = 6767
     where store = pur.store and transaction_id = pur.transaction_id;
  end loop;
end $$;

commit;
notify pgrst, 'reload schema';
