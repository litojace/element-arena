-- Story mode's own prizes, chapter 1 (docs/story-rewards.md). Safe to run
-- again.
--
-- 1. Two Look pieces that are never sold (active = false, price 0, so
--    arena_buy_item refuses them; no collection, so no set bonus counts
--    them): the Stonewool frame, in chapter 1's 12-star chest, and the
--    Trail's End entrance, in its 24-star chest. The ids are STORY_ITEMS
--    in packages/shared/src/journey.ts; arena_story_pay grants them by id
--    and raises "no item" if a row is missing.
-- 2. The title for beating chapter 1's Keeper, in Cragmuff's colour (its
--    roster colour): Rare (packages/shared/src/title-tier.ts).
--    arena_story_pay grants it by name and raises "no active title" if the
--    row is missing or inactive.
begin;

insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('stonewool-frame', 'look', 'frame', 'Stonewool frame', 'epic', null, 0, false),
  ('trails-end-entrance', 'look', 'entrance', 'Trail''s End entrance', 'legendary', null, 0, false)
on conflict (id) do update set kind = excluded.kind, slot = excluded.slot, name = excluded.name,
  rarity = excluded.rarity, collection = null, price = 0, active = false;

insert into public.arena_titles(name, description, color, active, tier)
values ('Cragmuff''s Bestie', 'Beat Cragmuff, chapter 1''s Keeper, in Story mode.', '#d9a35b', true, 'rare')
on conflict (name) do nothing;

commit;
