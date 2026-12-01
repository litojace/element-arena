-- PvP rewards, every mode (docs/pvp-rewards.md, 1 Dec 2026).
--
-- Matches against people paid the least coins a minute of anything in the
-- game (about 3.5, against 4-6 in the Plaza and 7-8 for missions), and less
-- XP a minute than a quick Normal bot match (a PvP duel takes about 2
-- minutes, a Normal bot duel often under 45 seconds, for 62.5 XP against
-- 25). A third of PvP days hit the cap of 10 paid matches, and a
-- free-for-all paid its three losers the same however close they came.
-- So, against people only (vsPeople: at least two humans and no bots):
--
--               win   loss   free-for-all loss that took a round
--   coins        20     10     14              (were 15 / 6 / 6)
--   XP          100     60     75              (were 75 / 50 / 50)
--
--   paid PvP matches a day: 15 (were 10), shared as before with Quick
--   Match's stand-in bot, which still pays 5 for a win.
--
-- Bot matches are unchanged (25 XP, no coins from the menu). The amounts
-- live in three small functions, so the next change is a one-liner; they
-- match COINS / PVP_XP in packages/shared/src/shop.ts
-- (tests/integration/pvp-rewards.test.ts checks both).
--
-- The game server sends "rounds" (the player's round wins) with each match
-- player from this change on; a receipt without it pays a plain loss.
--
-- Replaced in place, nothing renamed, so safe to run again:
--   arena_record_activity_before_journey          (025: coins, missions)
--   arena_record_activity_before_mode_retirement  (025 as arena_record_activity,
--                                                  renamed by 028: match XP)
--   arena_record_activity                         (20261126120000: the cap
--                                                  shared with the stand-in bot)
-- Each is the earlier text with only the reward lines changed.
begin;

-- Round wins as the server sent them; anything else counts as none.
create or replace function public.arena_pvp_rounds(p_rounds text) returns integer
language sql immutable set search_path = '' as $$
  select case when p_rounds ~ '^[0-9]{1,2}$' then p_rounds::integer else 0 end
$$;

create or replace function public.arena_pvp_coins(p_won boolean, p_mode text, p_rounds text)
returns integer language sql immutable set search_path = '' as $$
  select case
    when coalesce(p_won, false) then 20
    when p_mode = 'ffa' and public.arena_pvp_rounds(p_rounds) >= 1 then 14
    else 10 end
$$;

create or replace function public.arena_pvp_xp(p_won boolean, p_mode text, p_rounds text)
returns integer language sql immutable set search_path = '' as $$
  select case
    when coalesce(p_won, false) then 100
    when p_mode = 'ffa' and public.arena_pvp_rounds(p_rounds) >= 1 then 75
    else 60 end
$$;

create or replace function public.arena_pvp_paid_per_day() returns integer
language sql immutable set search_path = '' as $$ select 15 $$;

revoke all on function public.arena_pvp_rounds(text), public.arena_pvp_coins(boolean, text, text),
  public.arena_pvp_xp(boolean, text, text), public.arena_pvp_paid_per_day()
  from public, anon, authenticated, service_role;

create or replace function public.arena_record_activity_before_journey(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  pl jsonb; pid uuid; inserted integer;
  kind text = p->>'kind';
  rid text = p->>'id';
  d date = (p->>'day')::date;
  ch text; won boolean; people boolean; active numeric; raid jsonb;
  cleared boolean; peril integer; v_skin text;
  party integer = jsonb_array_length(p->'players');
begin
  if kind not in ('match', 'raid', 'expedition') or rid is null or d is null
     or jsonb_typeof(p->'players') <> 'array' or jsonb_array_length(p->'players') not between 1 and 4
     or d not between public.arena_today() - 1 and public.arena_today() + 1 then
    raise exception 'Invalid activity';
  end if;
  insert into public.arena_activity(id, kind, day) values (rid, kind, d) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return; end if;
  for pl in select * from jsonb_array_elements(p->'players') loop
    pid = (pl->>'accountId')::uuid;
    if not exists (select 1 from public.arena_profiles where id = pid) then continue; end if;
    ch = pl->>'character';
    won = coalesce((pl->>'won')::boolean, false);
    people = coalesce((pl->>'vsPeople')::boolean, false);
    active = coalesce((pl->>'activeSeconds')::numeric, 0);
    raid = pl->'raid';
    cleared = kind = 'raid' and coalesce((raid->>'cleared')::boolean, false);
    peril = least(3, greatest(1, coalesce((raid->>'peril')::integer, 1)));
    perform public.arena_ensure_missions(pid, d);
    perform public.arena_mission_bump(pid, d, 'skill-uses', least(500, greatest(0, coalesce((pl->>'skillUses')::integer, 0))), ch);
    perform public.arena_mission_bump(pid, d, 'ults', least(50, greatest(0, coalesce((pl->>'ults')::integer, 0))), ch);
    -- Keep sub-minute time per mission, including short matches and Boss Rush.
    -- Preserve the existing 30-minute contribution limit per result.
    perform public.arena_mission_bump(pid, d, 'play-milliseconds',
      round(least(1800, greatest(0, active)) * 1000)::integer, ch);
    -- No minimum duration for completed bot matches; PvP keeps its existing gate.
    if kind = 'match' and (active >= 20
      or (active >= 0 and not people and pl->>'botLevel' in ('easy', 'normal', 'hard'))) then
      -- The PvP pay and cap (20261201120000): arena_pvp_coins, arena_pvp_paid_per_day.
      if people and (select count(*) from public.arena_coin_ledger
                      where player_id = pid and day = d and reason = 'pvp') < public.arena_pvp_paid_per_day() then
        perform public.arena_grant(pid, public.arena_pvp_coins(won, pl->>'mode', pl->>'rounds'), 'pvp', rid, d);
      end if;
      perform public.arena_mission_bump(pid, d, 'play', 1, ch);
      if won then
        if people then perform public.arena_mission_bump(pid, d, 'pvp-wins', 1, ch); end if;
        if pl->>'botLevel' = 'hard' then perform public.arena_mission_bump(pid, d, 'hard-bot-win', 1, ch); end if;
        perform public.arena_mission_bump(pid, d, 'wins-with', 1, ch);
        perform public.arena_mission_bump(pid, d, 'wins', 1, ch);
        if pl->>'botLevel' is not null then perform public.arena_mission_bump(pid, d, 'bot-wins', 1, ch); end if;
        if pl->>'mode' = 'ffa' and people then perform public.arena_mission_bump(pid, d, 'ffa-wins', 1, ch); end if;
        if pl->>'mode' = 'teams' and not coalesce((pl->>'knockedOut')::boolean, true) then
          perform public.arena_mission_bump(pid, d, 'teams-unharmed', 1, ch);
        end if;
      end if;
    end if;
    if kind = 'raid' then
      perform public.arena_mission_bump(pid, d, 'raid-play', 1, ch);
      perform public.arena_mission_bump(pid, d, 'revives', least(100, greatest(0, coalesce((raid->>'revives')::integer, 0))), ch);
      if cleared then
        if (select count(*) from public.arena_coin_ledger
             where player_id = pid and day = d and reason = 'raid') < 5 then
          perform public.arena_grant(pid, (array[30, 45, 60])[peril], 'raid', rid, d);
        end if;
        perform public.arena_mission_bump(pid, d, 'raid-clear', 1, ch);
        -- Alone or with friends (counting raiders with accounts).
        if party = 1 then
          perform public.arena_mission_bump(pid, d, 'raid-solo', 1, ch);
          if peril >= 2 then perform public.arena_mission_bump(pid, d, 'raid-solo-p2', 1, ch); end if;
        else
          perform public.arena_mission_bump(pid, d, 'raid-party', 1, ch);
        end if;
        if coalesce((raid->>'daily')::boolean, false) then
          perform public.arena_grant(pid, 50, 'daily-first', d::text, d);
          perform public.arena_mission_bump(pid, d, 'daily-clear', 1, ch);
        end if;
        if peril >= 3 then perform public.arena_mission_bump(pid, d, 'raid-peril3', 1, ch); end if;
        if coalesce((raid->>'flawless')::boolean, false) then perform public.arena_mission_bump(pid, d, 'raid-flawless', 1, ch); end if;
        if coalesce((raid->>'feat')::boolean, false) then perform public.arena_mission_bump(pid, d, 'feat', 1, ch); end if;
      end if;
    end if;
    -- Mythic Trials and Awakening count wins against people and raid clears.
    if (won and people and kind = 'match' and active >= 20) or cleared then
      insert into public.arena_champion_wins(player_id, champion, wins) values (pid, ch, 1)
      on conflict (player_id, champion) do update set wins = public.arena_champion_wins.wins + 1;
      v_skin = pl->>'skin';
      if v_skin is not null and exists (
          select 1 from public.arena_owned_items o join public.arena_shop_items i on i.id = o.item_id
           where o.player_id = pid and o.item_id = v_skin and i.kind = 'champion' and i.champion = ch) then
        insert into public.arena_skin_progress(player_id, skin_id, wins, peril3)
        values (pid, v_skin, 1, cleared and peril >= 3)
        on conflict (player_id, skin_id) do update
          set wins = public.arena_skin_progress.wins + 1,
              peril3 = public.arena_skin_progress.peril3 or excluded.peril3;
      end if;
    end if;
  end loop;
end; $$;

revoke all on function public.arena_record_activity_before_journey(jsonb) from public, anon, authenticated, service_role;

create or replace function public.arena_record_activity_before_mode_retirement(p jsonb) returns void
language plpgsql security definer set search_path=public as $$
declare pl jsonb; pid uuid; d date=(p->>'day')::date; w date; rid text=p->>'id'; k text=p->>'kind';
 eligible jsonb; inserted integer; amount integer; active numeric; clear boolean; peril integer; legs integer; q public.arena_weekly_goals; goal text; val integer; target integer;
begin
 if k is null or k not in ('match','raid','expedition') or rid is null or length(rid)>160 or d is null
 or jsonb_typeof(p->'players') is distinct from 'array' or jsonb_array_length(p->'players') not between 1 and 4
 or d not between public.arena_today()-1 and public.arena_today()+1 then raise exception 'Invalid activity'; end if;
 insert into public.arena_journey_receipts values(rid) on conflict do nothing;
 get diagnostics inserted=row_count; if inserted=0 then return; end if;
 -- Boss Rush contributes skills, ultimates and play time, never ordinary raid clears.
  -- Idle or departed seats cannot earn mission XP indirectly through a teammate.
  -- Keep placeholder seats so filtering an idle teammate cannot turn co-op into a solo clear.
  select jsonb_agg(case when not coalesce((x.value->>'abandoned')::boolean,false)
     and coalesce((x.value->>'participated')::boolean,true) then x.value else '{"accountId":null}'::jsonb end)
   into eligible from jsonb_array_elements(p->'players') as x(value);
  perform public.arena_record_activity_before_journey(p || jsonb_build_object('players',eligible));
 w=d-(extract(isodow from d)::int-1);
 for pl in select * from jsonb_array_elements(p->'players') loop
  pid=(pl->>'accountId')::uuid;
  if not exists(select 1 from public.arena_profiles where id=pid and not suspended) then continue; end if;
  active=coalesce((pl->>'activeSeconds')::numeric,0);
  if active<20 or coalesce((pl->>'abandoned')::boolean,false) or not coalesce((pl->>'participated')::boolean,true) then continue; end if;
  amount=0; legs=0;
  clear=coalesce((pl->'raid'->>'cleared')::boolean,false);
  peril=least(3,greatest(1,coalesce((pl->'raid'->>'peril')::int,1)));
  if k='match' then
   -- Against people: arena_pvp_xp (20261201120000); against a bot, 25.
   amount=case when coalesce((pl->>'vsPeople')::boolean,false)
                 then public.arena_pvp_xp(coalesce((pl->>'won')::boolean,false),pl->>'mode',pl->>'rounds')
               when pl->>'botLevel' is not null then 25 else 0 end;
  elsif k='raid' then
   amount=case when clear then (array[100,150,200])[peril] else 20*least(3,greatest(1,coalesce((pl->'raid'->>'phaseReached')::int,1))) end;
  elsif k='expedition' then
   legs=least(3,greatest(0,coalesce((pl->'expedition'->>'completed')::int,0)));
   amount=legs*80+case when legs=3 then 100 else 20 end;
   if legs>0 and (select count(*) from public.arena_coin_ledger where player_id=pid and day=d and reason='expedition')<3 then
    perform public.arena_grant(pid,legs*30+case when legs=3 then 50 else 0 end,'expedition',rid,d);
   end if;
  end if;
  perform public.arena_add_xp(pid,amount,k,rid,d);
  if amount<=0 then continue; end if;
  insert into public.arena_weekly_goals(player_id,week) values(pid,w) on conflict do nothing;
  update public.arena_weekly_goals set play=least(5,play+1),skills=least(50,skills+least(500,greatest(0,coalesce((pl->>'skillUses')::int,0)))),
   raids=least(2,raids+case when k='raid' and clear then 1 when k='expedition' then legs else 0 end),
   arcade=least(3,arcade+case when k='match' and pl->>'arcade' is not null then 1 else 0 end)
   where player_id=pid and week=w returning * into q;
  foreach goal in array array['play','skills','raids','arcade'] loop
   val=case goal when 'play' then q.play when 'skills' then q.skills when 'raids' then q.raids else q.arcade end;
   target=case goal when 'play' then 5 when 'skills' then 50 when 'raids' then 2 else 3 end;
   if val>=target and not goal=any(q.completed) then
    update public.arena_weekly_goals set completed=array_append(completed,goal) where player_id=pid and week=w;
    perform public.arena_add_season_xp(pid,250,'weekly:'||w||':'||goal,d);
   end if;
  end loop;
 end loop;
end; $$;

revoke all on function public.arena_record_activity_before_mode_retirement(jsonb) from public, anon, authenticated, service_role;

create or replace function public.arena_record_activity(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  pl jsonb; pid uuid;
  rid text = p->>'id';
  d date = (p->>'day')::date;
  have bigint;
  need bigint = public.arena_level_threshold(2);
begin
  perform public.arena_record_activity_before_quick_bot(p);
  if p->>'kind' is distinct from 'match' or rid is null or d is null then return; end if;
  for pl in select * from jsonb_array_elements(p->'players') loop
    if pl->>'botLevel' is null
       or coalesce((pl->>'vsPeople')::boolean, false)
       or not coalesce((pl->>'won')::boolean, false)
       or coalesce((pl->>'abandoned')::boolean, false)
       or not coalesce((pl->>'participated')::boolean, true) then
      continue;
    end if;
    pid = (pl->>'accountId')::uuid;
    if not exists (select 1 from public.arena_profiles where id = pid) then continue; end if;
    -- Quick Match's fallback bot: 5 coins under the PvP cap (20261119170000).
    if pl->>'quick' = 'bot'
       and (select count(*) from public.arena_coin_ledger
            where player_id = pid and day = d and reason = 'pvp') < public.arena_pvp_paid_per_day() then
      perform public.arena_grant(pid, 5, 'pvp', rid, d);
    end if;
    -- The First Win XP: a new player's short match tops them up to level 2.
    if pl->>'intro' is not null then
      have = coalesce((select xp from public.arena_player_xp where player_id = pid), 0);
      if have < need then
        perform public.arena_add_xp(pid, (need - have)::integer, 'first-win', rid, d);
      end if;
    end if;
  end loop;
end; $$;
revoke all on function public.arena_record_activity(jsonb) from public, anon, authenticated;
grant execute on function public.arena_record_activity(jsonb) to service_role;

commit;
