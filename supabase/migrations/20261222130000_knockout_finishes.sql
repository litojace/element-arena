-- Knockout finishes (docs/knockout-finishes.md): a sixth appearance slot,
-- `knockout`, what plays over an opponent you knock out. Won in Story mode,
-- never sold, looks only. Safe to run again.
--
-- 1. The slot: arena_shop_items accepts it, and each player's loadout holds
--    one (null: none).
-- 2. arena_equip_raid_slot: 20261217130000's, with the new slot.
-- 3. arena_raid_progress: 075's wrapper, whose `loadout` also names the
--    finish worn. An older app or server ignores the extra key.
-- 4. The first two finishes, reward-only rows as Story mode's other prizes
--    are (active = false, price 0, no collection: arena_buy_item refuses
--    them, no set bonus counts them). The ids are STORY_KNOCKOUTS in
--    packages/shared/src/journey.ts.
begin;

alter table public.arena_shop_items drop constraint if exists arena_shop_items_slot_check;
alter table public.arena_shop_items add constraint arena_shop_items_slot_check
  check (slot in ('skin', 'aura', 'entrance', 'frame', 'victory', 'knockout'));

alter table public.arena_raid_loadouts add column if not exists knockout text;

create or replace function public.arena_equip_raid_slot(p_slot text, p_item text) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid = auth.uid(); item_slot text;
begin
  if me is null or not exists (select 1 from public.arena_profiles where id = me and not suspended) then
    raise exception 'Login required';
  end if;
  if p_slot is null or p_slot not in ('skin', 'aura', 'entrance', 'frame', 'victory', 'knockout') then
    raise exception 'Unknown slot';
  end if;
  if p_slot = 'skin' then p_item = null; end if;
  if p_item is not null then
    select i.slot into item_slot from public.arena_shop_items i where i.id = p_item and i.kind = 'look';
    if found then
      if item_slot is distinct from p_slot then raise exception 'That item belongs in another slot'; end if;
      if not exists (select 1 from public.arena_owned_items o where o.player_id = me and o.item_id = p_item) then
        raise exception 'Cosmetic not earned';
      end if;
    else
      select w.slot into item_slot from public.arena_raid_rewards w where w.id = p_item and w.slot <> 'title';
      if not found then raise exception 'Unknown cosmetic'; end if;
      if item_slot is distinct from p_slot then raise exception 'That item belongs in another slot'; end if;
      if not exists (select 1 from public.arena_raid_earned(me) e where e = p_item) then
        raise exception 'Cosmetic not earned';
      end if;
    end if;
  end if;
  insert into public.arena_raid_loadouts(player_id) values (me) on conflict (player_id) do nothing;
  update public.arena_raid_loadouts set
    skin = null,
    aura = case when p_slot = 'aura' then p_item else aura end,
    entrance = case when p_slot = 'entrance' then p_item else entrance end,
    frame = case when p_slot = 'frame' then p_item else frame end,
    victory = case when p_slot = 'victory' then p_item else victory end,
    knockout = case when p_slot = 'knockout' then p_item else knockout end,
    cosmetic = null
  where player_id = me;
end; $$;
revoke all on function public.arena_equip_raid_slot(text, text) from public, anon;
grant execute on function public.arena_equip_raid_slot(text, text) to authenticated;

create or replace function public.arena_raid_progress() returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_set(
    public.arena_raid_progress_before_mode_retirement() - 'today' - 'dailyClears',
    '{loadout,knockout}',
    coalesce((select to_jsonb(l.knockout) from public.arena_raid_loadouts l
               where l.player_id = auth.uid()), 'null'::jsonb))
$$;
revoke all on function public.arena_raid_progress() from public, anon;
grant execute on function public.arena_raid_progress() to authenticated;

insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('woolly-boulder-finish', 'look', 'knockout', 'Woolly Boulder finish', 'legendary', null, 0, false),
  ('royal-bubble-finish', 'look', 'knockout', 'Royal Bubble finish', 'legendary', null, 0, false)
on conflict (id) do update set kind = excluded.kind, slot = excluded.slot, name = excluded.name,
  rarity = excluded.rarity, collection = null, price = 0, active = false;

commit;
