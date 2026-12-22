import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import { SHOP_BUNDLES, shopPrice } from "../../packages/shared/src/shop";

/**
 * Colors are no longer sold (owner, 16 Dec 2026; migration
 * 20261217120000_colors_off_sale.sql). Every migration runs, in order, as
 * production has them: the Shop must sell what the shared catalogue lists,
 * so the price the app shows is the price the database charges.
 */
let db: PGlite;
const player = "00000000-0000-4000-8000-000000001216";
const COLORS = [
  "candy-colours",
  "galaxy-colours",
  "retro-colours",
  "festival-colours",
  "garden-colours",
  "winter-colours",
  "seaside-colours",
  "steamworks-colours",
  "borealis-colours",
];

const economy = async () =>
  (await db.query<{ e: any }>("select public.arena_economy() as e")).rows[0].e;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;insert into auth.users values('${player}','{"display_name":"Painter"}');`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  await db.exec(
    `select set_config('request.jwt.claim.sub','${player}',false);set role authenticated`,
  );
  await db.query("select public.arena_me()");
  await db.exec("reset role");
  await db.exec(
    `insert into public.arena_wallets(player_id, balance) values ('${player}', 100000) on conflict (player_id) do update set balance = 100000`,
  );
  await db.exec(
    `select set_config('request.jwt.claim.sub','${player}',false);set role authenticated`,
  );
}, 60000);
afterAll(async () => db.close());

it("keeps the nine Colors rows but sells none of them, alone or in a set", async () => {
  await db.exec("reset role");
  const colors = (
    await db.query<{ id: string; active: boolean }>(
      "select id, active from public.arena_shop_items where id = any($1) order by id",
      [COLORS],
    )
  ).rows;
  const sets = (
    await db.query<{ id: string; items: string[] }>(
      "select id, items from public.arena_shop_items where kind = 'bundle' and id = any($1)",
      [SHOP_BUNDLES.map((b) => b.id)],
    )
  ).rows;
  await db.exec("set role authenticated");
  // The rows stay: arena_owned_items points at them.
  expect(colors).toHaveLength(9);
  expect(colors.every((c) => !c.active)).toBe(true);
  // Each set holds exactly the pieces the shared catalogue lists.
  expect(sets).toHaveLength(SHOP_BUNDLES.length);
  for (const set of sets)
    expect(set.items, set.id).toEqual(
      SHOP_BUNDLES.find((b) => b.id === set.id)!.items,
    );
  await expect(
    db.query("select public.arena_buy_item('candy-colours')"),
  ).rejects.toThrow("not for sale");
});

it("charges for a set what the app shows, and gives no Colors with it", async () => {
  await db.query("select public.arena_buy_item('candy-aura')");
  const before = await economy();
  await db.query("select public.arena_buy_item('candy-set')");
  const after = await economy();
  // Entrance 1,000 + frame 800 + victory 1,800, at 80%.
  expect(shopPrice("candy-set", ["candy-aura"], null)).toBe(2880);
  expect(before.balance - after.balance).toBe(2880);
  expect(after.owned).not.toContain("candy-colours");
});
