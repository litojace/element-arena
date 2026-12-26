import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, it } from "vitest";
import {
  PLAZA_FISH,
  PLAZA_FISH_TITLE,
  PLAZA_FISH_TITLES,
} from "../../packages/shared/src/plaza";
import { fishDb, type FishDb } from "./plaza-fish-db";

// Migration 20261226120000: the Fish book's titles (PLAZA_FISH_TITLES),
// granted from the book itself.
let f: FishDb;
beforeAll(async () => {
  f = await fishDb();
}, 60_000);
afterAll(async () => f.db.close());

const FIRST = PLAZA_FISH.filter((x) => !x.since).map((x) => x.id),
  SECOND = PLAZA_FISH.filter((x) => x.since).map((x) => x.id);
const caught = (player: string, ref: string, perfect = false) =>
  f.record({
    player,
    kind: "fish",
    ref,
    receipt: randomUUID(),
    ...(perfect ? { perfect } : {}),
  });
/** A book as if caught before the migration. */
const book = (id: string, fish: readonly string[], each = 1) =>
  f.admin(
    "insert into public.arena_plaza_fish_book(player_id, fish, caught, first_day) select $1, x, $3, public.arena_today() from unnest($2::text[]) x",
    [id, fish, each],
  );

it("keeps the same table as the shared one, every title in arena_titles", async () => {
  const rows = await f.admin<Record<string, unknown>>(
    "select f.pos, f.name, f.goal, f.needed, f.fish, t.description, t.color, t.active, t.tier from public.arena_fish_titles() f join public.arena_titles t on t.name = f.name order by f.pos",
  );
  expect(rows).toEqual(
    PLAZA_FISH_TITLES.map((t, i) => ({
      pos: i + 1,
      name: t.name,
      goal: t.goal.kind,
      needed: "n" in t.goal ? t.goal.n : null,
      fish: "fish" in t.goal ? t.goal.fish : null,
      description: t.description,
      color: t.color,
      active: true,
      // Master Angler's row is older than the tier column, so it holds the
      // default; title-tier.ts gives it its tier.
      tier: t.name === PLAZA_FISH_TITLE.name ? "common" : t.tier,
    })),
  );
});

it("grants milestones as the book fills, once each", async () => {
  const id = await f.player("Milestones");
  let p = await caught(id, FIRST[0]);
  expect(p.fishTitles).toEqual(["First Nibble"]);
  for (const x of FIRST.slice(1, 10)) p = await caught(id, x);
  expect(p.fishTitles).toEqual(["First Nibble", "Pond Pal"]);
  p = await caught(id, FIRST[0], true);
  expect(p.fishTitles).toEqual(["First Nibble", "Pond Pal", "Steady Paws"]);
  // The next catch, not perfect, takes nothing away.
  p = await caught(id, FIRST[0]);
  expect(p.fishTitles).toContain("Steady Paws");
  const n = await f.admin<{ n: number }>(
    "select count(*)::int n from public.arena_player_titles where player_id = $1",
    [id],
  );
  expect(n[0].n).toBe(3);
});

it("Master Angler is the first 22 fish: new kinds don't stand in for one, and the whole book has its own", async () => {
  const id = await f.player("Old pond");
  await book(id, [...FIRST.slice(0, -1), ...SECOND.slice(0, 5)]);
  let p = await caught(id, FIRST[0]);
  // 26 kinds, but one of the first 22 is missing.
  expect(p.fishTitle).toBe(false);
  expect(p.fishTitles).toContain("Fish Whisperer");
  p = await caught(id, FIRST.at(-1)!);
  expect(p.fishTitle).toBe(true);
  expect(p.fishTitles).toContain(PLAZA_FISH_TITLE.name);
  expect(p.fishTitles).not.toContain("Legend of the Pond");
  await book(id, SECOND.slice(5, -1));
  p = await caught(id, SECOND.at(-1)!);
  expect(p.fishTitles).toEqual(
    expect.arrayContaining(["Legend of the Pond", "Night Shift", "Rare Breed"]),
  );
});

it("counts what players caught before it, and keeps Master Angler for who has it, however often it runs", async () => {
  const id = await f.player("Before");
  await book(id, FIRST.slice(0, 10), 50);
  const holder = await f.player("Holder");
  await f.admin(
    "insert into public.arena_player_titles(player_id, title_id) select $1, id from public.arena_titles where name = $2",
    [holder, PLAZA_FISH_TITLE.name],
  );
  await f.again();
  await f.again();
  const held = async (who: string) =>
    (
      await f.admin<{ name: string }>(
        "select t.name from public.arena_player_titles pt join public.arena_titles t on t.id = pt.title_id where pt.player_id = $1 order by 1",
        [who],
      )
    ).map((r) => r.name);
  expect(await held(id)).toEqual([
    "First Nibble",
    "Gone Fishing",
    "Hooked",
    "Pond Pal",
  ]);
  expect(await held(holder)).toEqual([PLAZA_FISH_TITLE.name]);
});
