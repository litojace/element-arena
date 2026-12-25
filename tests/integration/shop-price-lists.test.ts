import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import {
  ALL_BUNDLES,
  CHAMPION_SKINS,
  LOOK_ITEMS,
  MYTHIC_SHARDS,
  shopPrice,
  skinPrice,
} from "../../packages/shared/src/shop";
import {
  SHOP_PRICES,
  SHOP_PRICES_1X,
} from "../../packages/shared/src/shop-prices";

// Migration 20261226120000: apps 1.x pay the list they show, version 2.0 the
// new one, and a price that isn't the price now is refused
// (docs/coin-packs.md, "Old and new prices").
let db: PGlite;
const ana = "00000000-0000-4000-8000-00000000c0a1";
const boss = "00000000-0000-4000-8000-00000000c0b1";
const CHANGED = /That price has changed/;

const owner = () => db.exec("reset role");
async function as(id: string) {
  await db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;`,
  );
}
async function rows<T>(sql: string, args: unknown[] = []) {
  await owner();
  return (await db.query<T>(sql, args)).rows;
}
/** An app 1.x: the item alone. */
async function buyOld(item: string, id = ana) {
  await as(id);
  return db.query("select public.arena_buy_item($1)", [item]);
}
/** Version 2.0: the item and the price it showed. */
async function buyNew(item: string, price: number | null, id = ana) {
  await as(id);
  return db.query("select public.arena_buy_item_at($1,$2)", [item, price]);
}
const balance = async (id = ana) =>
  (
    await rows<{ b: number }>(
      "select balance b from public.arena_wallets where player_id=$1",
      [id],
    )
  )[0].b;
const owned = async (id = ana) =>
  (
    await rows<{ i: string }>(
      "select item_id i from public.arena_owned_items where player_id=$1",
      [id],
    )
  ).map((r) => r.i);
/** What a purchase took. */
async function spent(buying: () => Promise<unknown>) {
  const before = await balance();
  await buying();
  return before - (await balance());
}
/** Today's deal as the database picks it. */
const dealToday = async () =>
  (
    await rows<{ i: string }>(
      "select item_id i from public.arena_shop_picks(public.arena_today()) where deal",
    )
  )[0]?.i ?? null;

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
    `reset role;insert into auth.users values ('${ana}','{"display_name":"ana"}'),('${boss}','{"display_name":"boss"}')`,
  );
  for (const id of [ana, boss]) {
    await as(id);
    await db.query("select public.arena_me()");
  }
  await owner();
  await db.exec(`insert into public.arena_admins(user_id) values ('${boss}')`);
}, 120_000);
afterAll(async () => db.close());
beforeEach(async () => {
  await owner();
  await db.exec(
    `delete from public.arena_owned_items; delete from public.arena_mythic_shards;
     insert into public.arena_wallets(player_id,balance) values ('${ana}',1000000)
     on conflict (player_id) do update set balance=1000000;`,
  );
});

it("holds both lists for every item on sale, as packages/shared has them", async () => {
  const listed = await rows<{ id: string; old: number; now: number | null }>(
    `select id, price as old, public.arena_new_price(kind, slot, price) as now
       from public.arena_shop_items where active and kind <> 'bundle' order by id`,
  );
  const wanted = [
    ...CHAMPION_SKINS.map((s) => ({
      id: s.id,
      old: skinPrice(s, SHOP_PRICES_1X),
      now: skinPrice(s),
    })),
    ...LOOK_ITEMS.map((i) => ({
      id: i.id,
      old: SHOP_PRICES_1X.look[i.slot][i.tier],
      now: i.price,
    })),
  ];
  const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : 1);
  expect(listed.sort(byId)).toEqual(wanted.sort(byId));
});

it("has the owner's numbers (25 Dec 2026)", () => {
  expect(SHOP_PRICES).toEqual({
    skin: {
      common: 500,
      rare: 1700,
      epic: 4000,
      legendary: 6000,
      mythical: 8000,
    },
    look: {
      aura: [1000, 1700, 2700],
      entrance: [1200, 1900, 3000],
      frame: [900, 1400, 2200],
      victory: [2100, 3400, 5400],
    },
  });
});

it("charges every item and set what each app shows", async () => {
  const deal = await dealToday();
  for (const isNew of [false, true]) {
    const priced = await rows<{ id: string; price: number }>(
      `select id, public.arena_list_price($1, id, public.arena_today(), $2) price
         from public.arena_shop_items where active`,
      [ana, isNew],
    );
    expect(priced).toHaveLength(
      CHAMPION_SKINS.length + LOOK_ITEMS.length + ALL_BUNDLES.length,
    );
    if (!isNew) continue;
    for (const { id, price } of priced)
      expect([id, price]).toEqual([id, shopPrice(id, [], deal)]);
  }
});

it("an old app pays the 1.x price; 2.0 pays the new one", async () => {
  const deal = await dealToday();
  const skin = CHAMPION_SKINS.find(
    (s) => s.rarity === "legendary" && s.id !== deal,
  )!;
  expect(await spent(() => buyOld(skin.id))).toBe(5500);
  await rows("delete from public.arena_owned_items");
  expect(await spent(() => buyNew(skin.id, 6000))).toBe(6000);
  expect(await owned()).toContain(skin.id);
});

it("refuses a price that isn't the price now, and takes nothing", async () => {
  const deal = await dealToday();
  const skin = CHAMPION_SKINS.find(
    (s) => s.rarity === "legendary" && s.id !== deal,
  )!;
  // The old price, a made-up one, and none at all.
  for (const seen of [5500, 1, null])
    await expect(buyNew(skin.id, seen)).rejects.toThrow(CHANGED);
  expect(await balance()).toBe(1_000_000);
  expect(await owned()).toEqual([]);
});

it("today's deal: 20% off each list, and refused at yesterday's price", async () => {
  const deal = (await dealToday())!;
  const [{ old, now }] = await rows<{ old: number; now: number }>(
    "select price as old, public.arena_new_price(kind, slot, price) as now from public.arena_shop_items where id=$1",
    [deal],
  );
  await expect(buyNew(deal, now)).rejects.toThrow(CHANGED);
  expect(await spent(() => buyNew(deal, now * 0.8))).toBe(now * 0.8);
  await rows("delete from public.arena_owned_items");
  expect(await spent(() => buyOld(deal))).toBe(old * 0.8);
});

it("a set: 80% of what is left, and refused once a piece was bought elsewhere", async () => {
  const deal = await dealToday();
  const set = ALL_BUNDLES[0];
  const full = shopPrice(set.id, [], deal)!;
  await buyOld(set.items[0]);
  const left = shopPrice(set.id, [set.items[0]], deal)!;
  expect(left).toBeLessThan(full);
  await expect(buyNew(set.id, full)).rejects.toThrow(CHANGED);
  expect(await spent(() => buyNew(set.id, left))).toBe(left);
  expect((await owned()).sort()).toEqual([...set.items].sort());
});

it("a Mythical costs its shards in both, never coins", async () => {
  const [first, second] = CHAMPION_SKINS.filter(
    (s) => s.rarity === "mythical" && s.champion === "voltkit",
  );
  const give = () =>
    rows(
      `insert into public.arena_mythic_shards(player_id,champion,shards) values ($1,'voltkit',$2)
       on conflict (player_id,champion) do update set shards=excluded.shards`,
      [ana, MYTHIC_SHARDS.need],
    );
  await give();
  await expect(buyNew(first.id, 8000)).rejects.toThrow(CHANGED);
  expect(await spent(() => buyNew(first.id, MYTHIC_SHARDS.need))).toBe(0);
  await expect(buyNew(second.id, MYTHIC_SHARDS.need)).rejects.toThrow(
    /Void Shards/,
  );
  await give();
  expect(await spent(() => buyOld(second.id))).toBe(0);
});

it("an admin's test purchase is free, on the record at the price shown", async () => {
  const deal = await dealToday();
  const skin = CHAMPION_SKINS.find(
    (s) => s.rarity === "epic" && s.id !== deal,
  )!;
  await expect(buyNew(skin.id, 3500, boss)).rejects.toThrow(CHANGED);
  await buyNew(skin.id, 4000, boss);
  expect(await owned(boss)).toContain(skin.id);
  const [last] = await rows<{ details: unknown }>(
    "select details from public.arena_admin_audit where action='shop_test_purchase' order by id desc limit 1",
  );
  expect(last.details).toEqual({ item: skin.id, price: 4000 });
});

it("still refuses too few coins and what you own, on both paths", async () => {
  await rows("update public.arena_wallets set balance=100 where player_id=$1", [
    ana,
  ]);
  const skin = CHAMPION_SKINS.find((s) => s.rarity === "common")!;
  const price = shopPrice(skin.id, [], await dealToday())!;
  await expect(buyNew(skin.id, price)).rejects.toThrow(/Not enough coins/);
  await expect(buyOld(skin.id)).rejects.toThrow(/Not enough coins/);
  await rows("insert into public.arena_owned_items values ($1,$2)", [
    ana,
    skin.id,
  ]);
  await expect(buyNew(skin.id, price)).rejects.toThrow(/already own/);
  await expect(buyOld(skin.id)).rejects.toThrow(/already own/);
});

it("players can't reach the shared body or the price functions", async () => {
  const skin = CHAMPION_SKINS[0].id;
  for (const call of [
    `public.arena_buy_checked('${skin}', false, null)`,
    `public.arena_list_price('${ana}', '${skin}', current_date, true)`,
    `public.arena_item_price('${ana}', '${skin}', current_date)`,
    `public.arena_new_price('champion', null, 500)`,
  ]) {
    await as(ana);
    await expect(db.query(`select ${call}`)).rejects.toThrow(
      /permission denied/,
    );
  }
});
