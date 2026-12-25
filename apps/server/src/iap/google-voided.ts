import type { GoogleReceipts } from "./google-receipts.js";
import type { StoreRevocation } from "./purchase.js";

/** The records a refund may be in: the list doesn't say which product. */
export interface TakesBack {
  revoke(
    r: StoreRevocation,
  ): Promise<{ found: boolean; duplicate?: boolean; clawbackDue?: number }>;
}

/**
 * Google Play refunds and chargebacks: Play's voided purchases list, read
 * every hour over the last 30 days (the most it keeps), each one taken back
 * once (each product's records ignore a purchase they already revoked or
 * never granted). One read an hour is far under Play's quota.
 */
export const VOIDED_EVERY_MS = 60 * 60_000;
const LOOK_BACK_MS = 30 * 24 * 60 * 60_000;

export async function takeBackVoided(
  google: GoogleReceipts,
  stores: readonly TakesBack[],
  log: (event: string, details: Record<string, unknown>) => void,
  now = Date.now(),
) {
  const voided = await google.voided(now - LOOK_BACK_MS);
  let revoked = 0;
  for (const v of voided)
    for (const store of stores) {
      const r = await store.revoke(v);
      if (!r.found) continue;
      if (r.duplicate) break;
      revoked++;
      log("arena-iap", {
        store: "google",
        step: "revoke",
        kind: "voided",
        clawbackDue: r.clawbackDue ?? 0,
      });
      break;
    }
  return revoked;
}

export function watchVoidedPurchases(
  google: GoogleReceipts,
  stores: readonly TakesBack[],
  log: (event: string, details: Record<string, unknown>) => void,
) {
  const run = () =>
    void takeBackVoided(google, stores, log).catch((error: unknown) =>
      log("arena-iap", {
        store: "google",
        step: "voided-failed",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
  const timer = setInterval(run, VOIDED_EVERY_MS);
  timer.unref();
  run();
  return { stop: () => clearInterval(timer) };
}
