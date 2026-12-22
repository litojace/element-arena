-- Colors are no longer sold (owner, 16 Dec 2026): a champion skin already
-- changes a fighter's colours, so the all-fighter palettes (the Look sets'
-- "skin" slot) go. Catalog only, no player data: what players own and wear
-- is untouched here (the owner decides what they get for it, separately).
--
--  * The nine Colors pieces leave the Shop (active = false). The rows stay:
--    arena_owned_items points at them. arena_item_price only prices active
--    pieces, so a set already costs what its four pieces do.
--  * Each Look set loses its Colors piece, so buying a set no longer gives
--    one (arena_buy_item inserts every id in the set's items).
--
-- Safe to run again: both updates set the same values each time.
begin;

update public.arena_shop_items
   set active = false
 where id in (
   'candy-colours', 'galaxy-colours', 'retro-colours', 'festival-colours',
   'garden-colours', 'winter-colours', 'seaside-colours',
   'steamworks-colours', 'borealis-colours'
 );

update public.arena_shop_items set items = array['candy-aura', 'candy-entrance', 'candy-frame', 'candy-victory'] where id = 'candy-set';
update public.arena_shop_items set items = array['galaxy-aura', 'galaxy-entrance', 'galaxy-frame', 'galaxy-victory'] where id = 'galaxy-set';
update public.arena_shop_items set items = array['retro-aura', 'retro-entrance', 'retro-frame', 'retro-victory'] where id = 'retro-set';
update public.arena_shop_items set items = array['festival-aura', 'festival-entrance', 'festival-frame', 'festival-victory'] where id = 'festival-set';
update public.arena_shop_items set items = array['garden-aura', 'garden-entrance', 'garden-frame', 'garden-victory'] where id = 'garden-set';
update public.arena_shop_items set items = array['winter-aura', 'winter-entrance', 'winter-frame', 'winter-victory'] where id = 'winter-set';
update public.arena_shop_items set items = array['seaside-aura', 'seaside-entrance', 'seaside-frame', 'seaside-victory'] where id = 'seaside-set';
update public.arena_shop_items set items = array['steamworks-aura', 'steamworks-entrance', 'steamworks-frame', 'steamworks-victory'] where id = 'steamworks-set';
update public.arena_shop_items set items = array['borealis-aura', 'borealis-entrance', 'borealis-frame', 'borealis-victory'] where id = 'borealis-set';

commit;
