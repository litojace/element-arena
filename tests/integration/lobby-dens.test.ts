import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  DEN_IDS,
  DENS,
  denOpen,
  denStateOf,
  type DenId,
} from "../../packages/shared/src/lobby-dens";

/**
 * Dens in the database (migrations 20261205120000_lobby_dens.sql,
 * 20261222130000_snow_cabin_level.sql and
 * 20270102220000_rooftop_den_level.sql): the rules equal lobby-dens.ts, free
 * dens from the start, level dens at their level, bought dens for coins with
 * a ledger row, choosing only what is open, the den the game server reads
 * for a party, and the apps built when the Snow Cabin and the Rooftop
 * cost coins. Every
 * migration runs, in order.
 */
let db: PGlite;
const player = "00000000-0000-4000-8000-000000000d01";
const other = "00000000-0000-4000-8000-000000000d02";
const oldCabinApp = "00000000-0000-4000-8000-000000000d03";
const cabinBuyer = "00000000-0000-4000-8000-000000000d04";
const oldRoofApp = "00000000-0000-4000-8000-000000000d05";
const roofBuyer = "00000000-0000-4000-8000-000000000d06";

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
const balance = (id = player) =>
  asAdmin(id, async () =>
    Number(
      (
        await db.query<{ v: number }>(
          `select balance as v from public.arena_wallets where player_id = '${id}'`,
        )
      ).rows[0]?.v ?? 0,
    ),
  );

/** The coins a player's den purchases took, from the ledger. */
const denCharges = (id: string) =>
  asAdmin(
    id,
    async () =>
      (
        await db.query<{ amount: number; ref: string }>(
          `select amount, ref from public.arena_coin_ledger where player_id = '${id}' and reason = 'den'`,
        )
      ).rows,
  );

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;insert into auth.users values('${player}','{"display_name":"Denny"}'),('${other}','{"display_name":"Other"}'),('${oldCabinApp}','{"display_name":"Oldie"}'),('${cabinBuyer}','{"display_name":"Early"}'),('${oldRoofApp}','{"display_name":"Oldroof"}'),('${roofBuyer}','{"display_name":"Roofy"}');`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
  for (const id of [
    other,
    oldCabinApp,
    cabinBuyer,
    oldRoofApp,
    roofBuyer,
    player,
  ]) {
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
    expect(await asAdmin(player, () => call("public.arena_den_ids()"))).toEqual(
      [...DEN_IDS],
    );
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
    // Yours by level: listed with what you bought, and never charged for.
    expect(denStateOf(await call("public.arena_dens()")).owned).toEqual([
      "dojo",
    ]);
    // A free den was never sold.
    await fails("public.arena_buy_den('tree')", [], /not for sale/);
  });

  it("sells a coin den once, charges the ledger, then lets you use it", async () => {
    const price = (DENS.space.unlock as { price: number }).price;
    await fails("public.arena_choose_den('space')", [], /Buy this den first/);
    await setBalance(player, price - 1);
    await fails("public.arena_buy_den('space')", [], /Not enough coins/);
    // A refused buy keeps nothing.
    expect(denStateOf(await call("public.arena_dens()")).owned).toEqual([
      "dojo",
    ]);
    await setBalance(player, price + 40);
    const bought = await call("public.arena_buy_den('space')");
    expect(denStateOf(bought).owned).toEqual(["space", "dojo"]);
    expect(bought.balance).toBe(40);
    expect(await balance()).toBe(40);
    const ledger = await denCharges(player);
    expect(ledger).toHaveLength(1);
    expect(ledger[0].amount).toBe(-price);
    expect(ledger[0].ref).toMatch(/^space:/);
    await fails("public.arena_buy_den('space')", [], /already own/);
    expect(await balance()).toBe(40);
    expect(denStateOf(await call("public.arena_choose_den('space')")).den).toBe(
      "space",
    );
  });

  it("keeps each player's dens their own", async () => {
    await as(other);
    expect(denStateOf(await call("public.arena_dens()"))).toEqual({
      den: "club",
      owned: [],
    });
    await fails("public.arena_choose_den('space')", [], /Buy this den first/);
    await as(player);
    expect(await call("public.arena_my_den()")).toBe("space");
  });

  // Apps already out carry the list as it was: the Snow Cabin costs 1,500
  // coins in 1.0 and 1.1, the Rooftop 2,500 in 1.0 to 1.2, and only `owned`
  // opens them (their denOpen and picker).
  describe.each([
    { den: "cabin", level: 15, oldApp: oldCabinApp },
    { den: "roof", level: 40, oldApp: oldRoofApp },
  ] as const)("an app built when $den cost coins", ({ den, level, oldApp }) => {
    const oldDenOpen = (owned: readonly DenId[]) => owned.includes(den);
    const need = (DENS[den].unlock as { level: number }).level;

    it("is never charged, and is told the level under its level", async () => {
      await as(oldApp);
      await setBalance(oldApp, 5000);
      await setXp(oldApp, (await xpFor(need)) - 25);
      await as(oldApp);
      const { owned } = denStateOf(await call("public.arena_dens()"));
      expect(oldDenOpen(owned)).toBe(false);
      for (const ask of ["arena_buy_den", "arena_choose_den"])
        await fails(
          `public.${ask}('${den}')`,
          [],
          new RegExp(`Reach level ${level} to use this den`),
        );
      expect(await balance(oldApp)).toBe(5000);
      expect(await denCharges(oldApp)).toEqual([]);
    });

    it("shows it as yours at its level, and a buy answers for free", async () => {
      await setXp(oldApp, await xpFor(need));
      await as(oldApp);
      const { owned } = denStateOf(await call("public.arena_dens()"));
      expect(oldDenOpen(owned)).toBe(true);
      // Levelled up with the app open: it still shows the price, and buys,
      // then chooses. A second buy (a retry) is answered the same.
      for (let i = 0; i < 2; i++) {
        const bought = await call(`public.arena_buy_den('${den}')`);
        expect(oldDenOpen(denStateOf(bought).owned)).toBe(true);
        expect(bought.balance).toBe(5000);
      }
      expect(
        denStateOf(await call(`public.arena_choose_den('${den}')`)).den,
      ).toBe(den);
      expect(await balance(oldApp)).toBe(5000);
      expect(await denCharges(oldApp)).toEqual([]);
    });
  });

  it.each([
    ["cabin", cabinBuyer],
    ["roof", roofBuyer],
  ] as const)(
    "keeps %s for whoever bought it, at any level",
    async (den, earlyBuyer) => {
      await asAdmin(earlyBuyer, () =>
        db.exec(
          `insert into public.arena_dens_owned(player_id, den) values ('${earlyBuyer}', '${den}')`,
        ),
      );
      const { owned } = denStateOf(await call("public.arena_dens()"));
      expect(owned).toEqual([den]);
      expect(denOpen(den, 1, owned)).toBe(true);
      expect(
        denStateOf(await call(`public.arena_choose_den('${den}')`)).den,
      ).toBe(den);
      expect(await call("public.arena_my_den()")).toBe(den);
    },
  );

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
