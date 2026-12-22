import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { playOfDaySchema } from "../../packages/shared/src/play-of-day";

// The Plaza's play of the day (migration 20261202160000): the most KOs in a
// confirmed match against people over the last 24 hours, or with none that
// day, over the last 7 (the play of the week).
let db: PGlite;
const ids = Array.from(
  { length: 3 },
  (_, i) => `00000000-0000-4000-8000-00000000180${i}`,
);
const [ana, bo, cy] = ids;
const NAMES = ["Ana", "Bo", "Cy"];
let serial = 0;
const match = async (
  players: { id: string; kos: number; dealt?: number; won?: boolean }[],
  { mode = "duel", vsBot = false, ago = "1 hour" } = {},
) => {
  const id = `potd-${++serial}`;
  await db.query(
    `insert into public.arena_matches(id, mode, vs_bot, summary, played_at) values ($1,$2,$3,'{}', now() - $4::interval)`,
    [id, mode, vsBot, ago],
  );
  for (const [i, p] of players.entries())
    await db.query(
      "insert into public.arena_match_players(match_id, player_id, character, team, won, kos, dealt) values ($1,$2,'voltkit',$3,$4,$5,$6)",
      [id, p.id, i, p.won ?? i === 0, p.kos, p.dealt ?? 0],
    );
};
const best = async () => {
  await db.exec("reset role;set role service_role");
  const v = (
    await db.query<{ v: unknown }>("select public.arena_play_of_day() v")
  ).rows[0].v;
  await db.exec("reset role");
  return v as Record<string, unknown> | null;
};

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile(`supabase/migrations/${f}`, "utf8"));
  for (const [i, id] of ids.entries()) {
    await db.query("insert into auth.users values($1,$2)", [
      id,
      { display_name: NAMES[i] },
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

it("is nothing until someone scores a KO against people", async () => {
  expect(await best()).toBeNull();
  await match([
    { id: ana, kos: 0 },
    { id: bo, kos: 0 },
  ]);
  expect(await best()).toBeNull();
});

it("picks the most KOs, then the most damage, in the last day", async () => {
  await match([
    { id: ana, kos: 3, dealt: 900 },
    { id: bo, kos: 1 },
  ]);
  await match(
    [
      { id: bo, kos: 5, dealt: 1200 },
      { id: cy, kos: 2 },
    ],
    { mode: "ffa" },
  );
  await match(
    [
      { id: cy, kos: 5, dealt: 1500 },
      { id: ana, kos: 0 },
    ],
    { mode: "teams" },
  );
  const p = await best();
  expect(p).toMatchObject({
    name: "Cy",
    kos: 5,
    dealt: 1500,
    mode: "teams",
    span: "day",
  });
  expect(playOfDaySchema.safeParse(p).success).toBe(true);
});

it("leaves out matches with bots, older ones and suspended players", async () => {
  await match([
    { id: ana, kos: 2 },
    { id: bo, kos: 0 },
  ]);
  await match([{ id: bo, kos: 9 }], { vsBot: true });
  await match(
    [
      { id: cy, kos: 8 },
      { id: ana, kos: 0 },
    ],
    { ago: "25 hours" },
  );
  await match([
    { id: bo, kos: 7 },
    { id: ana, kos: 0 },
  ]);
  await db.query(
    "update public.arena_profiles set suspended = true where id=$1",
    [bo],
  );
  // A 2-KO match today beats yesterday's 8.
  expect(await best()).toMatchObject({ name: "Ana", kos: 2, span: "day" });
});

it("falls back to the week's best when no one scored a KO today", async () => {
  await match(
    [
      { id: ana, kos: 2 },
      { id: bo, kos: 0 },
    ],
    { ago: "2 days" },
  );
  await match(
    [
      { id: cy, kos: 4 },
      { id: ana, kos: 0 },
    ],
    { ago: "6 days" },
  );
  await match(
    [
      { id: bo, kos: 9 },
      { id: ana, kos: 0 },
    ],
    { ago: "8 days" },
  );
  // A match today with no KO doesn't make it the play of the day.
  await match([
    { id: ana, kos: 0 },
    { id: bo, kos: 0 },
  ]);
  const p = await best();
  expect(p).toMatchObject({ name: "Cy", kos: 4, span: "week" });
  expect(playOfDaySchema.safeParse(p).success).toBe(true);
});

it("is the game server's to ask, not a player's", async () => {
  await db.exec(
    `select set_config('request.jwt.claim.sub','${ana}',true);set local role authenticated`,
  );
  await db.exec("savepoint s");
  await expect(db.query("select public.arena_play_of_day()")).rejects.toThrow(
    /permission denied/,
  );
  await db.exec("rollback to savepoint s;reset role");
});
