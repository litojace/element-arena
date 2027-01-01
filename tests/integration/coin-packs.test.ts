import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import {
  COIN_PACKS,
  COIN_PACK_LEDGER,
  SANDBOX_PACKS_A_DAY,
  coinCreditSchema,
} from "../../packages/shared/src/coin-packs";
import { isIapLedgerReason } from "../../packages/shared/src/founder-pack";

// Migration 20261227130000: coin packs credited once per store transaction,
// refunds before and after the coins are spent, refunds reversed, on every
// migration (docs/coin-packs.md).
let db: PGlite;
const ids = {
  ana: "00000000-0000-4000-8000-00000000c0a1",
  ben: "00000000-0000-4000-8000-00000000c0b1",
};
let ana: string, ben: string;
const FILE = "supabase/migrations/20261227130000_coin_packs.sql";
const [SMALL, , , , BIG] = COIN_PACKS;

const owner = () => db.exec("reset role");
async function one<T>(sql: string, args: unknown[] = []) {
  await db.exec("reset role;set role service_role");
  return (await db.query<{ r: T }>(sql, args)).rows[0].r;
}
const buy = (
  token: string,
  tx: string,
  extra: Record<string, unknown> = {},
) => ({
  store: "apple",
  transactionId: tx,
  token,
  productId: SMALL.productId,
  quantity: 1,
  environment: "Production",
  purchasedAt: "2026-12-26T10:00:00Z",
  receipt: "signed.jws.payload",
  ...extra,
});
type Purchase = ReturnType<typeof buy>;
const credit = async (p: Purchase, caller: string | null) =>
  coinCreditSchema.parse(
    await one("select public.arena_iap_coins_credit($1::jsonb) r", [
      { ...p, caller },
    ]),
  );
const revoke = (p: Partial<Purchase>) =>
  one("select public.arena_iap_coins_revoke($1::jsonb) r", [p]);
const restore = (p: Purchase) =>
  one("select public.arena_iap_coins_restore($1::jsonb) r", [p]);
async function balance(id: string) {
  await owner();
  const r = await db.query<{ r: number }>(
    "select coalesce((select balance from public.arena_wallets where player_id=$1),0) r",
    [id],
  );
  return r.rows[0].r;
}
async function ledger(id: string) {
  await owner();
  return (
    await db.query<{ reason: string; amount: number }>(
      "select reason, amount from public.arena_coin_ledger where player_id=$1 and reason like 'iap-%' order by id",
      [id],
    )
  ).rows.map((r) => [r.reason, r.amount]);
}
async function spend(id: string, coins: number) {
  await owner();
  await db.query("select public.arena_grant($1, $2, 'buy', $3, current_date)", [
    id,
    -coins,
    crypto.randomUUID(),
  ]);
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  for (const f of (await readdir("supabase/migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(await readFile("supabase/migrations/" + f, "utf8"));
}, 120000);
afterAll(async () => db.close());
beforeEach(async () => {
  await db.exec(
    `reset role;delete from public.arena_iap_coin_purchases;delete from auth.users;insert into auth.users values ${Object.entries(
      ids,
    )
      .map(([n, id]) => `('${id}','{"display_name":"${n}"}')`)
      .join(",")}`,
  );
  for (const id of Object.values(ids)) {
    await db.exec(
      `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;select public.arena_me()`,
    );
  }
  const token = (id: string) =>
    one<string>("select public.arena_iap_account_token($1) r", [id]);
  ana = await token(ids.ana);
  ben = await token(ids.ben);
});

it("pays what packages/shared says, for each pack", async () => {
  await owner();
  const rows = await db.query(
    'select product_id as "productId", coins from public.arena_iap_coin_packs order by coins',
  );
  expect(rows.rows).toEqual(
    COIN_PACKS.map(({ productId, coins }) => ({ productId, coins })),
  );
  // The owner's numbers (1 Jan 2027).
  expect(COIN_PACKS.map((p) => p.coins)).toEqual([
    2200, 5800, 12000, 28000, 80000,
  ]);
  for (const [i, pack] of COIN_PACKS.entries()) {
    const before = await balance(ids.ana);
    const p = buy(ana, `tx-${i}`, { productId: pack.productId });
    expect(await credit(p, ids.ana)).toEqual({
      outcome: "credited",
      coins: pack.coins,
      first: true,
      balance: before + pack.coins,
    });
  }
});

it("credits once: sent twice, and from the store and the app at the same moment", async () => {
  const p = buy(ana, "tx-1");
  await credit(p, ids.ana);
  expect(await credit(p, ids.ana)).toMatchObject({
    outcome: "credited",
    coins: 2200,
    first: false,
    balance: 2200,
  });
  const q = buy(ana, "tx-2");
  const all = await Promise.all([
    credit(q, null),
    credit(q, ids.ana),
    credit(q, ids.ana),
  ]);
  expect(all.filter((r) => r.first)).toHaveLength(1);
  expect(await balance(ids.ana)).toBe(4400);
  expect(await ledger(ids.ana)).toEqual([
    [COIN_PACK_LEDGER.credit, 2200],
    [COIN_PACK_LEDGER.credit, 2200],
  ]);
});

it("nothing caps the biggest pack: not the ledger, not the wallet, not a day", async () => {
  const big = COIN_PACKS[4];
  // A hundred at once is the most a store can send, and then one more.
  const many = buy(ana, "tx-big", { productId: big.productId, quantity: 100 });
  const one = buy(ana, "tx-one", { productId: big.productId });
  for (const p of [many, one]) await credit(p, ids.ana);
  expect(await balance(ids.ana)).toBe(101 * big.coins);
  expect(await revoke(many)).toMatchObject({
    takenBack: 100 * big.coins,
    clawbackDue: 0,
  });
  expect(await balance(ids.ana)).toBe(big.coins);
});

it("the same pack bought again pays again; a quantity pays once for all of it", async () => {
  await credit(buy(ana, "tx-1"), ids.ana);
  await credit(buy(ana, "tx-2"), ids.ana);
  const three = buy(ana, "tx-3", { quantity: 3 });
  expect(await credit(three, ids.ana)).toMatchObject({ coins: 6600 });
  await credit(three, ids.ana);
  expect(await balance(ids.ana)).toBe(11000);
  for (const quantity of [0, -1, 101])
    await expect(
      credit(buy(ana, "tx-4", { quantity }), ids.ana),
    ).rejects.toThrow(/check constraint/);
});

it("goes to the account the purchase carries, never to whoever sends it", async () => {
  const p = buy(ana, "tx-1");
  expect(await credit(p, ids.ben)).toEqual({
    outcome: "other",
    coins: 0,
    first: false,
    balance: 0,
  });
  expect(await balance(ids.ana)).toBe(2200);
  expect(await balance(ids.ben)).toBe(0);
  // Her own app still hears of it for the first time.
  expect(await credit(p, ids.ana)).toMatchObject({ first: true, coins: 2200 });
  // Another token on the same transaction moves nothing either.
  expect(await credit({ ...p, token: ben }, ids.ben)).toMatchObject({
    outcome: "other",
  });
  expect(await balance(ids.ben)).toBe(0);
});

it("the sandbox credits so many packs an account a day; real purchases have no limit", async () => {
  const sandbox = { environment: "Sandbox" };
  const raw = (p: Purchase) =>
    one("select public.arena_iap_coins_credit($1::jsonb) r", [
      { ...p, caller: ids.ana },
    ]);
  // A quantity counts for all it holds.
  await credit(buy(ana, "s-0", { ...sandbox, quantity: 3 }), ids.ana);
  for (let i = 3; i < SANDBOX_PACKS_A_DAY; i++)
    await credit(buy(ana, `s-${i}`, sandbox), ids.ana);
  const full = SANDBOX_PACKS_A_DAY * SMALL.coins;
  const late = buy(ana, "s-late", sandbox);
  expect(await raw(late)).toEqual({ outcome: "limit" });
  expect(await balance(ids.ana)).toBe(full);
  // One credited before is still answered as credited.
  expect(await raw(buy(ana, "s-3", sandbox))).toMatchObject({
    outcome: "credited",
  });
  // Another account, and real money, go on.
  await credit(buy(ben, "s-ben", sandbox), ids.ben);
  await credit(buy(ana, "real"), ids.ana);
  expect(await balance(ids.ana)).toBe(full + SMALL.coins);
  // The next day the same receipt pays: nothing was kept against it.
  await owner();
  await db.exec(
    "update public.arena_iap_coin_purchases set recorded_at = recorded_at - interval '1 day'",
  );
  expect(await credit(late, ids.ana)).toMatchObject({ first: true });
  expect(await balance(ids.ana)).toBe(full + 2 * SMALL.coins);
});

it("refuses an unknown account token and a product that isn't a pack", async () => {
  await expect(
    credit(buy(crypto.randomUUID(), "tx-1"), ids.ana),
  ).rejects.toThrow(/Unknown account token/);
  await expect(
    credit(
      buy(ana, "tx-1", { productId: "com.litojace.elementarena.founder" }),
      ids.ana,
    ),
  ).rejects.toThrow(/Not a coin pack/);
  expect(await balance(ids.ana)).toBe(0);
});

it("a refund takes the coins back, once", async () => {
  const p = buy(ana, "tx-1");
  await credit(p, ids.ana);
  expect(await revoke(p)).toEqual({
    found: true,
    duplicate: false,
    takenBack: 2200,
    clawbackDue: 0,
  });
  expect(await revoke(p)).toMatchObject({ duplicate: true, takenBack: 2200 });
  expect(await balance(ids.ana)).toBe(0);
  // Its receipt pays nothing any more.
  expect(await credit(p, ids.ana)).toMatchObject({
    outcome: "refunded",
    first: false,
    balance: 0,
  });
});

it("a refund of spent coins takes what is left, never below zero, and records the rest", async () => {
  const p = buy(ana, "tx-1", { productId: BIG.productId });
  await credit(p, ids.ana);
  const left = 1000;
  const spent = BIG.coins - left;
  await spend(ids.ana, spent);
  // Google's list names the transaction alone.
  expect(await revoke({ store: "apple", transactionId: "tx-1" })).toMatchObject(
    { takenBack: left, clawbackDue: spent },
  );
  expect(await balance(ids.ana)).toBe(0);
  await owner();
  const row = await db.query(
    "select coins_taken_back, clawback_due from public.arena_iap_coin_purchases",
  );
  expect(row.rows).toEqual([{ coins_taken_back: left, clawback_due: spent }]);
  // With nothing left at all, too.
  const q = buy(ben, "tx-2");
  await credit(q, ids.ben);
  await spend(ids.ben, 2200);
  expect(await revoke(q)).toMatchObject({ takenBack: 0, clawbackDue: 2200 });
});

it("a refund that comes before the credit: the receipt pays nothing later", async () => {
  const p = buy(ana, "tx-1");
  expect(await revoke(p)).toMatchObject({ found: true, takenBack: 0 });
  expect(await credit(p, ids.ana)).toMatchObject({
    outcome: "refunded",
    coins: 0,
  });
  expect(await balance(ids.ana)).toBe(0);
  // Unless the refund is reversed: then it pays in full, once.
  expect(await restore(p)).toEqual({ restored: true, coins: 2200 });
  expect(await credit(p, ids.ana)).toMatchObject({
    outcome: "credited",
    coins: 2200,
    first: true,
  });
  expect(await balance(ids.ana)).toBe(2200);
});

it("a reversed refund gives back what it took, and can be refunded again", async () => {
  const p = buy(ana, "tx-1");
  await credit(p, ids.ana);
  await spend(ids.ana, 400);
  await revoke(p);
  expect(await balance(ids.ana)).toBe(0);
  expect(await restore(p)).toEqual({ restored: true, coins: 1800 });
  expect(await restore(p)).toEqual({ restored: false, coins: 0 });
  expect(await balance(ids.ana)).toBe(1800);
  expect(await revoke(p)).toMatchObject({ takenBack: 1800, clawbackDue: 400 });
  expect(await restore(p)).toEqual({ restored: true, coins: 1800 });
  expect(await balance(ids.ana)).toBe(1800);
  const lines = await ledger(ids.ana);
  expect(lines).toEqual([
    [COIN_PACK_LEDGER.credit, 2200],
    [COIN_PACK_LEDGER.refund, -1800],
    [COIN_PACK_LEDGER.restored, 1800],
    [COIN_PACK_LEDGER.refund, -1800],
    [COIN_PACK_LEDGER.restored, 1800],
  ]);
  expect(lines.every(([reason]) => isIapLedgerReason(String(reason)))).toBe(
    true,
  );
});

it("an unknown transaction's refund or reversal is a no-op", async () => {
  expect(await revoke({ store: "google", transactionId: "GPA.1" })).toEqual({
    found: false,
  });
  expect(await restore(buy(ana, "tx-9"))).toEqual({
    restored: false,
    coins: 0,
  });
});

it("deleting the account keeps the purchase for refunds, without the player", async () => {
  const p = buy(ana, "tx-1");
  await credit(p, ids.ana);
  await owner();
  await db.query("delete from auth.users where id=$1", [ids.ana]);
  expect(await revoke(p)).toMatchObject({
    found: true,
    takenBack: 0,
    clawbackDue: 2200,
  });
});

// Migration 20270101140000: for the warning before an account is deleted.
it("knows who bought coins: the buyer, spent or not, until a refund", async () => {
  const bought = (id: string) =>
    one<boolean>("select public.arena_iap_coins_bought($1) r", [id]);
  expect(await bought(ids.ana)).toBe(false);
  const p = buy(ana, "tx-1");
  await credit(p, ids.ana);
  expect(await bought(ids.ana)).toBe(true);
  expect(await bought(ids.ben)).toBe(false);
  await spend(ids.ana, SMALL.coins);
  expect(await bought(ids.ana)).toBe(true);
  await revoke(p);
  expect(await bought(ids.ana)).toBe(false);
  await restore(p);
  expect(await bought(ids.ana)).toBe(true);
  for (const role of ["anon", "authenticated"]) {
    await db.exec(`reset role;set role ${role}`);
    await expect(
      db.query("select public.arena_iap_coins_bought($1)", [ids.ana]),
    ).rejects.toThrow(/permission denied/);
  }
});

it("is for the server only, and safe to run again", async () => {
  await credit(buy(ana, "tx-1"), ids.ana);
  await owner();
  await db.exec(await readFile(FILE, "utf8"));
  expect(await balance(ids.ana)).toBe(2200);
  for (const role of ["anon", "authenticated"]) {
    await db.exec(`reset role;set role ${role}`);
    for (const fn of ["credit", "revoke", "restore"])
      await expect(
        db.query(`select public.arena_iap_coins_${fn}('{}'::jsonb)`),
      ).rejects.toThrow(/permission denied/);
    for (const table of ["arena_iap_coin_packs", "arena_iap_coin_purchases"])
      await expect(db.query(`select * from public.${table}`)).rejects.toThrow(
        /permission denied/,
      );
  }
  // Coins move only through a purchase.
  await expect(
    one("select public.arena_iap_coins_pay($1, 5, 'x', 'y') r", [ids.ana]),
  ).rejects.toThrow(/permission denied/);
});
