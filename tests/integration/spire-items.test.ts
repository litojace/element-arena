import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import { friendsSchema } from "../../packages/shared/src/accounts";
import { SPIRE_ITEMS } from "../../packages/shared/src/spire-items";

// The Spire's own prizes (migration 20261230090000): closed until their art
// ships, then given at the floor's first clear and to all who had passed it.
const MIGRATION = "20261230090000_spire_items.sql";
const FRAME = "spire-stairwell-frame";
let db: PGlite;
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(0x9100 + n).padStart(12, "0")}`;
const [past, below, later, party] = [1, 2, 3, 4].map(id);

const one = async <T>(sql: string, args: unknown[] = []) =>
  (await db.query<{ v: T }>(sql, args)).rows[0]?.v;
let runs = 0;
/** One first clear of a floor, as the game server records it. */
const clear = async (floor: number, players: string[]) => {
  const receipt = {
    runId: `20000000-0000-4000-8000-${String(++runs).padStart(12, "0")}`,
    season: 0,
    floor,
    startFloor: 1,
    partySize: players.length,
    seconds: 60,
    blessings: {},
    players: players.map((accountId) => ({ accountId, character: "terradon" })),
  };
  await db.exec("set role service_role");
  const v = await one<{ newClaims: { accountId: string; items: string[] }[] }>(
    "select public.arena_record_spire_floor($1::jsonb) as v",
    [JSON.stringify(receipt)],
  );
  await db.exec("reset role");
  return v!.newClaims;
};
const owned = async (player: string) =>
  (
    await db.query<{ item: string }>(
      `select item_id as item from public.arena_owned_items where player_id=$1 and item_id like 'spire-%'
       union all
       select skin_id from public.arena_pet_skins_owned where player_id=$1 and skin_id like '%tiny-climber' order by 1`,
      [player],
    )
  ).rows.map((r) => r.item);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  for (const player of [past, below, later, party]) {
    await db.query("insert into auth.users values($1,$2)", [
      player,
      JSON.stringify({ display_name: `P${player.slice(-2)}` }),
    ]);
    await db.exec(
      `select set_config('request.jwt.claim.sub','${player}',false);set role authenticated;select public.arena_me();reset role;`,
    );
  }
}, 120000);
afterAll(async () => db.close());

it("has a never-sold row for every prize, as the shared list says", async () => {
  for (const item of SPIRE_ITEMS) {
    const row =
      item.slot === "pet-look"
        ? await one(
            "select to_jsonb(s) as v from public.arena_pet_skins s where id=$1",
            [item.id],
          )
        : await one(
            "select to_jsonb(s) as v from public.arena_shop_items s where id=$1",
            [item.id],
          );
    expect(row, item.id).toMatchObject({
      rarity: item.rarity,
      price: 0,
      active: false,
      ...(item.slot === "pet-look"
        ? { species: item.species }
        : { kind: "look", slot: item.slot, name: item.name, collection: null }),
    });
  }
  const floors = (
    await db.query<{ item: string; floor: number }>(
      "select item, floor from public.arena_spire_items order by floor, item",
    )
  ).rows;
  expect(floors).toEqual(
    SPIRE_ITEMS.map((i) => ({ item: i.id, floor: i.floor })).sort(
      (a, b) => a.floor - b.floor || a.item.localeCompare(b.item),
    ),
  );
});

it("gives exactly the prizes whose art the game has", async () => {
  // `drawn` in the shared list and `open` in the database go together: a
  // prize given without its art would be an invisible one.
  const open = (
    await db.query<{ item: string }>(
      "select item from public.arena_spire_items where open order by item",
    )
  ).rows.map((r) => r.item);
  expect(open).toEqual(
    SPIRE_ITEMS.filter((i) => i.drawn)
      .map((i) => i.id)
      .sort(),
  );
});

it("gives a closed prize to nobody", async () => {
  // Every prize is out by now: close one, as a new one will start.
  await db.query(
    "update public.arena_spire_items set open=false where item=$1",
    [FRAME],
  );
  expect(await clear(10, [past])).toMatchObject([{ items: [] }]);
  await clear(9, [below]);
  expect(await owned(past)).toEqual([]);
});

it("gives an opened prize once to everyone already past its floor", async () => {
  const open = () =>
    one<number>("select public.arena_spire_open_item($1) as v", [FRAME]);
  expect(await open()).toBe(1);
  expect(await owned(past)).toEqual([FRAME]);
  expect(await owned(below)).toEqual([]);
  expect(await open()).toBe(0);
  expect(await owned(past)).toEqual([FRAME]);
});

it("gives it at the first clear, to each of a party who lacks it", async () => {
  expect(await clear(9, [later])).toMatchObject([{ items: [] }]);
  const claims = await clear(10, [later, past]);
  // `past` cleared floor 10 before, so only the newcomer has a claim.
  expect(claims).toMatchObject([{ accountId: later, items: [FRAME] }]);
  expect(await clear(10, [later])).toEqual([]);
  expect(await owned(later)).toEqual([FRAME]);
});

it("keeps a pet's look with the pets' own, one for each species", async () => {
  const looks = SPIRE_ITEMS.filter((i) => i.slot === "pet-look").map(
    (i) => i.id,
  );
  for (const look of looks)
    await one("select public.arena_spire_open_item($1) as v", [look]);
  const [claim] = await clear(20, [party]);
  expect([...claim.items].sort()).toEqual([...looks, FRAME].sort());
  expect(await owned(party)).toEqual([...looks, FRAME].sort());
});

it("stays open when the migration runs again, and refuses an unknown prize", async () => {
  await db.exec(await readFile("supabase/migrations/" + MIGRATION, "utf8"));
  expect(
    await one("select open as v from public.arena_spire_items where item=$1", [
      FRAME,
    ]),
  ).toBe(true);
  await expect(
    db.query("select public.arena_spire_open_item('no-such-prize')"),
  ).rejects.toThrow("Spire: no prize no-such-prize");
});

it("keeps players and the game server away from the giving", async () => {
  for (const role of ["anon", "authenticated", "service_role"])
    for (const call of [
      `public.arena_spire_open_item('${FRAME}')`,
      `public.arena_spire_give_items('${below}')`,
    ]) {
      await db.exec(`set role ${role}`);
      await expect(db.query(`select ${call}`), role + call).rejects.toThrow(
        "permission denied",
      );
      await db.exec("reset role");
    }
  await db.exec("set role authenticated");
  await expect(
    db.query("update public.arena_spire_items set open = true"),
  ).rejects.toThrow("permission denied");
  await db.exec("reset role");
});

it("tells a friend the highest floor you climbed, and only a friend", async () => {
  const friends = async (player: string) => {
    await db.exec(
      `select set_config('request.jwt.claim.sub','${player}',false);set role authenticated;`,
    );
    const list = await one<{ friends: unknown[] }>(
      "select public.arena_friends() as v",
    );
    await db.exec("reset role");
    // What the game server lets through to the app.
    return friendsSchema.parse(list).friends;
  };
  expect(await friends(below)).toEqual([]);
  await db.query(
    "insert into public.arena_friendships(a,b) values(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid))",
    [below, party],
  );
  expect(await friends(below)).toMatchObject([{ id: party, spireFloor: 20 }]);
  expect(await friends(party)).toMatchObject([{ id: below, spireFloor: 9 }]);
});
