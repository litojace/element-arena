-- The Founder pack gives 6,000 coins, up from 5,000 (owner, 15 Dec 2026;
-- docs/founder-pack.md). Safe to run again.
--
-- Only the grant changes: the same function as 20261215120000_founder_pack
-- with `coins integer = 6000` (FOUNDER_PACK.coins in
-- packages/shared/src/founder-pack.ts; tests/unit/founder-pack.test.ts
-- fails if the two differ). Each purchase keeps the coins it was granted
-- in arena_iap_purchases.coins, and a refund (arena_iap_founder_revoke)
-- takes back that stored amount, so a grant made before this change is
-- still refunded at what it paid.
begin;

-- Grant a verified store transaction to the owner of its account token.
-- p: store, transactionId, originalTransactionId, token, productId,
-- environment, purchasedAt, receipt. Returns owned, duplicate, balance.
create or replace function public.arena_iap_founder_grant(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pid uuid; st text = p->>'store'; tx text = p->>'transactionId'; prev arena_iap_purchases;
  give boolean; coins integer = 6000; bal integer;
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

revoke all on function public.arena_iap_founder_grant(jsonb) from public, anon, authenticated;
grant execute on function public.arena_iap_founder_grant(jsonb) to service_role;

commit;
notify pgrst, 'reload schema';
