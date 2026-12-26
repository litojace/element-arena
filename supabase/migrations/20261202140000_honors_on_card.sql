-- Honors on the player card (owner, 1 Dec 2026: "làm luôn những việc tiếp
-- theo"). The honors a player received after matches (arena_honor_counts,
-- migration 20261202130000) travel with their rating, which your own card
-- and a friend's card both read (arena_my_rating, arena_match_history).
-- Only the count: who gave them stays private. Safe to run again: the
-- function is redefined as it was in 20261202110000, plus 'honors'.
begin;

create or replace function public.arena_rating_of(p_player uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare r record; current_rank text; upcoming record; ranked boolean; best integer; seasons jsonb;
 honors integer;
begin
 select coalesce((select h.received from public.arena_honor_counts h where h.player_id = p_player), 0)
   into honors;
 select coalesce(jsonb_agg(jsonb_build_object('season', b.season, 'tier', b.tier) order by b.season desc), '[]'::jsonb)
   into seasons
   from (select season, tier from public.arena_season_badges where player_id = p_player
          order by season desc limit 12) b;
 select * into r from public.arena_ratings where player_id=p_player;
 if not found then
  return jsonb_build_object('rating',1000,'matches',0,'peak',1000,'rank','Unranked',
   'placementLeft',public.arena_placement_matches(),'next',null,'shield',false,'seasons',seasons,
   'honors',honors);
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
  'seasons', seasons,
  'honors', honors);
end; $$;

commit;
notify pgrst, 'reload schema';
