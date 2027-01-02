import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import {
  openRaids,
  raidDoorFactsSchema,
  RAIDS_OPEN_LEVEL,
} from "../../packages/shared/src/raid-doors";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { keeperStages } from "../../packages/shared/src/story/keeper-stages";

// The raid doors' storage (migration 20270102100000): who had bosses open
// before the two doors is written down once, the facts the rule reads, and
// daily missions that ask for a raid only of who has one open.
const MIGRATION = "20270102100000_raid_doors.sql";
const sqlOf = (f: string) => readFile(`supabase/migrations/${f}`, "utf8");
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [fresh, second, veteran, late, reader, raider] = [1, 2, 3, 4, 5, 6].map(
  id,
);
/** XP at the start of a level (packages/shared/src/journey.ts). */
const XP = { 2: 100, 5: 550, 6: 750 } as const;
let db: PGlite;

const value = async <T>(sql: string, args: unknown[] = []) =>
  (await db.query<{ v: T }>(sql, args)).rows[0]?.v as T;
const asServer = async <T>(sql: string, args: unknown[]) => {
  await db.exec("reset role;set role service_role;");
  try {
    return await value<T>(sql, args);
  } finally {
    await db.exec("reset role");
  }
};
const doors = async (player: string) =>
  raidDoorFactsSchema.parse(
    await asServer("select public.arena_raid_door_facts($1) as v", [player]),
  );
const keep = (player: string) =>
  asServer("select public.arena_keep_raids($1) as v", [player]);
/** They come on an app that knows the doors. */
const known = (player: string) =>
  asServer("select public.arena_raid_doors_known($1) as v", [player]);
const open = async (player: string) => openRaids(await doors(player));
const setXp = (player: string, xp: number) =>
  db.query(
    `insert into public.arena_player_xp(player_id, xp) values ($1, $2)
     on conflict (player_id) do update set xp = excluded.xp`,
    [player, xp],
  );
let runs = 0;
async function clearRaid(player: string, boss: string) {
  const run = `20000000-0000-4000-8000-${String(++runs).padStart(12, "0")}`;
  await db.query(
    `insert into public.arena_raid_runs(id, boss, peril, trait, gilded, party_size, seconds, downs, revives, receipt, result, day)
     values ($1, $2, 3, 'none', false, 1, 300, 1, 0, '{}'::jsonb, 'victory', current_date)`,
    [run, boss],
  );
  await db.query(
    "insert into public.arena_raid_players(run_id, player_id, character) values ($1, $2, 'voltkit')",
    [run, player],
  );
}
const winStage = (player: string, stage: string) =>
  db.query(
    `insert into public.arena_story_stages(player_id, stage_id, chapter_id, stars, best_seconds)
     values ($1, $2, split_part($2, '-', 1), 7, 60)`,
    [player, stage],
  );
const metrics = async (player: string, day: string) => {
  await db.query("select public.arena_ensure_missions($1, $2::date)", [
    player,
    day,
  ]);
  return (
    await db.query<{ metric: string }>(
      `select m.metric from public.arena_mission_progress p
         join public.arena_missions m on m.id = p.mission_id
        where p.player_id = $1 and p.day = $2::date`,
      [player, day],
    )
  ).rows.map((r) => r.metric);
};
const isRaid = (metric: string) =>
  value<boolean>("select public.arena_raid_metric($1) as v", [metric]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  const files = (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  const at = files.indexOf(MIGRATION);
  for (const f of files.slice(0, at)) await db.exec(await sqlOf(f));
  // The players as they are on the day the doors come.
  for (const player of [fresh, second, veteran, late, reader, raider]) {
    await db.query("insert into auth.users values($1, $2)", [
      player,
      { display_name: `P${player.slice(-1)}` },
    ]);
    await db.exec(
      `select set_config('request.jwt.claim.sub','${player}',false);set role authenticated;`,
    );
    await db.query("select public.arena_me()");
    await db.exec("reset role");
  }
  await setXp(second, XP[2]);
  await setXp(veteran, XP[5]);
  await clearRaid(veteran, "grumblecrag");
  for (const f of files.slice(at)) await db.exec(await sqlOf(f));
}, 120_000);
afterAll(() => db.close());

it("names the same Keepers' stages and the same level as the shared rule", async () => {
  const rows = (
    await db.query<{ stage_id: string; boss: string }>(
      "select stage_id, boss from public.arena_keeper_stages()",
    )
  ).rows;
  expect(rows.map((r) => ({ boss: r.boss, stage: r.stage_id }))).toEqual(
    keeperStages(),
  );
  const may = () =>
    value<boolean>("select public.arena_may_raid($1) as v", [fresh]);
  await setXp(fresh, XP[RAIDS_OPEN_LEVEL as 6] - 1);
  expect(await may()).toBe(false);
  await setXp(fresh, XP[RAIDS_OPEN_LEVEL as 6]);
  expect(await may()).toBe(true);
  await setXp(fresh, 0);
});

it("keeps every boss a player had open, and only those", async () => {
  expect(await open(fresh)).toEqual([]);
  expect(await open(second)).toEqual(["grumblecrag"]);
  expect(await open(veteran)).toEqual(RAID_BOSS_ORDER);
});

it("running again gives nobody new a boss", async () => {
  // Level 5 now: open by the old rule, but they came after it.
  await setXp(late, XP[5]);
  await db.exec(await sqlOf(MIGRATION));
  expect(await open(late)).toEqual([]);
  expect(await open(veteran)).toEqual(RAID_BOSS_ORDER);
});

it("keeps what an older app opens after that, and never takes any back", async () => {
  await setXp(raider, XP[2]);
  await keep(raider);
  expect((await doors(raider)).kept).toEqual(["grumblecrag"]);
  await clearRaid(raider, "grumblecrag");
  await keep(raider);
  expect(await open(raider)).toEqual(RAID_BOSS_ORDER);
  await keep(raider);
  expect((await doors(raider)).kept).toEqual(RAID_BOSS_ORDER);
});

it("takes no more by the old rule from a player who has been on 2.0", async () => {
  // New to the game on 2.0, then on an older app after all.
  await known(late);
  await keep(late);
  expect((await doors(late)).kept).toEqual([]);
  // What a veteran had stays.
  await known(veteran);
  await keep(veteran);
  expect(await open(veteran)).toEqual(RAID_BOSS_ORDER);
});

it("a Keeper beaten opens its boss and the Spire's gate, and is no clear", async () => {
  const keeper = keeperStages()[0];
  await winStage(reader, "c1-t1");
  expect(await open(reader)).toEqual([]);
  await winStage(reader, keeper.stage);
  expect(await doors(reader)).toMatchObject({
    clears: {},
    story: [keeper.boss],
    kept: [],
  });
  expect(await open(reader)).toEqual([keeper.boss]);
  const [member] = await asServer<{ story: string[]; clears: object }[]>(
    "select public.arena_spire_start(array[$1]::uuid[]) as v",
    [reader],
  );
  expect(member).toMatchObject({ story: [keeper.boss], clears: {} });
});

const days = Array.from(
  { length: 30 },
  (_, i) => `2027-03-${String(i + 1).padStart(2, "0")}`,
);

it("never gives a raid mission to a player with no boss open", async () => {
  // As every new player is from their first connection on 2.0: their record
  // is settled, with no boss in it.
  await known(fresh);
  expect((await doors(fresh)).kept).toEqual([]);
  let asked = 0;
  for (const day of days) {
    for (const metric of await metrics(fresh, day))
      expect(await isRaid(metric), `${day}: ${metric}`).toBe(false);
    for (const metric of await metrics(veteran, day))
      if (await isRaid(metric)) asked++;
  }
  // The same days do ask whoever can raid.
  expect(asked).toBeGreaterThan(0);
});

it("never changes a mission into a raid for a player with no boss open", async () => {
  await known(fresh);
  const today = await value<string>(
    "select pg_get_functiondef('public.arena_today()'::regprocedure) as v",
  );
  /** Every raid metric the day's five changes of the hard mission bring. */
  const changed = async (player: string, day: string) => {
    const raids: string[] = [];
    await db.exec(
      `create or replace function public.arena_today() returns date
         language sql stable set search_path = '' as $$ select '${day}'::date $$;
       select set_config('request.jwt.claim.sub', '${player}', false);`,
    );
    for (let i = 0; i < 5; i++) {
      try {
        await db.query("select public.arena_reroll_mission(2)");
      } catch (error) {
        // Few hard missions are left without raids: a day can run out.
        if (!/No other mission today/.test(String(error))) throw error;
        break;
      }
      for (const metric of await metrics(player, day))
        if (await isRaid(metric)) raids.push(`${day}: ${metric}`);
    }
    return raids;
  };
  try {
    let asked = 0;
    for (const day of days.slice(0, 10)) {
      expect(await changed(fresh, day)).toEqual([]);
      asked += (await changed(veteran, day)).length;
    }
    expect(asked).toBeGreaterThan(0);
  } finally {
    await db.exec(today);
  }
});

it("knows every mission that only a raid moves", async () => {
  const rows = (
    await db.query<{ id: string; metric: string; raid: boolean }>(
      "select id, metric, public.arena_raid_metric(metric) as raid from public.arena_missions",
    )
  ).rows;
  for (const r of rows)
    if (/raid|boss/.test(`${r.id} ${r.metric}`))
      expect(r.raid, `${r.id} (${r.metric})`).toBe(true);
});

it("keeps browsers away from the server's calls", async () => {
  await db.exec("set role authenticated");
  for (const call of [
    `select public.arena_keep_raids('${fresh}')`,
    `select public.arena_raid_doors_known('${fresh}')`,
    `select public.arena_raid_door_facts('${veteran}')`,
    "select * from public.arena_raid_doors_kept",
  ])
    await expect(db.query(call), call).rejects.toThrow(/permission denied/);
  await db.exec("reset role");
});
