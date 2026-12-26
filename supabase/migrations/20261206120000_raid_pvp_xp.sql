-- Raid and PvP XP (docs/rewards-audit.md 6.2; owner, 4 Dec 2026). Safe to
-- run again.
--
-- Raid clears paid 100/150/200 XP by Peril, and every raid is Peril 3 now,
-- so every clear paid 200: about 80 XP a minute with no daily end, three
-- times a match against people (~27). Now:
--   - a clear pays by the boss's stars, as its Void Shards do
--     (arena_mythic_raid_stars): 1★ 120, 2★ 160, 3★ 200;
--   - the first 10 clears a Pacific day pay that in full, the rest half;
--   - a match against people pays more: win 130 (was 100), loss 80 (60), a
--     free-for-all loss that took a round 100 (75). Bots stay 25.
-- A raid without a clear (20 a phase reached) is unchanged and doesn't
-- count toward the 10. Coins, shards and every cap stay as they are.
-- RAID_XP and PVP_XP in packages/shared/src/shop.ts hold the same numbers.
begin;

-- Clears counted toward the day's full-XP clears, once per receipt.
create table if not exists public.arena_raid_xp_clears (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  ref text not null,
  day date not null,
  primary key (player_id, ref)
);
create index if not exists arena_raid_xp_clears_day on public.arena_raid_xp_clears(player_id, day);
alter table public.arena_raid_xp_clears enable row level security;
revoke all on public.arena_raid_xp_clears from anon, authenticated;

create or replace function public.arena_raid_xp_rule(p_key text) returns integer
language sql immutable set search_path = '' as $$
  select case p_key
    when 'clear1' then 120
    when 'clear2' then 160
    when 'clear3' then 200
    when 'fullPerDay' then 10
    when 'tryPerPhase' then 20
  end;
$$;

-- A clear's XP for this player: the boss's stars, half once the day's
-- full clears are spent. Records the clear (once per receipt).
create or replace function public.arena_raid_clear_xp(pid uuid, p_boss text, p_ref text, p_day date)
returns integer language plpgsql security definer set search_path = '' as $$
declare full_xp integer; n integer;
begin
  full_xp = public.arena_raid_xp_rule('clear' || public.arena_mythic_raid_stars(p_boss));
  insert into public.arena_raid_xp_clears(player_id, ref, day) values (pid, p_ref, p_day)
  on conflict do nothing;
  select count(*) into n from public.arena_raid_xp_clears where player_id = pid and day = p_day;
  return case when n <= public.arena_raid_xp_rule('fullPerDay') then full_xp else full_xp / 2 end;
end; $$;

create or replace function public.arena_pvp_xp(p_won boolean, p_mode text, p_rounds text)
returns integer language sql immutable set search_path = '' as $$
  select case
    when coalesce(p_won, false) then 130
    when p_mode = 'ffa' and public.arena_pvp_rounds(p_rounds) >= 1 then 100
    else 80 end
$$;
revoke all on function public.arena_raid_xp_rule(text), public.arena_raid_clear_xp(uuid, text, text, date),
  public.arena_pvp_xp(boolean, text, text)
  from public, anon, authenticated, service_role;

-- The activity receipt's XP, as 20261201120000, with the raid clear's XP
-- from arena_raid_clear_xp.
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
   amount=case when clear then public.arena_raid_clear_xp(pid,pl->'raid'->>'boss',rid,d)
     else public.arena_raid_xp_rule('tryPerPhase')*least(3,greatest(1,coalesce((pl->'raid'->>'phaseReached')::int,1))) end;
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

commit;
