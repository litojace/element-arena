-- The Wardrobe's NEW marks: an item that has just come in stays marked
-- until the player taps it to look at it, on whatever device
-- (docs/wardrobe-new-marks.md). Safe to run again.
--
-- One row per player: when their marks began (their first visit with an app
-- that shows them) and the items they have looked at since. What they had
-- by then counts as looked at, so nobody opens the game to a hundred marks.
-- An app from before the marks never calls these functions and sees no
-- change: nothing old is altered here.
begin;

create table if not exists public.arena_wardrobe_marks (
  player_id uuid primary key references public.arena_profiles(id) on delete cascade,
  since timestamptz not null default now(),
  -- { item id: when it was looked at }
  seen jsonb not null default '{}'::jsonb
);
alter table public.arena_wardrobe_marks enable row level security;
revoke all on public.arena_wardrobe_marks from public, anon, authenticated;

-- Everything in a player's Wardrobe, and when it came in. A raid reward is
-- worked out from the clears and has no date (null). An adopted pet is its
-- free classic look; a pet's skins count once the pet is adopted, since
-- the Wardrobe shows them only then.
create or replace function public.arena_wardrobe_items(pid uuid)
returns table(id text, got_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select o.item_id, o.acquired_at
    from public.arena_owned_items o where o.player_id = pid
  union all
  select w.id, null::timestamptz
    from public.arena_raid_earned(pid) as e(id)
    join public.arena_raid_rewards w on w.id = e.id and w.slot <> 'title'
  union all
  select 'pet-' || p.species || '-classic', p.adopted_at
    from public.arena_pets p where p.player_id = pid
  union all
  select o.skin_id, o.bought_at
    from public.arena_pet_skins_owned o
    join public.arena_pet_skins s on s.id = o.skin_id
    join public.arena_pets p on p.player_id = pid and p.species = s.species
   where o.player_id = pid
$$;

-- Start a player's marks, once. The undated raid rewards they already have
-- are written down as looked at; `since` covers everything dated.
create or replace function public.arena_wardrobe_begin(pid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.arena_wardrobe_marks where player_id = pid) then
    return;
  end if;
  insert into public.arena_wardrobe_marks(player_id, seen)
  select pid, coalesce(jsonb_object_agg(i.id, now()), '{}'::jsonb)
    from public.arena_wardrobe_items(pid) i where i.got_at is null
  on conflict (player_id) do nothing;
end; $$;

-- The items not looked at since they came in.
create or replace function public.arena_wardrobe_unseen(pid uuid) returns setof text
language sql stable security definer set search_path = '' as $$
  select distinct i.id
    from public.arena_wardrobe_marks m
   cross join lateral public.arena_wardrobe_items(pid) i
   where m.player_id = pid
     and case when m.seen ? i.id
           -- Looked at: new again only if it left and came back since.
           then i.got_at > (m.seen->>i.id)::timestamptz
           else i.got_at is null or i.got_at > m.since end
$$;

-- Your new items, as ids.
create or replace function public.arena_wardrobe_new() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid();
begin
  perform public.arena_require_player();
  perform public.arena_wardrobe_begin(me);
  return (select coalesce(jsonb_agg(u.id order by u.id), '[]'::jsonb)
            from public.arena_wardrobe_unseen(me) as u(id));
end; $$;

-- You looked at these. Only items that are new to you are written down, so
-- a repeat changes nothing and the row holds no id you don't own. Returns
-- what is still new.
create or replace function public.arena_wardrobe_seen(p_items text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid(); looked jsonb;
begin
  perform public.arena_require_player();
  if cardinality(p_items) > 200 then raise exception 'Too many items at once'; end if;
  perform public.arena_wardrobe_begin(me);
  select jsonb_object_agg(u.id, now()) into looked
    from public.arena_wardrobe_unseen(me) as u(id) where u.id = any(p_items);
  if looked is not null then
    update public.arena_wardrobe_marks set seen = seen || looked where player_id = me;
  end if;
  return public.arena_wardrobe_new();
end; $$;

revoke all on function public.arena_wardrobe_items(uuid),
  public.arena_wardrobe_begin(uuid), public.arena_wardrobe_unseen(uuid),
  public.arena_wardrobe_new(), public.arena_wardrobe_seen(text[])
  from public, anon, authenticated;
grant execute on function public.arena_wardrobe_new(), public.arena_wardrobe_seen(text[])
  to authenticated;

commit;
notify pgrst, 'reload schema';
