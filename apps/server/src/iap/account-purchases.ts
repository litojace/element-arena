import {
  purchasesCode,
  type AccountPurchases,
} from "../../../../packages/shared/src/account-purchases.js";
import { AccountError, type AccountProvider } from "../accounts.js";

/*
 * What an account bought, for the warning before it is deleted
 * (packages/shared/src/account-purchases.ts).
 */

/** A database that can't say counts as no purchase: deletion is the player's right. */
async function safely(what: string, ask: Promise<boolean> | undefined) {
  try {
    return (await ask) ?? false;
  } catch (error) {
    console.warn(
      `[iap] couldn't check ${what} before a deletion:`,
      error instanceof Error ? error.message : error,
    );
    return false;
  }
}

export async function accountPurchases(
  provider: AccountProvider,
  playerId: string,
): Promise<AccountPurchases> {
  const [founder, coins] = await Promise.all([
    safely("the Founder pack", provider.ownsPurchases?.(playerId)),
    safely("coin packs", provider.boughtCoins?.(playerId)),
  ]);
  return { founder, coins };
}

/**
 * Refuse to delete an account whose player wasn't told what goes with it.
 * `told`: what the app said. `coinsLost` is missing in apps from before the
 * coin packs: they can't say it, so they aren't refused for it.
 */
export function refuseUntold(
  owned: AccountPurchases,
  told: { purchasesLost?: true; coinsLost?: boolean },
) {
  const untold = {
    founder: owned.founder && !told.purchasesLost,
    coins: owned.coins && told.coinsLost === false,
  };
  if (!untold.founder && !untold.coins) return;
  throw new AccountError(
    409,
    untold.founder
      ? "This account owns the Founder pack. Deleting it loses the pack and everything in it for good, and the store can't restore it to a new account."
      : "This account bought coins. They are deleted with it, and can't be restored or moved to another account.",
    undefined,
    false,
    // All that goes, so the form names it at once.
    purchasesCode(owned),
  );
}
