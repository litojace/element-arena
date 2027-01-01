import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";

// 20261230220000_google_name_private.sql: Google hands over the account's
// real name, and everyone in the game sees a player's name.
let db: PGlite;
const id = (n: number) => `00000000-0000-4000-8000-0000000020a${n}`;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb,raw_app_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
}, 120000);
afterAll(async () => db.close());

/** The name a new account starts with. */
async function firstName(n: number, provider: string, data: object) {
  await db.exec("reset role");
  await db.query("insert into auth.users values($1,$2,$3)", [
    id(n),
    JSON.stringify(data),
    JSON.stringify({ provider }),
  ]);
  await db.exec(
    `select set_config('request.jwt.claim.sub','${id(n)}',false);set role authenticated;`,
  );
  const { rows } = await db.query<{ me: { displayName: string } }>(
    "select public.arena_me() as me",
  );
  return rows[0].me.displayName;
}

it("keeps a Google account's real name out of the game", async () => {
  expect(await firstName(1, "google", { full_name: "Robin Example" })).toBe(
    "Trainer",
  );
});
it("changes nothing for the others", async () => {
  expect(await firstName(2, "apple", { full_name: "Sam" })).toBe("Sam");
  expect(await firstName(3, "email", { display_name: "Pip" })).toBe("Pip");
});
