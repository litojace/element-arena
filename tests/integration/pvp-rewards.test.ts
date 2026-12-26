import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { COINS, PVP_XP } from "../../packages/shared/src/shop";

// PvP rewards in every mode (migration 20261201120000, docs/pvp-rewards.md):
// against people a win pays 20 coins and 130 XP, a loss 10 and 80, a
// free-for-all loss that took a round 14 and 100 (XP from migration
// 20261206120000, PVP_XP); 15 paid matches a day. Quick Match's stand-in
// bot pays 5 a win under its own cap (20261206130000). Bot matches keep
// 25 XP.
const MIGRATION = "20261201120000_pvp_rewards.sql";
let db: PGlite;
const player = "00000000-0000-4000-8000-000000001201";
const rival = "00000000-0000-4000-8000-000000001202";
let serial = 0;
const today = async () =>
  (await db.query<{ d: string }>("select public.arena_today()::text d")).rows[0]
    .d;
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
const match = async (me: object = {}, them: object = {}) => ({
  id: `pvp-${++serial}`,
  kind: "match",
  day: await today(),
  players: [seat(player, me), seat(rival, { won: true, rounds: 3, ...them })],
});
const record = async (p: object) => {
  await db.exec("reset role;set role service_role");
  await db.query("select public.arena_record_activity($1::jsonb)", [
    JSON.stringify(p),
  ]);
  await db.exec("reset role");
};
const pvpCoins = async (pid = player) =>
  (
    await db.query<{ amount: number }>(
      "select amount from public.arena_coin_ledger where player_id=$1 and reason='pvp' order by id",
      [pid],
    )
  ).rows.map((r) => r.amount);
const matchXp = async (pid = player) =>
  (
    await db.query<{ amount: number }>(
      "select amount from public.arena_xp_ledger where player_id=$1 and source='match' order by created_at, ref",
      [pid],
    )
  ).rows.map((r) => r.amount);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile(`supabase/migrations/${f}`, "utf8"));
  for (const id of [player, rival]) {
    await db.query("insert into auth.users values($1,$2)", [
      id,
      { display_name: "PvP tester" },
    ]);
    await db.exec(
      `select set_config('request.jwt.claim.sub','${id}',false);set role authenticated`,
    );
    await db.query("select public.arena_me()");
    await db.exec("reset role");
  }
}, 120000);
beforeEach(async () => db.exec("begin"));
afterEach(async () => db.exec("rollback;reset role"));
afterAll(async () => db.close());

it("matches the shared numbers the client shows", async () => {
  const v = async (sql: string) =>
    (await db.query<{ v: number }>(`select ${sql} v`)).rows[0].v;
  expect(await v("public.arena_pvp_coins(true,'duel','3')")).toBe(COINS.pvpWin);
  expect(await v("public.arena_pvp_coins(false,'duel','2')")).toBe(
    COINS.pvpLoss,
  );
  expect(await v("public.arena_pvp_coins(false,'ffa','1')")).toBe(
    COINS.pvpFfaRound,
  );
  expect(await v("public.arena_pvp_paid_per_day()")).toBe(
    COINS.pvpMatchesPaidPerDay,
  );
  expect(await v("public.arena_pvp_xp(true,'teams','3')")).toBe(PVP_XP.win);
  expect(await v("public.arena_pvp_xp(false,'teams','2')")).toBe(PVP_XP.loss);
  expect(await v("public.arena_pvp_xp(false,'ffa','2')")).toBe(PVP_XP.ffaRound);
});

it("a duel pays the winner 20 coins and PVP_XP.win, the loser 10 and PVP_XP.loss, once", async () => {
  const m = await match();
  await record(m);
  await record(m);
  expect(await pvpCoins(rival)).toEqual([20]);
  expect(await pvpCoins()).toEqual([10]);
  expect(await matchXp(rival)).toEqual([PVP_XP.win]);
  expect(await matchXp()).toEqual([PVP_XP.loss]);
});

it("2v2 pays both sides the same as a duel, round wins or not", async () => {
  await record(await match({ mode: "teams", rounds: 2 }, { mode: "teams" }));
  expect(await pvpCoins()).toEqual([10]);
  expect(await pvpCoins(rival)).toEqual([20]);
});

it("a free-for-all loss pays more when it took a round", async () => {
  await record(await match({ mode: "ffa", rounds: 0 }, { mode: "ffa" }));
  await record(await match({ mode: "ffa", rounds: 2 }, { mode: "ffa" }));
  expect(await pvpCoins()).toEqual([10, 14]);
  expect(await matchXp()).toEqual([PVP_XP.loss, PVP_XP.ffaRound]);
  expect(await pvpCoins(rival)).toEqual([20, 20]);
});

it("a receipt without round wins, or with nonsense, pays a plain loss", async () => {
  await record(
    await match({ mode: "ffa", rounds: undefined }, { mode: "ffa" }),
  );
  await record(await match({ mode: "ffa", rounds: "lots" }, { mode: "ffa" }));
  await record(await match({ mode: "ffa", rounds: -3 }, { mode: "ffa" }));
  expect(await pvpCoins()).toEqual([10, 10, 10]);
});

it("pays 15 matches a day, then still records XP and missions", async () => {
  for (let i = 0; i < 17; i++) await record(await match());
  expect(await pvpCoins()).toHaveLength(15);
  expect(await matchXp()).toHaveLength(17);
});

it("Quick Match's stand-in bot pays 5 a win under its own cap, not the PvP one", async () => {
  // Migration 20261206130000: it used to use up the 15 paid matches.
  const bot = async () => ({
    id: `quick-${++serial}`,
    kind: "match",
    day: await today(),
    players: [
      seat(player, {
        won: true,
        vsPeople: false,
        botLevel: "normal",
        quick: "bot",
      }),
    ],
  });
  for (let i = 0; i < COINS.quickBotPerDay + 2; i++) await record(await bot());
  const quick = (
    await db.query<{ amount: number }>(
      "select amount from public.arena_coin_ledger where player_id=$1 and reason='quick-bot'",
      [player],
    )
  ).rows.map((r) => r.amount);
  expect(quick).toEqual(Array(COINS.quickBotPerDay).fill(COINS.quickBotWin));
  // Matches against people still pay all 15.
  for (let i = 0; i < 16; i++) await record(await match());
  expect(await pvpCoins()).toHaveLength(COINS.pvpMatchesPaidPerDay);
});

it("bot matches keep 25 XP and no coins from the menu", async () => {
  await record({
    id: `bot-${++serial}`,
    kind: "match",
    day: await today(),
    players: [seat(player, { won: true, vsPeople: false, botLevel: "hard" })],
  });
  expect(await pvpCoins()).toEqual([]);
  expect(await matchXp()).toEqual([PVP_XP.bot]);
});

it("short, idle and abandoned matches pay nothing", async () => {
  await record(await match({ activeSeconds: 19 }, { activeSeconds: 19 }));
  await record(await match({ participated: false }));
  await record(await match({ abandoned: true }));
  expect(await pvpCoins()).toEqual([]);
  expect(await matchXp()).toEqual([]);
});

it("is safe to run again", async () => {
  await db.exec(await readFile(`supabase/migrations/${MIGRATION}`, "utf8"));
  await record(await match());
  expect(await pvpCoins()).toEqual([10]);
});
