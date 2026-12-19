-- The Founder pack's grant tells the signed-in player the truth about a
-- purchase that belongs to another game account (18 Dec 2026; TestFlight:
-- an Apple ID that already owned the pack for one account tapped Buy on
-- another, StoreKit handed back the old transaction, and the Shop said
-- "unlocked, coins just landed" to an account that got nothing).
-- docs/founder-pack.md, "One store account, two game accounts". Safe to run
-- again.
--
-- Who gets the pack does not change: the owner of the purchase's account
-- token, as in 20261215160000_founder_pack_6000_coins, whoever is signed in
-- when the receipt arrives. A purchase never moves to the caller.
--
-- What changes is the answer. The game server now passes p.caller, the
-- signed-in player who sent the receipt (none for store notifications).
-- When the token belongs to someone else, the answer is about the caller,
-- plus otherAccount = true: whether the caller owns the pack and the
-- caller's own balance (the old answer gave the token owner's balance to
-- whoever sent the receipt), and the server tells the player (a 409).
-- Otherwise the answer has the same keys as before, so a game server that
-- isn't updated yet still reads it.
begin;

-- Grant a verified store transaction to the owner of its account token.
-- p: store, transactionId, originalTransactionId, token, productId,
-- environment, purchasedAt, receipt, caller (optional). Returns owned,
-- duplicate, balance, and otherAccount = true when the caller isn't the
-- token's owner.
create or replace function public.arena_iap_founder_grant(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pid uuid; st text = p->>'store'; tx text = p->>'transactionId'; prev arena_iap_purchases;
  give boolean; coins integer = 6000; bal integer;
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

commit;
notify pgrst, 'reload schema';
