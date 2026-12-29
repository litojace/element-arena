import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { addDays } from "../../packages/shared/src/pacific-week";
import {
  SPIRE_WEEKLY_PRIZES,
  SPIRE_WEEKLY_REWARDS,
  spireWeekly,
  type SpireWeeklyClaim,
  type SpireWeeklyProgress,
} from "../../packages/shared/src/spire-weekly";

// The Spire's weekly challenge in the database (migration 20261231090000):
// each place pays an account once a week whatever the difficulty, a week
// counts to its Pacific end, and weeks finished add up to the prizes.
const MIGRATION = "20261231090000_spire_weekly.sql";
let db: PGlite;
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(0x9200 + n).padStart(12, "0")}`;
const [solo, friend, late, veteran, regular, barred, idle] = [
  1, 2, 3, 4, 5, 6, 7,
].map(id);
const week = spireWeekly().week;

const one = async <T>(sql: string, args: unknown[] = []) =>
  (await db.query<{ v: T }>(sql, args)).rows[0]?.v;
let runs = 0;
const newRun = () =>
  `20000000-0000-4000-8000-${String(++runs).padStart(12, "0")}`;
interface Clear {
  run?: string;
  week?: string;
  difficulty?: string;
  character?: string;
}
/** One cleared floor, as the game server records it. */
async function clear(place: number, players: string[], o: Clear = {}) {
  const receipt = {
    runId: o.run ?? newRun(),
    week: o.week ?? week,
    difficulty: o.difficulty ?? "normal",
    place,
    partySize: Math.min(4, Math.max(1, players.length)),
    seconds: 90 * place,
    players: players.map((accountId) => ({
      accountId,
      character: o.character ?? "terradon",
    })),
  };
  await db.exec("set role service_role");
  try {
    return (await one<{ claims: SpireWeeklyClaim[] }>(
      "select public.arena_record_spire_weekly($1::jsonb) as v",
      [JSON.stringify(receipt)],
    ))!.claims;
  } finally {
    await db.exec("reset role");
  }
}
const coins = (player: string) =>
  one<number>(
    "select coalesce(sum(amount),0)::int as v from public.arena_coin_ledger where player_id=$1 and reason='spire-weekly'",
    [player],
  );
const shards = (player: string) =>
  one<number>(
    "select coalesce(sum(shards),0)::int as v from public.arena_mythic_shards where player_id=$1",
    [player],
  );
const as = (player: string) =>
  db.exec(
    `select set_config('request.jwt.claim.sub','${player}',false);set role authenticated;`,
  );
async function progress(player: string) {
  await as(player);
  const v = await one<{ weekly: SpireWeeklyProgress }>(
    "select public.arena_spire_progress() as v",
  );
  await db.exec("reset role");
  return v!.weekly;
}
/** Earlier weeks finished, as if played then. */
const finished = async (player: string, weeks: number) => {
  for (let i = 1; i <= weeks; i++)
    await db.query(
      `insert into public.arena_spire_weekly_claims(player_id,week,place,difficulty,run_id,party_size,seconds)
       values ($1,$2,5,'normal',$3,1,400)`,
      [player, addDays(week, -14 * i), newRun()],
    );
};

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  for (const player of [solo, friend, late, veteran, regular, barred, idle]) {
    await db.query("insert into auth.users values($1,$2)", [
      player,
      JSON.stringify({ display_name: `P${player.slice(-2)}` }),
    ]);
    await as(player);
    await db.exec("select public.arena_me();reset role;");
  }
}, 120000);
afterAll(async () => db.close());

it("pays and gives what the shared lists say", async () => {
  const rewards = await db.query(
    "select place, coins, shards from public.arena_spire_weekly_rewards order by place",
  );
  expect(rewards.rows).toEqual(SPIRE_WEEKLY_REWARDS);
  // A prize is in the database only once its art is in the game.
  const prizes = await db.query(
    "select weeks, kind, item from public.arena_spire_weekly_prizes order by weeks, item",
  );
  expect(prizes.rows).toEqual(
    SPIRE_WEEKLY_PRIZES.filter((p) => p.drawn).map(({ weeks, kind, item }) => ({
      weeks,
      kind,
      item,
    })),
  );
});

it("counts weeks as the game does, clock changes and years included", async () => {
  const from = Date.UTC(2026, 0, 1);
  // Every 7 hours for 15 months: both sides of every Monday, both changes.
  const at = Array.from({ length: 1580 }, (_, i) =>
    new Date(from + i * 7 * 3_600_000).toISOString(),
  );
  const rows = (
    await db.query<{ at: string; v: string }>(
      "select a as at, public.arena_spire_week(a::timestamptz)::text as v from unnest($1::text[]) a",
      [at],
    )
  ).rows;
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
  });
  for (const r of rows)
    expect(r.v, r.at).toBe(spireWeekly(day.format(new Date(r.at))).week);
});

it("pays each place once, and tells the player where they are", async () => {
  expect(await progress(solo)).toEqual({
    week,
    places: [],
    hard: false,
    weeks: 0,
    hardWeeks: 0,
  });
  const run = newRun();
  const paid = [];
  for (let place = 1; place <= 5; place++)
    paid.push((await clear(place, [solo], { run }))[0]);
  expect(paid.map((c) => [c.coins, c.shards, c.weeks])).toEqual([
    [0, 0, 0],
    [30, 0, 0],
    [0, 0, 0],
    [40, 0, 0],
    [80, 15, 1],
  ]);
  expect(paid[4]).toMatchObject({ champion: "terradon", mark: false });
  // The same receipt again, and the whole challenge again: nothing more.
  expect((await clear(5, [solo], { run }))[0]).toMatchObject({
    coins: 0,
    shards: 0,
    weeks: 1,
  });
  await clear(5, [solo]);
  expect([await coins(solo), await shards(solo)]).toEqual([150, 15]);
  expect(await progress(solo)).toMatchObject({
    places: [1, 2, 3, 4, 5],
    weeks: 1,
  });
});

it("gives a mark for Hard and no second prize", async () => {
  expect((await clear(5, [solo], { difficulty: "hard" }))[0]).toMatchObject({
    coins: 0,
    shards: 0,
    mark: true,
    weeks: 1,
  });
  expect((await clear(5, [solo], { difficulty: "hard" }))[0].mark).toBe(false);
  expect(await progress(solo)).toMatchObject({ hard: true, hardWeeks: 1 });
  expect(await coins(solo)).toBe(150);
  // Hard first is paid the same.
  expect((await clear(5, [friend], { difficulty: "hard" }))[0]).toMatchObject({
    coins: 150,
    shards: 15,
    mark: true,
  });
});

it("pays what an earlier save lost, with the next one", async () => {
  // Floor 2's save never arrived.
  expect((await clear(4, [late]))[0].coins).toBe(70);
  expect((await progress(late)).places).toEqual([1, 2, 3, 4]);
});

it("pays a party each for themselves", async () => {
  const claims = await clear(5, [solo, late]);
  expect(claims.map((c) => [c.accountId, c.coins])).toEqual([
    [solo, 0],
    [late, 80],
  ]);
});

it("counts a week to its end and a challenge under way a little past it", async () => {
  const counts = (at: string, w = "2026-12-28") =>
    one<boolean>(
      "select public.arena_spire_week_counts($1::date, $2::timestamptz) as v",
      [w, at],
    );
  expect(await counts("2026-12-28T07:59:00Z")).toBe(false);
  expect(await counts("2026-12-28T08:00:00Z")).toBe(true);
  expect(await counts("2027-01-04T07:59:00Z")).toBe(true);
  expect(await counts("2027-01-04T09:30:00Z")).toBe(true);
  expect(await counts("2027-01-04T10:01:00Z")).toBe(false);
  // The new week counts from its first minute.
  expect(await counts("2027-01-04T08:00:00Z", "2027-01-04")).toBe(true);
  for (const wrong of [addDays(week, 7), addDays(week, -14), addDays(week, 1)])
    await expect(clear(5, [idle], { week: wrong })).rejects.toThrow(/week/);
  expect(await coins(idle)).toBe(0);
});

it("gives the title at four weeks, in a row or not, once", async () => {
  const [title] = SPIRE_WEEKLY_PRIZES;
  await finished(regular, title.weeks - 2);
  expect((await clear(4, [regular]))[0].titles).toEqual([]);
  expect((await clear(5, [regular]))[0]).toMatchObject({
    titles: [],
    weeks: title.weeks - 1,
  });
  await finished(veteran, title.weeks - 1);
  expect((await clear(5, [veteran]))[0]).toMatchObject({
    titles: [title.item],
    weeks: title.weeks,
  });
  expect((await clear(5, [veteran]))[0].titles).toEqual([]);
  // A prize added later reaches whoever has the weeks, once.
  await db.exec("delete from public.arena_player_titles");
  await db.exec("select public.arena_spire_weekly_give_all()");
  await db.exec("select public.arena_spire_weekly_give_all()");
  const owners = await db.query(
    "select player_id from public.arena_player_titles",
  );
  expect(owners.rows).toEqual([{ player_id: veteran }]);
});

it("sends shards to a bar that can take them, or gives none", async () => {
  const [played, ...others] = [
    "terradon",
    ...FIGHTER_IDS.filter((f) => f !== "terradon"),
  ];
  const own = (player: string, champions: readonly string[]) =>
    db.query(
      `insert into public.arena_owned_items(player_id,item_id)
       select $1, i.id from public.arena_shop_items i
        where i.kind='champion' and i.rarity='mythical' and i.active and i.champion = any($2)
       on conflict do nothing`,
      [player, champions],
    );
  // The champion played is done: the fullest other bar.
  await own(idle, [played]);
  await db.query(
    "insert into public.arena_mythic_shards(player_id,champion,shards) values ($1,$2,300),($1,$3,40)",
    [idle, others[0], others[1]],
  );
  expect((await clear(5, [idle]))[0]).toMatchObject({
    shards: 15,
    champion: others[0],
  });
  // Every Mythic owned: the coins alone.
  await db.exec(
    `delete from public.arena_spire_weekly_claims where player_id='${idle}';
     delete from public.arena_mythic_shard_ledger where player_id='${idle}'`,
  );
  await own(idle, FIGHTER_IDS);
  const [claim] = await clear(5, [idle]);
  expect(claim.shards).toBe(0);
  expect(claim).not.toHaveProperty("champion");
});

it("pays no suspended account and takes no receipt from a player", async () => {
  await db.query(
    "update public.arena_profiles set suspended=true where id=$1",
    [barred],
  );
  expect(await clear(5, [barred])).toEqual([]);
  expect(await coins(barred)).toBe(0);
  await as(solo);
  await expect(
    db.query("select public.arena_record_spire_weekly('{}'::jsonb)"),
  ).rejects.toThrow(/permission denied/);
  await expect(
    db.query("select * from public.arena_spire_weekly_claims"),
  ).rejects.toThrow(/permission denied/);
  await db.exec("reset role");
});

it("refuses a receipt that makes no sense", async () => {
  await expect(clear(6, [solo])).rejects.toThrow(/Invalid/);
  await expect(clear(1, [solo], { difficulty: "easy" })).rejects.toThrow(
    /Invalid/,
  );
  await expect(clear(1, [])).rejects.toThrow(/party/);
});

it("is safe to run again", async () => {
  const before = await coins(solo);
  await db.exec(await readFile("supabase/migrations/" + MIGRATION, "utf8"));
  expect(await coins(solo)).toBe(before);
  expect((await progress(solo)).weeks).toBe(1);
});
