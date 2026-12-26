import type { Page } from "@playwright/test";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";

// Stand-ins for the Founder pack's store and server (docs/founder-pack.md),
// shared by the specs that buy it: the phone's store (window.__storeFake,
// which founder-purchase.ts uses in place of the plugin) and what
// GET /api/founder answers (window.__founder, harness/fake-api.ts).
// The coin packs' (docs/coin-packs.md) are in coin-fakes.ts, over these.

/** The phone's store, as founder-purchase.ts sees it. No price: it fails,
 *  until the page's window.__storePrice is set. */
export async function fakeStore(page: Page, price: string | null = "$9.99") {
  await page.addInitScript(
    ([p, founder]) => {
      const w = window as any;
      w.__storeCalls = [];
      w.__storePrice = p;
      w.__storeFake = {
        prices: async (ids: string[]) => {
          if (w.__storePrice === null)
            throw new Error("the store has no price");
          return Object.fromEntries(
            ids
              .filter((id) => id === founder)
              .map((id) => [id, w.__storePrice]),
          );
        },
        buy: async (productId: string, token: string) => {
          w.__storeCalls.push(["buy", token]);
          return {
            kind: "bought",
            receipt: {
              store: "apple",
              productId,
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
    },
    [price, FOUNDER_PACK.productId] as const,
  );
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
