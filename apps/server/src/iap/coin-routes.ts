import type { Express } from "express";
import {
  COIN_PACKS,
  COIN_PACKS_API,
  SANDBOX_LIMIT_MESSAGE,
  isCoinPack,
  type CoinPacksStatus,
} from "../../../../packages/shared/src/coin-packs.js";
import {
  appleReceiptSchema,
  googleReceiptSchema,
} from "../../../../packages/shared/src/founder-pack.js";
import { AccountError, type AccountProvider } from "../accounts.js";
import type { AppleNotice, AppleReceipts } from "./apple-receipts.js";
import type { CoinStore } from "./coin-store.js";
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
 * The coin packs' API (docs/coin-packs.md):
 * - GET  /api/coin-packs: on sale? what each pays, and the purchase's token;
 * - POST /api/coin-packs/apple: a StoreKit 2 signed transaction;
 * - POST /api/coin-packs/google: a Play purchase token.
 * A 200 to a POST means the purchase is dealt with (CoinCredit), and the app
 * then finishes the store's transaction, on nothing else. A purchase the
 * store or the database doesn't know (a 4xx) stays unfinished on the phone,
 * so money paid is never thrown away. Purchases are credited while the
 * switch is off too: a player who paid always gets what they paid for.
 */
export interface CoinRoutesParts {
  store: CoinStore | null | undefined;
  apple: AppleReceipts | null;
  google: GoogleReceipts | null;
  enabled: () => boolean;
  /** The account token a purchase carries, shared with the Founder pack. */
  accountToken: ((playerId: string) => Promise<string>) | undefined;
}

export function installCoinRoutes(
  app: Express,
  provider: AccountProvider,
  { store, apple, google, enabled, accountToken }: CoinRoutesParts,
  log: IapLog,
) {
  const player = signedIn(provider);

  /** Credit a purchase the store vouched for. `caller`: who sent it (null
   * for a store notification). */
  async function credit(
    purchase: VerifiedPurchase,
    via: "app" | "notification",
    caller: string | null,
  ) {
    const s = need(store);
    if (!isCoinPack(purchase.productId))
      throw new AccountError(400, "That isn't a coin pack.");
    if (!purchase.token)
      throw new AccountError(400, "This purchase isn't linked to an account.");
    // Refunded before it got here: on the record, so no older copy of its
    // receipt pays either. The credit below then answers "refunded".
    if (purchase.revoked) await s.revoke(purchase);
    const result = await s.credit(purchase, caller);
    if (result.outcome === "limit") {
      log("arena-iap", {
        store: purchase.store,
        step: "coins-sandbox-limit",
        via,
        product: purchase.productId,
      });
      // A refusal, so the app keeps the purchase and sends it another day.
      throw new AccountError(429, SANDBOX_LIMIT_MESSAGE);
    }
    log("arena-iap", {
      store: purchase.store,
      step: "coins-credit",
      via,
      product: purchase.productId,
      quantity: purchase.quantity,
      outcome: result.outcome,
      first: result.first,
      environment: purchase.environment,
    });
    return result;
  }

  app.get(
    COIN_PACKS_API,
    player(async (_req, res, account) => {
      const on =
        enabled() && !!store && !!accountToken && (!!apple || !!google);
      const canBuy = on && !account.guest;
      const status: CoinPacksStatus = {
        enabled: on,
        canBuy,
        accountToken: canBuy ? await need(accountToken)(account.id) : null,
        packs: on ? [...COIN_PACKS] : [],
      };
      res.json(status);
    }),
  );

  app.post(
    `${COIN_PACKS_API}/apple`,
    player(async (req, res, account) => {
      const { jws } = appleReceiptSchema.parse(req.body);
      const purchase = await checked(
        need(apple).transaction(jws),
        "apple",
        log,
      );
      res.json(await credit(purchase, "app", account.id));
    }),
  );

  app.post(
    `${COIN_PACKS_API}/google`,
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
      const result = await credit(purchase, "app", account.id);
      // Consumed only once it is credited: Play then sells the pack again,
      // and refunds a purchase nobody consumes within three days. A failure
      // is a 5xx, so the app sends the purchase again later.
      if (!purchase.revoked)
        await g.consume(body.productId, body.purchaseToken);
      res.json(result);
    }),
  );

  return {
    /** One of Apple's notifications about a coin pack (notifications.ts). */
    async appleNotice({ kind, act, purchase }: AppleNotice) {
      if (!purchase) return;
      if (act === "grant") {
        await grantNoticed(credit(purchase, "notification", null), log);
        return;
      }
      if (act === "revoke") {
        const r = await need(store).revoke(purchase);
        log("arena-iap", {
          store: "apple",
          step: "coins-revoke",
          kind,
          ...refundDetails(r, purchase),
        });
      } else if (act === "restore") {
        const r = await need(store).restore(purchase);
        log("arena-iap", {
          store: "apple",
          step: "coins-restore",
          kind,
          restored: r.restored,
        });
      } else log("arena-iap", { store: "apple", step: "notice", kind });
    },
  };
}
