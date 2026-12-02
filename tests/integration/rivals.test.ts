import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { RIVAL } from "../../packages/shared/src/shop";
import { rivalSchema } from "../../packages/shared/src/accounts";
import { titleTier } from "../../packages/shared/src/title-tier";

// Rivals (migration 20261202150000): whoever has beaten you 3 times in
// matches against people. The first win over each pays coins (capped a
// day), the first ever the title Rival Slayer. The record is the result
// sheet's own (arena_records: arena_match_players, other team, who won).
let db: PGlite;
const ids = Array.from(
  { length: 6 },
  (_, i) => `00000000-0000-4000-8000-00000000170${i}`,
);
const [ana, bo, cy, dee, eli, fay] = ids;
const NAMES = ["Ana", "Bo", "Cy", "Dee", "Eli", "Fay"];
let serial = 0;
const today = async () =>
  (await db.query<{ d: string }>("select public.arena_today()::text d")).rows[0]
    .d;
/** A finished match in the history: `winner`'s team beat `loser`'s. */
const played = async (winner: string, loser: string, mode = "duel") => {
  const id = `hist-${++serial}`;
  await db.query(
    "insert into public.arena_matches(id, mode, vs_bot, summary) values ($1,$2,false,'{}')",
    [id, mode],
  );
  await db.query(
    "insert into public.arena_match_players(match_id, player_id, character, team, won) values ($1,$2,'voltkit',0,true),($1,$3,'emberfox',1,false)",
    [id, winner, loser],
  );
};
const seat = (accountId: string, won: boolean, fields: object = {}) => ({
  accountId,
  character: "voltkit",
  won,
  vsPeople: true,
  botLevel: null,
  mode: "duel",
  knockedOut: !won,
  skillUses: 5,
  ults: 0,
  activeSeconds: 100,
  participated: true,
  abandoned: false,
  ...fields,
});
/** The game server's receipt for a match `winner` won against `loser`. */
const receipt = async (
  winner: string,
  loser: string,
  fields: object = {},
  id = `pvp:rival-${++serial}`,
) => ({
  id,
  kind: "match",
  day: await today(),
  players: [seat(winner, true, fields), seat(loser, false)],
});
const record = async (p: object) => {
  await db.exec("reset role;set role service_role");
  await db.query("select public.arena_record_activity($1::jsonb)", [
    JSON.stringify(p),
  ]);
  await db.exec("reset role");
};
const as = async (id: string) =>
  db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',true);set local role authenticated`,
  );
const mine = async <T>(id: string, fn: string) => {
  await as(id);
  const v = (await db.query<{ v: T }>(`select public.${fn}() v`)).rows[0].v;
  await db.exec("reset role");
  return v;
};
const rivalCoins = async (id: string) =>
  (
    await db.query<{ ref: string; amount: number }>(
      "select ref, amount from public.arena_coin_ledger where player_id=$1 and reason='rival' order by id",
      [id],
    )
  ).rows;
const hasSlayer = async (id: string) =>
  (
    await db.query(
      "select 1 from public.arena_player_titles p join public.arena_titles t on t.id=p.title_id where p.player_id=$1 and t.name=$2",
      [id, RIVAL.title],
    )
  ).rows.length > 0;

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
  }
}, 120000);
beforeEach(async () => db.exec("begin"));
afterEach(async () => db.exec("rollback;reset role"));
afterAll(async () => db.close());

it("uses the numbers the client shows", async () => {
  const rule = async (k: string) =>
    (await db.query<{ v: number }>("select public.arena_rival_rule($1) v", [k]))
      .rows[0].v;
  expect(await rule("from")).toBe(RIVAL.from);
  expect(await rule("coins")).toBe(RIVAL.coins);
  expect(await rule("coinsPerDay")).toBe(RIVAL.coinsPerDay);
  expect(titleTier(RIVAL.title)).toBe("rare");
});

it("makes whoever beat you 3 times your rival, with the result sheet's record", async () => {
  // Bo beat Ana twice: not yet. Ana beat Bo once.
  await played(bo, ana);
  await played(bo, ana);
  await played(ana, bo);
  expect(await mine(ana, "arena_my_rivals")).toEqual([]);
  // A third, in a 2v2 (another team, their side won): now a rival.
  await played(bo, ana, "teams");
  const rivals = await mine<unknown[]>(ana, "arena_my_rivals");
  expect(rivals).toEqual([
    {
      name: "Bo",
      avatar: null,
      theirWins: 3,
      myWins: 1,
      beaten: false,
    },
  ]);
  expect(rivalSchema.array().safeParse(rivals).success).toBe(true);
  // The same numbers as "You vs Bo: 1-3 all time" on the result sheet.
  await as(ana);
  const sheet = (
    await db.query<{ r: { wins: number; losses: number }[] }>(
      "select public.arena_records($1::uuid[]) r",
      [[bo]],
    )
  ).rows[0].r;
  await db.exec("reset role");
  expect(sheet[0]).toMatchObject({ wins: 1, losses: 3 });
  // Bo has no rival in Ana; no account ids travel.
  expect(await mine(bo, "arena_my_rivals")).toEqual([]);
  expect(JSON.stringify(rivals)).not.toContain(bo);
});

it("pays the first win over a rival once, with Rival Slayer", async () => {
  for (let i = 0; i < 3; i++) await played(bo, ana);
  // Bo beating Ana again pays Bo nothing (Ana is no rival of Bo's).
  await record(await receipt(bo, ana));
  expect(await rivalCoins(bo)).toEqual([]);
  const win = await receipt(ana, bo);
  await record(win);
  expect(await rivalCoins(ana)).toEqual([
    { ref: `rival:${bo}`, amount: RIVAL.coins },
  ]);
  expect(await hasSlayer(ana)).toBe(true);
  expect(await hasSlayer(bo)).toBe(false);
  // The same receipt again, and another win over Bo: nothing more.
  await record(win);
  await record(await receipt(ana, bo));
  expect(await rivalCoins(ana)).toHaveLength(1);
  const [rival] = await mine<{ beaten: boolean }[]>(ana, "arena_my_rivals");
  expect(rival.beaten).toBe(true);
  const economy = await mine<{ rivalToday: number }>(ana, "arena_economy");
  expect(economy.rivalToday).toBe(RIVAL.coins);
});

it("pays only seats that count, and at most the day's cap", async () => {
  for (const r of [bo, cy, dee, eli, fay])
    for (let i = 0; i < 3; i++) await played(r, ana);
  // A win against a bot, or after 10 seconds, isn't a win over a rival.
  await record(await receipt(ana, bo, { activeSeconds: 10 }));
  await record({
    ...(await receipt(ana, bo)),
    players: [seat(ana, true, { vsPeople: false, botLevel: "hard" })],
  });
  expect(await rivalCoins(ana)).toEqual([]);
  // Five rivals beaten in a day: coins up to the cap, all marked beaten.
  for (const r of [bo, cy, dee, eli, fay]) await record(await receipt(ana, r));
  const paid = (await rivalCoins(ana)).reduce((a, c) => a + c.amount, 0);
  expect(paid).toBe(RIVAL.coinsPerDay);
  const rivals = await mine<{ beaten: boolean }[]>(ana, "arena_my_rivals");
  expect(rivals).toHaveLength(5);
  expect(rivals.every((r) => r.beaten)).toBe(true);
});
