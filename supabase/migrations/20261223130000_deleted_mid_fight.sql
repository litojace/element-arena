-- An account deleted in the middle of a fight no longer costs the others.
-- Run after 20261222150000_forget_deleted_players.sql. Safe to run again.
--
-- The game server names everyone who sat in a raid or a match when it saves
-- the end of it. When one of those accounts had been deleted by then, the
-- database refused the whole raid clear or match result, for everyone. Now
-- that player is skipped and everyone else is saved:
--
--   - a raid: the others get their clear and its titles. The party size
--     stays, and the deleted player's seat stays without an account id;
--   - a match: it is confirmed once everyone still here has reported it. It
--     changes nobody's rating, since the deleted player's went with them.
--
-- Coins, missions and XP (arena_record_activity) and Spire floors
-- (arena_record_spire_floor) already skipped a missing account.
-- tests/integration/deleted-mid-fight.test.ts covers all of them.
begin;

-- `p_players` with everyone whose account is gone rewritten as
-- arena_forget_player_in does (no account id, "Deleted player").
create or replace function public.arena_forget_gone_in(p_players jsonb, p_key text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare account uuid;
begin
 for account in
   select distinct (x.v->>p_key)::uuid from jsonb_array_elements(p_players) as x(v)
    where x.v->>p_key is not null order by 1
 loop
   -- The lock makes a deletion going on right now wait for this save, or
   -- this save find the player gone (arena_forget_player's "for update").
   perform 1 from public.arena_profiles where id = account for key share;
   if not found then
     p_players := public.arena_forget_player_in(p_players, p_key, account);
   end if;
 end loop;
 return p_players;
end; $$;
revoke all on function public.arena_forget_gone_in(jsonb, text) from public, anon, authenticated;

-- As in 20261127200000, skipping raiders whose account is gone.
create or replace function public.arena_record_raid_before_mode_retirement(p_receipt jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  player jsonb; pid uuid; inserted integer;
  outcome text = coalesce(p_receipt->>'result', 'victory');
  run uuid = (p_receipt->>'id')::uuid;
  peril integer = (p_receipt->>'peril')::integer;
begin
  if not exists (select 1 from public.arena_raid_bosses b
                  where b.id = p_receipt->>'boss' and b.playable)
     or jsonb_array_length(p_receipt->'players') not between 1 and 4
     or outcome not in ('victory', 'defeat') then
    raise exception 'Invalid raid';
  end if;
  p_receipt = jsonb_set(p_receipt, '{players}',
    public.arena_forget_gone_in(p_receipt->'players', 'accountId'));
  -- Nobody in it has an account any more: there is no one to save it for.
  if not exists (select 1 from jsonb_array_elements(p_receipt->'players') x
                  where x->>'accountId' is not null) then return; end if;
  insert into public.arena_raid_runs(id, boss, peril, trait, gilded, party_size,
      seconds, downs, revives, receipt, created_at, result, phase_reached, down_causes,
      day, feat)
  values (run, p_receipt->>'boss', peril, p_receipt->>'trait',
      (p_receipt->>'gilded')::boolean,
      (p_receipt->>'partySize')::integer, (p_receipt->>'seconds')::numeric,
      (p_receipt->>'downs')::integer, (p_receipt->>'revives')::integer, p_receipt, now(),
      outcome, least(3, greatest(1, coalesce((p_receipt->>'phaseReached')::integer, 3))),
      case when jsonb_typeof(p_receipt->'downCauses') = 'object' then p_receipt->'downCauses' else '{}'::jsonb end,
      (p_receipt->>'day')::date,
      outcome = 'victory' and coalesce((p_receipt->>'feat')::boolean, false))
  on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return; end if;
  for player in select * from jsonb_array_elements(p_receipt->'players') loop
    pid = (player->>'accountId')::uuid;
    continue when pid is null;
    insert into public.arena_raid_players(run_id, player_id, character, damage, revives, pillars, downs)
    values (run, pid, player->>'character',
      least(1000000, greatest(0, coalesce((player->>'damage')::numeric, 0)))::integer,
      least(100, greatest(0, coalesce((player->>'revives')::integer, 0))),
      least(case when p_receipt->>'boss' in ('somnara', 'prismatail', 'emberwing', 'storm-twins') then 300 else 20 end, greatest(0, coalesce((player->>'pillars')::integer, 0))),
      least(100, greatest(0, coalesce((player->>'downs')::integer, 0))));
    -- Every title rule (first clear, Peril 3, speed, lifetime stats…) at once.
    insert into public.arena_player_titles(player_id, title_id)
    select pid, t.id
      from public.arena_raid_rewards w
      join public.arena_titles t on t.name = w.name
     where w.slot = 'title' and w.id in (select public.arena_raid_earned(pid))
    on conflict do nothing;
  end loop;
end; $$;
revoke all on function public.arena_record_raid_before_mode_retirement(jsonb) from public, anon, authenticated, service_role;

-- As in 20261206100000, skipping players whose account is gone.
create or replace function public.arena_report_match_for(p_player uuid, p_match_id text, p_summary jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare vs_bot boolean; humans uuid[]; agreeing integer; confirmed boolean; pl jsonb; winner jsonb; h uuid; change record; has_change boolean; rating jsonb;
begin
 if p_player is null or not exists(select 1 from public.arena_profiles where id=p_player and not suspended) then
  raise exception 'Login required' using errcode='42501'; end if;
 if p_match_id is null or char_length(p_match_id) not between 8 and 64 then raise exception 'Invalid match'; end if;
 if p_summary is null or jsonb_typeof(p_summary)<>'object' or char_length(p_summary::text) > 6000
  or jsonb_typeof(p_summary->'players')<>'array' or jsonb_array_length(p_summary->'players') not between 2 and 4
  or jsonb_typeof(p_summary->'rounds')<>'array' or jsonb_array_length(p_summary->'rounds') > 20
  or coalesce(p_summary->>'mode','') not in ('duel','teams','ffa') then
  raise exception 'Invalid match summary'; end if;
 -- Read before anyone is forgotten: a deleted player was no bot.
 vs_bot := exists(select 1 from jsonb_array_elements(p_summary->'players') as x(v) where x.v->>'account' is null);
 -- As arena_forget_player leaves a report that was already waiting, so the
 -- others' reports still agree.
 p_summary := jsonb_set(p_summary, '{players}',
  public.arena_forget_gone_in(p_summary->'players', 'account'));
 select array_agg(distinct (x.v->>'account')::uuid) into humans
  from jsonb_array_elements(p_summary->'players') as x(v) where x.v->>'account' is not null;
 if humans is null or not (p_player = any(humans)) then raise exception 'You did not play in this match' using errcode='42501'; end if;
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
     vs_bot, p_summary);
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

commit;
notify pgrst, 'reload schema';
