import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { PVP_XP, RAID_XP } from "../../packages/shared/src/shop";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";

// Raid and PvP XP (migration 20261206120000, docs/rewards-audit.md 6.2): a
// raid clear pays by the boss's stars, in full for the first 10 clears a
// Pacific day and half after; a raid without a clear 20 a phase; a match
// against people 130 / 80 / 100.
let db: PGlite;
const ana = "00000000-0000-4000-8000-000000001701";
const bo = "00000000-0000-4000-8000-000000001702";
let serial = 0;
const today = async () =>
  (await db.query<{ d: string }>("select public.arena_today()::text d")).rows[0]
    .d;
const record = async (p: object) => {
  await db.exec("reset role;set role service_role");
  await db.query("select public.arena_record_activity($1::jsonb)", [
    JSON.stringify(p),
  ]);
  await db.exec("reset role");
};
const raid = async (boss: string | undefined, cleared = true, phase = 3) => ({
  id: `raid:xp-${++serial}`,
  kind: "raid",
  day: await today(),
  players: [
    {
      accountId: ana,
      character: "voltkit",
      won: cleared,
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
        cleared,
        daily: false,
        peril: 3,
        flawless: false,
        feat: false,
        revives: 0,
        phaseReached: phase,
        ...(boss ? { boss } : {}),
      },
    },
  ],
});
const seat = (accountId: string, fields: object = {}) => ({
  accountId,
  character: "voltkit",
  won: false,
  vsPeople: true,
  botLevel: null,
  quick: null,
  mode: "duel",
  rounds: 0,
  knockedOut: true,
  skillUses: 5,
  ults: 0,
  activeSeconds: 120,
  participated: true,
  abandoned: false,
  ...fields,
});
const xp = async (source: string) =>
  (
    await db.query<{ amount: number }>(
      "select amount from public.arena_xp_ledger where player_id=$1 and source=$2",
      [ana, source],
    )
  ).rows
    .map((r) => r.amount)
    .sort((a, b) => a - b);
// Ledger rows share one timestamp inside a test's transaction: compare sorted.
const sorted = (a: number[]) => [...a].sort((x, y) => x - y);
const starsOf = (id: keyof typeof RAID_BOSSES) => RAID_BOSSES[id].stars;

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
      { display_name: "XP tester" },
    ]);
    await db.exec(
      `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated`,
    );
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
      await db.query<{ v: number }>("select public.arena_raid_xp_rule($1) v", [
        k,
      ])
    ).rows[0].v;
  for (const [i, n] of RAID_XP.clear.entries())
    expect(await rule(`clear${i + 1}`)).toBe(n);
  expect(await rule("fullPerDay")).toBe(RAID_XP.fullPerDay);
  expect(await rule("tryPerPhase")).toBe(RAID_XP.tryPerPhase);
  const v = async (sql: string) =>
    (await db.query<{ v: number }>(`select ${sql} v`)).rows[0].v;
  expect(await v("public.arena_pvp_xp(true,'duel','3')")).toBe(PVP_XP.win);
  expect(await v("public.arena_pvp_xp(false,'duel','2')")).toBe(PVP_XP.loss);
  expect(await v("public.arena_pvp_xp(false,'ffa','1')")).toBe(PVP_XP.ffaRound);
  expect(PVP_XP).toEqual({ win: 130, loss: 80, ffaRound: 100, bot: 25 });
  expect(RAID_XP.clear).toEqual([120, 160, 200]);
});

it("a raid clear pays by the boss's stars; an older server's receipt as two", async () => {
  for (const boss of ["grumblecrag", "tidewyrm", "prismatail"])
    await record(await raid(boss));
  await record(await raid(undefined));
  expect(await xp("raid")).toEqual(
    sorted([
      RAID_XP.clear[starsOf("grumblecrag") - 1],
      RAID_XP.clear[starsOf("tidewyrm") - 1],
      RAID_XP.clear[starsOf("prismatail") - 1],
      RAID_XP.clear[1],
    ]),
  );
});

it("the first 10 clears a day pay in full, the rest half; a lost raid is as before and not counted", async () => {
  await record(await raid("gloomshade", false, 2));
  for (let i = 0; i < RAID_XP.fullPerDay + 2; i++)
    await record(await raid("prismatail"));
  // A receipt sent twice counts once.
  const again = await raid("prismatail");
  await record(again);
  await record(again);
  expect(await xp("raid")).toEqual(
    sorted([
      2 * RAID_XP.tryPerPhase,
      ...Array(RAID_XP.fullPerDay).fill(RAID_XP.clear[2]),
      ...Array(3).fill(RAID_XP.clear[2] / 2),
    ]),
  );
});

it("a match against people pays 130 / 80; a bot match 25", async () => {
  await record({
    id: `pvp:xp-${++serial}`,
    kind: "match",
    day: await today(),
    players: [seat(ana, { won: true, rounds: 3 }), seat(bo)],
  });
  await record({
    id: `pvp:xp-${++serial}`,
    kind: "match",
    day: await today(),
    players: [seat(ana), seat(bo, { won: true, rounds: 3 })],
  });
  await record({
    id: `bot:xp-${++serial}`,
    kind: "match",
    day: await today(),
    players: [seat(ana, { won: true, vsPeople: false, botLevel: "hard" })],
  });
  expect(await xp("match")).toEqual(
    sorted([PVP_XP.win, PVP_XP.loss, PVP_XP.bot]),
  );
});
