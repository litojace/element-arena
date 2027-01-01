-- A Google account's real name never becomes a player's name.
--
-- A new player's name comes from what the sign-in knows: the name they typed,
-- else the full name. Google always hands over the account's full name, which
-- everyone in the game would then see. So a player who signs up with Google
-- starts as "Trainer", as anyone without a name does, and picks their own.
-- The rest is 004_matches_achievements.sql's function, unchanged. Names
-- already in use stay. Safe to run again.
create or replace function public.arena_me() returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb; candidate text; is_guest boolean;
begin
 if auth.uid() is null then raise exception 'Login required' using errcode='42501'; end if;
 is_guest := coalesce((nullif(current_setting('request.jwt.claims', true), '')::jsonb->>'is_anonymous')::boolean, false);
 select left(coalesce(nullif(trim(u.raw_user_meta_data->>'display_name'),''),
   case when to_jsonb(u)->'raw_app_meta_data'->>'provider' is distinct from 'google' then nullif(trim(u.raw_user_meta_data->>'full_name'),'') end,
   case when is_guest then 'Guest ' || upper(substr(replace(u.id::text,'-',''),1,4)) else 'Trainer' end),20)
   into candidate from auth.users u where u.id=auth.uid();
 if candidate is null then raise exception 'Account not found' using errcode='42501'; end if;
 insert into public.arena_profiles(id,display_name,guest) values(auth.uid(),candidate,is_guest) on conflict(id) do nothing;
 update public.arena_profiles set guest=is_guest where id=auth.uid() and guest<>is_guest;
 select jsonb_build_object('id',p.id,'displayName',p.display_name,'suspended',p.suspended,'isAdmin',public.arena_is_admin(),'guest',p.guest,
 'title',t.name,'titleColor',t.color,'ownedTitles',coalesce((select jsonb_agg(jsonb_build_object('id',o.id,'name',o.name,'description',o.description,'color',o.color,'active',o.active) order by o.name) from public.arena_titles o join public.arena_player_titles g on g.title_id=o.id where g.player_id=p.id and o.active),'[]'::jsonb)) into result
 from public.arena_profiles p left join public.arena_player_titles g on g.player_id=p.id and g.title_id=p.equipped_title left join public.arena_titles t on t.id=g.title_id and t.active where p.id=auth.uid();
 return result;
end; $$;
