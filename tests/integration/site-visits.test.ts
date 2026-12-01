import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";

// Website visit counts (migration 20261201090000, apps/site/visit.js): any
// visitor adds a count, only admins read them, and junk can't fill the table.
let db: PGlite;
const player = "00000000-0000-4000-8000-0000000051a1";
const admin = "00000000-0000-4000-8000-0000000051a2";
async function asAnon() {
  await db.exec(
    "reset role;select set_config('request.jwt.claim.sub','',false);set role anon;",
  );
}
async function as(id: string) {
  await db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;`,
  );
}
async function visit(path: string, source: string, newToday = true) {
  await asAnon();
  await db.query("select public.site_visit_record($1, $2, $3)", [
    path,
    source,
    newToday,
  ]);
  await db.exec("reset role");
}
type Row = { name: string; views: number; visitors: number };
type Stats = {
  today: string;
  from: string;
  firstDay: string | null;
  days: { day: string; views: number; visitors: number }[];
  pages: Row[];
  sources: Row[];
};
async function stats(id: string, days = 30) {
  await as(id);
  const r = await db.query<{ s: Stats }>(
    "select public.site_visit_stats($1) as s",
    [days],
  );
  await db.exec("reset role");
  return r.rows[0].s;
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  await db.exec(
    `reset role;insert into auth.users values('${player}','{"display_name":"Nova"}'),('${admin}','{"display_name":"Boss"}')`,
  );
  for (const id of [player, admin]) {
    await as(id);
    await db.query("select public.arena_me()");
  }
  await db.exec(
    `reset role;insert into public.arena_admins values('${admin}')`,
  );
}, 120000);
beforeEach(async () => {
  await db.exec("reset role;delete from public.site_visit_days");
});
afterAll(async () => db.close());

it("counts views and once-a-day visitors by page and source, for admins", async () => {
  await visit("/", "google.com");
  await visit("/", "www.Google.com", false); // the same visitor, a second page view
  await visit("/privacy/", "internal", false);
  await visit("/", "");
  const s = await stats(admin);
  expect(s.days).toHaveLength(30);
  expect(s.days.at(-1)).toEqual({ day: s.today, views: 4, visitors: 2 });
  expect(s.days[0]).toEqual({ day: s.from, views: 0, visitors: 0 });
  expect(s.firstDay).toBe(s.today);
  expect(s.pages).toEqual([
    { name: "/", views: 3, visitors: 2 },
    { name: "/privacy/", views: 1, visitors: 0 },
  ]);
  expect(s.sources).toEqual([
    { name: "google.com", views: 2, visitors: 1 },
    { name: "direct", views: 1, visitors: 1 },
    { name: "internal", views: 1, visitors: 0 },
  ]);
  // Only the last p_days days, clamped to 1..365.
  expect((await stats(admin, 7)).days).toHaveLength(7);
  expect((await stats(admin, 0)).days).toHaveLength(1);
  expect((await stats(admin, 9999)).days).toHaveLength(365);
});

it("keeps only counts: nobody but an admin reads them, and nobody reads the table", async () => {
  await visit("/", "direct");
  await expect(stats(player)).rejects.toThrow(/Admin access required/);
  await db.exec("reset role");
  await asAnon();
  await expect(db.query("select public.site_visit_stats(30)")).rejects.toThrow(
    /permission denied/,
  );
  await db.exec("reset role");
  for (const role of ["anon", "authenticated"]) {
    await db.exec(`reset role;set role ${role}`);
    await expect(
      db.query("select * from public.site_visit_days"),
    ).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
  }
});

it("folds junk paths and sources into other, and caps a day's rows", async () => {
  await visit("/<script>", "evil site!");
  await visit("not-a-path", "a".repeat(90));
  let s = await stats(admin);
  expect(s.pages).toEqual([{ name: "/(other)", views: 2, visitors: 2 }]);
  expect(s.sources).toEqual([{ name: "other", views: 2, visitors: 2 }]);
  // 300 rows a day at most: the visit after that still counts, as other.
  await db.exec("reset role;delete from public.site_visit_days");
  for (let i = 0; i < 300; i++) await visit("/", `site${i}.com`);
  await visit("/", "one-more.com");
  await visit("/", "site7.com"); // a row the day already has still counts as itself
  s = await stats(admin);
  expect(s.days.at(-1)).toMatchObject({ views: 302 });
  await db.exec("reset role");
  const rows = await db.query<{ n: number }>(
    "select count(*)::int as n from public.site_visit_days",
  );
  expect(rows.rows[0].n).toBe(301);
  const other = await db.query<{ views: number }>(
    "select views from public.site_visit_days where path = '/(other)' and source = 'other'",
  );
  expect(other.rows[0].views).toBe(1);
  const seven = await db.query<{ views: number }>(
    "select views from public.site_visit_days where source = 'site7.com'",
  );
  expect(seven.rows[0].views).toBe(2);
});
