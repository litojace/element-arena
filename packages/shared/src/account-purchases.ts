import { z } from "zod";

/**
 * What an account bought for real money that goes with it when it is deleted.
 * Players are told before they type DELETE (docs/coin-packs.md, "Deleting an
 * account"): the card asks for this when it opens, and the server refuses a
 * deletion whose player wasn't told, with the same answer as its `code`.
 */
export const accountPurchasesSchema = z.object({
  /** The Founder pack, not refunded. */
  founder: z.boolean(),
  /** A coin pack at least, not refunded; the coins may be spent by now. */
  coins: z.boolean(),
});
export type AccountPurchases = z.infer<typeof accountPurchasesSchema>;
export const NO_PURCHASES: AccountPurchases = { founder: false, coins: false };

/** GET: the caller's AccountPurchases. */
export const ACCOUNT_PURCHASES_API = "/api/account/purchases";

const CODE = "purchases:";
/** The refusal's `code`: "purchases:founder", "purchases:founder+coins"... */
export const purchasesCode = (p: AccountPurchases) =>
  CODE + [p.founder && "founder", p.coins && "coins"].filter(Boolean).join("+");
/** What such a code names, or null for any other. */
export function purchasesOfCode(code: unknown): AccountPurchases | null {
  if (typeof code !== "string" || !code.startsWith(CODE)) return null;
  const names = code.slice(CODE.length).split("+");
  return {
    founder: names.includes("founder"),
    coins: names.includes("coins"),
  };
}
