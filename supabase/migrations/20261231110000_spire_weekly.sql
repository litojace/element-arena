-- The Spire's weekly challenge (packages/shared/src/spire-weekly.ts): five
-- floors under a new rule every Monday 00:00 Pacific. The game server says
-- which floors were cleared; everything a clear pays is decided here, once an
-- account and week. Run after 20261230090000_spire_items.sql. Safe to run
-- again.
--
--   - arena_spire_weekly_claims: a player's cleared floors of a week, by
--     their place in the five; the fifth is a finished week. Whichever
--     difficulty clears a place first is paid for it, the other pays nothing;
--   - arena_spire_weekly_marks: weeks finished on Hard. A mark, no prize;
--   - arena_spire_weekly_rewards: coins and Void Shards by place, equal to
--     SPIRE_WEEKLY_REWARDS (150 coins and 15 shards a week in all);
--   - arena_spire_weekly_prizes: what weeks finished in all give, never in a
--     row, equal to SPIRE_WEEKLY_PRIZES. A prize joins with the migration
--     that ships its art, which then calls arena_spire_weekly_give_all();
--   - arena_record_spire_weekly(p): one cleared floor, from the game server;
--   - arena_spire_progress(): also answers `weekly`. Apps 1.0 to 1.2 ask for
--     the same function and don't read the new field; nothing they call
--     changes.
begin;

create table if not exists public.arena_spire_weekly_claims (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  week date not null check (extract(isodow from week) = 1),
  place integer not null check (place between 1 and 5),
  difficulty text not null check (difficulty in ('normal', 'hard')),
  run_id uuid not null,
  character text not null default '',
  party_size integer not null check (party_size between 1 and 4),
  -- Seconds of play from the challenge's start to this floor's clear.
  seconds numeric not null check (seconds > 0),
  coins integer not null default 0,
  shards integer not null default 0,
  claimed_at timestamptz not null default now(),
  primary key (player_id, week, place)
);
create index if not exists arena_spire_weekly_claims_week
  on public.arena_spire_weekly_claims(week, place);
create table if not exists public.arena_spire_weekly_marks (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  week date not null check (extract(isodow from week) = 1),
  run_id uuid not null,
  party_size integer not null check (party_size between 1 and 4),
  seconds numeric not null check (seconds > 0),
  marked_at timestamptz not null default now(),
  primary key (player_id, week)
);
create table if not exists public.arena_spire_weekly_rewards (
  place integer primary key check (place between 1 and 5),
  coins integer not null check (coins >= 0),
  shards integer not null check (shards >= 0)
);
create table if not exists public.arena_spire_weekly_prizes (
  -- A title's name, or an item's id.
  item text primary key,
  kind text not null check (kind in ('title', 'avatar', 'pet-look')),
  weeks integer not null check (weeks >= 1)
);
alter table public.arena_spire_weekly_claims enable row level security;
alter table public.arena_spire_weekly_marks enable row level security;
alter table public.arena_spire_weekly_rewards enable row level security;
alter table public.arena_spire_weekly_prizes enable row level security;
revoke all on public.arena_spire_weekly_claims, public.arena_spire_weekly_marks,
  public.arena_spire_weekly_rewards, public.arena_spire_weekly_prizes
  from public, anon, authenticated;

insert into public.arena_spire_weekly_rewards(place, coins, shards) values
  (2, 30, 0), (4, 40, 0), (5, 80, 15)
on conflict (place) do update set coins = excluded.coins, shards = excluded.shards;

insert into public.arena_titles(name, description, color, active, tier) values
  ('Rule Bender', 'Finish the Spire''s weekly challenge in 4 different weeks.', '#a98bf0', true, 'epic')
on conflict (name) do nothing;
insert into public.arena_spire_weekly_prizes(item, kind, weeks) values
  ('Rule Bender', 'title', 4)
on conflict (item) do update set kind = excluded.kind, weeks = excluded.weeks;

-- The Monday of the Pacific week a moment falls in (pacificWeek). Counted in
-- Pacific calendar days, so the weeks the clocks change are right too.
create or replace function public.arena_spire_week(p_at timestamptz default now()) returns date
language sql stable set search_path = '' as $$
  select date_trunc('week', p_at at time zone 'America/Los_Angeles')::date
$$;
-- May a clear still count for this week? Its own week, and two hours past
-- its end: a challenge started before Monday 00:00 is played out.
create or replace function public.arena_spire_week_counts(p_week date, p_at timestamptz default now())
returns boolean language sql stable set search_path = '' as $$
  select p_week is not null and p_week in (
    public.arena_spire_week(p_at), public.arena_spire_week(p_at - interval '2 hours'))
$$;
revoke all on function public.arena_spire_week(timestamptz) from public, anon, authenticated;
revoke all on function public.arena_spire_week_counts(date, timestamptz) from public, anon, authenticated;

-- Shards for a finished week: the champion played, else the fullest bar that
-- can take them, else any champion's. Answers {shards, champion}; 0 when the
-- player owns every Mythic.
create or replace function public.arena_spire_weekly_shards(
  pid uuid, p_character text, p_amount integer, p_ref text, d date
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare ch text; got integer;
begin
  for ch in
    select i.champion from public.arena_shop_items i
      left join public.arena_mythic_shards m on m.player_id = pid and m.champion = i.champion
     where i.kind = 'champion' and i.rarity = 'mythical' and i.active
     group by i.champion
     order by (i.champion = p_character) desc, max(coalesce(m.shards, 0)) desc, i.champion
  loop
    got = public.arena_grant_shards(pid, ch, p_amount, 'spire-weekly', p_ref, d);
    if got > 0 then return jsonb_build_object('shards', got, 'champion', ch); end if;
  end loop;
  return jsonb_build_object('shards', 0);
end; $$;
revoke all on function public.arena_spire_weekly_shards(uuid, text, integer, text, date)
  from public, anon, authenticated, service_role;

create or replace function public.arena_spire_weekly_weeks(pid uuid) returns integer
language sql stable security definer set search_path = public as $$
  select count(*)::integer from public.arena_spire_weekly_claims
   where player_id = pid and place = 5
$$;
revoke all on function public.arena_spire_weekly_weeks(uuid)
  from public, anon, authenticated, service_role;

-- Every prize this player has finished enough weeks for and lacks; answers
-- the ones it gave. (An avatar needs no row: arena_set_avatar asks for the
-- weeks once one exists.)
create or replace function public.arena_spire_weekly_give(pid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  prize record; inserted integer;
  weeks_done integer = public.arena_spire_weekly_weeks(pid);
  titles jsonb = '[]'::jsonb; items jsonb = '[]'::jsonb;
begin
  for prize in select * from public.arena_spire_weekly_prizes p
                where p.weeks <= weeks_done order by p.weeks, p.item loop
    if prize.kind = 'title' then
      insert into public.arena_player_titles(player_id, title_id)
      select pid, t.id from public.arena_titles t where t.name = prize.item and t.active
      on conflict do nothing;
      get diagnostics inserted = row_count;
      if inserted > 0 then titles = titles || to_jsonb(prize.item); end if;
    elsif prize.kind = 'pet-look' then
      insert into public.arena_pet_skins_owned(player_id, skin_id)
      values (pid, prize.item) on conflict do nothing;
      get diagnostics inserted = row_count;
      if inserted > 0 then items = items || to_jsonb(prize.item); end if;
    end if;
  end loop;
  return jsonb_build_object('titles', titles, 'items', items);
end; $$;
revoke all on function public.arena_spire_weekly_give(uuid)
  from public, anon, authenticated, service_role;

-- After a prize is added: to everyone who already has the weeks. Only a
-- migration calls it. Safe to call again.
create or replace function public.arena_spire_weekly_give_all() returns void
language sql security definer set search_path = public as $$
  select public.arena_spire_weekly_give(c.player_id)
    from (select distinct player_id from public.arena_spire_weekly_claims where place = 5) c
$$;
revoke all on function public.arena_spire_weekly_give_all()
  from public, anon, authenticated, service_role;

-- One cleared floor of a challenge (the game server's receipt). Reaching a
-- place means every one before it was cleared, so an earlier save that was
-- lost is paid here too.
create or replace function public.arena_record_spire_weekly(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  run uuid = (p->>'runId')::uuid;
  wk date = (p->>'week')::date;
  reached integer = (p->>'place')::integer;
  how text = p->>'difficulty';
  party integer = least(4, greatest(1, coalesce((p->>'partySize')::integer, 1)));
  secs numeric = greatest(0.001, coalesce((p->>'seconds')::numeric, 0.001));
  d date = public.arena_today();
  pl jsonb; pid uuid; ch text; r record; inserted integer; ref text;
  paid integer; bar jsonb; given jsonb; marked integer;
  claims jsonb = '[]'::jsonb;
begin
  if run is null or reached is null or reached not between 1 and 5
     or how is null or how not in ('normal', 'hard') then
    raise exception 'Invalid Spire challenge floor';
  end if;
  if not public.arena_spire_week_counts(wk) then
    raise exception 'Spire challenge: week % is over or not here yet', wk;
  end if;
  if jsonb_typeof(p->'players') is distinct from 'array'
     or jsonb_array_length(p->'players') not between 1 and 4 then
    raise exception 'Invalid Spire party';
  end if;
  for pl in select value from jsonb_array_elements(p->'players') loop
    pid = (pl->>'accountId')::uuid;
    ch = left(coalesce(pl->>'character', ''), 32);
    continue when pid is null or not exists (
      select 1 from public.arena_profiles where id = pid and not suspended);
    paid = 0; bar = '{"shards":0}'::jsonb; given = '{}'::jsonb; marked = 0;
    for r in select n as place, coalesce(w.coins, 0) as coins, coalesce(w.shards, 0) as shards
               from generate_series(1, reached) n
               left join public.arena_spire_weekly_rewards w on w.place = n order by n loop
      insert into public.arena_spire_weekly_claims(
        player_id, week, place, difficulty, run_id, character, party_size, seconds)
      values (pid, wk, r.place, how, run, ch, party, secs) on conflict do nothing;
      get diagnostics inserted = row_count;
      continue when inserted = 0;
      ref = 'w' || wk::text || ':p' || r.place;
      if r.coins > 0 and public.arena_grant(pid, r.coins, 'spire-weekly', ref, d) then
        paid = paid + r.coins;
        update public.arena_spire_weekly_claims c set coins = r.coins
         where c.player_id = pid and c.week = wk and c.place = r.place;
      end if;
      if r.shards > 0 then
        bar = public.arena_spire_weekly_shards(pid, ch, r.shards, ref, d);
        update public.arena_spire_weekly_claims c set shards = (bar->>'shards')::integer
         where c.player_id = pid and c.week = wk and c.place = r.place;
      end if;
      if r.place = 5 then given = public.arena_spire_weekly_give(pid); end if;
    end loop;
    if reached = 5 and how = 'hard' then
      insert into public.arena_spire_weekly_marks(player_id, week, run_id, party_size, seconds)
      values (pid, wk, run, party, secs) on conflict do nothing;
      get diagnostics marked = row_count;
    end if;
    claims = claims || jsonb_strip_nulls(jsonb_build_object(
      'accountId', pid, 'coins', paid,
      'shards', (bar->>'shards')::integer, 'champion', bar->>'champion',
      'titles', coalesce(given->'titles', '[]'::jsonb),
      'items', coalesce(given->'items', '[]'::jsonb),
      'weeks', public.arena_spire_weekly_weeks(pid), 'mark', marked > 0));
  end loop;
  return jsonb_build_object('claims', claims);
end; $$;
revoke all on function public.arena_record_spire_weekly(jsonb) from public, anon, authenticated;
grant execute on function public.arena_record_spire_weekly(jsonb) to service_role;

-- The signed-in player's climb, as in 20261116150000_spire.sql, and their
-- weekly challenge.
create or replace function public.arena_spire_progress() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  me uuid = auth.uid(); sp public.arena_spire_progress;
  wk date = public.arena_spire_week();
begin
  if me is null then raise exception 'Login required'; end if;
  select * into sp from public.arena_spire_progress where player_id = me and season = 0;
  return jsonb_build_object(
    'season', 0,
    'highestFloor', coalesce(sp.highest_floor, 0),
    'checkpoint', coalesce(sp.checkpoint, 1),
    'attempts', coalesce(sp.attempts, 0),
    'claimed', coalesce((select jsonb_agg(c.floor order by c.floor)
                         from public.arena_spire_claims c
                         where c.player_id = me and c.season = 0), '[]'::jsonb),
    'clears', public.arena_spire_clears(me),
    'weekly', jsonb_build_object(
      'week', wk,
      'places', coalesce((select jsonb_agg(c.place order by c.place)
                          from public.arena_spire_weekly_claims c
                          where c.player_id = me and c.week = wk), '[]'::jsonb),
      'hard', exists (select 1 from public.arena_spire_weekly_marks m
                      where m.player_id = me and m.week = wk),
      'weeks', public.arena_spire_weekly_weeks(me),
      'hardWeeks', (select count(*) from public.arena_spire_weekly_marks m
                    where m.player_id = me)));
end; $$;
revoke all on function public.arena_spire_progress() from public, anon;
grant execute on function public.arena_spire_progress() to authenticated;

commit;
notify pgrst, 'reload schema';
