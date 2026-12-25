-- Story mode's comic stickers (docs/story-stickers.md): one pack a chapter,
-- given by the chapter's first star chest. Safe to run again.
--
-- 1. A pack is a reward-only item: never sold (active = false, price 0, so
--    arena_buy_item refuses it), of no collection, and worn in no slot (slot
--    is null, so arena_equip_raid_slot refuses it too). The ids are
--    STICKER_PACKS in packages/shared/src/stickers.ts; arena_story_pay
--    grants them by id and raises "no item" if a row is missing.
-- 2. arena_sticker_packs: which packs a player owns, for the game server,
--    which lets a player send only a sticker they own. Service role only.
begin;

insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('stickers-c1', 'look', null, 'Stonewool stickers', 'rare', null, 0, false),
  ('stickers-c2', 'look', null, 'Low Tide stickers', 'rare', null, 0, false),
  ('stickers-c3', 'look', null, 'Lantern Yard stickers', 'rare', null, 0, false),
  ('stickers-c4', 'look', null, 'Dreamy stickers', 'rare', null, 0, false),
  ('stickers-finale', 'look', null, 'High Note stickers', 'rare', null, 0, false)
on conflict (id) do update set kind = excluded.kind, slot = null, name = excluded.name,
  rarity = excluded.rarity, collection = null, price = 0, active = false;

create or replace function public.arena_sticker_packs(p_player uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(o.item_id order by o.item_id), '[]'::jsonb)
    from public.arena_owned_items o
   where o.player_id = p_player and o.item_id like 'stickers-%';
$$;
revoke all on function public.arena_sticker_packs(uuid) from public, anon, authenticated;
grant execute on function public.arena_sticker_packs(uuid) to service_role;

commit;
notify pgrst, 'reload schema';
