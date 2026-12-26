import type { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import {
  as,
  asServer,
  openDatabase,
  signUp,
  type Player,
} from "./player-trail";

// The NEW marks (migration 20261224220000): which of the things a player has
// received they haven't looked at yet, kept with the account.
const MIGRATION = "supabase/migrations/20261224220000_new_marks.sql";
let db: PGlite;
let ana: Player;
let ben: Player;
let players = 0;
const player = (name: string): Player => ({
  id: `a1a1a1a1-0000-4000-8000-${String(++players).padStart(12, "0")}`,
  name,
});

beforeAll(async () => {
  db = await openDatabase();
}, 120000);
afterAll(async () => db.close());
// Two new accounts for each test, so none leans on another's.
beforeEach(async () => {
  ana = player("Ana");
  ben = player("Ben");
  for (const p of [ana, ben]) await signUp(db, p);
});

const call = async (who: Player, sql: string, args: unknown[] = []) => {
  await as(db, who.id);
  return (await db.query<{ v: string[] }>(`select ${sql} as v`, args)).rows[0]
    .v;
};
/** What is marked NEW for this player. */
const marks = (who: Player) => call(who, "public.arena_new_items()");
const look = (who: Player, ...items: string[]) =>
  call(who, "public.arena_new_items_seen($1)", [items]);
const run = async (sql: string, args: unknown[] = []) => {
  await db.exec("reset role");
  await db.query(sql, args);
};
/** An item from anywhere (Shop, level, season, mail, story, a pack). */
const give = (who: Player, item: string) =>
  run(
    "insert into public.arena_owned_items(player_id, item_id) values($1,$2)",
    [who.id, item],
  );
const beatCragmuff = (who: Player, n: number) =>
  asServer(db, "select public.arena_record_raid($1::jsonb)", [
    JSON.stringify({
      id: `10000000-0000-4000-8000-${String(++players * 100 + n).padStart(12, "0")}`,
      boss: "grumblecrag",
      peril: 1,
      trait: "ancient",
      gilded: false,
      partySize: 1,
      seconds: 300,
      downs: 0,
      revives: 0,
      players: [{ accountId: who.id, character: "voltkit" }],
    }),
  ]);
const raidItems = async (who: Player) => {
  await as(db, who.id);
  const { rows } = await db.query<{ v: { cosmetics: string[] } }>(
    "select public.arena_raid_progress() as v",
  );
  return rows[0].v.cosmetics;
};

it("marks nothing a player already has at their first visit", async () => {
  await give(ana, "galaxy-aura");
  await beatCragmuff(ana, 1);
  await run(
    "insert into public.arena_pets(player_id, species) values($1,'quillpup')",
    [ana.id],
  );
  await run(
    "insert into public.arena_pet_skins_owned(player_id, skin_id) values($1,'pet-quillpup-dj')",
    [ana.id],
  );
  expect(await raidItems(ana)).not.toEqual([]);
  expect(await marks(ana)).toEqual([]);
  // A brand-new account's either.
  expect(await marks(ben)).toEqual([]);
});

it("marks what comes after, however it was got, until it is looked at", async () => {
  await marks(ana);
  await give(ana, "galaxy-aura");
  await give(ana, "voltkit-midnight");
  // Asking again changes nothing, on this device or another.
  for (let i = 0; i < 3; i++)
    expect(await marks(ana)).toEqual(["galaxy-aura", "voltkit-midnight"]);
  expect(await look(ana, "galaxy-aura")).toEqual(["voltkit-midnight"]);
  // The second device's answer is the same; saying it twice does no harm.
  expect(await marks(ana)).toEqual(["voltkit-midnight"]);
  expect(await look(ana, "galaxy-aura")).toEqual(["voltkit-midnight"]);
  expect(await look(ana, "voltkit-midnight")).toEqual([]);
  // Nobody else's marks moved.
  expect(await marks(ben)).toEqual([]);
});

it("marks a raid reward, which has no date of its own", async () => {
  await marks(ana);
  await beatCragmuff(ana, 1);
  const won = await raidItems(ana);
  expect(won.length).toBeGreaterThan(0);
  const items = async () =>
    (await marks(ana)).filter((id) => !id.startsWith("title-"));
  expect(await items()).toEqual([...won].sort());
  // The clear's title comes with them.
  const all = await marks(ana);
  expect(all.length).toBe(won.length + 1);
  expect(await look(ana, ...all)).toEqual([]);
  // Another clear of the same boss doesn't bring them back.
  await beatCragmuff(ana, 2);
  const more = (await raidItems(ana)).filter((id) => !won.includes(id));
  expect(await items()).toEqual(more.sort());
});

it("marks a pet adopted, and a pet's skin once the pet is there to wear it", async () => {
  await marks(ana);
  await run(
    "insert into public.arena_pet_skins_owned(player_id, skin_id) values($1,'pet-quillpup-dj')",
    [ana.id],
  );
  expect(await marks(ana)).toEqual([]);
  await as(db, ana.id);
  await db.query("select public.arena_pet_try('quillpup')");
  expect(await marks(ana)).toEqual(["pet-quillpup-classic", "pet-quillpup-dj"]);
  expect(await look(ana, "pet-quillpup-classic")).toEqual(["pet-quillpup-dj"]);
});

it("marks an item again only when it left and came back", async () => {
  await marks(ana);
  await give(ana, "founder-frame");
  await look(ana, "founder-frame");
  await run("delete from public.arena_owned_items where player_id=$1", [
    ana.id,
  ]);
  expect(await marks(ana)).toEqual([]);
  await give(ana, "founder-frame");
  expect(await marks(ana)).toEqual(["founder-frame"]);
});

it("keeps no look at something the player doesn't have", async () => {
  await marks(ana);
  await look(ana, "galaxy-aura", "not-an-item");
  await give(ana, "galaxy-aura");
  expect(await marks(ana)).toEqual(["galaxy-aura"]);
});

it("marks a new account's first real reward, never what it starts with", async () => {
  expect(await marks(ben)).toEqual([]);
  await give(ben, "candy-frame");
  expect(await marks(ben)).toEqual(["candy-frame"]);
});

/** Any title of the catalogue but the one given. */
const titleId = async (not = "00000000-0000-4000-8000-000000000000") => {
  await db.exec("reset role");
  const { rows } = await db.query<{ id: string }>(
    "select id from public.arena_titles where active and id<>$1 order by name limit 1",
    [not],
  );
  return rows[0].id;
};
const grant = (who: Player, title: string) =>
  run(
    "insert into public.arena_player_titles(player_id, title_id) values($1,$2) on conflict do nothing",
    [who.id, title],
  );

it("marks a title granted from now on, not one from before titles had dates", async () => {
  const old = await titleId();
  const won = await titleId(old);
  await marks(ana);
  await run(
    "insert into public.arena_player_titles(player_id, title_id, granted_at) values($1,$2,null)",
    [ana.id, old],
  );
  expect(await marks(ana)).toEqual([]);
  await grant(ana, won);
  expect(await marks(ana)).toEqual([`title-${won}`]);
  // Put on by itself, it is still not looked at.
  await as(db, ana.id);
  await db.query("select public.arena_equip_title($1)", [won]);
  expect(await marks(ana)).toEqual([`title-${won}`]);
  expect(await look(ana, `title-${won}`)).toEqual([]);
  // Granted again (a season's end, a second clear): nothing new.
  await grant(ana, won);
  expect(await marks(ana)).toEqual([]);
});

it("dates a title whichever way it is granted", async () => {
  await db.exec("reset role");
  const { rows } = await db.query<{ name: string; body: string }>(
    `select p.proname as name, p.prosrc as body from pg_proc p
       join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.prosrc ~* 'insert\\s+into\\s+(public\\.)?arena_player_titles'`,
  );
  // The ways there are today: ranks, raids, levels, seasons, the cup,
  // achievements, mastery, honors, rivals, the Spire, the Plaza, story,
  // mail, the Founder Pack, an admin.
  expect(rows.length).toBeGreaterThan(10);
  for (const { name, body } of rows)
    for (const [, columns] of body.matchAll(
      /insert\s+into\s+(?:public\.)?arena_player_titles\s*(\([^)]*\))?/gi,
    ))
      // Naming only these two leaves the date to the column's default.
      expect(columns?.replace(/\s/g, ""), name).toBe("(player_id,title_id)");
});

it("marks a den bought, and one a level opens", async () => {
  await marks(ana);
  await run(
    "insert into public.arena_dens_owned(player_id, den) values($1,'roof')",
    [ana.id],
  );
  expect(await marks(ana)).toEqual(["den-roof"]);
  const xp = (n: number, who: Player) =>
    run(
      "insert into public.arena_player_xp(player_id, xp) values($1,$2) on conflict (player_id) do update set xp=excluded.xp",
      [who.id, n],
    );
  await xp(2_000_000, ana);
  const levelDens = ["den-beach", "den-cabin", "den-dojo"];
  expect(await marks(ana)).toEqual([...levelDens, "den-roof"]);
  expect(await look(ana, "den-dojo", "den-roof")).toEqual([
    "den-beach",
    "den-cabin",
  ]);
  // Open before their marks began: nothing new.
  await xp(2_000_000, ben);
  expect(await marks(ben)).toEqual([]);
});

it("takes a look sent before the first list was asked for", async () => {
  await give(ana, "galaxy-aura");
  expect(await look(ana, "galaxy-aura")).toEqual([]);
  await give(ana, "voltkit-midnight");
  expect(await marks(ana)).toEqual(["voltkit-midnight"]);
});

it("is closed: only your own marks, through the two functions", async () => {
  await marks(ana);
  await as(db, ana.id);
  for (const sql of [
    "select * from public.arena_new_marks",
    "update public.arena_new_marks set seen='{}'",
    `select * from public.arena_new_marks_received('${ben.id}')`,
    `select public.arena_new_marks_begin('${ben.id}')`,
  ])
    await expect(db.query(sql), sql).rejects.toThrow("permission denied");
  await expect(
    db.query(
      "select public.arena_new_items_seen(array_fill('x'::text, array[201]))",
    ),
  ).rejects.toThrow("Too many");
  await db.exec("reset role;set role anon");
  for (const fn of ["arena_new_items()", "arena_new_items_seen('{}')"])
    await expect(db.query(`select public.${fn}`)).rejects.toThrow();
});

it("goes with the account, and running the migration again keeps every mark", async () => {
  await marks(ana);
  await give(ana, "galaxy-aura");
  await give(ana, "voltkit-midnight");
  await look(ana, "galaxy-aura");
  await db.exec("reset role");
  await db.exec(await readFile(MIGRATION, "utf8"));
  expect(await marks(ana)).toEqual(["voltkit-midnight"]);
  await as(db, ana.id);
  await db.query("select public.arena_delete_my_account()");
  await db.exec("reset role");
  const { rows } = await db.query(
    "select 1 from public.arena_new_marks where player_id=$1",
    [ana.id],
  );
  expect(rows).toEqual([]);
});
