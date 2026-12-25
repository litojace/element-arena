-- NEW marks: a thing that has just come in stays marked until the player
-- taps it to look at it, on whatever device (docs/new-marks.md). It covers
-- what a player receives and picks: the Wardrobe's items, pets, titles,
-- Lobby dens and sticker packs. Safe to run again.
--
-- One row per player: when their marks began (their first visit with an app
-- that shows them) and the things they have looked at since. What they had
-- by then counts as looked at, so nobody opens the game to a hundred marks.
-- An app from before the marks never calls these functions and sees no
-- change: no answer it reads is altered here.
begin;

create table if not exists public.arena_new_marks (
  player_id uuid primary key references public.arena_profiles(id) on delete cascade,
  since timestamptz not null default now(),
  -- { item id: when it was looked at }
  seen jsonb not null default '{}'::jsonb
);
alter table public.arena_new_marks enable row level security;
revoke all on public.arena_new_marks from public, anon, authenticated;

-- Titles had no date. Every one granted from now on gets it by itself (the
-- grants name only the player and the title); null: from before the marks.
alter table public.arena_player_titles add column if not exists granted_at timestamptz;
alter table public.arena_player_titles alter column granted_at set default now();

-- Everything a player has received to pick from, and when it came in. What is
-- worked out rather than kept has no date (null): a raid reward, from the
-- clears, and a den a level opens. An adopted pet is its free classic look;
-- a pet's skins count once the pet is adopted, since My Pets shows them only
-- then. A title from before its date is older than any mark.
create or replace function public.arena_new_marks_received(pid uuid)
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
  union all
  select 'title-' || g.title_id, coalesce(g.granted_at, '-infinity'::timestamptz)
    from public.arena_player_titles g
    join public.arena_titles t on t.id = g.title_id and t.active
   where g.player_id = pid
  union all
  select 'den-' || d.den, d.bought_at
    from public.arena_dens_owned d where d.player_id = pid
  union all
  select 'den-' || d.id, null::timestamptz
    from unnest(public.arena_den_ids()) as d(id)
   where public.arena_den_rule(d.id)->>'kind' = 'level'
     and public.arena_den_open(pid, d.id)
     and not exists (select 1 from public.arena_dens_owned o
                      where o.player_id = pid and o.den = d.id)
$$;

-- Start a player's marks, once. The undated things they already have are written down as looked at; `since` covers everything dated.
create or replace function public.arena_new_marks_begin(pid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.arena_new_marks where player_id = pid) then
    return;
  end if;
  insert into public.arena_new_marks(player_id, seen)
  select pid, coalesce(jsonb_object_agg(i.id, now()), '{}'::jsonb)
    from public.arena_new_marks_received(pid) i where i.got_at is null
  on conflict (player_id) do nothing;
end; $$;

-- The items not looked at since they came in.
create or replace function public.arena_new_marks_unseen(pid uuid) returns setof text
language sql stable security definer set search_path = '' as $$
  select distinct i.id
    from public.arena_new_marks m
   cross join lateral public.arena_new_marks_received(pid) i
   where m.player_id = pid
     and case when m.seen ? i.id
           -- Looked at: new again only if it left and came back since.
           then i.got_at > (m.seen->>i.id)::timestamptz
           else i.got_at is null or i.got_at > m.since end
$$;

-- Your new items, as ids.
create or replace function public.arena_new_items() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid();
begin
  perform public.arena_require_player();
  perform public.arena_new_marks_begin(me);
  return (select coalesce(jsonb_agg(u.id order by u.id), '[]'::jsonb)
            from public.arena_new_marks_unseen(me) as u(id));
end; $$;

-- You looked at these. Only items that are new to you are written down, so
-- a repeat changes nothing and the row holds no id you don't own. Returns
-- what is still new.
create or replace function public.arena_new_items_seen(p_items text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid(); looked jsonb;
begin
  perform public.arena_require_player();
  if cardinality(p_items) > 200 then raise exception 'Too many items at once'; end if;
  perform public.arena_new_marks_begin(me);
  select jsonb_object_agg(u.id, now()) into looked
    from public.arena_new_marks_unseen(me) as u(id) where u.id = any(p_items);
  if looked is not null then
    update public.arena_new_marks set seen = seen || looked where player_id = me;
  end if;
  return public.arena_new_items();
end; $$;

revoke all on function public.arena_new_marks_received(uuid),
  public.arena_new_marks_begin(uuid), public.arena_new_marks_unseen(uuid),
  public.arena_new_items(), public.arena_new_items_seen(text[])
  from public, anon, authenticated;
grant execute on function public.arena_new_items(), public.arena_new_items_seen(text[])
  to authenticated;

commit;
notify pgrst, 'reload schema';
