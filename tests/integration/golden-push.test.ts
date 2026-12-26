import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";

// Golden Hour's notification is claimed once per Pacific day (migration
// 20261202100000), by the game server only.
let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile(`supabase/migrations/${f}`, "utf8"));
}, 120000);
afterAll(async () => db.close());

it("claims each day's Golden Hour once, for the server only", async () => {
  const claim = async (day: string) => {
    await db.exec("reset role;set role service_role");
    const r = await db.query<{ v: boolean }>(
      "select public.arena_claim_golden_push($1::date) v",
      [day],
    );
    await db.exec("reset role");
    return r.rows[0].v;
  };
  expect(await claim("2026-12-04")).toBe(true);
  expect(await claim("2026-12-04")).toBe(false);
  expect(await claim("2026-12-05")).toBe(true);
  await db.exec("set role authenticated");
  await expect(
    db.query("select public.arena_claim_golden_push('2026-12-06'::date)"),
  ).rejects.toThrow(/permission denied/);
  await db.exec("reset role");
});
