import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { HONOR_REWARDS } from "../../packages/shared/src/accounts";
import { titleTier } from "../../packages/shared/src/title-tier";

// Honors after matches (migration 20261202130000): once per giver, receiver
// and match, 30 given a day, and rewards at 10, 25 and 50 received.
let db: PGlite;
const ids = Array.from(
  { length: 3 },
  (_, i) => `00000000-0000-4000-8000-00000000160${i}`,
);
const [ana, bo, cy] = ids;
const honor = async (match: string, from: string, to: string) =>
  (
    await db.query<{ n: number }>(
      "select public.arena_give_honor($1,$2,$3) n",
      [match, from, to],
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
  for (const id of ids) {
    await db.query("insert into auth.users values($1,$2)", [
      id,
      { display_name: "Honor tester" },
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

it("gives one honor per match and pair, never to yourself", async () => {
  expect(await honor("m1", ana, bo)).toBe(1);
  expect(await honor("m1", ana, bo)).toBe(0);
  expect(await honor("m1", ana, ana)).toBe(0);
  expect(await honor("m2", ana, bo)).toBe(2);
  expect(await honor("m1", cy, bo)).toBe(3);
});

it("caps honors given at 30 a day", async () => {
  let n = 0;
  for (let i = 0; i < 32; i++) n = Math.max(n, await honor(`c${i}`, ana, bo));
  expect(n).toBe(30);
});

it("pays at 10, 25 and 50 received, once, with Good Sport at 50", async () => {
  for (let i = 0; i < 50; i++) await honor(`r${i}`, i < 25 ? ana : cy, bo);
  const coins = (
    await db.query<{ ref: string; amount: number }>(
      "select ref, amount from public.arena_coin_ledger where player_id=$1 and reason='honor' order by id",
      [bo],
    )
  ).rows;
  expect(coins).toEqual(
    HONOR_REWARDS.map((r) => ({ ref: `honor:${r.at}`, amount: r.coins })),
  );
  const title = (
    await db.query<{ name: string; tier: string }>(
      "select t.name, t.tier from public.arena_player_titles p join public.arena_titles t on t.id=p.title_id where p.player_id=$1 and t.name='Good Sport'",
      [bo],
    )
  ).rows;
  expect(title).toEqual([{ name: "Good Sport", tier: "rare" }]);
  expect(titleTier("Good Sport")).toBe("rare");
});

it("is the game server's to call", async () => {
  await db.exec("savepoint p;set role authenticated");
  await expect(
    db.query("select public.arena_give_honor('x',$1,$2)", [ana, bo]),
  ).rejects.toThrow(/permission denied/);
  await db.exec("rollback to savepoint p;reset role");
});

it("shows the count on the player card: your own rating and anyone's", async () => {
  const card = async (player: string) =>
    (
      await db.query<{ r: { honors: number } }>(
        "select public.arena_rating_of($1) r",
        [player],
      )
    ).rows[0].r;
  // Unrated, before any: 0 (the card shows nothing).
  expect((await card(cy)).honors).toBe(0);
  await honor("h1", ana, cy);
  await honor("h1", bo, cy);
  expect((await card(cy)).honors).toBe(2);
  // Your own card reads it through arena_my_rating; only the count travels.
  await db.exec(
    `select set_config('request.jwt.claim.sub','${cy}',true);set local role authenticated`,
  );
  const mine = (
    await db.query<{ r: Record<string, unknown> }>(
      "select public.arena_my_rating() r",
    )
  ).rows[0].r;
  expect(mine.honors).toBe(2);
  expect(JSON.stringify(mine)).not.toContain(ana);
});
