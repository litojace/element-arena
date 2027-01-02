import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";

/**
 * The real database (every migration, in memory) with a few players signed
 * up, for tests of what the Shop charges.
 */
export async function openShopDb(players: Record<string, string>) {
  const db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  const owner = () => db.exec("reset role");
  /** The next statements run as this signed-in player. */
  const as = (id: string) =>
    db.exec(
      `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;`,
    );
  async function rows<T>(sql: string, args: unknown[] = []) {
    await owner();
    return (await db.query<T>(sql, args)).rows;
  }
  for (const [id, name] of Object.entries(players)) {
    await rows("insert into auth.users values ($1, $2)", [
      id,
      JSON.stringify({ display_name: name }),
    ]);
    await as(id);
    await db.query("select public.arena_me()");
  }
  await owner();
  return {
    db,
    owner,
    as,
    rows,
    balance: async (id: string) =>
      (
        await rows<{ b: number }>(
          "select balance b from public.arena_wallets where player_id=$1",
          [id],
        )
      )[0].b,
    /** Everything to wear they own, pets' looks (their own table) too. */
    owned: async (id: string) =>
      (
        await rows<{ i: string }>(
          `select item_id i from public.arena_owned_items where player_id=$1
            union all
           select skin_id from public.arena_pet_skins_owned where player_id=$1`,
          [id],
        )
      ).map((r) => r.i),
    /** Today's deal as the database picks it. */
    dealToday: async () =>
      (
        await rows<{ i: string }>(
          "select item_id i from public.arena_shop_picks(public.arena_today()) where deal",
        )
      )[0]?.i ?? null,
    /** Everybody's purchases undone, and this player's coins set. */
    reset: async (id: string, coins: number) => {
      await owner();
      await db.exec(
        `delete from public.arena_owned_items; delete from public.arena_mythic_shards;`,
      );
      await rows(
        `insert into public.arena_wallets(player_id,balance) values ($1,$2)
         on conflict (player_id) do update set balance=excluded.balance`,
        [id, coins],
      );
    },
  };
}
export type ShopDb = Awaited<ReturnType<typeof openShopDb>>;
