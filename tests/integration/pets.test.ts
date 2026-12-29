import { SPIRE_ITEMS } from "../../packages/shared/src/spire-items";
import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  PET_MAX_DAYS,
  PET_PLANS,
  PET_SKINS,
  STORY_PET_SKINS,
  PET_SKIN_PRICES,
  PET_SPECIES_IDS,
  PET_TRIAL_HOURS,
  petLoadoutOf,
  petStateOf,
} from "../../packages/shared/src/pets";

/**
 * Pets in the database (migration 20261203100000_pets.sql): the catalogue
 * equals pets.ts, the free day, plans that add up and stop at the limit,
 * coins and the ledger, skins kept for good, choosing what follows you,
 * and what the game server reads. Every migration runs, in order.
 */
let db: PGlite;
const player = "00000000-0000-4000-8000-000000000a01";
const other = "00000000-0000-4000-8000-000000000a02";
const HOUR = 3_600_000,
  DAY = 24 * HOUR;

const as = (id: string) =>
  db.exec(
    `reset role; select set_config('request.jwt.claim.sub','${id}',false); set role authenticated`,
  );
const call = async (sql: string, args: unknown[] = []) =>
  (await db.query<{ v: any }>(`select ${sql} as v`, args)).rows[0].v;
const state = async () => petStateOf(await call("public.arena_pet_state()"));
const fails = async (sql: string, args: unknown[], message: RegExp) =>
  expect(db.query(`select ${sql}`, args)).rejects.toThrow(message);
const balance = async () => (await state()).balance;
const setBalance = async (id: string, coins: number) => {
  await db.exec("reset role");
  await db.exec(
    `insert into public.arena_wallets(player_id, balance) values ('${id}', ${coins}) on conflict (player_id) do update set balance = ${coins}`,
  );
  await as(id);
};
const until = (s: Awaited<ReturnType<typeof state>>, sp: string) =>
  Date.parse(s.pets[sp as "sproutling"].powerUntil ?? "") - Date.parse(s.now);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;insert into auth.users values('${player}','{"display_name":"Petter"}'),('${other}','{"display_name":"Other"}');`,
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

describe("pets", () => {
  it("sells what pets.ts lists, at its prices", async () => {
    await db.exec("reset role");
    const skins = (
      await db.query<any>(
        "select id, species, rarity, price, active from public.arena_pet_skins order by id",
      )
    ).rows;
    const plans = (
      await db.query<any>(
        "select id, days, price from public.arena_pet_plans order by days",
      )
    ).rows;
    const rules = [
      await call("public.arena_pet_rule('maxDays')"),
      await call("public.arena_pet_rule('trialHours')"),
    ];
    await as(player);
    expect(rules).toEqual([PET_MAX_DAYS, PET_TRIAL_HOURS]);
    expect(skins).toEqual(
      [
        ...PET_SKINS.map((s) => ({ ...s, sold: true })),
        // The looks Story mode and the Spire give have their row too (the
        // Spire's before their art), but aren't for sale.
        ...[
          ...STORY_PET_SKINS,
          ...SPIRE_ITEMS.filter((i) => i.slot === "pet-look"),
        ].map((s) => ({ ...s, sold: false })),
      ]
        .sort((a, b) => (a.id < b.id ? -1 : 1))
        .map(({ id, species, rarity, sold }) => ({
          id,
          species,
          rarity,
          price: sold ? PET_SKIN_PRICES[rarity] : 0,
          active: sold,
        })),
    );
    expect(plans).toEqual(
      PET_PLANS.map((p) => ({ id: p.id, days: p.days, price: p.price })),
    );
  });

  it("players can't read or write the tables, only call the functions", async () => {
    await as(player);
    for (const t of [
      "arena_pets",
      "arena_pet_choice",
      "arena_pet_skins_owned",
      "arena_pet_skins",
      "arena_pet_plans",
    ])
      await expect(db.query(`select * from public.${t}`)).rejects.toThrow(
        /permission denied/,
      );
    await fails(
      "public.arena_pet_pay($1, 1, 'x')",
      [player],
      /permission denied/,
    );
    await fails(
      "public.arena_pet_wake($1, 'quillpup', interval '1 day')",
      [player],
      /permission denied/,
    );
  });

  it("starts with no pets, and nothing follows you", async () => {
    await as(player);
    const s = await state();
    for (const sp of PET_SPECIES_IDS)
      expect(s.pets[sp]).toEqual({
        adopted: false,
        trialUsed: false,
        powerUntil: null,
      });
    expect(s.skins).toEqual([]);
    expect(s.active).toBeNull();
    expect(await call("public.arena_my_pet()")).toBeNull();
    await fails(
      "public.arena_pet_choose('sproutling', null)",
      [],
      /Wake this pet first/,
    );
  });

  it("the free day: once per species, keeps the pet and makes it follow you", async () => {
    await setBalance(player, 0);
    const s = petStateOf(await call("public.arena_pet_try('sproutling')"));
    expect(s.pets.sproutling.adopted).toBe(true);
    expect(s.pets.sproutling.trialUsed).toBe(true);
    expect(until(s, "sproutling")).toBeGreaterThan(
      PET_TRIAL_HOURS * HOUR - 5000,
    );
    expect(until(s, "sproutling")).toBeLessThanOrEqual(PET_TRIAL_HOURS * HOUR);
    expect(s.active).toBe("sproutling");
    expect(s.balance).toBe(0);
    await fails(
      "public.arena_pet_try('sproutling')",
      [],
      /already had this free day/,
    );
    await fails("public.arena_pet_try('dragon')", [], /no such pet/);
    // The game server reads it with the player's token.
    const mine = petLoadoutOf(await call("public.arena_my_pet()"));
    expect(mine).toMatchObject({
      species: "sproutling",
      skin: "pet-sproutling-classic",
      power: true,
    });
    expect(mine!.until).toBeGreaterThan(Date.now());
  });

  it("a plan costs its coins, adds to the power left and writes the ledger", async () => {
    await setBalance(player, 10_000);
    const before = until(await state(), "sproutling");
    const week = PET_PLANS.find((p) => p.id === "week")!;
    const s = petStateOf(
      await call("public.arena_pet_rent('sproutling', 'week')"),
    );
    expect(s.balance).toBe(10_000 - week.price);
    const after = until(s, "sproutling");
    expect(after - before).toBeGreaterThan(week.days * DAY - 60_000);
    expect(after - before).toBeLessThan(week.days * DAY + 60_000);
    await db.exec("reset role");
    const ledger = (
      await db.query<any>(
        `select amount, reason, ref from public.arena_coin_ledger where player_id = '${player}' and reason = 'pet'`,
      )
    ).rows;
    await as(player);
    expect(ledger).toHaveLength(1);
    expect(ledger[0].amount).toBe(-week.price);
    expect(ledger[0].ref).toMatch(/^pet:sproutling:week:/);
    // Still the pet that follows (renting doesn't switch it).
    expect(s.active).toBe("sproutling");
  });

  it("a plan for a species never woken keeps it, but doesn't take over who follows you", async () => {
    await setBalance(player, 10_000);
    const s = petStateOf(
      await call("public.arena_pet_rent('quillpup', 'day')"),
    );
    expect(s.pets.quillpup).toMatchObject({ adopted: true, trialUsed: false });
    expect(until(s, "quillpup")).toBeGreaterThan(DAY - 60_000);
    expect(s.active).toBe("sproutling");
    // Its free day is still there afterwards, and adds on top.
    const t = petStateOf(await call("public.arena_pet_try('quillpup')"));
    expect(until(t, "quillpup")).toBeGreaterThan(
      DAY + PET_TRIAL_HOURS * HOUR - 60_000,
    );
  });

  it("refuses a plan past the limit, before taking any coins", async () => {
    await setBalance(player, 100_000);
    // 30 + 30 + 30 days on top of the week and a day: under 120.
    for (let i = 0; i < 3; i++)
      await call("public.arena_pet_rent('sproutling', 'month')");
    const coins = await balance();
    const left = until(await state(), "sproutling");
    expect(left).toBeGreaterThan(90 * DAY);
    expect(left).toBeLessThan(PET_MAX_DAYS * DAY);
    await fails(
      "public.arena_pet_rent('sproutling', 'month')",
      [],
      /more than 120 days/,
    );
    expect(await balance()).toBe(coins);
    await fails(
      "public.arena_pet_rent('sproutling', 'year')",
      [],
      /no such plan/,
    );
  });

  it("not enough coins: nothing changes", async () => {
    await setBalance(player, 50);
    const before = await state();
    await fails(
      "public.arena_pet_rent('shellkin', 'day')",
      [],
      /Not enough coins/,
    );
    const after = await state();
    expect(after.pets.shellkin).toEqual(before.pets.shellkin);
    expect(after.balance).toBe(50);
    await fails(
      "public.arena_pet_buy_skin('pet-shellkin-sailor')",
      [],
      /Not enough coins/,
    );
    expect((await state()).skins).toEqual([]);
  });

  it("skins: bought once for good, worn only by their own pet", async () => {
    await setBalance(player, 10_000);
    const skin = PET_SKINS.find((s) => s.id === "pet-sproutling-honeybee")!;
    const s = petStateOf(
      await call("public.arena_pet_buy_skin('pet-sproutling-honeybee')"),
    );
    expect(s.skins).toEqual(["pet-sproutling-honeybee"]);
    expect(s.balance).toBe(10_000 - PET_SKIN_PRICES[skin.rarity]);
    await fails(
      "public.arena_pet_buy_skin('pet-sproutling-honeybee')",
      [],
      /already own/,
    );
    await fails(
      "public.arena_pet_buy_skin('pet-sproutling-classic')",
      [],
      /not for sale/,
    );
    // Wear it.
    const worn = petStateOf(
      await call(
        "public.arena_pet_choose('sproutling', 'pet-sproutling-honeybee')",
      ),
    );
    expect(worn.wearing).toEqual({ sproutling: "pet-sproutling-honeybee" });
    expect(await call("public.arena_my_pet()")).toMatchObject({
      species: "sproutling",
      skin: "pet-sproutling-honeybee",
      power: true,
    });
    // Not on another species, not one you don't own.
    await fails(
      "public.arena_pet_choose('quillpup', 'pet-sproutling-honeybee')",
      [],
      /don't own that skin for this pet/,
    );
    await fails(
      "public.arena_pet_choose('sproutling', 'pet-sproutling-lotus')",
      [],
      /don't own that skin/,
    );
    // Switch pet, then back: each keeps its own skin.
    const q = petStateOf(
      await call("public.arena_pet_choose('quillpup', null)"),
    );
    expect(q.active).toBe("quillpup");
    expect(q.wearing).toEqual({ sproutling: "pet-sproutling-honeybee" });
    expect(await call("public.arena_my_pet()")).toMatchObject({
      species: "quillpup",
      skin: "pet-quillpup-classic",
    });
    await call(
      "public.arena_pet_choose('sproutling', 'pet-sproutling-honeybee')",
    );
    // Back to the classic look.
    const c = petStateOf(
      await call(
        "public.arena_pet_choose('sproutling', 'pet-sproutling-classic')",
      ),
    );
    expect(c.wearing).toEqual({});
  });

  it("puts the pet away, and an asleep power still follows as company", async () => {
    await as(player);
    const s = petStateOf(await call("public.arena_pet_choose(null, null)"));
    expect(s.active).toBeNull();
    expect(await call("public.arena_my_pet()")).toBeNull();
    // Power runs out: the pet is kept and still follows, without power.
    await db.exec("reset role");
    await db.exec(
      `update public.arena_pets set power_until = now() - interval '1 minute' where player_id = '${player}' and species = 'quillpup'`,
    );
    await as(player);
    await call("public.arena_pet_choose('quillpup', null)");
    const mine = petLoadoutOf(await call("public.arena_my_pet()"));
    expect(mine).toMatchObject({ species: "quillpup", power: false });
    // And waking it again starts from now, not from the past.
    const r = petStateOf(
      await call("public.arena_pet_rent('quillpup', 'day')"),
    );
    expect(until(r, "quillpup")).toBeGreaterThan(DAY - 60_000);
    expect(until(r, "quillpup")).toBeLessThanOrEqual(DAY);
  });

  it("one player's pets are theirs alone", async () => {
    await as(other);
    const s = await state();
    for (const sp of PET_SPECIES_IDS) expect(s.pets[sp].adopted).toBe(false);
    expect(s.skins).toEqual([]);
    expect(await call("public.arena_my_pet()")).toBeNull();
  });

  it("testers pay nothing, on the record", async () => {
    await db.exec("reset role");
    await db.exec(
      `insert into public.arena_admins(user_id) values ('${other}') on conflict do nothing`,
    );
    await setBalance(other, 0);
    const s = petStateOf(
      await call("public.arena_pet_rent('shellkin', 'month')"),
    );
    expect(s.pets.shellkin.adopted).toBe(true);
    expect(s.balance).toBe(0);
    await db.exec("reset role");
    const audit = (
      await db.query<any>(
        `select action from public.arena_admin_audit where actor_id = '${other}'`,
      )
    ).rows;
    await as(player);
    expect(audit.map((a) => a.action)).toContain("pet_test_purchase");
  });
});
