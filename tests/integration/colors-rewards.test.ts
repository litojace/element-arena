import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";

/**
 * What replaces Colors and what their owners get (migration
 * 20261217130000_colors_rewards.sql; owner, 16 Dec 2026). The database is
 * built as production has it up to that migration, players are seeded as
 * production's are (a set bought with its Colors, a Colors bought alone,
 * season colors, raid clears, levels past 25 and 70, a Colors worn), then
 * the migration runs, and runs again: everything is given once.
 */
const MIGRATION = "20261217130000_colors_rewards.sql";
const SET_BUYER = "00000000-0000-4000-8000-000000001301";
const ALONE_BUYER = "00000000-0000-4000-8000-000000001302";
const RAIDER = "00000000-0000-4000-8000-000000001303";
const VETERAN = "00000000-0000-4000-8000-000000001304";
const NEWBIE = "00000000-0000-4000-8000-000000001305";
const PLAYERS = [SET_BUYER, ALONE_BUYER, RAIDER, VETERAN, NEWBIE];

let db: PGlite;
const rows = async <T>(sql: string, params: unknown[] = []) =>
  (await db.query<T>(sql, params)).rows;
const balance = async (pid: string) =>
  (
    await rows<{ balance: number }>(
      "select balance from public.arena_wallets where player_id = $1",
      [pid],
    )
  )[0]?.balance ?? 0;
const owns = async (pid: string, item: string) =>
  (
    await rows(
      "select 1 from public.arena_owned_items where player_id = $1 and item_id = $2",
      [pid, item],
    )
  ).length > 0;
const titles = async (pid: string) =>
  (
    await rows<{ name: string }>(
      "select t.name from public.arena_player_titles g join public.arena_titles t on t.id = g.title_id where g.player_id = $1 order by t.name",
      [pid],
    )
  ).map((r) => r.name);
const as = (pid: string) =>
  db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${pid}',false);set role authenticated`,
  );

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  const files = (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const f of files.filter((f) => f < MIGRATION))
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  for (const [i, pid] of PLAYERS.entries()) {
    await db.exec(
      `reset role;insert into auth.users values('${pid}','{"display_name":"Player ${i}"}')`,
    );
    await as(pid);
    await db.query("select public.arena_me()");
  }
  await db.exec("reset role");
  for (const pid of PLAYERS)
    await db.query(
      "insert into public.arena_wallets(player_id, balance) values ($1, 0) on conflict (player_id) do update set balance = 0",
      [pid],
    );
  // The Galaxy set bought with its Colors, in one purchase (9,600 coins).
  await db.exec(`
    begin;
    insert into public.arena_coin_ledger(player_id, amount, reason, ref, day)
      values ('${SET_BUYER}', -9600, 'buy', 'galaxy-set:a', current_date);
    insert into public.arena_owned_items(player_id, item_id)
      select '${SET_BUYER}', x from unnest(array['galaxy-colours','galaxy-aura','galaxy-entrance','galaxy-frame','galaxy-victory']) x;
    commit;`);
  // Candy colors bought alone at Today's Picks' 20% off (240), and a season's colors.
  await db.exec(`
    insert into public.arena_coin_ledger(player_id, amount, reason, ref, day)
      values ('${ALONE_BUYER}', -240, 'buy', 'candy-colours:b', current_date);
    insert into public.arena_owned_items(player_id, item_id)
      values ('${ALONE_BUYER}', 'candy-colours'), ('${ALONE_BUYER}', 'season-tide-colors');
    insert into public.arena_raid_loadouts(player_id, skin) values ('${ALONE_BUYER}', 'candy-colours');`);
  // Ten Tidelotl clears and five of Inkpurr's, wearing Inkpurr's old Colors.
  for (const [boss, n] of [
    ["tidewyrm", 10],
    ["gloomshade", 5],
  ] as const)
    for (let k = 0; k < n; k++) {
      const id = `00000000-0000-4000-${boss === "tidewyrm" ? "8000" : "9000"}-${String(k).padStart(12, "0")}`;
      await db.query(
        `insert into public.arena_raid_runs(id, boss, peril, trait, gilded, party_size, seconds, downs, revives, receipt, result, day)
         values ($1, $2, 3, 'none', false, 1, 300, 1, 0, '{}'::jsonb, 'victory', current_date)`,
        [id, boss],
      );
      await db.query(
        "insert into public.arena_raid_players(run_id, player_id, character) values ($1, $2, 'voltkit')",
        [id, RAIDER],
      );
    }
  await db.exec(
    `insert into public.arena_raid_loadouts(player_id, skin) values ('${RAIDER}', 'dusk-colors')`,
  );
  // Past Lv 70 (126,750 XP), and Lv 1 (no XP).
  await db.exec(`
    insert into public.arena_player_xp(player_id, xp) values ('${VETERAN}', 130000)
      on conflict (player_id) do update set xp = 130000;
    insert into public.arena_owned_items(player_id, item_id) values ('${VETERAN}', 'aurora-colors');`);
  const migration = await readFile("supabase/migrations/" + MIGRATION, "utf8");
  await db.exec(migration);
  await db.exec(migration);
}, 90000);
afterAll(async () => db.close());

it("refunds a set's Colors at its share and a lone Colors at what was paid, once", async () => {
  // Galaxy colors cost 750; in its set, 80%: 600.
  expect(await balance(SET_BUYER)).toBe(600);
  expect(await balance(ALONE_BUYER)).toBe(240);
  expect(await balance(NEWBIE)).toBe(0);
  const refunds = await rows<{ player_id: string; amount: number }>(
    "select player_id, amount from public.arena_coin_ledger where reason = 'refund' order by amount",
  );
  expect(refunds.map((r) => r.amount)).toEqual([240, 600]);
});

it("swaps a season's colors for its entrance", async () => {
  expect(await owns(ALONE_BUYER, "season-tide-entrance")).toBe(true);
  expect(await owns(NEWBIE, "season-tide-entrance")).toBe(false);
});

it("turns the raid Colors into titles, given to those who earned them", async () => {
  // Tidelotl: 5 and 10 clears; Inkpurr: 5 clears. Not Inkpurr's 10.
  const mine = await titles(RAIDER);
  expect(mine).toEqual(
    expect.arrayContaining(["Seafoam Rider", "Pearlscale Diver", "Duskwalker"]),
  );
  expect(mine).not.toContain("Moonlit Wanderer");
  expect(
    await rows("select 1 from public.arena_raid_rewards where slot = 'skin'"),
  ).toEqual([]);
  // Their tiers by the shared rule: Epic at 5 clears, Legendary at 10.
  const tiers = await rows<{ name: string; tier: string }>(
    "select name, tier from public.arena_titles where name in ('Seafoam Rider', 'Pearlscale Diver') order by name",
  );
  expect(tiers).toEqual([
    { name: "Pearlscale Diver", tier: "legendary" },
    { name: "Seafoam Rider", tier: "epic" },
  ]);
});

it("pays Lv 25 and Lv 70 once to everyone past them, and on later level-ups", async () => {
  // Lv 70+: 500 + 1,500.
  expect(await balance(VETERAN)).toBe(2000);
  // A new player who reaches Lv 25 is paid the 500 then, once.
  await db.query(
    "select public.arena_add_xp($1, 10000, 'test', 'lv25', current_date)",
    [NEWBIE],
  );
  const bonuses = await rows<{ ref: string; amount: number }>(
    "select ref, amount from public.arena_coin_ledger where player_id = $1 and reason = 'level-bonus'",
    [NEWBIE],
  );
  expect(bonuses).toEqual([{ ref: "25", amount: 500 }]);
  await db.query(
    "select public.arena_add_xp($1, 100, 'test', 'again', current_date)",
    [NEWBIE],
  );
  expect(
    (
      await rows(
        "select 1 from public.arena_coin_ledger where player_id = $1 and reason = 'level-bonus'",
        [NEWBIE],
      )
    ).length,
  ).toBe(1);
  // No level gives Colors any more.
  expect(await owns(NEWBIE, "aurora-colors")).toBe(false);
});

it("empties the Colors slot and keeps nothing in it from now on", async () => {
  expect(
    await rows(
      "select player_id from public.arena_raid_loadouts where skin is not null",
    ),
  ).toEqual([]);
  await as(ALONE_BUYER);
  await db.query(
    "select public.arena_equip_raid_slot('skin', 'candy-colours')",
  );
  await db.exec("reset role");
  expect(
    await rows(
      "select skin from public.arena_raid_loadouts where player_id = $1",
      [ALONE_BUYER],
    ),
  ).toEqual([{ skin: null }]);
});
