-- A suspended player may delete their account; the suspension stays with
-- the login. Run after 20261224220000_story_chapter_prizes.sql. Safe to run
-- again.
--
-- Deleting an account removes the login, so the same email or Sign in with
-- Apple could start a new account that nobody suspended. Now a suspended
-- account that is deleted by its player (arena_delete_my_account) leaves a
-- mark for each login it had, and a new account with that login starts
-- suspended. An administrator who lifts the suspension of that new account
-- (arena_admin_set_suspended) removes the marks.
--
-- What a mark holds: a salted one-way hash and the day it was made. No
-- address, no name, no account id, and players can't read it. It is there to
-- answer one question, "is this login suspended?", when a profile is made.
--
-- A deletion by an administrator (arena_admin_delete_player) leaves none, as
-- before: they decide. A guest has no login to remember.
-- Tested by tests/integration/suspended-deletion.test.ts.
begin;

create table if not exists public.arena_suspended_logins(
  hash bytea primary key,
  -- One salt for each deleted account: its marks are lifted together.
  salt text not null,
  since timestamptz not null default now()
);
alter table public.arena_suspended_logins enable row level security;
revoke all on table public.arena_suspended_logins from public, anon, authenticated;

create or replace function public.arena_login_hash(p_salt text, p_fact text) returns bytea
language sql immutable set search_path='' as $$
  select sha256(convert_to(p_salt || p_fact, 'UTF8'))
$$;

-- What an account logs in with: "email:ana@example.com", "apple:<Apple's id>".
create or replace function public.arena_login_facts(p_id uuid) returns setof text
language plpgsql stable security definer set search_path='' as $$
begin
 return query
   select 'email:' || lower(trim(u.email)) from (
     select to_jsonb(a)->>'email' as email from auth.users a where a.id = p_id) u
    where trim(coalesce(u.email, '')) <> '';
 -- Supabase's own table; a bare test database has none.
 if to_regclass('auth.identities') is not null then
   return query
     select i.provider || ':' || i.provider_id from auth.identities i
      where i.user_id = p_id and i.provider <> 'email';
 end if;
end; $$;

create or replace function public.arena_login_suspended(p_id uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(
    select 1 from public.arena_login_facts(p_id) as f(fact), public.arena_suspended_logins s
     where s.hash = public.arena_login_hash(s.salt, f.fact))
$$;

create or replace function public.arena_remember_suspended_login(p_id uuid) returns void
language plpgsql security definer set search_path='' as $$
declare v_salt text := gen_random_uuid()::text;
begin
 insert into public.arena_suspended_logins(hash, salt)
   select public.arena_login_hash(v_salt, f.fact), v_salt
     from public.arena_login_facts(p_id) as f(fact)
    where not exists(select 1 from public.arena_suspended_logins s
                      where s.hash = public.arena_login_hash(s.salt, f.fact));
end; $$;

-- A new profile, or a guest's once it is saved with a login: suspended when
-- that login is.
create or replace function public.arena_profile_suspended_login() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 -- arena_me inserts on every call and skips a profile that is there: only a
 -- new one is looked up.
 if tg_op = 'INSERT' and exists(select 1 from public.arena_profiles where id = new.id) then
   return new;
 end if;
 if public.arena_login_suspended(new.id) then new.suspended := true; end if;
 return new;
end; $$;
drop trigger if exists arena_profiles_new_suspended_login on public.arena_profiles;
create trigger arena_profiles_new_suspended_login before insert
 on public.arena_profiles for each row execute function public.arena_profile_suspended_login();
drop trigger if exists arena_profiles_saved_suspended_login on public.arena_profiles;
create trigger arena_profiles_saved_suspended_login before update of guest
 on public.arena_profiles for each row when (old.guest and not new.guest)
 execute function public.arena_profile_suspended_login();

create or replace function public.arena_profile_suspension_lifted() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 delete from public.arena_suspended_logins where salt in (
   select s.salt from public.arena_login_facts(new.id) as f(fact), public.arena_suspended_logins s
    where s.hash = public.arena_login_hash(s.salt, f.fact));
 return null;
end; $$;
drop trigger if exists arena_profiles_suspension_lifted on public.arena_profiles;
create trigger arena_profiles_suspension_lifted after update of suspended
 on public.arena_profiles for each row when (old.suspended and not new.suspended)
 execute function public.arena_profile_suspension_lifted();

-- As in 20261222150000, and a suspended login is remembered.
create or replace function public.arena_delete_my_account() returns void
language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid();
begin
 if me is null then raise exception 'Please log in first.'; end if;
 if exists(select 1 from public.arena_admins where user_id=me) then
   raise exception 'Administrators cannot delete their own account here.';
 end if;
 -- Takes the profile's lock: an administrator's change waits for this, or
 -- is seen here.
 perform public.arena_forget_player(me);
 if exists(select 1 from public.arena_profiles where id=me and suspended) then
   perform public.arena_remember_suspended_login(me);
 end if;
 delete from public.arena_profiles where id=me;
 delete from auth.users where id=me;
end; $$;

revoke all on function public.arena_login_hash(text, text), public.arena_login_facts(uuid),
  public.arena_login_suspended(uuid), public.arena_remember_suspended_login(uuid),
  public.arena_profile_suspended_login(), public.arena_profile_suspension_lifted()
  from public, anon, authenticated;
revoke all on function public.arena_delete_my_account() from public, anon, authenticated;
grant execute on function public.arena_delete_my_account() to authenticated;
commit;
notify pgrst, 'reload schema';
