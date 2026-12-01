import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { MYTHIC_SHARDS } from "../../packages/shared/src/shop";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";

// Mythicals unlock with Void Shards (migration 20261202090000,
// docs/mythic-shards.md): a champion collects them from raids (by the
// boss's stars, more in a party), first Spire floor clears and matches
// against people, within daily caps, up to 300, which unlock its Mythical
// without coins.
let db: PGlite;
const ana = "00000000-0000-4000-8000-000000001301";
const bo = "00000000-0000-4000-8000-000000001302";
const VOLT_MYTHIC = "voltkit-stormcrown";
let serial = 0;
const today = async () =>
  (await db.query<{ d: string }>("select public.arena_today()::text d")).rows[0]
    .d;
const asServer = async <T>(sql: string, args: unknown[] = []) => {
  await db.exec("reset role;set role service_role");
  const r = await db.query<{ v: T }>(sql, args);
  await db.exec("reset role");
  return r.rows[0]?.v as T;
};
const record = (p: object) =>
  asServer("select public.arena_record_activity($1::jsonb) as v", [
    JSON.stringify(p),
  ]);
const raider = (accountId: string, fields: object = {}, raid: object = {}) => ({
  accountId,
  character: "voltkit",
  won: true,
  vsPeople: false,
  botLevel: null,
  mode: "raid",
  knockedOut: false,
  skillUses: 5,
  ults: 0,
  activeSeconds: 100,
  participated: true,
  abandoned: false,
  raid: {
    cleared: true,
    daily: false,
    peril: 3,
    flawless: false,
    feat: false,
    revives: 0,
    phaseReached: 3,
    boss: "grumblecrag",
    ...raid,
  },
  ...fields,
});
const raid = async (players: object[]) => ({
  id: `raid:shards-${++serial}`,
  kind: "raid",
  day: await today(),
  players,
});
const duel = async (won: boolean, fields: object = {}) => ({
  id: `pvp:shards-${++serial}`,
  kind: "match",
  day: await today(),
  players: [
    {
      ...raider(ana, { won, vsPeople: true, mode: "duel", ...fields }),
      raid: undefined,
    },
    {
      ...raider(bo, { won: !won, vsPeople: true, mode: "duel" }),
      raid: undefined,
    },
  ],
});
const shards = async (id = ana, champion = "voltkit") => {
  await db.exec("reset role");
  return (
    (
      await db.query<{ s: number }>(
        "select shards s from public.arena_mythic_shards where player_id=$1 and champion=$2",
        [id, champion],
      )
    ).rows[0]?.s ?? 0
  );
};
const as = async (id: string) =>
  db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated`,
  );
const economy = async (id = ana) => {
  await as(id);
  const e = (await db.query<{ e: any }>("select public.arena_economy() e"))
    .rows[0].e;
  await db.exec("reset role");
  return e;
};

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile(`supabase/migrations/${f}`, "utf8"));
  for (const id of [ana, bo]) {
    await db.query("insert into auth.users values($1,$2)", [
      id,
      { display_name: "Shard tester" },
    ]);
    await as(id);
    await db.query("select public.arena_me()");
    await db.exec("reset role");
  }
}, 120000);
beforeEach(async () => db.exec("begin"));
afterEach(async () => db.exec("rollback;reset role"));
afterAll(async () => db.close());

it("uses the numbers the client shows", async () => {
  const rule = async (k: string) =>
    (
      await db.query<{ v: number }>(
        "select public.arena_mythic_shard_rule($1) v",
        [k],
      )
    ).rows[0].v;
  expect(await rule("need")).toBe(MYTHIC_SHARDS.need);
  for (const [i, n] of MYTHIC_SHARDS.raid.entries())
    expect(await rule(`raid${i + 1}`)).toBe(n);
  for (const k of [
    "party",
    "raidTry",
    "pvpWin",
    "pvpLoss",
    "spireFloor",
    "spireBoss",
    "raidPerDay",
    "pvpPerDay",
    "trialWin",
  ] as const)
    expect(await rule(k), k).toBe(MYTHIC_SHARDS[k]);
  // Every boss's stars, as the roster has them.
  for (const boss of Object.values(RAID_BOSSES))
    expect(
      (
        await db.query<{ v: number }>(
          "select public.arena_mythic_raid_stars($1) v",
          [boss.id],
        )
      ).rows[0].v,
      boss.id,
    ).toBe(boss.stars);
});

it("a raid clear pays by the boss's stars, once, and more in a party", async () => {
  const solo = await raid([raider(ana)]);
  await record(solo);
  await record(solo);
  expect(await shards()).toBe(MYTHIC_SHARDS.raid[0]);
  await record(await raid([raider(ana, {}, { boss: "storm-twins" })]));
  expect(await shards()).toBe(MYTHIC_SHARDS.raid[0] + MYTHIC_SHARDS.raid[2]);
  // Two raiders: each gets the party's extra, to the champion they played.
  await record(
    await raid([
      raider(ana, {}, { boss: "somnara" }),
      raider(bo, { character: "terradon" }, { boss: "somnara" }),
    ]),
  );
  expect(await shards()).toBe(
    MYTHIC_SHARDS.raid[0] +
      MYTHIC_SHARDS.raid[2] +
      MYTHIC_SHARDS.raid[1] +
      MYTHIC_SHARDS.party,
  );
  expect(await shards(bo, "terradon")).toBe(
    MYTHIC_SHARDS.raid[1] + MYTHIC_SHARDS.party,
  );
});

it("a raid lost after a minute pays a little; a quick loss, an idle seat or a leaver nothing", async () => {
  await record(await raid([raider(ana, { won: false }, { cleared: false })]));
  expect(await shards()).toBe(MYTHIC_SHARDS.raidTry);
  await record(
    await raid([
      raider(ana, { won: false, activeSeconds: 40 }, { cleared: false }),
    ]),
  );
  await record(await raid([raider(ana, { participated: false })]));
  await record(await raid([raider(ana, { abandoned: true })]));
  expect(await shards()).toBe(MYTHIC_SHARDS.raidTry);
});

it("raids pay at most 50 a day", async () => {
  for (let i = 0; i < 9; i++)
    await record(await raid([raider(ana, {}, { boss: "emberwing" })]));
  expect(await shards()).toBe(MYTHIC_SHARDS.raidPerDay);
  expect((await economy()).shardsToday).toEqual({
    raid: MYTHIC_SHARDS.raidPerDay,
    pvp: 0,
  });
});

it("matches against people pay a win 3 and a loss 1, up to 15 a day; bots nothing", async () => {
  await record(await duel(true));
  await record(await duel(false));
  expect(await shards()).toBe(MYTHIC_SHARDS.pvpWin + MYTHIC_SHARDS.pvpLoss);
  expect(await shards(bo)).toBe(MYTHIC_SHARDS.pvpWin + MYTHIC_SHARDS.pvpLoss);
  for (let i = 0; i < 10; i++) await record(await duel(true));
  expect(await shards()).toBe(MYTHIC_SHARDS.pvpPerDay);
  // A bot match: none.
  await db.exec("rollback;begin");
  await record({
    id: `bot:shards-${++serial}`,
    kind: "match",
    day: await today(),
    players: [
      {
        ...raider(ana, { won: true, vsPeople: false, botLevel: "hard" }),
        raid: undefined,
      },
    ],
  });
  expect(await shards()).toBe(0);
});

it("the Spire pays each floor once, a zone boss's floor more", async () => {
  const climb = (run: string, f: number) =>
    asServer("select public.arena_record_spire_floor($1::jsonb) as v", [
      JSON.stringify({
        runId: run,
        season: 0,
        floor: f,
        startFloor: 1,
        partySize: 1,
        seconds: 40 * f,
        blessings: {},
        players: [{ accountId: ana, character: "voltkit" }],
      }),
    ]);
  const run1 = "00000000-0000-4000-8000-00000000a001";
  const run2 = "00000000-0000-4000-8000-00000000a002";
  for (let f = 1; f <= 10; f++) await climb(run1, f);
  expect(await shards()).toBe(
    9 * MYTHIC_SHARDS.spireFloor + MYTHIC_SHARDS.spireBoss,
  );
  // Climbing the same floors again pays nothing more.
  for (let f = 1; f <= 10; f++) await climb(run2, f);
  expect(await shards()).toBe(
    9 * MYTHIC_SHARDS.spireFloor + MYTHIC_SHARDS.spireBoss,
  );
});

it("300 shards unlock the Mythical without coins; short of them it says so", async () => {
  const before = (await economy()).balance;
  // (In a savepoint: the refusal would end the test's transaction.)
  await as(ana);
  await db.exec("savepoint short");
  await expect(
    db.query("select public.arena_buy_item($1)", [VOLT_MYTHIC]),
  ).rejects.toThrow(/Collect 300 Void Shards/);
  await db.exec("rollback to savepoint short");
  await db.exec(
    `reset role;insert into public.arena_mythic_shards(player_id,champion,shards) values ('${ana}','voltkit',${MYTHIC_SHARDS.need})`,
  );
  await as(ana);
  await db.query("select public.arena_buy_item($1)", [VOLT_MYTHIC]);
  const e = await economy();
  expect(e.owned).toContain(VOLT_MYTHIC);
  expect(e.balance).toBe(before);
  expect(e.shards.voltkit ?? 0).toBe(0);
  // Owned: that champion collects no more.
  await record(await raid([raider(ana)]));
  expect(await shards()).toBe(0);
  // Other champions still do.
  await record(await raid([raider(ana, { character: "cindrake" })]));
  expect(await shards(ana, "cindrake")).toBe(MYTHIC_SHARDS.raid[0]);
});

it("a champion stops collecting at 300", async () => {
  await db.exec(
    `reset role;insert into public.arena_mythic_shards(player_id,champion,shards) values ('${ana}','voltkit',${MYTHIC_SHARDS.need - 3})`,
  );
  await record(await raid([raider(ana, {}, { boss: "emberwing" })]));
  expect(await shards()).toBe(MYTHIC_SHARDS.need);
});

it("turned trial wins into shards once: 10 a win, a finished trial in full", async () => {
  const sql = await readFile(
    "supabase/migrations/20261202090000_mythic_void_shards.sql",
    "utf8",
  );
  await db.exec(
    `reset role;insert into public.arena_champion_wins(player_id,champion,wins) values ('${ana}','tidefin',4),('${ana}','cindrake',41) on conflict (player_id,champion) do update set wins=excluded.wins`,
  );
  // The migration again (it is safe to run again: it runs in a transaction
  // of its own, so leave ours first).
  await db.exec("commit");
  await db.exec(sql);
  await db.exec(sql);
  expect(await shards(ana, "tidefin")).toBe(40);
  expect(await shards(ana, "cindrake")).toBe(MYTHIC_SHARDS.need);
  await db.exec(
    `begin;delete from public.arena_mythic_shard_ledger where player_id='${ana}';delete from public.arena_mythic_shards where player_id='${ana}';delete from public.arena_champion_wins where player_id='${ana}';commit;begin`,
  );
});
