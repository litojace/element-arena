import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import {
  FOUNDER_HIDES_UNPRICED,
  FOUNDER_PACK,
  appleReceiptSchema,
  googleReceiptSchema,
  type FounderGrant,
  type FounderStatus,
} from "../../../../packages/shared/src/founder-pack.js";
import { AccountError, authorize, type AccountProvider } from "../accounts.js";
import { appleReceipts, type AppleReceipts } from "./apple-receipts.js";
import {
  appleIapConfig,
  founderPackEnabled,
  googleIapConfig,
} from "./config.js";
import {
  supabaseFounderStore,
  type FounderStore,
  type StoreGrant,
} from "./founder-store.js";
import { googleReceipts, type GoogleReceipts } from "./google-receipts.js";
import { watchVoidedPurchases } from "./google-voided.js";
import { ReceiptRefused, type VerifiedPurchase } from "./purchase.js";

/**
 * The Founder pack's API (docs/founder-pack.md):
 * - GET  /api/founder: on sale? owned? and the purchase's account token;
 * - POST /api/founder/apple: a StoreKit 2 signed transaction (buy, restore,
 *   or one left unfinished);
 * - POST /api/founder/google: a Play purchase token (the same);
 * - POST /api/founder/apple/notifications: App Store Server Notifications
 *   V2 (refunds, revocations, purchases the app never sent).
 * The client finishes a store transaction only after a 200 here, so a
 * failure the player can retry is a 5xx and a receipt that will never be
 * good is a 4xx. A receipt that belongs to another game account (its
 * account token isn't the caller's) is granted to that account, never to
 * the caller, and answered with a 409 that says so: the app finishes the
 * store transaction and shows the message.
 */
export const FOUNDER_API = "/api/founder";
/**
 * Apple's signed payloads carry three certificates and pass 4 KB, the
 * server's limit for every other body: these routes read theirs first.
 */
export const founderBodies = () => express.json({ limit: "64kb" });

/**
 * A store's checks from the Render settings. A setting that can't be read
 * (a certificate or key that isn't one) turns that store off with a log
 * line, never stops the game server.
 */
function fromSettings<T>(
  store: string,
  log: (event: string, details: Record<string, unknown>) => void,
  make: () => T | null,
): T | null {
  try {
    return make();
  } catch (error) {
    log("arena-iap", {
      store,
      step: "settings-unreadable",
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

export interface FounderOptions {
  /** Tests pass their own; null turns that part off. */
  store?: FounderStore | null;
  apple?: AppleReceipts | null;
  google?: GoogleReceipts | null;
  enabled?: () => boolean;
}

const NOT_SET_UP_MESSAGE = "Purchases aren't set up on this server yet.";
/**
 * One store account, two game accounts: the purchase is another game
 * account's (docs/founder-pack.md). Older apps show it as it is, in
 * English; newer ones in the player's language (areas/server).
 */
const OTHER_ACCOUNT_MESSAGE =
  "This store account already bought the pack for another game account, so it lives there. Sign in to that one and tap Restore purchases.";
const REFUSED_MESSAGE = "This purchase couldn't be checked with the store.";

export function installFounderRoutes(
  app: Express,
  provider: AccountProvider,
  options: FounderOptions,
  log: (event: string, details: Record<string, unknown>) => void,
  watch: boolean,
) {
  const store =
    options.store === undefined ? supabaseFounderStore() : options.store;
  const apple =
    options.apple === undefined
      ? fromSettings("apple", log, () => {
          const cfg = appleIapConfig();
          return cfg && appleReceipts(cfg);
        })
      : options.apple;
  const google =
    options.google === undefined
      ? fromSettings("google", log, () => {
          const cfg = googleIapConfig();
          return cfg && googleReceipts(cfg);
        })
      : options.google;
  const enabled = options.enabled ?? (() => founderPackEnabled());

  const signedIn =
    (
      action: (req: Request, res: Response, account: Account) => Promise<void>,
    ) =>
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const header = req.get("authorization") ?? "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        await action(req, res, await authorize(provider, token));
      } catch (error) {
        next(error);
      }
    };
  const need = <T>(part: T | null | undefined): T => {
    if (!part) throw new AccountError(503, NOT_SET_UP_MESSAGE);
    return part;
  };

  /**
   * Grant a checked purchase, or say why it can't be. `caller` is the
   * signed-in player who sent it (null for a store notification).
   * `firstTold`: their app hears of the purchase for the first time.
   */
  async function grant(
    purchase: VerifiedPurchase,
    via: string,
    caller: string | null,
  ) {
    const s = need(store);
    if (purchase.productId !== FOUNDER_PACK.productId)
      throw new AccountError(400, "That isn't the Founder pack.");
    if (purchase.revoked) {
      await s.revoke(purchase);
      throw new AccountError(400, "This purchase was refunded.");
    }
    if (!purchase.token)
      throw new AccountError(400, "This purchase isn't linked to an account.");
    const result = await s.grant(purchase, caller);
    const firstTold = !!caller && (await tellBuyer(purchase, result, caller));
    log("arena-iap", {
      store: purchase.store,
      step: "grant",
      via,
      duplicate: result.duplicate,
      otherAccount: !!result.otherAccount,
      ...(caller ? { firstTold } : {}),
      environment: purchase.environment,
    });
    return { ...result, firstTold };
  }
  /**
   * Whether this receipt is the first the buyer's app brings of a purchase.
   * Apple's notification often arrives before the app's own receipt, and
   * the app thanks its player only for a pack that is new to it. The pack
   * is granted by now: when this can't be asked, answer as the grant did
   * rather than fail the purchase.
   */
  async function tellBuyer(
    purchase: VerifiedPurchase,
    result: StoreGrant,
    caller: string,
  ) {
    if (result.otherAccount) return false;
    try {
      return await need(store).tell(purchase, caller);
    } catch (error) {
      log("arena-iap", {
        store: purchase.store,
        step: "tell-failed",
        error: error instanceof Error ? error.message : String(error),
      });
      return !result.duplicate;
    }
  }
  /**
   * What the player who sent a receipt is told about its grant. To the app,
   * `duplicate` means "you were told before" (its one use is the thank-you),
   * so a pack a notification granted is still new the first time.
   */
  const reply = (r: StoreGrant & { firstTold: boolean }): FounderGrant => {
    if (r.otherAccount) throw new AccountError(409, OTHER_ACCOUNT_MESSAGE);
    return { owned: r.owned, duplicate: !r.firstTold, balance: r.balance };
  };
  const checked = async <T>(work: Promise<T>, store: string) => {
    try {
      return await work;
    } catch (error) {
      if (!(error instanceof ReceiptRefused)) throw error;
      log("arena-iap", { store, step: "refused", reason: error.message });
      throw new AccountError(400, REFUSED_MESSAGE);
    }
  };

  /** The app shows no card without a price (version 1.0 doesn't say so). */
  const hidesUnpriced = (req: Request) =>
    req.query.unpriced === FOUNDER_HIDES_UNPRICED.unpriced;

  app.get(
    FOUNDER_API,
    signedIn(async (req, res, account) => {
      const on =
        enabled() && hidesUnpriced(req) && !!store && (!!apple || !!google);
      const owned = store ? await store.owned(account.id) : false;
      const canBuy = on && !owned && !account.guest;
      const status: FounderStatus = {
        enabled: on,
        owned,
        canBuy,
        accountToken: canBuy
          ? await need(store).accountToken(account.id)
          : null,
      };
      res.json(status);
    }),
  );

  app.post(
    `${FOUNDER_API}/apple`,
    signedIn(async (req, res, account) => {
      const { jws } = appleReceiptSchema.parse(req.body);
      const purchase = await checked(need(apple).transaction(jws), "apple");
      res.json(reply(await grant(purchase, "app", account.id)));
    }),
  );

  app.post(
    `${FOUNDER_API}/google`,
    signedIn(async (req, res, account) => {
      const body = googleReceiptSchema.parse(req.body);
      const g = need(google);
      const purchase = await checked(
        g.purchase(body.productId, body.purchaseToken),
        "google",
      );
      if (purchase.pending) {
        res.status(202).json({ pending: true });
        return;
      }
      const result = await grant(purchase, "app", account.id);
      // Unacknowledged purchases are refunded by Play after three days. A
      // failure here is a 5xx, so the app sends the purchase again later.
      // A purchase of another game account is acknowledged too, for its buyer.
      await g.acknowledge(body.productId, body.purchaseToken);
      res.json(reply(result));
    }),
  );

  // Apple calls this, not a player: no login. Apple sends a notification
  // again until it gets a 200, so only a failure worth retrying is a 5xx.
  app.post(`${FOUNDER_API}/apple/notifications`, async (req, res, next) => {
    try {
      const signedPayload = (req.body as { signedPayload?: unknown })
        ?.signedPayload;
      if (typeof signedPayload !== "string" || signedPayload.length > 60_000)
        throw new AccountError(400, "Invalid request.");
      const notice = await checked(
        need(apple).notification(signedPayload),
        "apple",
      );
      const s = need(store);
      if (notice.revocation) {
        const r = await s.revoke(notice.revocation);
        log("arena-iap", {
          store: "apple",
          step: "revoke",
          kind: notice.kind,
          found: r.found,
          duplicate: !!r.duplicate,
          clawbackDue: r.clawbackDue ?? 0,
        });
      } else if (notice.purchase?.productId === FOUNDER_PACK.productId) {
        try {
          await grant(notice.purchase, "notification", null);
        } catch (error) {
          // A purchase without an account token, or already refunded: kept
          // for the log, not retried.
          if (!(error instanceof AccountError) || error.status >= 500)
            throw error;
          log("arena-iap", {
            store: "apple",
            step: "skipped",
            reason: error.message,
          });
        }
      } else
        log("arena-iap", { store: "apple", step: "notice", kind: notice.kind });
      await s.noticeSeen({
        store: "apple",
        id: notice.id,
        kind: notice.kind,
        transactionId:
          notice.purchase?.transactionId ??
          notice.revocation?.transactionId ??
          null,
      });
      res.sendStatus(200);
    } catch (error) {
      next(error);
    }
  });

  const voided =
    watch && google && store ? watchVoidedPurchases(google, store, log) : null;
  return { stop: () => voided?.stop() };
}
