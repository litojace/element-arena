import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import {
  reportFinishedMatch,
  type AccountProvider,
} from "../../apps/server/src/accounts";
import type { MatchSummary } from "../../packages/shared/src/accounts";

// Match reports come from the game server (migration 20261206100000,
// docs/rewards-audit.md 6.1): arena_report_match_for takes the player the
// service role names and the summary the server built; signed-in players
// can call neither it nor, from migration 20261206110000, the old
// arena_report_match.
let db: PGlite;
const ana = "00000000-0000-4000-8000-000000001601";
const bo = "00000000-0000-4000-8000-000000001602";
let serial = 0;
const duel = (b: string | null = bo): MatchSummary => ({
  v: 1,
  mode: "duel",
  arena: "classic",
  bot: b ? null : "normal",
  winnerTeam: 0,
  rounds: [0, 0],
  players: [
    {
      account: ana,
      name: "A",
      character: "voltkit",
      team: 0,
      dealt: 900,
      kos: 2,
      combos: 1,
    },
    {
      account: b,
      name: "B",
      character: "tidefin",
      team: 1,
      dealt: 400,
      kos: 0,
      combos: 0,
    },
  ],
});
const as = (id: string) =>
  db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated`,
  );
const asServer = async <T>(sql: string, args: unknown[] = []) => {
  await db.exec(
    "reset role;select set_config('request.jwt.claim.sub','',false);set role service_role",
  );
  const r = await db.query<{ v: T }>(sql, args);
  await db.exec("reset role");
  return r.rows[0]?.v as T;
};
type Report = {
  confirmed: boolean;
  records: { id: string; wins: number; losses: number }[];
};
const reportFor = (player: string, id: string, summary: MatchSummary) =>
  asServer<Report>(
    "select public.arena_report_match_for($1,$2,$3::jsonb) as v",
    [player, id, JSON.stringify(summary)],
  );
const players = async (id: string) =>
  (
    await db.query<{ player_id: string }>(
      "select player_id from public.arena_match_players where match_id=$1 order by player_id",
      [id],
    )
  ).rows.map((r) => r.player_id);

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
      { display_name: "Report tester" },
    ]);
    await as(id);
    await db.query("select public.arena_me()");
    await db.exec("reset role");
  }
}, 120000);
beforeEach(async () => db.exec("begin"));
afterEach(async () => db.exec("rollback;reset role"));
afterAll(async () => db.close());

it("signed-in players can't report a match for anyone", async () => {
  await as(ana);
  await expect(
    db.query("select public.arena_report_match_for($1,$2,$3::jsonb)", [
      ana,
      `match-${++serial}-forged`,
      JSON.stringify(duel(null)),
    ]),
  ).rejects.toThrow(/permission denied/);
  await db.exec("rollback;begin");
  await as(ana);
  await expect(
    db.query("select public.arena_records_for($1,$2)", [ana, [bo]]),
  ).rejects.toThrow(/permission denied/);
});

it("the server reports a bot match for its player", async () => {
  const id = `match-${++serial}-bot`;
  const r = await reportFor(ana, id, duel(null));
  expect(r.confirmed).toBe(true);
  expect(await players(id)).toEqual([ana]);
  // A player who wasn't in it can't be named.
  await expect(
    reportFor(bo, `match-${++serial}-bot`, duel(null)),
  ).rejects.toThrow(/did not play/);
});

it("a match against people needs both players' reports, each with their own records", async () => {
  const id = `match-${++serial}-pvp`;
  expect((await reportFor(ana, id, duel())).confirmed).toBe(false);
  const b = await reportFor(bo, id, duel());
  expect(b.confirmed).toBe(true);
  expect(b.records).toEqual([
    expect.objectContaining({ id: ana, wins: 0, losses: 1 }),
  ]);
  const a = await reportFor(ana, id, duel());
  expect(a.records).toEqual([
    expect.objectContaining({ id: bo, wins: 1, losses: 0 }),
  ]);
  expect(await players(id)).toEqual([ana, bo]);
});

it("step 2: signed-in players can't call the old entry point either", async () => {
  // Migration 20261206110000, once the server reported through the new one.
  await as(ana);
  await expect(
    db.query("select public.arena_report_match($1,$2::jsonb) v", [
      `match-${++serial}-old`,
      JSON.stringify(duel(null)),
    ]),
  ).rejects.toThrow(/permission denied/);
  await db.exec("rollback;begin");
  // Their own head-to-head records still read as before.
  await as(ana);
  const records = await db.query<{ v: Report["records"] }>(
    "select public.arena_records($1) v",
    [[bo]],
  );
  expect(records.rows[0].v).toEqual([
    expect.objectContaining({ id: bo, wins: 0, losses: 0 }),
  ]);
});

it("the game server uses the service role, and the player's token only until the database has it", async () => {
  const summary = duel(null);
  const calls: string[] = [];
  const provider = (fn: AccountProvider["reportMatch"]) =>
    ({
      authenticate: async () => null,
      rpc: async (_t: string, name: string) => {
        calls.push(`token:${name}`);
        return { confirmed: true };
      },
      reportMatch: fn,
    }) as unknown as AccountProvider;
  const finished = () => summary;
  await reportFinishedMatch(
    provider(async (account, match) => {
      calls.push(`service:${account}:${match}`);
      return { confirmed: true };
    }),
    "token",
    ana,
    { matchId: "match-0001" },
    finished,
    () => {},
  );
  expect(calls).toEqual([`service:${ana}:match-0001`]);
  calls.length = 0;
  await reportFinishedMatch(
    provider(async () => undefined),
    "token",
    ana,
    { matchId: "match-0002" },
    finished,
    () => {},
  );
  expect(calls).toEqual(["token:arena_report_match"]);
});
