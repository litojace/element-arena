-- Whether a player bought a coin pack that wasn't refunded: the form that
-- deletes an account says that bought coins go with it (docs/coin-packs.md,
-- "Deleting an account"). The coins may be spent by now; whoever bought some
-- is told. Reads only; for the game server alone, like the Founder pack's
-- arena_iap_founder_owned.
begin;

create or replace function public.arena_iap_coins_bought(p_player uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from arena_iap_coin_purchases
    where player_id = p_player and coins > 0 and revoked_at is null);
$$;
revoke all on function public.arena_iap_coins_bought(uuid)
  from public, anon, authenticated;
grant execute on function public.arena_iap_coins_bought(uuid) to service_role;

commit;
notify pgrst, 'reload schema';
