-- Which version of the Terms a player agreed to, and when
-- (packages/shared/src/terms.ts, apps/server/src/legal/terms-routes.ts).
-- Run after 20261226140000_refund_bought_coins.sql. Safe to run again.
--
-- One line per player and version, the first yes kept; guests too, and a
-- guest who saves the account keeps theirs. The lines go with the account.
-- Nothing here stops anyone from playing: only the game's own screen asks,
-- from version 2.0 on.
-- Tested by tests/integration/terms-agreement.test.ts.
begin;

create table if not exists public.arena_terms_agreements (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  -- The day that version took effect: '2027-01-15'.
  version text not null check (version ~ '^\d{4}-\d\d-\d\d$'),
  agreed_at timestamptz not null default now(),
  primary key (player_id, version)
);
alter table public.arena_terms_agreements enable row level security;
revoke all on public.arena_terms_agreements from public, anon, authenticated;

-- The newest version you agreed to, or null.
create or replace function public.arena_my_terms() returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.arena_require_player();
  return (select max(version) from public.arena_terms_agreements where player_id = auth.uid());
end; $$;

-- Keep your yes to a version. Said twice, the first time stands.
create or replace function public.arena_agree_terms(p_version text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.arena_require_player();
  if coalesce(p_version, '') !~ '^\d{4}-\d\d-\d\d$' then
    raise exception 'That is not a terms version.';
  end if;
  insert into public.arena_terms_agreements(player_id, version)
  values (auth.uid(), p_version) on conflict do nothing;
end; $$;

revoke all on function public.arena_my_terms(), public.arena_agree_terms(text)
  from public, anon, authenticated;
grant execute on function public.arena_my_terms(), public.arena_agree_terms(text)
  to authenticated;

commit;
notify pgrst, 'reload schema';
