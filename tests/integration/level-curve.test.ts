import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import {
  LONG_ROAD_LEVEL,
  MAX_PLAYER_LEVEL,
  levelThreshold,
  playerLevel,
  xpToNextLevel,
} from "../../packages/shared/src/journey";

// Migration 20270101090000: levels 60–100 ask for a quarter more XP. The
// database's curve equals the shared one, and a player already past Lv 60
// keeps their level, their progress and their rewards.
const MIGRATION = "20270101090000_levels_60_to_100.sql";
/** Lv 60–100 on the curve before it (migration 035), frozen here. */
const BEFORE = { 60: 61550, 61: 66150, 70: 126750, 80: 220875, 100: 431625 };
const id = (n: number) =>
  `00000000-0000-4000-8000-0000000006${String(n).padStart(2, "0")}`;
/** Saved XP before the migration, and the level it was then. */
const players = {
  fresh: { id: id(1), xp: 0, level: 1 },
  top: { id: id(2), xp: 43000, level: 54 },
  edge: { id: id(3), xp: BEFORE[60] - 1, level: 59 },
  at60: { id: id(4), xp: BEFORE[60], level: 60 },
  in60: { id: id(5), xp: BEFORE[60] + 1150, level: 60 }, // a quarter of 4,600
  last60: { id: id(6), xp: BEFORE[61] - 1, level: 60 },
  at61: { id: id(7), xp: BEFORE[61], level: 61 },
  in70: { id: id(8), xp: BEFORE[70] + 3025, level: 70 }, // a third of 9,075
  at80: { id: id(9), xp: BEFORE[80], level: 80 },
  suspended: { id: id(10), xp: BEFORE[80], level: 80 },
  at100: { id: id(11), xp: BEFORE[100], level: 100 },
  past100: { id: id(12), xp: BEFORE[100] + 5000, level: 100 },
  limit: { id: id(13), xp: 2_000_000_000, level: 100 },
};
type Name = keyof typeof players;

let db: PGlite;
const run = async (file: string) =>
  db.exec(
    "reset role;" + (await readFile("supabase/migrations/" + file, "utf8")),
  );
const rows = async <T>(sql: string, params: unknown[] = []) => {
  await db.exec("reset role");
  return (await db.query<T>(sql, params)).rows;
};
/** Everyone's saved XP and the database's level for it. */
const standings = async () => {
  const saved = await rows<{ player_id: string; xp: string; level: number }>(
    "select player_id, xp::text, public.arena_level_for(xp) as level from public.arena_player_xp",
  );
  return Object.fromEntries(
    Object.entries(players).map(([name, p]) => {
      const row = saved.find((r) => r.player_id === p.id)!;
      return [name, { xp: Number(row.xp), level: row.level }];
    }),
  ) as Record<Name, { xp: number; level: number }>;
};
/** Everything a level pays, and the XP ledger. */
const paid = async () => ({
  coins: await rows(
    "select player_id, reason, ref, amount from public.arena_coin_ledger order by 1,2,3",
  ),
  items: await rows(
    "select player_id, item_id from public.arena_owned_items order by 1,2",
  ),
  titles: await rows(
    "select player_id, title_id from public.arena_player_titles order by 1,2",
  ),
  xp: await rows(
    "select player_id, source, ref, amount from public.arena_xp_ledger order by 1,2,3",
  ),
  season: await rows(
    "select player_id, season, xp from public.arena_season_xp order by 1,2",
  ),
});
const earn = (pid: string, amount: number, ref: string) =>
  rows("select public.arena_add_xp($1,$2,'test',$3,public.arena_today())", [
    pid,
    amount,
    ref,
  ]);

let standingBefore: Awaited<ReturnType<typeof standings>>;
let paidBefore: Awaited<ReturnType<typeof paid>>;
let standingAfter: Awaited<ReturnType<typeof standings>>;
let paidAfter: Awaited<ReturnType<typeof paid>>;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  const files = (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  expect(files).toContain(MIGRATION);
  for (const f of files.filter((f) => f < MIGRATION)) await run(f);
  for (const p of Object.values(players)) {
    await db.exec(
      `reset role;insert into auth.users values('${p.id}','{"display_name":"Curve tester"}');select set_config('request.jwt.claim.sub','${p.id}',false);set role authenticated`,
    );
    await db.query("select public.arena_me()");
    await rows(
      "insert into public.arena_player_xp(player_id, xp) values($1,$2)",
      [p.id, p.xp],
    );
  }
  // A real level-up on the old curve: Lv 60 → 61, paid as it always was.
  await rows("update public.arena_player_xp set xp=$2 where player_id=$1", [
    players.at61.id,
    BEFORE[61] - 600,
  ]);
  await earn(players.at61.id, 100, "level-61"); // doubled by the Daily Spark
  await earn(players.at61.id, 200, "level-61-too");
  await db.exec(
    `update public.arena_profiles set suspended=true where id='${players.suspended.id}'`,
  );
  standingBefore = await standings();
  paidBefore = await paid();
  await run(MIGRATION);
  standingAfter = await standings();
  paidAfter = await paid();
  for (const f of files.filter((f) => f > MIGRATION)) await run(f);
}, 120000);
afterAll(async () => db.close());

it("keeps the database's steps equal to the shared curve, one by one", async () => {
  const [{ steps }] = await rows<{ steps: number[] }>(
    "select public.arena_level_steps() as steps",
  );
  expect(steps).toEqual(
    Array.from({ length: MAX_PLAYER_LEVEL - 1 }, (_, i) =>
      xpToNextLevel(i + 1),
    ),
  );
});

it("keeps the database's levels equal to the shared ones at every boundary", async () => {
  const levels = await rows<{
    l: number;
    total: string;
    at: number;
    below: number;
  }>(
    `select l, public.arena_level_threshold(l)::text total,
       public.arena_level_for(public.arena_level_threshold(l)) at,
       public.arena_level_for(public.arena_level_threshold(l)-1) below
      from generate_series(1,100) l order by l`,
  );
  expect(levels).toHaveLength(MAX_PLAYER_LEVEL);
  for (const r of levels) {
    expect(Number(r.total)).toBe(levelThreshold(r.l));
    expect(r.at).toBe(r.l);
    expect(r.below).toBe(Math.max(1, r.l - 1));
  }
  const [ends] = await rows<{ below: number; last: number; top: number }>(
    "select public.arena_level_for(-5) below, public.arena_level_for($1) last, public.arena_level_for(2000000000) top",
    [levelThreshold(MAX_PLAYER_LEVEL) - 1],
  );
  expect(ends).toEqual({ below: 1, last: 99, top: 100 });
});

it("starts from the levels the old curve gave", () => {
  for (const [name, p] of Object.entries(players))
    expect(standingBefore[name as Name], name).toEqual({
      xp: p.xp,
      level: p.level,
    });
});

it("keeps everyone's level, in the database and in the app", () => {
  for (const [name, p] of Object.entries(players)) {
    const now = standingAfter[name as Name];
    expect(now.level, name).toBe(p.level);
    expect(playerLevel(now.xp).level, name).toBe(p.level);
    expect(now.xp, name).toBeGreaterThanOrEqual(p.xp);
  }
});

it("leaves every total up to Lv 60 as it was", () => {
  for (const [name, p] of Object.entries(players))
    if (p.xp <= levelThreshold(LONG_ROAD_LEVEL))
      expect(standingAfter[name as Name].xp, name).toBe(p.xp);
});

it("keeps the share of the way to the next level, and XP past the cap", () => {
  expect(playerLevel(standingAfter.in60.xp)).toMatchObject({
    into: 1437, // a quarter of 5,750, rounded down
    needed: 5750,
  });
  expect(playerLevel(standingAfter.last60.xp).into).toBe(5748);
  expect(playerLevel(standingAfter.at61.xp).into).toBe(0);
  expect(playerLevel(standingAfter.in70.xp)).toMatchObject({
    into: 3783, // a third of 11,350, rounded down
    needed: 11350,
  });
  expect(standingAfter.at100.xp).toBe(levelThreshold(100));
  expect(standingAfter.past100.xp).toBe(levelThreshold(100) + 5000);
  expect(standingAfter.limit.xp).toBe(2_000_000_000);
});

it("pays nothing and takes nothing", () => {
  expect(paidBefore.coins).toContainEqual(
    expect.objectContaining({
      player_id: players.at61.id,
      reason: "level",
      ref: "61",
      amount: 100,
    }),
  );
  expect(paidAfter).toEqual(paidBefore);
});

it("moves no total when it runs again", async () => {
  const before = await standings();
  await run(MIGRATION);
  expect(await standings()).toEqual(before);
  expect(before).toEqual(standingAfter);
});

it("pays the next level once, where the new curve puts it", async () => {
  const levelRows = () =>
    rows<{ ref: string; amount: number }>(
      "select ref, amount from public.arena_coin_ledger where player_id=$1 and reason='level' order by ref::int",
      [players.at61.id],
    );
  // Lv 61 → 62 asks for 6,250 now (5,000 before). The Daily Spark has 200
  // left today, so 5,500 counts as 5,700.
  await earn(players.at61.id, 5500, "past-the-old-62");
  expect((await levelRows()).map((r) => r.ref)).toEqual(["61"]);
  await earn(players.at61.id, 550, "level-62");
  expect(await levelRows()).toEqual([
    { ref: "61", amount: 100 },
    { ref: "62", amount: 100 },
  ]);
});
