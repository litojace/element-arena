-- Website visit counts (owner, 1 Dec 2026: "track how many people visit the
-- game's website"). Each page of elementarenausa.com sends one call when it
-- opens (apps/site/visit.js); the website's stats page (/stats/) reads the
-- totals back for admins only.
--
-- Counts only: a row is a Pacific day, a page and where the visit came from
-- (a site's host such as google.com, a campaign tag such as instagram, or
-- "direct"), with its page views and its visitors that day. No account, no
-- IP address, no cookie, no visitor id: a browser remembers on its own
-- device the day it last counted, and says "new today" once a day.
--   - site_visit_days: the counts;
--   - site_visit_record(path, source, new_today): the page's call (anyone,
--     signed in or not). Unknown-looking paths and sources are folded into
--     "/(other)" and "other", and a day keeps at most 300 rows, so nobody
--     can fill the table with junk;
--   - site_visit_stats(days): the stats page's call (admins only).
--
-- Run after 20261130090000_perf_reports.sql. Safe to run again.
begin;

create table if not exists public.site_visit_days (
  day date not null,
  path text not null check (char_length(path) between 1 and 64),
  source text not null check (char_length(source) between 1 and 64),
  views integer not null default 0 check (views >= 0),
  visitors integer not null default 0 check (visitors >= 0),
  primary key (day, path, source)
);
alter table public.site_visit_days enable row level security;
revoke all on public.site_visit_days from public, anon, authenticated;

create or replace function public.site_visit_record(
  p_path text, p_source text, p_new_today boolean
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_day date = (now() at time zone 'America/Los_Angeles')::date;
  v_path text = lower(trim(coalesce(p_path, '')));
  v_source text = regexp_replace(lower(trim(coalesce(p_source, ''))), '^www\.', '');
  v_new integer = case when coalesce(p_new_today, false) then 1 else 0 end;
begin
  if v_path !~ '^/[a-z0-9/_-]{0,60}$' then v_path = '/(other)'; end if;
  if v_source = '' then v_source = 'direct';
  elsif v_source !~ '^[a-z0-9][a-z0-9._-]{0,59}$' then v_source = 'other';
  end if;
  -- A full day takes no new rows: the visit still counts, as other.
  if not exists (select 1 from public.site_visit_days
                  where day = v_day and path = v_path and source = v_source)
     and (select count(*) from public.site_visit_days where day = v_day) >= 300
  then
    v_path = '/(other)';
    v_source = 'other';
  end if;
  insert into public.site_visit_days as d (day, path, source, views, visitors)
  values (v_day, v_path, v_source, 1, v_new)
  on conflict (day, path, source) do update
    set views = d.views + 1, visitors = d.visitors + excluded.visitors;
end; $$;

-- The last p_days Pacific days (1 to 365), today included: each day's views
-- and visitors (0 on a quiet day), and the top pages and sources over them.
create or replace function public.site_visit_stats(p_days integer default 30)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_today date = (now() at time zone 'America/Los_Angeles')::date;
  v_days integer = least(greatest(coalesce(p_days, 30), 1), 365);
  v_from date = v_today - (v_days - 1);
begin
  perform public.arena_require_admin();
  return jsonb_build_object(
    'today', v_today,
    'from', v_from,
    'firstDay', (select min(day) from public.site_visit_days),
    'days', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'day', g.day, 'views', coalesce(s.views, 0),
        'visitors', coalesce(s.visitors, 0)) order by g.day), '[]'::jsonb)
      from (select generate_series(v_from, v_today, interval '1 day')::date as day) g
      left join (
        select day, sum(views)::int as views, sum(visitors)::int as visitors
          from public.site_visit_days where day >= v_from group by day
      ) s on s.day = g.day),
    'pages', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', path, 'views', views, 'visitors', visitors)
        order by views desc, path), '[]'::jsonb)
      from (select path, sum(views)::int as views, sum(visitors)::int as visitors
              from public.site_visit_days where day >= v_from
             group by path order by sum(views) desc, path limit 20) p),
    'sources', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', source, 'views', views, 'visitors', visitors)
        order by views desc, source), '[]'::jsonb)
      from (select source, sum(views)::int as views, sum(visitors)::int as visitors
              from public.site_visit_days where day >= v_from
             group by source order by sum(views) desc, source limit 20) s)
  );
end; $$;

revoke all on function public.site_visit_record(text, text, boolean)
  from public, anon, authenticated;
revoke all on function public.site_visit_stats(integer)
  from public, anon, authenticated;
grant execute on function public.site_visit_record(text, text, boolean)
  to anon, authenticated;
grant execute on function public.site_visit_stats(integer) to authenticated;
commit;
notify pgrst, 'reload schema';
