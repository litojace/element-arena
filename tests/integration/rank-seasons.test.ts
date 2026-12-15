import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import {
  RANK_TIERS,
  SEASON_REWARD_COINS,
} from "../../packages/shared/src/accounts";

// Monthly rank seasons pay (migration 20261202110000): at a month's end,
// each ranked player's best tier that month gives its badge and coins.
let db: PGlite;
const ana = "00000000-0000-4000-8000-000000001501";
const bo = "00000000-0000-4000-8000-000000001502";
const q = async <T>(sql: string, args: unknown[] = []) =>
  (await db.query<T>(sql, args)).rows;
const change = (
  id: string,
  after: number,
  at: string,
  match = `m-${Math.random()}`,
) =>
  q(
    "insert into public.arena_rating_changes(match_id, player_id, before, after, created_at) values ($1,$2,1000,$3,$4)",
    [match, id, after, at],
  );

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
      { display_name: "Season tester" },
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

it("pays the coins the client shows", async () => {
  for (let t = 1; t <= 7; t++)
    expect(
      (
        await q<{ v: number }>(
          "select public.arena_season_reward_coins($1) v",
          [t],
        )
      )[0].v,
    ).toBe(SEASON_REWARD_COINS[t]);
});

it("awards a month once, by each ranked player's best tier in it", async () => {
  await q(
    "insert into public.arena_ratings(player_id, rating, matches) values ($1, 1100, 20), ($2, 1300, 3)",
    [ana, bo],
  );
  // Ana touched Tempest (1215) in October, then fell back; Bo is still placing.
  await change(ana, 1080, "2026-10-03T10:00:00Z");
  await change(ana, 1215, "2026-10-10T10:00:00Z");
  await change(ana, 1150, "2026-10-20T10:00:00Z");
  await change(ana, 1400, "2026-09-20T10:00:00Z");
  await change(bo, 1300, "2026-10-12T10:00:00Z");
  expect(
    (await q<{ n: number }>("select public.arena_award_season('2026-10') n"))[0]
      .n,
  ).toBe(1);
  expect(
    (await q<{ n: number }>("select public.arena_award_season('2026-10') n"))[0]
      .n,
  ).toBe(0);
  expect(
    await q(
      "select player_id, season, tier, peak from public.arena_season_badges",
    ),
  ).toEqual([{ player_id: ana, season: "2026-10", tier: 4, peak: 1215 }]);
  expect(RANK_TIERS[4 - 1].name).toBe("Tempest");
  expect(
    await q(
      "select amount from public.arena_coin_ledger where player_id=$1 and reason='season'",
      [ana],
    ),
  ).toEqual([{ amount: SEASON_REWARD_COINS[4] }]);
  // Her rating shows the badge.
  const r = (
    await q<{ r: any }>("select public.arena_rating_of($1) r", [ana])
  )[0].r;
  expect(r.seasons).toEqual([{ season: "2026-10", tier: 4 }]);
});

it("pays last month as the new month's reset runs, then resets ratings", async () => {
  await q(
    "insert into public.arena_ratings(player_id, rating, matches) values ($1, 1400, 30)",
    [ana],
  );
  const last = (
    await q<{ m: string }>(
      "select to_char(date_trunc('month', now() at time zone 'utc') - interval '1 month', 'YYYY-MM') m",
    )
  )[0].m;
  await change(ana, 1460, `${last}-15T10:00:00Z`);
  // As if this month had not started yet.
  await q(
    "delete from public.arena_rating_seasons where season = to_char(now() at time zone 'utc', 'YYYY-MM')",
  );
  await q("select public.arena_season_reset()");
  expect(
    await q(
      "select season, tier from public.arena_season_badges where player_id=$1",
      [ana],
    ),
  ).toEqual([{ season: last, tier: 6 }]);
  expect(
    (
      await q<{ rating: number }>(
        "select rating from public.arena_ratings where player_id=$1",
        [ana],
      )
    )[0].rating,
  ).toBe(1300);
  // This month's best so far, in the rating.
  await change(ana, 1220, new Date().toISOString());
  const r = (
    await q<{ r: any }>("select public.arena_rating_of($1) r", [ana])
  )[0].r;
  expect(r.seasonBest).toBe(4);
});
