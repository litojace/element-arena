import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, it } from "vitest";
import {
  PLAZA_FISH_PRIZE,
  PLAZA_FISHING,
  type PlazaFishPrize,
} from "../../packages/shared/src/plaza";
import { MYTHIC_SHARDS } from "../../packages/shared/src/shop";
import { fishDb, type FishDb } from "./plaza-fish-db";

// Migration 20261226120000: the prize the game server rolls with a catch
// (PLAZA_FISH_PRIZE) is paid once a catch, within the day's caps.
let f: FishDb;
beforeAll(async () => {
  f = await fishDb();
}, 60_000);
afterAll(async () => f.db.close());

const caught = (
  player: string,
  prize?: PlazaFishPrize,
  receipt: string = randomUUID(),
  character = "voltkit",
) =>
  f.record({
    player,
    kind: "fish",
    ref: "tide-guppy",
    receipt,
    ...(prize ? { prize, character } : {}),
  });
const paid = async (table: string, reason: string, id: string) =>
  (
    await f.admin<{ n: number; s: number }>(
      `select count(*)::int n, coalesce(sum(amount),0)::int s from public.${table} where player_id=$1 and ${table === "arena_xp_ledger" ? "source" : "reason"}=$2`,
      [id, reason],
    )
  )[0];
const coins = (id: string) => paid("arena_coin_ledger", "plaza-fish", id);
const xp = (id: string) => paid("arena_xp_ledger", "plaza-fish", id);
const shards = (id: string) => paid("arena_mythic_shard_ledger", "fish", id);

it("pays XP, coins or a shard with the catch, and says what it paid", async () => {
  const id = await f.player("Prizes");
  const receipt = randomUUID();
  let p = await caught(id, { kind: "coins", amount: 5 }, receipt);
  expect(p.fishPrize).toEqual({ receipt, kind: "coins", amount: 5 });
  expect(await coins(id)).toEqual({ n: 1, s: 5 });
  p = await caught(id, { kind: "xp", amount: 10 });
  expect(p.fishPrize).toMatchObject({ kind: "xp", amount: 10 });
  expect(await xp(id)).toEqual({ n: 1, s: 10 });
  p = await caught(id, { kind: "shard", amount: 1 });
  expect(p.fishPrize).toMatchObject({
    kind: "shard",
    amount: 1,
    champion: "voltkit",
  });
  expect(await shards(id)).toEqual({ n: 1, s: 1 });
  // No prize rolled: nothing in the progress, as apps 1.0 to 1.2 expect.
  p = await caught(id);
  expect(p).not.toHaveProperty("fishPrize");
  expect(p.fishToday).toBe(4);
});

it("changes nothing when the same catch is sent again", async () => {
  const id = await f.player("Twice"),
    receipt = randomUUID();
  const first = await caught(id, { kind: "coins", amount: 25 }, receipt);
  for (let i = 0; i < 3; i++)
    expect(await caught(id, { kind: "coins", amount: 25 }, receipt)).toEqual(
      first,
    );
  // Nor with another prize on it.
  await caught(id, { kind: "shard", amount: 1 }, receipt);
  expect(await coins(id)).toEqual({ n: 1, s: 25 });
  expect((await shards(id)).n).toBe(0);
  expect(first.fishToday).toBe(1);
  expect(first.fishBook).toEqual({ "tide-guppy": 1 });
});

it("holds each kind to its day's cap, and pays no prize past the catches that count", async () => {
  const cap = PLAZA_FISH_PRIZE.perDay,
    most = PLAZA_FISH_PRIZE.most;
  for (const [kind, sum] of [
    ["coins", coins],
    ["xp", xp],
    ["shard", shards],
  ] as const) {
    const id = await f.player(`Cap ${kind}`);
    const over = Math.ceil(cap[kind] / most[kind]) + 2;
    let last;
    for (let i = 0; i < over; i++)
      last = await caught(id, { kind, amount: most[kind] });
    expect((await sum(id)).s, kind).toBe(cap[kind]);
    expect(last, kind).not.toHaveProperty("fishPrize");
  }
  const id = await f.player("Full day");
  for (let i = 0; i < PLAZA_FISHING.perDay; i++) await caught(id);
  const p = await caught(id, { kind: "coins", amount: 5 });
  expect(p.fishToday).toBe(PLAZA_FISHING.perDay);
  expect(p).not.toHaveProperty("fishPrize");
  expect((await coins(id)).n).toBe(0);
});

it("counts the day's shards for the Fish book, and pays the day again only after Pacific midnight", async () => {
  // The database's own clock, moved by hand: day 0 is today.
  await f.admin(`create or replace function public.arena_today() returns date
    language sql stable set search_path = public as $$
      select (now() at time zone 'America/Los_Angeles')::date
        + coalesce(nullif(current_setting('test.days', true), ''), '0')::integer
    $$`);
  const day = (n: number) =>
    f.admin("select set_config('test.days', $1, false)", [String(n)]);
  const id = await f.player("Midnight"),
    max = PLAZA_FISH_PRIZE.perDay.shard,
    shard = { kind: "shard", amount: 1 } as const;
  // Four a day, 1 in 20 catches: the owner's "3-4 mảnh" (26 Dec).
  expect(max).toBe(4);
  expect((await caught(id)).fishShards).toBe(0);
  let late = "";
  for (let i = 1; i <= max; i++) {
    late = randomUUID();
    // Two devices take turns: they are one player here, with one cap.
    const p = await caught(id, shard, late, i % 2 ? "voltkit" : "astrabun");
    expect(p.fishShards).toBe(i);
  }
  expect((await caught(id, shard)).fishShards).toBe(max);
  expect((await shards(id)).s).toBe(max);
  // Past midnight: a new day's shards, but never for yesterday's catch
  // (a claim that was slow, or sent again after a reconnect).
  await day(1);
  const again = await caught(id, shard, late);
  expect(again).toMatchObject({ fishShards: 0, fishToday: 0 });
  expect((await shards(id)).s).toBe(max);
  expect((await caught(id, shard)).fishShards).toBe(1);
  expect((await shards(id)).s).toBe(max + 1);
  await day(0);
});

it("keeps the coins and XP of a day apart too, and pays them again tomorrow", async () => {
  const id = await f.player("Tomorrow");
  for (const [kind, sum] of [
    ["coins", coins],
    ["xp", xp],
  ] as const) {
    const { most, perDay } = PLAZA_FISH_PRIZE;
    await f.admin("select set_config('test.days', '0', false)");
    for (let i = 0; i <= perDay[kind] / most[kind]; i++)
      await caught(id, { kind, amount: most[kind] });
    expect((await sum(id)).s, kind).toBe(perDay[kind]);
    await f.admin("select set_config('test.days', '1', false)");
    await caught(id, { kind, amount: 1 });
    expect((await sum(id)).s, kind).toBe(perDay[kind] + 1);
  }
  await f.admin("select set_config('test.days', '0', false)");
});

it("gives a shard the champion can't take to the fullest bar that can, else as coins", async () => {
  const id = await f.player("Shards");
  const bar = (champion: string, n: number) =>
    f.admin(
      "insert into public.arena_mythic_shards(player_id, champion, shards) values ($1,$2,$3) on conflict (player_id, champion) do update set shards = excluded.shards",
      [id, champion, n],
    );
  await bar("voltkit", MYTHIC_SHARDS.need);
  await bar("astrabun", 40);
  await bar("tidalotl", MYTHIC_SHARDS.need);
  let p = await caught(id, { kind: "shard", amount: 1 });
  expect(p.fishPrize).toMatchObject({ kind: "shard", champion: "astrabun" });
  // Every bar full: coins, and it still used up one of the day's shards.
  await bar("astrabun", MYTHIC_SHARDS.need);
  p = await caught(id, { kind: "shard", amount: 1 });
  expect(p.fishPrize).toMatchObject({
    kind: "coins",
    amount: PLAZA_FISH_PRIZE.shardAsCoins,
  });
  expect(p.fishShards).toBe(2);
  const max = PLAZA_FISH_PRIZE.perDay.shard;
  for (let i = 2; i <= max; i++)
    p = await caught(id, { kind: "shard", amount: 1 });
  expect(p).not.toHaveProperty("fishPrize");
  expect(p.fishShards).toBe(max);
  expect((await coins(id)).s).toBe(PLAZA_FISH_PRIZE.shardAsCoins * (max - 1));
  // Nothing went past a full bar.
  expect((await shards(id)).s).toBe(1);
});

it("refuses a prize bigger than the table's or of a kind it doesn't know, whole", async () => {
  const id = await f.player("Bad"),
    most = PLAZA_FISH_PRIZE.most;
  for (const prize of [
    { kind: "coins", amount: most.coins + 1 },
    { kind: "xp", amount: most.xp + 1 },
    { kind: "shard", amount: most.shard + 1 },
    { kind: "coins", amount: -5 },
    { kind: "gems", amount: 1 },
  ])
    await expect(caught(id, prize as PlazaFishPrize)).rejects.toThrow(
      /Bad fish prize/,
    );
  await expect(
    caught(id, { kind: "coins", amount: 3 }, "not-a-receipt"),
  ).rejects.toThrow(/Bad catch receipt/);
  expect((await coins(id)).n).toBe(0);
  // The table's own prizes all fit.
  for (const row of Object.values(PLAZA_FISH_PRIZE.amount))
    for (const kind of ["shard", "coins", "xp"] as const)
      expect(row[kind]).toBeLessThanOrEqual(most[kind]);
});

it("is the game server's alone: a player can neither record a catch nor pay themselves", async () => {
  const id = await f.player("Cheat");
  await f.db.exec("reset role;set role authenticated");
  for (const call of [
    `arena_plaza_record('{"player":"${id}","kind":"fish","ref":"tide-guppy"}')`,
    `arena_plaza_catch('${id}', '{}', 0, current_date)`,
    `arena_plaza_fish_prize('${id}', '{"kind":"coins","amount":5}', 'voltkit', gen_random_uuid(), current_date)`,
    `arena_fish_titles_grant('${id}', true)`,
    `arena_fish_prize_today('${id}', 'shard', current_date)`,
  ])
    await expect(f.db.query(`select public.${call}`)).rejects.toThrow(
      /permission denied/,
    );
  await expect(
    f.db.query("select * from public.arena_plaza_catches"),
  ).rejects.toThrow(/permission denied/);
});
