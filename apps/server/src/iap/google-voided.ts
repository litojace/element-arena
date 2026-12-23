import type { FounderStore } from "./founder-store.js";
import type { GoogleReceipts } from "./google-receipts.js";

/**
 * Google Play refunds and chargebacks: Play's voided purchases list, read
 * every hour over the last 30 days (the most it keeps), each one taken back
 * once (arena_iap_founder_revoke ignores a purchase it already revoked or
 * never granted). One read an hour is far under Play's quota.
 */
export const VOIDED_EVERY_MS = 60 * 60_000;
const LOOK_BACK_MS = 30 * 24 * 60 * 60_000;

export async function takeBackVoided(
  google: GoogleReceipts,
  store: FounderStore,
  log: (event: string, details: Record<string, unknown>) => void,
  now = Date.now(),
) {
  const voided = await google.voided(now - LOOK_BACK_MS);
  let revoked = 0;
  for (const v of voided) {
    const r = await store.revoke(v);
    if (r.found && !r.duplicate) {
      revoked++;
      log("arena-iap", {
        store: "google",
        step: "revoke",
        kind: "voided",
        clawbackDue: r.clawbackDue ?? 0,
      });
    }
  }
  return revoked;
}

export function watchVoidedPurchases(
  google: GoogleReceipts,
  store: FounderStore,
  log: (event: string, details: Record<string, unknown>) => void,
) {
  const run = () =>
    void takeBackVoided(google, store, log).catch((error: unknown) =>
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
