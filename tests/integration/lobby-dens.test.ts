import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  DEN_IDS,
  DENS,
  denStateOf,
} from "../../packages/shared/src/lobby-dens";

/**
 * Dens in the database (migration 20261205100000_lobby_dens.sql): the rules
 * equal lobby-dens.ts, free dens from the start, level dens at their level,
 * bought dens for coins with a ledger row, choosing only what is open, and
 * the den the game server reads for a party. Every migration runs, in order.
 */
let db: PGlite;
const player = "00000000-0000-4000-8000-000000000d01";
const other = "00000000-0000-4000-8000-000000000d02";

const as = (id: string) =>
  db.exec(
    `reset role; select set_config('request.jwt.claim.sub','${id}',false); set role authenticated`,
  );
const call = async (sql: string, args: unknown[] = []) =>
  (await db.query<{ v: any }>(`select ${sql} as v`, args)).rows[0].v;
const fails = async (sql: string, args: unknown[], message: RegExp) =>
  expect(db.query(`select ${sql}`, args)).rejects.toThrow(message);
const asAdmin = async <T>(id: string, run: () => Promise<T>) => {
  await db.exec("reset role");
  const out = await run();
  await as(id);
  return out;
};
const setBalance = (id: string, coins: number) =>
  asAdmin(id, () =>
    db.exec(
      `insert into public.arena_wallets(player_id, balance) values ('${id}', ${coins}) on conflict (player_id) do update set balance = ${coins}`,
    ),
  );
const setXp = (id: string, xp: number) =>
  asAdmin(id, () =>
    db.exec(
      `insert into public.arena_player_xp(player_id, xp) values ('${id}', ${xp}) on conflict (player_id) do update set xp = ${xp}`,
    ),
  );
/** The least XP that reaches a level. */
const xpFor = (level: number) =>
  asAdmin(player, async () => {
    for (let xp = 0; ; xp += 25)
      if (
        (
          await db.query<{ v: number }>(
            "select public.arena_level_for($1) as v",
            [xp],
          )
        ).rows[0].v >= level
      )
        return xp;
  });
const balance = () =>
  asAdmin(player, async () =>
    Number(
      (
        await db.query<{ v: number }>(
          `select balance as v from public.arena_wallets where player_id = '${player}'`,
        )
      ).rows[0]?.v ?? 0,
    ),
  );

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;insert into auth.users values('${player}','{"display_name":"Denny"}'),('${other}','{"display_name":"Other"}');`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  for (const id of [other, player]) {
    await as(id);
    await db.query("select public.arena_me()");
  }
}, 60000);
afterAll(async () => db.close());

describe("dens", () => {
  it("opens each den as lobby-dens.ts says", async () => {
    await as(player);
    for (const id of DEN_IDS)
      expect(await call("public.arena_den_rule($1)", [id])).toEqual(
        DENS[id].unlock,
      );
    expect(await call("public.arena_den_rule('attic')")).toBeNull();
  });

  it("players can't read or write the tables, only call the functions", async () => {
    await as(player);
    await expect(
      db.query("select * from public.arena_dens_owned"),
    ).rejects.toThrow(/permission denied/);
    await expect(
      db.query("select * from public.arena_preferences"),
    ).rejects.toThrow(/permission denied/);
    await fails(
      "public.arena_den_open($1, 'space')",
      [player],
      /permission denied/,
    );
    await fails("public.arena_den_of($1)", [player], /permission denied/);
  });

  it("starts in the Clubhouse with nothing bought", async () => {
    await as(player);
    expect(denStateOf(await call("public.arena_dens()"))).toEqual({
      den: "club",
      owned: [],
    });
    expect(await call("public.arena_my_den()")).toBe("club");
  });

  it("lets you stand in a free den at once", async () => {
    await as(player);
    const s = denStateOf(await call("public.arena_choose_den('tree')"));
    expect(s.den).toBe("tree");
    expect(await call("public.arena_my_den()")).toBe("tree");
  });

  it("opens a level den only at its level", async () => {
    const need = (DENS.dojo.unlock as { level: number }).level;
    await setXp(player, (await xpFor(need)) - 25);
    await fails("public.arena_choose_den('dojo')", [], /Reach level 8/);
    await setXp(player, await xpFor(need));
    expect(denStateOf(await call("public.arena_choose_den('dojo')")).den).toBe(
      "dojo",
    );
    // Not for sale: it opens by playing.
    await fails("public.arena_buy_den('dojo')", [], /not for sale/);
  });

  it("sells a coin den once, charges the ledger, then lets you use it", async () => {
    const price = (DENS.cabin.unlock as { price: number }).price;
    await fails("public.arena_choose_den('cabin')", [], /Buy this den first/);
    await setBalance(player, price - 1);
    await fails("public.arena_buy_den('cabin')", [], /Not enough coins/);
    // A refused buy keeps nothing.
    expect(denStateOf(await call("public.arena_dens()")).owned).toEqual([]);
    await setBalance(player, price + 40);
    const bought = await call("public.arena_buy_den('cabin')");
    expect(denStateOf(bought).owned).toEqual(["cabin"]);
    expect(bought.balance).toBe(40);
    expect(await balance()).toBe(40);
    const ledger = await asAdmin(
      player,
      async () =>
        (
          await db.query<any>(
            `select amount, reason, ref from public.arena_coin_ledger where player_id = '${player}' and reason = 'den'`,
          )
        ).rows,
    );
    expect(ledger).toHaveLength(1);
    expect(ledger[0].amount).toBe(-price);
    expect(ledger[0].ref).toMatch(/^cabin:/);
    await fails("public.arena_buy_den('cabin')", [], /already own/);
    expect(await balance()).toBe(40);
    expect(denStateOf(await call("public.arena_choose_den('cabin')")).den).toBe(
      "cabin",
    );
  });

  it("keeps each player's dens their own", async () => {
    await as(other);
    expect(denStateOf(await call("public.arena_dens()"))).toEqual({
      den: "club",
      owned: [],
    });
    await fails("public.arena_choose_den('cabin')", [], /Buy this den first/);
    await as(player);
    expect(await call("public.arena_my_den()")).toBe("cabin");
  });

  it("refuses dens that don't exist, and a signed-out caller", async () => {
    await as(player);
    for (const bad of ["attic", "", "Club"]) {
      await fails("public.arena_choose_den($1)", [bad], /no such den/);
      await fails("public.arena_buy_den($1)", [bad], /not for sale/);
    }
    await db.exec(
      "reset role; select set_config('request.jwt.claim.sub','',false); set role anon",
    );
    await fails("public.arena_dens()", [], /permission denied/);
    await fails("public.arena_buy_den('roof')", [], /permission denied/);
    await db.exec("reset role; set role authenticated");
    await fails("public.arena_dens()", [], /Login required/);
  });
});
