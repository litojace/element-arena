import type { Page } from "@playwright/test";

// Stand-ins for the Founder pack's store and server (docs/founder-pack.md),
// shared by the specs that buy it: the phone's store (window.__storeFake,
// which founder-purchase.ts uses in place of the plugin) and what
// GET /api/founder answers (window.__founder, harness/fake-api.ts).

/** The phone's store, as founder-purchase.ts sees it. No price: it fails,
 *  until the page's window.__storePrice is set. */
export async function fakeStore(page: Page, price: string | null = "$9.99") {
  await page.addInitScript((p) => {
    const w = window as any;
    w.__storeCalls = [];
    w.__storePrice = p;
    w.__storeFake = {
      price: async () => {
        if (w.__storePrice === null) throw new Error("the store has no price");
        return w.__storePrice;
      },
      buy: async (token: string) => {
        w.__storeCalls.push(["buy", token]);
        return {
          kind: "bought",
          receipt: {
            store: "apple",
            transactionId: "2000000001",
            jws: "h.p.s",
          },
        };
      },
      restore: async () => [],
      unfinished: async () => [],
      finish: async (r: { transactionId: string }) => {
        w.__storeCalls.push(["finish", r.transactionId]);
      },
      onUpdate: () => {},
    };
  }, price);
}
export async function founderServer(page: Page, on = true) {
  await page.addInitScript((enabled) => {
    (window as any).__founder = {
      enabled,
      owned: false,
      canBuy: enabled,
      accountToken: enabled ? "6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b" : null,
    };
  }, on);
}
