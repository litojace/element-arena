-- The training match (docs/onboarding.md): a new player's first battle is a
-- guided one. How it ended (finished or skipped) and how far the player got
-- are kept with the account, on arena_preferences beside the Lobby tour's
-- (20261121090000), so another device doesn't ask again.
--
-- The game server, which runs the training, reports it with the service
-- role: a client can't say it finished one. Played to its end by an account
-- with no finished match, it pays 100 coins, once per account
-- (arena_grant pays once per player, reason and ref). A replay isn't reported.
-- Safe to run again.
begin;

alter table public.arena_preferences add column if not exists training text;
alter table public.arena_preferences add column if not exists training_reached smallint;
alter table public.arena_preferences add column if not exists training_at timestamptz;
do $$ begin
 if not exists (
  select 1 from pg_constraint
  where conname = 'arena_preferences_training_check'
   and conrelid = 'public.arena_preferences'::regclass
 ) then
  alter table public.arena_preferences add constraint arena_preferences_training_check
   check (training in ('done', 'skipped') and training_reached between 0 and 20);
 end if;
end $$;

-- Your training: how it ended (null: it hasn't), and whether your first
-- battle should be one: no finished match yet, and neither done nor skipped.
create or replace function public.arena_my_training() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare saved text;
begin
 perform public.arena_require_player();
 select training into saved from public.arena_preferences where user_id=auth.uid();
 return jsonb_build_object(
  'result', saved,
  'due', saved is null and not exists (
   select 1 from public.arena_match_players where player_id=auth.uid()));
end; $$;

-- The server saves how a training ended; answers the coins it paid now.
-- "Done" is never replaced by a later skip.
create or replace function public.arena_record_training(
 p_player uuid, p_result text, p_reached int
) returns integer
language plpgsql security definer set search_path='' as $$
begin
 if coalesce(p_result, '') not in ('done', 'skipped') then
  raise exception 'That is not how a training ends.'; end if;
 if p_reached is null or p_reached < 0 or p_reached > 20 then
  raise exception 'That is not a training step.'; end if;
 if not exists (select 1 from public.arena_profiles where id = p_player) then
  return 0; end if;
 insert into public.arena_preferences(user_id, training, training_reached, training_at, updated_at)
  values (p_player, p_result, p_reached, now(), now())
  on conflict (user_id) do update set
   training = excluded.training,
   training_reached = excluded.training_reached,
   training_at = excluded.training_at,
   updated_at = excluded.updated_at
  where public.arena_preferences.training is distinct from 'done';
 if p_result = 'done' and not exists (
  select 1 from public.arena_match_players where player_id = p_player)
  and public.arena_grant(p_player, 100, 'training', 'first', public.arena_today())
 then
  return 100;
 end if;
 return 0;
end; $$;

revoke all on function public.arena_my_training(),
 public.arena_record_training(uuid, text, int)
 from public, anon, authenticated;
grant execute on function public.arena_my_training() to authenticated;
grant execute on function public.arena_record_training(uuid, text, int) to service_role;
commit;
notify pgrst, 'reload schema';
