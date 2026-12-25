-- Story mode's own prizes, chapters 2 to 7 (docs/story-rewards.md): each
-- chapter's frame (its 12-star chest) and its Keeper's title. Rows only:
-- nothing gives them until a chapter's content names them. Safe to run
-- again. Chapter 1's are in 20261221120000_story_items.sql.
--
-- 1. The frames: Look pieces that are never sold (active = false, price 0,
--    so arena_buy_item refuses them; no collection, so no set bonus counts
--    them). The ids are STORY_FRAMES in packages/shared/src/journey.ts;
--    arena_story_pay grants them by id and raises "no item" if a row is
--    missing.
-- 2. The titles, each in its Keeper's roster color: Rare (KEEPER_TITLES in
--    packages/shared/src/story/keeper-titles.ts). arena_story_pay grants
--    them by name and raises "no active title" if a row is missing.
begin;

insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('pearlwater-frame', 'look', 'frame', 'Pearlwater frame', 'epic', null, 0, false),
  ('inkwell-frame', 'look', 'frame', 'Inkwell frame', 'epic', null, 0, false),
  ('dozy-heights-frame', 'look', 'frame', 'Dozy Heights frame', 'epic', null, 0, false),
  ('promenade-frame', 'look', 'frame', 'Promenade frame', 'epic', null, 0, false),
  ('candlewax-frame', 'look', 'frame', 'Candlewax frame', 'epic', null, 0, false),
  ('coilworks-frame', 'look', 'frame', 'Coilworks frame', 'epic', null, 0, false)
on conflict (id) do update set kind = excluded.kind, slot = excluded.slot, name = excluded.name,
  rarity = excluded.rarity, collection = null, price = 0, active = false;

insert into public.arena_titles(name, description, color, active, tier) values
  ('Tidelotl''s Bestie', 'Beat Tidelotl, chapter 2''s Keeper, in Story mode.', '#4fd6c8', true, 'rare'),
  ('Inkpurr''s Bestie', 'Beat Inkpurr, chapter 3''s Keeper, in Story mode.', '#9c7bff', true, 'rare'),
  ('Snoozaku''s Bestie', 'Beat Snoozaku, chapter 4''s Keeper, in Story mode.', '#c9a3ff', true, 'rare'),
  ('Prismell''s Bestie', 'Beat Prismell, chapter 5''s Keeper, in Story mode.', '#ffe27a', true, 'rare'),
  ('Lumiwick''s Bestie', 'Beat Lumiwick, chapter 6''s Keeper, in Story mode.', '#ff8a4f', true, 'rare'),
  ('The Twins'' Bestie', 'Beat the Storm Twins, chapter 7''s Keepers, in Story mode.', '#ffd65b', true, 'rare')
on conflict (name) do nothing;

commit;
