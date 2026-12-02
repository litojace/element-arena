-- Monthly rank seasons pay (owner, 1 Dec 2026: "làm luôn những việc tiếp
-- theo"; docs/rank-road.md, "Season rewards"). Safe to run again.
--
-- Each month (UTC, as ratings already reset: arena_season_reset moves every
-- rating a quarter of the way back to 1000) was a fresh race with nothing at
-- its end: the road's coins come once per tier, ever. Now, as a month ends,
-- every ranked player gets that month's badge for the highest tier they
-- reached in it (their best rating after a match that month), and coins by
-- tier (SEASON_REWARD_COINS in packages/shared/src/accounts.ts):
--   Spark 50, Flare 100, Tempest 150, Prism 250, Nova 400, Legend 600.
-- Sprout gives none. November 2026 is awarded now.
begin;

create table if not exists public.arena_season_badges (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  season text not null check (season ~ '^[0-9]{4}-[0-9]{2}$'),
  tier integer not null check (tier between 1 and 7),
  peak integer not null,
  awarded_at timestamptz not null default now(),
  primary key (player_id, season)
);
alter table public.arena_season_badges enable row level security;
revoke all on public.arena_season_badges from anon, authenticated;

create or replace function public.arena_season_reward_coins(p_tier integer) returns integer
language sql immutable set search_path='' as $$
  select case p_tier when 2 then 50 when 3 then 100 when 4 then 150
    when 5 then 250 when 6 then 400 when 7 then 600 else 0 end;
$$;

-- A month's badges and coins, once per player (the badge row says so).
create or replace function public.arena_award_season(p_season text) returns integer
language plpgsql security definer set search_path='' as $$
declare r record; t integer; added integer; n integer = 0;
begin
  if p_season is null or p_season !~ '^[0-9]{4}-[0-9]{2}$' then return 0; end if;
  for r in
    select c.player_id, max(c.after) as peak
      from public.arena_rating_changes c
      join public.arena_ratings a on a.player_id = c.player_id
     where to_char(c.created_at at time zone 'utc', 'YYYY-MM') = p_season
       and a.matches >= public.arena_placement_matches()
     group by c.player_id
  loop
    t = public.arena_rank_tier(r.peak);
    continue when t < 2;
    insert into public.arena_season_badges(player_id, season, tier, peak)
    values (r.player_id, p_season, t, r.peak) on conflict do nothing;
    get diagnostics added = row_count;
    if added = 1 then
      n = n + 1;
      perform public.arena_grant(r.player_id, public.arena_season_reward_coins(t),
        'season', p_season, public.arena_today());
    end if;
  end loop;
  return n;
end; $$;

-- The month's reset (065), now paying the month that ended first.
create or replace function public.arena_season_reset() returns void
language plpgsql security definer set search_path='' as $$
declare this_month text := to_char(now() at time zone 'utc', 'YYYY-MM');
begin
 insert into public.arena_rating_seasons(season) values (this_month) on conflict do nothing;
 if not found then return; end if;
 perform public.arena_award_season(
   to_char(date_trunc('month', now() at time zone 'utc') - interval '1 month', 'YYYY-MM'));
 update public.arena_ratings set rating = round(1000 + (rating - 1000) * 0.75), updated_at = now()
  where player_id is not null;
end; $$;

revoke all on function public.arena_season_reward_coins(integer), public.arena_award_season(text)
  from public, anon, authenticated;

-- A player's rating (20261127090000), plus this month's best tier so far
-- and the badges of the last twelve seasons, newest first.
create or replace function public.arena_rating_of(p_player uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare r record; current_rank text; upcoming record; ranked boolean; best integer; seasons jsonb;
begin
 select coalesce(jsonb_agg(jsonb_build_object('season', b.season, 'tier', b.tier) order by b.season desc), '[]'::jsonb)
   into seasons
   from (select season, tier from public.arena_season_badges where player_id = p_player
          order by season desc limit 12) b;
 select * into r from public.arena_ratings where player_id=p_player;
 if not found then
  return jsonb_build_object('rating',1000,'matches',0,'peak',1000,'rank','Unranked',
   'placementLeft',public.arena_placement_matches(),'next',null,'shield',false,'seasons',seasons);
 end if;
 ranked := r.matches >= public.arena_placement_matches();
 current_rank := public.arena_rank_name(r.rating, r.matches, false);
 select l.name, l.min_rating into upcoming from public.arena_rank_ladder l
  where l.min_rating > r.rating order by l.sort limit 1;
 select max(c.after) into best from public.arena_rating_changes c
  where c.player_id = p_player
    and to_char(c.created_at at time zone 'utc', 'YYYY-MM') = to_char(now() at time zone 'utc', 'YYYY-MM');
 return jsonb_build_object('rating',r.rating,'matches',r.matches,'peak',r.peak,'rank',current_rank,
  'placementLeft',greatest(0, public.arena_placement_matches() - r.matches),
  'next', case when upcoming.name is null then null
   else jsonb_build_object('name',upcoming.name,'at',upcoming.min_rating) end,
  'shield', ranked and r.shield is not null and r.shield = public.arena_rank_tier(r.rating),
  'seasonBest', case when ranked and best is not null then public.arena_rank_tier(best) end,
  'seasons', seasons);
end; $$;

-- November 2026, the road's first month.
select public.arena_award_season('2026-11');

commit;
