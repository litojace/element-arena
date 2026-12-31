-- The Founder pack's thank-you reaches every buyer (24 Dec 2026, the first
-- real purchase: Apple's notification arrived 1.6 s before the app's own
-- receipt, so the app heard "already counted" and showed no thank-you).
-- docs/founder-pack.md, "How it works", 4. Safe to run again.
--
-- What a purchase grants does not change, nor does arena_iap_founder_grant.
-- This remembers, on the purchase, whether its buyer's app has been told:
-- the game server asks after each receipt an app sends, and only the first
-- ask is answered true, however the pack was granted (by the app, by a
-- store notification, or while another account was signed in).
--
-- Purchases made before this count as told: the column is added with now()
-- for them, then its default goes, so a new purchase starts untold. Running
-- this again adds nothing and changes no row.
begin;

alter table public.arena_iap_purchases
  add column if not exists told_at timestamptz default now();
alter table public.arena_iap_purchases alter column told_at drop default;

-- True once per purchase: for its buyer, while it is granted and not
-- refunded. One update on one row, so of two receipts at the same moment
-- the second waits for the first and finds it told.
-- p: store, transactionId, player (the signed-in player who sent it).
create or replace function public.arena_iap_founder_tell(p jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update arena_iap_purchases set told_at = now()
   where store = p->>'store' and transaction_id = p->>'transactionId'
     and player_id = (p->>'player')::uuid
     and product_id = 'com.litojace.elementarena.founder'
     and granted and revoked_at is null and told_at is null;
  return found;
end; $$;

revoke all on function public.arena_iap_founder_tell(jsonb) from public, anon, authenticated;
grant execute on function public.arena_iap_founder_tell(jsonb) to service_role;

commit;
notify pgrst, 'reload schema';
