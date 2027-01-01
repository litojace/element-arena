import type { Express, Request } from "express";
import {
  FOUNDER_GIFT_API,
  FOUNDER_HIDES_UNPRICED,
  FOUNDER_PACK,
  appleReceiptSchema,
  googleReceiptSchema,
  type FounderGrant,
  type FounderStatus,
} from "../../../../packages/shared/src/founder-pack.js";
import { AccountError, type AccountProvider } from "../accounts.js";
import type { AppleNotice, AppleReceipts } from "./apple-receipts.js";
import type { FounderStore, StoreGrant } from "./founder-store.js";
import type { GoogleReceipts } from "./google-receipts.js";
import type { VerifiedPurchase } from "./purchase.js";
import {
  checked,
  grantNoticed,
  need,
  signedIn,
  type IapLog,
} from "./route-kit.js";
import { refundDetails } from "./refund.js";

/**
 * The Founder pack's API (docs/founder-pack.md):
 * - GET  /api/founder: on sale? owned? and the purchase's account token;
 * - POST /api/founder/apple: a StoreKit 2 signed transaction (buy, restore,
 *   or one left unfinished);
 * - POST /api/founder/google: a Play purchase token (the same);
 * - GET  /api/founder/gift, POST /api/founder/gift/seen: the thank-you of a
 *   buyer from before the pack gave 10,000 coins (FOUNDER_TOP_UP), whether
 *   or not the pack is on sale now.
 * Apple's notifications about it come through notifications.ts.
 * The client finishes a store transaction only after a 200 here, so a
 * failure the player can retry is a 5xx and a receipt that will never be
 * good is a 4xx. A receipt that belongs to another game account (its
 * account token isn't the caller's) is granted to that account, never to
 * the caller, and answered with a 409 that says so: the app finishes the
 * store transaction and shows the message.
 */
export const FOUNDER_API = "/api/founder";

export interface FounderRoutesParts {
  store: FounderStore | null | undefined;
  apple: AppleReceipts | null;
  google: GoogleReceipts | null;
  enabled: () => boolean;
}

/**
 * One store account, two game accounts: the purchase is another game
 * account's (docs/founder-pack.md). Older apps show it as it is, in
 * English; newer ones in the player's language (areas/server).
 */
const OTHER_ACCOUNT_MESSAGE =
  "This store account already bought the pack for another game account, so it lives there. Sign in to that one and tap Restore purchases.";

export function installFounderRoutes(
  app: Express,
  provider: AccountProvider,
  { store, apple, google, enabled }: FounderRoutesParts,
  log: IapLog,
) {
  const player = signedIn(provider);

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

  /** The app shows no card without a price (version 1.0 doesn't say so). */
  const hidesUnpriced = (req: Request) =>
    req.query.unpriced === FOUNDER_HIDES_UNPRICED.unpriced;

  app.get(
    FOUNDER_API,
    player(async (req, res, account) => {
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

  app.get(
    FOUNDER_GIFT_API,
    player(async (_req, res, account) => {
      res.json({ coins: await need(store).gift(account.id) });
    }),
  );
  app.post(
    `${FOUNDER_GIFT_API}/seen`,
    player(async (_req, res, account) => {
      await need(store).giftSeen(account.id);
      log("arena-iap", { step: "founder-gift-seen" });
      res.json({ ok: true });
    }),
  );

  app.post(
    `${FOUNDER_API}/apple`,
    player(async (req, res, account) => {
      const { jws } = appleReceiptSchema.parse(req.body);
      const purchase = await checked(
        need(apple).transaction(jws),
        "apple",
        log,
      );
      res.json(reply(await grant(purchase, "app", account.id)));
    }),
  );

  app.post(
    `${FOUNDER_API}/google`,
    player(async (req, res, account) => {
      const body = googleReceiptSchema.parse(req.body);
      const g = need(google);
      const purchase = await checked(
        g.purchase(body.productId, body.purchaseToken),
        "google",
        log,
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

  return {
    /** One of Apple's notifications about the pack (notifications.ts). */
    async appleNotice(notice: AppleNotice) {
      if (notice.act === "revoke" && notice.purchase) {
        const r = await need(store).revoke(notice.purchase);
        log("arena-iap", {
          store: "apple",
          step: "revoke",
          kind: notice.kind,
          found: r.found,
          ...refundDetails(r, notice.purchase),
        });
      } else if (
        notice.act === "grant" &&
        notice.purchase?.productId === FOUNDER_PACK.productId
      )
        await grantNoticed(grant(notice.purchase, "notification", null), log);
      else
        log("arena-iap", { store: "apple", step: "notice", kind: notice.kind });
    },
  };
}
