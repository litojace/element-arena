import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import { AccountError, authorize, type AccountProvider } from "../accounts.js";
import { ReceiptRefused } from "./purchase.js";

/** What the store purchases' routes share (founder-routes.ts, coin-routes.ts). */

export type IapLog = (event: string, details: Record<string, unknown>) => void;

const NOT_SET_UP_MESSAGE = "Purchases aren't set up on this server yet.";
const REFUSED_MESSAGE = "This purchase couldn't be checked with the store.";

/**
 * Apple's signed payloads carry three certificates and pass 4 KB, the
 * server's limit for every other body: these routes read theirs first.
 */
export const iapBodies = () => express.json({ limit: "64kb" });

/** A route for a signed-in player (guests included). */
export const signedIn =
  (provider: AccountProvider) =>
  (action: (req: Request, res: Response, account: Account) => Promise<void>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const header = req.get("authorization") ?? "";
      const token = header.startsWith("Bearer ") ? header.slice(7) : "";
      await action(req, res, await authorize(provider, token));
    } catch (error) {
      next(error);
    }
  };

/** A part the settings may leave out: 503 without it. */
export const need = <T>(part: T | null | undefined): T => {
  if (!part) throw new AccountError(503, NOT_SET_UP_MESSAGE);
  return part;
};

/** A store's check: a receipt it won't vouch for is a 400, on the log. */
export async function checked<T>(
  work: Promise<T>,
  store: string,
  log: IapLog,
): Promise<T> {
  try {
    return await work;
  } catch (error) {
    if (!(error instanceof ReceiptRefused)) throw error;
    log("arena-iap", { store, step: "refused", reason: error.message });
    throw new AccountError(400, REFUSED_MESSAGE);
  }
}

/**
 * A purchase one of Apple's notifications brings. One that can never be
 * granted (no account token, already refunded) is kept for the log: Apple
 * would send it again for days.
 */
export async function grantNoticed(work: Promise<unknown>, log: IapLog) {
  try {
    await work;
  } catch (error) {
    if (!(error instanceof AccountError) || error.status >= 500) throw error;
    log("arena-iap", {
      store: "apple",
      step: "skipped",
      reason: error.message,
    });
  }
}

/**
 * A store's checks from the Render settings. A setting that can't be read
 * (a certificate or key that isn't one) turns that store off with a log
 * line, never stops the game server.
 */
export function fromSettings<T>(
  store: string,
  log: IapLog,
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
