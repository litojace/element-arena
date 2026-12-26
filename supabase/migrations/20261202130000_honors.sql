-- Honors after a match (owner, 1 Dec 2026: "làm luôn những việc tiếp
-- theo"; docs/mythic-shards.md, "Vinh danh sau trận"). Safe to run again.
--
-- After a match against people, saying GG in the room's quick chat honors
-- everyone else who played it (the game server records it: server.ts,
-- chat-send). Once per giver, receiver and match; at most 30 given a
-- Pacific day. Honors received pay at 10 (50 coins), 25 (100 coins) and 50
-- (150 coins and the title "Good Sport"), once each (HONOR_REWARDS in
-- packages/shared/src/accounts.ts).
begin;

create table if not exists public.arena_honors (
  match_id text not null,
  from_player uuid not null references public.arena_profiles(id) on delete cascade,
  to_player uuid not null references public.arena_profiles(id) on delete cascade,
  day date not null,
  given_at timestamptz not null default now(),
  primary key (match_id, from_player, to_player),
  check (from_player <> to_player)
);
create index if not exists arena_honors_given on public.arena_honors(from_player, day);
create table if not exists public.arena_honor_counts (
  player_id uuid primary key references public.arena_profiles(id) on delete cascade,
  received integer not null default 0
);
alter table public.arena_honors enable row level security;
alter table public.arena_honor_counts enable row level security;
revoke all on public.arena_honors, public.arena_honor_counts from anon, authenticated;

insert into public.arena_titles(name, description, color, active, tier)
values ('Good Sport', 'Honored 50 times after matches against players.', '#7fe0a8', true, 'rare')
on conflict (name) do nothing;

-- One honor; returns the receiver's honors after it (0: not given).
create or replace function public.arena_give_honor(p_match text, p_from uuid, p_to uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare d date = public.arena_today(); added integer; n integer;
begin
  if p_match is null or length(p_match) > 80 or p_from is null or p_to is null
     or p_from = p_to then return 0; end if;
  if not exists (select 1 from public.arena_profiles where id = p_from and not suspended)
     or not exists (select 1 from public.arena_profiles where id = p_to) then return 0; end if;
  if (select count(*) from public.arena_honors where from_player = p_from and day = d) >= 30 then
    return 0;
  end if;
  insert into public.arena_honors(match_id, from_player, to_player, day)
  values (p_match, p_from, p_to, d) on conflict do nothing;
  get diagnostics added = row_count;
  if added = 0 then return 0; end if;
  insert into public.arena_honor_counts(player_id, received) values (p_to, 1)
  on conflict (player_id) do update set received = public.arena_honor_counts.received + 1
  returning received into n;
  if n >= 10 then perform public.arena_grant(p_to, 50, 'honor', 'honor:10', d); end if;
  if n >= 25 then perform public.arena_grant(p_to, 100, 'honor', 'honor:25', d); end if;
  if n >= 50 then
    perform public.arena_grant(p_to, 150, 'honor', 'honor:50', d);
    insert into public.arena_player_titles(player_id, title_id)
    select p_to, t.id from public.arena_titles t where t.name = 'Good Sport' and t.active
    on conflict do nothing;
  end if;
  return n;
end; $$;
revoke all on function public.arena_give_honor(text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.arena_give_honor(text, uuid, uuid) to service_role;

commit;
