import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import {
  FOUNDER_PACK,
  IAP_LEDGER,
} from "../../packages/shared/src/founder-pack";

// Migration 20261215120000: the Founder pack's grant, resend, refund and
// account deletion, on every migration (docs/founder-pack.md).
let db: PGlite;
const ids = {
  ana: "00000000-0000-4000-8000-00000000f0a1",
  ben: "00000000-0000-4000-8000-00000000f0b1",
  guest: "00000000-0000-4000-8000-00000000f0c1",
  cleo: "00000000-0000-4000-8000-00000000f0d1",
  dana: "00000000-0000-4000-8000-00000000f0e1",
  eli: "00000000-0000-4000-8000-00000000f0f1",
  fay: "00000000-0000-4000-8000-00000000f0f2",
  gus: "00000000-0000-4000-8000-00000000f0f3",
  hal: "00000000-0000-4000-8000-00000000f0f4",
  ivy: "00000000-0000-4000-8000-00000000f0f5",
  jo: "00000000-0000-4000-8000-00000000f0f6",
  kai: "00000000-0000-4000-8000-00000000f0f7",
};
async function as(id: string) {
  await db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);set role authenticated;`,
  );
}
const service = () => db.exec("reset role;set role service_role");
/** Reading and arranging tables: as the database owner. */
const owner = () => db.exec("reset role");
async function one<T>(sql: string, args: unknown[] = []) {
  await service();
  return (await db.query<{ r: T }>(sql, args)).rows[0].r;
}
const tokenOf = (id: string) =>
  one<string>("select public.arena_iap_account_token($1) r", [id]);
const grant = (
  token: string,
  tx: string,
  extra: Record<string, unknown> = {},
) =>
  one<{
    owned: boolean;
    duplicate: boolean;
    balance: number;
    otherAccount?: true;
  }>("select public.arena_iap_founder_grant($1::jsonb) r", [
    {
      store: "apple",
      transactionId: tx,
      originalTransactionId: tx,
      token,
      productId: FOUNDER_PACK.productId,
      environment: "Sandbox",
      purchasedAt: "2026-12-15T10:00:00Z",
      receipt: "signed.jws.payload",
      ...extra,
    },
  ]);
const tell = (tx: string, player: string, store = "apple") =>
  one<boolean>("select public.arena_iap_founder_tell($1::jsonb) r", [
    { store, transactionId: tx, player },
  ]);
const revoke = (tx: string, store = "apple") =>
  one<{
    found: boolean;
    duplicate?: boolean;
    takenBack?: number;
    clawbackDue?: number;
  }>("select public.arena_iap_founder_revoke($1::jsonb) r", [
    { store, transactionId: tx },
  ]);
const balance = async (id: string) => {
  await owner();
  return (
    await db.query<{ r: number }>(
      "select coalesce((select balance from public.arena_wallets where player_id=$1),0) r",
      [id],
    )
  ).rows[0].r;
};
const owns = async (id: string) => {
  await owner();
  const items = (
    await db.query<{ item_id: string }>(
      "select item_id from public.arena_owned_items where player_id=$1 and item_id like 'founder-%' order by 1",
      [id],
    )
  ).rows.map((r) => r.item_id);
  const title = (
    await db.query(
      "select 1 from public.arena_player_titles g join public.arena_titles t on t.id=g.title_id where g.player_id=$1 and t.name=$2",
      [id, FOUNDER_PACK.title],
    )
  ).rows.length;
  return { items, title: title === 1 };
};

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
    `reset role;insert into auth.users values ${Object.entries(ids)
      .map(([n, id]) => `('${id}','{"display_name":"${n}"}')`)
      .join(",")}`,
  );
  for (const id of Object.values(ids)) {
    await as(id);
    await db.query("select public.arena_me()");
  }
  await db.exec(
    `reset role;update public.arena_profiles set guest=true where id='${ids.guest}'`,
  );
}, 120000);
afterAll(async () => db.close());

it("gives each signed-in player one stable token, and none to a guest", async () => {
  const a = await tokenOf(ids.ana);
  expect(a).toMatch(/^[0-9a-f-]{36}$/);
  expect(await tokenOf(ids.ana)).toBe(a);
  expect(await tokenOf(ids.ben)).not.toBe(a);
  await expect(tokenOf(ids.guest)).rejects.toThrow(/Save your account/);
});

it("grants once: 6,767 coins, the frame, the aura and the title", async () => {
  const before = await balance(ids.ana);
  const r = await grant(await tokenOf(ids.ana), "tx-ana-1");
  expect(r).toEqual({
    owned: true,
    duplicate: false,
    balance: before + 6767,
  });
  expect(await owns(ids.ana)).toEqual({
    items: ["founder-aura", "founder-frame"],
    title: true,
  });
  await owner();
  const ledger = (
    await db.query<{ amount: number; reason: string }>(
      "select amount, reason from public.arena_coin_ledger where player_id=$1 and reason like 'iap-%'",
      [ids.ana],
    )
  ).rows;
  expect(ledger).toEqual([{ amount: 6767, reason: IAP_LEDGER.grant }]);
});

it("doesn't grant a resent receipt again", async () => {
  const before = await balance(ids.ana);
  const r = await grant(await tokenOf(ids.ana), "tx-ana-1");
  expect(r).toEqual({
    owned: true,
    duplicate: true,
    balance: before,
  });
});

it("records a second purchase for an owner without paying twice (once per account)", async () => {
  const before = await balance(ids.ana);
  const r = await grant(await tokenOf(ids.ana), "tx-ana-2", {
    store: "google",
  });
  expect(r).toEqual({
    owned: true,
    duplicate: true,
    balance: before,
  });
  await owner();
  const rows = (
    await db.query<{ granted: boolean; coins: number }>(
      "select granted, coins from public.arena_iap_purchases where transaction_id='tx-ana-2'",
    )
  ).rows;
  expect(rows).toEqual([{ granted: false, coins: 0 }]);
});

// One store account, two game accounts (TestFlight, 18 Dec): StoreKit hands
// back the purchase Eli's account made when Fay's account taps Buy. It stays
// Eli's, and the answer to Fay says so, with Fay's own state.
it("a purchase carrying another account's token: never granted to the caller, and the answer says so", async () => {
  const eli = await tokenOf(ids.eli);
  expect(await grant(eli, "tx-eli-1", { caller: ids.eli })).toEqual({
    owned: true,
    duplicate: false,
    balance: 6767,
  });
  // Fay sends Eli's old transaction (Buy or Restore on her account).
  expect(await grant(eli, "tx-eli-1", { caller: ids.fay })).toEqual({
    owned: false,
    duplicate: true,
    balance: 0,
    otherAccount: true,
  });
  expect(await balance(ids.fay)).toBe(0);
  expect(await owns(ids.fay)).toEqual({ items: [], title: false });
  expect(await balance(ids.eli)).toBe(6767);
  // Eli sending it again (a restore on his own account): as before.
  expect(await grant(eli, "tx-eli-1", { caller: ids.eli })).toEqual({
    owned: true,
    duplicate: true,
    balance: 6767,
  });
});

it("a new purchase sent while another account is signed in goes to its buyer, never the caller", async () => {
  // Gus bought, the app closed before it sent the receipt, and Fay signed in.
  const r = await grant(await tokenOf(ids.gus), "tx-gus-1", {
    caller: ids.fay,
  });
  expect(r).toEqual({
    owned: false,
    duplicate: false,
    balance: 0,
    otherAccount: true,
  });
  expect(await balance(ids.gus)).toBe(6767);
  expect(await owns(ids.gus)).toEqual({
    items: ["founder-aura", "founder-frame"],
    title: true,
  });
  expect(await balance(ids.fay)).toBe(0);
  expect(await owns(ids.fay)).toEqual({ items: [], title: false });
  // A store notification has no caller: the answer is the buyer's.
  expect(await grant(await tokenOf(ids.gus), "tx-gus-1")).toEqual({
    owned: true,
    duplicate: true,
    balance: 6767,
  });
  // A refund still finds it and takes it back from Gus.
  expect(await revoke("tx-gus-1")).toMatchObject({
    found: true,
    takenBack: 6767,
  });
  expect(await balance(ids.gus)).toBe(0);
  expect(await balance(ids.fay)).toBe(0);
});

it("refuses an unknown token and another product", async () => {
  await expect(
    grant("11111111-1111-4111-8111-111111111111", "tx-x"),
  ).rejects.toThrow(/Unknown account token/);
  await expect(
    grant(await tokenOf(ids.ben), "tx-y", { productId: "com.example.other" }),
  ).rejects.toThrow(/Not the Founder pack/);
  expect(await balance(ids.ben)).toBe(0);
});

it("a refund takes back the cosmetics and the coins, once", async () => {
  const token = await tokenOf(ids.ben);
  await grant(token, "tx-ben-1");
  expect(await balance(ids.ben)).toBe(6767);
  // Ben wears the frame and the title.
  await owner();
  await db.exec(
    `insert into public.arena_raid_loadouts(player_id, frame, aura) values ('${ids.ben}','founder-frame','founder-aura')
       on conflict (player_id) do update set frame='founder-frame', aura='founder-aura';
     update public.arena_profiles set equipped_title=(select id from public.arena_titles where name='Founder') where id='${ids.ben}';`,
  );
  expect(await revoke("tx-ben-1")).toEqual({
    found: true,
    duplicate: false,
    takenBack: 6767,
    clawbackDue: 0,
  });
  expect(await balance(ids.ben)).toBe(0);
  expect(await owns(ids.ben)).toEqual({ items: [], title: false });
  await owner();
  const worn = (
    await db.query<{
      frame: string | null;
      aura: string | null;
      t: string | null;
    }>(
      `select l.frame, l.aura, p.equipped_title t from public.arena_raid_loadouts l
         join public.arena_profiles p on p.id=l.player_id where l.player_id='${ids.ben}'`,
    )
  ).rows[0];
  expect(worn).toEqual({ frame: null, aura: null, t: null });
  // A second notification for the same refund changes nothing.
  expect((await revoke("tx-ben-1")).duplicate).toBe(true);
  // And the refunded receipt sent again doesn't grant it back.
  expect((await grant(token, "tx-ben-1")).owned).toBe(false);
  expect(await balance(ids.ben)).toBe(0);
});

it("a refund after the coins are spent takes what is left and keeps the rest due", async () => {
  await grant(await tokenOf(ids.cleo), "tx-cleo-1");
  await owner();
  await db.exec(
    `update public.arena_wallets set balance=1200 where player_id='${ids.cleo}'`,
  );
  expect(await revoke("tx-cleo-1")).toMatchObject({
    takenBack: 1200,
    clawbackDue: 5567,
  });
  expect(await balance(ids.cleo)).toBe(0);
  // After a refund the player can buy the pack again.
  expect(await grant(await tokenOf(ids.cleo), "tx-cleo-2")).toMatchObject({
    owned: true,
    duplicate: false,
  });
});

it("a refund takes back what that purchase was granted, not today's amount", async () => {
  await grant(await tokenOf(ids.dana), "tx-dana-1");
  expect(await balance(ids.dana)).toBe(6767);
  // As if granted before the pack went from 5,000 to 6,000 coins (15 Dec).
  await owner();
  await db.exec(
    `update public.arena_iap_purchases set coins=5000 where transaction_id='tx-dana-1'`,
  );
  expect(await revoke("tx-dana-1")).toMatchObject({
    takenBack: 5000,
    clawbackDue: 0,
  });
  expect(await balance(ids.dana)).toBe(1767);
});

// Migration 20261224210000: Apple's notification can grant before the app's
// own receipt arrives, and the app must still hear once that it is new.
it("tells a purchase's buyer once, whoever granted it, and nobody else", async () => {
  // A store notification grants: no caller.
  await grant(await tokenOf(ids.hal), "tx-hal-1");
  expect(await tell("tx-hal-1", ids.fay)).toBe(false);
  expect(await tell("tx-hal-1", ids.hal, "google")).toBe(false);
  expect(await tell("tx-hal-1", ids.hal)).toBe(true);
  expect(await tell("tx-hal-1", ids.hal)).toBe(false);
  expect(await tell("tx-nobody", ids.hal)).toBe(false);
  // A second purchase that granted nothing is no news.
  await grant(await tokenOf(ids.hal), "tx-hal-2");
  expect(await tell("tx-hal-2", ids.hal)).toBe(false);
  expect(await balance(ids.hal)).toBe(6767);
});

it("has nothing to tell of a refunded purchase", async () => {
  await grant(await tokenOf(ids.ivy), "tx-ivy-1");
  await revoke("tx-ivy-1");
  expect(await tell("tx-ivy-1", ids.ivy)).toBe(false);
});

it("purchases from before the migration count as told; running it again leaves new ones untold", async () => {
  const sql = await readFile(
    "supabase/migrations/20261224210000_founder_told.sql",
    "utf8",
  );
  await owner();
  // As it was before the migration, with the purchase already there.
  await db.exec("alter table public.arena_iap_purchases drop column told_at");
  await grant(await tokenOf(ids.ivy), "tx-ivy-old");
  await owner();
  await db.exec(sql);
  expect(await tell("tx-ivy-old", ids.ivy)).toBe(false);
  await revoke("tx-ivy-old");
  await grant(await tokenOf(ids.ivy), "tx-ivy-new");
  await owner();
  await db.exec(sql);
  expect(await tell("tx-ivy-new", ids.ivy)).toBe(true);
});

it("an unknown transaction's refund is a no-op", async () => {
  expect(await revoke("tx-nobody")).toEqual({ found: false });
});

it("keeps notifications once", async () => {
  const seen = (id: string) =>
    one<boolean>("select public.arena_iap_notification_seen($1::jsonb) r", [
      { store: "apple", id, kind: "REFUND", transactionId: "tx-ben-1" },
    ]);
  expect(await seen("n-1")).toBe(true);
  expect(await seen("n-1")).toBe(false);
});

it("is for the server only, never a player", async () => {
  await as(ids.ana);
  await expect(
    db.query("select public.arena_iap_account_token($1)", [ids.ana]),
  ).rejects.toThrow(/permission denied/);
  await expect(
    db.query("select public.arena_iap_founder_grant('{}'::jsonb)"),
  ).rejects.toThrow(/permission denied/);
  await expect(
    db.query("select public.arena_iap_founder_tell('{}'::jsonb)"),
  ).rejects.toThrow(/permission denied/);
  await expect(
    db.query("select * from public.arena_iap_purchases"),
  ).rejects.toThrow(/permission denied/);
});

// Migration 20261226140000: 6,000 became 6,767, for owners too.
it("an owner at 6,000 gets the missing 767 once; a refunded pack and a player without one get nothing", async () => {
  const sql = await readFile(
    "supabase/migrations/20261226140000_founder_pack_6767_coins.sql",
    "utf8",
  );
  // As before the migration: Jo owns the pack at 6,000, Kai had it refunded.
  await grant(await tokenOf(ids.jo), "tx-jo-1");
  await grant(await tokenOf(ids.kai), "tx-kai-1");
  await owner();
  await db.exec(
    `update public.arena_iap_purchases set coins=6000 where transaction_id in ('tx-jo-1','tx-kai-1');
     update public.arena_wallets set balance=balance-767 where player_id in ('${ids.jo}','${ids.kai}');`,
  );
  await revoke("tx-kai-1");
  const everyone = async () =>
    Object.fromEntries(
      await Promise.all(
        Object.entries(ids).map(async ([n, id]) => [n, await balance(id)]),
      ),
    );
  const before = await everyone();
  expect(before).toMatchObject({ jo: 6000, kai: 0, guest: 0 });
  await owner();
  await db.exec(sql);
  expect(await everyone()).toEqual({ ...before, jo: 6767 });
  await db.exec(sql);
  expect(await everyone()).toEqual({ ...before, jo: 6767 });
  const ledger = await db.query<{ amount: number }>(
    "select amount from public.arena_coin_ledger where player_id=$1 and reason=$2 order by amount",
    [ids.jo, IAP_LEDGER.grant],
  );
  expect(ledger.rows.map((r) => r.amount)).toEqual([767, 6767]);
  // A refund takes back all of it, and leaves nothing due.
  expect(await revoke("tx-jo-1")).toMatchObject({
    takenBack: 6767,
    clawbackDue: 0,
  });
  expect(await balance(ids.jo)).toBe(0);
});

it("deleting the account keeps the purchase record for refunds, without the player", async () => {
  await as(ids.ana);
  await db.query("select public.arena_delete_my_account()");
  await owner();
  const left = (
    await db.query<{ player_id: string | null }>(
      "select player_id from public.arena_iap_purchases where transaction_id='tx-ana-1'",
    )
  ).rows;
  expect(left).toEqual([{ player_id: null }]);
  expect(
    (
      await db.query(
        `select 1 from public.arena_iap_accounts where player_id='${ids.ana}'`,
      )
    ).rows,
  ).toEqual([]);
  // A refund after deletion closes the record; there is no wallet to take from.
  expect(await revoke("tx-ana-1")).toMatchObject({ found: true, takenBack: 0 });
});
