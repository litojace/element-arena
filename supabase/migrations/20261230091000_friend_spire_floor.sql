-- A friend's card shows their highest Spire floor (apps/client/src/spire/badge.ts).
-- arena_friends as in 20261119100000_player_avatars.sql, with each friend's
-- `spireFloor` (0: none yet). Apps before 2.0 drop fields they don't know.
-- Safe to run again.
begin;

create or replace function public.arena_friends() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
 perform public.arena_require_player();
 select jsonb_build_object(
  'code', public.arena_friend_code(auth.uid()),
  'friends', coalesce((select jsonb_agg(jsonb_build_object(
    'id',p.id,'name',p.display_name,'title',t.name,'titleColor',t.color,
    'lastOnline',p.last_online_at,'fighter',p.portrait_character,'frame',l.frame,
    'avatar',p.avatar,
    'spireFloor',coalesce((select s.highest_floor from public.arena_spire_progress s
      where s.player_id=p.id and s.season=0),0),
    'look',jsonb_build_object('skin',l.skin,'aura',l.aura,'entrance',l.entrance,'frame',l.frame,'victory',l.victory),
    'championLooks',coalesce((select jsonb_object_agg(c.champion,jsonb_build_object('skin',c.skin,'stage',c.stage))
      from public.arena_champion_looks c where c.player_id=p.id and c.champion=p.portrait_character),'{}'::jsonb),
    'raidClears',coalesce((select jsonb_object_agg(b.boss,b.clears) from (
      select r.boss,count(*) as clears from public.arena_raid_players rp
      join public.arena_raid_runs r on r.id=rp.run_id
      where rp.player_id=p.id and r.result='victory' group by r.boss
    ) b),'{}'::jsonb)
  ) order by lower(p.display_name))
    from public.arena_friendships f
    join public.arena_profiles p on p.id = case when f.a=auth.uid() then f.b else f.a end
    left join public.arena_titles t on t.id=p.equipped_title and t.active
    left join public.arena_raid_loadouts l on l.player_id=p.id
    where (f.a=auth.uid() or f.b=auth.uid()) and not p.suspended),'[]'::jsonb),
  'incoming', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name) order by r.created_at)
    from public.arena_friend_requests r join public.arena_profiles p on p.id=r.from_id where r.to_id=auth.uid() and not p.suspended),'[]'::jsonb),
  'outgoing', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name) order by r.created_at)
    from public.arena_friend_requests r join public.arena_profiles p on p.id=r.to_id where r.from_id=auth.uid()),'[]'::jsonb)
 ) into result;
 return result;
end; $$;

commit;
notify pgrst, 'reload schema';
