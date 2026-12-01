-- Fighter mastery pays (owner, 1 Dec 2026: "ok làm theo đề xuất"; docs/mythic-shards.md,
-- "Thưởng Thông thạo tướng"). Safe to run again.
--
-- Mastery tiers were badges only (MASTERY_TIERS: Bronze at 5 matches with
-- a fighter, Silver 15, Gold 30, Crystal 60). Each now pays once, per
-- fighter, as it is reached (MASTERY_REWARDS in packages/shared/src/accounts.ts):
--
--   Bronze   50 coins
--   Silver  100 coins + 10 Void Shards (that fighter's)
--   Gold    150 coins + 20 Void Shards
--   Crystal 250 coins + 30 Void Shards + the title "<Fighter> Master"
--
-- A trigger on arena_match_players pays when a match is recorded; matches
-- already played pay now (8 players had 24 Bronze and 9 Silver fighters on
-- 1 Dec: about 2,100 coins and 90 shards in all). Coins go through the coin
-- ledger ('mastery', '<fighter>:<tier>'), so never twice.
begin;

-- The eighteen Crystal titles (Epic: time earns them, title-tier.ts).
insert into public.arena_titles(name, description, color, active, tier) values
 ('Voltkit Master', 'Fighter mastery: Crystal with Voltkit (60 matches).', '#ffd65b', true, 'epic'),
 ('Cindrake Master', 'Fighter mastery: Crystal with Cindrake (60 matches).', '#ff7a4f', true, 'epic'),
 ('Tidefin Master', 'Fighter mastery: Crystal with Tidefin (60 matches).', '#4fd6e6', true, 'epic'),
 ('Auralynx Master', 'Fighter mastery: Crystal with Auralynx (60 matches).', '#7f9cff', true, 'epic'),
 ('Lumoth Master', 'Fighter mastery: Crystal with Lumoth (60 matches).', '#86f0c0', true, 'epic'),
 ('Mystowl Master', 'Fighter mastery: Crystal with Mystowl (60 matches).', '#ff79d2', true, 'epic'),
 ('Terradon Master', 'Fighter mastery: Crystal with Terradon (60 matches).', '#c79a5b', true, 'epic'),
 ('Duskveil Master', 'Fighter mastery: Crystal with Duskveil (60 matches).', '#9c6bff', true, 'epic'),
 ('Coilemur Master', 'Fighter mastery: Crystal with Coilemur (60 matches).', '#f2c94c', true, 'epic'),
 ('Pyranda Master', 'Fighter mastery: Crystal with Pyranda (60 matches).', '#ff8a3d', true, 'epic'),
 ('Glacelle Master', 'Fighter mastery: Crystal with Glacelle (60 matches).', '#9fe8ff', true, 'epic'),
 ('Halcyra Master', 'Fighter mastery: Crystal with Halcyra (60 matches).', '#6f8dff', true, 'epic'),
 ('Sunbara Master', 'Fighter mastery: Crystal with Sunbara (60 matches).', '#ffc26b', true, 'epic'),
 ('Astrabun Master', 'Fighter mastery: Crystal with Astrabun (60 matches).', '#d78bff', true, 'epic'),
 ('Wombolder Master', 'Fighter mastery: Crystal with Wombolder (60 matches).', '#b08a62', true, 'epic'),
 ('Shadopus Master', 'Fighter mastery: Crystal with Shadopus (60 matches).', '#7b5cff', true, 'epic'),
 ('Pangrove Master', 'Fighter mastery: Crystal with Pangrove (60 matches).', '#7fcf6a', true, 'epic'),
 ('Mossloth Master', 'Fighter mastery: Crystal with Mossloth (60 matches).', '#9bd36a', true, 'epic')
on conflict (name) do nothing;

create or replace function public.arena_mastery_pay(pid uuid, ch text, n bigint, d date)
returns void language plpgsql security definer set search_path = public as $$
declare
  tier record;
begin
  if pid is null or ch is null then return; end if;
  for tier in select * from (values
      ('bronze', 5, 50, 0, false),
      ('silver', 15, 100, 10, false),
      ('gold', 30, 150, 20, false),
      ('crystal', 60, 250, 30, true)
    ) t(id, at, coins, shards, title)
    where t.at <= n loop
    -- The coin row says whether this tier was paid (once per fighter).
    if public.arena_grant(pid, tier.coins, 'mastery', ch || ':' || tier.id, d) then
      if tier.shards > 0 then
        perform public.arena_grant_shards(pid, ch, tier.shards, 'mastery', ch || ':' || tier.id, d);
      end if;
      if tier.title then
        insert into public.arena_player_titles(player_id, title_id)
        select pid, t.id from public.arena_titles t
          join (values ('voltkit', 'Voltkit Master'), ('cindrake', 'Cindrake Master'), ('tidefin', 'Tidefin Master'), ('auralynx', 'Auralynx Master'), ('lumoth', 'Lumoth Master'), ('mystowl', 'Mystowl Master'), ('terradon', 'Terradon Master'), ('duskveil', 'Duskveil Master'), ('coilemur', 'Coilemur Master'), ('pyranda', 'Pyranda Master'), ('glacelle', 'Glacelle Master'), ('halcyra', 'Halcyra Master'), ('sunbara', 'Sunbara Master'), ('astrabun', 'Astrabun Master'), ('wombolder', 'Wombolder Master'), ('shadopus', 'Shadopus Master'), ('pangrove', 'Pangrove Master'), ('mossloth', 'Mossloth Master')) m(id, name) on m.name = t.name
         where m.id = ch and t.active
        on conflict do nothing;
      end if;
    end if;
  end loop;
end; $$;
revoke all on function public.arena_mastery_pay(uuid, text, bigint, date)
  from public, anon, authenticated, service_role;

create or replace function public.arena_mastery_after_match() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.player_id is not null and new.character is not null then
    perform public.arena_mastery_pay(new.player_id, new.character,
      (select count(*) from public.arena_match_players
        where player_id = new.player_id and character = new.character),
      public.arena_today());
  end if;
  return new;
end; $$;
revoke all on function public.arena_mastery_after_match() from public, anon, authenticated, service_role;
drop trigger if exists arena_mastery_after_match on public.arena_match_players;
create trigger arena_mastery_after_match after insert on public.arena_match_players
  for each row execute function public.arena_mastery_after_match();

-- Matches already played.
select public.arena_mastery_pay(player_id, character, count(*), public.arena_today())
  from public.arena_match_players
 where player_id is not null and character is not null
 group by player_id, character;

commit;
