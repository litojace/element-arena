-- Golden Hour's notification (owner, 1 Dec 2026: "Có", to sending one to
-- every device that wants game news as Golden Hour starts; docs/mythic-shards.md,
-- "Giờ Vàng"). Safe to run again.
--
-- The game server sends it (apps/server/src/push.ts, GoldenHourPush). Each
-- Golden Hour is claimed here first, by its Pacific day, so two servers or
-- a restart send it once.
begin;

create table if not exists public.arena_golden_pushes (
  day date primary key,
  sent_at timestamptz not null default now()
);
alter table public.arena_golden_pushes enable row level security;
revoke all on public.arena_golden_pushes from anon, authenticated;

-- True for the one caller that claims this day's Golden Hour.
create or replace function public.arena_claim_golden_push(p_day date) returns boolean
language plpgsql security definer set search_path = public as $$
declare inserted integer;
begin
  if p_day is null then return false; end if;
  insert into public.arena_golden_pushes(day) values (p_day) on conflict do nothing;
  get diagnostics inserted = row_count;
  return inserted = 1;
end; $$;
revoke all on function public.arena_claim_golden_push(date) from public, anon, authenticated;
grant execute on function public.arena_claim_golden_push(date) to service_role;

commit;
