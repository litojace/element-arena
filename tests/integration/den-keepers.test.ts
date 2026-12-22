import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { storyProgressSchema } from "../../packages/shared/src/story/progress";

/**
 * Keepers in your den in the database (migration 20261222120000): your own
 * story progress, and which Keepers you sent out. Every migration runs, in
 * order, and this one twice.
 */
const MIGRATION = "20261222150000_den_keepers.sql";
const ana = "00000000-0000-4000-8000-000000000e01";
const bo = "00000000-0000-4000-8000-000000000e02";
let db: PGlite;
const as = (id: string) =>
  db.exec(
    `reset role; select set_config('request.jwt.claim.sub','${id}',false); set role authenticated`,
  );
const mine = async () =>
  (await db.query<{ v: any }>("select public.arena_den_keepers() as v")).rows[0]
    .v;
const home = (keeper: unknown, at: unknown) =>
  db.query("select public.arena_den_keeper_home($1, $2) as v", [keeper, at]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  await db.exec(await readFile("supabase/migrations/" + MIGRATION, "utf8"));
  await db.exec(
    `reset role;insert into auth.users values('${ana}','{"display_name":"Ana"}'),('${bo}','{"display_name":"Bo"}')`,
  );
  for (const id of [ana, bo]) {
    await as(id);
    await db.query("select public.arena_me()");
  }
  await db.exec(
    `reset role;insert into public.arena_story_stages(player_id,stage_id,chapter_id,stars,best_seconds) values('${ana}','c1-t8','c1',1,60)`,
  );
}, 120000);
afterAll(async () => db.close());

describe("the den's Keepers in the database", () => {
  it("answers with your own progress and nobody sent out", async () => {
    await as(ana);
    const answer = await mine();
    expect(answer.away).toEqual([]);
    expect(
      storyProgressSchema.parse(answer.progress).stages.map((s) => s.id),
    ).toEqual(["c1-t8"]);
    await as(bo);
    expect((await mine()).progress.stages).toEqual([]);
  });

  it("sends one out once, calls it home, and touches only you", async () => {
    await as(ana);
    await home("grumblecrag", false);
    await home("tidewyrm", false);
    await home("grumblecrag", false);
    expect((await mine()).away).toEqual(["tidewyrm", "grumblecrag"]);
    await home("tidewyrm", true);
    expect((await mine()).away).toEqual(["grumblecrag"]);
    await as(bo);
    expect((await mine()).away).toEqual([]);
  });

  it("refuses what is no id, keeps the list short, and needs a login", async () => {
    await as(bo);
    for (const [keeper, at] of [
      ["Bad Id", true],
      ["x".repeat(40), false],
      [null, false],
      ["grumblecrag", null],
    ])
      await expect(home(keeper, at)).rejects.toThrow(/no such Keeper/);
    for (let i = 0; i < 20; i++)
      await home(`keeper-${String.fromCharCode(97 + i)}`, false);
    expect((await mine()).away).toHaveLength(16);
    await db.exec("reset role; set role anon");
    await expect(mine()).rejects.toThrow(/permission denied/);
    await expect(home("grumblecrag", true)).rejects.toThrow(
      /permission denied/,
    );
  });
});
