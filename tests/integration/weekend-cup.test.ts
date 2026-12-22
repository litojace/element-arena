import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import {
  WEEKEND_CUP,
  cupWeek,
  weekendCup,
} from "../../packages/shared/src/weekend-cup";
import { titleTier } from "../../packages/shared/src/title-tier";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";

// The Weekend Cup (migration 20261204120000, docs/weekend-cup.md): matches
// against people in a weekend's Golden Hours score (win 3, loss 1), two
// accounts count 3 matches together a weekend, and the table pays once
// Sunday's Golden Hour is over.
let db: PGlite;
const ids = Array.from(
  { length: 8 },
  (_, i) => `00000000-0000-4000-8000-00000000180${i}`,
);
const [ana, bo, cy, dee, eli, fay, gus, hal] = ids;
const NAMES = ["Ana", "Bo", "Cy", "Dee", "Eli", "Fay", "Gus", "Hal"];
let serial = 0;

// Saturday 5 Dec 2026, 7 PM Pacific (PST, UTC-8): Golden Hour.
const SAT_7PM = "2026-12-06T03:00:00Z";
// The same Saturday at 5 PM: not yet.
const SAT_5PM = "2026-12-06T01:00:00Z";
// Sunday 6 Dec at 8:30 PM: the weekend's last Golden Hour.
const SUN_830PM = "2026-12-07T04:30:00Z";
// Saturday 5 Jan 2030, 7 PM Pacific: a weekend that hasn't ended.
const LATER_SAT = "2030-01-06T03:00:00Z";

const seat = (accountId: string, won: boolean, fields: object = {}) => ({
  accountId,
  character: "voltkit",
  won,
  vsPeople: true,
  botLevel: null,
  mode: "duel",
  activeSeconds: 100,
  participated: true,
  abandoned: false,
  ...fields,
});
const match = (players: object[], id = `match:cup-${++serial}`) => ({
  id,
  kind: "match",
  day: "2026-12-05",
  players,
});
/** A duel `winner` won against `loser`, at `at`. */
const duel = (winner: string, loser: string, at = SAT_7PM, fields = {}) =>
  step(match([seat(winner, true, fields), seat(loser, false, fields)]), at);
const step = async (p: object, at: string) =>
  db.query("select public.arena_cup_step($1::jsonb, $2::timestamptz)", [
    JSON.stringify(p),
    at,
  ]);
const points = async (id: string, week = "2026-12-04") =>
  (
    await db.query<{ p: number; n: number }>(
      "select coalesce(sum(points),0)::int p, count(*)::int n from public.arena_cup_seats where week=$1 and player_id=$2",
      [week, id],
    )
  ).rows[0];
const as = async (id: string) =>
  db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',true);set local role authenticated`,
  );
const coins = async (id: string) =>
  (
    await db.query<{ amount: number }>(
      "select amount from public.arena_coin_ledger where player_id=$1 and reason='cup' order by id",
      [id],
    )
  ).rows.map((r) => r.amount);
const champion = async (id: string) =>
  (
    await db.query(
      "select 1 from public.arena_player_titles p join public.arena_titles t on t.id=p.title_id where p.player_id=$1 and t.name=$2",
      [id, WEEKEND_CUP.title],
    )
  ).rows.length > 0;
const frames = async (id: string) =>
  (
    await db.query<{ n: number }>(
      "select count(*)::int n from public.arena_owned_items where player_id=$1 and item_id=$2",
      [id, WEEKEND_CUP.frame],
    )
  ).rows[0].n;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile(`supabase/migrations/${f}`, "utf8"));
  for (const [i, id] of ids.entries()) {
    await db.query("insert into auth.users values($1,$2)", [
      id,
      { display_name: NAMES[i] },
    ]);
    await db.exec(
      `select set_config('request.jwt.claim.sub','${id}',false);set role authenticated`,
    );
    await db.query("select public.arena_me()");
    await db.exec("reset role");
    // Level 6 and up, except Fay (a fresh account).
    if (id !== fay)
      await db.query(
        "insert into public.arena_player_xp(player_id, xp) values ($1, public.arena_level_threshold(8))",
        [id],
      );
  }
}, 120000);
beforeEach(async () => db.exec("begin"));
afterEach(async () => db.exec("rollback;reset role"));
afterAll(async () => db.close());

it("uses the numbers the client shows", async () => {
  const rule = async (k: string) =>
    (await db.query<{ v: number }>("select public.arena_cup_rule($1) v", [k]))
      .rows[0].v;
  expect(await rule("win")).toBe(WEEKEND_CUP.win);
  expect(await rule("loss")).toBe(WEEKEND_CUP.loss);
  expect(await rule("pairCap")).toBe(WEEKEND_CUP.pairCap);
  expect(await rule("maxMatches")).toBe(WEEKEND_CUP.maxMatches);
  expect(await rule("minMatches")).toBe(WEEKEND_CUP.minMatches);
  expect(await rule("level")).toBe(WEEKEND_CUP.level);
  expect([
    await rule("coins1"),
    await rule("coins2"),
    await rule("coins3"),
  ]).toEqual(WEEKEND_CUP.coins);
  expect(await rule("coinsRest")).toBe(WEEKEND_CUP.coinsRest);
  expect([
    await rule("shards1"),
    await rule("shards2"),
    await rule("shards3"),
  ]).toEqual(WEEKEND_CUP.shards);
  expect(await rule("shown")).toBe(WEEKEND_CUP.shown);
  expect(titleTier(WEEKEND_CUP.title)).toBe("epic");
  // The winner's frame: a reward-only row, never on sale, Legendary.
  const frame = await db.query(
    "select slot, rarity, price, active, collection from public.arena_shop_items where id=$1",
    [WEEKEND_CUP.frame],
  );
  expect(frame.rows).toEqual([
    {
      slot: "frame",
      rarity: "legendary",
      price: 0,
      active: false,
      collection: null,
    },
  ]);
  expect(cosmeticTier(WEEKEND_CUP.frame)).toBe("legendary");
});

it("names each weekend by its Friday, as the client does", async () => {
  for (const at of [
    "2026-12-04T10:00:00Z", // Fri 2 AM PT: this weekend
    SAT_7PM,
    SUN_830PM,
    "2026-12-07T09:00:00Z", // Mon 1 AM PT: the next
    "2026-12-10T20:00:00Z", // Thu
    "2026-03-08T19:00:00Z", // the Sunday clocks go forward
    "2026-11-01T22:00:00Z", // the Sunday clocks go back
  ]) {
    const db1 = (
      await db.query<{ w: string }>(
        "select public.arena_cup_week($1::timestamptz)::text w",
        [at],
      )
    ).rows[0].w;
    expect(db1, at).toBe(cupWeek(Date.parse(at)));
    const ends = (
      await db.query<{ e: string }>(
        "select extract(epoch from public.arena_cup_ends($1::date))::bigint::text e",
        [db1],
      )
    ).rows[0].e;
    expect(Number(ends) * 1000, at).toBe(weekendCup(Date.parse(at)).endsAt);
  }
});

it("scores matches against people in Golden Hour only: a win 3, a loss 1", async () => {
  await duel(ana, bo);
  await duel(ana, bo, SAT_5PM);
  expect(await points(ana)).toEqual({ p: 3, n: 1 });
  expect(await points(bo)).toEqual({ p: 1, n: 1 });
  // The same receipt twice scores once.
  const again = match([seat(cy, true), seat(dee, false)], "match:twice");
  await step(again, SAT_7PM);
  await step(again, SAT_7PM);
  expect(await points(cy)).toEqual({ p: 3, n: 1 });
});

it("skips bots, short matches, leavers, suspended and new accounts", async () => {
  await duel(ana, bo, SAT_7PM, { vsPeople: false });
  await duel(ana, bo, SAT_7PM, { activeSeconds: 12 });
  await step(
    match([seat(ana, true), seat(bo, false, { abandoned: true })]),
    SAT_7PM,
  );
  expect(await points(ana)).toEqual({ p: 0, n: 0 });
  // A fresh account (under level 6) scores nothing; their opponent does.
  await duel(cy, fay);
  expect(await points(fay)).toEqual({ p: 0, n: 0 });
  expect(await points(cy)).toEqual({ p: 3, n: 1 });
  await db.query(
    "update public.arena_profiles set suspended=true where id=$1",
    [dee],
  );
  await duel(dee, eli);
  expect(await points(dee)).toEqual({ p: 0, n: 0 });
});

it("counts 3 matches a weekend between two accounts, and 15 in all", async () => {
  for (let i = 0; i < 5; i++) await duel(ana, bo);
  expect(await points(ana)).toEqual({ p: 9, n: 3 });
  expect(await points(bo)).toEqual({ p: 3, n: 3 });
  // A new opponent still counts.
  await duel(ana, cy);
  expect(await points(ana)).toEqual({ p: 12, n: 4 });
  // Next weekend starts again.
  await duel(ana, bo, "2026-12-12T03:00:00Z");
  expect(await points(ana, "2026-12-11")).toEqual({ p: 3, n: 1 });
  // Free-for-all: everyone is an opponent, so a fresh one is enough.
  await step(
    match([
      seat(ana, true, { mode: "ffa" }),
      seat(bo, false, { mode: "ffa" }),
      seat(cy, false, { mode: "ffa" }),
      seat(dee, false, { mode: "ffa" }),
    ]),
    SAT_7PM,
  );
  expect(await points(ana)).toEqual({ p: 15, n: 5 });
  // Bo lost the free-for-all to Ana (met 3 times) but Cy and Dee are fresh.
  expect(await points(bo)).toEqual({ p: 4, n: 4 });
});

it("counts 15 matches a weekend at most", async () => {
  for (const other of [bo, cy, dee, eli, gus, hal])
    for (let i = 0; i < 3; i++) await duel(ana, other);
  expect(await points(ana)).toEqual({
    p: WEEKEND_CUP.maxMatches * WEEKEND_CUP.win,
    n: WEEKEND_CUP.maxMatches,
  });
});

it("pays the table once the weekend is over, once", async () => {
  // Ana 3 wins (9), Bo 2 wins 1 loss (7), Cy 3 losses (3), Dee 2 matches.
  await duel(ana, bo, LATER_SAT);
  await duel(ana, cy, LATER_SAT);
  await duel(ana, cy, LATER_SAT);
  await duel(bo, cy, LATER_SAT);
  await duel(bo, dee, LATER_SAT);
  await duel(eli, dee, LATER_SAT);
  // Before it ends: nothing.
  await db.query("select public.arena_cup_settle()");
  expect(await coins(ana)).toEqual([]);
  // Move the matches to a weekend that is over.
  await db.query("update public.arena_cup_seats set week = '2026-11-27'");
  await db.query("select public.arena_cup_settle()");
  await db.query("select public.arena_cup_settle()");
  expect(await coins(ana)).toEqual([600]);
  expect(await coins(bo)).toEqual([400]);
  expect(await coins(cy)).toEqual([250]);
  expect(await coins(dee)).toEqual([]); // 2 matches: not placed
  expect(await champion(ana)).toBe(true);
  expect(await champion(bo)).toBe(false);
  // The winner's frame, and only theirs.
  expect(await frames(ana)).toBe(1);
  expect(await frames(bo)).toBe(0);
  expect(await frames(cy)).toBe(0);
  const shards = await db.query<{ amount: number }>(
    "select amount from public.arena_mythic_shard_ledger where player_id=$1 and reason='cup'",
    [ana],
  );
  expect(shards.rows.map((r) => r.amount)).toEqual([30]);

  // Ranks → Cup: last weekend's winner and your prize; no account ids.
  await as(bo);
  const board = (
    await db.query<{ v: Record<string, unknown> }>(
      "select public.arena_weekend_cup() v",
    )
  ).rows[0].v;
  await db.exec("reset role");
  expect(board.last).toEqual({
    week: "2026-11-27",
    winner: "Ana",
    mine: { place: 2, coins: 400, shards: 20 },
  });
  expect(JSON.stringify(board)).not.toContain(ana);
});

it("pays everyone else who qualified, and gives a second win's frame once", async () => {
  // Ana wins a weekend that is over: 4 placed players, Dee 4th.
  await duel(ana, bo, LATER_SAT);
  await duel(ana, cy, LATER_SAT);
  await duel(ana, dee, LATER_SAT);
  await duel(bo, cy, LATER_SAT);
  await duel(bo, dee, LATER_SAT);
  await duel(cy, dee, LATER_SAT);
  await db.query("update public.arena_cup_seats set week = '2026-11-20'");
  await db.query("select public.arena_cup_settle()");
  expect(await coins(dee)).toEqual([WEEKEND_CUP.coinsRest]);
  expect(await frames(ana)).toBe(1);
  // She wins the next weekend as well: coins and shards again, no second frame.
  await duel(ana, bo, LATER_SAT);
  await duel(ana, cy, LATER_SAT);
  await duel(ana, dee, LATER_SAT);
  await db.query(
    "update public.arena_cup_seats set week = '2026-11-27' where week <> '2026-11-20'",
  );
  await db.query("select public.arena_cup_settle()");
  expect(await coins(ana)).toEqual([600, 600]);
  expect(await frames(ana)).toBe(1);
  // The Shop never sells it.
  await as(ana);
  await expect(
    db.query("select public.arena_buy_item($1)", [WEEKEND_CUP.frame]),
  ).rejects.toThrow(/not for sale/);
});

it("shows the table to players and the economy's points", async () => {
  await duel(ana, bo);
  await duel(ana, cy);
  await duel(ana, cy);
  await duel(dee, ana);
  // Move them to the current weekend, as if played now.
  await db.query(
    "update public.arena_cup_seats set week = public.arena_cup_week()",
  );
  await as(ana);
  const board = (
    await db.query<{
      v: {
        rows: { name: string; place: number | null; me: boolean }[];
        me: unknown;
      };
    }>("select public.arena_weekend_cup() v")
  ).rows[0].v;
  const economy = (
    await db.query<{ v: { cup: { points: number; matches: number } } }>(
      "select public.arena_economy() v",
    )
  ).rows[0].v;
  await db.exec("reset role");
  expect(board.rows[0]).toMatchObject({ name: "Ana", place: 1, me: true });
  // Under 3 matches: listed after the placed, without a place.
  expect(board.rows.slice(1).every((r) => r.place === null)).toBe(true);
  expect(board.me).toEqual({ place: 1, points: 10, wins: 3, matches: 4 });
  expect(economy.cup).toMatchObject({ points: 10, matches: 4 });
  // Players can't score or pay themselves.
  await as(ana);
  await expect(db.query("select public.arena_cup_settle()")).rejects.toThrow(
    /permission denied/,
  );
  await db.exec("rollback;begin");
  await as(ana);
  await expect(
    db.query("select public.arena_cup_step('{}'::jsonb, now())"),
  ).rejects.toThrow(/permission denied/);
});

it("scores through a match receipt while Golden Hour is on", async () => {
  // The receipt path (arena_record_activity → streak step → Cup) uses now().
  const on = (
    await db.query<{ v: boolean }>("select public.arena_golden_hour() v")
  ).rows[0].v;
  await db.exec("set role service_role");
  await db.query("select public.arena_record_activity($1::jsonb)", [
    JSON.stringify({
      ...match([seat(ana, true), seat(bo, false)]),
      day: (
        await db.query<{ d: string }>("select public.arena_today()::text d")
      ).rows[0].d,
    }),
  ]);
  await db.exec("reset role");
  const got = await db.query<{ n: number }>(
    "select count(*)::int n from public.arena_cup_seats where player_id=$1",
    [ana],
  );
  expect(got.rows[0].n).toBe(on ? 1 : 0);
});
