import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import {
  MASTERY_REWARDS,
  MASTERY_TIERS,
} from "../../packages/shared/src/accounts";
import { titleTier } from "../../packages/shared/src/title-tier";

// Fighter mastery pays once per fighter and tier as it is reached
// (migration 20261202093000_mastery_rewards.sql): coins, that fighter's
// Void Shards, and at Crystal the title "<Fighter> Master".
let db: PGlite;
const ana = "00000000-0000-4000-8000-000000001401";
let serial = 0;
const play = async (character = "voltkit", n = 1) => {
  for (let i = 0; i < n; i++) {
    const id = `mastery-${++serial}`;
    await db.query(
      "insert into public.arena_matches(id, mode, summary) values ($1, 'duel', '{}')",
      [id],
    );
    await db.query(
      "insert into public.arena_match_players(match_id, player_id, character, team, won) values ($1, $2, $3, 0, true)",
      [id, ana, character],
    );
  }
};
const paid = async () =>
  (
    await db.query<{ ref: string; amount: number }>(
      "select ref, amount from public.arena_coin_ledger where player_id=$1 and reason='mastery' order by id",
      [ana],
    )
  ).rows;
const shards = async (champion = "voltkit") =>
  (
    await db.query<{ s: number }>(
      "select shards s from public.arena_mythic_shards where player_id=$1 and champion=$2",
      [ana, champion],
    )
  ).rows[0]?.s ?? 0;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile(`supabase/migrations/${f}`, "utf8"));
  await db.query("insert into auth.users values($1,$2)", [
    ana,
    { display_name: "Mastery tester" },
  ]);
  await db.exec(
    `select set_config('request.jwt.claim.sub','${ana}',false);set role authenticated`,
  );
  await db.query("select public.arena_me()");
  await db.exec("reset role");
}, 120000);
beforeEach(async () => db.exec("begin"));
afterEach(async () => db.exec("rollback;reset role"));
afterAll(async () => db.close());

it("pays each tier once, as its match is recorded, with the shared numbers", async () => {
  await play("voltkit", 4);
  expect(await paid()).toEqual([]);
  await play("voltkit", 1);
  expect(await paid()).toEqual([
    { ref: "voltkit:bronze", amount: MASTERY_REWARDS.Bronze.coins },
  ]);
  await play("voltkit", 55);
  expect(await paid()).toEqual(
    MASTERY_TIERS.map((t) => ({
      ref: `voltkit:${t.name.toLowerCase()}`,
      amount: MASTERY_REWARDS[t.name].coins,
    })),
  );
  expect(await shards()).toBe(
    MASTERY_REWARDS.Silver.shards +
      MASTERY_REWARDS.Gold.shards +
      MASTERY_REWARDS.Crystal.shards,
  );
  // Crystal: the fighter's title, Epic as title-tier.ts has it.
  const title = (
    await db.query<{ name: string; tier: string }>(
      "select t.name, t.tier from public.arena_player_titles p join public.arena_titles t on t.id = p.title_id where p.player_id=$1 and t.name like '% Master'",
      [ana],
    )
  ).rows;
  expect(title).toEqual([{ name: "Voltkit Master", tier: "epic" }]);
  expect(titleTier("Voltkit Master")).toBe("epic");
  // More matches pay nothing more.
  await play("voltkit", 3);
  expect((await paid()).length).toBe(MASTERY_TIERS.length);
  // Another fighter starts its own ladder.
  await play("cindrake", 5);
  expect((await paid()).at(-1)).toEqual({
    ref: "cindrake:bronze",
    amount: MASTERY_REWARDS.Bronze.coins,
  });
});

it("the migration pays matches already played, once", async () => {
  await db.exec(
    "alter table public.arena_match_players disable trigger arena_mastery_after_match",
  );
  await play("tidefin", 16);
  await db.exec(
    "alter table public.arena_match_players enable trigger arena_mastery_after_match",
  );
  expect(await paid()).toEqual([]);
  const sql = await readFile(
    "supabase/migrations/20261202093000_mastery_rewards.sql",
    "utf8",
  );
  await db.exec("commit");
  await db.exec(sql);
  await db.exec(sql);
  expect((await paid()).map((r) => r.ref)).toEqual([
    "tidefin:bronze",
    "tidefin:silver",
  ]);
  expect(await shards("tidefin")).toBe(MASTERY_REWARDS.Silver.shards);
  await db.exec(
    `begin;delete from public.arena_coin_ledger where player_id='${ana}';delete from public.arena_mythic_shard_ledger where player_id='${ana}';delete from public.arena_mythic_shards where player_id='${ana}';delete from public.arena_matches where id like 'mastery-%';commit;begin`,
  );
});
