import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import {
  MASTERY_REWARDS,
  MASTERY_RULE,
  MASTERY_TIERS,
} from "../../packages/shared/src/accounts";
import { MYTHIC_SHARDS } from "../../packages/shared/src/shop";
import { titleTier } from "../../packages/shared/src/title-tier";

// Fighter mastery pays once per fighter and tier as it is reached
// (migration 20261202093000_mastery_rewards.sql): coins, that fighter's
// Void Shards, and at Crystal the title "<Fighter> Master".
let db: PGlite;
const ana = "00000000-0000-4000-8000-000000001401";
let serial = 0;
/** Matches with a fighter: against people, or a bot at `bot`. */
const play = async (
  character = "voltkit",
  n = 1,
  bot: "easy" | "normal" | "hard" | null = null,
) => {
  for (let i = 0; i < n; i++) {
    const id = `mastery-${++serial}`;
    await db.query(
      "insert into public.arena_matches(id, mode, vs_bot, summary) values ($1, 'duel', $2, $3::jsonb)",
      [id, bot !== null, JSON.stringify({ bot })],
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
  // It put back its own versions of functions later migrations replaced:
  // run those again, so the tests after this one see production's.
  for (const f of (await readdir("supabase/migrations"))
    .filter(
      (f) => f.endsWith(".sql") && f > "20261202093000_mastery_rewards.sql",
    )
    .sort())
    await db.exec(await readFile(`supabase/migrations/${f}`, "utf8"));
  expect((await paid()).map((r) => r.ref)).toEqual([
    "tidefin:bronze",
    "tidefin:silver",
  ]);
  expect(await shards("tidefin")).toBe(MASTERY_REWARDS.Silver.shards);
  await db.exec(
    `begin;delete from public.arena_coin_ledger where player_id='${ana}';delete from public.arena_mythic_shard_ledger where player_id='${ana}';delete from public.arena_mythic_shards where player_id='${ana}';delete from public.arena_matches where id like 'mastery-%';commit;begin`,
  );
});

it("counts matches against people and Normal or Hard bots, not Easy ones", async () => {
  expect(MASTERY_RULE.botLevels).toEqual(["normal", "hard"]);
  await play("glacelle", 10, "easy");
  expect(await paid()).toEqual([]);
  await play("glacelle", 2, "normal");
  await play("glacelle", 2, "hard");
  expect(await paid()).toEqual([]);
  await play("glacelle", 1);
  expect((await paid()).map((r) => r.ref)).toEqual(["glacelle:bronze"]);
  // Your records say the same: 15 played, 5 that count.
  await db.exec(
    `select set_config('request.jwt.claim.sub','${ana}',false);set role authenticated`,
  );
  const progress = (
    await db.query<{ v: { fighters: Record<string, object> } }>(
      "select public.arena_my_progress() v",
    )
  ).rows[0].v;
  expect(progress.fighters.glacelle).toMatchObject({
    matches: 15,
    mastery: 5,
  });
  await db.exec("reset role");
});

it("matches from before the rule all still count", async () => {
  await play("halcyra", 4, "easy");
  // As if those were played before the migration first ran.
  await db.query(
    "update public.arena_matches set played_at = (select since from public.arena_mastery_since) - interval '1 day' where id in (select match_id from public.arena_match_players where player_id=$1 and character='halcyra')",
    [ana],
  );
  await play("halcyra", 1, "easy");
  expect(await paid()).toEqual([]);
  await play("halcyra", 1, "normal");
  // 4 old + 1 Normal: Bronze (the new Easy match doesn't count).
  expect((await paid()).map((r) => r.ref)).toEqual(["halcyra:bronze"]);
});

it("pays a tier's shards as coins when its fighter's Mythicals are all owned", async () => {
  // Every active Mythical of the champion (the Void Knight, and the Goldmend
  // once it is in the Shop): while one is not yours, it still collects.
  await db.query(
    "insert into public.arena_owned_items(player_id, item_id) select $1, id from public.arena_shop_items where kind = 'champion' and rarity = 'mythical' and champion = 'voltkit' and active",
    [ana],
  );
  await play("voltkit", 15);
  expect(await shards()).toBe(0);
  const extra = (
    await db.query<{ ref: string; amount: number }>(
      "select ref, amount from public.arena_coin_ledger where player_id=$1 and reason='mastery-shards'",
      [ana],
    )
  ).rows;
  expect(extra).toEqual([
    {
      ref: "voltkit:silver",
      amount: MASTERY_REWARDS.Silver.shards * MASTERY_RULE.coinsPerShard,
    },
  ]);
  expect((await paid()).map((r) => r.ref)).toEqual([
    "voltkit:bronze",
    "voltkit:silver",
  ]);
});

// With the Goldmend in the Shop, owning the Void Knight alone no longer
// turns a tier's shards into coins: the champion still has a Mythical to
// collect for (20261214170000_goldmend_mythicals.sql).
it("pays a tier's shards as shards while one of its fighter's Mythicals is not owned", async () => {
  await db.query(
    "insert into public.arena_owned_items(player_id, item_id) values ($1, 'voltkit-stormcrown')",
    [ana],
  );
  await play("voltkit", 15);
  expect(await shards()).toBe(
    MASTERY_REWARDS.Bronze.shards + MASTERY_REWARDS.Silver.shards,
  );
  const extra = (
    await db.query(
      "select 1 from public.arena_coin_ledger where player_id=$1 and reason='mastery-shards'",
      [ana],
    )
  ).rows;
  expect(extra).toEqual([]);
});

it("pays only the shards that don't fit as coins", async () => {
  await db.query(
    "insert into public.arena_mythic_shards(player_id, champion, shards) values ($1, 'cindrake', $2)",
    [ana, MYTHIC_SHARDS.need - 4],
  );
  await play("cindrake", 15);
  expect(await shards("cindrake")).toBe(MYTHIC_SHARDS.need);
  const extra = (
    await db.query<{ amount: number }>(
      "select amount from public.arena_coin_ledger where player_id=$1 and reason='mastery-shards'",
      [ana],
    )
  ).rows.map((r) => r.amount);
  expect(extra).toEqual([
    (MASTERY_REWARDS.Silver.shards - 4) * MASTERY_RULE.coinsPerShard,
  ]);
});
