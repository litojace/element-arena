import type { Express } from "express";
import { AccountError } from "../accounts.js";
import type { AppleNotice, AppleReceipts } from "./apple-receipts.js";
import type { FounderStore } from "./founder-store.js";
import { checked, need, type IapLog } from "./route-kit.js";

/**
 * App Store Server Notifications V2: refunds, revocations, and purchases the
 * app never sent. App Store Connect holds one address for the whole app,
 * under the Founder pack's because it was the first product.
 */
export const APPLE_NOTIFICATIONS = "/api/founder/apple/notifications";

export function installAppleNotifications(
  app: Express,
  apple: AppleReceipts | null,
  store: Pick<FounderStore, "noticeSeen"> | null | undefined,
  /** Does what the notification asks (the product's own routes). */
  act: (notice: AppleNotice) => Promise<void>,
  log: IapLog,
) {
  // Apple calls this, not a player: no login. Apple sends a notification
  // again until it gets a 200, so only a failure worth retrying is a 5xx.
  app.post(APPLE_NOTIFICATIONS, async (req, res, next) => {
    try {
      const signedPayload = (req.body as { signedPayload?: unknown })
        ?.signedPayload;
      if (typeof signedPayload !== "string" || signedPayload.length > 60_000)
        throw new AccountError(400, "Invalid request.");
      const notice = await checked(
        need(apple).notification(signedPayload),
        "apple",
        log,
      );
      const s = need(store);
      await act(notice);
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
}
