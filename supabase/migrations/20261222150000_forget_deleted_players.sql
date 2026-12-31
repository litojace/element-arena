-- A deleted player is forgotten in every record other players keep.
-- Run after 20261222140000_story_stickers.sql. Safe to run again.
--
-- 109_delete_my_account.sql rewrote the player's entry in matches, waiting
-- match reports and raids. Records added since keep an account id outside a
-- foreign key too, and an administrator's deletion rewrote none of them.
-- Now both deletions call arena_forget_player, which rewrites:
--
--   - arena_matches, arena_match_reports, arena_raid_runs (as in 109);
--   - arena_spire_runs: the receipt's players, and the player's blessings,
--     which are kept by account id (in the receipt and in their column);
--   - arena_cup_seats: the opponents of each seat;
--   - arena_coin_ledger: the coins for beating a rival name the rival;
--   - arena_reports the player sent: their name, and their own lines in a
--     chat report. What was reported stays, with whom it is about.
--
-- The other players keep every record, with their own part as it was.
-- A climb is saved again at each floor it clears, so a trigger also keeps a
-- player who is gone out of a climb that goes on without them.
--
-- Accounts deleted before this ran are not touched here.
-- arena_admin_audit, the administrators' own log, is not changed either.
-- tests/integration/delete-my-account.test.ts looks for a deleted player in
-- every column of every table, and lists each JSON and uuid column.
begin;

-- A Spire climb's receipt without this player: no account id at their seat
-- (the fighter stays), and none of their blessings.
create or replace function public.arena_forget_climber_in(p_receipt jsonb, p_id uuid)
returns jsonb language sql immutable set search_path='' as $$
  select p_receipt
    || case when jsonb_typeof(p_receipt->'players') = 'array'
         then jsonb_build_object('players',
           public.arena_forget_player_in(p_receipt->'players', 'accountId', p_id))
         else '{}'::jsonb end
    || case when jsonb_typeof(p_receipt->'blessings') = 'object'
         then jsonb_build_object('blessings', (p_receipt->'blessings') - p_id::text)
         else '{}'::jsonb end
$$;

-- A chat report's context without its sender's name: their own lines read
-- "03:04:05 Deleted player: …" (reportLine in apps/server/src/chat-moderation.ts
-- writes "03:04:05 Name (first 8 of the id): …").
create or replace function public.arena_forget_sender_in(p_context jsonb, p_id uuid)
returns jsonb language sql immutable set search_path='' as $$
  select coalesce(jsonb_object_agg(x.k,
    case when jsonb_typeof(x.v) = 'string'
      then to_jsonb(regexp_replace(x.v #>> '{}',
        '^(\d\d:\d\d:\d\d )(?:(?! \([0-9a-f]{8}\): ).)+ \(' || left(p_id::text, 8) || '\): ',
        '\1Deleted player: '))
      else x.v end), '{}'::jsonb)
  from jsonb_each(p_context) as x(k, v)
$$;

-- Every record other players keep, without this player. Called just before
-- the profile and the login are deleted.
create or replace function public.arena_forget_player(p_id uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 -- A floor being saved right now finishes first, or finds the player gone
 -- (arena_spire_run_forgets takes the other side of this lock).
 perform 1 from public.arena_profiles where id=p_id for update;
 update public.arena_matches set summary = jsonb_set(summary, '{players}',
     public.arena_forget_player_in(summary->'players', 'account', p_id))
  where summary->'players' @> jsonb_build_array(jsonb_build_object('account', p_id::text));
 update public.arena_match_reports set summary = jsonb_set(summary, '{players}',
     public.arena_forget_player_in(summary->'players', 'account', p_id))
  where summary->'players' @> jsonb_build_array(jsonb_build_object('account', p_id::text));
 update public.arena_raid_runs set receipt = jsonb_set(receipt, '{players}',
     public.arena_forget_player_in(receipt->'players', 'accountId', p_id))
  where receipt->'players' @> jsonb_build_array(jsonb_build_object('accountId', p_id::text));
 update public.arena_spire_runs set
     receipt = public.arena_forget_climber_in(receipt, p_id),
     blessings = blessings - p_id::text
  where receipt->'players' @> jsonb_build_array(jsonb_build_object('accountId', p_id::text))
     or receipt->'blessings' ? p_id::text
     or blessings ? p_id::text;
 update public.arena_cup_seats set opponents = array_remove(opponents, p_id)
  where p_id = any(opponents);
 -- arena_rivals_beaten has one row for each of these payments. The new ref
 -- is unique, as (player_id, reason, ref) must be, and names no one.
 update public.arena_coin_ledger l set ref = 'rival:deleted-' || gen_random_uuid()
   from public.arena_rivals_beaten b
  where b.rival = p_id and l.player_id = b.player_id
    and l.reason = 'rival' and l.ref = 'rival:' || p_id::text;
 -- An empty name shows as "Deleted player" in the admin panel.
 update public.arena_reports set reporter_name = '',
     context = public.arena_forget_sender_in(context, p_id)
  where reporter_id = p_id;
end; $$;

-- A climb saved after a climber's account was deleted: the game server
-- still knows their seat, so the new receipt would bring them back.
create or replace function public.arena_spire_run_forgets() returns trigger
language plpgsql security definer set search_path='' as $$
declare climber text;
begin
 for climber in
   select x.v->>'accountId' from jsonb_array_elements(
     case when jsonb_typeof(new.receipt->'players') = 'array'
       then new.receipt->'players' else '[]'::jsonb end) as x(v)
    where x.v->>'accountId' is not null
   union
   select k from jsonb_object_keys(
     case when jsonb_typeof(new.blessings) = 'object'
       then new.blessings else '{}'::jsonb end) as k
   order by 1
 loop
   perform 1 from public.arena_profiles where id = climber::uuid for key share;
   if not found then
     new.receipt := public.arena_forget_climber_in(new.receipt, climber::uuid);
     new.blessings := new.blessings - climber;
   end if;
 end loop;
 return new;
end; $$;
-- Before insert is enough: "on conflict do update" writes what this returns.
drop trigger if exists arena_spire_runs_forget on public.arena_spire_runs;
create trigger arena_spire_runs_forget before insert on public.arena_spire_runs
 for each row execute function public.arena_spire_run_forgets();

-- As in 109, with the shared records in arena_forget_player.
create or replace function public.arena_delete_my_account() returns void
language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid();
begin
 if me is null then raise exception 'Please log in first.'; end if;
 if exists(select 1 from public.arena_admins where user_id=me) then
   raise exception 'Administrators cannot delete their own account here.';
 end if;
 perform public.arena_forget_player(me);
 delete from public.arena_profiles where id=me;
 delete from auth.users where id=me;
end; $$;

-- As in 002, and the shared records forget the player too.
create or replace function public.arena_admin_delete_player(p_player_id uuid) returns void
language plpgsql security definer set search_path='' as $$
declare v_name text;
begin
 perform public.arena_require_admin();
 if p_player_id=auth.uid() or exists(select 1 from public.arena_admins where user_id=p_player_id) then
   raise exception 'Administrators cannot be deleted here';
 end if;
 select display_name into v_name from public.arena_profiles where id=p_player_id;
 if v_name is null then raise exception 'Player not found'; end if;
 insert into public.arena_admin_audit(actor_id,action,target_id,details) values(auth.uid(),'delete_player',p_player_id,jsonb_build_object('displayName',v_name));
 perform public.arena_forget_player(p_player_id);
 delete from public.arena_profiles where id=p_player_id;
 delete from auth.users where id=p_player_id;
end; $$;

revoke all on function public.arena_forget_climber_in(jsonb, uuid),
  public.arena_forget_sender_in(jsonb, uuid), public.arena_forget_player(uuid),
  public.arena_spire_run_forgets() from public, anon, authenticated;
revoke all on function public.arena_delete_my_account(),
  public.arena_admin_delete_player(uuid) from public, anon, authenticated;
grant execute on function public.arena_delete_my_account(),
  public.arena_admin_delete_player(uuid) to authenticated;
commit;
notify pgrst, 'reload schema';
