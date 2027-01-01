import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FOUNDER_STATUS_PATH } from "../../packages/shared/src/founder-pack";
import type {
  StorePlugin,
  StoreReceipt,
} from "../../apps/client/src/iap/store-plugin";

// The Founder pack while the store gives no price (the live 1.0 showed a
// dead "Price unavailable" card, 21 Dec 2026): nothing is offered, a pack
// already bought can still be restored, an owner still sees it, and the
// store is asked again until it has a price.
const receipt: StoreReceipt = {
  store: "apple",
  productId: "com.litojace.elementarena.founder",
  transactionId: "2000000001",
  jws: "header.payload.signature",
};

/** A store whose price can change; null: it has none, and says so. */
function fakeStore(price: string | null) {
  const store = {
    now: price,
    prices: vi.fn(async ([id]: readonly string[]) => {
      if (store.now === null) throw new Error("product not found");
      return { [id]: store.now } as Record<string, string>;
    }),
    buy: async () => ({ kind: "cancelled" as const }),
    restore: async () => [receipt],
    unfinished: async () => [],
    finish: vi.fn(async () => {}),
    onUpdate: () => {},
  };
  (window as { __storeFake?: StorePlugin }).__storeFake = store;
  return store;
}

/** The server: the pack is on sale; a receipt makes it yours. */
function fakeServer(owned = false) {
  const server = { owned };
  return {
    api: vi.fn(async (path: string) => {
      if (path !== FOUNDER_STATUS_PATH) {
        server.owned = true;
        return { owned: true, duplicate: true, balance: 10000 };
      }
      return {
        enabled: true,
        owned: server.owned,
        canBuy: !server.owned,
        accountToken: "6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
      };
    }),
    granted: vi.fn(),
    celebrate: vi.fn(),
  };
}

const purchase = () => import("../../apps/client/src/iap/founder-purchase");

describe("the Founder pack without a price from the store", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.stubGlobal("window", {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("offers nothing but Restore, and logs which product has no price", async () => {
    fakeStore(null);
    const m = await purchase();
    await m.loadFounder(fakeServer());
    expect(m.founderOffer()).toBe("restore");
    expect(vi.mocked(console.warn).mock.calls[0][0]).toContain(
      "com.litojace.elementarena.founder",
    );
  });

  it("shows the card with a price", async () => {
    fakeStore("$9.99");
    const m = await purchase();
    await m.loadFounder(fakeServer());
    expect(m.founderOffer()).toBe("card");
    expect(m.founderState().price).toBe("$9.99");
  });

  it("asks again while the Shop is open, and stops once there is a price", async () => {
    const store = fakeStore(null);
    const m = await purchase();
    await m.loadFounder(fakeServer());
    const stop = m.watchFounderPrice();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(m.founderOffer()).toBe("restore");
    const redraw = vi.fn();
    m.onFounderChange(redraw);
    store.now = "$9.99";
    await vi.advanceTimersByTimeAsync(30_000);
    expect(m.founderOffer()).toBe("card");
    expect(redraw).toHaveBeenCalledTimes(1);
    const asked = store.prices.mock.calls.length;
    await vi.advanceTimersByTimeAsync(120_000);
    expect(store.prices).toHaveBeenCalledTimes(asked);
    stop();
  });

  it("asks no more once the Shop is closed", async () => {
    const store = fakeStore(null);
    const m = await purchase();
    await m.loadFounder(fakeServer());
    m.watchFounderPrice()();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(store.prices).toHaveBeenCalledTimes(1);
  });

  it("keeps the price it had when the store doesn't answer later", async () => {
    const store = fakeStore("$9.99");
    const m = await purchase();
    await m.loadFounder(fakeServer());
    store.now = null;
    await m.loadFounder(fakeServer());
    expect(m.founderState().price).toBe("$9.99");
  });

  it("doesn't wait forever for a store that never answers", async () => {
    const store = fakeStore(null);
    store.prices.mockImplementation(
      () => new Promise<Record<string, string>>(() => {}),
    );
    const m = await purchase();
    const loading = m.loadFounder(fakeServer());
    await vi.advanceTimersByTimeAsync(10_000);
    await loading;
    expect(m.founderOffer()).toBe("restore");
  });

  it("still shows an owner their pack, and never asks for its price again", async () => {
    const store = fakeStore(null);
    const m = await purchase();
    await m.loadFounder(fakeServer(true));
    expect(m.founderOffer()).toBe("card");
    const stop = m.watchFounderPrice();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(store.prices).toHaveBeenCalledTimes(1);
    stop();
  });

  it("restores a pack bought before", async () => {
    const store = fakeStore(null);
    const m = await purchase();
    const server = fakeServer();
    await m.loadFounder(server);
    await m.restoreFounder(server);
    expect(m.founderState().status?.owned).toBe(true);
    expect(m.founderOffer()).toBe("card");
    expect(store.finish).toHaveBeenCalledWith(receipt);
  });
});
