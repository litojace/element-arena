-- System mail: notices and gifts from the team in the chat's System tab
-- (docs/system-mail.md; packages/shared/src/mail.ts holds the same limits).
-- Safe to run again.
--
-- 1. arena_mail: one row per mail. To one account (player_id), or to
--    everyone (player_id null): one row, no copy per player. "Everyone"
--    means the accounts that exist when it is sent (a maintenance gift),
--    or, with include_new, also accounts made later, until it expires.
--    `ref` makes a mail the game server sends once per reason (a refund)
--    impossible to send twice. The title and body are English, shown to
--    every player whose language has no translation; `translations` holds
--    the team's own for es, vi, zh-Hans, ja and ko ({"vi": {"title",
--    "body"}}), each optional.
-- 2. arena_mail_state: per account and mail, when it was read and claimed
--    and what the claim gave. Kept on the server, so it follows the account
--    across devices.
-- 3. Players: arena_my_mail, arena_mail_read, arena_mail_claim. Every
--    check is here, by auth.uid(): who a mail is for, expiry, one claim per
--    account (the state row is locked; the ledgers' unique refs are a
--    second guard). The gift's coins go through arena_grant, its shards
--    through arena_grant_shards ('mail', '<id>'), items and titles are
--    added once. An item or title the player already has is left as it
--    is, nothing in its place, and the claim says so.
-- 4. Admins: arena_admin_send_mail, arena_admin_mail, arena_admin_end_mail,
--    each written to arena_admin_audit (who sent what to how many), and
--    arena_admin_mail_catalog for the form's pickers.
-- 5. The game server (service role only): arena_server_send_mail, one
--    account, idempotent on its ref.
--
-- A gift is the team's choice per mail; the caps below are a typo guard
-- (an extra zero), not a budget: send two mails to give more.
begin;

create table if not exists public.arena_mail (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 3 and 60),
  body text not null check (char_length(body) between 1 and 1000),
  translations jsonb not null default '{}'::jsonb
    check (jsonb_typeof(translations) = 'object'),
  gift jsonb check (gift is null or jsonb_typeof(gift) = 'object'),
  player_id uuid references public.arena_profiles(id) on delete cascade,
  include_new boolean not null default false,
  ref text unique,
  created_by uuid references public.arena_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  ended_at timestamptz,
  check (player_id is null or not include_new)
);
create index if not exists arena_mail_expires on public.arena_mail(expires_at desc);
create index if not exists arena_mail_player on public.arena_mail(player_id)
  where player_id is not null;
create table if not exists public.arena_mail_state (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  mail_id bigint not null references public.arena_mail(id) on delete cascade,
  read_at timestamptz,
  claimed_at timestamptz,
  given jsonb,
  primary key (player_id, mail_id)
);
create index if not exists arena_mail_state_mail on public.arena_mail_state(mail_id);
alter table public.arena_mail enable row level security;
alter table public.arena_mail_state enable row level security;
revoke all on public.arena_mail, public.arena_mail_state from public, anon, authenticated;

-- The limits (MAIL_LIMITS in packages/shared/src/mail.ts).
create or replace function public.arena_mail_rule(p_key text) returns integer
language sql immutable set search_path = '' as $$
  select case p_key
    when 'coinsMax' then 50000
    when 'shardsMax' then 500
    when 'itemsMax' then 10
    when 'titlesMax' then 3
    when 'hoursMax' then 1440
    when 'historyDays' then 30
    when 'listMax' then 50
  end;
$$;

-- Whether a mail is for this account: true or false, never null (a null
-- would let `if not arena_mail_for(...)` through).
create or replace function public.arena_mail_for(pid uuid, m public.arena_mail)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(pid is not null and m.id is not null and (
    case when m.player_id is not null then m.player_id = pid
    else m.include_new or exists (
      select 1 from public.arena_profiles p
       where p.id = pid and p.created_at <= m.created_at) end), false);
$$;

-- A gift as written, checked against the catalog; null when it gives
-- nothing. Raises a clear error for anything else.
create or replace function public.arena_mail_check_gift(p_gift jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare out jsonb = '{}'::jsonb; k text; coins numeric; shards jsonb; amount numeric;
  ch text; items jsonb; titles jsonb; x text;
begin
  if p_gift is null or p_gift = 'null'::jsonb then return null; end if;
  if jsonb_typeof(p_gift) <> 'object' then raise exception 'A gift is an object'; end if;
  for k in select jsonb_object_keys(p_gift) loop
    if k not in ('coins', 'shards', 'items', 'titles') then
      raise exception 'Unknown gift part: %', k;
    end if;
  end loop;
  if p_gift ? 'coins' and p_gift->'coins' <> 'null'::jsonb then
    if jsonb_typeof(p_gift->'coins') <> 'number' then raise exception 'Coins must be a whole number'; end if;
    coins = (p_gift->>'coins')::numeric;
    if coins <> trunc(coins) or coins < 1
       or coins > public.arena_mail_rule('coinsMax') then
      raise exception 'Coins: 1 to % a mail', public.arena_mail_rule('coinsMax');
    end if;
    out = out || jsonb_build_object('coins', coins::integer);
  end if;
  if p_gift ? 'shards' and p_gift->'shards' <> 'null'::jsonb then
    shards = p_gift->'shards';
    if jsonb_typeof(shards) <> 'object' or jsonb_typeof(shards->'amount') <> 'number' then
      raise exception 'Void Shards need a champion and an amount';
    end if;
    ch = shards->>'champion';
    amount = (shards->>'amount')::numeric;
    if amount <> trunc(amount) or amount < 1
       or amount > public.arena_mail_rule('shardsMax') then
      raise exception 'Void Shards: 1 to % a mail', public.arena_mail_rule('shardsMax');
    end if;
    if ch is null or not exists (select 1 from public.arena_shop_items i
        where i.kind = 'champion' and i.champion = ch) then
      raise exception 'Unknown champion: %', coalesce(ch, '(none)');
    end if;
    out = out || jsonb_build_object('shards', jsonb_build_object('champion', ch, 'amount', amount::integer));
  end if;
  if p_gift ? 'items' and p_gift->'items' <> 'null'::jsonb then
    items = p_gift->'items';
    if jsonb_typeof(items) <> 'array' then raise exception 'Items are a list'; end if;
    if jsonb_array_length(items) > public.arena_mail_rule('itemsMax') then
      raise exception 'At most % items a mail', public.arena_mail_rule('itemsMax');
    end if;
    for x in select jsonb_array_elements_text(items) loop
      if not exists (select 1 from public.arena_shop_items i where i.id = x) then
        raise exception 'Unknown item: %', x;
      end if;
    end loop;
    select coalesce(jsonb_agg(distinct v), '[]'::jsonb) into items
      from jsonb_array_elements_text(items) v;
    if jsonb_array_length(items) > 0 then out = out || jsonb_build_object('items', items); end if;
  end if;
  if p_gift ? 'titles' and p_gift->'titles' <> 'null'::jsonb then
    titles = p_gift->'titles';
    if jsonb_typeof(titles) <> 'array' then raise exception 'Titles are a list'; end if;
    if jsonb_array_length(titles) > public.arena_mail_rule('titlesMax') then
      raise exception 'At most % titles a mail', public.arena_mail_rule('titlesMax');
    end if;
    for x in select jsonb_array_elements_text(titles) loop
      if x !~ '^[0-9a-fA-F-]{36}$' or not exists (
          select 1 from public.arena_titles t where t.id = x::uuid) then
        raise exception 'Unknown title: %', x;
      end if;
    end loop;
    select coalesce(jsonb_agg(distinct v), '[]'::jsonb) into titles
      from jsonb_array_elements_text(titles) v;
    if jsonb_array_length(titles) > 0 then out = out || jsonb_build_object('titles', titles); end if;
  end if;
  return nullif(out, '{}'::jsonb);
end; $$;

-- The team's translations as written, checked: only the game's other five
-- languages, each a title and a body as long as the English may be. Empty
-- ones are dropped; {} when there are none.
create or replace function public.arena_mail_check_translations(p jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare out jsonb = '{}'::jsonb; lang text; v jsonb; t text; b text;
begin
  if p is null or p = 'null'::jsonb then return out; end if;
  if jsonb_typeof(p) <> 'object' then raise exception 'Translations are an object'; end if;
  for lang, v in select * from jsonb_each(p) loop
    if lang not in ('es', 'vi', 'zh-Hans', 'ja', 'ko') then
      raise exception 'Unknown language: %', lang;
    end if;
    if jsonb_typeof(v) <> 'object' then raise exception 'A translation is a title and a body'; end if;
    t = trim(coalesce(v->>'title', ''));
    b = trim(coalesce(v->>'body', ''));
    if t = '' and b = '' then continue; end if;
    if char_length(t) < 3 or char_length(t) > 60 then
      raise exception 'Title (%): 3 to 60 characters', lang;
    end if;
    if char_length(b) < 1 or char_length(b) > 1000 then
      raise exception 'Message (%): 1 to 1,000 characters', lang;
    end if;
    out = out || jsonb_build_object(lang, jsonb_build_object('title', t, 'body', b));
  end loop;
  return out;
end; $$;

-- A gift with names, as players see it; `owned` marks an item or title
-- this account already has (pid null: the admin's view, no marks).
create or replace function public.arena_mail_gift_view(p_gift jsonb, pid uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when p_gift is null then null else jsonb_strip_nulls(jsonb_build_object(
    'coins', p_gift->'coins',
    'shards', p_gift->'shards',
    'items', (select jsonb_agg(jsonb_build_object('id', i.id, 'name', i.name, 'slot', i.slot,
        'owned', pid is not null and exists (select 1 from public.arena_owned_items o
          where o.player_id = pid and o.item_id = i.id)) order by i.name)
      from public.arena_shop_items i
     where i.id in (select jsonb_array_elements_text(p_gift->'items'))),
    'titles', (select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'color', t.color,
        'owned', pid is not null and exists (select 1 from public.arena_player_titles pt
          where pt.player_id = pid and pt.title_id = t.id)) order by t.name)
      from public.arena_titles t
     where t.id::text in (select jsonb_array_elements_text(p_gift->'titles')))
  )) end;
$$;

-- One mail as a player sees it.
create or replace function public.arena_mail_json(m public.arena_mail, s public.arena_mail_state, pid uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'title', m.title, 'body', m.body,
    'translations', m.translations,
    'gift', public.arena_mail_gift_view(m.gift, pid),
    'createdAt', m.created_at, 'expiresAt', m.expires_at,
    'ended', m.ended_at is not null,
    'read', s.read_at is not null,
    'claimedAt', s.claimed_at,
    'given', s.given);
$$;

-- A signed-in, not suspended player, or an error.
create or replace function public.arena_mail_player() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare me uuid = auth.uid();
begin
  if me is null or not exists (select 1 from public.arena_profiles
      where id = me and not suspended) then
    raise exception 'Login required' using errcode = '42501';
  end if;
  return me;
end; $$;

-- Your mail: running, plus ended, expired or claimed in the last 30 days.
create or replace function public.arena_my_mail() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid = public.arena_mail_player();
begin
  return jsonb_build_object('now', now(), 'mail', coalesce((
    select jsonb_agg(public.arena_mail_json(x.m, x.s, me) order by (x.m).created_at desc, (x.m).id desc)
      from (select m, s from public.arena_mail m
              left join public.arena_mail_state s on s.mail_id = m.id and s.player_id = me
             where public.arena_mail_for(me, m)
               and least(m.expires_at, coalesce(m.ended_at, m.expires_at))
                   > now() - make_interval(days => public.arena_mail_rule('historyDays'))
             order by m.created_at desc, m.id desc
             limit public.arena_mail_rule('listMax')) x), '[]'::jsonb));
end; $$;

-- You opened these.
create or replace function public.arena_mail_read(p_ids bigint[]) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid = public.arena_mail_player();
begin
  if p_ids is null or cardinality(p_ids) > public.arena_mail_rule('listMax') then
    raise exception 'Too many mails at once';
  end if;
  insert into public.arena_mail_state(player_id, mail_id, read_at)
  select me, m.id, now() from public.arena_mail m
   where m.id = any(p_ids) and public.arena_mail_for(me, m)
  on conflict (player_id, mail_id) do update
    set read_at = coalesce(public.arena_mail_state.read_at, excluded.read_at);
end; $$;

-- Take one mail's gift, once an account. Returns what it gave.
create or replace function public.arena_mail_claim(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = public.arena_mail_player(); d date = public.arena_today();
  m public.arena_mail; s public.arena_mail_state; g jsonb; ref text = p_id::text;
  coins integer = 0; shards integer = 0; x text; added integer;
  new_items jsonb = '[]'::jsonb; had_items jsonb = '[]'::jsonb;
  new_titles jsonb = '[]'::jsonb; had_titles jsonb = '[]'::jsonb; v_given jsonb;
begin
  select * into m from public.arena_mail where id = p_id for share;
  if not found or not public.arena_mail_for(me, m) then
    raise exception 'That mail is not in your mailbox.';
  end if;
  if m.ended_at is not null or m.expires_at <= now() then
    raise exception 'This mail has expired.';
  end if;
  g = m.gift;
  if g is null then raise exception 'This mail has no gift.'; end if;
  insert into public.arena_mail_state(player_id, mail_id) values (me, p_id)
  on conflict do nothing;
  select * into s from public.arena_mail_state
   where player_id = me and mail_id = p_id for update;
  if s.claimed_at is not null then raise exception 'You already claimed this gift.'; end if;

  if (g->>'coins') is not null and public.arena_grant(me, (g->>'coins')::integer, 'mail', ref, d) then
    coins = (g->>'coins')::integer;
  end if;
  if g ? 'shards' then
    shards = public.arena_grant_shards(me, g->'shards'->>'champion',
      (g->'shards'->>'amount')::integer, 'mail', ref, d);
  end if;
  -- Items (a bundle's own items) and titles: added once; one you have stays.
  for x in select jsonb_array_elements_text(coalesce(g->'items', '[]'::jsonb)) loop
    with parts as (
      select unnest(case when i.kind = 'bundle' then i.items else array[i.id] end) as item
        from public.arena_shop_items i where i.id = x
    ), ins as (
      insert into public.arena_owned_items(player_id, item_id)
      select me, item from parts on conflict do nothing returning item_id
    ) select count(*) into added from ins;
    if added > 0 then new_items = new_items || jsonb_build_array(x);
    else had_items = had_items || jsonb_build_array(x); end if;
  end loop;
  for x in select jsonb_array_elements_text(coalesce(g->'titles', '[]'::jsonb)) loop
    insert into public.arena_player_titles(player_id, title_id) values (me, x::uuid)
    on conflict do nothing;
    get diagnostics added = row_count;
    if added > 0 then new_titles = new_titles || jsonb_build_array(x);
    else had_titles = had_titles || jsonb_build_array(x); end if;
  end loop;
  if jsonb_array_length(new_items) > 0 then perform public.arena_collection_bonus(me); end if;

  v_given = jsonb_build_object(
    'coins', coins,
    'shards', case when shards > 0 then jsonb_build_object(
      'champion', g->'shards'->>'champion', 'amount', shards) else null end,
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'name', i.name, 'slot', i.slot) order by i.name)
      from public.arena_shop_items i where i.id in (select jsonb_array_elements_text(new_items))), '[]'::jsonb),
    'titles', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'color', t.color) order by t.name)
      from public.arena_titles t where t.id::text in (select jsonb_array_elements_text(new_titles))), '[]'::jsonb),
    'alreadyOwned', coalesce((select jsonb_agg(n order by n) from (
        select i.name as n from public.arena_shop_items i
         where i.id in (select jsonb_array_elements_text(had_items))
        union all
        select t.name from public.arena_titles t
         where t.id::text in (select jsonb_array_elements_text(had_titles))) z), '[]'::jsonb));
  update public.arena_mail_state
     set claimed_at = now(), read_at = coalesce(read_at, now()), given = v_given
   where player_id = me and mail_id = p_id;
  return v_given;
end; $$;

-- How many accounts a mail reaches now.
create or replace function public.arena_mail_reach(m public.arena_mail) returns integer
language sql stable security definer set search_path = '' as $$
  select case when m.player_id is not null then 1 else (
    select count(*)::integer from public.arena_profiles p
     where m.include_new or p.created_at <= m.created_at) end;
$$;

-- A mail in the admin list, with who sent it and how far it got.
create or replace function public.arena_mail_admin_json(m public.arena_mail)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'title', m.title, 'body', m.body,
    'translations', m.translations,
    'gift', public.arena_mail_gift_view(m.gift, null),
    'audience', case when m.player_id is null then 'all' else 'player' end,
    'player', (select p.display_name from public.arena_profiles p where p.id = m.player_id),
    'includeNew', m.include_new, 'ref', m.ref,
    'by', (select p.display_name from public.arena_profiles p where p.id = m.created_by),
    'createdAt', m.created_at, 'expiresAt', m.expires_at, 'endedAt', m.ended_at,
    'reach', public.arena_mail_reach(m),
    'read', (select count(*) from public.arena_mail_state s where s.mail_id = m.id and s.read_at is not null),
    'claimed', (select count(*) from public.arena_mail_state s where s.mail_id = m.id and s.claimed_at is not null));
$$;

-- The checks every send shares; returns the new (or, by ref, existing) row.
create or replace function public.arena_mail_insert(p_title text, p_body text, p_gift jsonb,
  p_player uuid, p_hours integer, p_include_new boolean, p_ref text, p_by uuid,
  p_translations jsonb)
returns public.arena_mail language plpgsql security definer set search_path = '' as $$
declare v_title text = trim(coalesce(p_title, '')); v_body text = trim(coalesce(p_body, ''));
  v_gift jsonb = public.arena_mail_check_gift(p_gift); v_row public.arena_mail;
  v_translations jsonb = public.arena_mail_check_translations(p_translations);
begin
  if char_length(v_title) < 3 or char_length(v_title) > 60 then
    raise exception 'A title is 3 to 60 characters';
  end if;
  if char_length(v_body) < 1 or char_length(v_body) > 1000 then
    raise exception 'A message is 1 to 1,000 characters';
  end if;
  if p_hours is null or p_hours < 1 or p_hours > public.arena_mail_rule('hoursMax') then
    raise exception 'Choose 1 to % hours', public.arena_mail_rule('hoursMax');
  end if;
  if p_player is not null and not exists (select 1 from public.arena_profiles where id = p_player) then
    raise exception 'No such player';
  end if;
  insert into public.arena_mail(title, body, translations, gift, player_id, include_new, ref,
    created_by, expires_at)
  values (v_title, v_body, v_translations, v_gift, p_player,
    p_player is null and coalesce(p_include_new, false),
    p_ref, p_by, now() + make_interval(hours => p_hours))
  on conflict (ref) do nothing
  returning * into v_row;
  if v_row.id is null then select * into v_row from public.arena_mail where ref = p_ref; end if;
  return v_row;
end; $$;

-- Admins: send one (to everyone when p_player is null).
create or replace function public.arena_admin_send_mail(p_title text, p_body text, p_gift jsonb,
  p_player uuid, p_hours integer, p_include_new boolean default false,
  p_translations jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_row public.arena_mail;
begin
  perform public.arena_require_admin();
  v_row = public.arena_mail_insert(p_title, p_body, p_gift, p_player, p_hours,
    p_include_new, null, auth.uid(), p_translations);
  insert into public.arena_admin_audit(actor_id, action, target_id, details)
  values (auth.uid(), 'send_mail', p_player, jsonb_build_object('id', v_row.id,
    'title', v_row.title, 'gift', v_row.gift, 'hours', p_hours,
    'audience', case when p_player is null then 'all' else 'player' end,
    'includeNew', v_row.include_new, 'reach', public.arena_mail_reach(v_row),
    'languages', (select coalesce(jsonb_agg(k order by k), '[]'::jsonb)
      from jsonb_object_keys(v_row.translations) k)));
  return public.arena_mail_admin_json(v_row);
end; $$;

create or replace function public.arena_admin_mail() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.arena_require_admin();
  return coalesce((select jsonb_agg(public.arena_mail_admin_json(m) order by m.created_at desc, m.id desc)
    from (select * from public.arena_mail order by created_at desc, id desc limit 30) m), '[]'::jsonb);
end; $$;

create or replace function public.arena_admin_end_mail(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.arena_require_admin();
  update public.arena_mail set ended_at = coalesce(ended_at, now()) where id = p_id;
  if not found then raise exception 'Mail not found'; end if;
  insert into public.arena_admin_audit(actor_id, action, target_id, details)
  values (auth.uid(), 'end_mail', null, jsonb_build_object('id', p_id));
end; $$;

-- What a gift can hold, for the admin form's pickers: every shop item
-- (bundles too), every title, every champion with a Mythical.
create or replace function public.arena_admin_mail_catalog() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.arena_require_admin();
  return jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'name', i.name,
        'kind', i.kind, 'slot', i.slot, 'champion', i.champion, 'active', i.active)
        order by i.name, i.id) from public.arena_shop_items i where i.kind <> 'champion'), '[]'::jsonb),
    'titles', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name,
        'color', t.color) order by t.name) from public.arena_titles t), '[]'::jsonb),
    'champions', coalesce((select jsonb_agg(distinct i.champion) from public.arena_shop_items i
        where i.kind = 'champion' and i.rarity = 'mythical' and i.champion is not null), '[]'::jsonb));
end; $$;

-- The game server: one account, once per ref (a refund, a fix). Its id.
create or replace function public.arena_server_send_mail(p_player uuid, p_title text,
  p_body text, p_gift jsonb, p_ref text, p_hours integer,
  p_translations jsonb default '{}'::jsonb)
returns bigint language plpgsql security definer set search_path = '' as $$
begin
  if p_player is null then raise exception 'Choose one player'; end if;
  if p_ref is null or char_length(p_ref) not between 3 and 120 then
    raise exception 'A server mail needs a ref of 3 to 120 characters';
  end if;
  return (public.arena_mail_insert(p_title, p_body, p_gift, p_player, p_hours,
    false, p_ref, null, p_translations)).id;
end; $$;

-- Who may call what. Helpers: nobody but the functions above.
revoke all on function public.arena_mail_rule(text),
  public.arena_mail_for(uuid, public.arena_mail),
  public.arena_mail_check_gift(jsonb),
  public.arena_mail_check_translations(jsonb),
  public.arena_mail_gift_view(jsonb, uuid),
  public.arena_mail_json(public.arena_mail, public.arena_mail_state, uuid),
  public.arena_mail_player(),
  public.arena_mail_reach(public.arena_mail),
  public.arena_mail_admin_json(public.arena_mail),
  public.arena_mail_insert(text, text, jsonb, uuid, integer, boolean, text, uuid, jsonb),
  public.arena_server_send_mail(uuid, text, text, jsonb, text, integer, jsonb),
  public.arena_my_mail(), public.arena_mail_read(bigint[]), public.arena_mail_claim(bigint),
  public.arena_admin_send_mail(text, text, jsonb, uuid, integer, boolean, jsonb),
  public.arena_admin_mail(), public.arena_admin_end_mail(bigint),
  public.arena_admin_mail_catalog()
  from public, anon, authenticated, service_role;
-- Players (admins checked inside the admin ones).
grant execute on function public.arena_my_mail(), public.arena_mail_read(bigint[]),
  public.arena_mail_claim(bigint),
  public.arena_admin_send_mail(text, text, jsonb, uuid, integer, boolean, jsonb),
  public.arena_admin_mail(), public.arena_admin_end_mail(bigint),
  public.arena_admin_mail_catalog()
  to authenticated;
-- The game server only.
grant execute on function public.arena_server_send_mail(uuid, text, text, jsonb, text, integer, jsonb)
  to service_role;

commit;
