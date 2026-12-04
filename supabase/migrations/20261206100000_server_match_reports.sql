-- Match reports come from the game server only, step 1 (docs/rewards-audit.md
-- 6.1; owner, 4 Dec 2026). Safe to run again.
--
-- arena_report_match(match, summary) is called with the player's own token,
-- so anyone signed in could call it directly with a summary they wrote. A
-- match with one person (against bots) is confirmed by that one report, so
-- such summaries counted (mastery, match history, achievements).
--
-- Step 1 (this migration): arena_report_match_for(player, match, summary),
-- the same rules for a player the caller names, callable by the service
-- role only; the game server calls it with the summary it built itself.
-- The old function becomes a wrapper for the signed-in player, still
-- granted, so a game server not yet updated keeps working however the
-- deploy and this migration are ordered.
-- Step 2 (a later migration, once the new server is live): revoke the old
-- function from signed-in players.
begin;

-- Head-to-head records for a named player (arena_records, migration 004,
-- read auth.uid(), which the service role has none of).
create or replace function public.arena_records_for(p_player uuid, p_opponents uuid[]) returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if p_player is null then raise exception 'Login required' using errcode='42501'; end if;
 if p_opponents is null or cardinality(p_opponents) > 8 then raise exception 'Invalid players'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',o.id,'name',pr.display_name,
   'wins',(select count(*) from public.arena_match_players a join public.arena_match_players b on b.match_id=a.match_id
      where a.player_id=p_player and b.player_id=o.id and a.team<>b.team and a.won),
   'losses',(select count(*) from public.arena_match_players a join public.arena_match_players b on b.match_id=a.match_id
      where a.player_id=p_player and b.player_id=o.id and a.team<>b.team and b.won),
   'together',(select count(*) from public.arena_match_players a join public.arena_match_players b on b.match_id=a.match_id
      where a.player_id=p_player and b.player_id=o.id and a.team=b.team))),'[]'::jsonb) into result
 from unnest(p_opponents) as o(id) join public.arena_profiles pr on pr.id=o.id where o.id<>p_player;
 return result;
end; $$;
revoke all on function public.arena_records_for(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.arena_records_for(uuid, uuid[]) to service_role;
-- The signed-in player's records, as before.
create or replace function public.arena_records(p_opponents uuid[]) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Login required' using errcode='42501'; end if;
 return public.arena_records_for(auth.uid(), p_opponents);
end; $$;

create or replace function public.arena_report_match_for(p_player uuid, p_match_id text, p_summary jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare humans uuid[]; agreeing integer; confirmed boolean; pl jsonb; winner jsonb; h uuid; change record; has_change boolean; rating jsonb;
begin
 if p_player is null or not exists(select 1 from public.arena_profiles where id=p_player and not suspended) then
  raise exception 'Login required' using errcode='42501'; end if;
 if p_match_id is null or char_length(p_match_id) not between 8 and 64 then raise exception 'Invalid match'; end if;
 if p_summary is null or jsonb_typeof(p_summary)<>'object' or char_length(p_summary::text) > 6000
  or jsonb_typeof(p_summary->'players')<>'array' or jsonb_array_length(p_summary->'players') not between 2 and 4
  or jsonb_typeof(p_summary->'rounds')<>'array' or jsonb_array_length(p_summary->'rounds') > 20
  or coalesce(p_summary->>'mode','') not in ('duel','teams','ffa') then
  raise exception 'Invalid match summary'; end if;
 select array_agg(distinct (x.v->>'account')::uuid) into humans
  from jsonb_array_elements(p_summary->'players') as x(v) where x.v->>'account' is not null;
 if humans is null or not (p_player = any(humans)) then raise exception 'You did not play in this match' using errcode='42501'; end if;
 if exists(select 1 from unnest(humans) u(id) where not exists(select 1 from public.arena_profiles where id=u.id)) then
  raise exception 'Unknown player in match'; end if;
 insert into public.arena_match_reports(match_id, player_id, summary) values(p_match_id, p_player, p_summary)
  on conflict do nothing;
 confirmed := exists(select 1 from public.arena_matches where id=p_match_id);
 if not confirmed then
  select count(*) into agreeing from public.arena_match_reports
   where match_id=p_match_id and summary=p_summary and player_id = any(humans);
  if agreeing = cardinality(humans) then
   winner := p_summary->'winnerTeam';
   insert into public.arena_matches(id, mode, arena, vs_bot, summary)
    values(p_match_id, p_summary->>'mode', left(coalesce(p_summary->>'arena','classic'),32),
     exists(select 1 from jsonb_array_elements(p_summary->'players') as x(v) where x.v->>'account' is null), p_summary);
   for pl in select x.v from jsonb_array_elements(p_summary->'players') as x(v) loop
    if pl->>'account' is not null then
     insert into public.arena_match_players(match_id, player_id, character, team, won, dealt, kos, combos)
      values(p_match_id, (pl->>'account')::uuid, left(coalesce(pl->>'character',''),24), coalesce((pl->>'team')::int,0),
       jsonb_typeof(winner)='number' and (winner)::text = coalesce(pl->>'team','-1'),
       least(greatest(coalesce((pl->>'dealt')::numeric,0),0),100000)::int,
       least(greatest(coalesce((pl->>'kos')::numeric,0),0),100)::int,
       least(greatest(coalesce((pl->>'combos')::numeric,0),0),1000)::int)
      on conflict do nothing;
    end if;
   end loop;
   delete from public.arena_match_reports where match_id=p_match_id;
   confirmed := true;
   perform public.arena_apply_ratings(p_match_id, p_summary);
   foreach h in array humans loop
    perform public.arena_check_achievements(h);
   end loop;
  end if;
 end if;
 delete from public.arena_match_reports where created_at < now() - interval '1 day';
 select * into change from public.arena_rating_changes where match_id=p_match_id and player_id=p_player;
 has_change := found;
 rating := public.arena_rating_of(p_player);
 if has_change then
  rating := rating || jsonb_build_object('before', change.before,
   'previousRank', public.arena_rank_name(change.before, (rating->>'matches')::int - 1, false),
   'shielded', change.shielded);
 end if;
 return jsonb_build_object('confirmed', confirmed,
  'records', public.arena_records_for(p_player, array(select u.id from unnest(humans) as u(id) where u.id<>p_player)),
  'achievements', coalesce((select jsonb_agg(a.name order by a.sort) from public.arena_player_achievements e
     join public.arena_achievements a on a.id=e.achievement_id
     where e.player_id=p_player and e.earned_at > now() - interval '5 minutes'),'[]'::jsonb),
  'rating', rating);
end; $$;
revoke all on function public.arena_report_match_for(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.arena_report_match_for(uuid, text, jsonb) to service_role;

-- The old entry point, for game servers not yet updated: the signed-in
-- player's own report. Step 2 revokes it.
create or replace function public.arena_report_match(p_match_id text, p_summary jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Login required' using errcode='42501'; end if;
 return public.arena_report_match_for(auth.uid(), p_match_id, p_summary);
end; $$;

commit;
