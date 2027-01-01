import type { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { COIN_PACKS } from "../../packages/shared/src/coin-packs";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";
import { openDatabase, signUp, type Player } from "./player-trail";

// Migration 20261227140000: a refund takes back coins that were bought, never
// coins that were earned. Which is which is read from the coin ledger, line
// by line, with earned coins spent first (docs/coin-packs.md, "Refunds").
const FILE = "supabase/migrations/20261227140000_refund_bought_coins.sql";
let db: PGlite;
let token: string;
let refs = 0;
const ana: Player = {
  id: "a2a2a2a2-0000-4000-8000-00000000ab01",
  name: "Anazul",
};
const PACK = COIN_PACKS[2]; // 12,000 coins

beforeAll(async () => {
  db = await openDatabase();
}, 120000);
afterAll(async () => db.close());
beforeEach(async () => {
  await db.exec(
    "reset role;delete from public.arena_iap_coin_purchases;delete from public.arena_iap_purchases;delete from auth.users",
  );
  await signUp(db, ana);
  token = await service<string>("select public.arena_iap_account_token($1) r", [
    ana.id,
  ]);
});

async function service<T>(sql: string, args: unknown[] = []) {
  await db.exec("reset role;set role service_role");
  return (await db.query<{ r: T }>(sql, args)).rows[0].r;
}
async function owner<T>(sql: string, args: unknown[] = []) {
  await db.exec("reset role");
  return (await db.query<{ r: T }>(sql, args)).rows[0]?.r;
}
const purchase = (transactionId: string, productId: string) => ({
  store: "apple",
  transactionId,
  originalTransactionId: transactionId,
  token,
  productId,
  quantity: 1,
  environment: "Production",
  purchasedAt: "2026-12-26T10:00:00Z",
  receipt: "signed.jws.payload",
});
const buy = (tx: string) =>
  service("select public.arena_iap_coins_credit($1::jsonb) r", [
    { ...purchase(tx, PACK.productId), caller: ana.id },
  ]);
const buyFounder = (tx: string) =>
  service("select public.arena_iap_founder_grant($1::jsonb) r", [
    purchase(tx, FOUNDER_PACK.productId),
  ]);
const refund = (tx: string) =>
  service<object>("select public.arena_iap_coins_revoke($1::jsonb) r", [
    { store: "apple", transactionId: tx },
  ]);
const refundFounder = (tx: string) =>
  service<object>("select public.arena_iap_founder_revoke($1::jsonb) r", [
    { store: "apple", transactionId: tx },
  ]);
/** Coins from play (or an administrator), or spent when below zero. */
const move = (coins: number, reason = coins < 0 ? "buy" : "pvp") =>
  owner("select public.arena_grant($1,$2,$3,$4,current_date) r", [
    ana.id,
    coins,
    reason,
    `ref-${++refs}`,
  ]);
const balance = () =>
  owner<number>(
    "select balance as r from public.arena_wallets where player_id=$1",
    [ana.id],
  );
const bought = () =>
  owner<number | null>("select public.arena_bought_coins($1) r", [ana.id]);

it("spends earned coins first, and a refund leaves the earned ones", async () => {
  await move(3000);
  await buy("tx-1");
  await move(-4000);
  await move(500);
  expect(await balance()).toBe(11500);
  expect(await bought()).toBe(11000);
  expect(await refund("tx-1")).toEqual({
    found: true,
    duplicate: false,
    takenBack: 11000,
    clawbackDue: 1000,
  });
  expect(await balance()).toBe(500);
  expect(await bought()).toBe(0);
});

it("a pack spent whole takes nothing: what is there was earned since", async () => {
  await buy("tx-1");
  await move(-12000);
  await move(2500);
  expect(await refund("tx-1")).toMatchObject({
    takenBack: 0,
    clawbackDue: 12000,
  });
  expect(await balance()).toBe(2500);
});

it("an unspent pack goes back whole, and nothing more", async () => {
  await move(700);
  await buy("tx-1");
  expect(await refund("tx-1")).toMatchObject({
    takenBack: 12000,
    clawbackDue: 0,
  });
  expect(await balance()).toBe(700);
});

it("one refunded pack never takes more than its own size", async () => {
  await buy("tx-1");
  await buy("tx-2");
  await move(-3000);
  expect(await refund("tx-1")).toMatchObject({ takenBack: 12000 });
  expect(await balance()).toBe(9000);
  expect(await refund("tx-2")).toMatchObject({
    takenBack: 9000,
    clawbackDue: 3000,
  });
  expect(await balance()).toBe(0);
});

it("a reversed refund's coins count as bought again", async () => {
  await buy("tx-1");
  await move(-1000);
  await refund("tx-1");
  await service("select public.arena_iap_coins_restore($1::jsonb) r", [
    purchase("tx-1", PACK.productId),
  ]);
  await move(400);
  expect(await bought()).toBe(11000);
  expect(await refund("tx-1")).toMatchObject({ takenBack: 11000 });
  expect(await balance()).toBe(400);
});

it("the Founder pack follows the same rule, and keeps its other steps", async () => {
  await move(1000);
  await buyFounder("tx-f");
  await move(-2500);
  await move(300);
  expect(await refundFounder("tx-f")).toEqual({
    found: true,
    duplicate: false,
    takenBack: 10500,
    clawbackDue: 1500,
  });
  expect(await balance()).toBe(300);
  expect(
    await owner(
      "select count(*)::int as r from public.arena_owned_items where player_id=$1",
      [ana.id],
    ),
  ).toBe(0);
  expect(await refundFounder("tx-f")).toMatchObject({ duplicate: true });
  expect(await balance()).toBe(300);
});

it("coins an administrator gives or takes count as earned", async () => {
  await buy("tx-1");
  await move(800, "admin");
  await move(-500, "admin");
  expect(await bought()).toBe(12000);
  expect(await refund("tx-1")).toMatchObject({ takenBack: 12000 });
  expect(await balance()).toBe(300);
});

it("a ledger that doesn't add up: the balance decides, and the answer says so", async () => {
  await move(1000);
  await buy("tx-1");
  await buyFounder("tx-f");
  await owner(
    "update public.arena_wallets set balance = balance - 5000 where player_id=$1",
    [ana.id],
  );
  expect(await bought()).toBeNull();
  expect(await refund("tx-1")).toEqual({
    found: true,
    duplicate: false,
    takenBack: 12000,
    clawbackDue: 0,
    ledgerOff: true,
  });
  expect(await balance()).toBe(8000);
  expect(await refundFounder("tx-f")).toMatchObject({
    takenBack: 8000,
    clawbackDue: 4000,
    ledgerOff: true,
  });
  expect(await balance()).toBe(0);
});

it("nobody without a wallet, and no player may ask", async () => {
  expect(await bought()).toBe(0);
  for (const role of ["anon", "authenticated", "service_role"]) {
    await db.exec(`reset role;set role ${role}`);
    await expect(
      db.query("select public.arena_bought_coins($1)", [ana.id]),
    ).rejects.toThrow("permission denied");
    await expect(
      db.query("select public.arena_iap_take_back($1,1,'iap-x','x')", [ana.id]),
    ).rejects.toThrow("permission denied");
  }
});

it("changes no player's data, and is safe to run again", async () => {
  await move(3000);
  await buy("tx-1");
  await move(-4000);
  const all = () =>
    owner(
      `select jsonb_build_object(
        'wallets', (select jsonb_agg(w order by player_id) from public.arena_wallets w),
        'ledger', (select jsonb_agg(l order by id) from public.arena_coin_ledger l),
        'packs', (select jsonb_agg(c) from public.arena_iap_coin_purchases c)) as r`,
    );
  const before = await all();
  await db.exec("reset role");
  await db.exec(await readFile(FILE, "utf8"));
  expect(await all()).toEqual(before);
  expect(await refund("tx-1")).toMatchObject({ takenBack: 11000 });
});

it("no migration ever deletes lines of the coin ledger", async () => {
  // A deleted line makes bought and earned coins impossible to tell apart
  // for its player. An account's deletion is the one way they go.
  const prunes =
    /(delete\s+from|truncate(\s+table)?)\s+(only\s+)?(public\.)?arena_coin_ledger\b/i;
  const found: string[] = [];
  for (const file of await readdir("supabase/migrations"))
    if (prunes.test(await readFile(`supabase/migrations/${file}`, "utf8")))
      found.push(file);
  expect(found).toEqual([]);
  expect(
    await owner(
      "select obj_description('public.arena_coin_ledger'::regclass) as r",
    ),
  ).toMatch(/never delete/i);
});
