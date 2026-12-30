import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  NAME_CHANGE_COINS,
  NAME_CHANGE_DAYS,
  nameChangedSchema,
  nameChangePrice,
  nameStatusSchema,
} from "../../packages/shared/src/accounts";
import { openShopDb, type ShopDb } from "../helpers/shop-db";

// Migration 20261230100000: the first name change is free, each later one
// costs NAME_CHANGE_COINS; the name and the coins change together or not at
// all; apps 1.x (arena_change_name) never pay.
const ana = "00000000-0000-4000-8000-0000000020a1";
const rude = "00000000-0000-4000-8000-0000000020a2";
const admin = "00000000-0000-4000-8000-0000000020a3";
let shop: ShopDb;

beforeAll(async () => {
  shop = await openShopDb({
    [ana]: "Ana",
    [rude]: "Big Sh1t",
    [admin]: "Boss",
  });
  await shop.rows("insert into public.arena_admins values ($1)", [admin]);
}, 120_000);
afterAll(async () => shop.db.close());
beforeEach(async () => {
  await shop.rows("delete from public.arena_coin_ledger");
  await shop.rows("delete from public.arena_admin_audit");
  await shop.rows(
    "update public.arena_profiles set display_name='Ana' where id=$1",
    [ana],
  );
  await shop.rows("update public.arena_profiles set name_changed_at=null");
});

const call = async (id: string, sql: string, args: unknown[] = []) => {
  await shop.as(id);
  return (await shop.db.query<{ v: unknown }>(sql, args)).rows[0].v;
};
/** As version 2.0 changes a name: with the price it showed. */
const change = async (id: string, name: string, price: number | null) =>
  nameChangedSchema.parse(
    await call(id, "select public.arena_change_name_at($1,$2) v", [
      name,
      price,
    ]),
  );
/** As apps 1.x do. */
const oldChange = (id: string, name: string) =>
  call(id, "select public.arena_change_name($1) v", [name]);
const status = async (id: string) =>
  nameStatusSchema.parse(await call(id, "select public.arena_name_status() v"));
const nameOf = async (id: string) =>
  (
    await shop.rows<{ n: string }>(
      "select display_name n from public.arena_profiles where id=$1",
      [id],
    )
  )[0].n;
const ledger = (id: string) =>
  shop.rows<{ amount: number; reason: string }>(
    "select amount, reason from public.arena_coin_ledger where player_id=$1 order by id",
    [id],
  );
/** The player last changed their name this many days ago. */
const changedAgo = (id: string, days: number) =>
  shop.rows(
    "update public.arena_profiles set name_changed_at = now() - make_interval(days => $2) where id=$1",
    [id, days],
  );
const refused = async (
  what: Promise<unknown>,
  reason: RegExp,
  id = ana,
  name = "Ana",
  coins = 5000,
) => {
  await expect(what).rejects.toThrow(reason);
  expect(await nameOf(id)).toBe(name);
  expect(await shop.balance(id)).toBe(coins);
  expect(await ledger(id)).toEqual([]);
};
const PAID = [{ amount: -NAME_CHANGE_COINS, reason: "name" }];

it("the database's price is the one the app shows", async () => {
  const [{ first, later }] = await shop.rows<{ first: number; later: number }>(
    "select public.arena_name_price(null) as first, public.arena_name_price(now()) as later",
  );
  expect(first).toBe(nameChangePrice({ changedAt: null }));
  expect(later).toBe(nameChangePrice({ changedAt: "2026-12-29T00:00:00Z" }));
  expect(later).toBe(NAME_CHANGE_COINS);
  expect((await status(ana)).days).toBe(NAME_CHANGE_DAYS);
});

describe("a change by version 2.0", () => {
  beforeEach(() => shop.reset(ana, 5000));

  it("is free the first time", async () => {
    const done = await change(ana, " Nova  Star ", 0);
    expect(done.balance).toBe(5000);
    expect(Date.parse(done.nextAt!) - Date.parse(done.changedAt!)).toBe(
      NAME_CHANGE_DAYS * 86_400_000,
    );
    expect(await nameOf(ana)).toBe("Nova Star");
    expect(await ledger(ana)).toEqual([]);
  });

  it("is refused at 13 days and paid for at 14, exactly once", async () => {
    await changedAgo(ana, 13);
    await refused(change(ana, "Nova", NAME_CHANGE_COINS), /name again on/);
    await changedAgo(ana, 14);
    expect((await change(ana, "Nova", NAME_CHANGE_COINS)).balance).toBe(4000);
    expect(await nameOf(ana)).toBe("Nova");
    // A second tap, with the same name or another: nothing more is taken.
    for (const name of ["Nova", "Nova Two"])
      await expect(change(ana, name, NAME_CHANGE_COINS)).rejects.toThrow(
        /already your name|name again on/,
      );
    expect(await nameOf(ana)).toBe("Nova");
    expect(await shop.balance(ana)).toBe(4000);
    expect(await ledger(ana)).toEqual(PAID);
  });

  it("takes a balance of exactly the price, and refuses one coin less", async () => {
    await changedAgo(ana, 20);
    await shop.reset(ana, NAME_CHANGE_COINS - 1);
    await refused(
      change(ana, "Nova", NAME_CHANGE_COINS),
      /Not enough coins/,
      ana,
      "Ana",
      NAME_CHANGE_COINS - 1,
    );
    // Refused, the 14 days didn't start again.
    expect(Date.parse((await status(ana)).nextAt!)).toBeLessThan(Date.now());
    await shop.reset(ana, NAME_CHANGE_COINS);
    expect((await change(ana, "Nova", NAME_CHANGE_COINS)).balance).toBe(0);
  });

  it("refuses a player who never had a wallet", async () => {
    await changedAgo(ana, 20);
    await shop.rows("delete from public.arena_wallets where player_id=$1", [
      ana,
    ]);
    await expect(change(ana, "Nova", NAME_CHANGE_COINS)).rejects.toThrow(
      /Not enough coins/,
    );
    expect(await nameOf(ana)).toBe("Ana");
  });

  it("takes nothing for a name that is refused", async () => {
    await changedAgo(ana, 20);
    for (const [name, reason] of [
      ["Dick Moves", /isn't allowed/],
      ["", /1 to 20/],
      ["A".repeat(21), /1 to 20/],
      ["!!!", /letter or number/],
      ["Ana", /already your name/],
      ["No\u200bva", /can't be shown/],
    ] as const)
      await refused(change(ana, name, NAME_CHANGE_COINS), reason);
  });

  it("takes nothing when the price shown isn't the price now", async () => {
    // Shown free, but it costs (changed on another device since).
    await changedAgo(ana, 20);
    for (const shown of [0, 999, 1001, null])
      await refused(change(ana, "Nova", shown), /price has changed/);
    // Shown at a price, but it is free.
    await shop.rows("update public.arena_profiles set name_changed_at=null");
    await refused(change(ana, "Nova", NAME_CHANGE_COINS), /price has changed/);
  });

  it("costs an administrator nothing, on the record", async () => {
    await shop.reset(admin, 10);
    await changedAgo(admin, 20);
    expect((await change(admin, "Chief", NAME_CHANGE_COINS)).balance).toBe(10);
    expect(await ledger(admin)).toEqual([]);
    expect(
      await shop.rows("select action from public.arena_admin_audit"),
    ).toEqual([{ action: "name_test_purchase" }]);
  });

  it("is only for signed-in players", async () => {
    await shop.db.exec("reset role;set role anon");
    await expect(
      shop.db.query("select public.arena_change_name_at('X',0)"),
    ).rejects.toThrow(/permission denied/);
    await shop.rows("select set_config('request.jwt.claim.sub','',false)");
    await shop.db.exec("set role authenticated");
    await expect(
      shop.db.query("select public.arena_change_name_at('X',0)"),
    ).rejects.toThrow(/Login required/);
    for (const inner of [
      "arena_name_price(null)",
      "arena_grant(null,1,'','',null)",
    ])
      await expect(shop.db.query(`select public.${inner}`)).rejects.toThrow(
        /permission denied/,
      );
  });
});

describe("an app 1.x", () => {
  it("never pays, and keeps its 14 days", async () => {
    await shop.reset(ana, 5000);
    await oldChange(ana, "Nova");
    await expect(oldChange(ana, "Nova Two")).rejects.toThrow(/name again on/);
    await changedAgo(ana, 14);
    await oldChange(ana, "Nova Two");
    expect(await nameOf(ana)).toBe("Nova Two");
    expect(await shop.balance(ana)).toBe(5000);
    expect(await ledger(ana)).toEqual([]);
    // Its change counts as the free first one on 2.0.
    expect(nameChangePrice(await status(ana))).toBe(NAME_CHANGE_COINS);
  });
});

describe("a name that was taken away", () => {
  const adminRename = (name: string, suspended = false) =>
    call(admin, "select public.arena_admin_update_player($1,$2,$3) v", [
      ana,
      name,
      suspended,
    ]);

  it("by the filter at sign-up: the next change is free and at once", async () => {
    expect(await nameOf(rude)).toBe("Trainer");
    await shop.reset(rude, 5000);
    expect((await change(rude, "Nova", 0)).balance).toBe(5000);
  });

  it.each([
    ["version 2.0", () => change(ana, "Nova", 0)],
    ["an app 1.x", () => oldChange(ana, "Nova")],
  ])("by an administrator: free and at once on %s", async (_app, next) => {
    await shop.reset(ana, 5000);
    await changedAgo(ana, 3);
    await adminRename("Trainer");
    expect(await status(ana)).toMatchObject({ changedAt: null, nextAt: null });
    await next();
    expect(await nameOf(ana)).toBe("Nova");
    expect(await shop.balance(ana)).toBe(5000);
    // Only that one: the change after it waits and costs.
    await expect(change(ana, "Nova Two", 0)).rejects.toThrow(/name again on/);
    expect(nameChangePrice(await status(ana))).toBe(NAME_CHANGE_COINS);
  });

  it("isn't one when an administrator only suspends or allows them", async () => {
    await changedAgo(ana, 3);
    await adminRename("Ana", true);
    await adminRename("Ana", false);
    expect(nameChangePrice(await status(ana))).toBe(NAME_CHANGE_COINS);
  });
});

it("a paid change spends earned coins before bought ones", async () => {
  await shop.rows("delete from public.arena_wallets where player_id=$1", [ana]);
  await changedAgo(ana, 20);
  const grant = (coins: number, reason: string) =>
    shop.rows("select public.arena_grant($1,$2,$3,$3,current_date)", [
      ana,
      coins,
      reason,
    ]);
  const bought = async () =>
    (
      await shop.rows<{ b: number }>("select public.arena_bought_coins($1) b", [
        ana,
      ])
    )[0].b;
  await grant(1200, "iap-coins");
  await grant(700, "pvp");
  await change(ana, "Nova", NAME_CHANGE_COINS);
  // 700 earned went first, then 300 bought: a refund finds 900.
  expect(await bought()).toBe(900);
});
