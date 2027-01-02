import { ACCOUNT_PURCHASES_API } from "../../packages/shared/src/account-purchases";
import { generateKeyPairSync } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import type { IapOptions } from "../../apps/server/src/iap/routes";
import type { FounderStore } from "../../apps/server/src/iap/founder-store";
import { appleReceipts } from "../../apps/server/src/iap/apple-receipts";
import {
  googleReceipts,
  setGoogleFetch,
} from "../../apps/server/src/iap/google-receipts";
import type {
  StorePlugin,
  StoreReceipt,
} from "../../apps/client/src/iap/store-plugin";
import { takeBackVoided } from "../../apps/server/src/iap/google-voided";
import type { Refunded } from "../../apps/server/src/iap/refund";
import type { VerifiedPurchase } from "../../apps/server/src/iap/purchase";
import { ReceiptRefused } from "../../apps/server/src/iap/purchase";
import {
  FOUNDER_GIFT_API,
  FOUNDER_PACK,
  FOUNDER_STATUS_PATH,
  FOUNDER_TOP_UP,
} from "../../packages/shared/src/founder-pack";
import { fakeAccounts } from "../helpers/accounts";
import { TEST_ROOT_CA_B64 } from "../fixtures/iap-test-root";

// The Founder pack's routes (docs/founder-pack.md): the switch, guests,
// receipts from both stores, refunds and the deletion warning. The store
// checks and the database are fakes here; the database's own rules are in
// founder-pack.test.ts.

/** Grants once per transaction and once per player, as the migration does. */
function memoryStore() {
  const tokens = new Map<string, string>(); // player -> token
  const tx = new Map<
    string,
    { player: string; granted: boolean; revoked: boolean; told?: boolean }
  >();
  const coins = new Map<string, number>();
  const gifts = new Map<string, number>(); // player -> coins to thank for
  const ownerOf = (token: string | null) =>
    [...tokens].find(([, t]) => t === token)?.[0];
  const owned = (player: string) =>
    [...tx.values()].some(
      (t) => t.player === player && t.granted && !t.revoked,
    );
  const store: FounderStore = {
    async accountToken(player) {
      if (!tokens.has(player)) tokens.set(player, crypto.randomUUID());
      return tokens.get(player)!;
    },
    async owned(player) {
      return owned(player);
    },
    async grant(p: VerifiedPurchase, caller: string | null) {
      const player = ownerOf(p.token);
      if (!player)
        throw new (await import("../../apps/server/src/accounts")).AccountError(
          400,
          "Unknown account token",
        );
      const key = `${p.store}:${p.transactionId}`;
      const give = !tx.has(key) && !owned(player);
      if (!tx.has(key)) tx.set(key, { player, granted: give, revoked: false });
      if (give)
        coins.set(player, (coins.get(player) ?? 0) + FOUNDER_PACK.coins);
      // The answer is about whoever sent it (migration 20261218180000).
      const who = caller ?? player;
      return {
        owned: owned(who),
        duplicate: !give,
        balance: coins.get(who) ?? 0,
        ...(who !== player ? { otherAccount: true as const } : {}),
      };
    },
    async tell(p, player) {
      const t = tx.get(`${p.store}:${p.transactionId}`);
      if (!t?.granted || t.revoked || t.told || t.player !== player)
        return false;
      t.told = true;
      return true;
    },
    async revoke(r): Promise<Refunded> {
      const t = tx.get(`${r.store}:${r.transactionId}`);
      if (!t) return { found: false };
      if (t.revoked) return { found: true, duplicate: true };
      t.revoked = true;
      const has = coins.get(t.player) ?? 0;
      const take = t.granted ? Math.min(has, FOUNDER_PACK.coins) : 0;
      coins.set(t.player, has - take);
      return {
        found: true,
        duplicate: false,
        takenBack: take,
        clawbackDue: (t.granted ? FOUNDER_PACK.coins : 0) - take,
      };
    },
    async gift(player) {
      return gifts.get(player) ?? 0;
    },
    async giftSeen(player) {
      gifts.delete(player);
    },
    async noticeSeen() {
      return true;
    },
  };
  return { store, tokens, tx, coins, gifts };
}

const purchase = (over: Partial<VerifiedPurchase> = {}): VerifiedPurchase => ({
  store: "apple",
  transactionId: "2000000001",
  originalTransactionId: "2000000001",
  productId: FOUNDER_PACK.productId,
  quantity: 1,
  token: null,
  environment: "Sandbox",
  purchasedAt: "2026-12-15T10:00:00.000Z",
  revoked: false,
  pending: false,
  receipt: "jws",
  ...over,
});

let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  mem: ReturnType<typeof memoryStore>,
  url: string,
  logs: [string, Record<string, unknown>][],
  on: boolean,
  appleAnswer: (jws: string) => Promise<VerifiedPurchase>,
  founder: IapOptions;
async function start(options: IapOptions) {
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    connectionLog: (event, details) => logs.push([event, details]),
    iap: options,
  });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
}
beforeEach(async () => {
  accounts = fakeAccounts();
  mem = memoryStore();
  logs = [];
  on = true;
  appleAnswer = async () => purchase();
  founder = {
    store: mem.store,
    enabled: () => on,
    apple: {
      transaction: (jws) => appleAnswer(jws),
      notification: async () => ({
        id: "n-1",
        kind: "REFUND",
        purchase: purchase(),
        act: "revoke",
      }),
    },
    google: null,
  };
  await start(founder);
});
afterEach(async () => server.close());

const call = (path: string, token?: string, body?: unknown) =>
  fetch(`${url}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const OTHER_ACCOUNT =
  "This store account already bought the pack for another game account, so it lives there. Sign in to that one and tap Restore purchases.";
const jws = (size = 40) => ({ jws: "h.".padEnd(size, "x") + ".s" });

it("is off until the owner turns it on, and asks a login", async () => {
  const { token } = accounts.add(false);
  on = false;
  expect(await (await call(FOUNDER_STATUS_PATH, token)).json()).toEqual({
    enabled: false,
    owned: false,
    canBuy: false,
    accountToken: null,
  });
  expect((await call(FOUNDER_STATUS_PATH)).status).toBe(401);
  on = true;
  const status = await (await call(FOUNDER_STATUS_PATH, token)).json();
  expect(status).toMatchObject({ enabled: true, owned: false, canBuy: true });
  expect(status.accountToken).toMatch(/^[0-9a-f-]{36}$/);
});

it("is not on sale for version 1.0, which shows a dead Buy without a price", async () => {
  const { token } = accounts.add(false);
  // What 1.0 asks: the bare path.
  expect(await (await call("/api/founder", token)).json()).toEqual({
    enabled: false,
    owned: false,
    canBuy: false,
    accountToken: null,
  });
  expect(await (await call(FOUNDER_STATUS_PATH, token)).json()).toMatchObject({
    enabled: true,
    canBuy: true,
  });
});

it("off by default: without the setting, nobody can buy", async () => {
  await server.close();
  delete process.env.FOUNDER_PACK_ENABLED;
  await start({ ...founder, enabled: undefined });
  const { token } = accounts.add(false);
  expect(await (await call(FOUNDER_STATUS_PATH, token)).json()).toMatchObject({
    enabled: false,
    canBuy: false,
  });
});

it("guests can't buy: no account token for them", async () => {
  const { token, account } = accounts.add(false);
  account.guest = true;
  expect(await (await call(FOUNDER_STATUS_PATH, token)).json()).toMatchObject({
    enabled: true,
    canBuy: false,
    accountToken: null,
  });
});

it("grants once, to the account the purchase carries, and a resend changes nothing", async () => {
  const buyer = accounts.add(false);
  const other = accounts.add(false);
  const accountToken = (
    await (await call(FOUNDER_STATUS_PATH, buyer.token)).json()
  ).accountToken;
  appleAnswer = async () => purchase({ token: accountToken });
  // Sent while another account is signed in: it still goes to the buyer,
  // and the other account is told it isn't theirs (a 409: the app finishes
  // the store transaction and shows the message), with nothing of the
  // buyer's in the answer.
  const first = await call("/api/founder/apple", other.token, jws());
  expect(first.status).toBe(409);
  expect(await first.json()).toEqual({ error: OTHER_ACCOUNT });
  const again = await call("/api/founder/apple", buyer.token, jws());
  expect(again.status).toBe(200);
  // Counted already, and new to the buyer's app: it says thank you.
  expect(await again.json()).toEqual({
    owned: true,
    duplicate: false,
    balance: 12000,
  });
  const resent = await call("/api/founder/apple", buyer.token, jws());
  expect((await resent.json()).duplicate).toBe(true);
  // The other account taps Buy again: the store hands back the same
  // purchase, and it is still not theirs.
  const twice = await call("/api/founder/apple", other.token, jws());
  expect(twice.status).toBe(409);
  expect(await twice.json()).toEqual({ error: OTHER_ACCOUNT });
  expect(mem.coins.get(buyer.account.id)).toBe(12000);
  expect(mem.coins.get(other.account.id)).toBeUndefined();
  expect(
    await (await call(FOUNDER_STATUS_PATH, buyer.token)).json(),
  ).toMatchObject({
    owned: true,
    canBuy: false,
  });
  // The log says what happened, never who.
  const lines = logs.filter(([e]) => e === "arena-iap");
  expect(
    lines.map(([, d]) => [d.otherAccount, d.duplicate, d.firstTold]),
  ).toEqual([
    [true, false, false],
    [false, true, true],
    [false, true, false],
    [true, true, false],
  ]);
  for (const line of lines) {
    expect(JSON.stringify(line)).not.toContain(buyer.account.id);
    expect(JSON.stringify(line)).not.toContain(other.account.id);
  }
});

it("refuses an unknown token, another product, a refunded or unsigned receipt", async () => {
  const { token } = accounts.add(false);
  appleAnswer = async () =>
    purchase({ token: "11111111-1111-4111-8111-111111111111" });
  expect((await call("/api/founder/apple", token, jws())).status).toBe(400);
  appleAnswer = async () => purchase({ token: null });
  expect(await (await call("/api/founder/apple", token, jws())).json()).toEqual(
    {
      error: "This purchase isn't linked to an account.",
    },
  );
  appleAnswer = async () => purchase({ productId: "com.other" });
  expect((await call("/api/founder/apple", token, jws())).status).toBe(400);
  appleAnswer = async () => purchase({ revoked: true });
  expect(await (await call("/api/founder/apple", token, jws())).json()).toEqual(
    {
      error: "This purchase was refunded.",
    },
  );
  appleAnswer = async () => {
    throw new ReceiptRefused("signature");
  };
  expect((await call("/api/founder/apple", token, jws())).status).toBe(400);
  expect((await call("/api/founder/apple", token, { jws: 1 })).status).toBe(
    400,
  );
});

it("takes Apple's signed payloads past the 4 KB limit of other bodies", async () => {
  const { token } = accounts.add(false);
  const accountToken = (await (await call(FOUNDER_STATUS_PATH, token)).json())
    .accountToken;
  appleAnswer = async () => purchase({ token: accountToken });
  expect((await call("/api/founder/apple", token, jws(12_000))).status).toBe(
    200,
  );
});

it("a refund notification takes the pack back, once, with no login", async () => {
  const { token, account } = accounts.add(false);
  const accountToken = (await (await call(FOUNDER_STATUS_PATH, token)).json())
    .accountToken;
  appleAnswer = async () => purchase({ token: accountToken });
  await call("/api/founder/apple", token, jws());
  const n = { signedPayload: "a.b.c" };
  expect(
    (await call("/api/founder/apple/notifications", undefined, n)).status,
  ).toBe(200);
  expect(mem.coins.get(account.id)).toBe(0);
  expect(await (await call(FOUNDER_STATUS_PATH, token)).json()).toMatchObject({
    owned: false,
  });
  expect(
    (await call("/api/founder/apple/notifications", undefined, n)).status,
  ).toBe(200);
  expect(
    logs
      .filter(([e, d]) => e === "arena-iap" && d.step === "revoke")
      .map(([, d]) => d.duplicate),
  ).toEqual([false, true]);
});

it("answers 503 for a store with no settings, and keeps running on unreadable ones", async () => {
  await server.close();
  process.env.APPLE_APP_BUNDLE_ID = "com.litojace.elementarena";
  process.env.APPLE_ROOT_CAS =
    Buffer.from("not a certificate").toString("base64");
  try {
    await start({ store: mem.store, enabled: () => true });
  } finally {
    delete process.env.APPLE_ROOT_CAS;
    delete process.env.APPLE_APP_BUNDLE_ID;
  }
  const { token } = accounts.add(false);
  const r = await call("/api/founder/apple", token, jws());
  expect(r.status).toBe(503);
  expect(
    logs.some(
      ([e, d]) => e === "arena-iap" && d.step === "settings-unreadable",
    ),
  ).toBe(true);
});

it("Apple's verifier refuses a payload not signed under its root, and Xcode's", async () => {
  const apple = appleReceipts({
    bundleId: "com.litojace.elementarena",
    appAppleId: 1,
    rootCAs: [Buffer.from(TEST_ROOT_CA_B64, "base64")],
  });
  const b = (o: unknown) =>
    Buffer.from(JSON.stringify(o)).toString("base64url");
  const forged = `${b({ alg: "ES256", x5c: ["a", "b", "c"] })}.${b({ environment: "Sandbox", bundleId: "com.litojace.elementarena", productId: FOUNDER_PACK.productId, type: "Non-Consumable" })}.c2ln`;
  await expect(apple.transaction(forged)).rejects.toBeInstanceOf(
    ReceiptRefused,
  );
  const xcode = `${b({ alg: "ES256" })}.${b({ environment: "Xcode" })}.c2ln`;
  await expect(apple.transaction(xcode)).rejects.toThrow(/environment Xcode/);
});

// The first real purchase (24 Dec): Apple's notification came 1.6 s before
// the app's own receipt, the app heard "duplicate", and the buyer got no
// thank-you. An app hears `duplicate: false` once per purchase, whoever
// granted it; coins are still granted once.
/** A buyer, their receipt, and Apple's notification of the same purchase. */
async function buyer() {
  const { token, account } = accounts.add(false);
  const accountToken = (await (await call(FOUNDER_STATUS_PATH, token)).json())
    .accountToken;
  const bought = purchase({ token: accountToken, environment: "Production" });
  appleAnswer = async () => bought;
  founder.apple!.notification = async () => ({
    id: "n-buy",
    kind: "ONE_TIME_CHARGE",
    purchase: bought,
    act: "grant",
  });
  return {
    token,
    app: async () => {
      const r = await call("/api/founder/apple", token, jws());
      return (await r.json()) as { owned: boolean; duplicate: boolean };
    },
    notice: async () => {
      const body = { signedPayload: "a.b.c" };
      const r = await call("/api/founder/apple/notifications", undefined, body);
      expect(r.status).toBe(200);
    },
    coins: () => mem.coins.get(account.id),
  };
}
const grantLines = () =>
  logs
    .filter(([e, d]) => e === "arena-iap" && d.step === "grant")
    .map(([, d]) => [d.via, d.duplicate, d.firstTold]);

it("Apple's notification first: the app is still told once that the pack is new", async () => {
  const b = await buyer();
  await b.notice();
  expect(await b.app()).toEqual({
    owned: true,
    duplicate: false,
    balance: 12000,
  });
  // A resend, or a restore on another device.
  expect((await b.app()).duplicate).toBe(true);
  expect(b.coins()).toBe(12000);
  // The log keeps the true duplicate, beside what the app was told.
  expect(grantLines()).toEqual([
    ["notification", false, undefined],
    ["app", true, true],
    ["app", true, false],
  ]);
});

// The app's own purchase code (the same as in version 1.1 of the App Store),
// against these routes: Buy, StoreKit's second copy, then a restore.
it("the app thanks its player once when Apple's notification came first", async () => {
  const b = await buyer();
  const receipt: StoreReceipt = {
    store: "apple",
    productId: FOUNDER_PACK.productId,
    transactionId: "2000000001",
    jws: jws().jws,
  };
  let again: (r: StoreReceipt) => void = () => {};
  const plugin: StorePlugin = {
    prices: async ([id]) => ({ [id]: "$9.99" }),
    buy: async () => {
      await b.notice();
      return { kind: "bought", receipt };
    },
    restore: async () => [receipt],
    unfinished: async () => [],
    finish: async () => {},
    onUpdate: (heard) => void (again = heard),
  };
  vi.stubGlobal("window", { __storeFake: plugin });
  try {
    const app = await import("../../apps/client/src/iap/founder-purchase");
    const deps = {
      api: async (path: string, body?: unknown) => {
        const r = await call(path, b.token, body);
        const answer = await r.json();
        if (!r.ok)
          throw Object.assign(new Error(answer.error), { status: r.status });
        return answer;
      },
      granted: vi.fn(),
      celebrate: vi.fn(),
    };
    await app.loadFounder(deps);
    await app.recoverFounder(deps);
    await app.buyFounder(deps);
    expect(deps.celebrate).toHaveBeenCalledTimes(1);
    again(receipt);
    await vi.waitFor(() => expect(deps.granted).toHaveBeenCalledTimes(2));
    await app.restoreFounder(deps);
    expect(deps.granted).toHaveBeenCalledTimes(3);
    expect(deps.celebrate).toHaveBeenCalledTimes(1);
    expect(b.coins()).toBe(12000);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("the app first, then the notification: told once, granted once", async () => {
  const b = await buyer();
  expect((await b.app()).duplicate).toBe(false);
  await b.notice();
  expect((await b.app()).duplicate).toBe(true);
  expect(b.coins()).toBe(12000);
});

it("two receipts and a notification at the same moment: one is new, one grant", async () => {
  const b = await buyer();
  const [, one, two] = await Promise.all([b.notice(), b.app(), b.app()]);
  expect([one.duplicate, two.duplicate].sort()).toEqual([false, true]);
  expect(b.coins()).toBe(12000);
});

it("refunded before the app arrives: nothing is new", async () => {
  const b = await buyer();
  await b.notice();
  await mem.store.revoke({ store: "apple", transactionId: "2000000001" });
  expect(await b.app()).toEqual({ owned: false, duplicate: true, balance: 0 });
});

it("a failure to remember who was told never fails the purchase", async () => {
  const b = await buyer();
  mem.store.tell = async () => {
    throw new Error("no function arena_iap_founder_tell");
  };
  expect(await b.app()).toMatchObject({ owned: true, duplicate: false });
  expect((await b.app()).duplicate).toBe(true);
  expect(logs.filter(([, d]) => d.step === "tell-failed")).toHaveLength(2);
});

/** Google's API in memory: one purchase token, its state, and the acks. */
function fakePlay(state: {
  purchaseState: number;
  account: string;
  purchaseType?: number;
}) {
  const acks: string[] = [];
  setGoogleFetch((async (input: unknown, init?: RequestInit) => {
    const u = String(input);
    if (u.startsWith("https://oauth2.googleapis.com/token"))
      return Response.json({ access_token: "at", expires_in: 3600 });
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer at");
    if (u.endsWith(":acknowledge")) {
      acks.push(u);
      return new Response("{}");
    }
    if (u.includes("/voidedpurchases"))
      return Response.json({
        voidedPurchases: [{ orderId: "GPA.1", purchaseToken: "tok-good-123" }],
      });
    if (u.includes("/tokens/tok-good-123"))
      return Response.json({
        purchaseState: state.purchaseState,
        orderId: "GPA.1",
        purchaseTimeMillis: "1765792800000",
        acknowledgementState: 0,
        obfuscatedExternalAccountId: state.account,
        ...(state.purchaseType !== undefined
          ? { purchaseType: state.purchaseType }
          : {}),
      });
    return new Response("{}", { status: 404 });
  }) as typeof fetch);
  return acks;
}
const googleKey = () =>
  generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({
    type: "pkcs8",
    format: "pem",
  }) as string;

it("Google: checks the token with Play, grants, acknowledges; pending waits; unknown is refused", async () => {
  await server.close();
  const google = googleReceipts({
    packageName: "com.litojace.elementarena",
    clientEmail: "iap@example.iam.gserviceaccount.com",
    privateKey: googleKey(),
  });
  await start({ ...founder, google });
  const { token, account } = accounts.add(false);
  const accountToken = (await (await call(FOUNDER_STATUS_PATH, token)).json())
    .accountToken;
  const state = { purchaseState: 2, account: accountToken, purchaseType: 0 };
  const acks = fakePlay(state);
  const body = {
    productId: FOUNDER_PACK.productId,
    purchaseToken: "tok-good-123",
  };
  expect((await call("/api/founder/google", token, body)).status).toBe(202);
  expect(acks).toEqual([]);
  state.purchaseState = 0;
  const ok = await call("/api/founder/google", token, body);
  expect(await ok.json()).toEqual({
    owned: true,
    duplicate: false,
    balance: 12000,
  });
  expect(acks).toHaveLength(1);
  // The same Play account's purchase sent from another game account: it
  // stays the buyer's, the other account is told so (409), and Play still
  // hears it acknowledged first, so it is never refunded for not being.
  const other = accounts.add(false);
  const elsewhere = await call("/api/founder/google", other.token, body);
  expect(elsewhere.status).toBe(409);
  expect(await elsewhere.json()).toEqual({ error: OTHER_ACCOUNT });
  expect(acks).toHaveLength(2);
  expect(mem.coins.get(other.account.id)).toBeUndefined();
  expect(mem.tx.has("google:GPA.1")).toBe(true);
  const unknown = await call("/api/founder/google", token, {
    ...body,
    purchaseToken: "tok-unknown-1",
  });
  expect(unknown.status).toBe(400);
  // Refunds: Play's voided list takes it back once.
  expect(await takeBackVoided(google, [mem.store], () => {})).toBe(1);
  expect(await takeBackVoided(google, [mem.store], () => {})).toBe(0);
  expect(mem.coins.get(account.id)).toBe(0);
});

it("deleting an account that owns the pack warns first", async () => {
  const { token } = accounts.add(false);
  let deleted = 0;
  accounts.provider.ownsPurchases = async () => true;
  accounts.provider.rpc = async (_t, name) => {
    if (name === "arena_delete_my_account") deleted++;
    return null;
  };
  const refused = await call("/api/account/delete", token, { confirm: true });
  expect(refused.status).toBe(409);
  expect((await refused.json()).error).toMatch(/Founder pack/);
  expect(deleted).toBe(0);
  const ok = await call("/api/account/delete", token, {
    confirm: true,
    purchasesLost: true,
  });
  expect(ok.status).toBe(200);
  expect(deleted).toBe(1);
});

// Coins bought are said the same way (packages/shared/src/account-purchases.ts).
it("deleting an account that bought coins warns first", async () => {
  const { token } = accounts.add(false);
  let deleted = 0;
  let founder = false;
  accounts.provider.ownsPurchases = async () => founder;
  accounts.provider.boughtCoins = async () => true;
  accounts.provider.rpc = async (_t, name) => {
    if (name === "arena_delete_my_account") deleted++;
    return null;
  };
  const remove = async (told: object) => {
    const reply = await call("/api/account/delete", token, {
      confirm: true,
      ...told,
    });
    return { status: reply.status, ...(await reply.json()) };
  };
  const bought = async () => (await call(ACCOUNT_PURCHASES_API, token)).json();
  expect(await bought()).toEqual({ founder: false, coins: true });
  expect(await remove({ coinsLost: false })).toEqual({
    status: 409,
    error: expect.stringMatching(/bought coins/),
    code: "purchases:coins",
  });
  // Both: named together, so the form asks once.
  founder = true;
  expect(await bought()).toEqual({ founder: true, coins: true });
  expect(await remove({ coinsLost: false })).toMatchObject({
    status: 409,
    error: expect.stringMatching(/Founder pack/),
    code: "purchases:founder+coins",
  });
  expect(await remove({ purchasesLost: true, coinsLost: false })).toMatchObject(
    { status: 409, code: "purchases:founder+coins" },
  );
  expect(deleted).toBe(0);
  expect((await remove({ purchasesLost: true, coinsLost: true })).status).toBe(
    200,
  );
  expect(deleted).toBe(1);
  // An app from before the coin packs can't say it: never locked in.
  founder = false;
  expect((await remove({})).status).toBe(200);
  // Nor is anyone when the database can't tell.
  accounts.provider.boughtCoins = async () => {
    throw new Error("no answer");
  };
  expect((await remove({ coinsLost: false })).status).toBe(200);
  expect(deleted).toBe(3);
  expect((await call(ACCOUNT_PURCHASES_API, "nobody")).status).toBe(401);
});

// Migration 20270101130000: who is owed one is the database's to say
// (founder-top-up.test.ts); the routes ask about the caller alone.
it("the top-up's thank-you: for its player, until the app says it was seen", async () => {
  const buyer = accounts.add(false);
  const other = accounts.add(false);
  mem.gifts.set(buyer.account.id, FOUNDER_TOP_UP.coins);
  // Not on sale any more: the thank-you still comes.
  on = false;
  const ask = async (token: string) =>
    (await call(FOUNDER_GIFT_API, token)).json();
  expect(await ask(other.token)).toEqual({ coins: 0 });
  await call(`${FOUNDER_GIFT_API}/seen`, other.token, {});
  expect(await ask(buyer.token)).toEqual({ coins: FOUNDER_TOP_UP.coins });
  expect((await call(`${FOUNDER_GIFT_API}/seen`, buyer.token, {})).status).toBe(
    200,
  );
  expect(await ask(buyer.token)).toEqual({ coins: 0 });
  expect((await call(FOUNDER_GIFT_API, "nobody")).status).toBe(401);
});
