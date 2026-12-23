import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { storyProgressSchema } from "../../packages/shared/src/story/progress";

/**
 * Keepers in your den in the database (migration 20261222200000): your own
 * story progress, and your last choice of who is in. Every migration runs, in
 * order, and this one twice.
 */
const MIGRATION = "20261222200000_den_keepers.sql";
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
const choose = (home: unknown, met: unknown) =>
  db.query("select public.arena_den_keepers_choose($1, $2) as v", [home, met]);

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
  it("answers with your own progress and no choice yet", async () => {
    await as(ana);
    const answer = await mine();
    expect(answer).toMatchObject({ home: [], met: [] });
    expect(
      storyProgressSchema.parse(answer.progress).stages.map((s) => s.id),
    ).toEqual(["c1-t8"]);
    await as(bo);
    expect((await mine()).progress.stages).toEqual([]);
  });

  it("keeps your last choice, and touches only you", async () => {
    await as(ana);
    await choose(["grumblecrag"], ["grumblecrag", "tidewyrm"]);
    expect(await mine()).toMatchObject({
      home: ["grumblecrag"],
      met: ["grumblecrag", "tidewyrm"],
    });
    await choose([], ["grumblecrag", "tidewyrm"]);
    expect(await mine()).toMatchObject({
      home: [],
      met: ["grumblecrag", "tidewyrm"],
    });
    await as(bo);
    expect(await mine()).toMatchObject({ home: [], met: [] });
  });

  it("goes with a player who deletes their account, and leaves the others'", async () => {
    await as(ana);
    await choose(["grumblecrag"], ["grumblecrag"]);
    await as(bo);
    await choose(["tidewyrm"], ["tidewyrm"]);
    await as(ana);
    await db.query("select public.arena_delete_my_account()");
    await db.exec("reset role");
    expect(
      (
        await db.query(
          "select user_id, den_keepers_home as home from public.arena_preferences",
        )
      ).rows,
    ).toEqual([{ user_id: bo, home: ["tidewyrm"] }]);
  });
  it("refuses what is no id and a list too long, and needs a login", async () => {
    await as(bo);
    const before = await mine();
    const many = Array.from(
      { length: 17 },
      (_, i) => `keeper-${String.fromCharCode(97 + i)}`,
    );
    for (const [home, met] of [
      [["Bad Id"], []],
      [[], ["x".repeat(40)]],
      [[null], []],
      [null, []],
      [[], null],
      [many, []],
      [[], many],
    ])
      await expect(choose(home, met)).rejects.toThrow(/no such Keeper/);
    expect(await mine()).toEqual(before);
    await db.exec("reset role; set role anon");
    await expect(mine()).rejects.toThrow(/permission denied/);
    await expect(choose([], [])).rejects.toThrow(/permission denied/);
  });
});
