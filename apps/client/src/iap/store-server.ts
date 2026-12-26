/**
 * What every product sold for real money does the same way (the Founder
 * pack, the coin packs): ask the store for its prices, and hand a receipt
 * to the game server.
 */
import type { StorePlugin, StoreReceipt } from "./store-plugin";

/** The signed-in API (accounts.ts api): throws an Error with `status`. */
export type StoreApi = (path: string, body?: unknown) => Promise<unknown>;

/** A store that doesn't answer counts as "no price" after this long. */
const PRICE_WAIT_MS = 8_000;

/** The store's prices now; without those it has none for or doesn't answer. */
export async function askPrices(
  plugin: StorePlugin,
  productIds: readonly string[],
): Promise<Record<string, string>> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooLong = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`no answer in ${PRICE_WAIT_MS} ms`)),
      PRICE_WAIT_MS,
    );
  });
  try {
    const prices = await Promise.race([plugin.prices(productIds), tooLong]);
    const missing = productIds.filter((id) => !prices[id]);
    if (missing.length)
      console.warn(`[iap] no price for ${missing.join(", ")}`);
    return prices;
  } catch (error) {
    console.warn(`[iap] no price for ${productIds.join(", ")}:`, error);
    return {};
  } finally {
    clearTimeout(timer);
  }
}

/** Send a receipt to its product's routes (`base`/apple or /google). */
export const sendReceipt = (api: StoreApi, base: string, r: StoreReceipt) =>
  r.store === "apple"
    ? api(`${base}/apple`, { jws: r.jws })
    : api(`${base}/google`, {
        productId: r.productId,
        purchaseToken: r.purchaseToken,
      });

/** The store still has to clear this purchase (a 202 from the server). */
export const isPending = (answer: unknown) =>
  (answer as { pending?: unknown } | null)?.pending === true;
