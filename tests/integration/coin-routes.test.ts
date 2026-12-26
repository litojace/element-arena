import { SignedDataVerifier } from "@apple/app-store-server-library";
import { generateKeyPairSync } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import {
  appleReceipts,
  type AppleNotice,
} from "../../apps/server/src/iap/apple-receipts";
import type {
  CoinsCredited,
  CoinStore,
} from "../../apps/server/src/iap/coin-store";
import type { FounderStore } from "../../apps/server/src/iap/founder-store";
import {
  googleReceipts,
  setGoogleFetch,
} from "../../apps/server/src/iap/google-receipts";
import { takeBackVoided } from "../../apps/server/src/iap/google-voided";
import type { VerifiedPurchase } from "../../apps/server/src/iap/purchase";
import type { Refunded } from "../../apps/server/src/iap/refund";
import type { IapOptions } from "../../apps/server/src/iap/routes";
import {
  COIN_PACKS,
  COIN_PACKS_API,
  SANDBOX_LIMIT_MESSAGE,
} from "../../packages/shared/src/coin-packs";
import type { StorePlugin } from "../../apps/client/src/iap/store-plugin";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";
import { TEST_ROOT_CA_B64 } from "../fixtures/iap-test-root";
import { fakeAccounts } from "../helpers/accounts";

// The coin packs' routes (docs/coin-packs.md): the switch, guests, receipts
// from both stores and Apple's notifications. The records are fakes that
// write down what they were asked; the database's own rules are in
// coin-packs.test.ts.
const TOKEN = "6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
const PACK = COIN_PACKS[1].productId;
const purchase = (over: Partial<VerifiedPurchase> = {}): VerifiedPurchase => ({
  store: "apple",
  transactionId: "3000000001",
  originalTransactionId: "3000000001",
  productId: PACK,
  quantity: 1,
  token: TOKEN,
  environment: "Production",
  purchasedAt: "2026-12-26T10:00:00.000Z",
  revoked: false,
  pending: false,
  receipt: "jws",
  ...over,
});

let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  asked: [string, ...unknown[]][],
  answer: () => Promise<CoinsCredited>,
  bought: VerifiedPurchase,
  notice: AppleNotice,
  on: boolean,
  refunded: Refunded,
  founderRefunded: Refunded,
  logs: Record<string, unknown>[];

const coinStore: CoinStore = {
  async credit(p, caller) {
    asked.push(["credit", p.transactionId, caller]);
    return answer();
  },
  async revoke(p) {
    asked.push(["revoke", p.transactionId, "productId" in p]);
    return refunded;
  },
  async restore(p) {
    asked.push(["restore", p.transactionId]);
    return { restored: true, coins: 0 };
  },
};
const founderStore: FounderStore = {
  accountToken: async () => TOKEN,
  owned: async () => false,
  async grant() {
    asked.push(["founder-grant"]);
    return { owned: true, duplicate: false, balance: 0 };
  },
  tell: async () => true,
  async revoke() {
    asked.push(["founder-revoke"]);
    return founderRefunded;
  },
  noticeSeen: async () => true,
};
async function start(over: Partial<IapOptions> = {}) {
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    connectionLog: (_event, details) => logs.push(details),
    iap: {
      store: founderStore,
      coinStore,
      enabled: () => false,
      coinPacksEnabled: () => on,
      apple: {
        transaction: async () => bought,
        notification: async () => notice,
      },
      google: null,
      ...over,
    },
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
  asked = [];
  on = true;
  logs = [];
  refunded = { found: true, duplicate: false, takenBack: 0, clawbackDue: 0 };
  founderRefunded = { found: false };
  bought = purchase();
  notice = { id: "n-1", kind: "TEST", purchase: null, act: null };
  answer = async () => ({
    outcome: "credited",
    coins: 2900,
    first: true,
    balance: 3000,
  });
  await start();
});
afterEach(async () => {
  vi.restoreAllMocks();
  await server.close();
});
const call = (path: string, token?: string, body?: unknown) =>
  fetch(`${url}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const jws = { jws: "h.".padEnd(9000, "x") + ".s" };
const notify = () =>
  call("/api/founder/apple/notifications", undefined, {
    signedPayload: "a.b.c",
  });

it("shows what each pack pays and the purchase's token; a guest gets no token", async () => {
  const { token } = accounts.add(false);
  expect(await (await call(COIN_PACKS_API, token)).json()).toEqual({
    enabled: true,
    canBuy: true,
    accountToken: TOKEN,
    packs: COIN_PACKS,
  });
  const guest = accounts.add(false);
  guest.account.guest = true;
  expect(await (await call(COIN_PACKS_API, guest.token)).json()).toMatchObject({
    enabled: true,
    canBuy: false,
    accountToken: null,
  });
  expect((await call(COIN_PACKS_API)).status).toBe(401);
});

it("sells nothing until its own switch is on, and still credits what was paid", async () => {
  const { token } = accounts.add(false);
  const OFF = { enabled: false, canBuy: false, accountToken: null, packs: [] };
  on = false;
  expect(await (await call(COIN_PACKS_API, token)).json()).toEqual(OFF);
  expect((await call(`${COIN_PACKS_API}/apple`, token, jws)).status).toBe(200);
  expect(asked.map(([what]) => what)).toEqual(["credit"]);
  // Off by default, whatever the Founder pack's switch says.
  await server.close();
  vi.stubEnv("COIN_PACKS_ENABLED", undefined);
  vi.stubEnv("FOUNDER_PACK_ENABLED", "on");
  await start({ coinPacksEnabled: undefined, enabled: undefined });
  expect(await (await call(COIN_PACKS_API, token)).json()).toEqual(OFF);
  vi.stubEnv("COIN_PACKS_ENABLED", "on");
  expect(await (await call(COIN_PACKS_API, token)).json()).toMatchObject({
    enabled: true,
  });
  vi.unstubAllEnvs();
});

it("credits a checked receipt, and says what the database said", async () => {
  const { token, account } = accounts.add(false);
  const r = await call(`${COIN_PACKS_API}/apple`, token, jws);
  expect(r.status).toBe(200);
  expect(await r.json()).toEqual(await answer());
  expect(asked).toEqual([["credit", "3000000001", account.id]]);
});

it("never credits another product, or a purchase without an account token", async () => {
  const { token } = accounts.add(false);
  for (const over of [{ productId: FOUNDER_PACK.productId }, { token: null }]) {
    bought = purchase(over);
    expect((await call(`${COIN_PACKS_API}/apple`, token, jws)).status).toBe(
      400,
    );
  }
  expect(asked).toEqual([]);
  // Nor does the Founder pack's route take a coin pack.
  bought = purchase();
  expect((await call("/api/founder/apple", token, jws)).status).toBe(400);
  expect(asked).toEqual([]);
});

it("a receipt refunded already is kept as refunded before anything is paid", async () => {
  const { token, account } = accounts.add(false);
  bought = purchase({ revoked: true });
  await call(`${COIN_PACKS_API}/apple`, token, jws);
  expect(asked).toEqual([
    ["revoke", "3000000001", true],
    ["credit", "3000000001", account.id],
  ]);
});

it("a failure is a 5xx, so the app keeps the purchase and sends it again", async () => {
  const { token } = accounts.add(false);
  answer = async () => {
    throw new Error("database away");
  };
  expect((await call(`${COIN_PACKS_API}/apple`, token, jws)).status).toBe(500);
  notice = { id: "n", kind: "ONE_TIME_CHARGE", purchase: bought, act: "grant" };
  expect((await notify()).status).toBe(500);
});

it("past the sandbox's day limit: a plain refusal, so the app keeps the purchase", async () => {
  const { token } = accounts.add(false);
  answer = async () => ({ outcome: "limit" });
  const sent = await call(`${COIN_PACKS_API}/apple`, token, jws);
  expect(sent.status).toBe(429);
  expect(await sent.json()).toMatchObject({ error: SANDBOX_LIMIT_MESSAGE });
  // Apple hears it was received: the app brings the receipt another day.
  notice = { id: "n", kind: "ONE_TIME_CHARGE", purchase: bought, act: "grant" };
  expect((await notify()).status).toBe(200);
});

it("Apple's notifications: each about its own product, credit, refund and reversal", async () => {
  const about = async (
    act: AppleNotice["act"],
    of: VerifiedPurchase | null,
  ) => {
    asked = [];
    notice = { id: "n", kind: "K", purchase: of, act };
    expect((await notify()).status).toBe(200);
    return asked;
  };
  expect(await about("grant", bought)).toEqual([
    ["credit", "3000000001", null],
  ]);
  expect(await about("revoke", bought)).toEqual([
    ["revoke", "3000000001", true],
  ]);
  expect(await about("restore", bought)).toEqual([["restore", "3000000001"]]);
  expect(await about(null, bought)).toEqual([]);
  const founder = purchase({ productId: FOUNDER_PACK.productId });
  expect(await about("grant", founder)).toEqual([["founder-grant"]]);
  expect(await about("revoke", founder)).toEqual([["founder-revoke"]]);
  // The Founder pack comes back by a restore in the app, as before.
  expect(await about("restore", founder)).toEqual([]);
  // Never creditable: answered 200, or Apple sends it for days.
  expect(await about("grant", purchase({ token: null }))).toEqual([]);
});

it("logs a refund the coin ledger couldn't answer for, of either product", async () => {
  const lineOf = async (of: VerifiedPurchase) => {
    logs = [];
    notice = { id: "n", kind: "REFUND", purchase: of, act: "revoke" };
    await notify();
    return logs.find((d) => String(d.step).endsWith("revoke"));
  };
  const founder = purchase({ productId: FOUNDER_PACK.productId });
  expect(await lineOf(bought)).not.toHaveProperty("ledgerOff");
  refunded = founderRefunded = { ...refunded, ledgerOff: true };
  // With the store's transaction to look it up by, and no player.
  const line = { ledgerOff: true, transactionId: "3000000001" };
  expect(await lineOf(bought)).toMatchObject(line);
  expect(await lineOf(founder)).toMatchObject(line);
});

it("Apple's receipts: each product under its own type, its quantity, what each notice asks", async () => {
  const apple = appleReceipts({
    bundleId: "com.litojace.elementarena",
    appAppleId: 1,
    rootCAs: [Buffer.from(TEST_ROOT_CA_B64, "base64")],
  });
  const signed = `h.${Buffer.from(JSON.stringify({ environment: "Production" })).toString("base64url")}.s`;
  const tx = {
    transactionId: "1",
    productId: PACK,
    purchaseDate: 1,
    type: "Consumable",
    environment: "Production",
  };
  const decoded = vi.spyOn(
    SignedDataVerifier.prototype,
    "verifyAndDecodeTransaction",
  );
  const read = (over: object) => {
    decoded.mockResolvedValue({ ...tx, ...over } as never);
    return apple.transaction(signed);
  };
  expect(await read({})).toMatchObject({ productId: PACK, quantity: 1 });
  expect(await read({ quantity: 3 })).toMatchObject({ quantity: 3 });
  await expect(read({ type: "Non-Consumable" })).rejects.toThrow(/type/);
  const founder = { productId: FOUNDER_PACK.productId };
  await expect(read(founder)).rejects.toThrow(/type Consumable/);
  expect(await read({ ...founder, type: "Non-Consumable" })).toBeTruthy();

  await read({});
  const notices = vi.spyOn(
    SignedDataVerifier.prototype,
    "verifyAndDecodeNotification",
  );
  const acts: Record<string, unknown> = {};
  for (const kind of [
    "ONE_TIME_CHARGE",
    "REFUND",
    "REVOKE",
    "REFUND_REVERSED",
    "REFUND_DECLINED",
    "CONSUMPTION_REQUEST",
  ]) {
    notices.mockResolvedValue({
      notificationType: kind,
      notificationUUID: "n",
      data: { signedTransactionInfo: signed },
    } as never);
    acts[kind] = (await apple.notification(signed)).act;
  }
  expect(acts).toEqual({
    ONE_TIME_CHARGE: "grant",
    REFUND: "revoke",
    REVOKE: "revoke",
    REFUND_REVERSED: "restore",
    REFUND_DECLINED: null,
    CONSUMPTION_REQUEST: null,
  });
});

it("Google: credits, then consumes; pending waits; a failed credit is never consumed; refunds find it", async () => {
  await server.close();
  const google = googleReceipts({
    packageName: "com.litojace.elementarena",
    clientEmail: "iap@example.iam.gserviceaccount.com",
    privateKey: generateKeyPairSync("rsa", {
      modulusLength: 2048,
    }).privateKey.export({ type: "pkcs8", format: "pem" }) as string,
  });
  let purchaseState = 2;
  setGoogleFetch((async (input: unknown) => {
    const u = String(input);
    if (u.startsWith("https://oauth2.googleapis.com/token"))
      return Response.json({ access_token: "at", expires_in: 3600 });
    if (u.includes("/voidedpurchases"))
      return Response.json({
        voidedPurchases: [{ orderId: "GPA.7", purchaseToken: "tok-good-123" }],
      });
    if (u.endsWith(":consume") || u.endsWith(":acknowledge")) {
      asked.push([u.slice(u.lastIndexOf(":") + 1)]);
      return new Response("{}");
    }
    return Response.json({
      purchaseState,
      orderId: "GPA.7",
      purchaseTimeMillis: "1765792800000",
      obfuscatedExternalAccountId: TOKEN,
      quantity: 2,
    });
  }) as typeof fetch);
  await start({ google });
  const { token, account } = accounts.add(false);
  const send = () =>
    call(`${COIN_PACKS_API}/google`, token, {
      productId: PACK,
      purchaseToken: "tok-good-123",
    });
  expect((await send()).status).toBe(202);
  expect(asked).toEqual([]);
  purchaseState = 0;
  expect((await send()).status).toBe(200);
  expect(asked).toEqual([["credit", "GPA.7", account.id], ["consume"]]);
  expect(await google.purchase(PACK, "tok-good-123")).toMatchObject({
    quantity: 2,
  });
  asked = [];
  answer = async () => {
    throw new Error("database away");
  };
  expect((await send()).status).toBe(500);
  expect(asked).toEqual([["credit", "GPA.7", account.id]]);
  // Play's list of refunds doesn't name the product: each record is asked.
  asked = [];
  expect(
    await takeBackVoided(google, [founderStore, coinStore], () => {}),
  ).toBe(1);
  expect(asked).toEqual([["founder-revoke"], ["revoke", "GPA.7", false]]);
});

// The app's own purchase code against these routes: a database that is away
// while buying, then the next start of the app.
it("the app keeps a purchase it couldn't deliver, and credits it at the next start", async () => {
  const { token } = accounts.add(false);
  const receipt = {
    store: "apple" as const,
    productId: PACK,
    transactionId: "3000000001",
    jws: jws.jws,
  };
  const unfinished = new Set([receipt]);
  const plugin: StorePlugin = {
    prices: async (ids) => Object.fromEntries(ids.map((id) => [id, "$4.99"])),
    buy: async () => ({ kind: "bought", receipt }),
    restore: async () => [],
    unfinished: async () => [...unfinished],
    finish: async () => void unfinished.clear(),
    onUpdate: () => {},
  };
  const deps = {
    api: async (path: string, body?: unknown) => {
      const r = await call(path, token, body);
      const said = await r.json();
      if (!r.ok)
        throw Object.assign(new Error(said.error), { status: r.status });
      return said;
    },
    credited: vi.fn(),
    landed: vi.fn(),
  };
  vi.stubGlobal("window", { __storeFake: plugin });
  try {
    const app = await import("../../apps/client/src/iap/coin-purchase");
    const works = answer;
    answer = async () => {
      throw new Error("database away");
    };
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await app.loadCoinPacks(deps);
    await app.buyCoins(deps, PACK);
    expect(unfinished.size).toBe(1);
    expect(deps.landed).not.toHaveBeenCalled();
    answer = works;
    await app.recoverCoins(deps);
    expect(unfinished.size).toBe(0);
    await app.recoverCoins(deps);
    expect(deps.landed.mock.calls).toEqual([[2900]]);
  } finally {
    vi.unstubAllGlobals();
  }
});
