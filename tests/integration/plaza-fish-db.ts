import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import type {
  PlazaProgress,
  PlazaRecord,
} from "../../packages/shared/src/plaza";

const PRIZES = "20261226120000_plaza_fish_prizes.sql";

/** The whole database in memory, with players and catches as the game server
 * records them (plaza-fish-prizes.test.ts, plaza-fish-titles.test.ts). */
export async function fishDb() {
  const db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  const files = (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  const run = async (f: string) =>
    db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  for (const f of files) await run(f);
  const admin = async <T>(sql: string, args: unknown[] = []) => {
    await db.exec("reset role");
    return (await db.query<T>(sql, args)).rows;
  };
  return {
    db,
    admin,
    /** The prizes' own migration once more (as a second deploy would). */
    again: async () => {
      await db.exec("reset role");
      await run(PRIZES);
    },
    async player(name: string) {
      const id = randomUUID();
      await admin("insert into auth.users values($1, $2)", [
        id,
        JSON.stringify({ display_name: name }),
      ]);
      await db.exec(
        `select set_config('request.jwt.claim.sub','${id}',false);set role authenticated`,
      );
      await db.query("select public.arena_me()");
      return id;
    },
    async record(p: PlazaRecord) {
      await db.exec("reset role;set role service_role");
      return (
        await db.query<{ v: PlazaProgress }>(
          "select public.arena_plaza_record($1) v",
          [JSON.stringify(p)],
        )
      ).rows[0].v;
    },
  };
}
export type FishDb = Awaited<ReturnType<typeof fishDb>>;
