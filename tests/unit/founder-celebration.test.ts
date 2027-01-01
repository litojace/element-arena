import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FOUNDER_PACK,
  FOUNDER_STATUS_PATH,
} from "../../packages/shared/src/founder-pack";
import type {
  StorePlugin,
  StoreReceipt,
} from "../../apps/client/src/iap/store-plugin";

// The Founder pack's thank-you (iap/founder-celebration.ts) opens only for a
// pack new to the account: a buy, a restore or a recovered purchase the
// server counts now, never one it had already counted (founderGrantSchema
// `duplicate`), which the store still finishes.
const receipt: StoreReceipt = {
  store: "apple",
  productId: "com.litojace.elementarena.founder",
  transactionId: "2000000001",
  jws: "header.payload.signature",
};
const token = "6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b";

function fakeStore(over: Partial<StorePlugin> = {}) {
  const calls: string[] = [];
  const store: StorePlugin = {
    prices: async ([id]) => ({ [id]: "$9.99" }),
    buy: async () => ({ kind: "bought", receipt }),
    restore: async () => [receipt],
    unfinished: async () => [receipt],
    finish: async (r) => void calls.push(`finish ${r.transactionId}`),
    onUpdate: () => {},
    ...over,
  };
  return { store, calls };
}

/** The server: GET /api/founder and a receipt's answer. */
function deps(duplicate: boolean) {
  const celebrate = vi.fn();
  const granted = vi.fn();
  const api = vi.fn(async (path: string) =>
    path === FOUNDER_STATUS_PATH
      ? { enabled: true, owned: false, canBuy: true, accountToken: token }
      : { owned: true, duplicate, balance: 12000 },
  );
  return { api, granted, celebrate };
}

async function purchase() {
  vi.resetModules();
  return import("../../apps/client/src/iap/founder-purchase");
}

describe("the Founder pack's thank-you", () => {
  beforeEach(() => vi.stubGlobal("window", {}));
  afterEach(() => vi.unstubAllGlobals());

  for (const duplicate of [false, true]) {
    const what = duplicate
      ? "never for a pack the server had already counted"
      : "for a pack new to the account";

    it(`after Buy: ${what}`, async () => {
      const { store, calls } = fakeStore();
      (window as { __storeFake?: StorePlugin }).__storeFake = store;
      const m = await purchase();
      const d = deps(duplicate);
      await m.loadFounder(d);
      await m.buyFounder(d);
      expect(d.granted).toHaveBeenCalledTimes(1);
      expect(d.celebrate).toHaveBeenCalledTimes(duplicate ? 0 : 1);
      // The thank-you says it all: no note on the card under it; without
      // it, the card says the pack is in.
      expect(m.founderState().note).toBe(
        duplicate
          ? "Founder pack unlocked! [coins]12,000 coins[/coins] just landed."
          : "",
      );
      // Either way the store's transaction is finished.
      expect(calls).toEqual(["finish 2000000001"]);
    });

    it(`after Restore Purchases: ${what}`, async () => {
      const { store } = fakeStore();
      (window as { __storeFake?: StorePlugin }).__storeFake = store;
      const m = await purchase();
      const d = deps(duplicate);
      await m.restoreFounder(d);
      expect(d.granted).toHaveBeenCalledTimes(1);
      expect(d.celebrate).toHaveBeenCalledTimes(duplicate ? 0 : 1);
      expect(m.founderState().note).toBe(
        duplicate ? "Your Founder pack is back." : "",
      );
    });

    it(`for a purchase left unfinished: ${what}`, async () => {
      const { store } = fakeStore();
      (window as { __storeFake?: StorePlugin }).__storeFake = store;
      const m = await purchase();
      const d = deps(duplicate);
      await m.recoverFounder(d);
      expect(d.granted).toHaveBeenCalledTimes(1);
      expect(d.celebrate).toHaveBeenCalledTimes(duplicate ? 0 : 1);
    });
  }

  it("not when the store sheet was cancelled or the server failed", async () => {
    const { store } = fakeStore({ buy: async () => ({ kind: "cancelled" }) });
    (window as { __storeFake?: StorePlugin }).__storeFake = store;
    const m = await purchase();
    const d = deps(false);
    await m.loadFounder(d);
    await m.buyFounder(d);
    expect(d.celebrate).not.toHaveBeenCalled();
    const failing = { ...deps(false) };
    failing.api.mockImplementation(async (path: string) => {
      if (path === FOUNDER_STATUS_PATH)
        return {
          enabled: true,
          owned: false,
          canBuy: true,
          accountToken: token,
        };
      throw Object.assign(new Error("server down"), { status: 503 });
    });
    (window as { __storeFake?: StorePlugin }).__storeFake = fakeStore().store;
    await m.buyFounder(failing);
    expect(failing.celebrate).not.toHaveBeenCalled();
    expect(failing.granted).not.toHaveBeenCalled();
  });
});

// One store account, two game accounts (TestFlight, 18 Dec): the store
// hands back a purchase made for another game account, and the server
// answers 409 with what to do (iap/founder-routes.ts), already in the player's
// language (accounts.ts api, serverText). Nothing came to this account, so
// no "unlocked, coins just landed", no thank-you and no reload: the card
// shows the server's words. The store transaction is still finished. Apps
// built before the 409 take this same path.
describe("a purchase that belongs to another game account", () => {
  beforeEach(() => vi.stubGlobal("window", {}));
  afterEach(() => vi.unstubAllGlobals());

  const note =
    "This store account already bought the pack for another game account, so it lives there. Sign in to that one and tap Restore purchases.";
  function elsewhere() {
    const d = deps(false);
    d.api.mockImplementation(async (path: string) => {
      if (path === FOUNDER_STATUS_PATH)
        return {
          enabled: true,
          owned: false,
          canBuy: true,
          accountToken: token,
        };
      throw Object.assign(new Error(note), { status: 409 });
    });
    return d;
  }

  it("after Buy: says where it is, grants nothing here", async () => {
    const { store, calls } = fakeStore();
    (window as { __storeFake?: StorePlugin }).__storeFake = store;
    const m = await purchase();
    const d = elsewhere();
    await m.loadFounder(d);
    await m.buyFounder(d);
    expect(d.granted).not.toHaveBeenCalled();
    expect(d.celebrate).not.toHaveBeenCalled();
    expect(m.founderState().note).toBe(note);
    expect(m.founderState().busy).toBeNull();
    expect(m.founderState().status?.owned).toBe(false);
    expect(calls).toEqual(["finish 2000000001"]);
  });

  it("after Restore Purchases: the same", async () => {
    const { store, calls } = fakeStore();
    (window as { __storeFake?: StorePlugin }).__storeFake = store;
    const m = await purchase();
    const d = elsewhere();
    await m.restoreFounder(d);
    expect(d.granted).not.toHaveBeenCalled();
    expect(d.celebrate).not.toHaveBeenCalled();
    expect(m.founderState().note).toBe(note);
    expect(calls).toEqual(["finish 2000000001"]);
  });

  it("left unfinished: no thank-you, the card says where it is", async () => {
    const { store, calls } = fakeStore();
    (window as { __storeFake?: StorePlugin }).__storeFake = store;
    const m = await purchase();
    const d = elsewhere();
    await m.recoverFounder(d);
    expect(d.granted).not.toHaveBeenCalled();
    expect(d.celebrate).not.toHaveBeenCalled();
    expect(m.founderState().note).toBe(note);
    expect(calls).toEqual(["finish 2000000001"]);
  });
});

describe("Equip all", () => {
  it("wears the frame, the aura and the title, in that order", async () => {
    const { wearFounder } =
      await import("../../apps/client/src/iap/founder-wear");
    const order: string[] = [];
    await wearFounder({
      wearLook: async (slot, item) => void order.push(`${slot} ${item}`),
      wearTitle: async (name) => void order.push(`title ${name}`),
    });
    expect(order).toEqual([
      `frame ${FOUNDER_PACK.frameId}`,
      `aura ${FOUNDER_PACK.auraId}`,
      `title ${FOUNDER_PACK.title}`,
    ]);
  });

  it("stops at the first refusal, so the player can try again", async () => {
    const { wearFounder } =
      await import("../../apps/client/src/iap/founder-wear");
    const wearTitle = vi.fn(async () => {});
    await expect(
      wearFounder({
        wearLook: async (slot) => {
          if (slot === "aura") throw new Error("not yours");
        },
        wearTitle,
      }),
    ).rejects.toThrow("not yours");
    expect(wearTitle).not.toHaveBeenCalled();
  });
});
