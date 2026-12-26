import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  COIN_PACKS,
  COIN_PACKS_API,
  SANDBOX_LIMIT_MESSAGE,
  type CoinCredit,
} from "../../packages/shared/src/coin-packs";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";
import type {
  StorePlugin,
  StoreReceipt,
} from "../../apps/client/src/iap/store-plugin";

// Buying coin packs in the app (docs/coin-packs.md): what is shown, and that
// a purchase is finished only once the server has dealt with it.
const TOKEN = "6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
const [SMALL, MIDDLE] = COIN_PACKS;
const receipt = (productId = SMALL.productId): StoreReceipt => ({
  store: "apple",
  productId,
  transactionId: "3000000001",
  jws: "header.payload.signature",
});

function phone(over: Partial<StorePlugin> = {}) {
  const heard: ((r: StoreReceipt) => void)[] = [];
  const store = {
    prices: vi.fn(async (ids: readonly string[]) =>
      Object.fromEntries(ids.map((id) => [id, "$1.99"])),
    ),
    buy: vi.fn(async (id: string) => ({
      kind: "bought" as const,
      receipt: receipt(id),
    })),
    restore: async () => [],
    unfinished: async () => [] as StoreReceipt[],
    finish: vi.fn(async () => {}),
    onUpdate: (l: (r: StoreReceipt) => void) => void heard.push(l),
    ...over,
  } satisfies StorePlugin;
  (window as { __storeFake?: StorePlugin }).__storeFake = store;
  return { ...store, heard };
}
const credit = (over: Partial<CoinCredit> = {}): CoinCredit => ({
  outcome: "credited",
  coins: SMALL.coins,
  first: true,
  balance: 2000,
  ...over,
});
function server(
  answer: () => unknown = () => credit(),
  status: Record<string, unknown> = {},
) {
  return {
    api: vi.fn(async (path: string, _body?: unknown) =>
      path === COIN_PACKS_API
        ? {
            enabled: true,
            canBuy: true,
            accountToken: TOKEN,
            packs: COIN_PACKS,
            ...status,
          }
        : answer(),
    ),
    credited: vi.fn(),
    landed: vi.fn(),
  };
}
const flow = () => import("../../apps/client/src/iap/coin-purchase");

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("window", {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the packs shown", () => {
  it("each with what the server says it pays and the store's own price", async () => {
    phone();
    const m = await flow();
    await m.loadCoinPacks(server());
    expect(m.coinOffers()).toEqual(
      COIN_PACKS.map((p) => ({ ...p, price: "$1.99" })),
    );
  });
  it("never one without a price, or one this build doesn't know", async () => {
    phone({ prices: async () => ({ [MIDDLE.productId]: "4,99 €" }) });
    const m = await flow();
    const later = {
      productId: "com.litojace.elementarena.coins.9",
      coins: 9,
      base: 9,
      bonus: 0,
    };
    await m.loadCoinPacks(server(undefined, { packs: [...COIN_PACKS, later] }));
    expect(m.coinOffers()).toEqual([{ ...MIDDLE, price: "4,99 €" }]);
  });
  it("none while the switch is off, on a server without them, or where nothing is sold", async () => {
    const store = phone();
    const m = await flow();
    await m.loadCoinPacks(server(undefined, { enabled: false, packs: [] }));
    expect(m.coinOffers()).toEqual([]);
    expect(store.prices).not.toHaveBeenCalled();
    const old = server();
    old.api.mockRejectedValue(new Error("404"));
    await m.loadCoinPacks(old);
    expect(m.coinOffers()).toEqual([]);
    vi.stubGlobal("window", {});
    const web = server();
    await m.loadCoinPacks(web);
    expect(web.api).not.toHaveBeenCalled();
    expect(m.coinOffers()).toEqual([]);
  });
  it("a guest sees them and can't buy: there is no token", async () => {
    const store = phone();
    const m = await flow();
    const d = server(undefined, { canBuy: false, accountToken: null });
    await m.loadCoinPacks(d);
    expect(m.coinOffers()).toHaveLength(COIN_PACKS.length);
    await m.buyCoins(d, SMALL.productId);
    expect(store.buy).not.toHaveBeenCalled();
  });
});

describe("buying one", () => {
  it("credits, then finishes, then says what landed", async () => {
    const order: string[] = [];
    const store = phone({
      finish: vi.fn(async () => void order.push("finish")),
    });
    const m = await flow();
    const d = server(() => (order.push("server"), credit()));
    d.landed.mockImplementation((n: number) => order.push(`landed ${n}`));
    await m.loadCoinPacks(d);
    await m.buyCoins(d, SMALL.productId);
    expect(store.buy).toHaveBeenCalledWith(SMALL.productId, TOKEN);
    expect(d.api).toHaveBeenLastCalledWith(`${COIN_PACKS_API}/apple`, {
      jws: "header.payload.signature",
    });
    expect(order).toEqual(["server", "finish", "landed 1100"]);
    expect(d.credited).toHaveBeenCalledTimes(1);
    expect(m.coinPacksState()).toMatchObject({ busy: null, note: "" });
  });
  it("keeps a purchase the server didn't deal with, whatever the reason", async () => {
    for (const status of [undefined, 400, 401, 409, 429, 500, 503]) {
      vi.resetModules();
      const store = phone();
      const m = await flow();
      const d = server(() => {
        throw Object.assign(new Error("no"), { status });
      });
      await m.loadCoinPacks(d);
      await m.buyCoins(d, SMALL.productId);
      expect(store.finish, `status ${status}`).not.toHaveBeenCalled();
      expect(d.landed).not.toHaveBeenCalled();
      expect(m.coinPacksState().note).toContain("safe");
    }
  });
  it("a tester past the sandbox's day limit hears when it lands", async () => {
    const store = phone();
    const m = await flow();
    const d = server(() => {
      throw Object.assign(new Error(SANDBOX_LIMIT_MESSAGE), { status: 429 });
    });
    await m.loadCoinPacks(d);
    await m.buyCoins(d, SMALL.productId);
    expect(m.coinPacksState().note).toBe(SANDBOX_LIMIT_MESSAGE);
    expect(store.finish).not.toHaveBeenCalled();
  });
  it("another account's coins, and refunded ones: finished, never celebrated", async () => {
    for (const outcome of ["other", "refunded"] as const) {
      vi.resetModules();
      const store = phone();
      const m = await flow();
      const d = server(() => credit({ outcome, coins: 0, first: false }));
      await m.loadCoinPacks(d);
      await m.buyCoins(d, SMALL.productId);
      expect(store.finish).toHaveBeenCalledTimes(1);
      expect(d.landed).not.toHaveBeenCalled();
      expect(m.coinPacksState().note).not.toBe("");
    }
  });
  it("waiting for approval or a payment says so, and cancelling says nothing", async () => {
    const m = await flow();
    phone({ buy: async () => ({ kind: "pending" }) });
    const d = server();
    await m.loadCoinPacks(d);
    await m.buyCoins(d, SMALL.productId);
    expect(m.coinPacksState().note).not.toBe("");
    phone({ buy: async () => ({ kind: "cancelled" }) });
    await m.buyCoins(d, SMALL.productId);
    expect(m.coinPacksState().note).toBe("");
    expect(d.api).toHaveBeenCalledTimes(1);
  });
});

describe("purchases left over", () => {
  it("are sent again at sign-in and when the store completes one, coin packs alone", async () => {
    const store = phone({
      unfinished: async () => [receipt(), receipt(FOUNDER_PACK.productId)],
    });
    const m = await flow();
    const d = server();
    await m.recoverCoins(d);
    expect(store.finish).toHaveBeenCalledTimes(1);
    expect(d.landed).toHaveBeenCalledWith(SMALL.coins);
    store.heard[0](receipt(MIDDLE.productId));
    store.heard[0](receipt(FOUNDER_PACK.productId));
    await vi.waitFor(() => expect(store.finish).toHaveBeenCalledTimes(2));
    // The next player signing in looks again; one listener is enough.
    await m.recoverCoins(d);
    expect(store.finish).toHaveBeenCalledTimes(3);
    expect(store.heard).toHaveLength(1);
  });
});
