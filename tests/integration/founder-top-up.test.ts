import type { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import {
  FOUNDER_PACK,
  FOUNDER_TOP_UP,
  IAP_LEDGER,
} from "../../packages/shared/src/founder-pack";
import { openDatabase, signUp, type Player } from "./player-trail";

// Migration 20270101130000: the Founder pack gives 12,000 coins, and a real
// purchase that was granted 6,000 gets the other 6,000, once
// (docs/founder-pack.md, "From 6,000 to 12,000 coins").
const NEW = "supabase/migrations/20270101130000_founder_12000_coins.sql";
/** The grant as it was in production until then: 6,000 coins. */
const OLD = "supabase/migrations/20261218180000_founder_grant_caller.sql";
const OLD_COINS = 6000;
const TOP_UP = 6000;

let db: PGlite;
const ana: Player = { id: "a2a2a2a2-0000-4000-8000-00000000ac01", name: "Ana" };
const ben: Player = { id: "a2a2a2a2-0000-4000-8000-00000000ac02", name: "Ben" };
const tokens = new Map<string, string>();
let refs = 0;

async function service<T>(sql: string, args: unknown[] = []) {
  await db.exec("reset role;set role service_role");
  return (await db.query<{ r: T }>(sql, args)).rows[0].r;
}
async function owner<T>(sql: string, args: unknown[] = []) {
  await db.exec("reset role");
  return (await db.query<{ r: T }>(sql, args)).rows[0]?.r;
}
const run = async (file: string) => {
  await db.exec("reset role");
  await db.exec(await readFile(file, "utf8"));
};
const buy = (
  player: Player,
  tx: string,
  environment: "Production" | "Sandbox" = "Production",
) =>
  service<{ balance: number; duplicate: boolean }>(
    "select public.arena_iap_founder_grant($1::jsonb) r",
    [
      {
        store: "apple",
        transactionId: tx,
        originalTransactionId: tx,
        token: tokens.get(player.id),
        productId: FOUNDER_PACK.productId,
        environment,
        purchasedAt: "2026-12-26T10:00:00Z",
        receipt: "signed.jws.payload",
      },
    ],
  );
/** The app told its player of the pack: the welcome was shown. */
const welcomed = (player: Player, tx: string) =>
  service<boolean>("select public.arena_iap_founder_tell($1::jsonb) r", [
    { store: "apple", transactionId: tx, player: player.id },
  ]);
const refund = (tx: string) =>
  service<object>("select public.arena_iap_founder_revoke($1::jsonb) r", [
    { store: "apple", transactionId: tx },
  ]);
const gift = (player: Player) =>
  service<number>("select public.arena_iap_founder_gift($1) r", [player.id]);
const giftSeen = (player: Player) =>
  service("select public.arena_iap_founder_gift_seen($1) r", [player.id]);
const move = (player: Player, coins: number) =>
  owner("select public.arena_grant($1,$2,$3,$4,current_date) r", [
    player.id,
    coins,
    coins < 0 ? "buy" : "pvp",
    `ref-${++refs}`,
  ]);
const balance = async (player: Player) =>
  (await owner<number>(
    "select balance as r from public.arena_wallets where player_id=$1",
    [player.id],
  )) ?? 0;
const bought = (player: Player) =>
  owner<number>("select public.arena_bought_coins($1) r", [player.id]);
const ledger = (player: Player) =>
  owner<unknown>(
    `select coalesce(jsonb_agg(jsonb_build_array(reason, amount, ref) order by id), '[]') as r
       from public.arena_coin_ledger where player_id=$1 and reason like 'iap-%'`,
    [player.id],
  );
const purchase = (tx: string) =>
  owner<object>(
    `select jsonb_build_object('coins', coins, 'topUp', top_up, 'at', top_up_at is not null) as r
       from public.arena_iap_purchases where transaction_id=$1`,
    [tx],
  );

beforeAll(async () => {
  db = await openDatabase();
}, 120000);
afterAll(async () => db.close());
beforeEach(async () => {
  await db.exec(
    "reset role;delete from public.arena_iap_purchases;delete from auth.users",
  );
  for (const p of [ana, ben]) {
    await signUp(db, p);
    tokens.set(
      p.id,
      await service<string>("select public.arena_iap_account_token($1) r", [
        p.id,
      ]),
    );
  }
  // Each test starts before the change, as production does.
  await run(OLD);
});

it("the numbers are the owner's: 6,000 + 6,000 = 12,000", () => {
  expect(FOUNDER_TOP_UP).toEqual({ granted: OLD_COINS, coins: TOP_UP });
  expect(FOUNDER_PACK.coins).toBe(OLD_COINS + TOP_UP);
});

it("an old real purchase gets the other 6,000, on the ledger and on the purchase", async () => {
  await buy(ana, "tx-old");
  expect(await balance(ana)).toBe(6000);
  await run(NEW);
  expect(await balance(ana)).toBe(12000);
  expect(await ledger(ana)).toEqual([
    [IAP_LEDGER.grant, 6000, "apple:tx-old"],
    [IAP_LEDGER.topUp, 6000, "apple:tx-old"],
  ]);
  expect(await purchase("tx-old")).toEqual({
    coins: 12000,
    topUp: 6000,
    at: true,
  });
  expect(await bought(ana)).toBe(12000);
});

it("a new purchase gives 12,000 and no top-up, however often the migration runs", async () => {
  await run(NEW);
  expect(await buy(ana, "tx-new")).toMatchObject({ balance: 12000 });
  await run(NEW);
  expect(await gift(ana)).toBe(0);
  expect(await balance(ana)).toBe(12000);
  expect(await purchase("tx-new")).toEqual({
    coins: 12000,
    topUp: 0,
    at: false,
  });
});

it("run twice, and asked for again, it pays once", async () => {
  await buy(ana, "tx-old");
  await run(NEW);
  await run(NEW);
  await gift(ana);
  await owner("select public.arena_iap_founder_top_up() as r");
  expect(await balance(ana)).toBe(12000);
  expect(await ledger(ana)).toHaveLength(2);
});

it("a sandbox purchase gets none", async () => {
  await buy(ana, "tx-test", "Sandbox");
  await run(NEW);
  expect(await gift(ana)).toBe(0);
  expect(await balance(ana)).toBe(6000);
  expect(await purchase("tx-test")).toMatchObject({ coins: 6000, topUp: 0 });
});

it("a purchase refunded before gets none, and the one bought after it gives 12,000", async () => {
  await buy(ana, "tx-old");
  await refund("tx-old");
  await run(NEW);
  expect(await gift(ana)).toBe(0);
  expect(await balance(ana)).toBe(0);
  expect(await buy(ana, "tx-again")).toMatchObject({ balance: 12000 });
  expect(await gift(ana)).toBe(0);
});

it("refunded after the top-up: all 12,000 go back, never the earned coins", async () => {
  await move(ana, 700);
  await buy(ana, "tx-old");
  await run(NEW);
  expect(await refund("tx-old")).toEqual({
    found: true,
    duplicate: false,
    takenBack: 12000,
    clawbackDue: 0,
  });
  expect(await balance(ana)).toBe(700);
  // The thank-you never comes for a pack that was given back.
  expect(await gift(ana)).toBe(0);
  await run(NEW);
  expect(await balance(ana)).toBe(700);
});

it("refunded after the top-up was partly spent: takes what is left, records the rest", async () => {
  await buy(ana, "tx-old");
  await run(NEW);
  await move(ana, -7000);
  await move(ana, 250);
  expect(await refund("tx-old")).toMatchObject({
    takenBack: 5000,
    clawbackDue: 7000,
  });
  expect(await balance(ana)).toBe(250);
});

it("a purchase still paid 6,000 while the migration ran is topped up when its player opens the game", async () => {
  await run(NEW);
  // The old grant had begun before the new one was in place.
  await run(OLD);
  await buy(ana, "tx-late");
  await welcomed(ana, "tx-late");
  expect(await balance(ana)).toBe(6000);
  expect(await gift(ana)).toBe(TOP_UP);
  expect(await balance(ana)).toBe(12000);
});

it("a top-up on the ledger that the purchase doesn't show stops nobody, and pays nobody twice", async () => {
  await buy(ana, "tx-odd");
  await buy(ben, "tx-good");
  await welcomed(ana, "tx-odd");
  // Both are written at once, so this state needs a hand in the database.
  await owner("select public.arena_grant($1,$2,$3,$4,current_date) r", [
    ana.id,
    TOP_UP,
    IAP_LEDGER.topUp,
    "apple:tx-odd",
  ]);
  const paid = await balance(ana);
  await run(NEW);
  expect(await balance(ben)).toBe(FOUNDER_PACK.coins);
  expect(await balance(ana)).toBe(paid);
  // Her next start is answered: no thank-you, no error.
  expect(await gift(ana)).toBe(0);
  expect(await balance(ana)).toBe(paid);
  expect(await purchase("tx-odd")).toMatchObject({ coins: 6000, topUp: 0 });
});

it("the thank-you: for the buyer alone, until it was seen, then never again", async () => {
  await buy(ana, "tx-old");
  await welcomed(ana, "tx-old");
  await run(NEW);
  expect(await gift(ben)).toBe(0);
  await giftSeen(ben);
  expect(await gift(ana)).toBe(TOP_UP);
  // The app closed before it could show it: it still comes.
  expect(await gift(ana)).toBe(TOP_UP);
  await giftSeen(ana);
  expect(await gift(ana)).toBe(0);
  await run(NEW);
  expect(await gift(ana)).toBe(0);
  expect(await balance(ana)).toBe(12000);
});

it("a buyer not yet welcomed gets the one welcome, which says 12,000: no second thank-you", async () => {
  await buy(ana, "tx-old");
  await run(NEW);
  expect(await balance(ana)).toBe(12000);
  expect(await gift(ana)).toBe(0);
  expect(await welcomed(ana, "tx-old")).toBe(true);
  expect(await gift(ana)).toBe(0);
});

it("a deleted account's purchase is left alone", async () => {
  await buy(ana, "tx-old");
  await db.exec("reset role");
  await db.query("delete from auth.users where id=$1", [ana.id]);
  await run(NEW);
  expect(await purchase("tx-old")).toMatchObject({ coins: 6000, topUp: 0 });
});

it("is for the server only, and the top-up itself for nobody", async () => {
  await run(NEW);
  const refused = async (role: string, sql: string) => {
    await db.exec(`reset role;set role ${role}`);
    await expect(db.query(sql, [ana.id])).rejects.toThrow("permission denied");
  };
  for (const role of ["anon", "authenticated"]) {
    await refused(role, "select public.arena_iap_founder_gift($1)");
    await refused(role, "select public.arena_iap_founder_gift_seen($1)");
  }
  for (const role of ["anon", "authenticated", "service_role"])
    await refused(role, "select public.arena_iap_founder_top_up($1)");
});
