import { PGlite } from "@electric-sql/pglite";
import { readdir, readFile } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";

// Migration 20270101160000: how a training match ended, kept with the
// account, and its 100 coins, paid once and never to someone who has played.
let db: PGlite;
const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
const [ana, ben, cy] = [id(1), id(2), id(3)];
async function as(role: string, user = "") {
  await db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${user}',false);set role ${role};`,
  );
}
async function mine(user: string) {
  await as("authenticated", user);
  return (
    await db.query<{ v: { result: string | null; due: boolean } }>(
      "select public.arena_my_training() as v",
    )
  ).rows[0].v;
}
async function record(user: string, result: string, reached = 8) {
  await as("service_role");
  return (
    await db.query<{ v: number }>(
      "select public.arena_record_training($1, $2, $3) as v",
      [user, result, reached],
    )
  ).rows[0].v;
}
async function coins(user: string) {
  await db.exec("reset role");
  return (
    await db.query<{ n: number }>(
      "select coalesce(sum(amount),0)::int n from public.arena_coin_ledger where player_id=$1 and reason='training'",
      [user],
    )
  ).rows[0].n;
}
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  const files = (await readdir("supabase/migrations")).filter((f) =>
    f.endsWith(".sql"),
  );
  for (const f of files.sort())
    await db.exec(await readFile(`supabase/migrations/${f}`, "utf8"));
  for (const user of [ana, ben, cy]) {
    await db.exec(
      `reset role;insert into auth.users values ('${user}','{"display_name":"P${user.slice(-1)}"}')`,
    );
    await as("authenticated", user);
    await db.query("select public.arena_me()");
  }
}, 60000);
afterAll(async () => {
  await db.close();
});

it("is due until it ends; done pays 100 coins once", async () => {
  expect(await mine(ana)).toEqual({ result: null, due: true });
  expect(await record(ana, "done")).toBe(100);
  expect(await record(ana, "done")).toBe(0);
  expect(await coins(ana)).toBe(100);
  expect(await mine(ana)).toEqual({ result: "done", due: false });
  await record(ana, "skipped", 2);
  expect((await mine(ana)).result).toBe("done");
});

it("a skip pays nothing and is not asked again", async () => {
  expect(await record(ben, "skipped", 3)).toBe(0);
  expect(await mine(ben)).toEqual({ result: "skipped", due: false });
  expect(await coins(ben)).toBe(0);
});

it("an account that has finished a match is not asked, nor paid", async () => {
  await db.exec("reset role");
  await db.exec(
    `set session_replication_role=replica;insert into public.arena_match_players(match_id,player_id,character,team,won) values ('00000000-0000-4000-8000-0000000000aa','${cy}','voltkit',0,false);set session_replication_role=origin;`,
  );
  expect(await mine(cy)).toEqual({ result: null, due: false });
  expect(await record(cy, "done")).toBe(0);
});

it("only the server can say how one ended", async () => {
  await as("authenticated", ana);
  await expect(
    db.query(`select public.arena_record_training('${ana}','done',8)`),
  ).rejects.toThrow(/permission denied/);
  await expect(record(ana, "won")).rejects.toThrow(/how a training ends/);
});
