-- Battle performance reports, kept (owner, 30 Nov 2026: "lưu báo cáo vào
-- database"). Each match, a player's game sends one report of how it ran
-- (battle-perf.ts in the client; packages/shared/src/connection.ts
-- battlePerfSchema): frame rate, slow frames, graphics level, device memory
-- and cores, the network, the input queue. The game server already logs it as
-- an `arena-perf` line, but Render keeps logs for about a week; here it stays
-- for 180 days, to compare phones and builds over time.
--
-- Technical numbers only, the same as the log line: no account, no name.
-- The report's `match` tag joins the reports of one match's players.
--   - arena_perf_reports: one row per report;
--   - arena_perf_save: the game server's call (service role only). It also
--     drops reports older than 180 days, now and then.
-- Nobody else can read or write the table. Read it with the SQL editor or
-- the service role (docs/network-performance.md, "Real phones").
--
-- Run after 20261128060000_title_tier.sql. Safe to run again.
begin;

create table if not exists public.arena_perf_reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  report jsonb not null
    check (jsonb_typeof(report) = 'object' and pg_column_size(report) <= 16384)
);
create index if not exists arena_perf_reports_created
  on public.arena_perf_reports (created_at desc);
alter table public.arena_perf_reports enable row level security;
revoke all on public.arena_perf_reports from public, anon, authenticated;

-- Keep one report. About one call in a hundred also drops reports older than
-- 180 days (by the index: cheap), so the table never needs a scheduled job.
create or replace function public.arena_perf_save(p_report jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.arena_perf_reports(report) values (p_report);
  if random() < 0.01 then
    delete from public.arena_perf_reports
     where created_at < now() - interval '180 days';
  end if;
end; $$;

revoke all on function public.arena_perf_save(jsonb)
  from public, anon, authenticated;
grant execute on function public.arena_perf_save(jsonb) to service_role;
commit;
notify pgrst, 'reload schema';
