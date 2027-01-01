-- The coin packs' amounts before their first sale (owner, 1 Jan 2027;
-- docs/coin-packs.md, "The packs"): $9.99 gives 12,000 coins and the other
-- packs follow from it. The prices don't change. Safe to run again.
--
-- The same numbers as COIN_PACKS in packages/shared/src/coin-packs.ts
-- (tests/integration/coin-packs.test.ts fails if the two differ).
--
-- A product id normally keeps its amount for good (20261227130000): a
-- purchase on its way pays what its buyer saw. These ids can still change
-- because no pack was ever sold: they start with version 2.0. Once one is on
-- sale, a new amount needs a new id. A purchase already credited (the
-- stores' sandbox) keeps the coins on its record, which is what its refund
-- takes back.
begin;

insert into public.arena_iap_coin_packs(product_id, coins) values
  ('com.litojace.elementarena.coins.1', 2200),
  ('com.litojace.elementarena.coins.2', 5800),
  ('com.litojace.elementarena.coins.3', 12000),
  ('com.litojace.elementarena.coins.4', 28000),
  ('com.litojace.elementarena.coins.5', 80000)
on conflict (product_id) do update set coins = excluded.coins;

commit;
